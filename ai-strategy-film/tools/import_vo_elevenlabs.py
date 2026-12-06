#!/usr/bin/env python3
"""Import the ElevenLabs narration (voice: Nimrod, Israeli Hebrew) into the pipeline.

The narration is generated one take per scene (natural flow between sentences) with ElevenLabs
eleven_v4 and saved to public/vo/elevenlabs_scenes/<scene>.mp3.  This script:
- splits each scene take into its script lines at the silent gap between them
  (split windows come from ElevenLabs word timestamps, see splits.json; the exact cut is the quietest
  15 ms inside the gap, so no syllable is clipped),
- trims, fades and writes public/vo/<line>.wav (48 kHz mono),
- verifies every line with xAI speech-to-text and writes public/vo/vo_manifest.json
  (duration + word timestamps, same format tools/build_timeline.py expects).

Then run: npm run timeline && npm run audio && npm run render
"""
import json, os, re, subprocess, difflib, uuid, urllib.request
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
VO = ROOT / "public" / "vo"
SRC = VO / "elevenlabs_scenes"
SR = 48000
KEY = os.environ.get("XAI_API_KEY", "proxy-injected")
cfg = json.loads((ROOT / "content.json").read_text())
splits = json.loads((SRC / "splits.json").read_text())


def decode(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, np.float32).copy()


def quietest(x, a, b, win=0.015):
    a, b = int(a * SR), int(b * SR)
    w = int(win * SR)
    if b - a <= w:
        return (a + b) // 2
    e = np.convolve(x[a:b] ** 2, np.ones(w), "valid")
    return a + int(np.argmin(e)) + w // 2


def trim(x, thr_db=-45):
    thr = 10 ** (thr_db / 20)
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(0.02 * SR)); b = min(len(x), idx[-1] + int(0.06 * SR))
    y = x[a:b].copy()
    f = int(0.008 * SR)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y, a


def stt(path):
    boundary = uuid.uuid4().hex
    parts = [f"--{boundary}\r\nContent-Disposition: form-data; name=\"language\"\r\n\r\nhe\r\n".encode(),
             f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.wav\"\r\nContent-Type: audio/wav\r\n\r\n".encode(),
             path.read_bytes(), f"\r\n--{boundary}--\r\n".encode()]
    req = urllib.request.Request("https://api.x.ai/v1/stt", data=b"".join(parts), method="POST",
                                 headers={"Authorization": f"Bearer {KEY}", "Content-Type": f"multipart/form-data; boundary={boundary}"})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.loads(r.read())


def norm(s):
    s = s.lower().replace("גוגל", "google").replace("מייקרוסופט", "מיקרוסופט").replace("microsoft", "מיקרוסופט")
    return re.sub(r"[^\w]", "", s)


manifest = {}
for sc in cfg["scenes"]:
    x = decode(SRC / f'{sc["id"]}.mp3')
    cuts = [0] + [quietest(x, e - 0.03, s + 0.03) for e, s in splits["scenes"][sc["id"]]] + [len(x)]
    in_take = [l for l in sc["vo"] if l.get("take") != "line"]
    assert len(cuts) - 1 == len(in_take), f'{sc["id"]}: {len(cuts) - 1} pieces for {len(in_take)} lines'
    for line in sc["vo"]:
        if line.get("take") == "line":  # a line recorded as its own take: lines/<id>.mp3
            y, off = trim(decode(SRC / "lines" / f'{line["id"]}.mp3'))
            take_start = 0.0
        else:
            i = in_take.index(line)
            y, off = trim(x[cuts[i]:cuts[i + 1]])
            take_start = (cuts[i] + off) / SR  # where this line starts inside the scene take
        wav = VO / f'{line["id"]}.wav'
        sf.write(wav, y, SR, subtype="PCM_24")
        old_mp3 = VO / f'{line["id"]}.mp3'
        if old_mp3.exists():
            old_mp3.unlink()  # xAI take, superseded
        res = stt(wav)
        sim = difflib.SequenceMatcher(None, norm(line["text"]), norm(res.get("text", ""))).ratio()
        manifest[line["id"]] = {"hash": f'elevenlabs:{splits["voice_id"]}', "text": line["text"], "duration": round(len(y) / SR, 3), "take_start": round(take_start, 3),
                                "stt": res.get("text"), "stt_similarity": round(sim, 3), "words": res.get("words", [])}
        flag = "" if sim > 0.9 else "   <-- CHECK"
        print(f'{line["id"]}: {len(y) / SR:.2f}s sim={sim:.2f}{flag}  | {res.get("text")}')

(VO / "vo_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1))
print(f"total speech: {sum(v['duration'] for v in manifest.values()):.1f}s")
