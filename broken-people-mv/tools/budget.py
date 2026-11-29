"""Spend ledger for Broken People v2. Hard cap includes the art tests already spent."""
import json, os, fcntl
LEDGER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "v2", "ledger.jsonl")
CAP = 19.00
RATE_VIDEO_S = 0.08   # conservative ($16 / 207 s for v1 ~ 0.073)
RATE_IMAGE = 0.06     # grok-imagine-image-2.0 list price
def spent():
    if not os.path.exists(LEDGER): return 0.0
    return sum(json.loads(l)["usd"] for l in open(LEDGER) if l.strip())
def charge(kind, ident, usd):
    """Reserve spend atomically; raises if it would cross the cap."""
    os.makedirs(os.path.dirname(LEDGER), exist_ok=True)
    with open(LEDGER, "a+") as f:
        fcntl.flock(f, fcntl.LOCK_EX); f.seek(0)
        total = sum(json.loads(l)["usd"] for l in f if l.strip())
        if total + usd > CAP + 1e-9:
            raise RuntimeError(f"BUDGET: {kind} {ident} ${usd:.2f} would exceed cap (spent ${total:.2f} of ${CAP:.2f})")
        f.write(json.dumps({"kind": kind, "id": ident, "usd": round(usd, 4)}) + "\n")
    return total + usd
if __name__ == "__main__":
    print(f"spent ${spent():.2f} of ${CAP:.2f}")
