"""Synthetic offline report acceptance. MIT, AI-assisted."""
import json
from pathlib import Path
import unittest
from sei_auto.report import summarize


class ReportTests(unittest.TestCase):
    def setUp(self):
        self.report = json.loads((Path(__file__).parents[1] / "examples/indicators.json").read_text())

    def test_totals(self):
        self.assertEqual(summarize(self.report)["overdue_or_due"], 2)
        for key in ("atrasado", "vence_hoje", "proximo", "em_dia"):
            self.report["counts"][key] = None
        result = summarize(self.report)
        self.assertEqual(result["unclassified"], 4)
        self.assertIsNone(result["overdue_or_due"])

    def test_inconsistent(self):
        for fields in ({"all": True}, {"only": 6}, {"pending": -1}, {"extra": 1},
                       {"atrasado": None}, {"em_dia": 3}, {"sem_data": "1"}):
            with self.assertRaises(ValueError):
                summarize({**self.report, "counts": {**self.report["counts"], **fields}})
