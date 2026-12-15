import io
import unittest
from datetime import date
from sei_auto.__main__ import classify, report

TODAY = date(2026, 12, 1)

class DeadlineTests(unittest.TestCase):
    def test_boundaries(self):
        for day, status in [(date(2026,11,30),"atrasado"),(TODAY,"vence_hoje"),(date(2026,12,8),"proximo"),(date(2026,12,9),"em_dia")]:
            with self.subTest(day=day):
                self.assertEqual(classify(day,TODAY),status)

    def test_order(self):
        data = io.StringIO("id,vencimento\nB,2026-12-02\nA,2026-11-30\n")
        self.assertEqual([r["id"] for r in report(data,TODAY)],["A","B"])

    def test_bad_rows(self):
        for data in ["id,vencimento\nA,2026-02-30\n","id,vencimento\nA,2026-12-01\nA,2026-12-02\n","id,vencimento\nA\n","id,vencimento\nA,2026-12-01,extra\n","id,vencimento\n,2026-12-01\n","wrong,header\n"]:
            with self.subTest(data=data), self.assertRaises(ValueError):
                report(io.StringIO(data),TODAY)

    def test_negative_warning(self):
        with self.assertRaises(ValueError):
            report(io.StringIO("id,vencimento\n"),TODAY,-1)

    # AI-assisted regression tests of the existing MIT CLI, not a new adapter contract.
    def test_zero_warning(self):
        self.assertEqual(classify(date(2026,12,2), TODAY, 0), "em_dia")
        self.assertEqual(classify(TODAY, TODAY, 0), "vence_hoje")

    def test_leap_year_boundary(self):
        reference = date(2028,2,28)
        due = date(2028,3,1)
        self.assertEqual(classify(due, reference, 2), "proximo")
        self.assertEqual(classify(due, reference, 1), "em_dia")

    def test_classify_negative_warning(self):
        with self.assertRaisesRegex(ValueError, "^Janela de alerta negativa[.]$"):
            classify(TODAY, TODAY, -1)
