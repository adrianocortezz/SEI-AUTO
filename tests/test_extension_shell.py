"""Static checks for the synthetic offline extension; no browser or SEI access."""
import json
from pathlib import Path
import unittest

def reject_duplicate_keys(pairs):
    """Reject ambiguous JSON objects, including nested manifest objects."""
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("duplicate manifest key")
        result[key] = value
    return result


ROOT = Path(__file__).resolve().parents[1] / "extension"


class ExtensionShellTests(unittest.TestCase):
    def test_manifest_allowlist(self):
        manifest = json.loads(
            (ROOT / "manifest.json").read_text(encoding="utf-8"),
            object_pairs_hook=reject_duplicate_keys,
        )
        self.assertEqual(set(manifest), {"manifest_version", "name", "version", "action"})
        self.assertEqual(manifest["manifest_version"], 3)
        self.assertEqual(manifest["action"], {"default_popup": "popup.html"})

    def test_manifest_duplicate_keys(self):
        for invalid in (
            '{"manifest_version": 2, "manifest_version": 3}',
            '{"action": {"default_popup": "other.html", "default_popup": "popup.html"}}',
        ):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                json.loads(invalid, object_pairs_hook=reject_duplicate_keys)

    def test_popup_semantics(self):
        from html.parser import HTMLParser

        class Parser(HTMLParser):
            def __init__(self):
                super().__init__()
                self.tags = []
                self.ends = []
                self.stack = []
                self.declarations = []

            def handle_starttag(self, tag, attrs):
                if len(attrs) != len(dict(attrs)):
                    raise ValueError("duplicate HTML attribute")
                self.tags.append((tag, dict(attrs)))
                if tag != "meta":
                    self.stack.append(tag)

            def handle_startendtag(self, tag, attrs):
                raise ValueError("unexpected self-closing tag")

            def handle_endtag(self, tag):
                if not self.stack or self.stack.pop() != tag:
                    raise ValueError("incorrect HTML nesting")
                self.ends.append(tag)

            def handle_decl(self, decl):
                self.declarations.append(decl.lower())

        parser = Parser()
        html = (ROOT / "popup.html").read_text(encoding="utf-8")
        parser.feed(html)
        parser.close()
        self.assertEqual(parser.stack, [])
        self.assertEqual(parser.declarations, ["doctype html"])
        self.assertEqual(parser.ends, ["title", "head", "h1", "p", "main", "body", "html"])
        for invalid in ('<html lang="pt-BR" lang="en">', "<main/>", "<main><p></main></p>", "</main>"):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                Parser().feed(invalid)
        self.assertEqual([tag for tag, _ in parser.tags],
                         ["html", "head", "meta", "title", "body", "main", "h1", "p"])
        self.assertEqual(dict(parser.tags)["html"], {"lang": "pt-BR"})
        self.assertEqual(dict(parser.tags)["meta"], {"charset": "utf-8"})
        for tag, attrs in parser.tags:
            if tag not in {"html", "meta"}:
                self.assertEqual(attrs, {})
        self.assertIn("Protótipo offline. Não acessa o SEI.", html)
