"""Static checks for the synthetic offline extension; no browser or SEI access."""
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1] / "extension"


class ExtensionShellTests(unittest.TestCase):
    def test_manifest_allowlist(self):
        manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(set(manifest), {"manifest_version", "name", "version", "action"})
        self.assertEqual(manifest["manifest_version"], 3)
        self.assertEqual(manifest["action"], {"default_popup": "popup.html"})

    def test_popup_semantics(self):
        from html.parser import HTMLParser

        class Parser(HTMLParser):
            def __init__(self):
                super().__init__()
                self.tags = []

            def handle_starttag(self, tag, attrs):
                self.tags.append((tag, dict(attrs)))

        parser = Parser()
        html = (ROOT / "popup.html").read_text(encoding="utf-8")
        parser.feed(html)
        self.assertEqual([tag for tag, _ in parser.tags],
                         ["html", "head", "meta", "title", "body", "main", "h1", "p"])
        self.assertEqual(dict(parser.tags)["html"], {"lang": "pt-BR"})
        self.assertEqual(dict(parser.tags)["meta"], {"charset": "utf-8"})
        for tag, attrs in parser.tags:
            if tag not in {"html", "meta"}:
                self.assertEqual(attrs, {})
        self.assertIn("Protótipo offline. Não acessa o SEI.", html)
