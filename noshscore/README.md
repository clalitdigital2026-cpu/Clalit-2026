# noshscore. — New York is your menu

A kosher restaurant discovery site for New York City, New Jersey, Long Island and Rockland, built around five connected experiences: **Nosh City** (a hand-drawn, clickable SVG map of New York), **Nosh DNA** (a live culinary-personality matcher), **Nosh Skyline** (an illustrated street where taller means better), **Nosh Roulette** (with a yellow-taxi ride), and **Nosh Trails**.

This is an **example build**. The restaurant data comes from public web listings and is labeled as unverified throughout the UI.

## Run it

It's a static site with no build step:

```bash
cd noshscore/site
python3 -m http.server 8765    # open http://localhost:8765
```

Hash routes: `#home #city #skyline #dna #explore #roulette #trails #t-<slug> #r-<slug> #c-<slug> #my-nosh #shabbat #about #methodology #data-sources`, plus `#dna-<f>-<a>-<b>-<e>-<t>` for shareable DNA links.

## Layout

| Path | What |
|---|---|
| `site/index.html`, `site/css/site.css` | Shell and design system (Fraunces, Manrope and Caveat, served locally from `site/fonts/` under the OFL; cream / tomato red / sage / turquoise / mustard, ink outlines and offset “comic” shadows) |
| `site/js/core.js` | State, persistence (localStorage, guest mode), matching algorithm, archetypes, geography, components |
| `site/js/city.js` | Nosh City: an illustrated SVG map (no WebGL). Hand-drawn region shapes, tap-to-zoom, restaurant markers grouped by neighborhood, taxi ride, trail routes |
| `site/js/skyline.js` | Nosh Skyline: an illustrated street of CSS buildings. Height = score on a zero-based scale; buildings grow, shrink and slide to their new rank; a crown marks the tallest in view |
| `site/js/pages.js` | All pages and the router |
| `site/data/restaurants.json` | Generated dataset |
| `site/img/` | Logo assets (original, transparent, nav, favicon, app icon), plus illustrative food photos, cut-out food images (`cut-*`), ink illustrations (`ill-*`), slider illustrations (`sl-*`) and archetype illustrations, all generated for this build and labeled as illustrative |
| `pipeline/seed_listings.json` | Sources and raw listings collected from public web pages |
| `pipeline/build_dataset.py` | Normalize → slug → dedupe → estimate DNA (with confidence) → attach sources → write JSON |
| `pipeline/osm_ingest.py` | OpenStreetMap / Overpass importer (ODbL). Needs network access to `overpass-api.de` |
| `pipeline/schema.sql` | PostgreSQL/PostGIS schema: restaurants, sources, certification records, verifications, ingestion logs, users, preferences, saved items, reviews + moderation, archetypes, collections, trails, change history |

## Data integrity rules

- No invented ratings: `official_noshscore` is null for every record, so the UI shows “Not yet rated by Noshscore”.
- Certification appears only where a listing named an agency, and is labeled “reported”, not “verified”.
- External ratings always show their provider and scale, and are never converted into a NoshScore.
- Opening hours come only from listings that published them (2 of 55). “Open now” never guesses.
- DNA profiles, price levels and some kosher categories are estimates, shown as “≈” or “(est.)”. Spots with too little data get no match.
- Photos are illustrative and labeled that way; none is presented as a photo of a specific restaurant.
- Candle lighting is calculated locally as NOAA sunset − 18 min. Holidays are not included.

## Matching

`distance = √(Σ wᵢ(uᵢ − rᵢ)² / Σ wᵢ)`, `match = clamp(100 − distance, 0, 100)`, with equal weights, computed on the device on every slider move. The archetype is the nearest of 12 profiles. Hard filters (category, certification, price, region, open now) run before ranking.

## Environment / configuration

The static build needs no secrets. Future integrations:

| Variable | Purpose |
|---|---|
| `GOOGLE_PLACES_API_KEY` | Hours, phone and website enrichment (server-side only; follow Places display and retention terms) |
| `DATABASE_URL` | PostgreSQL for `schema.sql` |
| `HEBCAL_*` | None needed. Hebcal’s API is public, but the hosted page’s CSP blocks outside fetches, so candle lighting is calculated locally. |

## Known limitations

- 55 example listings, not full coverage. The Bronx, Staten Island and Westchester have none yet.
- Coordinates were placed manually and are approximate. Shorelines in Nosh City are simplified.
- No accounts, community reviews, moderation or admin UI in the static build (the schema supports them). Saved items, notes and DNA stay in the browser.
- noshscore.com and overpass-api.de were not reachable from the build environment, so the existing Noshscore database and OSM data are not imported yet.
- Web Share and downloads are blocked inside the hosted viewer. DNA cards render as images you long-press to save, plus a copyable link.

## Private preview

`index.html` carries `noindex, nofollow` robots tags so search engines don't list the site. Remove them only when the site is ready to launch publicly.
