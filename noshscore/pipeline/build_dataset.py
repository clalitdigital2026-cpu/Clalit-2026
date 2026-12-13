#!/usr/bin/env python3
"""Build site/data/restaurants.json from seed_listings.json (+ optional osm_listings.json).

Steps: normalize -> slug -> classify region -> estimate DNA profile (flagged as estimate)
-> attach sources/verification metadata -> dedupe -> write.
Never invents ratings, certifications or hours: those fields are copied only when a
source supplied them, otherwise left null.
"""
import json, re, hashlib, datetime, pathlib, unicodedata

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT.parent / "site" / "data" / "restaurants.json"
TODAY = datetime.date(2026, 12, 13).isoformat()

# Baseline profiles per restaurant type: fancy, adventure, budget, energy, fusion (0-100).
TYPE_PROFILE = {
  "steakhouse":[85,30,88,45,35], "fine-italian":[85,45,85,35,40], "deli":[20,12,35,62,8],
  "bbq":[35,45,52,75,40], "burgers":[25,30,35,70,35], "pizza":[12,20,15,60,20],
  "pizza-bar":[40,35,40,65,40], "bagels":[10,12,10,52,10], "bakery":[12,15,12,35,12],
  "israeli":[30,42,32,66,35], "middle-eastern":[32,42,35,60,30], "falafel":[10,30,10,60,25],
  "sushi":[55,55,60,45,65], "chinese":[28,40,35,55,42], "gastropub":[52,72,55,82,82],
  "persian":[55,58,55,50,38], "italian-dairy":[45,35,50,45,45], "fish":[58,48,62,40,52],
  "juice":[22,42,30,35,62], "fast-casual":[20,35,25,66,45], "takeout":[10,15,25,40,10],
  "cafe":[30,30,30,42,40], "sandwich":[25,35,30,55,45], "general":[50,50,50,50,50],
}
PRICE_TO_SPEND = {1:12, 2:38, 3:68, 4:92}
COST = {1:"Under $15", 2:"$15–30", 3:"$30–60", 4:"$60+"}

def slugify(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii","ignore").decode()
    return re.sub(r"[^a-z0-9]+","-",s.lower()).strip("-")

def jitter(name, i):
    h = hashlib.sha1(f"{name}:{i}".encode()).digest()[0]
    return (h % 13) - 6

def estimate_dna(r):
    base = TYPE_PROFILE.get(r["type"], TYPE_PROFILE["general"])
    spend = PRICE_TO_SPEND[r["price"]]
    v = list(base)
    v[2] = round(0.55*spend + 0.45*v[2])          # budget follows price level
    v[0] = round(0.75*v[0] + 0.25*spend)          # dressiness nudged by price
    v = [max(2, min(98, x + jitter(r["name"], i))) for i, x in enumerate(v)]
    return v

def main():
    seed = json.loads((ROOT/"seed_listings.json").read_text())
    sources = seed["sources"]
    extra = ROOT/"osm_listings.json"
    listings = seed["listings"] + (json.loads(extra.read_text()) if extra.exists() else [])
    seen, out = set(), []
    for r in listings:
        key = (slugify(r["name"]), round(r["lat"],3), round(r["lon"],3))
        if key in seen: continue
        seen.add(key)
        dna = estimate_dna(r) if r["type"] != "general" else [None]*5
        cert = r.get("cert")
        rec = {
          "id": hashlib.sha1(key[0].encode()).hexdigest()[:10],
          "name": r["name"], "slug": slugify(r["name"]),
          "description": r.get("note"),
          "address": r["address"], "city": r["city"], "state": r["state"], "postal_code": r.get("zip") or None,
          "address_precision": r.get("addr_precision","street"),
          "latitude": r["lat"], "longitude": r["lon"], "geocode": "approximate (manual, from listed address)",
          "region": r["region"], "neighborhood": r["hood"],
          "cuisine_types": r["cuisine"], "restaurant_type": r["type"],
          "kosher_category": r["cat"], "kosher_category_basis": "inferred from cuisine/menu type" if r["cat"]!="unknown" else None,
          "kosher_certification": cert,
          "certification_status": "reported-by-listing" if cert else "unverified",
          "certification_source": sources[r["cert_src"]]["url"] if cert else None,
          "certification_last_verified": None,
          "official_noshscore": None, "official_review": None,
          "community_rating": None, "community_review_count": 0,
          "external_rating": r.get("ext",{}).get("rating"), "external_rating_provider": r.get("ext",{}).get("provider"),
          "external_rating_scale": r.get("ext",{}).get("scale"), "external_rating_count": r.get("ext",{}).get("count"),
          "external_rating_source": sources[r["ext"]["src"]]["url"] if r.get("ext") else None,
          "price_range": "$"*r["price"], "price_level": r["price"], "price_basis": "estimated from restaurant type",
          "average_meal_cost": COST[r["price"]] + " (estimate)",
          "opening_hours": r.get("hours"), "opening_hours_source": sources[r["hours_src"]]["url"] if r.get("hours") else None,
          "timezone": "America/New_York",
          "website_url": None, "menu_url": None, "phone": None,
          "images": [], "image_credits": None,
          "dietary_attributes": [], "accessibility_attributes": [],
          "takeout_available": True if r["type"] in ("takeout",) else None,
          "delivery_available": None, "reservations_available": None,
          "shabbat_food_available": "likely — takeout/catering, confirm with restaurant" if r.get("shabbat") else None,
          "dna_fancy": dna[0], "dna_adventure": dna[1], "dna_budget": dna[2], "dna_energy": dna[3], "dna_fusion": dna[4],
          "dna_confidence": "low (estimated)" if dna[0] is not None else "insufficient data",
          "dna_attribute_sources": ["restaurant type: "+r["type"], "price level (estimated)"],
          "data_sources": [{"name": sources[s]["name"], "url": sources[s]["url"]} for s in r["src"]],
          "data_conflicts": [r["conflict"]] if r.get("conflict") else [],
          "last_verified": None, "last_updated": TODAY,
        }
        out.append(rec)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"generated": TODAY, "dataset": "example",
        "notice": "Example dataset compiled from public web listings. Not verified with certifying agencies. No official Noshscore ratings exist in this dataset.",
        "sources": list(sources.values()), "restaurants": out}, ensure_ascii=False, indent=1))
    print(f"wrote {len(out)} restaurants -> {OUT}")

if __name__ == "__main__":
    main()
