import io
import unittest
from contextlib import redirect_stderr, redirect_stdout
from unittest.mock import patch
from sei_auto.__main__ import main, report


class Ceiling(unittest.TestCase):
    def test_before_open(self):
        for flag, value in [("--max-registros", "100001"), ("--max-bytes", "10485761")]:
            with patch("builtins.open") as source, redirect_stderr(io.StringIO()):
                with self.assertRaises(SystemExit):
                    main(["synthetic", flag, value])
                source.assert_not_called()
        with self.assertRaises(ValueError):
            report(None, None, max_records=100001)

    def test_blocks(self):
        with patch("builtins.open") as source, redirect_stdout(io.StringIO()):
            read = source.return_value.__enter__.return_value.read
            read.side_effect = [b"id,vencimento\n", b""]
            self.assertEqual(main(["synthetic"]), 0)
            self.assertTrue(all(0 < c.args[0] <= 65536 for c in read.call_args_list))
