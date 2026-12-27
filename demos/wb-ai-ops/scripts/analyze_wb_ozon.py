"""Morning report for the fixed WB/Ozon demo snapshot. Standard library only."""

import argparse
import csv
import json
from collections import defaultdict
from datetime import datetime
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data"
SNAPSHOT = "2026-12-27T08:00:00+03:00"
# Independent inventory so even an entirely missing marketplace is detected.
CATALOG = {**{f"WB-{i}": "WB" for i in range(4101, 4119)},
           **{f"OZ-{i}": "Ozon" for i in range(7201, 7219)}}
FIELDS = ("stock", "sales_per_day", "price", "competitor_price", "cost",
          "commission", "logistics", "ads", "previous_margin_pct")
RULES = {"days": 7, "drop_pp": 5, "discount_pct": 8}
CENT = Decimal("0.01")


def read_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        if path.suffix.lower() == ".csv":
            return list(csv.DictReader(stream, delimiter=";"))
        return json.load(stream)


def rounded(value):
    return value.quantize(CENT, rounding=ROUND_HALF_UP)


def validate(row, market):
    if row.get("market") != market or str(row.get("demo")).lower() != "true":
        raise ValueError("Неверная площадка или нет метки демо")
    status = row.get("report_status")
    if status == "partial":
        raise ValueError("Неполная выгрузка")
    if status == "stale" or row.get("as_of") != SNAPSHOT:
        raise ValueError("Нет свежей выгрузки")
    if status != "ok":
        raise ValueError("Неизвестный статус отчёта")
    for key in ("name", "color", "size"):
        if not isinstance(row.get(key), str) or not row[key].strip():
            raise ValueError(f"Нет поля {key}")
    numbers = {}
    for key in FIELDS:
        try:
            value = Decimal(str(row.get(key)))
            if (not value.is_finite() or abs(value) > 10**9 or value != rounded(value)
                    or (key != "previous_margin_pct" and value < 0)
                    or (key in ("price", "competitor_price") and value == 0)
                    or (key == "stock" and value != int(value))):
                raise InvalidOperation
        except InvalidOperation:
            raise ValueError(f"Пустое или неверное поле {key}") from None
        numbers[key] = value
    return numbers


def calculate(values):
    price = values["price"]
    profit = price - sum(values[k] for k in ("cost", "commission", "logistics", "ads"))
    margin = rounded(profit * 100 / price)
    drop = values["previous_margin_pct"] - margin
    gap = (price - values["competitor_price"]) * 100 / price
    sales = values["sales_per_day"]
    days = values["stock"] / sales if sales else None
    issues = []
    if days is not None and days < RULES["days"]:
        issues.append("stock")
    if drop >= RULES["drop_pp"]:
        issues.append("margin")
    if gap >= RULES["discount_pct"]:
        issues.append("price")
    return {
        **{k: float(v) for k, v in values.items()},
        "profit": float(profit), "margin_pct": float(margin), "drop_pp": float(drop),
        "discount_pct": float(rounded(gap)),
        "days": float(rounded(days)) if days is not None else None, "issues": issues,
    }


def digest(rows, counts, warnings):
    date = datetime.fromisoformat(SNAPSHOT).strftime("%d.%m.%Y · %H:%M МСК")
    lines = [f"WB и Ozon · {date} · Демо-данные",
             f"Проверено {len(rows) - counts['held']} из {len(rows)} SKU.",
             f"Риск дефицита: {counts['stock']}. Просадка маржи: {counts['margin']}. "
             f"Демпинг: {counts['price']}."]
    actions = []
    for issue, metric, sign, label, unit in (
        ("stock", "days", 1, "Запаса на", " дн."),
        ("price", "discount_pct", -1, "Конкурент дешевле на", "%"),
        ("margin", "drop_pp", -1, "Маржа упала на", " п. п."),
    ):
        candidates = [r for r in rows if issue in r["issues"] and (issue != "margin" or r["ads"])]
        if candidates:
            first = min(candidates, key=lambda r: r[metric] * sign)
            value = f"{first[metric]:g}".replace(".", ",")
            detail = f"{label} {value}{unit}"
            actions.append({"sku": first["sku"], "issue": issue, "detail": detail})
            lines.append(f"{first['sku']} · {first['name']}. {detail.rstrip('.')}.")
    if warnings:
        lines.append("Внимание! " + " ".join(warnings))
    return actions, "\n".join(lines)


def analyze(source):
    groups = defaultdict(list)
    warnings = []
    for row in source:
        if not isinstance(row, dict) or not isinstance(row.get("sku"), str) or row["sku"] not in CATALOG:
            warnings.append("Строка без известного SKU пропущена.")
            continue
        groups[row["sku"]].append(row)

    rows = []
    for sku, market in CATALOG.items():
        matches = groups[sku]
        src = matches[0] if len(matches) == 1 else {}
        entry = {"sku": sku, "market": market, "name": src.get("name") or sku,
                 "color": src.get("color"), "size": src.get("size"), "as_of": src.get("as_of")}
        try:
            if not matches:
                raise ValueError("Пропуск в отчёте")
            if len(matches) > 1:
                raise ValueError("Дубль в отчёте")
            entry.update(calculate(validate(src, market)))
        except ValueError as exc:
            entry.update(issues=["held"], reason=str(exc))
            warnings.append(f"{sku}: {exc}. Пересчёт приостановлен.")
        rows.append(entry)
    counts = {key: sum(key in r["issues"] for r in rows) for key in ("stock", "margin", "price", "held")}
    actions, telegram = digest(rows, counts, warnings)
    return {"demo": True, "as_of": SNAPSHOT, "rules": RULES, "counts": counts,
            "warnings": warnings, "actions": actions, "telegram": telegram, "rows": rows}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, nargs="?", default=DATA / "wb-ozon-sku.json")
    parser.add_argument("--output", type=Path, help="JSON file (default: stdout)")
    parser.add_argument("--telegram", type=Path, help="also save plain text for Telegram")
    args = parser.parse_args()
    report = analyze(read_rows(args.source))
    if args.telegram:
        args.telegram.write_text(report["telegram"] + "\n", encoding="utf-8")
    payload = json.dumps(report, ensure_ascii=False, indent=2, allow_nan=False)
    if args.output:
        args.output.write_text(payload + "\n", encoding="utf-8")
    else:
        print(payload)


if __name__ == "__main__":
    main()
