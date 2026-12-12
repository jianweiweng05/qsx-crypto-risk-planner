"""Make the local preview from a saved, official public release JSON on stdin."""
import json
import math
import re
import sys
from datetime import date

release = json.load(sys.stdin)
cutoff = date.fromisoformat(release["asOf"])
assets = []
seen = set()
for coin in release["coins"]:
    ticker = coin["asset"]
    if not re.fullmatch(r"[A-Z0-9]{1,20}|[\u4e00-\u9fff]{1,12}", ticker) or ticker in seen:
        raise ValueError("Unexpected or duplicate public ticker")
    seen.add(ticker)
    quarters = {}
    last = date.min
    first = None
    for day, hold, overlay in coin["curve"]:
        close = date.fromisoformat(day)
        if close <= last or close > cutoff:
            raise ValueError("Public preview date order/cutoff failed")
        if not all(isinstance(v, (int, float)) and math.isfinite(v) and v > 0 for v in (hold, overlay)):
            raise ValueError("Invalid public preview curve values")
        last = close
        # Keep the initial capital even if another point falls in that quarter.
        # The public source already rounds NAV. Cent rounding can turn a loss
        # into a visual wipeout, or distort a value close to the baseline.
        point = [day, hold, overlay]
        if first is None:
            first = point
        quarters[(close.year, (close.month - 1) // 3)] = point
    if first != [coin["start"], 1, 1] or last.isoformat() != coin["end"]:
        raise ValueError("Public curve and metric windows must agree")
    points = list(quarters.values())
    if points[0][0] != first[0]:
        points.insert(0, first)
    fields = ("holdReturnPct", "holdMddPct", "overlayReturnPct", "overlayMddPct")
    metrics = [round(coin["metrics"][key], 2) for key in fields]
    if len(quarters) < 2 or not all(math.isfinite(v) for v in metrics):
        raise ValueError("Insufficient public preview history")
    assets.append(dict(asset=ticker, **{"from": coin["start"], "to": coin["end"]},
                       metrics=metrics, points=points))
payload = dict(asOf=release["asOf"], publishedAt=release["publishedAt"], assets=assets)
print("const overlayPublic = " + json.dumps(payload, separators=(",", ":"), allow_nan=False) + ";")
