#!/usr/bin/env python3
"""Generate images with xAI grok-imagine-image over the REST API (key injected by the network proxy).
Usage: xai_image.py shots.jsonl outdir [--jobs 3] [--only id,id] [--model grok-imagine-image]
Each line: {"id": "...", "prompt": "...", "refs": ["refs/style_reference.jpg", ...]}
refs -> /v1/images/edits (reference images), no refs -> /v1/images/generations. Skips existing <id>.jpg."""
import argparse, base64, json, os, subprocess, sys, urllib.request, urllib.error, concurrent.futures as cf

API = "https://api.x.ai/v1"
STYLE = ("Black-and-white hand-drawn graphic novel illustration in the exact drawing style of the style reference image: "
         "ink linework, fine pen crosshatching, rough pencil strokes, grey watercolor ink washes, charcoal shading, traditional "
         "paper texture, imperfect handmade lines, realistic human proportions, expressive faces, European underground graphic "
         "novel and mature manga aesthetics, brutalist concrete architecture, film-noir composition. Monochrome only. "
         "Full-bleed 16:9 image that fills the whole frame edge to edge. ")

ap = argparse.ArgumentParser(); ap.add_argument("shots"); ap.add_argument("out")
ap.add_argument("--jobs", type=int, default=3); ap.add_argument("--only", default="")
ap.add_argument("--model", default="grok-imagine-image")
a = ap.parse_args()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(a.out, exist_ok=True)
items = [json.loads(l) for l in open(a.shots) if l.strip() and not l.startswith("#")]
if a.only: items = [i for i in items if i["id"] in a.only.split(",")]

def data_uri(path):
    p = os.path.join(ROOT, path)
    mime = "image/png" if p.endswith(".png") else "image/jpeg"
    return f"data:{mime};base64," + base64.b64encode(open(p, "rb").read()).decode()

def post(url, body):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "Authorization": "Bearer proxy-injected"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{e.code} {e.read().decode('utf-8','replace')[:500]}")

def run(it):
    dst = os.path.join(a.out, it["id"] + ".jpg")
    if os.path.exists(dst): return it["id"], "skip"
    body = {"model": a.model, "prompt": STYLE + it["prompt"], "n": 1, "response_format": "b64_json", "aspect_ratio": "16:9"}
    try:
        if it.get("refs"):
            imgs = [{"url": data_uri(r), "type": "image_url"} for r in it["refs"]]
            body["image"] = imgs[0] if len(imgs) == 1 else None
            if len(imgs) > 1: body.pop("image"); body["images"] = imgs
            res = post(f"{API}/images/edits", body)
        else:
            res = post(f"{API}/images/generations", body)
        raw = base64.b64decode(res["data"][0]["b64_json"])
        tmp = dst + ".src"; open(tmp, "wb").write(raw)
        subprocess.run(["magick", tmp, "-resize", "1920x1080^", "-gravity", "center", "-extent", "1920x1080", "-quality", "93", dst], check=True)
        os.remove(tmp)
        return it["id"], "ok"
    except Exception as e:
        open(os.path.join(a.out, it["id"] + ".err"), "w").write(str(e))
        return it["id"], f"FAIL {str(e)[:300]}"

with cf.ThreadPoolExecutor(a.jobs) as ex:
    for i, r in ex.map(run, items): print(i, r, flush=True)
