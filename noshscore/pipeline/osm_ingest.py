#!/usr/bin/env python3
"""Import kosher eateries from OpenStreetMap (ODbL) via the Overpass API.

Writes pipeline/osm_listings.json in the same shape as seed_listings.json["listings"],
which build_dataset.py merges and deduplicates. Attribution required:
"© OpenStreetMap contributors, ODbL" (shown on the Data sources page).

Usage:  python3 osm_ingest.py            # needs network access to overpass-api.de
Respects Overpass usage policy: one query, a descriptive User-Agent, no parallel requests.
"""
import json, pathlib, urllib.request, urllib.parse, datetime

ROOT = pathlib.Path(__file__).resolve().parent
ENDPOINT = "https://overpass-api.de/api/interpreter"
# NYC + NJ (Bergen/Hudson) + Long Island (Nassau west) + Rockland + Westchester (south)
BBOX = (40.49, -74.30, 41.25, -73.55)
QUERY = f"""
[out:json][timeout:120];
(
  nwr["diet:kosher"~"^(yes|only)$"]["amenity"~"^(restaurant|cafe|fast_food|ice_cream)$"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  nwr["kosher"="yes"]["amenity"~"^(restaurant|cafe|fast_food)$"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  nwr["shop"="bakery"]["diet:kosher"~"^(yes|only)$"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
);
out center tags;
"""

TYPE_MAP = [("steak","steakhouse"),("pizza","pizza"),("bagel","bagels"),("sushi","sushi"),("japanese","sushi"),
            ("chinese","chinese"),("falafel","falafel"),("israeli","israeli"),("middle_eastern","middle-eastern"),
            ("burger","burgers"),("bbq","bbq"),("barbecue","bbq"),("deli","deli"),("coffee","cafe"),("italian","italian-dairy"),
            ("persian","persian"),("fish","fish"),("sandwich","sandwich")]

def region_of(lat, lon, state):
    if state == "NJ" or (lon < -74.02 and lat < 41.0): return "New Jersey"
    if lat > 41.0 and lon < -73.95: return "Rockland"
    if lat > 40.88 and lon > -73.93: return "Westchester"
    if lon > -73.70 or (lat < 40.65 and lon > -73.78): return "Long Island"
    return None  # needs borough lookup; left for manual review

def main():
    data = urllib.parse.urlencode({"data": QUERY}).encode()
    req = urllib.request.Request(ENDPOINT, data=data, headers={"User-Agent": "noshscore-ingest/0.1 (kosher restaurant directory)"})
    with urllib.request.urlopen(req, timeout=180) as r:
        payload = json.load(r)
    out, log = [], {"run": datetime.datetime.utcnow().isoformat()+"Z", "source": "OpenStreetMap Overpass", "count": 0, "skipped": []}
    for el in payload.get("elements", []):
        t = el.get("tags", {}); name = t.get("name")
        lat = el.get("lat") or el.get("center", {}).get("lat"); lon = el.get("lon") or el.get("center", {}).get("lon")
        if not name or lat is None:
            log["skipped"].append({"id": el.get("id"), "reason": "missing name or position"}); continue
        cuisine = (t.get("cuisine") or "").lower()
        typ = next((v for k, v in TYPE_MAP if k in cuisine), "bakery" if t.get("shop") == "bakery" else "general")
        state = t.get("addr:state", "NY")
        out.append({
            "name": name,
            "address": " ".join(filter(None, [t.get("addr:housenumber"), t.get("addr:street")])) or "—",
            "city": t.get("addr:city", ""), "state": state, "zip": t.get("addr:postcode", ""),
            "lat": lat, "lon": lon, "region": region_of(lat, lon, state) or "Needs review", "hood": t.get("addr:city", ""),
            "cuisine": [c.strip().replace("_", " ").title() for c in cuisine.split(";") if c.strip()] or ["Restaurant"],
            "type": typ, "cat": "unknown", "price": 2,
            "src": ["osm"], "osm_id": f"{el['type']}/{el['id']}",
            "website": t.get("website"), "phone": t.get("phone"), "opening_hours_raw": t.get("opening_hours"),
            "addr_precision": "street" if t.get("addr:street") else "neighborhood",
        })
    log["count"] = len(out)
    (ROOT / "osm_listings.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
    (ROOT / "ingestion_log.json").write_text(json.dumps(log, indent=1))
    print(f"{len(out)} OSM listings written; {len(log['skipped'])} skipped. Re-run build_dataset.py to merge.")
    print("Note: add an 'osm' entry to seed_listings.json['sources'] before building.")

if __name__ == "__main__":
    main()
