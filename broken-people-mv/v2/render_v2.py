#!/usr/bin/env python3
"""THE VISION BONES - Broken People (Acoustic) - v2 renderer.

Cuts the v2 clips to the song (v2/shots.json, beat-snapped) and finishes every frame:
grey-story grade by phase (hard split black/white -> rich silver greys), paper tooth, charcoal grain,
subtle line boil, animation on twos, chorus beat pulse, and the director's transitions:
cut / black (silence) / white (eruption) / ink bleed / dissolve / lines (charcoal lines draw the next shot).
Specials: pencil intro, freeze mask (only the walking man moves), time ramp, focus pull, code camera moves, logo card.
Usage: render_v2.py --out renders/part.mp4 [--start S --end E] [--scale 0.5]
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
DUR = 177.88
BEATS = np.array(json.load(open(f"{ROOT}/analysis.json"))["beats"])

def snap(t):
    if t < 6.5 or t > DUR - 3: return t
    b = BEATS[np.argmin(abs(BEATS - t))]; return float(b) if abs(b - t) < 0.3 else t
SHOTS = json.load(open(f"{ROOT}/v2/shots.json"))
for s in SHOTS: s["start"] = snap(s["start"])
for a, b in zip(SHOTS, SHOTS[1:]):
    if b["id"] != "logo": a["end"] = b["start"]
SHOTS[-1]["end"] = DUR
END = args.end if args.end is not None else DUR

def ease(u): return 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, u)))
def lerp(a, b, u): return a + (b - a) * u

# ------------------------------------------------------------------ sources
def clip_path(s):
    src = s.get("src", "")
    if src.startswith("sample:"): return os.path.join(ROOT, src[7:])
    if src.startswith("reuse:"): return f"{ROOT}/v2/clips/{src[6:]}.mp4"
    return f"{ROOT}/v2/clips/{s['id']}.mp4"
def still_path(s):
    src = s.get("src", "")
    if src.startswith("art:"): return os.path.join(ROOT, src[4:])
    if src.startswith("sample:"):
        return {"s1_freeze": f"{ROOT}/v2/art/v2c_freeze.jpg", "s2_rain": f"{ROOT}/v2/art/v2d_rain.jpg",
                "s3_blindfold": f"{ROOT}/v2/art/v2e_blindfold_start.jpg"}[os.path.basename(src)[:-4]]
    if src.startswith("reuse:"): return f"{ROOT}/v2/keyframes/{src[6:]}.jpg"
    return f"{ROOT}/v2/keyframes/{s['id']}.jpg"

_clips = {}
def clip(s):
    p = clip_path(s)
    if not os.path.exists(p) or s.get("motion") == "CODE": return None
    if p not in _clips:
        if len(_clips) >= 3: _clips.pop(next(iter(_clips)))
        cap = cv2.VideoCapture(p); fr = []
        while True:
            ok, im = cap.read()
            if not ok: break
            fr.append(cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (OW, OH), interpolation=cv2.INTER_LANCZOS4))
        _clips[p] = (fr, cap.get(cv2.CAP_PROP_FPS) or 24)
    return _clips[p]
_stills = {}
def still(p):
    if p not in _stills:
        im = cv2.imread(p, cv2.IMREAD_GRAYSCALE)
        _stills[p] = cv2.resize(im, (OW, OH), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return _stills[p]

_freeze = {}
def freeze_data(fr):
    """Clean plate = per-pixel median over the take (the walking man disappears from it);
    track = column of strongest motion per frame (the man), smoothed."""
    key = id(fr)
    if key not in _freeze:
        sub = np.stack(fr[::max(1, len(fr) // 24)]).astype(np.float32) / 255
        plate = np.median(sub, axis=0)
        xs = []
        for k in range(len(fr)):
            d = np.abs(fr[k].astype(np.float32) - plate * 255)
            col = cv2.GaussianBlur(d.mean(0, keepdims=True), (0, 0), 0.03 * OW)[0]
            xs.append(float(np.argmax(col)))
        xs = np.array(xs); xs = np.convolve(np.pad(xs, 6, mode="edge"), np.ones(13) / 13, mode="valid")
        _freeze[key] = (plate, xs)
    return _freeze[key]

def warp(img, z, dx=0.0, dy=0.0, rot=0.0):
    M = cv2.getRotationMatrix2D((OW / 2, OH / 2), rot, z); M[0, 2] += dx * OW; M[1, 2] += dy * OH
    return cv2.warpAffine(img, M, (OW, OH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

def shot_image(s, t, fi):
    """Grey float 0..1 for shot s at song time t."""
    dt = max(0.0, t - s["start"]); slot = max(1e-6, s["end"] - s["start"]); u = dt / slot
    c = clip(s)
    if c is None:  # code camera on the still (truly frozen world)
        img = still(still_path(s)); cam = s.get("code_cam", "push_slow")
        if cam == "push_slow": return warp(img, lerp(1.02, 1.14, ease(u)))
        if cam == "rise": return warp(img, lerp(1.16, 1.02, ease(u)), rot=lerp(-2, 2, ease(u)))
        return warp(img, lerp(1.03, 1.10, ease(u)))
    fr, cfps = c
    if s.get("twos", True): dt = math.floor(dt * FPS / 2) * 2 / FPS          # animation on twos
    if "ramp" in s:                                                         # piecewise time remap [out_s, clip_s]
        pts = s["ramp"]; ct = pts[-1][1]
        for (a0, c0), (a1, c1) in zip(pts, pts[1:]):
            if a0 <= dt <= a1: ct = c0 + (c1 - c0) * (dt - a0) / max(1e-6, a1 - a0); break
        pos = ct * cfps
    else:
        speed = s.get("clip_speed")
        if speed is None:  # stretch only if the take is a little shorter than its slot
            speed = min(1.0, (len(fr) - 1) / cfps / slot)
        pos = s.get("clip_in", 0.0) * cfps + dt * cfps * speed
    pos = max(0.0, pos)
    k = min(len(fr) - 1, int(pos)); k2 = min(len(fr) - 1, k + 1); w = pos - int(pos)
    img = (fr[k].astype(np.float32) * (1 - w) + fr[k2].astype(np.float32) * w) / 255.0
    if "freeze_mask" in s:  # only the walking man moves; the world is one frozen clean plate
        plate, track = freeze_data(fr)
        cx = float(np.interp(pos, np.arange(len(track)), track))
        half = 0.085 * OW
        m = np.zeros((OH, OW), np.float32); m[:, max(0, int(cx - half)):min(OW, int(cx + half))] = 1
        m = cv2.GaussianBlur(m, (0, 0), 0.02 * OW)
        img = img * m + plate * (1 - m)
    if s["id"] == "b24":  # point of view: the world comes into focus, but stays charcoal and never fully clean
        sig = (5.5 + (1 - ease(min(1, u / 0.8))) * 9) * SC
        soft = cv2.GaussianBlur(img, (0, 0), sig)
        g8 = (cv2.GaussianBlur(img, (0, 0), 1.2 * SC) * 255).astype(np.uint8)
        lines = cv2.GaussianBlur(cv2.Canny(g8, 40, 110).astype(np.float32) / 255, (0, 0), 1.1 * SC + 0.3)
        smudge = cv2.GaussianBlur(np.random.default_rng(int(dt * 12)).random((OH // 6, OW // 6)).astype(np.float32), (0, 0), 2)
        smudge = cv2.resize(smudge, (OW, OH)) * 0.12
        hatch = cv2.resize(np.random.default_rng(5).random((OH // 3, OW // 3)).astype(np.float32), (OW, OH))
        hatch = cv2.filter2D(hatch, -1, np.eye(9, dtype=np.float32) / 9)          # diagonal charcoal strokes
        img = np.clip(soft * 0.9 + 0.05 - lines * 0.7 * (0.4 + 0.6 * ease(u)) - smudge - (hatch - 0.5) * 0.18 * (1 - soft), 0, 1)
    return img

# ------------------------------------------------------------------ look
r = np.random.default_rng(7)
PAPER = cv2.GaussianBlur(r.standard_normal((OH, OW)).astype(np.float32), (0, 0), 1.0 * SC + 0.4) * 0.035 \
      + cv2.resize(cv2.GaussianBlur(r.standard_normal((OH // 10 + 1, OW // 10 + 1)).astype(np.float32), (0, 0), 2.5), (OW, OH)) * 0.03
GRAIN = [cv2.GaussianBlur(np.random.default_rng(40 + i).standard_normal((OH, OW)).astype(np.float32), (0, 0), 0.7) for i in range(6)]
yy, xx = np.mgrid[0:OH, 0:OW].astype(np.float32)
RAD = (((xx - OW / 2) / (OW / 2)) ** 2 + ((yy - OH / 2) / (OH / 2)) ** 2)
BOIL = []
for i in range(4):
    rr = np.random.default_rng(90 + i)
    BOIL.append((cv2.resize(rr.standard_normal((12, 21)).astype(np.float32), (OW, OH), interpolation=cv2.INTER_CUBIC) * 0.8 * SC,
                 cv2.resize(rr.standard_normal((12, 21)).astype(np.float32), (OW, OH), interpolation=cv2.INTER_CUBIC) * 0.8 * SC))

def phase(t):
    """(split, gamma, vignette): split crushes greys into black/white early; later the greys open up."""
    keys = [(0, (0.80, 0.92, 0.18)), (30, (0.75, 0.92, 0.35)), (33.3, (0.45, 0.85, 0.16)), (53.3, (0.25, 0.82, 0.12)),
            (93.6, (0.08, 0.80, 0.16)), (104, (0.0, 0.78, 0.10)), (166, (0.0, 0.76, 0.08)), (178, (0.0, 0.76, 0.08))]
    for (ta, a), (tb, b) in zip(keys, keys[1:]):
        if ta <= t <= tb:
            u = (t - ta) / (tb - ta); return tuple(lerp(x, y, u) for x, y in zip(a, b))
    return keys[-1][1]

def finish(g, t, fi):
    split, gam, vig = phase(t)
    if split > 0:  # the divided world: greys pushed to black or white
        hard = 1 / (1 + np.exp(-(g - 0.42) * 12))
        g = g * (1 - split) + hard * split
    g = np.power(np.clip(g, 0, 1), gam)
    dx, dy = BOIL[(fi // 2) % 4]                                   # hand-drawn line boil on twos
    g = cv2.remap(g, xx + dx, yy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    g = g * (1 + PAPER) * np.clip(1 - vig * RAD ** 1.3, 0, 1)
    g = g + GRAIN[(fi // 2) % 6] * 0.016
    return np.clip(g, 0, 1)

def ink_mask(u, seed):
    rr = np.random.default_rng(seed)
    n = cv2.resize(rr.random((10, 18)).astype(np.float32), (OW, OH), interpolation=cv2.INTER_CUBIC)
    n2 = cv2.resize(rr.random((60, 107)).astype(np.float32), (OW, OH), interpolation=cv2.INTER_LINEAR)
    f = 0.75 * n + 0.25 * n2; f = (f - f.min()) / (f.max() - f.min())
    return np.clip((u * 1.35 - f) * 7, 0, 1)
_edges = {}
def charcoal_lines(img, key):
    if key not in _edges:
        g8 = (img * 255).astype(np.uint8)
        e = cv2.Canny(cv2.GaussianBlur(g8, (3, 3), 0), 50, 130).astype(np.float32) / 255
        order = cv2.resize(np.random.default_rng(3).random((27, 48)).astype(np.float32), (OW, OH), interpolation=cv2.INTER_CUBIC)
        order = 0.55 * order + 0.45 * (xx / OW * 0.5 + (1 - yy / OH) * 0.5); order = (order - order.min()) / (order.max() - order.min())
        _edges[key] = (cv2.GaussianBlur(e, (0, 0), 0.8 * SC + 0.3), order)
    return _edges[key]

def pencil_intro(t):
    base = still(f"{ROOT}/v2/art/v2a_city.jpg")
    e, order = charcoal_lines(base, "intro")
    if t < 0.8: return np.zeros((OH, OW), np.float32)
    reveal = np.clip(((t - 0.8) / 3.4 * 1.2 - order) * 10, 0, 1)
    img = e * reveal * 0.9
    if t > 3.6:
        v = ease((t - 3.6) / 2.4); img = img * (1 - v) + base * v
    return img

LOGO = None
def logo_card(u):
    global LOGO
    if LOGO is None:
        from PIL import Image, ImageDraw, ImageFont
        paper = np.full((H, W), 0.78, np.float32)
        lg4 = cv2.imread(f"{ROOT}/logo/logo_mono.png", cv2.IMREAD_UNCHANGED)
        lg = cv2.cvtColor(lg4[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; la = lg4[..., 3].astype(np.float32) / 255
        lw = int(W * 0.62); lh = int(lw * lg.shape[0] / lg.shape[1])
        lg = cv2.resize(lg, (lw, lh), interpolation=cv2.INTER_AREA); la = cv2.resize(la, (lw, lh), interpolation=cv2.INTER_AREA)
        card = paper.copy(); y0 = int(H * 0.40 - lh / 2); x0 = (W - lw) // 2
        card[y0:y0 + lh, x0:x0 + lw] = card[y0:y0 + lh, x0:x0 + lw] * (1 - la) + lg * la
        im = Image.new("L", (W, H), 0); d = ImageDraw.Draw(im)
        font = f"{ROOT}/../vision-bones-mv/fonts/Anton-Regular.ttf"
        for txt, sz, y in (("BROKEN PEOPLE", 66, int(H * 0.775)), ("(ACOUSTIC)", 38, int(H * 0.865))):
            f = ImageFont.truetype(font, sz); sp = 10; ws = [d.textlength(ch, font=f) for ch in txt]
            x = (W - sum(ws) - sp * (len(txt) - 1)) / 2
            for ch, w_ in zip(txt, ws): d.text((x, y), ch, fill=255, font=f); x += w_ + sp
        ta = np.asarray(im, np.float32) / 255
        title = card * (1 - ta * 0.88) + 0.12 * ta * 0.88
        LOGO = [cv2.resize(x, (OW, OH), interpolation=cv2.INTER_AREA) for x in (paper, card, title)]
    paper, card, title = LOGO
    m = ink_mask(min(1, u * 1.5), 77); img = paper * (1 - m) + card * m
    if u > 0.45: a = min(1, (u - 0.45) / 0.3); img = img * (1 - a) + title * a
    return img

def beat_pulse(t):
    """Chorus: a tiny push on each beat so the image breathes with the band."""
    if not (53.3 <= t < 93.6): return 1.0
    d = t - BEATS[BEATS <= t][-1] if (BEATS <= t).any() else 9
    return 1.0 + 0.012 * math.exp(-d * 9)

# ------------------------------------------------------------------ frame
def frame(fi):
    t = fi / FPS
    i = next((k for k, s in enumerate(SHOTS) if s["start"] <= t < s["end"]), len(SHOTS) - 1)
    cur = SHOTS[i]; nxt = SHOTS[i + 1] if i + 1 < len(SHOTS) else None
    if cur["id"] == "logo":
        u = (t - cur["start"]) / (cur["end"] - cur["start"]); g = logo_card(u)
        if t - cur["start"] < 0.9:
            prev = SHOTS[i - 1]; v = ease((t - cur["start"]) / 0.9)
            g = finish(shot_image(prev, t, fi), t, fi) * (1 - v) + g * v
        return np.clip(g * (1 + PAPER * 0.5) + GRAIN[(fi // 2) % 6] * 0.01, 0, 1)
    g = pencil_intro(t) if cur["id"] == "intro" else shot_image(cur, t, fi)
    p = beat_pulse(t)
    if p > 1.0005: g = warp(g, p)
    # transition INTO the next shot, over the end of this one
    if nxt is not None and nxt["id"] != "logo":
        tr = nxt.get("trans", "cut"); td = nxt.get("trans_dur", {"black": 0.7, "white": 0.2, "ink": 0.8, "dissolve": 0.6, "lines": 1.2}.get(tr, 0))
        if tr != "cut" and cur["end"] - t < td:
            u = 1 - (cur["end"] - t) / td
            if tr == "black": g = g * (1 - ease(u))
            elif tr == "white": g = g * (1 - u) + 1.0 * u
            else:
                g2 = shot_image(nxt, nxt["start"], fi)
                if tr == "ink": m = ink_mask(u, sum(map(ord, nxt["id"]))); g = g * (1 - m) + g2 * m
                elif tr == "dissolve": g = g * (1 - ease(u)) + g2 * ease(u)
                elif tr == "lines":
                    e, order = charcoal_lines(g2, nxt["id"]); rev = np.clip((u * 1.25 - order) * 8, 0, 1)
                    g = g * (1 - ease(u) * 0.85) + 0.85 * ease(u) * 0.92      # fade toward bare paper
                    g = np.minimum(g, 1 - e * rev * 0.9)                      # charcoal lines draw the next shot
    # arrival side of a black or white transition
    tin = t - cur["start"]
    if cur.get("trans") == "black" and tin < 0.6: g = g * ease(tin / 0.6)
    if cur.get("trans") == "white" and tin < 0.35: g = g * ease(tin / 0.35) + (1 - ease(tin / 0.35))
    if cur.get("trans") == "lines" and tin < 0.8:
        e, order = charcoal_lines(g, cur["id"]); v = ease(tin / 0.8); g = g * v + np.clip(1 - e * 0.9, 0, 1) * (1 - v)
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
