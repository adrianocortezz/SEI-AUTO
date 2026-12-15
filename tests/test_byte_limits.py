"""Regression tests for the CLI byte limit; synthetic data only."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class ByteLimitTests(unittest.TestCase):
    def invoke(self, data, limit):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "synthetic.csv"
            path.write_bytes(data)
            return subprocess.run(
                [sys.executable, "-m", "sei_auto", str(path),
                 "--hoje", "2026-12-01", "--max-bytes", str(limit)],
                capture_output=True, text=True, timeout=10,
            )

    def test_boundaries_with_bom_and_multibyte(self):
        data = 'id,vencimento\r\n"AÇÃO\nB",2026-12-01\r\n'.encode("utf-8-sig")
        for limit in (len(data), len(data) + 1):
            with self.subTest(limit=limit):
                result = self.invoke(data, limit)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertEqual(json.loads(result.stdout)[0]["id"], "AÇÃO\nB")
        result = self.invoke(data, len(data) - 1)
        self.assertEqual(result.returncode, 2)
        self.assertEqual(result.stdout, "")
        self.assertIn("Limite de bytes excedido", result.stderr)

    def test_blank_lines_count_towards_limit(self):
        data = b"id,vencimento\n" + b"\n" * 128
        result = self.invoke(data, len(data) - 1)
        self.assertEqual(result.returncode, 2)
        self.assertEqual(result.stdout, "")

    def test_invalid_limit(self):
        for limit in (0, -1, "SYNTHETIC_INVALID", sys.maxsize, sys.maxsize + 1):
            with self.subTest(limit=limit):
                result = self.invoke(b"id,vencimento\n", limit)
                self.assertEqual(result.returncode, 2)
                self.assertEqual(result.stdout, "")
                self.assertNotIn("SYNTHETIC_INVALID", result.stderr)
                self.assertIn("Limite de bytes", result.stderr)
                self.assertNotIn("Traceback", result.stderr)
