"""Bounded local MCP discovery over newline-delimited JSON-RPC. MIT, AI-assisted."""
import json
import sys
import math
from .capabilities import describe_capabilities
from .report import TOOL as REPORT_TOOL, summarize

VERSION = "2025-06-18"
TOOL = {"name": "sei_capabilities", "description": "Read offline capability metadata",
        "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False}}


def reject(*_):
    raise ValueError("INVALID")


def finite(value):
    number = float(value)
    if not math.isfinite(number):
        reject()
    return number


def unique(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        reject()
    return obj


def decode(body):
    if len(body) > 4096:
        reject()
    depth = 0
    quoted = escaped = False
    for c in body.decode("utf-8"):
        if escaped:
            escaped = False
        elif quoted and c == "\\":
            escaped = True
        elif c == '"':
            quoted = not quoted
        elif not quoted and c in "[{":
            depth += 1
            if depth > 16:
                reject()
        elif not quoted and c in "]}":
            depth -= 1
            if depth < 0:
                reject()
    return json.loads(body.decode("utf-8"), object_pairs_hook=unique, parse_constant=reject,
                      parse_float=finite)


def error(code):
    return {"error": {"code": code, "message": "Request rejected"}}


class Session:
    phase = "new"

    def handle(self, msg):
        if (not isinstance(msg, dict) or msg.get("jsonrpc") != "2.0"
                or not isinstance(msg.get("method"), str)
                or set(msg) - {"jsonrpc", "id", "method", "params"}
                or ("id" in msg and type(msg["id"]) not in (str, int))):
            return dict(jsonrpc="2.0", id=None, **error(-32600))
        method = msg["method"]
        params = msg.get("params", {})
        if "id" not in msg:
            if method == "notifications/initialized" and self.phase == "starting" and params == {}:
                self.phase = "ready"
            return None
        return dict(jsonrpc="2.0", id=msg["id"], **self.dispatch(method, params))

    def dispatch(self, method, params):
        if not isinstance(params, dict):
            return error(-32602)
        if method == "initialize" and self.phase == "new":
            client = params.get("clientInfo")
            if (set(params) - {"protocolVersion", "clientInfo", "capabilities", "_meta"}
                    or not isinstance(params.get("protocolVersion"), str)
                    or not params["protocolVersion"].strip()
                    or not isinstance(params.get("_meta", {}), dict)
                    or not isinstance(params.get("capabilities"), dict)
                    or not isinstance(client, dict)
                    or not all(isinstance(client.get(k), str) and client[k].strip() for k in ("name", "version"))):
                return error(-32602)
            self.phase = "starting"
            return {"result": {"protocolVersion": VERSION, "capabilities": {"tools": {}},
                               "serverInfo": {"name": "sei-auto", "version": "5.0.0"}}}
        if method == "ping" and not params:
            return {"result": {}}
        if self.phase != "ready":
            return error(-32600)
        if method == "tools/list":
            return error(-32602) if params else {"result": {"tools": [TOOL, REPORT_TOOL]}}
        if method == "tools/call":
            if params.get("name") == REPORT_TOOL["name"] and set(params) == {"name", "arguments"}:
                try:
                    result = summarize(params["arguments"])
                except ValueError:
                    return error(-32602)
                return {"result": {"content": [{"type": "text", "text": json.dumps(result)}]}}
            if (set(params) - {"name", "arguments"} or params.get("name") != TOOL["name"]
                    or params.get("arguments", {}) != {}):
                return error(-32602)
            return {"result": {"content": [{"type": "text", "text": json.dumps(describe_capabilities())}]}}
        return error(-32601)


def serve(source, output):
    session = Session()
    while line := source.readline(4099):
        body = line.removesuffix(b"\n").removesuffix(b"\r")
        try:
            response = session.handle(decode(body))
        except ValueError:
            response = dict(jsonrpc="2.0", id=None, **error(-32700))
        if response is not None:
            print(json.dumps(response), file=output, flush=True)
        if not line.endswith(b"\n"):
            return  # Never reinterpret the tail of a truncated frame.


def main():
    serve(sys.stdin.buffer, sys.stdout)
