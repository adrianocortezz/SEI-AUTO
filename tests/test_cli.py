import csv
import io
import json
import subprocess
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

from sei_auto.__main__ import report


class CsvAndCliTests(unittest.TestCase):
    def test_semicolon(self):
        data = io.StringIO('id;vencimento\n"A;B";2026-12-03\n')
        rows = report(data, date(2026, 12, 1), delimiter=";")
        self.assertEqual(rows, [{"id": "A;B", "vencimento": "2026-12-03",
                                 "dias_restantes": 2, "status": "proximo"}])

    def test_invalid_separator(self):
        with self.assertRaises(ValueError):
            report(io.StringIO("id|vencimento\n"), date(2026, 12, 1), delimiter="|")

    def test_malformed_quotes(self):
        with self.assertRaises(csv.Error):
            report(io.StringIO('id,vencimento\n"A,2026-12-03\n'), date(2026, 12, 1))

    def invoke(self, data, *args):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "input.csv"
            path.write_bytes(data)
            return subprocess.run([sys.executable, "-m", "sei_auto", str(path),
                                   "--hoje", "2026-12-01", *args],
                                  capture_output=True, text=True, timeout=10)

    def test_cli_bom_semicolon(self):
        result = self.invoke("id;vencimento\nAÇÃO;2026-12-01\n".encode("utf-8-sig"),
                             "--separador", ";")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(json.loads(result.stdout)[0]["id"], "AÇÃO")

    def test_cli_invalid_utf8(self):
        result = self.invoke(b"id,vencimento\n\xff,2026-12-01\n")
        self.assertEqual(result.returncode, 2)
        self.assertEqual(result.stdout, "")
        self.assertNotIn("Traceback", result.stderr)

    def test_cli_bad_date(self):
        result = self.invoke(b"id,vencimento\nA,2026-02-30\n")
        self.assertEqual(result.returncode, 2)
        self.assertEqual(result.stdout, "")
        self.assertIn("Linha 2", result.stderr)
