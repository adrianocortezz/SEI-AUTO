import csv
import io
import json
import os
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

    def invoke(self, data, *args, filename="input.csv"):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / filename
            if data is not None:
                path.write_bytes(data)
            return subprocess.run([sys.executable, "-m", "sei_auto", str(path),
                                   "--hoje", "2026-12-01", *args],
                                  capture_output=True, encoding="utf-8", timeout=10,
                                  env={**os.environ, "PYTHONIOENCODING": "utf-8"})

    def test_cli_bom_semicolon(self):
        result = self.invoke("id;vencimento\nAÇÃO;2026-12-01\n".encode("utf-8-sig"),
                             "--separador", ";")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(json.loads(result.stdout)[0]["id"], "AÇÃO")

    def assert_private_error(self, result, message, hidden):
        self.assertEqual(result.returncode, 2)
        self.assertEqual(result.stdout, "")
        self.assertIn(message, result.stderr)
        self.assertNotIn(hidden, result.stderr)
        self.assertNotIn("Traceback", result.stderr)

    def test_cli_missing_file_hides_path(self):
        result = self.invoke(None, filename="arquivo-ficticio-reservado.csv")
        self.assert_private_error(result, "Falha de entrada ou saída",
                                  "arquivo-ficticio-reservado.csv")

    def test_cli_bad_today_hides_argument(self):
        result = self.invoke(b"id,vencimento\n", "--hoje", "valor-ficticio-reservado")
        self.assert_private_error(result, "Use AAAA-MM-DD", "valor-ficticio-reservado")

    def test_cli_malformed_csv_uses_fixed_message(self):
        result = self.invoke(b'id,vencimento\n"valor-ficticio-reservado,2026-12-03\n')
        self.assert_private_error(result, "Estrutura CSV inválida", "valor-ficticio-reservado")

    def test_cli_invalid_utf8(self):
        result = self.invoke(b"id,vencimento\n\xff,2026-12-01\n")
        self.assert_private_error(result, "O arquivo CSV deve estar em UTF-8", "0xff")

    def test_cli_bad_date(self):
        result = self.invoke(b"id,vencimento\nA,valor-ficticio-reservado\n")
        self.assert_private_error(result, "Linha 2: Use AAAA-MM-DD",
                                  "valor-ficticio-reservado")

    def test_cli_invalid_warning_hides_argument(self):
        result = self.invoke(b"id,vencimento\n", "--alerta", "valor-ficticio-reservado")
        self.assert_private_error(result, "Informe um número inteiro", "valor-ficticio-reservado")

    def test_cli_invalid_separator_hides_argument(self):
        result = self.invoke(b"id,vencimento\n", "--separador", "valor-ficticio-reservado")
        self.assert_private_error(result, "Use vírgula ou ponto e vírgula", "valor-ficticio-reservado")

    def test_cli_unknown_arguments_hide_values(self):
        for args in [("--help=PRIVATE",), ("-h=PRIVATE",), ("--opcao-ficticia-reservada",),
                     ("--desconhecido", "valor-ficticio-reservado"),
                     ("valor-ficticio-reservado",)]:
            with self.subTest(args=args):
                result = self.invoke(b"id,vencimento\n", *args)
                for hidden in args:
                    hidden = hidden.split("=")[-1]
                    self.assert_private_error(result, "Argumentos desconhecidos", hidden)
