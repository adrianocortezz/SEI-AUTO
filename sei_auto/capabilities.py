"""Offline discovery metadata; implementation assisted by ChatGPT."""

def describe_capabilities() -> dict[str, object]:
    """Return fresh JSON-compatible metadata, without performing I/O."""
    return {
        "contract_version": 1,
        "mode": "offline",
        "sei_access": False,
        "external_publishing": False,
    }
