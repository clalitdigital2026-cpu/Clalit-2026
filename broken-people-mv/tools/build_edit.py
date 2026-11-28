#!/usr/bin/env python3
"""Edit list: shot slots from shots/keyframes.jsonl (+ intro and logo), snapped to beats; transitions."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
beats = json.load(open(f"{ROOT}/analysis.json"))["beats"]; DUR = 177.88
def snap(t):
    if t < 6.5 or t > DUR - 3: return t
    b = min(beats, key=lambda x: abs(x - t)); return b if abs(b - t) < 0.3 else t
TRANS = {  # transition INTO a shot
    "k06": ("ink", 0.8),        # leave the square for the alley
    "k11": ("dissolve", 0.25),  # Stop the world: time freezes
    "k18": ("cut", 0),          # chorus: the rain returns with the downbeat
    "k23": ("dissolve", 0.5),   # rain drop -> ink macro
    "k26": ("dissolve", 0.6),
    "k29": ("ink", 0.8),        # back to the alley
    "k35": ("dissolve", 0.9),   # match cut: puddle swirl -> guitar wood grain
    "k41": ("dissolve", 0.9),   # vibrating string -> puddle ripples
    "k44": ("paper", 1.0),      # return to the square
    "k47": ("dissolve", 0.8),
}
shots = [dict(id="intro", start=0.0, end=6.0)]
for l in map(json.loads, open(f"{ROOT}/shots/keyframes.jsonl")):
    s = dict(id=l["id"], start=6.0 if l["id"] == "k01" else snap(l["start"]), end=176.0 if l["id"] == "k48" else snap(l["end"]))
    tr = TRANS.get(l["id"])
    if tr and tr[0] != "cut": s["trans"], s["trans_dur"] = tr
    shots.append(s)
# QA fixes (free): Grok takes with artefacts fall back to the animated keyframe or a clean slice of the take
for s in shots:
    if s["id"] in ("k10", "k23", "k26", "k29"): s["use_still"] = True   # lost forehead mark / cartoon clouds / duplicated faces / black box
    if s["id"] == "k22": s["clip_speed"] = 0.6                           # double cap appears late in the take
shots = [s for s in shots if s["id"] != "k32"]                            # blindfold back on the eyes after it fell in k31
shots.append(dict(id="logo", start=175.4, end=DUR))
for a, b in zip(shots, shots[1:]): a["end"] = b["start"]
for s in shots:
    if s["id"] == "k31": s["clip_speed"] = 5.0 / (s["end"] - s["start"] + 0.1)   # k31 now also covers k32's slot
json.dump(dict(duration=DUR, shots=shots), open(f"{ROOT}/shots/edit.json", "w"), indent=1)
print(len(shots), "shots; shortest", min(round(s["end"] - s["start"], 2) for s in shots))
