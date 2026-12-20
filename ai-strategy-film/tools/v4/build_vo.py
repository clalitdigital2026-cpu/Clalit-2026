"""v4 narration-only track: each section placed at its slot in the 90s brief timeline."""
import subprocess, sys
from pathlib import Path
P = Path(__file__).resolve().parents[2]
TAKES = P / "public/v4/vo/takes"
# (section, slot_start, lead-in) -- slots from the approved brief (clalit_approval_rtl.pdf)
SLOTS = [(1,0,0.8),(2,8,0.4),(3,19,0.5),(4,28,0.6),(5,43,0.5),(6,55,0.6),(7,69,0.5),(8,82,0.7)]
pick = dict(enumerate(sys.argv[1] if len(sys.argv) > 1 else "aaaaaaaa", 1))
ins, fl = [], []
for i, (s, t0, lead) in enumerate(SLOTS):
    ins += ["-i", str(TAKES / f"sec{s}{pick[s]}.mp3")]
    ms = int((t0 + lead) * 1000)
    fl.append(f"[{i}]aresample=48000,adelay={ms}|{ms}[a{i}]")
mix = "".join(f"[a{i}]" for i in range(len(SLOTS)))
fl.append(f"{mix}amix=inputs={len(SLOTS)}:normalize=0,apad,atrim=0:90,loudnorm=I=-16:TP=-1.5:LRA=11[o]")
out = P / "out/v4/clalit_v4_narration_90s.mp3"
subprocess.run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", ";".join(fl), "-map", "[o]",
                "-ar", "48000", "-b:a", "256k", str(out)], check=True)
print(out)
