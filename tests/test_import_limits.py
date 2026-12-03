import io
import unittest
from datetime import date

from sei_auto.__main__ import report


class ImportLimitsTests(unittest.TestCase):
    def test_exact_limit(self):
        stream = io.StringIO("id,vencimento\nA,2026-01-01\n")
        self.assertEqual(len(report(stream, date(2026, 1, 1), max_records=1)), 1)

    def test_exceeds_limit(self):
        stream = io.StringIO("id,vencimento\nA,2026-01-01\nB,2026-01-02\n")
        with self.assertRaisesRegex(ValueError, "Limite de registros excedido"):
            report(stream, date(2026, 1, 1), max_records=1)

    def test_invalid_limit(self):
        with self.assertRaisesRegex(ValueError, "positivo"):
            report(io.StringIO("id,vencimento\n"), date(2026, 1, 1), max_records=0)

    def test_empty_input_with_header(self):
        self.assertEqual(report(io.StringIO("id,vencimento\n"), date(2026, 1, 1), max_records=1), [])
