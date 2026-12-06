#!/usr/bin/env python3
"""Build the master timeline from content.json + public/vo/vo_manifest.json.

Output: src/timeline.json (consumed by Remotion and by tools/make_audio.py) and
        out/subtitles_he.srt + docs/TIMELINE.md (human-readable scene timeline).
Scene start = sum of previous scene durations. Each scene's VO starts at leadIn
(default 0.6s) and lines follow each other with their pauseAfter gaps.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
cfg = json.loads((ROOT / "content.json").read_text())
man = json.loads((ROOT / "public/vo/vo_manifest.json").read_text())
fps = cfg["meta"]["fps"]

scenes, vo, t = [], [], 0.0
for sc in cfg["scenes"]:
    dur = sc["durationSeconds"]
    cur = t + sc.get("leadIn", 0.6)
    lines = []
    for li, line in enumerate(sc["vo"]):
        m = man[line["id"]]
        words = []
        # STT timestamps are relative to the untrimmed mp3; shift so first word starts at 0.
        # Display text always comes from the SCRIPT; STT only provides timing.
        sw = m["words"]
        w0 = sw[0]["start"] if sw else 0
        script = line["text"].split()
        if len(script) == len(sw):
            for txt, w in zip(script, sw):
                words.append({"text": txt, "start": round(cur + w["start"] - w0, 3), "end": round(cur + w["end"] - w0, 3)})
        else:  # distribute by character position across the spoken span
            span = (sw[-1]["end"] - w0) if sw else m["duration"]
            total_chars = sum(len(x) + 1 for x in script); acc = 0
            for txt in script:
                a = acc / total_chars; acc += len(txt) + 1; b = acc / total_chars
                words.append({"text": txt, "start": round(cur + a * span, 3), "end": round(cur + b * span, 3)})
        item = {"id": line["id"], "scene": sc["id"], "text": line["text"], "start": round(cur, 3),
                "duration": m["duration"], "end": round(cur + m["duration"], 3), "words": words}
        vo.append(item); lines.append(item)
        if line.get("joinNext") and li + 1 < len(sc["vo"]) and "take_start" in m:
            # keep the narrator's natural gap from the scene take (lines read as one continuous phrase)
            nxt = man[sc["vo"][li + 1]["id"]]
            cur += nxt["take_start"] - m["take_start"]
        else:
            cur += m["duration"] + line.get("pauseAfter", 0.4)
    if cur - t > dur + 0.05:
        print(f"WARNING {sc['id']}: VO needs {cur - t:.2f}s but scene is {dur}s")
    scenes.append({"id": sc["id"], "title": sc["title"], "start": round(t, 3), "end": round(t + dur, 3),
                   "duration": dur, "voEnd": round(lines[-1]["end"], 3)})
    t += dur

total = round(t, 3)
out = {"fps": fps, "durationSeconds": total, "durationInFrames": round(total * fps), "scenes": scenes, "vo": vo}
(ROOT / "src").mkdir(exist_ok=True)
(ROOT / "src/timeline.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))


def ts(x):
    h, r = divmod(x, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)) % 1000:03d}"


# Subtitles: split long lines at commas into <= ~42 char cues using word timestamps
srt, n = [], 1
for item in vo:
    words = item["words"]
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        txt = " ".join(x["text"] for x in cur)
        if (w["text"].endswith(",") and len(txt) > 18) or len(txt) > 40:
            chunks.append(cur); cur = []
    if cur:
        if chunks and len(cur) <= 2:
            chunks[-1] += cur  # never leave an orphan word in its own cue
        else:
            chunks.append(cur)
    for i, ch in enumerate(chunks):
        a, b = ch[0]["start"], ch[-1]["end"] + 0.25
        if i + 1 < len(chunks):
            b = min(b, chunks[i + 1][0]["start"] - 0.02)
        srt.append(f"{n}\n{ts(a)} --> {ts(b)}\n{' '.join(x['text'] for x in ch)}\n")
        n += 1
(ROOT / "out").mkdir(exist_ok=True)
(ROOT / "out/subtitles_he.srt").write_text("\n".join(srt), encoding="utf-8")


def mmss(x):
    return f"{int(x // 60):02d}:{x % 60:05.2f}"


md = ["# Timeline", "", f"Total: {total:.1f}s ({out['durationInFrames']} frames @ {fps}fps)", ""]
for s in scenes:
    md.append(f"## {s['id']} | {s['title']}  ({mmss(s['start'])} - {mmss(s['end'])}, {s['duration']}s)")
    for v in vo:
        if v["scene"] == s["id"]:
            md.append(f"- {mmss(v['start'])} - {mmss(v['end'])}  {v['text']}")
    md.append("")
(ROOT / "docs").mkdir(exist_ok=True)
(ROOT / "docs/TIMELINE.md").write_text("\n".join(md), encoding="utf-8")
print(f"timeline: {total}s, {len(vo)} VO lines, {n - 1} subtitle cues")
for s in scenes:
    print(f"  {s['id']} {s['start']:7.2f}-{s['end']:7.2f}  VO ends {s['voEnd']:7.2f}")
