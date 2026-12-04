"""Lorcast collector: set list and card prices. Waits between calls and caches for a day."""
import json
import statistics

from . import common

BASE = "https://api.lorcast.com/v0"


def price(card):
    """Prices arrive as text or numbers, and may be missing."""
    try:
        value = float((card.get("prices") or {}).get("usd"))
    except (TypeError, ValueError):
        return None
    return value if value > 0 else None


def summarize(info, cards):
    priced = sorted(((price(c), c) for c in cards if price(c) is not None), key=lambda x: x[0], reverse=True)
    return {
        "code": info["code"], "name": info["name"], "released_at": info.get("released_at"),
        "cards": len(cards), "priced": len(priced),
        "median_usd": round(statistics.median(p for p, _ in priced), 2) if priced else None,
        "top": [{"name": c.get("name"), "version": c.get("version"), "usd": p,
                 "image": ((c.get("image_uris") or {}).get("digital") or {}).get("normal")} for p, c in priced[:5]],
    }


def collect(fetch=common.get_json, folder=common.LIVE, moment=None, wait=common.pause):
    config = json.loads((common.ROOT / "config" / "app.config.json").read_text(encoding="utf-8"))["lorcast"]
    moment = moment or common.now()
    previous = common.load("lorcast", folder)
    if common.is_fresh(previous, config["cache_hours"], moment):
        return "lorcast: cached snapshot is less than a day old, nothing fetched"
    delay = config["min_delay_ms"] / 1000
    # Main sets have plain number codes. Promo sets are skipped.
    main = sorted((s for s in fetch(f"{BASE}/sets")["results"] if s["code"].isdigit()
                   and (s.get("released_at") or "9999") <= moment.date().isoformat()), key=lambda s: int(s["code"]))
    summaries = []
    for info in main:
        wait(delay)
        summaries.append(summarize(info, fetch(f"{BASE}/sets/{info['code']}/cards")))
    today = moment.date().isoformat()
    history = [h for h in (previous or {}).get("history", []) if h["date"] != today]
    history += [{"date": today, "code": s["code"], "median_usd": s["median_usd"]} for s in summaries]
    common.save("lorcast", {"fetched_at": moment.isoformat(timespec="seconds"), "source_url": f"{BASE}/sets",
                            "sets": summaries, "history": history}, folder)
    return f"lorcast: saved {len(summaries)} sets"
