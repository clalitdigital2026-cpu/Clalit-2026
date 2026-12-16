import json, sys, base64, urllib.request, os
model, prompt, out = sys.argv[1], sys.argv[2], sys.argv[3]
ref = sys.argv[4] if len(sys.argv)>4 else None
body = {"model": model, "prompt": prompt, "n": 1, "response_format": "b64_json"}
url = "https://api.x.ai/v1/images/generations"
if ref:
    b = base64.b64encode(open(ref,'rb').read()).decode()
    body["image"] = {"url": "data:image/png;base64,"+b, "type":"image_url"}
    url = "https://api.x.ai/v1/images/edits"
extra = os.environ.get("EXTRA")
if extra: body.update(json.loads(extra))
req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type":"application/json","Authorization":"Bearer dummy"})
try:
    r = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e:
    print("ERR", e.code, e.read().decode()[:2000]); sys.exit(1)
d = r["data"][0]
open(out,"wb").write(base64.b64decode(d["b64_json"]))
print("ok", out, (d.get("revised_prompt") or "")[:300])
