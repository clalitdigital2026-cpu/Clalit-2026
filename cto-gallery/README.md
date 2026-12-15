# DigiTech27 | CTO Innovation Gallery

Interactive kiosk gallery for the 2027 work plans conference. React + TypeScript + Vite + Framer Motion.

## Run
```
npm install
npm run dev      # development
npm run build    # produces dist/index.html: one self-contained file, works offline
```
Open `dist/index.html` directly in Chrome / Edge, press **F** or the fullscreen button.

## Content
* All texts: `src/data/products.ts` (products, chapters, bento layout).
* Pictures / videos: drop files in `src/assets/products/<folder>/` and rebuild. They are picked up by name:

| File (any of png/jpg/webp) | Where it appears |
|---|---|
| `curesight/slide-06`, `slide-09`, `slide-12` | CureSight, chapter 1 (device, child, eye tracking) |
| `curesight/card`, `neteera/card` | Gallery card picture (optional) |
| `neteera/sensor`, `neteera/chip` | Neteera chapters 1 and 2 |
| `nexus/video.mp4`, `ai-gateway/video.mp4`, `agentic/video.mp4` | Video chapters |

Until a file exists, a technical illustration is shown in its place.

## Kiosk behaviour
* 1920×1080 design canvas scaled to any screen; no scrolling anywhere.
* Escape returns to the gallery; ← / → move through chapters and products (RTL).
* After 60 s without input: back to the gallery + attract mode. Any input stops it. No sound.
* `noindex` meta tags + `robots.txt` keep search engines out.
