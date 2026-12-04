import datetime
import pathlib
import sys
import tempfile
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from harness.collectors import common, lorcast, social

NOW = datetime.datetime(2026, 12, 4, 12, tzinfo=datetime.timezone.utc)
SETS = {"results": [{"code": "1", "name": "Alpha", "released_at": "2023-08-18"}, {"code": "P1", "name": "Promo", "released_at": "2023-08-18"},
                    {"code": "99", "name": "Future", "released_at": "2030-01-01"}]}
CARDS = [{"name": "A", "prices": {"usd": "1.00"}}, {"name": "B", "prices": {"usd": 3}}, {"name": "C", "prices": {"usd": None}}]


class LorcastTests(unittest.TestCase):
    def test_collects_waits_and_then_caches(self):
        calls, waits = [], []

        def fetch(url):
            calls.append(url)
            return SETS if url.endswith("/sets") else CARDS

        with tempfile.TemporaryDirectory() as tmp:
            folder = pathlib.Path(tmp)
            lorcast.collect(fetch, folder, NOW, waits.append)
            saved = common.load("lorcast", folder)
            self.assertEqual([s["code"] for s in saved["sets"]], ["1"])
            self.assertEqual((saved["sets"][0]["cards"], saved["sets"][0]["priced"], saved["sets"][0]["median_usd"]), (3, 2, 2.0))
            self.assertEqual(waits, [0.1])
            lorcast.collect(fetch, folder, NOW + datetime.timedelta(hours=23), waits.append)
            self.assertEqual(len(calls), 2)
            lorcast.collect(fetch, folder, NOW + datetime.timedelta(hours=25), waits.append)
            self.assertEqual(len(common.load("lorcast", folder)["history"]), 2)


class SocialTests(unittest.TestCase):
    def test_skips_without_keys(self):
        def fetch(*_):
            raise AssertionError("must not call out")
        self.assertIn("skipped", social.youtube({}, fetch))
        self.assertIn("skipped", social.twitch({}, fetch))

    def test_keys_never_reach_the_address_or_the_file(self):
        urls = []

        def fetch(url, headers=None, data=None):
            urls.append(url)
            if "token" in url:
                return {"access_token": "tok-secret"}
            if "youtube" in url:
                return {"pageInfo": {"totalResults": 5}}
            return {"data": [{"id": "1", "viewer_count": 7}]}

        with tempfile.TemporaryDirectory() as tmp:
            folder = pathlib.Path(tmp)
            env = {"YOUTUBE_API_KEY": "yt-secret", "TWITCH_CLIENT_ID": "cid", "TWITCH_CLIENT_SECRET": "tw-secret"}
            social.youtube(env, fetch, folder, NOW)
            social.twitch(env, fetch, folder, NOW)
            everything = " ".join(urls) + "".join(p.read_text() for p in folder.iterdir())
            self.assertNotIn("secret", everything)


if __name__ == "__main__":
    unittest.main()
