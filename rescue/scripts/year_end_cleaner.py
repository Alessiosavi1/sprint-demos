#!/usr/bin/env python3
"""
year_end_cleaner.py — Zero-Dependency 2026 Multi-Source Transaction Cleaner & Workbook Builder.

Ingests messy multi-source CSV exports (mixed date formats, $, EUR, GBP symbols,
European decimal commas, duplicates, processor fees, refunds, extra whitespace) and produces:
  1. output/cleaned_2026_ledger.csv   (normalized ISO dates, deduplicated, dual UK SA103 / US Sched-C categories)
  2. output/year_end_summary.json     (category totals, duplicate log, uncategorized review flags, reconciliation math)
  3. output/year_end_workbook.xlsx    (3-sheet formula-checked OOXML workbook built via Python stdlib zipfile)

Disclaimer: Technical data parsing, PDF/CSV conversion, and spreadsheet organization only —
not certified tax, legal, or accounting advice.
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import zipfile
from collections import defaultdict
from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_INPUT = BASE_DIR / "sample_data" / "messy_2026_transactions.csv"
DEFAULT_OUTPUT_DIR = BASE_DIR / "output"

# Configurable reference rates for multi-currency summary rollup (USD reporting base)
FX_TO_USD = {
    "USD": Decimal("1.00"),
    "EUR": Decimal("1.08"),
    "GBP": Decimal("1.27"),
}

EU_UK_SOURCES = {"uk_bank", "eu_bank"}

CATEGORY_RULES: list[tuple[str, str, str, list[str]]] = [
    (
        "Payment & Bank Fees",
        "SA103: Bank, credit & financial charges",
        "Schedule C: Line 10 / Bank charges",
        ["processing fee", "paypal fee", "wire fee", "bank fee", "merchant fee", "stripe fee"],
    ),
    (
        "Refunds & Returns",
        "SA103: Sales returns / contra-expense",
        "Schedule C: Line 2 Returns & allowances",
        ["refund", "chargeback", "partial credit"],
    ),
    (
        "Software & Cloud SaaS",
        "SA103: Office / software subscriptions",
        "Schedule C: Line 18 Office expense",
        [
            "github",
            "hetzner",
            "google workspace",
            "figma",
            "amazon web services",
            "aws",
            "adobe",
            "openai",
            "cloudflare",
            "domain renewal",
            "saas",
            "subscription",
        ],
    ),
    (
        "Advertising & Marketing",
        "SA103: Advertising & marketing",
        "Schedule C: Line 8 Advertising",
        ["meta ads", "google ads", "mailchimp", "marketing", "campaign"],
    ),
    (
        "Travel & Transport",
        "SA103: Car, van & travel expenses",
        "Schedule C: Line 24a Travel",
        ["trainline", "uber", "flight", "rail", "hotel", "airport", "travel"],
    ),
    (
        "Hardware & Equipment",
        "SA103: Office & IT equipment",
        "Schedule C: Line 22 Supplies",
        ["apple store", "usb-c", "dock", "mouse", "keyboard", "monitor", "laptop", "hardware"],
    ),
    (
        "Legal & Subcontractor Fees",
        "SA103: Legal & professional costs",
        "Schedule C: Line 17 Legal & professional",
        ["legal", "avv.", "contract review", "contractor", "upwork", "solicitor", "accountant"],
    ),
    (
        "Telecoms & Office Utilities",
        "SA103: Phone, internet & office",
        "Schedule C: Line 25 Utilities",
        ["vodafone", "fiber", "internet", "broadband", "telecom", "mobile plan"],
    ),
]


def clean_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").strip())


def parse_date(raw_date: str, source: str) -> str:
    value = clean_whitespace(raw_date)
    is_eu = source.strip().lower() in EU_UK_SOURCES

    # Try unambiguous formats first
    unambiguous = ["%Y-%m-%d", "%Y/%m/%d", "%d-%b-%Y", "%d-%B-%Y", "%b %d, %Y"]
    for fmt in unambiguous:
        try:
            return datetime.strptime(value, fmt).strftime("%Y-%m-%d")
        except ValueError:
            pass

    # Slash dates: source-aware DD/MM/YYYY vs MM/DD/YYYY
    slash_order = ["%d/%m/%Y", "%m/%d/%Y"] if is_eu else ["%m/%d/%Y", "%d/%m/%Y"]
    for fmt in slash_order:
        try:
            return datetime.strptime(value, fmt).strftime("%Y-%m-%d")
        except ValueError:
            pass

    raise ValueError(f"Unrecognized date format: {raw_date!r} (source={source!r})")


def parse_amount_and_currency(raw_amount: str, raw_currency: str) -> tuple[Decimal, str]:
    text = clean_whitespace(raw_amount)
    curr = clean_whitespace(raw_currency).upper()

    if not curr:
        if "€" in text or "EUR" in text.upper():
            curr = "EUR"
        elif "£" in text or "GBP" in text.upper():
            curr = "GBP"
        else:
            curr = "USD"

    negative = False
    if text.startswith("(") and text.endswith(")"):
        negative = True
        text = text[1:-1]
    if "-" in text:
        negative = True

    # Strip currency symbols, letters, signs, spaces
    numeric = re.sub(r"[^0-9.,]", "", text)
    if not numeric:
        raise ValueError(f"Unable to parse amount from {raw_amount!r}")

    # Distinguish European comma decimal ("24,50" or "1.250,50") from US comma thousands ("1,450.00")
    if "," in numeric and "." in numeric:
        if numeric.rfind(",") > numeric.rfind("."):
            numeric = numeric.replace(".", "").replace(",", ".")
        else:
            numeric = numeric.replace(",", "")
    elif "," in numeric:
        parts = numeric.split(",")
        if len(parts[-1]) == 2:
            numeric = numeric.replace(",", ".")
        else:
            numeric = numeric.replace(",", "")

    amount = Decimal(numeric).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    if negative and amount > 0:
        amount = -amount

    if curr not in FX_TO_USD:
        raise ValueError(f"Unsupported currency code: {curr!r}")
    return amount, curr


def categorize_transaction(description: str, notes: str, amount: Decimal) -> tuple[str, str, str, bool]:
    haystack = f"{description} {notes}".lower()

    # Check explicit keyword rules first (fees, refunds, expense buckets)
    for category, sa103, sched_c, keywords in CATEGORY_RULES:
        if any(kw in haystack for kw in keywords):
            return category, sa103, sched_c, False

    # Positive inflows that aren't refunds map to Gross Receipts / Turnover
    if amount > 0:
        return (
            "Gross Receipts / Turnover",
            "SA103: Turnover / Business income",
            "Schedule C: Line 1 Gross receipts",
            False,
        )

    # Otherwise flag for human verification
    return (
        "Uncategorized — Review Required",
        "SA103: Pending manual review",
        "Schedule C: Pending manual review",
        True,
    )


def col_letter(idx: int) -> str:
    """1-based column index to Excel column letters (1 -> A, 27 -> AA)."""
    letters = []
    while idx > 0:
        idx, rem = divmod(idx - 1, 26)
        letters.append(chr(65 + rem))
    return "".join(reversed(letters))


def make_inline_cell(ref: str, value: str, style_id: int = 0) -> str:
    style_attr = f' s="{style_id}"' if style_id else ""
    return f'<c r="{ref}" t="inlineStr"{style_attr}><is><t>{xml_escape(str(value))}</t></is></c>'


def make_num_cell(ref: str, value: float | int | Decimal, style_id: int = 0) -> str:
    style_attr = f' s="{style_id}"' if style_id else ""
    return f'<c r="{ref}"{style_attr}><v>{value}</v></c>'


def make_formula_cell(ref: str, formula: str, cached_value: float | int | Decimal, style_id: int = 0) -> str:
    style_attr = f' s="{style_id}"' if style_id else ""
    return f'<c r="{ref}"{style_attr}><f>{xml_escape(formula)}</f><v>{cached_value}</v></c>'


def build_sheet_xml(rows_xml: list[str], col_widths: list[float]) -> str:
    cols_xml = "".join(
        f'<col min="{i}" max="{i}" width="{w}" customWidth="1"/>'
        for i, w in enumerate(col_widths, start=1)
    )
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        f"<cols>{cols_xml}</cols>"
        f"<sheetData>{''.join(rows_xml)}</sheetData>"
        "</worksheet>"
    )


def write_xlsx_workbook(
    output_path: Path,
    cleaned_rows: list[dict],
    summary_categories: list[dict],
    flagged_rows: list[dict],
    duplicate_rows: list[dict],
    net_total_usd: Decimal,
) -> None:
    """Builds a valid 3-sheet OOXML .xlsx workbook using Python stdlib zipfile."""

    # --- Sheet 1: Cleaned_Ledger ---
    s1_headers = [
        "Date_ISO",
        "Source",
        "Reference_ID",
        "Description",
        "Original_Amount",
        "Currency",
        "FX_Rate_USD",
        "Amount_USD",
        "Category",
        "UK_SA103_Bucket",
        "US_SchedC_Line",
        "Needs_Review",
        "Notes",
    ]
    s1_rows = []
    header_cells = [make_inline_cell(f"{col_letter(c)}1", h, style_id=1) for c, h in enumerate(s1_headers, 1)]
    s1_rows.append(f'<row r="1">{"".join(header_cells)}</row>')

    for idx, row in enumerate(cleaned_rows, start=2):
        cells = [
            make_inline_cell(f"A{idx}", row["Date_ISO"]),
            make_inline_cell(f"B{idx}", row["Source"]),
            make_inline_cell(f"C{idx}", row["Reference_ID"]),
            make_inline_cell(f"D{idx}", row["Description"]),
            make_num_cell(f"E{idx}", row["Original_Amount"], style_id=2),
            make_inline_cell(f"F{idx}", row["Currency"]),
            make_num_cell(f"G{idx}", row["FX_Rate_USD"], style_id=2),
            make_num_cell(f"H{idx}", row["Amount_USD"], style_id=2),
            make_inline_cell(f"I{idx}", row["Category"]),
            make_inline_cell(f"J{idx}", row["UK_SA103_Bucket"]),
            make_inline_cell(f"K{idx}", row["US_SchedC_Line"]),
            make_inline_cell(f"L{idx}", row["Needs_Review"]),
            make_inline_cell(f"M{idx}", row["Notes"]),
        ]
        s1_rows.append(f'<row r="{idx}">{"".join(cells)}</row>')

    total_row_num = len(cleaned_rows) + 2
    s1_rows.append(
        f'<row r="{total_row_num}">'
        + make_inline_cell(f"G{total_row_num}", "NET TOTAL (USD)", style_id=3)
        + make_formula_cell(
            f"H{total_row_num}",
            f"SUM(H2:H{total_row_num - 1})",
            f"{net_total_usd:.2f}",
            style_id=4,
        )
        + "</row>"
    )
    sheet1_xml = build_sheet_xml(s1_rows, [13, 12, 16, 38, 15, 10, 12, 14, 28, 34, 32, 13, 24])

    # --- Sheet 2: SA103_SchedC_Summary ---
    s2_headers = [
        "Category",
        "UK_SA103_Bucket",
        "US_SchedC_Line",
        "Tx_Count",
        "Total_USD (Formula)",
    ]
    s2_rows = [
        '<row r="1">'
        + "".join(make_inline_cell(f"{col_letter(c)}1", h, style_id=1) for c, h in enumerate(s2_headers, 1))
        + "</row>"
    ]
    last_ledger_row = len(cleaned_rows) + 1
    for idx, cat in enumerate(summary_categories, start=2):
        safe_cat = cat["category"].replace('"', '""')
        cells = [
            make_inline_cell(f"A{idx}", cat["category"]),
            make_inline_cell(f"B{idx}", cat["uk_sa103"]),
            make_inline_cell(f"C{idx}", cat["us_sched_c"]),
            make_formula_cell(
                f"D{idx}",
                f'COUNTIF(Cleaned_Ledger!$I$2:$I${last_ledger_row},"{safe_cat}")',
                cat["count"],
                style_id=0,
            ),
            make_formula_cell(
                f"E{idx}",
                f'SUMIF(Cleaned_Ledger!$I$2:$I${last_ledger_row},"{safe_cat}",Cleaned_Ledger!$H$2:$H${last_ledger_row})',
                f'{cat["total_usd"]:.2f}',
                style_id=2,
            ),
        ]
        s2_rows.append(f'<row r="{idx}">{"".join(cells)}</row>')

    s2_total_row = len(summary_categories) + 2
    s2_rows.append(
        f'<row r="{s2_total_row}">'
        + make_inline_cell(f"A{s2_total_row}", "RECONCILED NET TOTAL (USD)", style_id=3)
        + make_formula_cell(f"D{s2_total_row}", f"SUM(D2:D{s2_total_row - 1})", len(cleaned_rows), style_id=3)
        + make_formula_cell(f"E{s2_total_row}", f"SUM(E2:E{s2_total_row - 1})", f"{net_total_usd:.2f}", style_id=4)
        + "</row>"
    )
    recon_row = s2_total_row + 1
    s2_rows.append(
        f'<row r="{recon_row}">'
        + make_inline_cell(f"A{recon_row}", "RECONCILIATION CHECK (SUMMARY - LEDGER)", style_id=3)
        + make_formula_cell(
            f"E{recon_row}",
            f"ROUND(E{s2_total_row}-Cleaned_Ledger!H{total_row_num},2)",
            "0.00",
            style_id=4,
        )
        + "</row>"
    )
    disc_row = recon_row + 2
    s2_rows.append(
        f'<row r="{disc_row}">'
        + make_inline_cell(
            f"A{disc_row}",
            "Disclaimer: Technical data parsing, CSV conversion, and spreadsheet organization only — not certified tax, legal, or accounting advice.",
        )
        + "</row>"
    )
    sheet2_xml = build_sheet_xml(s2_rows, [32, 36, 34, 12, 20])

    # --- Sheet 3: Flagged_and_Duplicates ---
    s3_headers = ["Flag_Type", "Date_ISO", "Source", "Reference_ID", "Description", "Amount_USD", "Reason"]
    s3_rows = [
        '<row r="1">'
        + "".join(make_inline_cell(f"{col_letter(c)}1", h, style_id=1) for c, h in enumerate(s3_headers, 1))
        + "</row>"
    ]
    rnum = 2
    for row in flagged_rows:
        s3_rows.append(
            f'<row r="{rnum}">'
            + make_inline_cell(f"A{rnum}", "NEEDS_REVIEW")
            + make_inline_cell(f"B{rnum}", row["Date_ISO"])
            + make_inline_cell(f"C{rnum}", row["Source"])
            + make_inline_cell(f"D{rnum}", row["Reference_ID"])
            + make_inline_cell(f"E{rnum}", row["Description"])
            + make_num_cell(f"F{rnum}", row["Amount_USD"], style_id=2)
            + make_inline_cell(f"G{rnum}", "Unrecognized merchant — confirm business category")
            + "</row>"
        )
        rnum += 1
    for dup in duplicate_rows:
        s3_rows.append(
            f'<row r="{rnum}">'
            + make_inline_cell(f"A{rnum}", "DUPLICATE_REMOVED")
            + make_inline_cell(f"B{rnum}", dup["Date_ISO"])
            + make_inline_cell(f"C{rnum}", dup["Source"])
            + make_inline_cell(f"D{rnum}", dup["Reference_ID"])
            + make_inline_cell(f"E{rnum}", dup["Description"])
            + make_num_cell(f"F{rnum}", dup["Amount_USD"], style_id=2)
            + make_inline_cell(f"G{rnum}", dup["Duplicate_Reason"])
            + "</row>"
        )
        rnum += 1
    sheet3_xml = build_sheet_xml(s3_rows, [20, 13, 12, 16, 38, 14, 42])

    content_types = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        '<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        '<Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        "</Types>"
    )

    root_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
        "</Relationships>"
    )

    workbook_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        "<sheets>"
        '<sheet name="Cleaned_Ledger" sheetId="1" r:id="rId1"/>'
        '<sheet name="SA103_SchedC_Summary" sheetId="2" r:id="rId2"/>'
        '<sheet name="Flagged_and_Duplicates" sheetId="3" r:id="rId3"/>'
        "</sheets>"
        "</workbook>"
    )

    workbook_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>'
        '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>'
        '<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
        "</Relationships>"
    )

    # Minimal clean styles: 0=default, 1=bold header fill, 2=currency 0.00, 3=bold total label, 4=bold currency total
    styles_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        '<fonts count="3">'
        '<font><sz val="10"/><name val="Calibri"/></font>'
        '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
        '<font><b/><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>'
        "</fonts>"
        '<fills count="4">'
        '<fill><patternFill patternType="none"/></fill>'
        '<fill><patternFill patternType="gray125"/></fill>'
        '<fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/></patternFill></fill>'
        '<fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>'
        "</fills>"
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        '<cellXfs count="5">'
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
        '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>'
        '<xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
        '<xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1"/>'
        '<xf numFmtId="4" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyNumberFormat="1"/>'
        "</cellXfs>"
        "</styleSheet>"
    )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types)
        zf.writestr("_rels/.rels", root_rels)
        zf.writestr("xl/workbook.xml", workbook_xml)
        zf.writestr("xl/_rels/workbook.xml.rels", workbook_rels)
        zf.writestr("xl/styles.xml", styles_xml)
        zf.writestr("xl/worksheets/sheet1.xml", sheet1_xml)
        zf.writestr("xl/worksheets/sheet2.xml", sheet2_xml)
        zf.writestr("xl/worksheets/sheet3.xml", sheet3_xml)


def process_transactions(input_csv: Path, output_dir: Path) -> dict:
    output_dir.mkdir(parents=True, exist_ok=True)

    seen_keys: set[tuple[str, str, str, str]] = set()
    cleaned_rows: list[dict] = []
    duplicate_rows: list[dict] = []
    flagged_rows: list[dict] = []

    raw_row_count = 0
    with input_csv.open("r", encoding="utf-8-sig", newline="") as fh:
        reader = csv.DictReader(fh)
        for row in reader:
            raw_row_count += 1
            source = clean_whitespace(row.get("Source", ""))
            ref_id = clean_whitespace(row.get("Reference_ID", ""))
            desc = clean_whitespace(row.get("Description", ""))
            notes = clean_whitespace(row.get("Notes", ""))
            iso_date = parse_date(row.get("Date", ""), source)
            orig_amount, currency = parse_amount_and_currency(row.get("Amount", ""), row.get("Currency", ""))
            fx_rate = FX_TO_USD[currency]
            amount_usd = (orig_amount * fx_rate).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

            dedup_key = (source.lower(), ref_id.lower(), iso_date, f"{orig_amount:.2f}")
            if dedup_key in seen_keys:
                duplicate_rows.append(
                    {
                        "Date_ISO": iso_date,
                        "Source": source,
                        "Reference_ID": ref_id,
                        "Description": desc,
                        "Original_Amount": f"{orig_amount:.2f}",
                        "Currency": currency,
                        "Amount_USD": f"{amount_usd:.2f}",
                        "Duplicate_Reason": f"Duplicate (Source+Reference_ID+Date+Amount) match: {ref_id}",
                    }
                )
                continue
            seen_keys.add(dedup_key)

            category, sa103, sched_c, needs_review = categorize_transaction(desc, notes, amount_usd)
            cleaned_entry = {
                "Date_ISO": iso_date,
                "Source": source,
                "Reference_ID": ref_id,
                "Description": desc,
                "Original_Amount": f"{orig_amount:.2f}",
                "Currency": currency,
                "FX_Rate_USD": f"{fx_rate:.2f}",
                "Amount_USD": f"{amount_usd:.2f}",
                "Category": category,
                "UK_SA103_Bucket": sa103,
                "US_SchedC_Line": sched_c,
                "Needs_Review": "YES" if needs_review else "NO",
                "Notes": notes,
            }
            cleaned_rows.append(cleaned_entry)
            if needs_review:
                flagged_rows.append(cleaned_entry)

    # Sort chronologically by ISO date, then Reference_ID
    cleaned_rows.sort(key=lambda r: (r["Date_ISO"], r["Reference_ID"]))

    # Write cleaned CSV
    cleaned_csv_path = output_dir / "cleaned_2026_ledger.csv"
    fieldnames = [
        "Date_ISO",
        "Source",
        "Reference_ID",
        "Description",
        "Original_Amount",
        "Currency",
        "FX_Rate_USD",
        "Amount_USD",
        "Category",
        "UK_SA103_Bucket",
        "US_SchedC_Line",
        "Needs_Review",
        "Notes",
    ]
    with cleaned_csv_path.open("w", encoding="utf-8", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(cleaned_rows)

    # Aggregate category summary
    cat_totals: dict[str, dict] = defaultdict(lambda: {"count": 0, "total_usd": Decimal("0.00"), "uk_sa103": "", "us_sched_c": ""})
    gross_inflows = Decimal("0.00")
    total_outflows = Decimal("0.00")
    net_total = Decimal("0.00")

    for row in cleaned_rows:
        amt = Decimal(row["Amount_USD"])
        net_total += amt
        if amt >= 0:
            gross_inflows += amt
        else:
            total_outflows += amt
        bucket = cat_totals[row["Category"]]
        bucket["count"] += 1
        bucket["total_usd"] += amt
        bucket["uk_sa103"] = row["UK_SA103_Bucket"]
        bucket["us_sched_c"] = row["US_SchedC_Line"]

    summary_categories = [
        {
            "category": cat,
            "uk_sa103": info["uk_sa103"],
            "us_sched_c": info["us_sched_c"],
            "count": info["count"],
            "total_usd": float(info["total_usd"]),
        }
        for cat, info in sorted(cat_totals.items(), key=lambda kv: kv[1]["total_usd"], reverse=True)
    ]

    summary_sum = sum((Decimal(str(c["total_usd"])) for c in summary_categories), Decimal("0.00"))
    reconciliation_delta = (summary_sum - net_total).quantize(Decimal("0.01"))

    summary_payload = {
        "disclaimer": (
            "Technical data parsing, PDF/CSV conversion, and spreadsheet organization only — "
            "not certified tax, legal, or accounting advice."
        ),
        "input_file": input_csv.name,
        "raw_rows_read": raw_row_count,
        "clean_rows_written": len(cleaned_rows),
        "duplicates_removed_count": len(duplicate_rows),
        "uncategorized_flagged_count": len(flagged_rows),
        "reference_fx_rates_to_usd": {k: float(v) for k, v in FX_TO_USD.items()},
        "totals_usd": {
            "gross_positive_inflows": float(gross_inflows),
            "total_negative_outflows": float(total_outflows),
            "net_reconciled_total": float(net_total),
            "reconciliation_delta": float(reconciliation_delta),
            "reconciled_ok": reconciliation_delta == Decimal("0.00"),
        },
        "categories": summary_categories,
        "uncategorized_flags": [
            {
                "date": r["Date_ISO"],
                "source": r["Source"],
                "reference_id": r["Reference_ID"],
                "description": r["Description"],
                "amount_usd": float(r["Amount_USD"]),
            }
            for r in flagged_rows
        ],
        "duplicates_removed": duplicate_rows,
    }

    summary_json_path = output_dir / "year_end_summary.json"
    summary_json_path.write_text(json.dumps(summary_payload, indent=2), encoding="utf-8")

    # Write real OOXML .xlsx workbook
    workbook_path = output_dir / "year_end_workbook.xlsx"
    write_xlsx_workbook(
        output_path=workbook_path,
        cleaned_rows=cleaned_rows,
        summary_categories=summary_categories,
        flagged_rows=flagged_rows,
        duplicate_rows=duplicate_rows,
        net_total_usd=net_total,
    )

    return summary_payload


def main() -> int:
    parser = argparse.ArgumentParser(description="Clean messy multi-source 2026 transaction CSV into CSV, JSON & XLSX.")
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT, help="Path to messy input CSV")
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR, help="Output directory")
    args = parser.parse_args()

    result = process_transactions(args.input, args.output_dir)
    print(
        f"[OK] Processed {result['raw_rows_read']} raw rows -> "
        f"{result['clean_rows_written']} clean rows, "
        f"{result['duplicates_removed_count']} duplicates removed, "
        f"{result['uncategorized_flagged_count']} flagged for review."
    )
    print(
        f"[OK] Totals (USD): Inflows={result['totals_usd']['gross_positive_inflows']:.2f}, "
        f"Outflows={result['totals_usd']['total_negative_outflows']:.2f}, "
        f"Net={result['totals_usd']['net_reconciled_total']:.2f} "
        f"(reconciled_ok={result['totals_usd']['reconciled_ok']})"
    )
    print(f"[OK] Outputs written to: {args.output_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
