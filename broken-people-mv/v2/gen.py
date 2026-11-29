#!/usr/bin/env python3
"""Generate v2 keyframes (image 2.0) and clips (grok-imagine-video, 720p) from v2/shots.json under the budget cap.
Usage: gen.py images|videos [--only id,id] [--jobs N] [--redo]   (never retries automatically)"""
import argparse, base64, json, os, subprocess, sys, time, urllib.request, urllib.error, concurrent.futures as cf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools"))
import budget
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = "https://api.x.ai/v1"; HDR = {"Content-Type": "application/json", "Authorization": "Bearer proxy-injected"}
ap = argparse.ArgumentParser(); ap.add_argument("what"); ap.add_argument("--only", default=""); ap.add_argument("--jobs", type=int, default=4)
ap.add_argument("--redo", action="store_true"); a = ap.parse_args()
S = json.load(open(f"{ROOT}/v2/shots.json"))
if a.only: S = [s for s in S if s["id"] in a.only.split(",")]
def call(method, url, body=None, timeout=300):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, method=method, headers=HDR)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r: return json.load(r)
    except urllib.error.HTTPError as e: raise RuntimeError(f"{e.code} {e.read().decode('utf-8','replace')[:400]}")
def uri(p):
    p = os.path.join(ROOT, p); return ("data:image/png;base64," if p.endswith(".png") else "data:image/jpeg;base64,") + base64.b64encode(open(p, "rb").read()).decode()
def keyframe_path(s):
    src = s.get("src", "")
    return os.path.join(ROOT, src[4:]) if src.startswith("art:") else f"{ROOT}/v2/keyframes/{s['id']}.jpg"
def image(s):
    dst = f"{ROOT}/v2/keyframes/{s['id']}.jpg"
    if os.path.exists(dst) and not a.redo: return s["id"], "skip"
    budget.charge("image", s["id"], budget.RATE_IMAGE)
    body = {"model": "grok-imagine-image-2.0", "prompt": s["art"] + " Full-bleed 16:9 film frame that fills the whole image edge to edge.",
            "n": 1, "response_format": "b64_json", "aspect_ratio": "16:9", "images": [{"url": uri(r), "type": "image_url"} for r in s["refs"]]}
    res = call("POST", f"{API}/images/edits", body)
    tmp = dst + ".src"; open(tmp, "wb").write(base64.b64decode(res["data"][0]["b64_json"]))
    subprocess.run(["magick", tmp, "-resize", "1920x1080^", "-gravity", "center", "-extent", "1920x1080", "-quality", "93", dst], check=True); os.remove(tmp)
    return s["id"], "ok"
STY = (" Keep the exact raw charcoal, graphite and ink-wash drawing style of the image, rough paper texture, monochrome, hand-drawn line quality."
       " People stay human, restrained and natural; no horror. No text, no captions, no added colour.")
def video(s):
    dst = f"{ROOT}/v2/clips/{s['id']}.mp4"
    if os.path.exists(dst) and not a.redo: return s["id"], "skip"
    d = s["gen_dur"]; budget.charge("video", f"{s['id']} {d}s", d * budget.RATE_VIDEO_S)
    rid = call("POST", f"{API}/videos/generations", {"model": "grok-imagine-video", "prompt": s["motion"] + STY, "duration": d,
               "aspect_ratio": "16:9", "resolution": "720p", "image": {"url": uri(os.path.relpath(keyframe_path(s), ROOT))}})["request_id"]
    t0 = time.time()
    while time.time() - t0 < 1500:
        time.sleep(6); r = call("GET", f"{API}/videos/{rid}", timeout=60)
        if r.get("status") == "done":
            urllib.request.urlretrieve(r["video"]["url"], dst); return s["id"], f"ok {d}s"
        if r.get("status") in ("failed", "expired"): return s["id"], f"FAIL {r}"
    return s["id"], "TIMEOUT " + rid
jobs = [s for s in S if (a.what == "images" and s.get("art")) or (a.what == "videos" and s.get("gen_dur"))]
with cf.ThreadPoolExecutor(a.jobs) as ex:
    futs = {ex.submit(image if a.what == "images" else video, s): s["id"] for s in jobs}
    for f in cf.as_completed(futs):
        try: print(*f.result(), flush=True)
        except Exception as e: print(futs[f], "ERROR", str(e)[:300], flush=True)
print(f"ledger: ${budget.spent():.2f} of ${budget.CAP:.2f}")
