#!/usr/bin/env python3
"""
invoice_parser.py — Zero-Dependency Unstructured Invoice Text -> Structured CSV & JSON Parser.

Extracts vendor, invoice ID, normalized ISO date, currency, subtotal, tax, and printed total
from messy multi-format invoice text dumps, and runs a strict arithmetic reconciliation check:
    subtotal + tax == printed_total  (tolerance +/- 0.01)

Any billing mismatch is explicitly flagged with exact discrepancy amount.
"""

from __future__ import annotations

import argparse
import csv
import json
import re
from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_INPUT = BASE_DIR / "sample_data" / "messy_invoices.txt"
DEFAULT_OUTPUT_DIR = BASE_DIR / "output"


def parse_money(raw: str) -> tuple[Decimal, str]:
    text = raw.strip()
    currency = "USD"
    if "€" in text or "EUR" in text.upper():
        currency = "EUR"
    elif "£" in text or "GBP" in text.upper():
        currency = "GBP"

    numeric = re.sub(r"[^0-9.,]", "", text)
    if "," in numeric and "." in numeric:
        if numeric.rfind(",") > numeric.rfind("."):
            numeric = numeric.replace(".", "").replace(",", ".")
        else:
            numeric = numeric.replace(",", "")
    elif "," in numeric:
        parts = numeric.split(",")
        numeric = numeric.replace(",", ".") if len(parts[-1]) == 2 else numeric.replace(",", "")

    return Decimal(numeric).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP), currency


def parse_iso_date(raw: str) -> str:
    cleaned = raw.strip()
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%m/%d/%Y", "%d-%b-%Y", "%d-%B-%Y"):
        try:
            return datetime.strptime(cleaned, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return cleaned


def split_invoice_blocks(raw_text: str) -> list[str]:
    # Split on horizontal divider lines (=== or ---) or double blank lines separating invoices
    chunks = re.split(r"(?:^|\n)[=-]{10,}\s*(?:\n|$)|\n\s*\n(?=[A-Z][A-Z0-9 &.,()-]{4,}\n)", raw_text)
    blocks = []
    for chunk in chunks:
        cleaned = chunk.strip()
        if not cleaned:
            continue
        # Only keep blocks that look like an invoice/receipt (have an ID and a total)
        if re.search(r"(?:invoice|inv|receipt)", cleaned, re.IGNORECASE) and re.search(
            r"(?:total|amount\s+paid)", cleaned, re.IGNORECASE
        ):
            blocks.append(cleaned)
    return blocks


def extract_vendor(block: str) -> str:
    m = re.search(r"^\s*Vendor\s*:\s*(.+)$", block, re.IGNORECASE | re.MULTILINE)
    if m:
        return m.group(1).strip()
    for line in block.splitlines():
        line = line.strip()
        if not line or line.startswith("---") or line.startswith("==="):
            continue
        if re.match(r"^(?:invoice|inv|receipt|date|issued|bill\s+to)", line, re.IGNORECASE):
            continue
        return line
    return "Unknown Vendor"


def parse_block(block: str) -> dict:
    vendor = extract_vendor(block)

    id_match = re.search(
        r"(?:INVOICE\s*(?:#|NO\.?|NUMBER)?|INV\s*NO\.?|RECEIPT\s*ID)\s*:?\s*([A-Z0-9][A-Z0-9_-]{3,})",
        block,
        re.IGNORECASE,
    )
    invoice_id = id_match.group(1).strip() if id_match else "UNKNOWN"

    date_match = re.search(
        r"(?:Issued\s*Date|Invoice\s*Date|Issued|Date)\s*:\s*([0-9A-Za-z/-]+)",
        block,
        re.IGNORECASE,
    )
    iso_date = parse_iso_date(date_match.group(1)) if date_match else ""

    sub_match = re.search(
        r"(?:Sub-?Total|Net\s*Amount)\s*:\s*([^\n]+)",
        block,
        re.IGNORECASE,
    )
    tax_match = re.search(
        r"(?:Sales\s*Tax|VAT|Tax)(?:\s*\([^)]*\))?\s*:\s*([^\n]+)",
        block,
        re.IGNORECASE,
    )
    total_match = re.search(
        r"(?:TOTAL\s*DUE|Grand\s*Total|Amount\s*Paid)\s*:\s*([^\n]+)",
        block,
        re.IGNORECASE,
    )

    if not (sub_match and total_match):
        raise ValueError(f"Could not extract subtotal/total for invoice {invoice_id}")

    subtotal, sub_curr = parse_money(sub_match.group(1))
    tax, _ = parse_money(tax_match.group(1)) if tax_match else (Decimal("0.00"), sub_curr)
    printed_total, total_curr = parse_money(total_match.group(1))

    currency = total_curr or sub_curr
    expected_total = (subtotal + tax).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    discrepancy = (printed_total - expected_total).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    reconciled = abs(discrepancy) <= Decimal("0.01")

    return {
        "Invoice_ID": invoice_id,
        "Date_ISO": iso_date,
        "Vendor": vendor,
        "Currency": currency,
        "Subtotal": f"{subtotal:.2f}",
        "Tax": f"{tax:.2f}",
        "Expected_Total": f"{expected_total:.2f}",
        "Printed_Total": f"{printed_total:.2f}",
        "Discrepancy": f"{discrepancy:.2f}",
        "Reconciliation_Status": "PASS" if reconciled else "MISMATCH_FLAGGED",
    }


def parse_invoices_file(input_path: Path, output_dir: Path) -> dict:
    raw_text = input_path.read_text(encoding="utf-8")
    blocks = split_invoice_blocks(raw_text)
    records = [parse_block(b) for b in blocks]

    output_dir.mkdir(parents=True, exist_ok=True)
    csv_path = output_dir / "parsed_invoices.csv"
    fieldnames = [
        "Invoice_ID",
        "Date_ISO",
        "Vendor",
        "Currency",
        "Subtotal",
        "Tax",
        "Expected_Total",
        "Printed_Total",
        "Discrepancy",
        "Reconciliation_Status",
    ]
    with csv_path.open("w", encoding="utf-8", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(records)

    passed = [r for r in records if r["Reconciliation_Status"] == "PASS"]
    mismatches = [r for r in records if r["Reconciliation_Status"] != "PASS"]

    summary = {
        "disclaimer": (
            "Technical data parsing, PDF/CSV conversion, and spreadsheet organization only — "
            "not certified tax, legal, or accounting advice."
        ),
        "input_file": input_path.name,
        "invoices_parsed": len(records),
        "reconciliation_passed": len(passed),
        "reconciliation_mismatches": len(mismatches),
        "flagged_invoices": mismatches,
        "records": records,
    }
    json_path = output_dir / "parsed_invoices.json"
    json_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


def main() -> int:
    parser = argparse.ArgumentParser(description="Parse raw invoice text dumps into validated CSV + JSON.")
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT)
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR)
    args = parser.parse_args()

    res = parse_invoices_file(args.input, args.output_dir)
    print(
        f"[OK] Parsed {res['invoices_parsed']} invoices: "
        f"{res['reconciliation_passed']} PASS, {res['reconciliation_mismatches']} MISMATCH_FLAGGED."
    )
    for flag in res["flagged_invoices"]:
        print(
            f"  [FLAG] {flag['Invoice_ID']} ({flag['Vendor']}): "
            f"Subtotal {flag['Subtotal']} + Tax {flag['Tax']} = {flag['Expected_Total']}, "
            f"but printed total is {flag['Printed_Total']} (delta={flag['Discrepancy']} {flag['Currency']})"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
