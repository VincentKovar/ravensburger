"""Repo scan: no picture, audio, video or font files, and no embedded or hotlinked images.
The one exception is the named README pictures of this app in docs/media."""
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
SKIP = {".git", "node_modules", "dist", "live", "__pycache__"}
MEDIA = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".svg", ".ico", ".bmp", ".mp3", ".mp4", ".mov", ".webm", ".woff", ".woff2", ".ttf", ".otf", ".pdf"}


README_MEDIA = {f"docs/media/{n}" for n in ("hero.svg", "walkthrough.png", "mission.png", "score.png", "sim.png", "ibev.png", "cal.png", "hub.png")}


def files():
    return [p for p in ROOT.rglob("*") if p.is_file() and not SKIP & set(p.relative_to(ROOT).parts)]


class AssetScan(unittest.TestCase):
    def test_no_media_files(self):
        self.assertEqual([str(p.relative_to(ROOT)) for p in files() if p.suffix.lower() in MEDIA and p.relative_to(ROOT).as_posix() not in README_MEDIA], [])

    def test_app_has_no_embedded_or_remote_images(self):
        bad = re.compile(r"<img|data:image|url\(\s*['\"]?(https?:|data:)|<image\b", re.I)
        found = [str(p.relative_to(ROOT)) for p in (ROOT / "app").rglob("*") if p.is_file() and bad.search(p.read_text(encoding="utf-8", errors="ignore"))]
        self.assertEqual(found, [])


if __name__ == "__main__":
    unittest.main()
