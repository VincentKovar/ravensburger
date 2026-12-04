#!/usr/bin/env python3
"""Tiny local server: static app files plus /api/connectors.

It listens on this computer only. It serves the app, the data and the app config,
and nothing else, so .env and git files can never be requested.
"""
import argparse
import datetime
import functools
import json
import pathlib
import posixpath
import urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = pathlib.Path(__file__).resolve().parents[1]
PUBLIC_DIRS = ("app", "data")
PUBLIC_FILES = ("config/app.config.json",)
LOCAL_HOSTS = ("127.0.0.1", "localhost")


def connector_status(root=ROOT):
    """Nothing is connected until a collector exists to prove it, so connected is always False."""
    records = json.loads((root / "data" / "connectors.json").read_text(encoding="utf-8"))["records"]
    now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    return [{"id": r["id"], "status": r["status"], "connected": False, "last_checked": now} for r in records]


def public_path(url_path, root=ROOT):
    """Return the file for a URL path, or None if it is not public."""
    path = posixpath.normpath(urllib.parse.unquote(url_path)).lstrip("/")
    parts = path.split("/")
    if "\\" in path or "\0" in path or any(p.startswith(".") for p in parts):
        return None
    if parts[0] not in PUBLIC_DIRS and path not in PUBLIC_FILES:
        return None
    target = (root / path).resolve()
    try:
        target.relative_to(root.resolve() / (parts[0]))
    except ValueError:
        return None
    return target


class Handler(SimpleHTTPRequestHandler):
    def _reply(self, code, body=b"", kind="text/plain", extra=None):
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        for key, value in (extra or {}).items():
            self.send_header(key, value)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_GET(self):
        # Refuse other host names so a web page cannot reach this server through DNS tricks.
        if self.headers.get("Host", "").split(":")[0] not in LOCAL_HOSTS:
            return self._reply(403, b"local use only")
        path = urllib.parse.urlsplit(self.path).path
        if path == "/":
            return self._reply(302, extra={"Location": "/app/index.html"})
        if path == "/api/connectors":
            body = json.dumps(connector_status()).encode()
            return self._reply(200, body, "application/json", {"Cache-Control": "no-store"})
        target = public_path(path)
        if target is None or not target.is_file():
            return self._reply(404, b"not found")
        return self._reply(200, target.read_bytes(), self.guess_type(str(target)), {"Cache-Control": "no-cache"})

    do_HEAD = do_GET


def make_server(port):
    handler = functools.partial(Handler, directory=str(ROOT))
    return ThreadingHTTPServer(("127.0.0.1", port), handler)


def main():
    config = json.loads((ROOT / "config" / "app.config.json").read_text(encoding="utf-8"))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=config["server"]["port"])
    port = parser.parse_args().port
    print(f"Open http://127.0.0.1:{port}/ . Press Control and C to stop.")
    try:
        make_server(port).serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
