#!/usr/bin/env python3
"""Hebrew SRT for the v3 film from src/v3/film.json (word times in film seconds). Cues break at sentence
punctuation, at pauses > 0.45 s, or after ~42 characters. Output: out/v3/clalit_ai_2026_v3.he.srt"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
film = json.loads((ROOT / "src/v3/film.json").read_text())
words = sorted((w for sc in film["words"] for w in film["words"][sc]), key=lambda w: w["s"])
cues, cur = [], []
for i, w in enumerate(words):
    cur.append(w)
    nxt = words[i + 1] if i + 1 < len(words) else None
    text = " ".join(x["w"] for x in cur)
    end = w["w"][-1] in ".?!" or (w["w"][-1] == ":" and len(text) > 30)
    # v3.2: a short tail that ends the sentence ("..., בעולם כולו!") stays in the same cue
    tail = []
    for x in words[i + 1:i + 3]:
        tail.append(x)
        if x["w"][-1] in ".?!": break
    short_tail = bool(tail) and tail[-1]["w"][-1] in ".?!" and len(tail) <= 2 and len(text) + sum(len(x["w"]) + 1 for x in tail) <= 60
    if nxt is None or (end and len(text) > 8) or (nxt["s"] - w["e"] > 0.45) or (len(text) > 60 and nxt["w"][-1] not in ".?!") or (w["w"][-1] == "," and len(text) > 34 and not short_tail):
        cues.append((cur[0]["s"], w["e"], text)); cur = []
def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"
out = []
for k, (a, b, t) in enumerate(cues, 1):
    nb = cues[k][0] - 0.05 if k < len(cues) else b + 1
    out.append(f"{k}\n{ts(a)} --> {ts(min(b + 0.6, nb))}\n‫{t}‬\n")
p = ROOT / "out/v3/clalit_ai_2026_v3.he.srt"; p.parent.mkdir(parents=True, exist_ok=True)
p.write_text("\n".join(out), encoding="utf-8")
print(len(cues), "cues ->", p)
