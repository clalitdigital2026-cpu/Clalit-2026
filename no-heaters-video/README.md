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

Raw outputs: `grok-raw/`. Keyed: `public/assets/`.

## Render
```
npm install
npx remotion render src/index.ts NoHeatersLobby out.mp4 --codec=h264 --muted
```
