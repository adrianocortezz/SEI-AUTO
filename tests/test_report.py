"""Synthetic offline report acceptance. MIT, AI-assisted."""
import json
from pathlib import Path
import unittest
from sei_auto.report import summarize
from sei_auto.mcp import Session, REPORT_TOOL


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

    def test_mcp(self):
        client = Session()
        client.phase = "ready"
        params = {"name": REPORT_TOOL["name"], "arguments": self.report}
        reply = client.dispatch("tools/call", params)
        self.assertEqual(json.loads(reply["result"]["content"][0]["text"]), summarize(self.report))
        self.report["PRIVATE"] = "bad"
        reply = client.dispatch("tools/call", params)
        self.assertEqual(reply["error"]["code"], -32602)
        self.assertNotIn("PRIVATE", str(reply))
