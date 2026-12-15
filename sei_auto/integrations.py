"""Offline payloads only. MIT, AI-assisted."""
import json
from .capabilities import describe_capabilities


def n8n_items():
    return [{"json": describe_capabilities()}]


def gemini_request():
    text = "Review these public offline capabilities for privacy: " + json.dumps(describe_capabilities())
    return {"contents": [{"role": "user", "parts": [{"text": text}]}]}


def review(generate_content):
    """Use an injected synthetic generateContent transport."""
    try:
        text = generate_content(gemini_request())["candidates"][0]["content"]["parts"][0]["text"]
        if isinstance(text, str) and 0 < len(text) <= 4096:
            return text
    except Exception:
        pass
    raise ValueError("REVIEW_FAILED")


def main():
    import sys
    exporters = {"n8n": n8n_items, "gemini": gemini_request}
    if len(sys.argv) != 2 or sys.argv[1] not in exporters:
        print("sei-auto-export {n8n,gemini}", file=sys.stderr)
        return 2
    print(json.dumps(exporters[sys.argv[1]]()))
