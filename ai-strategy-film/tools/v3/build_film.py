#!/usr/bin/env python3
"""v3 full film audio + timing.

Film = POC1 (opening, 0-15.35) + body (S2..S7a on the 140 s ElevenLabs score body_A, which starts on the
opening's final hit) + POC2 (human ending + finale).  Run tools/v3/build_poc_audio.py first (it builds the
POC stems this script reuses).

Narration placement follows the score's beat/hit map (129.2 BPM, all tracks share the grid):
  b = seconds into body_A; film time = BODY + b
  b29.0 hit  -> "מהתשתית!"        b33.5 big hit -> "ה-AI Factory"
  b59.5 hit  -> "הדאטה."          b89.6 hit     -> "היכולת השלישית"
  b129.3 restart -> "אז מה כל זה נותן לנו?"   body ends ~b137.5 -> POC2

Outputs: public/v3/audio/film_mix.wav (+ film_music/vo/sfx stems), src/v3/film.json (absolute word times).
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
ROOT = Path(__file__).resolve().parents[2]
P = ROOT / "public" / "v3"
OUT = P / "audio"
SR = 48000
words = json.loads((P / "vo" / "words.json").read_text())
poc = json.loads((ROOT / "src" / "v3" / "timing.json").read_text())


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


db = lambda v: 10 ** (v / 20)


def duck(music, vo, depth_db=-12.0, att=0.05, rel=0.6):
    m = np.abs(vo).max(axis=1)
    w = int(0.05 * SR)
    env = np.convolve(m, np.ones(w) / w, "same")
    on = (env > 0.01).astype(np.float32)
    out = np.zeros_like(on); g = 0.0
    a, r = 48 / (att * SR), 48 / (rel * SR)
    for i in range(0, len(on), 48):
        g = min(1, g + a) if on[i] > g else max(0, g - r)
        out[i:i + 48] = g
    return music * (1 + (db(depth_db) - 1) * out)[:, None]


def vo_chain(x):
    tin, tout = OUT / "_vi.wav", OUT / "_vo.wav"
    sf.write(tin, x, SR)
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(tin), "-af",
                           "highpass=f=90,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=250:t=q:w=1:g=-2,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2", str(tout)])
    y, _ = sf.read(tout, dtype="float32"); tin.unlink(); tout.unlink()
    return y


def voice_space(x):
    """v3.2: carve the speech band out of the music (client: music masked the narration)"""
    tin, tout = OUT / "_mi.wav", OUT / "_mo.wav"
    sf.write(tin, x, SR)
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(tin), "-af",
                           "equalizer=f=2200:t=q:w=1.0:g=-5,equalizer=f=900:t=q:w=1.2:g=-2.5", str(tout)])
    y, _ = sf.read(tout, dtype="float32"); tin.unlink(); tout.unlink()
    return y


BODY = 15.35                     # body score starts on the opening's final hit
POC2 = BODY + 137.2              # finale starts as the body score rings out
D = round(POC2 + poc["poc2"]["duration"], 2)
N = int(D * SR)
music, vo, sfx = (np.zeros((N, 2), np.float32) for _ in range(3))

# ---- opening (POC1 stems: already ducked/levelled, music fades 15.0-15.5)
for buf, stem in [(music, "music"), (vo, "vo"), (sfx, "sfx")]:
    place(buf, load(OUT / f"poc1_{stem}.wav")[: int(15.6 * SR)], 0)

# ---- body
body = load(P / "music" / "body_A.mp3")
bm = np.zeros_like(music)
place(bm, body, BODY)
bvo = np.zeros_like(music)
fx = {k: load(P / "sfx" / f"{k}.mp3") for k in ["whoosh", "glitch", "impact", "logo_reveal"]}

# (take, take start, take end, offset in body time[, words key])  -> one take can be split into phrases
# fillA/B/C: bridging lines written from the deck's own copy (client asked to fill long silences).
PLACE = [
    ("s2", 0.0, 7.4, 0.6),
    ("fillA", 0.0, 18.7, 23.75 - BODY),     # the three capabilities, from the deck cards
    ("s3q", 0.0, 2.9, 29.0 - 1.76, "s3"),   # calmer take: "אז מאיפה מתחילים? מהתשתית."  -> מהתשתית on the b29.0 hit
    ("s3", 3.05, 14.2, 33.5 - 3.84),        # "הקמנו את ה-AI Factory..."   -> AI on the b33.5 hit
    ("fillB", 0.0, 9.8, 61.2 - BODY),       # Nimbus + the AI Factory layers (deck slide 5)
    ("s4", 0.0, 20.5, 59.55 - 1.84),        # "...הדאטה." on the b59.5 hit
    ("fillC", 0.0, 10.0, 93.9 - BODY),      # research environments + privacy (deck slide 6)
    ("s5", 0.0, 14.3, 89.6 - 0.073),
    ("s6", 0.0, 21.5, 128.4 - 21.28 - 1.4),  # new take: "כְּלֵי AI" (plural); ends ~2 s before the b129 restart
    ("s7a", 0.0, 7.3, 129.3 - 0.081),
]
film_words = {}
for sc, a, b, off, *key in PLACE:
    src = load(P / "vo" / words[sc]["file"])
    place(bvo, vo_chain(seg(src, a, min(b, len(src) / SR))), BODY + off + a)
    for w, s_, e in words[sc]["words"]:
        if a <= s_ < b:
            film_words.setdefault(key[0] if key else sc, []).append({"w": w, "s": round(BODY + off + s_, 3), "e": round(BODY + off + e, 3)})

bs = np.zeros_like(music)
B = lambda b: BODY + b
for b in [28.75, 33.45, 59.45, 89.55]:
    place(bs, fx["impact"], B(b) - 0.02, db(-9))
# transition SFX follow the picture's cuts (Body.tsx), which follow the narration
Wd = lambda k, i: film_words[k][i]["s"]
Ed = lambda k, i: film_words[k][i]["e"]
whoosh = [Wd("s2", 6), Wd("s2", 9) - 0.15, Wd("fillA", 0) - 0.5, Wd("fillA", 9) - 0.6, Wd("fillA", 19) - 0.6, Wd("fillA", 26) - 0.6, 41.95,
          Wd("s3", 10), Wd("s3", 15), Wd("s3", 18), Wd("fillB", 6) - 0.3, Ed("fillB", 16) + 0.55, Wd("s4", 0) - 0.35,
          78.9, 85.9, Wd("fillC", 0), Wd("fillC", 13), 111.2, 116.95, Wd("s6", 4) + 0.2,
          Wd("s6", 18), Wd("s6", 32), Wd("s7a", 6), Wd("s7a", 9), Wd("s7a", 13)]
glitch = [Wd("s3", 15), 82.1, 88.9, Wd("s5", 5), Wd("s5", 9), 114.35, Wd("s6", 0), Wd("s6", 9),
          Wd("s6", 23), Wd("s6", 25), Wd("s6", 37), Wd("s6", 39), Wd("s7a", 0)]
for t in whoosh:
    place(bs, fx["whoosh"], t - 0.35, db(-15))
for t in glitch:
    place(bs, fx["glitch"], t - 0.04, db(-18))
fo0, fo1 = int((POC2 - 1.2) * SR), int((POC2 + 0.8) * SR)       # body score fades out across the seam (no hard cut)
bm[fo0:fo1] *= np.linspace(1, 0, fo1 - fo0)[:, None] ** 1.5
bm[fo1:] *= 0
fin = load(P / "music" / "finale_A.mp3")[: int(0.8 * SR)]          # finale_A's first 0.8 s (POC2 starts at 0.8): pre-roll
fin = fin * np.linspace(0, 1, len(fin))[:, None]
place(bm, fin, POC2 - 0.8, db(-2.5))
music += duck(voice_space(bm), bvo) * db(-5.5)
vo += bvo * db(1.5)
sfx += bs

# ---- finale (POC2 stems)
for buf, stem in [(music, "music"), (vo, "vo"), (sfx, "sfx")]:
    place(buf, load(OUT / f"poc2_{stem}.wav"), POC2)

film_words["s7"] = [{"w": w["w"], "s": round(POC2 + w["s"], 3), "e": round(POC2 + w["e"], 3)} for w in poc["poc2"]["words"]]
film_words["s1"] = poc["poc1"]["words"]

mix = music + vo + sfx
sf.write(OUT / "_film_pre.wav", mix, SR)
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(OUT / "_film_pre.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=11:linear=true,aresample=48000", "-t", str(D), str(OUT / "film_mix.wav")])
(OUT / "_film_pre.wav").unlink()
for k, v in [("music", music), ("vo", vo), ("sfx", sfx)]:
    sf.write(OUT / f"film_{k}.wav", v, SR)

film = {"duration": D, "body": BODY, "poc2": POC2, "words": film_words}
(ROOT / "src" / "v3" / "film.json").write_text(json.dumps(film, ensure_ascii=False, indent=1))
print("duration", D)
for sc, ws in film_words.items():
    print(sc, f'{ws[0]["s"]:.2f}-{ws[-1]["e"]:.2f}', " ".join(f'{i}:{w["w"]}@{w["s"]:.2f}' for i, w in enumerate(ws)))
