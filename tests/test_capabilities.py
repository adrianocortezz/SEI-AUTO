"""Synthetic contract tests; implementation assisted by ChatGPT."""
import json
import unittest

from sei_auto.capabilities import describe_capabilities


class CapabilitiesTests(unittest.TestCase):
    def test_descriptor(self):
        result = describe_capabilities()
        self.assertEqual(result, {
            "contract_version": 1,
            "mode": "offline",
            "sei_access": False,
            "external_publishing": False,
        })
        self.assertIs(type(result["contract_version"]), int)
        self.assertIs(result["sei_access"], False)
        self.assertIs(result["external_publishing"], False)
        self.assertEqual(json.loads(json.dumps(result)), result)

    def test_fresh_result(self):
        first = describe_capabilities()
        first["mode"] = "synthetic mutation"
        second = describe_capabilities()
        self.assertIsNot(first, second)
        self.assertEqual(second["mode"], "offline")
