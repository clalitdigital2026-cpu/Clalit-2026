import os, sys, traceback
from concurrent.futures import ThreadPoolExecutor, as_completed
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import gx
from storyboard import BASE, SHOTS, REFS

phase = sys.argv[1]
only = sys.argv[2:]


def run_all(jobs, workers):
    with ThreadPoolExecutor(workers) as ex:
        futs = {ex.submit(fn): name for name, fn in jobs}
        for f in as_completed(futs):
            try:
                f.result(); print("OK", futs[f], flush=True)
            except Exception as e:
                print("FAIL", futs[f], e, flush=True)


if phase == "base":
    for name, refs, prompt in BASE:
        gx.still(prompt, REFS[name], refs=[REFS[r] for r in refs] or None); print("OK", name, flush=True)
elif phase == "stills":
    jobs = [(sid, (lambda sid=sid, r=refs, p=sp: gx.still(p, f"stills/{sid}.png", refs=[REFS[x] for x in r] or None)))
            for sid, d, refs, sp, vp in SHOTS if sp and (not only or sid in only)]
    run_all(jobs, 6)
elif phase == "videos":
    jobs = [(sid, (lambda sid=sid, d=d, vp=vp: gx.video(vp + " Cinematic, smooth motion, photoreal.", f"stills/{sid}.png", f"clips/{sid}.mp4", d)))
            for sid, d, refs, sp, vp in SHOTS if vp and (not only or sid in only)]
    run_all(jobs, 6)
