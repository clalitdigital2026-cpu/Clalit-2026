# Israel Hayom Summit 2026 (New York) – Aftermovie animatic

Remotion project for the 2:00 animatic described in `../preproduction/storyboard.html`.
Graphics, typography and timing are final-intent; every missing piece of event footage is a
labelled **FOOTAGE PENDING** slate in the same slot, so real material drops into the same timeline.

## Edit text and timing
All on-screen words, names, titles and cue frames live in **`src/copy.json`** (25 fps; `at` is
relative to the scene start). Names marked `"verify": true` show "[verify title]" until checked
against the official program.

## Commands
```bash
npm i
npm run dev                                   # Remotion Studio preview
python3 scripts/temp_score.py "$PWD"          # rebuild temp score from copy.json cues
npx remotion render Aftermovie-Animatic out/animatic.mp4 --crf=18
npx remotion render Aftermovie-Animatic out/clean.mp4 --props='{"showBug":false,"withScore":true}'
```
If Chrome cannot be downloaded, set `REMOTION_CHROME` to a local Chromium / headless-shell binary.

## Structure
- `src/scenes/Scenes.tsx` – the 8 scenes
- `src/graphics/` – skyline, globe, maps (Natural Earth 1:50m via world-atlas), orbit, network
- `src/components/` – kinetic type, photo moves, slates, lower thirds, grain
- `scripts/temp_score.py` – original synthesized TEMP score (placeholder, not for release)

## Not final
- Logo on the end card is the supplied raster on a white plate; replace with the vector file.
- Defence and network visuals are abstract and tagged ILLUSTRATION.
- No generated imagery of real people, the venue or the event.
