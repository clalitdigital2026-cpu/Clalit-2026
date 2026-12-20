#!/usr/bin/env python3
"""v4 audio: narration (8 sections on the brief's slots) + score_A + soft SFX, ducked and mastered.
Output: public/v4/audio/film4_mix.wav (+ stems). Same VO placement as tools/v4/build_vo.py."""
import subprocess, json
from pathlib import Path
import numpy as np, soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
P = ROOT / "public"; OUT = P / "v4" / "audio"; OUT.mkdir(parents=True, exist_ok=True)
SR, DUR = 48000, 90.0
SLOTS = [(1, 0, 0.8), (2, 8, 0.4), (3, 19, 0.5), (4, 28, 0.6), (5, 43, 0.5), (6, 55, 0.6), (7, 69, 0.5), (8, 82, 0.7)]

def load(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"])
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def place(buf, clip, t, gain=1.0):
    i = int(round(t * SR)); n = min(len(clip), len(buf) - i)
    if n > 0: buf[i:i + n] += clip[:n] * gain

def db(v): return 10 ** (v / 20)

def ff(x, af):
    a, b = OUT / "_i.wav", OUT / "_o.wav"; sf.write(a, x, SR)
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(a), "-af", af, str(b)])
    y, _ = sf.read(b, dtype="float32"); a.unlink(); b.unlink(); return y

def duck(music, vo, depth_db=-9.0, att=0.08, rel=0.9):
    m = np.abs(vo).max(axis=1); w = int(0.05 * SR)
    on = (np.convolve(m, np.ones(w) / w, "same") > 0.01).astype(np.float32)
    g, out, a, r = 0.0, np.zeros_like(on), 48 / (att * SR), 48 / (rel * SR)
    for i in range(0, len(on), 48):
        g = min(1, g + a) if on[i] > g else max(0, g - r); out[i:i + 48] = g
    return music * (1 + (db(depth_db) - 1) * out)[:, None]

N = int(DUR * SR)
vo = np.zeros((N, 2), np.float32)
for s, t0, lead in SLOTS:
    place(vo, load(P / "v4/vo/takes" / f"sec{s}a.mp3"), t0 + lead)
vo = ff(vo, "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2,equalizer=f=250:t=q:w=1:g=-1.5,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=150:makeup=2")[:N]

mus = np.zeros((N, 2), np.float32)
place(mus, load(P / "v4/music/score_A.mp3"), 0.0, db(-4))
mus = ff(mus, "equalizer=f=2200:t=q:w=1.0:g=-5,equalizer=f=900:t=q:w=1.2:g=-2.5")[:N]
mus = duck(mus, vo)
fade = np.ones(N, np.float32); k = int(1.5 * SR); fade[-k:] = np.linspace(1, 0, k) ** 2
mus *= fade[:, None]

sfx = np.zeros((N, 2), np.float32)
wh, imp, logo = (load(P / "v3/sfx" / f"{n}.mp3") for n in ("whoosh", "impact", "logo_reveal"))
for t, g in [(10.85, -16), (19.0, -18), (28.2, -15), (30.85, -14), (38.2, -17), (43.2, -17), (64.0, -17), (69.2, -16), (80.9, -15)]:
    place(sfx, wh, t, db(g))
place(sfx, imp, 55.45, db(-9))    # the big reveal: scale of Clalit
place(sfx, imp, 31.0, db(-17))    # AI Factory
place(sfx, logo, 81.9, db(-16))   # world converges back into the room
place(sfx, logo, 86.2, db(-13))   # end card

mix = vo + mus + sfx
sf.write(OUT / "_pre.wav", mix, SR)
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(OUT / "_pre.wav"), "-af",
                       "loudnorm=I=-14:TP=-1.0:LRA=11:linear=true,aresample=48000", "-t", str(DUR), str(OUT / "film4_mix.wav")])
(OUT / "_pre.wav").unlink()
for n, x in (("vo", vo), ("music", mus), ("sfx", sfx)): sf.write(OUT / f"film4_{n}.wav", x, SR)
print("ok")
