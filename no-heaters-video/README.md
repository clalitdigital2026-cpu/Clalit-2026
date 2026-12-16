# מפזרי חום? מחוץ לתחום! — סרטון לובי

Output: `../media/no-heaters-lobby.mp4` (1920x1080, 30fps, 20s, H.264, silent, loopable)

## Assets (Grok `grok-imagine-image-2.0`)
Base character generated first (p1); the other penguin poses were made with the Grok image-edit endpoint using p1 as the reference, to keep identity consistent. The heater was extracted from the hug image so it matches.
Generated on a flat magenta background, then keyed to transparent PNG with `scripts/chroma_key.py`.

| File | Prompt (summary) |
|---|---|
| p1_cold | Cute 3D Pixar-style penguin, emerald green knitted scarf, shivering violently, teeth chattering, flat magenta bg |
| p2_hug | Same penguin ecstatically in love, hugging a white portable heater with orange glowing grille, hearts |
| p3_shock | Same penguin in total comic shock, huge eyes, beak open, wings up |
| p4_blanket | Same penguin wrapped in a fluffy emerald green blanket, smiling contentedly |
| p5b_heater | Only the heater from p2, alone, same design |
| ban | Glossy 3D red prohibition sign, front-facing, flat green bg (keyed with `scripts/chroma_key_green.py`) |

Raw outputs: `grok-raw/`. Keyed: `public/assets/`.

## Render
```
npm install
npx remotion render src/index.ts NoHeatersLobby out.mp4 --codec=h264 --muted
```

## Design system (v2)
- Flat light-blue stage (very subtle centre light), Clalit navy / green + warning red.
- Rubik Black with 3D extruded type; words revealed through masks, exits upward.
- Fixed grid: characters on the floor line (y=930), RTL text anchored to a 140px right margin.
- True sub-frame motion blur: the scene is a pure function of time and is rendered 12x per frame across a 180° shutter, then averaged.
- Quiet brand sign-off footer; 12-frame fade at the end so frame 599 matches frame 0 for a seamless loop.

## v3 – layered set
- `ground.png` (Grok): 3D snow platform, keyed from magenta and re-tinted to a neutral cool white. It sits inside the camera, so it zooms and shakes with the characters.
- Backdrop layers in code: sky gradient + soft sun glow, far and near snow hills (SVG). The hills drift with a sine over the loop and take only part of the camera zoom and shake (parallax).
