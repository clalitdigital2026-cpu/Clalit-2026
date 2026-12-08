#!/usr/bin/env python3
"""v3 POC audio: places the narration on the music's beat map, adds SFX, ducks and masters.

Inputs  (public/v3):  music/open_B.mp3, music/finale_A.mp3 (ElevenLabs Music), vo/*.mp3 + vo/words.json
                      (ElevenLabs eleven_v4, voice Nimrod), sfx/*.mp3 (ElevenLabs SFX)
Outputs: public/v3/audio/poc{1,2}_mix.wav (+ _vo/_music/_sfx stems) and src/v3/timing.json
         (word times, beat grid and hit points in POC time, consumed by the Remotion compositions).
"""
import json, subprocess
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
P = ROOT / "public" / "v3"
OUT = P / "audio"; OUT.mkdir(exist_ok=True)
SR = 48000
words = json.loads((P / "vo" / "words.json").read_text())


def load(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"])
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def place(buf, clip, t, gain=1.0):
    i = int(round(t * SR))
    if i < 0:
        clip, i = clip[-i:], 0
    n = min(len(clip), len(buf) - i)
    if n > 0:
        buf[i:i + n] += clip[:n] * gain


def seg(x, a, b, fade=0.012):
    y = x[int(a * SR):int(b * SR)].copy()
    f = int(fade * SR)
    y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f:] *= np.linspace(1, 0, f)[:, None]
    return y


def db(v):
    return 10 ** (v / 20)


def envelope(x, win=0.05):
    m = np.abs(x).max(axis=1)
    w = int(win * SR)
    return np.convolve(m, np.ones(w) / w, "same")


def duck(music, vo, depth_db=-12.0, att=0.05, rel=0.6):
    env = envelope(vo)
    on = (env > 0.01).astype(np.float32)
    # smooth gate -> gain curve
    out = np.zeros_like(on); g = 0.0
    a, r = 1 / (att * SR), 1 / (rel * SR)
    for i in range(0, len(on), 48):  # 1 ms steps
        tgt = on[i]
        g = min(1, g + a * 48) if tgt > g else max(0, g - r * 48)
        out[i:i + 48] = g
    gain = 1 + (db(depth_db) - 1) * out
    return music * gain[:, None]


def vo_chain(x):
    # gentle presence: high-pass 90 Hz + 3 kHz lift, light compression (ffmpeg)
    tmp_in, tmp_out = OUT / "_vo_in.wav", OUT / "_vo_out.wav"
    sf.write(tmp_in, x, SR)
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(tmp_in), "-af",
                           "highpass=f=90,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=250:t=q:w=1:g=-2,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2",
                           str(tmp_out)])
    y, _ = sf.read(tmp_out, dtype="float32"); tmp_in.unlink(); tmp_out.unlink()
    return y


def voice_space(x):
    """v3.2: carve the speech band out of the music (client: music masked the narration)"""
    tin, tout = OUT / "_mi.wav", OUT / "_mo.wav"
    sf.write(tin, x, SR)
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(tin), "-af",
                           "equalizer=f=2200:t=q:w=1.0:g=-5,equalizer=f=900:t=q:w=1.2:g=-2.5", str(tout)])
    y, _ = sf.read(tout, dtype="float32"); tin.unlink(); tout.unlink()
    return y


def master(stems, name, dur):
    mix = sum(stems.values())
    sf.write(OUT / f"{name}_premaster.wav", mix, SR)
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(OUT / f"{name}_premaster.wav"), "-af",
                           "loudnorm=I=-14:TP=-1.0:LRA=11:linear=true,aresample=48000", "-t", f"{dur}", str(OUT / f"{name}_mix.wav")])
    (OUT / f"{name}_premaster.wav").unlink()
    for k, v in stems.items():
        sf.write(OUT / f"{name}_{k}.wav", v, SR)


def word_times(take, offset, parts=None):
    """parts: list of (first_idx, last_idx, offset) to re-space sections of one take"""
    res = []
    for i, (w, a, b) in enumerate(words[take]["words"]):
        off = offset
        if parts:
            for i0, i1, o in parts:
                if i0 <= i <= i1:
                    off = o
        res.append({"w": w, "s": round(a + off, 3), "e": round(b + off, 3)})
    return res


sfx = {k: load(P / "sfx" / f"{k}.mp3") for k in ["whoosh", "glitch", "impact", "logo_reveal"]}
timing = {}

# ---------------------------------------------------------------- POC 1: opening, 0:00-0:15.5
D1 = 15.5
music = load(P / "music" / "open_B.mp3")
beat0, BEAT = 0.49, 0.4644  # beat grid from librosa (129.2 BPM); downbeat every 4 beats
m = np.zeros((int(D1 * SR), 2), np.float32)
place(m, music[: int(16.0 * SR)], 0)
m[int(15.0 * SR):] *= np.linspace(1, 0.0, len(m) - int(15.0 * SR))[:, None] ** 0.5
VO1 = 1.2
vo_src = load(P / "vo" / words["s1"]["file"])
# v3.4: the first sentence is a new single take (s1a.mp3: "...משנה את כללי המשחק בעולם כולו!" in one breath,
# client: it must not sound spliced). The rest of S1 ("ובכללית...") stays the original take, at the same time.
NEW_AT, OLD_FROM, OLD_SHIFT = 1.3, 4.42, 1.0   # POC times: new take starts at 1.3; old "ובכללית" (src 4.539) lands at 5.539
s1a = load(P / "vo" / "s1a.mp3")
s1 = np.zeros((int((11.62 + OLD_SHIFT - VO1) * SR), 2), np.float32)
place(s1, seg(s1a, 0.0, 4.05, fade=0.06), NEW_AT - VO1, db(-2.2))           # matched to the old take's speech level
place(s1, seg(vo_src, OLD_FROM, 11.62), OLD_FROM + OLD_SHIFT - VO1)
vo = np.zeros_like(m)
place(vo, vo_chain(s1), VO1)
w1 = word_times("s1a", NEW_AT) + word_times("s1", OLD_SHIFT)[9:]
# v3.1: calmer opening (client: too many cuts). Five images instead of twelve.
cuts1 = [0.49, 5.45, 8.36, 10.0, 12.0]   # v3.2: earth holds through "בעולם כולו"
s = np.zeros_like(m)
place(s, sfx["impact"], 0.47, db(-6))
for t in [5.45, 10.0, 12.0]:
    place(s, sfx["whoosh"], t - 0.35, db(-13))
place(s, sfx["glitch"], 8.36 - 0.05, db(-17))
place(s, sfx["impact"], 15.33, db(-4))
master({"music": duck(voice_space(m), vo) * db(-5), "vo": vo * db(1.5), "sfx": s}, "poc1", D1)
timing["poc1"] = {"duration": D1, "words": w1, "cuts": cuts1, "beats": [round(beat0 + k * BEAT, 3) for k in range(34)], "hit": 15.35}

# ---------------------------------------------------------------- POC 2: human ending + finale
# music: finale_A from 0.8 s; beat-aligned splice 20.828 -> 25.449 (10 beats) so the end card holds ~3.5 s on the final chord
SKIP, SPL_A, SPL_B = 0.8, 20.828, 25.449
music = load(P / "music" / "finale_A.mp3")
a = seg(music, SKIP, SPL_A + 0.03, 0.005)
b = seg(music, SPL_B - 0.03, 30.0, 0.005)
xf = int(0.06 * SR)
mus = np.concatenate([a[:-xf], a[-xf:] * np.linspace(1, 0, xf)[:, None] + b[:xf] * np.linspace(0, 1, xf)[:, None], b[xf:]])
D2 = round(len(mus) / SR, 2)
m = mus
T = lambda mt: mt - SKIP  # music time -> POC time (before splice)
vo_src = load(P / "vo" / words["s7"]["file"])
vo = np.zeros_like(m)
# three phrases of one take; offsets put "יש אדם" just after the music drop and "מובילה" on the rebuild hit
O1, O2, O3 = T(1.28), T(1.34) - 0.3, T(1.58)   # v3.1: "יש אדם" 0.3 s tighter after the drop
place(vo, vo_chain(seg(vo_src, 0.0, 6.36)), O1)
place(vo, vo_chain(seg(vo_src, 6.36, 9.95)), O2 + 6.36)
place(vo, vo_chain(seg(vo_src, 9.95, 19.2)), O3 + 9.95)
w2 = word_times("s7", O1, parts=[(15, 22, O2), (23, 99, O3)])
s = np.zeros_like(m)
place(s, sfx["glitch"], 1.80, db(-15)); place(s, sfx["whoosh"], 2.85, db(-13)); place(s, sfx["glitch"], 3.90, db(-15)); place(s, sfx["whoosh"], 4.80, db(-13))
place(s, sfx["impact"], T(7.45), db(-20))          # v3.1: barely there, the drop should feel smooth
place(s, sfx["logo_reveal"], T(16.67) - 0.9, db(-12))
place(s, sfx["logo_reveal"], T(16.67) + 2.08 - 0.9, db(-17))   # v3.2: shimmer as the burst locks into the logo


def env_db(n, pts):
    """piecewise-linear gain curve in dB over (time, dB) points"""
    t = np.arange(n) / SR
    return (10 ** (np.interp(t, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]


# v3.1: soften the drop into "יש אדם" and let the music come back gradually instead of slamming in
DR, RB = T(7.45), T(16.67)
m = m * env_db(len(m), [(0, 0), (DR - 0.4, 0), (DR - 0.05, -7), (DR + 1.2, -5), (DR + 2.5, 0),
                         (RB - 4.5, 0), (RB - 3.0, 3), (RB - 0.3, 3), (RB, -9), (RB + 3.5, -3), (99, -3)])
master({"music": duck(voice_space(m), vo, depth_db=-11) * db(-4), "vo": vo * db(1.5), "sfx": s}, "poc2", D2)
timing["poc2"] = {"duration": D2, "words": w2, "drop": round(T(7.45), 3), "rebuild": round(T(16.67), 3),
                  "splice": round(T(SPL_A), 3), "beats": [round(T(1.881) + k * 0.4644, 3) for k in range(60)]}

(ROOT / "src" / "v3").mkdir(exist_ok=True)
(ROOT / "src" / "v3" / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1))
for k in ["poc1", "poc2"]:
    print(k, timing[k]["duration"], " ".join(f'{w["w"]}@{w["s"]}' for w in timing[k]["words"]))
