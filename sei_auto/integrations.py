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
    import argparse
    parser = argparse.ArgumentParser(allow_abbrev=False)
    parser.add_argument("format", choices=["n8n", "gemini"])
    print(json.dumps(n8n_items() if parser.parse_args().format == "n8n" else gemini_request()))
