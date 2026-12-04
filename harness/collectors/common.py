"""Shared helpers for the collectors. Output goes to data/live/, which git ignores."""
import datetime
import json
import pathlib
import time
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
LIVE = ROOT / "data" / "live"
USER_AGENT = "lorcana-command-center/0.1"


def get_json(url, headers=None, data=None):
    """Fetch JSON. Keys travel in headers or the request body, never in the address."""
    request = urllib.request.Request(url, data=data, headers={"User-Agent": USER_AGENT, "Accept": "application/json", **(headers or {})})
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def now():
    return datetime.datetime.now(datetime.timezone.utc)


def load(name, folder=LIVE):
    path = folder / f"{name}.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else None


def is_fresh(snapshot, hours, moment=None):
    if not snapshot:
        return False
    age = (moment or now()) - datetime.datetime.fromisoformat(snapshot["fetched_at"])
    return age < datetime.timedelta(hours=hours)


def save(name, payload, folder=LIVE):
    folder.mkdir(parents=True, exist_ok=True)
    temp = folder / f"{name}.tmp"
    temp.write_text(json.dumps(payload, indent=1) + "\n", encoding="utf-8")
    temp.replace(folder / f"{name}.json")


def pause(seconds):
    time.sleep(seconds)
