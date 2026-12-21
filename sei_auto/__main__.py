import argparse
import csv
from datetime import date
import io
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

def parse_record_limit(value):
    try:
        limit = int(value)
    except ValueError:
        raise argparse.ArgumentTypeError("Limite de registros deve ser um inteiro positivo.") from None
    if not 1 <= limit <= 100_000:
        raise argparse.ArgumentTypeError("Limite de registros deve ser um inteiro positivo.")
    return limit

def parse_byte_limit(value):
    try:
        limit = int(value)
    except ValueError:
        raise argparse.ArgumentTypeError("Limite de bytes deve ser um inteiro positivo.") from None
    if not 1 <= limit <= 10 * 1024 * 1024:
        raise argparse.ArgumentTypeError("Limite de bytes fora do intervalo permitido.")
    return limit

def report(stream, today, warning=7, delimiter=",", *, max_records=100_000):
    if type(max_records) is not int or not 1 <= max_records <= 100_000:
        raise ValueError("Limite de registros deve ser positivo.")
    if warning < 0:
        raise ValueError("Janela de alerta negativa.")
    if delimiter not in (",", ";"):
        raise ValueError("Separador deve ser vírgula ou ponto e vírgula.")
    reader = csv.DictReader(stream, strict=True, delimiter=delimiter)
    if reader.fieldnames != ["id", "vencimento"]:
        raise ValueError("Cabeçalho esperado: id" + delimiter + "vencimento")
    rows, seen = [], set()
    for count, row in enumerate(reader, 1):
        if count > max_records:
            raise ValueError("Limite de registros excedido.")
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

def board_payload(rows, reference, warning):
    if not rows or any(len(row["id"].encode("utf-16-le")) > 128 or
                       row["id"].strip("\ufeff") != row["id"] for row in rows):
        raise ValueError("Quadro exige registros com IDs de até 64 unidades UTF-16.")
    return {
        "schema": "sei-auto.deadlines.v1",
        "reference": reference.isoformat(),
        "warning": warning,
        "rows": [{"id": row["id"], "due": row["vencimento"]} for row in rows],
    }


def main(argv=None):
    parser = argparse.ArgumentParser(allow_abbrev=False, description="Controle de prazos informados pelo usuário")
    parser.add_argument("csv")
    parser.add_argument("--hoje", type=parse_today)
    parser.add_argument("--quadro", action="store_true",
                        help="Gerar JSON prazos-v1 para o quadro (exige --hoje)")
    parser.add_argument("--alerta", type=parse_warning, default=7)
    parser.add_argument("--separador", type=parse_separator, default=",",
                        help="Separador do CSV (padrão: vírgula)")
    parser.add_argument("--max-registros", type=parse_record_limit, default=100_000,
                        help="Limite de registros importados (padrão: 100000)")
    parser.add_argument("--max-bytes", type=parse_byte_limit, default=10 * 1024 * 1024,
                        help="Limite de bytes importados (padrão: 10485760)")
    argv = sys.argv[1:] if argv is None else argv
    if any(arg.startswith(("--help=", "-h=")) for arg in argv):
        parser.error("Argumentos desconhecidos. Consulte --help.")
    args, unknown = parser.parse_known_args(argv)
    if unknown:
        parser.error("Argumentos desconhecidos. Consulte --help.")
    if args.quadro:
        if args.hoje is None or not 0 <= args.alerta <= 365:
            parser.error("Informe --hoje e alerta de 0 a 365 dias para o quadro.")
        args.max_registros = min(1000, args.max_registros)
    try:
        with open(args.csv, "rb") as source:
            data = bytearray()
            while len(data) <= args.max_bytes:
                block = source.read(min(65536, args.max_bytes + 1 - len(data)))
                if not block:
                    break
                data.extend(block)
        if len(data) > args.max_bytes:
            raise ValueError("Limite de bytes excedido.")
        with io.StringIO(data.decode("utf-8-sig"), newline="") as stream:
            rows = report(stream, args.hoje or date.today(), args.alerta, args.separador,
                          max_records=args.max_registros)
        output = board_payload(rows, args.hoje, args.alerta) if args.quadro else rows
        print(json.dumps(output, ensure_ascii=True, indent=2))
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
