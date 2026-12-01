"""Original synthesized TEMP track for the infographic (placeholder until licensed/commissioned music).
Upbeat, light electronic: 120 BPM, soft kick, offbeat hats, plucky house chords, marimba arpeggio.
Usage: python3 -I music.py <cues.json> <out.wav>
cues.json: {"frames": N, "fps": 30, "full_from": frame, "outro_from": frame,
            "click": [frames], "whoosh": [frames], "tick": [frames], "soft": [frames],
            "warm": [[from, to], ...]}   # warm = stripped-back section (no kick, softer)
"""
import json, sys, wave
import numpy as np

cfg = json.load(open(sys.argv[1]))
FPS = cfg.get("fps", 30)
SR = 48000
BPM = 120
SPB = 60 / BPM
DUR = cfg["frames"] / FPS
N = int(DUR * SR)
rs = np.random.default_rng(7)
L = np.zeros(N + SR * 2)
R = np.zeros(N + SR * 2)
fr2s = lambda fr: fr / FPS
warm = [(a / FPS, b / FPS) for a, b in cfg.get("warm", [])]
in_warm = lambda sec: any(a <= sec < b for a, b in warm)
full_from = fr2s(cfg.get("full_from", 0))
outro_from = fr2s(cfg.get("outro_from", cfg["frames"]))


def add(sig, sec, g=1.0, pan=0.0):
    i = int(sec * SR)
    if i >= N or i < 0:
        return
    j = min(len(L), i + len(sig))
    L[i:j] += sig[: j - i] * g * (1 - pan)
    R[i:j] += sig[: j - i] * g * (1 + pan)


def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi:
        X *= 1 / np.sqrt(1 + (f / hi) ** 4)
    if lo:
        X *= 1 - 1 / np.sqrt(1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))


hz = lambda m: 440 * 2 ** ((m - 69) / 12)
tt = lambda d: np.arange(int(d * SR)) / SR


def kick():
    t = tt(0.3)
    f = 50 + 95 * np.exp(-t * 38)
    return np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11))


def hat(d=0.04, g=1.0):
    t = tt(d)
    return filt(rs.standard_normal(len(t)), lo=8000) * np.exp(-t * 110) * g


def clap():
    t = tt(0.18)
    env = sum(np.exp(-np.maximum(t - o, 0) * 60) * (t >= o) for o in (0, 0.011, 0.022))
    return filt(rs.standard_normal(len(t)), lo=1100, hi=5000) * env * 0.8


def pluck_chord(ms, d=0.28):
    t = tt(d)
    x = sum(2 * ((t * hz(m) * (1 + dt)) % 1) - 1 for m in ms for dt in (-0.003, 0.003))
    cutoff_env = np.exp(-t * 14)
    # two-band approximation of a closing filter
    bright = filt(x, hi=3200) * cutoff_env
    dark = filt(x, hi=700) * (1 - cutoff_env)
    return (bright + dark * 0.6) * np.exp(-t * 7) / len(ms)


def marimba(m, d=0.35):
    t = tt(d)
    f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)) * np.exp(-t * 11)


def bass(m, d):
    t = tt(d)
    f = hz(m)
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * t)
    return filt(x, hi=380) * np.minimum(1, t * 200) * np.exp(-t * 3.5)


def pad(ms, d):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * hz(m) * t * (1 + dt)) for m in ms for dt in (-0.002, 0.002))
    return x * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5) / len(ms)


# F maj7 – G6 – E m7 – A m7  (bright, slightly playful)
prog = [
    (41, [65, 69, 72, 76]),
    (43, [67, 71, 74, 76]),
    (40, [64, 67, 71, 74]),
    (45, [64, 67, 69, 72]),
]
bar = SPB * 4
nbars = int(np.ceil(DUR / bar)) + 1
sidechain = np.ones(len(L))

for b in range(nbars):
    t0 = b * bar
    root, ch = prog[b % 4]
    full = t0 >= full_from - 1e-6
    w = in_warm(t0)
    out = t0 >= outro_from
    # pad: always, warmer and louder in warm sections
    add(pad([m - 12 for m in ch], bar + 0.4), t0, 0.06 if not w else 0.09)
    for beat in range(4):
        tb = t0 + beat * SPB
        if tb >= DUR:
            break
        if not w and not out:
            add(kick(), tb, 0.55 if full else 0.35)
            i = int(tb * SR)
            k = np.arange(int(0.25 * SR)) / SR
            j = min(len(sidechain), i + len(k))
            sidechain[i:j] = np.minimum(sidechain[i:j], 1 - 0.55 * np.exp(-k[: j - i] * 14))
            add(hat(), tb + SPB / 2, 0.16, 0.25)
            if full and beat in (1, 3):
                add(clap(), tb, 0.22)
            if full:
                for s in (1, 3):
                    add(hat(0.02, 0.5), tb + s * SPB / 4, 0.08, -0.3)
        # offbeat chord stabs
        add(pluck_chord(ch), tb + SPB / 2, 0.16 if not w else 0.1)
        # bass: syncopated 8ths
        if not w:
            for e, on in enumerate([1, 0, 1, 1]):
                if on:
                    add(bass(root - 12 + (12 if e == 3 else 0), SPB / 2), tb + e * SPB / 4 * 2 / 2, 0.22 if full else 0.14)
    # marimba arpeggio in 16ths (from full section)
    if full:
        arp = [ch[0], ch[2], ch[1], ch[3], ch[2], ch[0] + 12, ch[3], ch[1]]
        for s in range(16):
            if s % 4 == 3 and not w:
                continue
            add(marimba(arp[s % 8] + (0 if not w else -12)), t0 + s * SPB / 4, 0.09 if not w else 0.07, (-0.35, 0.35)[s % 2])

# apply sidechain pump to everything except kick by ducking the whole bus lightly
mixL = L * (0.75 + 0.25 * sidechain)
mixR = R * (0.75 + 0.25 * sidechain)
if cfg.get("sfx_only"):
    mixL[:] = 0
    mixR[:] = 0

# ---- subtle SFX ----
def click():
    t = tt(0.03)
    return np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 220)


def tick():
    t = tt(0.02)
    return filt(rs.standard_normal(len(t)), lo=3000) * np.exp(-t * 300)


def whoosh(d=0.45):
    t = tt(d)
    env = np.sin(np.pi * t / d) ** 2
    return filt(rs.standard_normal(len(t)), lo=400, hi=3500) * env


def soft():
    t = tt(0.5)
    f = 70 + 60 * np.exp(-t * 20)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


for fr in cfg.get("click", []):
    s = click(); i = int(fr2s(fr) * SR); mixL[i:i + len(s)] += s * 0.10; mixR[i:i + len(s)] += s * 0.10
for fr in cfg.get("tick", []):
    s = tick(); i = int(fr2s(fr) * SR); mixL[i:i + len(s)] += s * 0.07; mixR[i:i + len(s)] += s * 0.07
for fr in cfg.get("whoosh", []):
    s = whoosh(); i = int(fr2s(fr - 7) * SR); mixL[i:i + len(s)] += s * 0.06; mixR[i:i + len(s)] += s * 0.06
for fr in cfg.get("soft", []):
    s = soft(); i = int(fr2s(fr) * SR); mixL[i:i + len(s)] += s * 0.22; mixR[i:i + len(s)] += s * 0.22

mix = np.stack([mixL[:N], mixR[:N]], 1)
# fade in 0.05 s, fade out 1.2 s
mix[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
fo = int(1.2 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
if cfg.get("sfx_only"):
    mix = np.clip(mix * cfg.get("sfx_gain", 1.0), -1, 1)
else:
    mix = np.tanh(mix * 1.4) / np.tanh(1.4)
    mix /= np.max(np.abs(mix)) / 0.89
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
print("wrote", sys.argv[2], round(N / SR, 2), "s")
