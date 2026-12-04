#!/usr/bin/env python3
"""Copy only what the public site needs into dist/. This does not publish anything."""
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parents[1]


def build(out=ROOT / "dist"):
    if out.exists():
        shutil.rmtree(out)
    # The first version is left out because its figures carry no tags.
    shutil.copytree(ROOT / "app", out / "app", ignore=shutil.ignore_patterns("legacy", ".*"))
    shutil.copytree(ROOT / "data", out / "data", ignore=shutil.ignore_patterns("live", ".*"))
    (out / "config").mkdir()
    shutil.copy(ROOT / "config" / "app.config.json", out / "config")
    page = out / "app" / "index.html"
    page.write_text(re.sub(r"\s*<a href=\"legacy/[^<]*</a>", "", page.read_text(encoding="utf-8")), encoding="utf-8")
    (out / "index.html").write_text(
        '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=app/index.html">'
        '<title>Lorcana Digital Launch Command Center</title><p>Unofficial candidate project. Not affiliated with Ravensburger or Disney. '
        '<a href="app/index.html">Open the app</a></p>\n', encoding="utf-8")
    return out


if __name__ == "__main__":
    print(f"Built {build()}. Nothing was published.")
