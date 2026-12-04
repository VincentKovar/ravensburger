"""YouTube and Twitch counts. Runs only when keys are set as environment variables."""
import datetime
import os
import urllib.parse

from . import common

NAMES = {"Disney Lorcana": "Disney Lorcana", "Pokemon TCG Pocket": "Pokemon TCG Pocket",
         "Magic: The Gathering Arena": "Magic: The Gathering", "Marvel Snap": "Marvel Snap"}
YOUTUBE = "https://www.googleapis.com/youtube/v3/search"
TWITCH = "https://api.twitch.tv/helix"


def youtube(env=os.environ, fetch=common.get_json, folder=common.LIVE, moment=None):
    key = env.get("YOUTUBE_API_KEY")
    if not key:
        return "youtube: skipped, YOUTUBE_API_KEY is not set"
    moment = moment or common.now()
    if common.is_fresh(common.load("youtube", folder), 24, moment):
        return "youtube: cached snapshot is less than a day old, nothing fetched"
    since = (moment - datetime.timedelta(days=7)).strftime("%Y-%m-%dT%H:%M:%SZ")
    counts = {}
    for name in NAMES:
        query = urllib.parse.urlencode({"part": "id", "type": "video", "maxResults": 1, "publishedAfter": since, "q": f'"{name}"'})
        counts[name] = fetch(f"{YOUTUBE}?{query}", {"X-Goog-Api-Key": key})["pageInfo"]["totalResults"]
    common.save("youtube", {"fetched_at": moment.isoformat(timespec="seconds"), "source_url": YOUTUBE, "counts": counts}, folder)
    return "youtube: saved"


def twitch(env=os.environ, fetch=common.get_json, folder=common.LIVE, moment=None):
    client, secret = env.get("TWITCH_CLIENT_ID"), env.get("TWITCH_CLIENT_SECRET")
    if not client or not secret:
        return "twitch: skipped, TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET are not set"
    moment = moment or common.now()
    if common.is_fresh(common.load("twitch", folder), 24, moment):
        return "twitch: cached snapshot is less than a day old, nothing fetched"
    body = urllib.parse.urlencode({"client_id": client, "client_secret": secret, "grant_type": "client_credentials"}).encode()
    token = fetch("https://id.twitch.tv/oauth2/token", None, body)["access_token"]
    headers = {"Client-Id": client, "Authorization": f"Bearer {token}"}
    counts = {}
    for label, game in NAMES.items():
        found = fetch(f"{TWITCH}/games?{urllib.parse.urlencode({'name': game})}", headers)["data"]
        if not found:
            continue  # leave the name out rather than record a false zero
        streams = fetch(f"{TWITCH}/streams?game_id={found[0]['id']}&first=100", headers)["data"]
        counts[label] = sum(s["viewer_count"] for s in streams)
    common.save("twitch", {"fetched_at": moment.isoformat(timespec="seconds"), "source_url": f"{TWITCH}/streams", "counts": counts}, folder)
    return "twitch: saved"
