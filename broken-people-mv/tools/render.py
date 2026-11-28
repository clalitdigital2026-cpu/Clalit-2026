#!/usr/bin/env python3
"""THE VISION BONES - Broken People (Acoustic): renderer.

Grok Imagine Video clips (clips/<id>.mp4, animated from keyframes_full/<id>.jpg) are cut to the
song's timing (shots/edit.json) and finished here: strict monochrome grade whose contrast softens
over the film (hard black/white -> rich greys), paper texture, soft grain, pencil-line drawing intro,
ink-bleed / paper dissolves, final ripple -> paper -> monochrome logo card.

Usage: render.py --out renders/part.mp4 [--start S --end E] [--scale 0.5]
"""
import argparse, json, math, os, subprocess
import numpy as np, cv2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS = 1920, 1080, 24
ap = argparse.ArgumentParser()
ap.add_argument("--out", required=True); ap.add_argument("--start", type=float, default=0)
ap.add_argument("--end", type=float, default=None); ap.add_argument("--scale", type=float, default=1.0)
ap.add_argument("--crf", type=int, default=16)
args = ap.parse_args()
SC = args.scale; OW, OH = int(W * SC) // 2 * 2, int(H * SC) // 2 * 2
edit = json.load(open(f"{ROOT}/shots/edit.json")); SHOTS = edit["shots"]; DUR = edit["duration"]
END = args.end if args.end is not None else DUR

def ease(u): return 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, u)))
def lerp(a, b, u): return a + (b - a) * u

# ------------------------------------------------------------------ sources
_clips = {}
def clip_frames(sid):
    p = f"{ROOT}/clips/{sid}.mp4"
    if not os.path.exists(p): return None
    if sid not in _clips:
        if len(_clips) >= 2: _clips.pop(next(iter(_clips)))
        cap = cv2.VideoCapture(p); fr = []
        while True:
            ok, im = cap.read()
            if not ok: break
            fr.append(cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (OW, OH), interpolation=cv2.INTER_LANCZOS4))
        _clips[sid] = (fr, cap.get(cv2.CAP_PROP_FPS) or 24)
    return _clips[sid]

_stills = {}
def still(sid):
    if sid not in _stills:
        im = cv2.imread(f"{ROOT}/keyframes_full/{sid}.jpg", cv2.IMREAD_GRAYSCALE)
        _stills[sid] = cv2.resize(im, (OW, OH), interpolation=cv2.INTER_AREA)
    return _stills[sid]

def shot_image(shot, t):
    """Grey float image 0..1 for a shot at time t."""
    u = (t - shot["start"]) / max(1e-6, shot["end"] - shot["start"])
    c = None if shot.get("use_still") else clip_frames(shot["id"])
    if c:
        fr, cfps = c
        pos = shot.get("clip_in", 0.0) * cfps + (t - shot["start"]) * cfps * shot.get("clip_speed", 1.0)
        k = min(len(fr) - 1, int(pos)); k2 = min(len(fr) - 1, k + 1); w = pos - int(pos)
        img = (fr[k].astype(np.float32) * (1 - w) + fr[k2].astype(np.float32) * w) / 255.0
    else:  # fallback: slow push on the keyframe
        img = still(shot["id"]).astype(np.float32) / 255.0
        z = lerp(1.02, 1.10, ease(u)); M = cv2.getRotationMatrix2D((OW / 2, OH / 2), 0, z)
        img = cv2.warpAffine(img, M, (OW, OH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return img

# ------------------------------------------------------------------ look
r = np.random.default_rng(7)
PAPER = cv2.GaussianBlur(r.standard_normal((OH, OW)).astype(np.float32), (0, 0), 1.2 * SC + 0.4) * 0.025 \
      + cv2.resize(cv2.GaussianBlur(r.standard_normal((OH // 8 + 1, OW // 8 + 1)).astype(np.float32), (0, 0), 3), (OW, OH)) * 0.02
GRAIN = [cv2.GaussianBlur(np.random.default_rng(40 + i).standard_normal((OH, OW)).astype(np.float32), (0, 0), 0.6) for i in range(6)]
yy, xx = np.mgrid[0:OH, 0:OW].astype(np.float32)
VIG = np.clip(1 - 0.16 * (((xx - OW / 2) / (OW / 2)) ** 2 + ((yy - OH / 2) / (OH / 2)) ** 2) ** 1.3, 0, 1)

def contrast_at(t):
    """Story of the greys: hard black/white -> first greys (pre-chorus) -> rich soft greys."""
    keys = [(0, 1.55), (33, 1.45), (42, 1.2), (53, 1.12), (75, 1.0), (96, 0.92), (150, 0.9), (178, 0.9)]
    for (ta, a), (tb, b) in zip(keys, keys[1:]):
        if ta <= t <= tb: return lerp(a, b, (t - ta) / (tb - ta))
    return keys[-1][1]

def finish(g, t, fi):
    c = contrast_at(t)
    g = np.clip((g - 0.5) * c + 0.5, 0, 1)                 # contrast story
    if c > 1.15:                                          # early: crush mid-greys toward black/white
        k = (c - 1.15) / 0.4
        g = g * (1 - 0.35 * k) + (1 / (1 + np.exp(-(g - 0.5) * 9))) * 0.35 * k
    g = g * (1 + PAPER) * VIG                             # paper tooth + gentle vignette
    g = g + GRAIN[(fi // 2) % 6] * 0.012                  # soft grain on twos
    return np.clip(g, 0, 1)

# ------------------------------------------------------------------ transitions & specials
def ink_mask(u, seed):
    rr = np.random.default_rng(seed)
    n = cv2.resize(rr.random((10, 18)).astype(np.float32), (OW, OH), interpolation=cv2.INTER_CUBIC)
    n2 = cv2.resize(rr.random((60, 107)).astype(np.float32), (OW, OH), interpolation=cv2.INTER_LINEAR)
    f = 0.75 * n + 0.25 * n2; f = (f - f.min()) / (f.max() - f.min())
    return np.clip((u * 1.35 - f) * 7, 0, 1)

_lines = None
def pencil_intro(t):
    """0-6 s: black -> pale pencil lines draw the square -> shadows fill in -> hand over to k01."""
    global _lines
    base = still("k01").astype(np.float32) / 255
    if _lines is None:
        g8 = still("k01")
        e = cv2.Canny(cv2.GaussianBlur(g8, (3, 3), 0), 60, 140).astype(np.float32) / 255
        e = cv2.GaussianBlur(e, (0, 0), 0.7 * SC + 0.3)
        order = cv2.resize(np.random.default_rng(3).random((27, 48)).astype(np.float32), (OW, OH), interpolation=cv2.INTER_CUBIC)
        order = 0.55 * order + 0.45 * (xx / OW * 0.5 + (1 - yy / OH) * 0.5)  # roughly top-down, left-right
        order = (order - order.min()) / (order.max() - order.min())
        _lines = (e, order)
    e, order = _lines
    if t < 0.8: return np.zeros((OH, OW), np.float32)
    u = (t - 0.8) / 3.4                                    # lines appear 0.8 -> 4.2 s
    reveal = np.clip((u * 1.2 - order) * 10, 0, 1)
    lines = e * reveal * 0.85
    img = lines                                            # pale lines on black
    if t > 3.6:                                            # shadows and paper fill in 3.6 -> 6 s
        v = ease((t - 3.6) / 2.4)
        img = img * (1 - v) + base * v
    return img

LOGO = None
def logo_card(u):
    global LOGO
    if LOGO is None:
        from PIL import Image, ImageDraw, ImageFont
        paper = np.full((H, W), 0.80, np.float32)
        lg4 = cv2.imread(f"{ROOT}/logo/logo_mono.png", cv2.IMREAD_UNCHANGED)
        if lg4.ndim == 2: lg, la = lg4.astype(np.float32) / 255, np.ones(lg4.shape, np.float32)
        else:
            lg = cv2.cvtColor(lg4[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
            la = lg4[..., 3].astype(np.float32) / 255 if lg4.shape[2] == 4 else np.ones(lg.shape, np.float32)
        lw = int(W * 0.62); lh = int(lw * lg.shape[0] / lg.shape[1])
        lg = cv2.resize(lg, (lw, lh), interpolation=cv2.INTER_AREA); la = cv2.resize(la, (lw, lh), interpolation=cv2.INTER_AREA)
        card = paper.copy(); y0 = int(H * 0.40 - lh / 2); x0 = (W - lw) // 2
        card[y0:y0 + lh, x0:x0 + lw] = card[y0:y0 + lh, x0:x0 + lw] * (1 - la) + lg * la
        im = Image.new("L", (W, H), 0); d = ImageDraw.Draw(im)
        f1 = ImageFont.truetype(f"{ROOT}/../vision-bones-mv/fonts/Anton-Regular.ttf", 66)
        f2 = ImageFont.truetype(f"{ROOT}/../vision-bones-mv/fonts/Anton-Regular.ttf", 38)
        for txt, f, y in (("BROKEN PEOPLE", f1, int(H * 0.775)), ("(ACOUSTIC)", f2, int(H * 0.865))):
            sp = 10; ws = [d.textlength(ch, font=f) for ch in txt]; x = (W - sum(ws) - sp * (len(txt) - 1)) / 2
            for ch, w_ in zip(txt, ws): d.text((x, y), ch, fill=255, font=f); x += w_ + sp
        ta = np.asarray(im, np.float32) / 255
        title = card * (1 - ta * 0.88) + 0.12 * ta * 0.88
        LOGO = [cv2.resize(x, (OW, OH), interpolation=cv2.INTER_AREA) for x in (paper, card, title)]
    paper, card, title = LOGO
    m = ink_mask(min(1, u * 1.5), 77)
    img = paper * (1 - m) + card * m
    if u > 0.45:
        a = min(1, (u - 0.45) / 0.3); img = img * (1 - a) + title * a
    return img

# ------------------------------------------------------------------ frame
def frame(fi):
    t = fi / FPS
    i = next((k for k, s in enumerate(SHOTS) if s["start"] <= t < s["end"]), len(SHOTS) - 1)
    cur = SHOTS[i]; nxt = SHOTS[i + 1] if i + 1 < len(SHOTS) else None
    if cur["id"] == "intro":
        g = pencil_intro(t)
    elif cur["id"] == "logo":
        u = (t - cur["start"]) / (cur["end"] - cur["start"])
        g = logo_card(u)
        prev = SHOTS[i - 1]
        if t - cur["start"] < 0.9:                         # ripple frame dissolves into the paper
            v = ease((t - cur["start"]) / 0.9)
            g = finish(shot_image(prev, t), t, fi) * (1 - v) + g * v
        return np.clip(g * (1 + PAPER * 0.5) + GRAIN[(fi // 2) % 6] * 0.008, 0, 1)
    else:
        g = shot_image(cur, t)
    if nxt is not None and nxt["id"] != "logo":
        tr = nxt.get("trans", "cut"); td = nxt.get("trans_dur", 0.6)
        if tr != "cut" and cur["end"] - t < td:
            u = 1 - (cur["end"] - t) / td
            g2 = shot_image(nxt, t)
            if tr == "ink":
                m = ink_mask(u, sum(map(ord, nxt["id"])))
                g = g * (1 - m) + g2 * m
            elif tr == "dissolve":
                g = g * (1 - ease(u)) + g2 * ease(u)
            elif tr == "paper":                            # lines break into charcoal grain, re-form
                m = np.clip((u * 1.4 - (np.random.default_rng(fi).random((OH, OW)) * 0.4 + ink_mask(0.5, 5) * 0.6)) * 5, 0, 1)
                g = g * (1 - m) + g2 * m
    if cur["id"] != "intro" and t - cur["start"] < cur.get("fade_in", 0):
        g = g * ((t - cur["start"]) / cur["fade_in"])
    return finish(g, t, fi)

f0 = int(round(args.start * FPS)); f1 = int(round(END * FPS))
os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{OW}x{OH}",
                       "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", str(args.crf),
                       "-pix_fmt", "yuv420p", args.out], stdin=subprocess.PIPE)
for fi in range(f0, f1):
    ff.stdin.write((np.clip(frame(fi), 0, 1) * 255).astype(np.uint8).tobytes())
    if fi % 240 == 0: print(f"{args.out}: {fi}/{f1}", flush=True)
ff.stdin.close(); ff.wait(); print("done", args.out)
