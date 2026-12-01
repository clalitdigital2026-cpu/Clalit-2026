"""Original synthesized TEMP score for the animatic (not for release).
Reads src/copy.json so impacts land on every word cue. 125 BPM = 12 frames per beat at 25 fps."""
import json, wave, sys
import numpy as np

root = sys.argv[1]
cfg = json.load(open(f"{root}/src/copy.json"))
FPS, SR = cfg["fps"], 48000
END = max(s["start"] + s["dur"] for s in cfg["scenes"])
N = int(END / FPS * SR) + SR
L = np.zeros(N); R = np.zeros(N)
rs = np.random.default_rng(1)
S = lambda fr: int(fr / FPS * SR)
start = {s["id"]: s["start"] for s in cfg["scenes"]}
note = lambda m: 440 * 2 ** ((m - 69) / 12)

def add(sig, at, gain=1.0, pan=0.0):
    i = S(at) if isinstance(at, (int, float)) and not isinstance(at, np.integer) else at
    j = min(N, i + len(sig)); sig = sig[: j - i] * gain
    L[i:j] += sig * (1 - pan) ; R[i:j] += sig * (1 + pan)

def lowpass(x, cut):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (fr / cut) ** 4); return np.fft.irfft(X, len(x))
def highpass(x, cut):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (fr / cut) ** 4); return np.fft.irfft(X, len(x))

def kick(g=1.0):
    t = np.arange(int(0.35 * SR)) / SR
    f = 45 + 110 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * g
def impact(g=1.0, length=2.2):
    t = np.arange(int(length * SR)) / SR
    f = 32 + 90 * np.exp(-t * 7)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    nz = lowpass(rs.standard_normal(len(t)), 900) * np.exp(-t * 14) * 0.9
    return (sub + nz) * g
def hat(g=0.12):
    t = np.arange(int(0.05 * SR)) / SR
    return highpass(rs.standard_normal(len(t)), 7000) * np.exp(-t * 90) * g
def clap(g=0.25):
    t = np.arange(int(0.2 * SR)) / SR
    return lowpass(highpass(rs.standard_normal(len(t)), 900), 5000) * np.exp(-t * 25) * g
def whoosh(dur=0.8, g=0.3, rising=True):
    n = int(dur * SR); t = np.arange(n) / SR
    env = (t / dur) ** 2 if rising else np.exp(-t * 5)
    return lowpass(rs.standard_normal(n), 2500) * env * g
def saw(freq, dur, det=0.0):
    t = np.arange(int(dur * SR)) / SR
    out = sum(2 * ((t * freq * (1 + d)) % 1) - 1 for d in (-det, 0, det)) / 3
    return out
def pad(midis, dur, g=0.08, cut=1400, att=0.6):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(saw(note(m), dur, 0.004) for m in midis)
    env = np.minimum(1, t / att) * np.minimum(1, (dur - t) / 0.4)
    return lowpass(x, cut) * env * g
def piano(m, dur=3.5, g=0.22):
    t = np.arange(int(dur * SR)) / SR; f = note(m)
    x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.2 + k * 0.8)) / k ** 1.3 for k in range(1, 7))
    return x * np.minimum(1, t * 400) * g
def cello(m, dur, g=0.1):
    t = np.arange(int(dur * SR)) / SR; f = note(m) * (1 + 0.004 * np.sin(2 * np.pi * 5 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(ph * k) / k for k in range(1, 8))
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.0)
    return lowpass(x, 1800) * env * g

BEAT = cfg["beat"]; BAR = BEAT * 4
prog = [[40, 52, 55, 59], [36, 48, 55, 60], [43, 50, 55, 59], [38, 50, 54, 57]]  # Em C G D

# --- S1 drone, cut to silence 6 frames before the title ---
d0, d1 = 0, 246
n = S(d1 - d0); t = np.arange(n) / SR
drone = (np.sin(2*np.pi*41.2*t) + 0.6*np.sin(2*np.pi*55*t) + 0.3*np.sin(2*np.pi*82.4*t)) * np.minimum(1, t / 8) * 0.22
drone += lowpass(rs.standard_normal(n), 300) * np.minimum(1, t / 6) * 0.05
add(drone, d0)
add(whoosh(1.0, 0.25), 222 - 25)
add(impact(1.3, 3.5), 252)
add(pad(prog[0], 2.0, 0.06, 900), 252)

# --- pulse sections: kick + bass on every beat ---
def section(a, b, hats=False, claps=False, kick_g=0.8, bass_g=0.12, pad_g=0.05):
    fr = a
    while fr < b:
        bar = ((fr - a) // BAR) % 4
        add(kick(kick_g), fr)
        bn = note(prog[bar][0] + 12)
        add(lowpass(saw(bn, 0.22), 500) * np.exp(-np.arange(int(0.22*SR))/SR*6) * bass_g, fr)
        add(lowpass(saw(bn, 0.18), 500) * np.exp(-np.arange(int(0.18*SR))/SR*8) * bass_g * 0.7, fr + BEAT / 2)
        if hats:
            add(hat(), fr + BEAT / 2, pan=0.3); add(hat(0.06), fr, pan=-0.3)
        if claps and ((fr - a) // BEAT) % 2 == 1:
            add(clap(), fr)
        if (fr - a) % BAR == 0 and pad_g:
            add(pad(prog[bar], BAR / FPS, pad_g), fr)
        fr += BEAT

s2, s3, s4, s5, s6, s7, s8 = (start[k] for k in ["s2", "s3", "s4", "s5", "s6", "s7", "s8"])
section(s2, s3, kick_g=0.6, bass_g=0.08, pad_g=0.04)
section(s3, s4, hats=True, pad_g=0.05)
section(s4, s5 - 13, hats=True, claps=True, pad_g=0.06)
# S4 riser into hard silence at 1:01:12
add(whoosh((s5 - 13 - (s4 + 230)) / FPS, 0.35), s4 + 230)
rn = S(s5 - 13 - (s4 + 230)); tt = np.arange(rn) / SR
add(np.sin(2*np.pi*np.cumsum(200 + 1400*(tt/tt[-1])**2)/SR) * (tt/tt[-1])**2 * 0.06, s4 + 230)

# --- S5 piano + cello, no impacts ---
mel = [(25, [52, 64]), (73, [67]), (121, [48, 60]), (169, [64]), (217, [55, 59]), (265, [62]),
       (313, [50, 57]), (361, [66, 69]), (425, [52, 59, 64]), (473, [67])]
for at, ms in mel:
    for m in ms:
        add(piano(m, 4.0), s5 + at, pan=(m - 60) / 40)
add(cello(40, 8.0), s5 + 120); add(cello(43, 8.0, 0.08), s5 + 320); add(cello(40, 5, 0.08), s5 + 440)

# --- S6 rebuild: strings, then pulse ---
for i in range(0, 375 - 120, BAR):
    add(pad(prog[(i // BAR) % 4], BAR / FPS, 0.05, 1100, 1.2), s6 + i)
section(s6 + 150, s7, pad_g=0.0, kick_g=0.5, bass_g=0.08)

# --- S7 climax ---
section(s7, s7 + 252, hats=True, claps=True, kick_g=1.0, bass_g=0.15, pad_g=0.08)
fr = s7 + 252
while fr < s7 + 296:
    add(kick(1.0), fr); add(hat(0.15), fr); fr += BEAT / 2
add(whoosh(54 / FPS, 0.45), s7 + 296)
add(impact(1.4, 3.0), s8)

# --- S8: sustained chord, final hit on the logo, ring-out ---
add(pad([40, 47, 52, 55, 59], 7.5, 0.07, 1200, 1.0), s8)
add(impact(1.2, 3.5), s8 + 110)
add(piano(52, 4.0, 0.25), s8 + 110); add(piano(64, 4.0, 0.15), s8 + 110)

# --- impacts on every slam word ---
for sid, words in cfg["words"].items():
    for w in words:
        if w.get("mode") == "soft":
            continue
        g = 0.9 if w.get("red") else 0.65
        add(impact(g, 1.6), start[sid] + w["at"])
        add(whoosh(0.35, 0.18), start[sid] + w["at"] - 9)

# fade tail, master
fade_end = S(END - 2)
L[fade_end:] = 0; R[fade_end:] = 0
mix = np.stack([L, R], 1)[: S(END)]
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) / 0.89
pcm = (mix * 32767).astype("<i2")
with wave.open(f"{root}/public/temp_score.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok", len(pcm) / SR, "s")
