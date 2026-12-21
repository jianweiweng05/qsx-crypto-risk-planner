"""Mirror only the public Free Allocation card; never fetch paid/member URLs."""
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
SOURCE = "https://www.quantscopex.com/position"
MODES = {
    "BTC at or below its 200-day average": (50, "btc-below"),
    "BTC above its 200-day average; weak breadth": (75, "breadth-weak"),
    "BTC above its 200-day average; at least half the panel above trend": (100, "breadth-broad"),
    "Breadth inconclusive; BTC rule only": (100, "btc-only"),
}

class PublicCards(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cards = []
        self.card = None
        self.in_value = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "section" and attrs.get("id") == "free-position":
            self.card = {"parts": [], "value": []}
        if self.card and tag == "span" and attrs.get("data-testid") == "free-position-value":
            self.in_value = True

    def handle_endtag(self, tag):
        if tag == "span":
            self.in_value = False
        if tag == "section" and self.card:
            self.cards.append(self.card)
            self.card = None
            self.in_value = False

    def handle_data(self, data):
        if self.card:
            self.card["parts"].append(data)
            if self.in_value:
                self.card["value"].append(data)

def latest_boundary(now):
    return (now.astimezone(timezone.utc) - timedelta(hours=12)).date().isoformat()

def extract_public_snapshot(html, now):
    p = PublicCards()
    p.feed(html)
    matches = set()
    for card in p.cards:
        value = "".join(card["value"]).strip()
        if value not in {"50%", "75%", "100%"}:
            continue
        body = " ".join(card["parts"])
        date = re.search(r"\b(\d{4}-\d{2}-\d{2})\s*·\s*12:00 UTC close", body)
        modes = [d for text, d in MODES.items() if text in body]
        if date and len(modes) == 1 and value == f"{modes[0][0]}%":
            matches.add((date[1], *modes[0]))
    if len(matches) != 1:
        return None
    as_of, exposure, reason = matches.pop()
    if as_of != latest_boundary(now):
        return None
    return {"schema": 1, "asOf": as_of, "exposure": exposure, "reason": reason}

def sync():
    with urlopen(Request(SOURCE, headers={"User-Agent": "QSX-Risk-Planner-Daily/1.0"}), timeout=20) as r:
        if r.geturl() != SOURCE or r.headers.get_content_type() != "text/html":
            raise ValueError("Unexpected public source response")
        response = r.read(2_000_001)
    if len(response) > 2_000_000:
        raise ValueError("Unexpected public source size")
    snapshot = extract_public_snapshot(response.decode("utf-8"), datetime.now(timezone.utc))
    if snapshot is None:
        day = latest_boundary(datetime.now(timezone.utc))
        raise SystemExit(f"::error::Could not verify the {day} 12:00 UTC public allocation. Keeping the last verified files.")
    prior_file = ROOT / "daily-allocation.json"
    try:
        prior = json.loads(prior_file.read_text(encoding="utf-8"))
        prev_date = (datetime.fromisoformat(snapshot["asOf"]) - timedelta(days=1)).date().isoformat()
        if isinstance(prior, dict):
            if prior.get("asOf") == snapshot["asOf"]:
                prior = prior.get("previous")
            if isinstance(prior, dict) and prior.get("schema") == 1 and prior.get("asOf") == prev_date and any(
                (prior.get("exposure"), prior.get("reason")) == verified
                for verified in MODES.values()
            ):
                snapshot["previous"] = {key: prior[key] for key in ("schema", "asOf", "exposure", "reason")}
    except (FileNotFoundError, json.JSONDecodeError):
        pass
    body = json.dumps(snapshot, separators=(",", ":"), ensure_ascii=False)
    (ROOT / "daily-allocation.json").write_text(body + "\n", encoding="utf-8")
    (ROOT / "daily-snapshot.js").write_text("globalThis.QSXDailySnapshot = " + body + ";\n", encoding="utf-8")
    print(f"Verified public snapshot: {snapshot['asOf']}.")

if __name__ == "__main__":
    sync()
