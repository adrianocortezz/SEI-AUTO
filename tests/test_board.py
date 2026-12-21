"""Offline CSV interchange. MIT, AI-assisted."""
from contextlib import redirect_stderr, redirect_stdout
import io
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from sei_auto.__main__ import main


class Board(unittest.TestCase):
    def convert(self, body, *args):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "synthetic.csv"
            path.write_text("id,vencimento\n" + body, encoding="utf8")
            out, err = io.StringIO(), io.StringIO()
            with redirect_stdout(out), redirect_stderr(err):
                result = main([str(path), "--quadro", "--hoje", "2026-12-01", *args])
            return result, out.getvalue(), err.getvalue()

    def test_reference_before_io(self):
        for args in ([], ["--hoje", "2026-01-01", "--alerta", "366"]):
            with redirect_stderr(io.StringIO()), patch("builtins.open") as source:
                with self.assertRaises(SystemExit):
                    main(["synthetic.csv", "--quadro", *args])
                source.assert_not_called()

    def test_exact_limit(self):
        body = "".join(f"{i},2026-12-01\n" for i in range(1000))
        code, output, errors = self.convert(body, "--alerta", "0")
        self.assertEqual((code, errors), (0, ""))
        self.assertEqual(len(json.loads(output)["rows"]), 1000)
        self.assertEqual(json.loads(output)["warning"], 0)
        self.assertEqual(self.convert(body + "extra,2026-12-02\n")[:2], (2, ""))

    def test_utf16_and_atomic_errors(self):
        self.assertEqual(self.convert("😀" * 32 + ",2026-12-01\n")[0], 0)
        for body in ("", "PRIVATE" + "😀"*29 + ",2026-12-01\n",
                     "PRIVATE,2026-12-01\nPRIVATE,2026-12-02\n"):
            code, output, errors = self.convert(body)
            self.assertEqual((code, output), (2, ""))
            self.assertNotIn("PRIVATE", errors)
