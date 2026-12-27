"""Regression tests for the WB/Ozon demo snapshot and partial-report guard."""

import json
import sys
import unittest
from pathlib import Path

DEMO = Path(__file__).resolve().parents[1] / "demos" / "wb-ai-ops"
sys.path.insert(0, str(DEMO / "scripts"))
from analyze_wb_ozon import DATA, analyze, read_rows


class SellerReportTests(unittest.TestCase):
    def setUp(self):
        self.rows = read_rows(DATA / "wb-ozon-sku.json")

    def test_published_snapshot_matches_both_inputs(self):
        snapshot = read_rows(DATA / "report.json")
        self.assertEqual(len(self.rows), 36)
        self.assertEqual(analyze(self.rows), snapshot)
        self.assertEqual(analyze(read_rows(DATA / "wb-ozon-sku.csv")), snapshot)
        self.assertEqual(snapshot["counts"], dict(stock=8, margin=5, price=4, held=3))
        self.assertIn("Демо-данные", snapshot["telegram"])
        self.assertEqual(len(snapshot["actions"]), 3)
        for raw, row in zip(self.rows, snapshot["rows"]):
            if "held" not in row["issues"]:
                self.assertEqual(row["margin_pct"], raw["margin_pct"])

    def test_unit_economics_and_risk(self):
        row = analyze(self.rows)["rows"][0]
        self.assertEqual(row["profit"], 704.80)
        self.assertEqual(row["margin_pct"], 21.42)
        self.assertEqual(row["days"], 1.5)
        self.assertEqual(row["discount_pct"], 3.04)
        self.assertEqual(row["drop_pp"], 1.30)
        self.assertEqual(row["issues"], ["stock"])

    def test_exact_thresholds_and_multiple_issues(self):
        self.rows[0].update(stock=7, sales_per_day=1, price=100, competitor_price=92,
                            cost=40, commission=20, logistics=10, ads=5, previous_margin_pct=30)
        self.assertEqual(analyze(self.rows)["rows"][0]["issues"], ["margin", "price"])
        self.rows[0].update(stock=0, competitor_price=92.01, previous_margin_pct=29.99)
        self.assertEqual(analyze(self.rows)["rows"][0]["issues"], ["stock"])

    def test_no_sales_has_no_forecast(self):
        self.rows[0].update(sales_per_day=0)
        row = analyze(self.rows)["rows"][0]
        self.assertIsNone(row["days"])
        self.assertNotIn("stock", row["issues"])

    def test_partial_and_stale_suppress_all_calculations(self):
        for change in (dict(report_status="partial"), dict(report_status="stale"),
                       dict(as_of="2026-12-26T08:00:00+03:00"), dict(report_status="")):
            with self.subTest(change=change):
                report = analyze([{**self.rows[0], **change}, *self.rows[1:]])
                row = report["rows"][0]
                self.assertEqual(row["issues"], ["held"])
                for key in ("profit", "days", "margin_pct", "discount_pct"):
                    self.assertNotIn(key, row)
                self.assertEqual(report["counts"]["stock"], 7)
                self.assertIn("Пересчёт приостановлен", report["telegram"])
                self.assertNotIn("WB-4101", [a["sku"] for a in report["actions"]])
                self.assertEqual(report["rows"][1]["issues"], ["price"])

    def test_duplicate_and_missing_sku_with_same_row_count(self):
        self.rows[1] = self.rows[0].copy()
        report = analyze(self.rows)
        self.assertIn("Дубль", report["rows"][0]["reason"])
        self.assertIn("Пропуск", report["rows"][1]["reason"])
        self.assertEqual(report["counts"]["held"], 5)

    def test_invalid_values_cannot_turn_into_zero(self):
        for field, value in (("cost", None), ("ads", ""), ("stock", -1), ("stock", 1.1),
                             ("sales_per_day", "NaN"), ("price", 0), ("competitor_price", 0)):
            with self.subTest(field=field, value=value):
                report = analyze([{**self.rows[0], field: value}, *self.rows[1:]])
                self.assertIn(field, report["rows"][0]["reason"])
                json.dumps(report, allow_nan=False)

    def test_empty_report(self):
        report = analyze([])
        self.assertEqual(report["counts"], dict(stock=0, margin=0, price=0, held=36))
        self.assertEqual(report["actions"], [])
        self.assertLess(len(report["telegram"]), 4096)

    def test_model_failure_routes_once_to_digest_and_to_alerts(self):
        flow = read_rows(DEMO / "workflows" / "wb-ozon-morning-digest.json")
        nodes = {node["name"]: node for node in flow["nodes"]}
        model = nodes["Комментарий Ollama"]
        self.assertFalse(flow["active"])
        self.assertEqual(model["onError"], "continueErrorOutput")
        # With alwaysOutputData, n8n emits an empty success item on HTTP 503,
        # which would send the same report a second time through the success path.
        self.assertFalse(model.get("alwaysOutputData", False))
        outputs = flow["connections"][model["name"]]["main"]
        self.assertEqual([edge["node"] for edge in outputs[0]], ["Добавить комментарий"])
        self.assertCountEqual([edge["node"] for edge in outputs[1]],
                              ["Добавить комментарий", "Ошибка выполнения"])


if __name__ == "__main__":
    unittest.main()
