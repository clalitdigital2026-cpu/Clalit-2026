#!/usr/bin/env python3
"""Original score + sound design + final mix, fully synthesized in code (numpy/scipy).

No samples, no third-party music: everything here is generated, so it is license-free.
Inputs : src/timeline.json, public/vo/*.wav
Outputs: public/audio/mix.wav  (used by the Remotion render)
         out/stems/{voiceover,music,sfx}.wav + out/stems/music_only.mp3

Every musical hit and sound effect is anchored to the same scene starts / spoken-word
timestamps that the visuals use (see W() below and src/cues.ts).
"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
TL = json.loads((ROOT / "src/timeline.json").read_text())
SR = 48000
DUR = TL["durationSeconds"]
N = int(DUR * SR) + SR * 2
rng = np.random.default_rng(7)
SC = {s["id"]: s for s in TL["scenes"]}
VOI = {v["id"]: v for v in TL["vo"]}


def W(line, idx=0, end=False):
    """absolute time of word idx of a VO line"""
    w = VOI[line]["words"][idx]
    return w["end"] if end else w["start"]


def S(sid):
    return SC[sid]["start"]


# ---------------------------------------------------------------- helpers
def buf():
    return np.zeros((N, 2), np.float32)


def add(dst, x, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(x) <= 0:
        return
    if x.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        x = np.stack([x * l * 1.414, x * r * 1.414], 1)
    if i < 0:
        x = x[-i:]; i = 0
    n = min(len(x), N - i)
    dst[i:i + n] += x[:n] * gain


def env_adsr(n, a, d, s, r, sr=SR):
    a, d, r = int(a * sr), int(d * sr), int(r * sr)
    e = np.ones(n) * s
    if a: e[:min(a, n)] = np.linspace(0, 1, a)[:min(a, n)]
    if d and a < n: e[a:a + d] = np.linspace(1, s, d)[:max(0, min(d, n - a))]
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e


def saw(f, n, phase=0.0):
    t = np.arange(n) / SR
    return 2 * ((f * t + phase) % 1.0) - 1


def lp(x, fc, order=2):
    sos = signal.butter(order, min(fc, SR / 2 - 100), "low", fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def hp(x, fc, order=2):
    sos = signal.butter(order, fc, "high", fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], "band", fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def sweep_lp(x, f0, f1, blocks=64):
    """time-varying lowpass via overlap of block filters (cheap filter sweep)"""
    out = np.zeros_like(x)
    edges = np.linspace(0, len(x), blocks + 1).astype(int)
    for k in range(blocks):
        a, b = edges[k], edges[k + 1]
        fc = f0 * (f1 / f0) ** (k / max(1, blocks - 1))
        seg = x[max(0, a - 2000):b]
        y = lp(seg, fc)
        out[a:b] = y[-(b - a):]
    return out


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def reverb_ir(sec=3.2, damp=5000, seed=1):
    r = np.random.default_rng(seed)
    n = int(sec * SR)
    t = np.arange(n) / SR
    ir = r.standard_normal((n, 2)) * np.exp(-t * 6.9 / sec)[:, None]
    ir = lp(ir, damp)
    ir[: int(0.012 * SR)] *= 0.2
    return (ir / np.sqrt((ir ** 2).sum(0))).astype(np.float32)


def convolve(x, ir, wet=0.3):
    y = np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], 1)
    return x * (1 - wet) + y * wet * 3.0


# ---------------------------------------------------------------- instruments
def supersaw(freq, dur, cutoff=1800, voices=5, detune=0.12, a=0.8, r=1.5):
    n = int(dur * SR)
    out = np.zeros((n, 2))
    for k in range(voices):
        cents = (k - (voices - 1) / 2) * detune * 100 / ((voices - 1) / 2 or 1)
        f = freq * 2 ** (cents / 1200)
        s = saw(f, n, rng.random())
        p = (k / (voices - 1)) * 2 - 1 if voices > 1 else 0
        out[:, 0] += s * (1 - p) / 2; out[:, 1] += s * (1 + p) / 2
    out = lp(out, cutoff, 2) / voices
    return out * env_adsr(n, a, 0.5, 0.85, r)[:, None]


def pad_chord(notes, dur, cutoff=1600, gain=0.16, a=1.2, r=1.8):
    x = sum(supersaw(midi(m), dur, cutoff, a=a, r=r) for m in notes)
    return x * gain


def sub(freq, dur, a=0.05, r=0.3):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * env_adsr(n, a, 0.1, 0.9, r)


def pluck(freq, dur=0.25, cutoff=3000, bright=1.0):
    n = int(dur * SR)
    s = 0.6 * saw(freq, n) + 0.4 * np.sign(np.sin(2 * np.pi * freq * np.arange(n) / SR))
    e = np.exp(-np.arange(n) / SR * 14)
    return lp(s * e, cutoff * bright) * 0.5


def kick(level=1.0, dur=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 45 + 90 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 7) + 0.15 * rng.standard_normal(n) * np.exp(-t * 120)
    return np.tanh(x * 1.6) * level


def clap(level=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR
    e = np.zeros(n)
    for d in (0, 0.011, 0.022):
        e += (t >= d) * np.exp(-np.clip(t - d, 0, None) * 45)
    return bp(rng.standard_normal(n) * e, 900, 5000) * level * 0.5


def hat(level=1.0, open_=False):
    n = int((0.25 if open_ else 0.06) * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-t * (14 if open_ else 70)) * level * 0.35


def tom(freq=90, level=1.0):
    n = int(0.6 * SR); t = np.arange(n) / SR
    f = freq * (1 + 0.6 * np.exp(-t * 18))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * level


def piano(freq, dur=3.0, vel=0.7):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for h in range(1, 9):
        fh = freq * h * np.sqrt(1 + 0.0004 * h * h)
        if fh > 12000: break
        x += np.sin(2 * np.pi * fh * t + rng.random()) * (0.6 ** (h - 1)) * np.exp(-t * (0.9 + 0.7 * h))
    x += 0.04 * rng.standard_normal(n) * np.exp(-t * 200)  # hammer
    x *= env_adsr(n, 0.004, 0.05, 1.0, 0.25)
    return lp(x, 2500 + 4000 * vel) * vel * 0.35


def strings(notes, dur, gain=0.1, a=2.0):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for m in notes:
        for k, det in enumerate((-6, 0, 7)):
            vib = 1 + 0.003 * np.sin(2 * np.pi * (5.1 + k * 0.3) * t + k)
            f = midi(m) * 2 ** (det / 1200) * vib
            s = 2 * ((np.cumsum(f) / SR + rng.random()) % 1) - 1
            out[:, k % 2] += s
    out = lp(out, 2200, 2) * env_adsr(n, a, 0.5, 0.9, 2.0)[:, None]
    return out * gain / len(notes)


# ---------------------------------------------------------------- SFX
def _svf_bp(x, fc, q=0.9):
    """state-variable band-pass with a per-sample centre frequency (smooth, no stepping)"""
    y = np.zeros_like(x); lo = bp_ = 0.0
    f = 2 * np.sin(np.pi * np.clip(fc, 20, SR / 6) / SR)
    for i in range(len(x)):
        hp_ = x[i] - lo - q * bp_
        bp_ += f[i] * hp_
        lo += f[i] * bp_
        y[i] = bp_
    return y


def whoosh(dur=1.0, lo=300, hi=6000, rev=False):
    """soft air movement: pink noise through a smoothly swept band-pass + low body, asymmetric envelope"""
    n = int(dur * SR); t = np.linspace(0, 1, n)
    white = rng.standard_normal(n)
    pink = signal.lfilter([0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400], white)
    hi = min(hi, 2200); lo = max(lo, 120)
    shape = np.sin(np.pi * np.clip(t / 0.7, 0, 1) * 0.5) * (t < 0.7) + (t >= 0.7) * (1 - (t - 0.7) / 0.3 * 0.6)
    fc = lo * (hi / lo) ** shape
    y = _svf_bp(pink, fc, 1.2)
    body = lp(pink, 220) * 0.8
    e = np.where(t < 0.62, (t / 0.62) ** 2.2, np.exp(-(t - 0.62) * 9))
    if rev: e = t ** 2.5
    x = (y + body) * e
    x = x / (np.abs(x).max() + 1e-9)
    pan = np.linspace(-0.6, 0.6, n)
    return np.stack([x * (1 - pan) * 0.5, x * (1 + pan) * 0.5], 1) * 0.55


def impact(size=1.0, dur=3.5):
    n = int(dur * SR); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t * 9)) / SR) * np.exp(-t * 1.6)
    crack = lp(rng.standard_normal(n), 3500) * np.exp(-t * 9) * 0.5
    x = np.tanh((boom * 1.4 + crack) * 1.3) * size
    return np.stack([x, x], 1)


def _soft_hit(n_sec=0.4, cut=900):
    n = int(n_sec * SR); tt = np.arange(n) / SR
    return lp(rng.standard_normal(n), cut) * np.exp(-tt * 14) + np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 10) * 0.6


def riser_soft(dur=3.0, f0=200, f1=2400):
    """reverse-reverb swell (a soft hit's reverb tail played backwards): cinematic, no noise sweep, no chirp"""
    ir = reverb_ir(dur + 0.5, 3000, 5)
    hit = np.zeros(int((dur + 1.0) * SR)); h = _soft_hit(0.4, min(f1, 1500)); hit[:len(h)] = h
    tail = signal.fftconvolve(hit, ir[:, 0] if ir.ndim > 1 else ir)[: int(dur * SR)]
    x = tail[::-1]
    x = lp(x, 2800)
    x = x / (np.abs(x).max() + 1e-9) * (np.linspace(0, 1, len(x)) ** 1.2)
    return np.stack([x, np.roll(x, 300)], 1) * 0.55


def downlifter(dur=2.5):
    return riser(dur, 1600, 120)[::-1] * 0.7


def blip(freq=1800, dur=0.09, level=0.3):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * np.exp(-t * 40) * level


def digital_pulse_soft(level=0.5):
    """was a 3-tone beep; now a soft, low 'thock' accent"""
    return _soft_hit(0.35, 1100) * level * 0.7


def data_chatter_soft(dur=1.5, density=40, level=0.18):
    """removed (beepy); kept as silence so cue sheets stay valid"""
    return np.zeros(int(dur * SR))


def shimmer_soft(dur=3.0, root=74, level=0.25):
    """soft glass pad: an octave lower than before, slow attack, gentle vibrato (no pinging arpeggio)"""
    n = int(dur * SR); x = np.zeros((n, 2)); tt = np.arange(n) / SR
    att = np.minimum(1, tt / 0.35) ** 2 * np.exp(-tt * 0.9)
    for k, m in enumerate([root - 12, root - 5, root, root + 4]):
        vib = 1 + 0.002 * np.sin(2 * np.pi * (4.5 + k * 0.3) * tt)
        s_ = (np.sin(2 * np.pi * midi(m) * vib * tt) + 0.15 * np.sin(4 * np.pi * midi(m) * tt)) * att
        x[:, k % 2] += s_ * (0.9 - 0.12 * k)
    x = np.stack([lp(x[:, 0], 2600), lp(x[:, 1], 2600)], 1)
    return x * level * 0.7


def heartbeat(level=0.6):
    return np.concatenate([kick(level * 0.8, 0.22), np.zeros(int(0.06 * SR)), kick(level * 0.55, 0.3)])


def tick_soft(level=0.25):
    return _soft_hit(0.25, 800) * level * 0.5


def glitch_dissolve_soft(dur=1.8, level=0.3):
    """dissolve = a gentle reverse swell into air (no digital chatter)"""
    x = riser_soft(dur * 0.8)[:, 0]
    out = np.zeros(int(dur * SR)); out[:len(x)] = x[::-1] * np.linspace(1, 0, len(x)) ** 0.5
    return out * level



# --- original v1 effects (used from scene 2 on: infographic accents)
def riser(dur=3.0, f0=200, f1=2400):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    noise = sweep_lp(rng.standard_normal(n), f0 * 4, f1 * 6) * t ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t ** 1.5)) / SR) * t ** 3 * 0.25
    x = (noise * 0.5 + tone)
    return np.stack([x, np.roll(x, 240)], 1) * 0.6


def digital_pulse(level=0.5):
    x = np.concatenate([blip(2400, 0.05), blip(3200, 0.05), blip(4000, 0.12)]) * level
    return x


def data_chatter(dur=1.5, density=40, level=0.18):
    n = int(dur * SR); x = np.zeros(n)
    for _ in range(int(density * dur)):
        i = rng.integers(0, n - 3000)
        b = blip(rng.choice([1400, 2100, 2800, 3500, 4200]), 0.03 + 0.03 * rng.random(), 1)
        x[i:i + len(b)] += b * rng.random()
    return x * level


def shimmer(dur=3.0, root=74, level=0.25):
    n = int(dur * SR); x = np.zeros((n, 2))
    for k, m in enumerate([root, root + 7, root + 12, root + 16, root + 19, root + 24]):
        d = int(k * 0.07 * SR)
        tt = np.arange(n - d) / SR
        s = np.sin(2 * np.pi * midi(m) * tt) * np.exp(-tt * 1.4)
        x[d:, k % 2] += s
    return x * level


def tick(level=0.25):
    return blip(5200, 0.025, level) + np.pad(blip(2600, 0.02, level * 0.5), (0, int(0.005 * SR)))[:int(0.025 * SR)]


def glitch_dissolve(dur=1.8, level=0.3):
    x = data_chatter(dur, 90, 1.0)
    n = len(x); t = np.linspace(0, 1, n)
    return hp(x, 1500) * (1 - t) * level + whoosh(dur, 4000, 800)[:, 0] * 0.3 * t



# ================================================================ SCORE
music = buf(); drums = buf(); sfx = buf()
BPM = 110.0; BEAT = 60 / BPM; BAR = 4 * BEAT

# Chords (MIDI). Tech: D minor world. Human ending: F major warmth.
Dm, Bb, F, C, Gm, Am = [50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 58, 62], [45, 52, 57, 60]
A7sus = [45, 52, 57, 62]

# --- S1: mysterious opening (0 - 24)
add(music, sub(midi(26), 24.5, a=3.0, r=3.0)[:, None].repeat(2, 1) * 0.22, 0)
add(music, shimmer_soft(5, 86, 0.06), 0.3)
add(sfx, piano(midi(62), 3.5, 0.22), 0.45)                  # the first point of light (soft felt note)
add(sfx, riser_soft(2.6, 150, 1800) * 0.8, 0.6)                  # light splits into a network
add(sfx, impact(0.55, 2.5), S("s1") + 3.2)                  # "העולם משתנה"
prog1 = [Dm, Bb, F, C, Dm, Bb, Gm, A7sus]
for k, ch in enumerate(prog1):
    t0 = 3.2 + k * 2.6
    add(music, pad_chord(ch, 3.4, cutoff=700 + k * 180, gain=0.12, a=0.9, r=1.2), t0)
for k in range(int((24 - 5.0) / 0.75)):                      # heartbeat-like pulse
    if k % 2 == 0:
        add(drums, heartbeat(0.35 + 0.02 * k), 5.0 + k * 0.75)
for k in range(int((24 - 9) / (BEAT / 2))):                 # ticking clock
    add(drums, hat(0.25 if k % 2 else 0.12), 9 + k * BEAT / 2, pan=0.3)
# montage cuts: whooshes + flashes
for t, p in [(5.0, -0.5), (6.55, 0.5), (8.0, -0.3), (10.0, 0.4), (14.0, -0.4), (16.2, 0.4), (19.6, -0.2)]:
    add(sfx, whoosh(0.9, 250, 1800), t - 0.5, 0.4, pan=p)
for t in (5.1, 6.7):
    add(sfx, impact(0.3, 1.5), t)
add(sfx, impact(0.6, 3.0), W("s1_2", 5))                    # "וגם אנחנו שם"
add(sfx, shimmer_soft(3, 81, 0.12), W("s1_2", 5))
add(sfx, shimmer_soft(3, 86, 0.1), W("s1_5", 1))                 # "הזדמנות לשנות חיים"
add(sfx, riser_soft(2.4, 200, 2600), S("s2") - 2.4)
add(sfx, whoosh(1.4, 200, 7000), S("s2") - 0.7, 0.8)        # energy stream transition

# --- groove engine for 24 -> 152.5
def groove(t0, t1, prog, kick_on=True, clap_on=True, hats16=False, arp=True, bass=True, cutoff=2200, padgain=0.12):
    nb = int((t1 - t0) / BAR + 0.999)
    for b in range(nb):
        tb = t0 + b * BAR
        ch = prog[(b // 2) % len(prog)]
        if b % 2 == 0:
            add(music, pad_chord(ch, min(BAR * 2 + 0.6, t1 - tb + 0.6), cutoff=cutoff, gain=padgain, a=0.4, r=0.8), tb)
        for s16 in range(16):
            t = tb + s16 * BEAT / 4
            if t >= t1: break
            if arp:
                notes = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 24]
                add(music, pluck(midi(notes[s16 % 4]), 0.22, cutoff), t, 0.16, pan=(0.35 if s16 % 2 else -0.35))
            if bass and s16 % 2 == 0:
                add(music, lp(pluck(midi(ch[0] - 12), 0.3, 600), 400), t, 0.55)
            if kick_on and s16 % 4 == 0:
                add(drums, kick(0.9), t)
            if clap_on and s16 in (4, 12):
                add(drums, clap(0.7), t, pan=0.05)
            if hats16 or s16 % 2 == 1:
                add(drums, hat(0.45 if s16 % 4 == 2 else 0.25), t, pan=0.25)


# --- S2: the pulse enters (24 - 49.5)
s2, s3 = S("s2"), S("s3")
groove(s2, s2 + 6.0, [Dm, Bb], kick_on=False, clap_on=False, arp=True, bass=False, cutoff=900, padgain=0.11)
groove(s2 + 6.0, s3 - 2.2, [Dm, Bb, F, C], kick_on=True, clap_on=False, cutoff=1500, padgain=0.11)
for wi, (line, idx) in enumerate([("s2_2", 0), ("s2_2", 3), ("s2_2", 5)]):  # three engines materialise
    add(sfx, impact(0.35, 2.0), W(line, idx))
    add(sfx, shimmer(2.0, 74 + wi * 5, 0.09), W(line, idx))
add(sfx, impact(0.5, 2.5), W("s2_3", 7))                     # "ביסודות"
add(sfx, data_chatter(1.6, 30, 0.12), W("s2_4", 3))           # "ובהזרמת הדאטה"
add(sfx, riser(3.2, 160, 3000) * 1.1, s3 - 3.2)
add(music, sub(midi(26), 3.2, a=2.5, r=0.2)[:, None].repeat(2, 1) * 0.3, s3 - 3.2)

# --- S3: AI FACTORY (49.5 - 77.5)
add(sfx, impact(1.15, 4.5), s3)                               # the doors open
add(sfx, whoosh(1.6, 150, 8000), s3 - 0.3, 0.9)
add(sfx, impact(0.9, 4.0), W("s3_1", 2))                      # "AI Factory" title
add(sfx, shimmer(3.5, 79, 0.16), W("s3_1", 2))
groove(s3 + 0.0, s3 + 2.0, [Dm], kick_on=False, clap_on=False, arp=False, bass=False, padgain=0.1, cutoff=1200)
groove(s3 + 2.0, S("s4") - 3.5, [Dm, Bb, Gm, A7sus], hats16=True, cutoff=2600, padgain=0.12)
add(sfx, digital_pulse(0.55), W("s3_2", 6))                   # DGX
for line, idx in [("s3_2", 12), ("s3_2", 14), ("s3_2", 15)]:  # AWS / Google / Microsoft
    add(sfx, digital_pulse(0.45), W(line, idx), pan=0.3)
add(sfx, data_chatter(5.0, 30, 0.1), W("s3_2", 9))
for idx in (2, 4, 6):                                          # capabilities
    add(sfx, tick(0.4), W("s3_3", idx))
add(sfx, downlifter(3.0), S("s4") - 3.3)
groove(S("s4") - 3.5, S("s4"), [Dm], kick_on=False, clap_on=False, arp=True, bass=False, cutoff=900, padgain=0.1)

# --- S4: DATA (77.5 - 106.5)
s4 = S("s4")
add(sfx, whoosh(1.3, 200, 6000), s4 - 0.6, 0.8)
add(sfx, impact(0.8, 3.5), s4 + 0.9)                          # DATA title
groove(s4, s4 + 5.0, [Bb, F], kick_on=False, clap_on=False, cutoff=1400, padgain=0.11)
groove(s4 + 5.0, S("s5") - 1.6, [Bb, F, C, Dm], hats16=False, cutoff=2400, padgain=0.11)
add(sfx, data_chatter(3.0, 45, 0.13), W("s4_2", 2))           # real-time streams
add(sfx, glitch_dissolve(2.2, 0.32), W("s4_2", 13) - 0.4)     # documents dissolve (NLP)
add(sfx, shimmer(2.5, 81, 0.1), W("s4_3", 5))                 # "לתובנות"
add(sfx, impact(0.6, 3.0), W("s4_3", 5))
add(sfx, digital_pulse(0.5), W("s4_3", 10))                   # security lock
add(sfx, tick(0.35), W("s4_4", 3))
add(sfx, riser(1.6, 300, 2500), S("s5") - 1.6)

# --- S5 + S6: models and products, faster, brighter (106.5 - 152.5)
s5, s6, s7 = S("s5"), S("s6"), S("s7")
add(sfx, impact(0.75, 3.0), s5)
groove(s5, s6 - 0.0, [Gm, Bb, F, C], hats16=True, cutoff=3200, padgain=0.12)
add(sfx, blip(988, 0.35, 0.35), W("s5_2", 4))                  # early trend detected (alert ping)
add(sfx, blip(1318, 0.35, 0.3), W("s5_2", 4) + 0.16)
add(sfx, tick(0.35), W("s5_2", 7))
add(sfx, glitch_dissolve(1.4, 0.25), W("s5_3", 3))            # long record -> summary
add(sfx, shimmer(2.2, 86, 0.09), W("s5_3", 3) + 1.3)
for k in range(4):                                             # tom fill into S6
    add(drums, tom(110 - k * 12, 0.5), s6 - 0.8 + k * 0.2)
add(sfx, whoosh(1.0, 300, 6000), s6 - 0.5, 0.6)
groove(s6, s7 - 1.6, [Bb, F, C, Dm], hats16=True, cutoff=3400, padgain=0.12)
for line, idx in [("s6_3", 1), ("s6_3", 4), ("s6_3", 8)]:     # product cards
    add(sfx, digital_pulse(0.45), W(line, idx))
for line, idx in [("s6_4", 1), ("s6_4", 3), ("s6_4", 6)]:     # kinetic type hits
    add(sfx, impact(0.4, 1.6), W(line, idx))
add(sfx, downlifter(2.2), s7 - 2.0)
add(music, pad_chord(Dm, 3.0, cutoff=800, gain=0.1, a=0.2, r=2.5), s7 - 1.6)

# --- S7: the human ending (152.5 - 180)
prog_end = [(F, 2.6), (C, 2.6), (Dm, 2.6), (Bb, 2.6), (F, 2.6), (C, 2.6), (Dm, 2.6), (Bb, 2.6), (Gm, 1.8), (C, 1.8)]
t = s7 + 0.3
pianos = []
for ch, d in prog_end:
    if t > 176.3: break
    add(music, strings([m + 12 for m in ch], d + 1.5, gain=0.07 + 0.05 * (t - s7) / 24, a=1.2), t)
    for k, m in enumerate([ch[0] + 12, ch[2] + 12, ch[3] + 12, ch[1] + 24]):
        add(music, piano(midi(m), 2.6, 0.45 + 0.1 * (k == 0)), t + k * d / 4, pan=(k - 1.5) * 0.2)
    t += d
add(sfx, shimmer(4, 77, 0.08), W("s7_1", 15))                  # "יש אדם"
for line, idx in [("s7_2", 0), ("s7_3", 0), ("s7_3", 4)]:
    add(sfx, shimmer(2.5, 84, 0.06), W(line, idx))
# swell to the logo: timpani-like toms + riser + big final chord
logo_t = W("s7_5", 6, end=True) + 0.05
for k in range(10):
    add(drums, tom(70, 0.25 + 0.06 * k), logo_t - 3.0 + k * 0.3)
add(sfx, riser(3.2, 120, 3200) * 0.9, logo_t - 3.2)
add(sfx, impact(1.0, 5.0), logo_t)
add(sfx, shimmer(5.0, 77, 0.22), logo_t)
Fadd9 = [41, 53, 57, 60, 67, 72]
add(music, strings([m + 12 for m in Fadd9], 180 - logo_t + 1.5, gain=0.16, a=0.05), logo_t)
add(music, pad_chord(Fadd9, 180 - logo_t + 1.2, cutoff=2600, gain=0.1, a=0.05, r=2.6), logo_t)
for k, m in enumerate([53, 60, 65, 69, 72, 77]):
    add(music, piano(midi(m), 4.0, 0.6), logo_t + k * 0.06)
add(music, sub(midi(29), 180 - logo_t, a=0.01, r=2.5)[:, None].repeat(2, 1) * 0.35, logo_t)

# ================================================================ MIX
ir_big, ir_mid = reverb_ir(3.8, 4500, 1), reverb_ir(2.2, 6000, 2)
music = convolve(music, ir_big, 0.28)
drums = convolve(drums, ir_mid, 0.12)
sfx = convolve(sfx, ir_big, 0.22)
music_bus = music * 0.9 + drums * 0.55

# voiceover track
vo = np.zeros(N, np.float32)
import soundfile as sf
for v in TL["vo"]:
    x, sr = sf.read(ROOT / f"public/vo/{v['id']}.wav", dtype="float32")
    if x.ndim > 1: x = x.mean(1)
    i = int(v["start"] * SR); vo[i:i + len(x)] += x[: N - i]
# light broadcast polish on VO: high-pass, gentle presence lift, soft compression
vo = hp(vo, 70)
vo = vo + 0.18 * bp(vo, 2500, 6000)
peak = np.percentile(np.abs(vo[np.abs(vo) > 1e-4]), 99.5)
vo = np.tanh(vo / peak * 0.9) * 0.5
vo_st = np.stack([vo, vo], 1)

# sidechain ducking from the VO envelope
envv = np.abs(vo)
win = int(0.05 * SR)
envv = np.convolve(envv, np.ones(win) / win, "same")
active = (envv > 0.01).astype(np.float32)
att, rel = int(0.08 * SR), int(0.45 * SR)
duck = signal.lfilter([1 / rel], [1, -(1 - 1 / rel)], active)
duck = np.clip(duck * 3, 0, 1)
gain_music = 1 - 0.55 * duck            # about -7 dB under speech
gain_sfx = 1 - 0.3 * duck
music_bus *= gain_music[:, None]
sfx *= gain_sfx[:, None]

mix = vo_st * 1.0 + music_bus * 0.42 + sfx * 0.45
# final fade
end = int(DUR * SR)
fade = int(0.9 * SR)
mix[end - fade:end] *= np.linspace(1, 0, fade)[:, None]
mix = mix[:end]
mix = np.tanh(mix * 1.1) / 1.1

out_dir = ROOT / "out" / "stems"; out_dir.mkdir(parents=True, exist_ok=True)
(ROOT / "public/audio").mkdir(parents=True, exist_ok=True)


def save(path, x):
    x = x / max(1e-6, np.abs(x).max()) * 0.95
    sf.write(path, x.astype(np.float32), SR, subtype="PCM_24")


save(out_dir / "voiceover.wav", vo_st[:end])
save(out_dir / "music.wav", (music_bus / np.maximum(gain_music, 1e-3)[:, None])[:end])
save(out_dir / "sfx.wav", (sfx / np.maximum(gain_sfx, 1e-3)[:, None])[:end])
tmp = ROOT / "out" / "stems" / "_mix_raw.wav"
save(tmp, mix)
# loudness normalise the master to -14 LUFS / -1 dBTP (event playback)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", "loudnorm=I=-14:TP=-1.0:LRA=11",
                "-ar", "48000", "-c:a", "pcm_s24le", str(ROOT / "public/audio/mix.wav")], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(out_dir / "music.wav"), "-b:a", "320k", str(out_dir / "music_only.mp3")], check=True)
tmp.unlink()
print("audio done:", DUR, "s")
