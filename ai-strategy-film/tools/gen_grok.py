#!/usr/bin/env python3
"""Generate the cinematic video layer with xAI Grok Imagine Video.

Reads prompts/shots.json, submits every shot that is not on disk yet (in parallel),
polls until done, downloads to public/grok/<id>.mp4 and logs every request to
prompts/grok_log.jsonl (request id, model, prompt, status, source url).

  python3 tools/gen_grok.py                 # all missing shots
  python3 tools/gen_grok.py s3_a s3_b       # only these (re-generates if they exist)
  python3 tools/gen_grok.py --poll <request_id> <out.mp4>
"""
import json, os, sys, time, urllib.request, concurrent.futures as cf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(os.environ.get("GROK_OUT", ROOT / "public" / "grok"))
OUT.mkdir(parents=True, exist_ok=True)
SPEC = Path(os.environ.get("GROK_SPEC", ROOT / "prompts" / "shots.json"))
LOG = SPEC.parent / "grok_log.jsonl"
KEY = os.environ.get("XAI_API_KEY", "proxy-injected")
API = "https://api.x.ai/v1"
H = {"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"}


def call(method, url, body=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, method=method, headers=H)
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read())


def poll(rid, out, timeout=1500):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            st = call("GET", f"{API}/videos/{rid}")
        except Exception as e:  # transient network errors
            time.sleep(10); continue
        s = st.get("status")
        if s == "done" or (s is None and st.get("video")):
            url = st["video"]["url"]
            urllib.request.urlretrieve(url, out)
            return "done", url, st
        if s in ("failed", "expired"):
            return s, None, st
        time.sleep(8)
    return "timeout", None, {}


def run_shot(shot, style):
    out = OUT / f'{shot["id"]}.mp4'
    prompt = shot["prompt"].strip() + ("" if shot.get("image") else " " + style)
    body = {"model": shot.get("model", "grok-imagine-video-1.5"), "prompt": prompt,
            "duration": shot.get("duration", 8), "aspect_ratio": "16:9", "resolution": shot.get("resolution", "1080p")}
    if shot.get("image"):  # image-to-video: the still is the first frame (keeps the same people across shots)
        import base64
        img = (ROOT / shot["image"]).read_bytes()
        body["image"] = {"url": "data:image/jpeg;base64," + base64.b64encode(img).decode()}
    for attempt in range(2):
        try:
            rid = call("POST", f"{API}/videos/generations", body)["request_id"]
            break
        except Exception as e:
            err = e; time.sleep(5)
    else:
        return shot["id"], "submit_error", str(err)
    status, url, st = poll(rid, out)
    with open(LOG, "a") as f:
        f.write(json.dumps({"id": shot["id"], "request_id": rid, "model": body["model"], "resolution": body["resolution"],
                            "duration": body["duration"], "prompt": prompt, "status": status, "source_url": url,
                            "ts": time.strftime("%Y-%m-%d %H:%M:%S")}, ensure_ascii=False) + "\n")
    return shot["id"], status, (st.get("error") if status != "done" else str(out))


def main():
    if sys.argv[1:2] == ["--poll"]:
        print(poll(sys.argv[2], sys.argv[3])[:2]); return
    spec = json.loads(SPEC.read_text())
    style = spec["globalStyle"]
    only = set(sys.argv[1:])
    todo = [s for s in spec["shots"] if (s["id"] in only) or (not only and not (OUT / f'{s["id"]}.mp4').exists())]
    print(f"submitting {len(todo)} shots")
    with cf.ThreadPoolExecutor(max_workers=int(os.environ.get("GROK_PARALLEL", 8))) as ex:
        for sid, status, info in ex.map(lambda s: run_shot(s, style), todo):
            print(f"{sid}: {status} {info}", flush=True)


if __name__ == "__main__":
    main()
