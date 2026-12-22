"""Synthetic CLI regression. MIT, AI-assisted."""
import json
from pathlib import Path
import subprocess
import sys
import unittest


class ReportCLI(unittest.TestCase):
    data = (Path(__file__).parents[1] / "examples/indicators.json").read_bytes()

    def cli(self, *args, data=None):
        return subprocess.run([sys.executable, "-c", "from sei_auto.report import main; raise SystemExit(main())", *args],
                              capture_output=True, input=self.data if data is None else data, timeout=10)

    def test_limits(self):
        self.assertEqual(json.loads(self.cli().stdout)["records"], 5)
        for data in (self.data.ljust(4097), self.data.replace(b'"all":5', b'"all":5,"all":5')):
            reply = self.cli(data=data)
            self.assertEqual(reply.returncode, 2)
            self.assertFalse(reply.stdout)

    def test_text(self):
        self.assertIn(b"Registros: 5", self.cli("--formato", "texto").stdout)

    def test_csv(self):
        import csv
        rows = list(csv.DictReader(self.cli("--formato", "csv").stdout.decode().splitlines()))
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["overdue_or_due"], "2")

    def test_percentages(self):
        from sei_auto.report import percentages
        self.assertEqual(json.loads(self.cli("--percentuais").stdout)["favorites_pct"], 20)
        self.assertIsNone(percentages({"records": 0, "undated": 0})["undated"])

    def test_compare(self):
        old, new = json.loads(self.data), json.loads(self.data)
        new["counts"]["only"] = 0
        result = self.cli("--comparar", "--percentuais", data=json.dumps([old, new]).encode())
        self.assertEqual(json.loads(result.stdout)["favorites_delta"], -1)
        self.assertEqual(self.cli("--comparar").returncode, 2)

    def test_threshold(self):
        self.assertEqual(self.cli("--limite", "2").returncode, 3)
        self.assertEqual(self.cli("--limite", "3").returncode, 0)
        self.assertEqual(self.cli("--limite", "0").returncode, 2)
        sample = json.loads(self.data)
        for key in ("atrasado", "vence_hoje", "proximo", "em_dia"):
            sample["counts"][key] = None
        self.assertEqual(self.cli("--limite", "1", data=json.dumps(sample).encode()).returncode, 4)
