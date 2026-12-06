#!/usr/bin/env python3
"""Generate the Hebrew voiceover with xAI Grok TTS, line by line.

- Reads content.json (scenes[].vo[]).
- Caches each line by a hash of (voice, text): only changed lines are re-generated.
- Verifies every line with xAI speech-to-text and stores word timestamps (used for subtitles).
- Writes public/vo/<id>.wav (48 kHz) and public/vo/vo_manifest.json.

Requires network access to api.x.ai (key injected by the environment proxy, or XAI_API_KEY).
"""
import hashlib, json, os, subprocess, sys, urllib.request, difflib, re, uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VO = ROOT / "public" / "vo"
VO.mkdir(parents=True, exist_ok=True)
KEY = os.environ.get("XAI_API_KEY", "proxy-injected")
cfg = json.loads((ROOT / "content.json").read_text())
voice = cfg["meta"]["voice"]
if "ElevenLabs" in voice.get("provider", ""):
    sys.exit("The narration is ElevenLabs (Nimrod). Re-generate takes in ElevenLabs and run tools/import_vo_elevenlabs.py; "
             "this xAI script would overwrite them. Set meta.voice back to xAI to use it.")


def tts(text, out_mp3):
    body = json.dumps({"text": text, "voice_id": voice["voice_id"], "language": voice["language"]}).encode()
    req = urllib.request.Request("https://api.x.ai/v1/tts", data=body, method="POST",
                                 headers={"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        out_mp3.write_bytes(r.read())


def stt(path):
    boundary = uuid.uuid4().hex
    data = path.read_bytes()
    parts = [f"--{boundary}\r\nContent-Disposition: form-data; name=\"language\"\r\n\r\nhe\r\n".encode(),
             f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.mp3\"\r\nContent-Type: audio/mpeg\r\n\r\n".encode(),
             data, f"\r\n--{boundary}--\r\n".encode()]
    req = urllib.request.Request("https://api.x.ai/v1/stt", data=b"".join(parts), method="POST",
                                 headers={"Authorization": f"Bearer {KEY}",
                                          "Content-Type": f"multipart/form-data; boundary={boundary}"})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.loads(r.read())


def norm(s):
    s = s.lower().replace("גוגל", "google").replace("מייקרוסופט", "מיקרוסופט").replace("microsoft", "מיקרוסופט")
    return re.sub(r"[^\w]", "", s)


manifest_path = VO / "vo_manifest.json"
old = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
manifest = {}
for sc in cfg["scenes"]:
    for line in sc["vo"]:
        h = hashlib.sha1(f'{voice["voice_id"]}|{voice.get("tempo",1)}|{line.get("say", line["text"])}'.encode()).hexdigest()[:12]
        wav = VO / f'{line["id"]}.wav'
        if old.get(line["id"], {}).get("hash") == h and wav.exists():
            manifest[line["id"]] = old[line["id"]]
            print("cached", line["id"])
            continue
        mp3 = VO / f'{line["id"]}.mp3'
        tts(line.get("say", line["text"]), mp3)
        tempo = voice.get("tempo", 1.0)
        # trim leading/trailing silence, normalise sample rate, optional tempo
        af = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
        if abs(tempo - 1) > 1e-3:
            af += f",atempo={tempo}"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-af", af, "-ar", "48000", "-ac", "1", str(wav)], check=True)
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)]))
        res = stt(mp3)
        sim = difflib.SequenceMatcher(None, norm(line["text"]), norm(res.get("text", ""))).ratio()
        manifest[line["id"]] = {"hash": h, "text": line["text"], "duration": round(dur, 3),
                                "stt": res.get("text"), "stt_similarity": round(sim, 3), "words": res.get("words", [])}
        flag = "" if sim > 0.9 else "   <-- CHECK PRONUNCIATION"
        print(f'{line["id"]}: {dur:.2f}s sim={sim:.2f}{flag}')

manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=1))
total = sum(v["duration"] for v in manifest.values())
print(f"total speech: {total:.1f}s")
