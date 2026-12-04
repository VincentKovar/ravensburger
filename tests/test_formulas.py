import sys, pathlib, unittest
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from harness import formulas as f


class IbevTests(unittest.TestCase):
    def test_gross_example_from_the_brief(self):
        # A 10,000 dollar promotional video needs 10,000 of sales on a gross basis.
        self.assertEqual(f.ibev(10000, 1.0), 10000)

    def test_net_of_fee_scenarios(self):
        self.assertAlmostEqual(f.ibev(10000, f.margin_from_fee(0.30)), 14285.714, places=2)
        self.assertAlmostEqual(f.ibev(10000, f.margin_from_fee(0.15)), 11764.706, places=2)
        self.assertAlmostEqual(f.ibev(10000, f.margin_from_fee(0.12)), 11363.636, places=2)
        self.assertAlmostEqual(f.ibev(10000, f.margin_from_fee(0.0)), 10000, places=2)

    def test_bad_inputs(self):
        with self.assertRaises(ValueError):
            f.ibev(-1, 1)
        with self.assertRaises(ValueError):
            f.ibev(100, 0)
        with self.assertRaises(ValueError):
            f.margin_from_fee(1.0)

    def test_ladder_carries_deficit(self):
        rows = f.ibev_ladder([(10000, 6000), (10000, 12000)], margin=1.0)
        self.assertAlmostEqual(rows[0]["net"], -4000)
        self.assertAlmostEqual(rows[1]["target_with_carry"], 14000)
        self.assertAlmostEqual(rows[1]["cumulative_net"], -2000)

    def test_break_even_cpi(self):
        # 3 percent payers, 2.4 orders each at 14 dollars, gross basis: about 1.01 dollars.
        self.assertAlmostEqual(f.break_even_cpi(10000, 1.0, 14, 2.4, 0.03), 1.008, places=3)


class LtvTests(unittest.TestCase):
    def test_ltv_matches_legacy_dashboard(self):
        # Legacy launch preset: arppu 34, payer retention 0.80, 12 months, 70 percent margin.
        self.assertAlmostEqual(f.ltv(34, 0.80), 110.82, places=1)

    def test_payback_months(self):
        # Legacy launch preset: 1.2M spend, 23,250 payers a month, arppu 34, retention 0.80.
        self.assertEqual(f.payback_months(1_200_000, 23_250, 34, 0.80), 3)


if __name__ == "__main__":
    unittest.main()
