"""Validate synthetic aggregate dashboards. MIT, AI-assisted."""
import json
import sys

FIELDS = ("all", "only", "pending", "sem_data", "atrasado", "vence_hoje", "proximo", "em_dia")
SCHEMA = "sei-auto.indicators.v1"
COUNT = {"type": "integer", "minimum": 0, "maximum": 1000}
TOOL = {
    "name": "sei_indicators",
    "description": "Validate offline dashboard counts and compute alert totals. No files or network.",
    "inputSchema": {
        "type": "object", "additionalProperties": False, "required": ["schema", "counts"],
        "properties": {
            "schema": {"type": "string", "const": SCHEMA},
            "counts": {"type": "object", "additionalProperties": False, "required": list(FIELDS),
                       "properties": {k: COUNT if i < 4 else {"anyOf": [COUNT, {"type": "null"}]}
                                      for i, k in enumerate(FIELDS)}}
        }
    }
}


def summarize(data):
    if not isinstance(data, dict) or set(data) != {"schema", "counts"} or data["schema"] != SCHEMA:
        raise ValueError("FORMAT")
    counts = data["counts"]
    if not isinstance(counts, dict) or set(counts) != set(FIELDS):
        raise ValueError("FIELDS")
    values = [counts[k] for k in FIELDS]
    if any(type(n) is not int or not 0 <= n <= 1000 for n in values[:4]):
        raise ValueError("COUNT")
    total, favorites, pending, missing = values[:4]
    if max(favorites, pending, missing) > total:
        raise ValueError("TOTAL")
    dates = values[4:]
    unknown = all(value is None for value in dates)
    if not unknown and (any(type(n) is not int or n < 0 for n in dates) or sum(dates) != total - missing):
        raise ValueError("DATES")
    return {"records": total, "favorites": favorites, "with_open_tasks": pending,
            "undated": missing, "unclassified": total - missing if unknown else 0,
            "overdue_or_due": None if unknown else dates[0] + dates[1],
            "upcoming": None if unknown else dates[2]}


def main():
    from .mcp import decode
    try:
        if len(sys.argv) != 1:
            raise ValueError("ARGS")
        result = summarize(decode(sys.stdin.buffer.read(4097)))
    except ValueError:
        print("INVALID_REPORT", file=sys.stderr)
        return 2
    print(json.dumps(result))
    return 0
