import io
import json
import unittest
from sei_auto.integrations import n8n_items, gemini_request, review
from sei_auto.mcp import decode, serve, VERSION, TOOL, REPORT_TOOL
from sei_auto.capabilities import describe_capabilities


class IntegrationTests(unittest.TestCase):
    def test_limits(self):
        self.assertEqual(decode(b"{}".ljust(4096)), {})
        decode(b"[" * 16 + b"]" * 16)
        for body in (b"{}".ljust(4097), b"[" * 17 + b"]" * 17, b'{"a":{"x":1,"x":2}}',
                     b"NaN", b"\xff", '"é"'.encode().ljust(4097)):
            with self.assertRaises(ValueError):
                decode(body)

    def test_mcp(self):
        def rpc(method, **fields):
            return json.dumps(dict(jsonrpc="2.0", method=method, **fields)).encode() + b"\n"

        init = dict(protocolVersion=VERSION, capabilities={}, clientInfo=dict(name="mock", version="1"))
        messages = [
            rpc("tools/list", id=0), rpc("initialize", id=1, params=init),
            rpc("notifications/initialized"), rpc("ping", id=2), rpc("tools/list", id=3),
            rpc("tools/call", id=4, params={"name": TOOL["name"]}),
            rpc("tools/call", id=5, params={"name": TOOL["name"], "arguments": {"PRIVATE": 1}}),
            rpc("PRIVATE", id=6), b"PRIVATE" * 800 + b"\n", rpc("ping", id=7)]
        output = io.StringIO()
        serve(io.BytesIO(b"".join(messages)), output)
        self.assertNotIn("PRIVATE", output.getvalue())
        replies = list(map(json.loads, output.getvalue().splitlines()))
        self.assertEqual(len(replies), 8)
        self.assertEqual(replies[1]["result"]["protocolVersion"], VERSION)
        self.assertEqual(replies[3]["result"]["tools"], [TOOL, REPORT_TOOL])
        self.assertEqual(json.loads(replies[4]["result"]["content"][0]["text"]), describe_capabilities())
        for i in (0, 5, 6, 7):
            self.assertIn("error", replies[i])

    def test_payloads(self):
        items = n8n_items()
        self.assertEqual(items, [{"json": describe_capabilities()}])
        items[0]["json"].clear()
        self.assertTrue(n8n_items()[0]["json"])

        def mock(body):
            self.assertEqual(body, gemini_request())
            return {"candidates": [{"content": {"parts": [{"text": "ok"}]}}]}
        self.assertEqual(review(mock), "ok")
        with self.assertRaisesRegex(ValueError, "^REVIEW_FAILED$"):
            review(lambda body: {"error": "PRIVATE"})

    def test_nonfinite_and_invalid_init(self):
        for value in (b"1e9999", b"-1e9999", b"Infinity"):
            with self.assertRaises(ValueError):
                decode(value)
        from sei_auto.mcp import Session
        session = Session()
        params = dict(protocolVersion=VERSION, capabilities={}, clientInfo=dict(name="mock", version="1"))
        for overrides in ({"protocolVersion": " "}, {"clientInfo": {}}, {"extra": "PRIVATE"}):
            reply = session.handle(dict(jsonrpc="2.0", method="initialize", id=1,
                                        params=params | overrides))
            self.assertEqual(reply["error"]["code"], -32602)
            self.assertNotIn("PRIVATE", str(reply))
            self.assertEqual(session.phase, "new")

    def test_malformed_frame_recovery(self):
        out = io.StringIO()
        serve(io.BytesIO(b'{"PRIVATE":1,"PRIVATE":2}\r\n{"jsonrpc":"2.0","id":"a","method":"ping"}\n'), out)
        self.assertNotIn("PRIVATE", out.getvalue())
        rejected, ping = map(json.loads, out.getvalue().splitlines())
        self.assertEqual(rejected["error"]["code"], -32700)
        self.assertEqual(ping["result"], {})
