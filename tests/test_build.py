import pathlib
import sys
import tempfile
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "scripts"))
import build_site


class BuildTests(unittest.TestCase):
    def test_site_holds_only_public_files(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = build_site.build(pathlib.Path(tmp) / "dist")
            self.assertEqual(sorted(p.name for p in out.iterdir()), ["app", "config", "data", "index.html"])
            self.assertFalse((out / "app" / "legacy").exists())
            self.assertFalse((out / "data" / "live").exists())
            page = (out / "app" / "index.html").read_text(encoding="utf-8")
            self.assertNotIn("legacy/", page)
            self.assertIn("Not affiliated with Ravensburger or Disney", page)


if __name__ == "__main__":
    unittest.main()
