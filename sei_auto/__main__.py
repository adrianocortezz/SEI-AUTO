import argparse
import csv
from datetime import date
import json
import sys

def classify(due, today, warning=7):
    if warning < 0:
        raise ValueError("Janela de alerta negativa.")
    days = (due - today).days
    if days < 0:
        return "atrasado"
    if days == 0:
        return "vence_hoje"
    return "proximo" if days <= warning else "em_dia"

def parse_date(value):
    try:
        parsed = date.fromisoformat(value)
    except ValueError:
        raise ValueError("Use AAAA-MM-DD.") from None
    if parsed.isoformat() != value:
        raise ValueError("Use AAAA-MM-DD.")
    return parsed

def parse_today(value):
    try:
        return parse_date(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(str(exc)) from None

def report(stream, today, warning=7, delimiter=","):
    if warning < 0:
        raise ValueError("Janela de alerta negativa.")
    if delimiter not in (",", ";"):
        raise ValueError("Separador deve ser vírgula ou ponto e vírgula.")
    reader = csv.DictReader(stream, strict=True, delimiter=delimiter)
    if reader.fieldnames != ["id", "vencimento"]:
        raise ValueError("Cabeçalho esperado: id" + delimiter + "vencimento")
    rows, seen = [], set()
    for row in reader:
        try:
            if None in row or any(v is None for v in row.values()):
                raise ValueError("Número incorreto de colunas.")
            key = row["id"].strip()
            if not key or key in seen:
                raise ValueError("ID vazio ou duplicado.")
            due = parse_date(row["vencimento"].strip())
        except ValueError as exc:
            raise ValueError(f"Linha {reader.line_num}: {exc}") from exc
        seen.add(key)
        rows.append({"id": key, "vencimento": due.isoformat(),
                     "dias_restantes": (due - today).days,
                     "status": classify(due, today, warning)})
    return sorted(rows, key=lambda r: (r["dias_restantes"], r["id"]))

def parse_warning(value):
    try:
        return int(value)
    except ValueError:
        raise argparse.ArgumentTypeError("Informe um número inteiro.") from None

def parse_separator(value):
    if value not in (",", ";"):
        raise argparse.ArgumentTypeError("Use vírgula ou ponto e vírgula.")
    return value

def main(argv=None):
    parser = argparse.ArgumentParser(description="Controle de prazos informados pelo usuário")
    parser.add_argument("csv")
    parser.add_argument("--hoje", type=parse_today, default=date.today())
    parser.add_argument("--alerta", type=parse_warning, default=7)
    parser.add_argument("--separador", type=parse_separator, default=",",
                        help="Separador do CSV (padrão: vírgula)")
    args, unknown = parser.parse_known_args(argv)
    if unknown:
        parser.error("Argumentos desconhecidos. Consulte --help.")
    try:
        with open(args.csv, encoding="utf-8-sig", newline="") as stream:
            rows = report(stream, args.hoje, args.alerta, args.separador)
        print(json.dumps(rows, ensure_ascii=True, indent=2))
    except UnicodeDecodeError:
        message = "O arquivo CSV deve estar em UTF-8."
    except csv.Error:
        message = "Estrutura CSV inválida."
    except OSError:
        message = "Falha de entrada ou saída ao processar o CSV."
    except ValueError as exc:
        message = str(exc)
    else:
        return 0
    print(f"Erro: {message}", file=sys.stderr)
    return 2

if __name__ == "__main__":
    raise SystemExit(main())
