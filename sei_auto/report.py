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


LABELS = {"records": "Registros", "favorites": "Favoritos", "with_open_tasks": "Com demandas abertas",
          "undated": "Sem prazo", "unclassified": "Sem classificação",
          "overdue_or_due": "Atrasados ou vencendo na referência", "upcoming": "Próximos"}


def emit(result, mode):
    if mode == "csv":
        import csv
        writer = csv.DictWriter(sys.stdout, fieldnames=list(result), lineterminator="\n")
        writer.writeheader()
        writer.writerow(result)
        return
    if mode == "texto":
        for key, value in result.items():
            print(f"{LABELS[key]}: {value if value is not None else 'indisponível'}")
    else:
        print(json.dumps(result))


def percentages(result):
    total = result["records"]
    return {key: round(100 * n / total, 2) if total and n is not None else None
            for key, n in result.items() if key != "records"}


def main():
    import argparse
    from .mcp import decode
    parser = argparse.ArgumentParser(prog="sei-auto-report", allow_abbrev=False)
    parser.add_argument("--formato", choices=("json", "texto", "csv"), default="json")
    parser.add_argument("--percentuais", action="store_true", help="Base: todos os registros")
    parser.add_argument("--comparar", action="store_true", help="Entrada JSON [anterior, atual]")
    parser.add_argument("--limite", type=int, help="Retorna 3 ao atingir o total de vencidos ou de hoje")
    args = parser.parse_args()
    try:
        data = decode(sys.stdin.buffer.read(4097))
        if args.comparar:
            if not isinstance(data, list) or len(data) != 2:
                raise ValueError("PAIR")
            previous, result = map(summarize, data)
        else:
            result = summarize(data)
    except ValueError:
        print("INVALID_REPORT", file=sys.stderr)
        return 2
    if args.comparar:
        delta = {key + "_delta": value - previous[key] if value is not None and previous[key] is not None else None
                 for key, value in result.items()}
        LABELS.update({key + "_delta": LABELS[key] + " (variação)" for key in result})
    if args.percentuais:
        values = percentages(result)
        LABELS.update({key + "_pct": LABELS[key] + " (%)" for key in values})
        result.update({key + "_pct": value for key, value in values.items()})
    if args.comparar:
        result.update(delta)
    if args.limite is not None and not 1 <= args.limite <= 1000:
        parser.error("limite de 1 a 1000")
    emit(result, args.formato)
    if args.limite is not None:
        count = result["overdue_or_due"]
        if count is None:
            return 4
        if count >= args.limite:
            return 3
    return 0
