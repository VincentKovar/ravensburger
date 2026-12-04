import json, pathlib, subprocess, sys, unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]


class ProvenanceTests(unittest.TestCase):
    def test_validator_passes(self):
        r = subprocess.run([sys.executable, str(ROOT / "scripts" / "validate_data.py")], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_every_status_is_represented(self):
        seen = set()
        for name in ("benchmarks", "market", "facts"):
            for rec in json.loads((ROOT / "data" / f"{name}.json").read_text())["records"]:
                seen.add(rec["status"])
        syn = json.loads((ROOT / "data" / "sample" / "synthetic_cohorts.json").read_text())
        seen.add(syn["cohorts"][0]["status"])
        self.assertEqual(seen, {"researched", "assumed", "synthetic", "TBA"})

    def test_pending_connectors_have_a_modal(self):
        conns = json.loads((ROOT / "data" / "connectors.json").read_text())["records"]
        pending = [c for c in conns if c["status"] in ("pending_auth", "paid_pending", "proprietary_pending")]
        self.assertGreater(len(pending), 10)
        for c in pending:
            self.assertTrue(c["modal"].get("title"), c["id"])
            self.assertEqual(c["modal"].get("secret_handling"), "server_side_only", c["id"])

    def test_no_em_dashes_in_text_files(self):
        bad = []
        for p in ROOT.rglob("*"):
            if p.is_file() and p.suffix in {".md", ".json", ".py", ".txt"}:
                if chr(0x2014) in p.read_text(errors="ignore"):
                    bad.append(str(p.relative_to(ROOT)))
        self.assertEqual(bad, [])


if __name__ == "__main__":
    unittest.main()
