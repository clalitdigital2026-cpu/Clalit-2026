"""Small xAI helper: still generation/edit + image-to-video (1080p), with cost logging."""
import base64, json, os, sys, time, urllib.request

API = "https://api.x.ai/v1"
HDR = {"Authorization": "Bearer dummy", "Content-Type": "application/json"}
DIR = os.path.dirname(os.path.abspath(__file__))
LOG = os.path.join(DIR, "cost_log.jsonl")


def _req(method, path, body=None, timeout=600):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(API + path, data=data, headers=HDR, method=method)
    try:
        with urllib.request.urlopen(r, timeout=timeout) as resp:
            return json.loads(resp.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{e.code} {e.read().decode()[:800]}")


def _log(kind, name, usage):
    with open(LOG, "a") as f:
        f.write(json.dumps({"kind": kind, "name": name, "usage": usage}) + "\n")


def data_uri(path):
    mime = "image/png" if open(path, "rb").read(4) == b"\x89PNG" else "image/jpeg"
    return f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()


def still(prompt, out, refs=None):
    """Generate (or edit with reference images) a 16:9 2k still."""
    if os.path.exists(out):
        return out
    body = {"model": "grok-imagine-image-2.0", "prompt": prompt, "aspect_ratio": "16:9",
            "resolution": "2k", "response_format": "b64_json", "n": 1}
    if refs:
        body["images"] = [{"url": data_uri(p), "type": "image_url"} for p in refs]
        d = _req("POST", "/images/edits", body)
    else:
        d = _req("POST", "/images/generations", body)
    open(out, "wb").write(base64.b64decode(d["data"][0]["b64_json"]))
    _log("image", out, d.get("usage"))
    return out


def video(prompt, image, out, duration, resolution="1080p", model="grok-imagine-video-1.5"):
    if os.path.exists(out):
        return out
    body = {"model": model, "prompt": prompt, "duration": int(duration),
            "aspect_ratio": "16:9", "resolution": resolution}
    if image:
        body["image"] = {"url": data_uri(image)}
    rid = _req("POST", "/videos/generations", body)["request_id"]
    t0 = time.time()
    while True:
        time.sleep(8)
        d = _req("GET", f"/videos/{rid}")
        st = d.get("status")
        if st == "done":
            break
        if st in ("failed", "expired"):
            raise RuntimeError(f"{out}: {st} {json.dumps(d)[:500]}")
        if time.time() - t0 > 1500:
            raise RuntimeError(f"{out}: timeout {rid}")
    urllib.request.urlretrieve(d["video"]["url"], out)
    _log("video", out, d.get("usage") or {"duration": d["video"].get("duration")})
    return out


if __name__ == "__main__":
    print("ok")
