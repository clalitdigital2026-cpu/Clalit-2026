#!/usr/bin/env python3
"""Remove paper margins / panel frame lines Grok sometimes draws, then fill 1920x1080.
Writes keyframes_full/<id>.jpg from keyframes/<id>.jpg."""
import cv2, numpy as np, glob, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(f"{ROOT}/keyframes_full", exist_ok=True)
def edge(prof_mean, prof_std, n):
    # skip leading lines that are flat paper (bright, uniform) or a frame line (long dark uniform run)
    i = 0
    while i < n * 0.12 and ((prof_mean[i] > 215 and prof_std[i] < 18) or (prof_mean[i] < 60 and prof_std[i] < 25)):
        i += 1
    return i
for p in sorted(glob.glob(f"{ROOT}/keyframes/k*.jpg")):
    im = cv2.imread(p); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    h, w = g.shape
    t = edge(g.mean(1), g.std(1), h); b = edge(g.mean(1)[::-1], g.std(1)[::-1], h)
    l = edge(g.mean(0), g.std(0), w); r = edge(g.mean(0)[::-1], g.std(0)[::-1], w)
    if min(t, b, l, r) < 15:  # a real paper frame shows on all four sides; dark/white walls touch only one or two
        t = b = l = r = 0
    if max(t, b, l, r) > 0:  # a margin was found: also shave the inked frame line just inside it
        pad = int(0.012 * w); t, b, l, r = [x + pad if x else 0 for x in (t, b, l, r)]
    crop = im[t:h - b, l:w - r]
    ch, cw = crop.shape[:2]; s = max(1920 / cw, 1080 / ch)
    crop = cv2.resize(crop, (int(cw * s + 0.5), int(ch * s + 0.5)), interpolation=cv2.INTER_LANCZOS4)
    y0 = (crop.shape[0] - 1080) // 2; x0 = (crop.shape[1] - 1920) // 2
    out = crop[y0:y0 + 1080, x0:x0 + 1920]
    cv2.imwrite(f"{ROOT}/keyframes_full/{os.path.basename(p)}", out, [cv2.IMWRITE_JPEG_QUALITY, 94])
    if max(t, b, l, r): print(os.path.basename(p), "cropped", t, b, l, r)
