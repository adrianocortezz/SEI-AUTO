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

    def test_multiline_record(self):
        stream = io.StringIO('id,vencimento\n"A\nB",2026-01-01\n')
        rows = report(stream, date(2026, 1, 1), max_records=1)
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["id"], "A\nB")

    def test_cli_rejects_excess_without_partial_output(self):
        from contextlib import redirect_stdout, redirect_stderr
        from pathlib import Path
        from tempfile import TemporaryDirectory
        from sei_auto.__main__ import main

        with TemporaryDirectory() as directory:
            path = Path(directory) / "synthetic.csv"
            path.write_text("id,vencimento\nA,2026-01-01\nB,2026-01-02\n", encoding="utf-8")
            stdout, stderr = io.StringIO(), io.StringIO()
            with redirect_stdout(stdout), redirect_stderr(stderr):
                status = main([str(path), "--max-registros", "1"])
            self.assertEqual(status, 2)
            self.assertEqual(stdout.getvalue(), "")
            self.assertIn("Limite de registros excedido", stderr.getvalue())

    def test_cli_invalid_limit_does_not_echo_input(self):
        from contextlib import redirect_stdout, redirect_stderr
        from sei_auto.__main__ import main

        for value in ("SYNTHETIC_INVALID_VALUE", "0", "-1"):
            with self.subTest(value=value):
                stdout, stderr = io.StringIO(), io.StringIO()
                with redirect_stdout(stdout), redirect_stderr(stderr):
                    with self.assertRaises(SystemExit) as caught:
                        main(["synthetic.csv", "--max-registros", value])
                self.assertEqual(caught.exception.code, 2)
                self.assertEqual(stdout.getvalue(), "")
                self.assertIn("inteiro positivo", stderr.getvalue())
                self.assertNotIn("SYNTHETIC_INVALID_VALUE", stderr.getvalue())
