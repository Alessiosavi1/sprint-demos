#!/usr/bin/env python3
"""
build_client_kit.py — Fast Client Delivery Generator for BET-02 (ATS Resume HTML + Editable DOCX + Live Portfolio + ZIP).

Reads a client JSON profile and generates in <1 second:
  1. ats_resume.html             (1-page @media print ATS-friendly single-column resume)
  2. ats_resume.docx             (valid, editable OOXML Microsoft Word single-column ATS resume via stdlib zipfile)
  3. index.html                  (standalone responsive live portfolio matching 'tech' or 'ops' track)
  4. DEPLOY_GUIDE.md             (3-step zero-code GitHub Pages / Netlify Drop upload instructions)
  5. client_delivery_bundle.zip  (self-contained ZIP containing all 4 deliverables — zero credentials needed)

Truthfulness Policy:
  - Strictly renders client-supplied experience and metrics only.
  - Missing project impact figures default to "[INSERT METRIC]" — zero fabricated numbers.
  - Zero external dependencies (Python 3 stdlib only).
"""

from __future__ import annotations

import argparse
import html
import json
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_INPUT = BASE_DIR / "client_sample.json"
DEFAULT_OUTPUT = BASE_DIR / "out_sample"

LABELS = {
    "en": {
        "print_btn": "Print / Save as ATS PDF",
        "summary": "Professional Summary",
        "skills": "Core Skills & Tools",
        "experience": "Experience",
        "projects": "Selected Projects & Case Highlights",
        "education": "Education & Languages",
        "languages": "Languages",
        "nav_projects": "Projects",
        "nav_experience": "Experience",
        "nav_skills": "Skills",
        "nav_contact": "Contact",
        "cta_contact": "Get in Touch",
        "cta_resume": "Open Printable ATS Resume",
        "contact_title": "Let's Connect",
        "contact_sub": "Available for interviews and role discussions.",
        "impact_prefix": "Impact: ",
    },
    "it": {
        "print_btn": "Stampa / Salva PDF ATS",
        "summary": "Profilo Professionale",
        "skills": "Competenze e Strumenti",
        "experience": "Esperienza Lavorativa",
        "projects": "Progetti e Casi Pratici",
        "education": "Formazione e Lingue",
        "languages": "Lingue",
        "nav_projects": "Progetti",
        "nav_experience": "Esperienza",
        "nav_skills": "Competenze",
        "nav_contact": "Contatti",
        "cta_contact": "Contattami",
        "cta_resume": "Apri CV ATS Stampabile",
        "contact_title": "Parliamo del Prossimo Ruolo",
        "contact_sub": "Disponibile per colloqui conoscitivi e tecnici.",
        "impact_prefix": "Risultato: ",
    },
}


def esc(val: object) -> str:
    return html.escape(str(val or ""), quote=True)


def xesc(val: object) -> str:
    return xml_escape(str(val or ""))


def safe_metric(val: str) -> str:
    cleaned = (val or "").strip()
    if not cleaned or cleaned.upper() in {"TBD", "N/A", "NONE"}:
        return "[INSERT METRIC]"
    return cleaned


def _w_run(text: str, bold: bool = False, italic: bool = False, size_half_pt: int | None = None, color: str | None = None) -> str:
    rpr = []
    if bold:
        rpr.append("<w:b/>")
    if italic:
        rpr.append("<w:i/>")
    if color:
        rpr.append(f'<w:color w:val="{color}"/>')
    if size_half_pt is not None:
        rpr.append(f'<w:sz w:val="{size_half_pt}"/><w:szCs w:val="{size_half_pt}"/>')
    rpr_xml = f"<w:rPr>{''.join(rpr)}</w:rPr>" if rpr else ""
    return f'<w:r>{rpr_xml}<w:t xml:space="preserve">{xesc(text)}</w:t></w:r>'


def _w_para(
    runs_xml: str,
    style: str = "Normal",
    space_before: int = 0,
    space_after: int = 60,
    bottom_border: str | None = None,
    left_indent: int = 0,
    hanging: int = 0,
) -> str:
    ppr = [f'<w:pStyle w:val="{style}"/>']
    ppr.append(f'<w:spacing w:before="{space_before}" w:after="{space_after}" w:line="250" w:lineRule="auto"/>')
    if left_indent or hanging:
        ind_attrs = []
        if left_indent:
            ind_attrs.append(f'w:left="{left_indent}"')
        if hanging:
            ind_attrs.append(f'w:hanging="{hanging}"')
        ppr.append(f"<w:ind {' '.join(ind_attrs)}/>")
    if bottom_border:
        ppr.append(
            f'<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="3" w:color="{bottom_border}"/></w:pBdr>'
        )
    return f"<w:p><w:pPr>{''.join(ppr)}</w:pPr>{runs_xml}</w:p>"


def write_ats_docx(output_path: Path, profile: dict) -> None:
    """Builds a clean, valid single-column OOXML Microsoft Word .docx ATS resume via stdlib zipfile."""
    lang = profile.get("lang", "en")
    t = LABELS.get(lang, LABELS["en"])

    contact_parts = [
        p
        for p in [
            profile.get("location", ""),
            profile.get("email", ""),
            profile.get("linkedin", "").replace("https://", "").replace("http://", ""),
            profile.get("github", "").replace("https://", "").replace("http://", ""),
        ]
        if p
    ]

    paragraphs: list[str] = []

    # Header block
    paragraphs.append(
        _w_para(
            _w_run(str(profile.get("full_name", "")).upper(), bold=True, size_half_pt=34, color="0F172A"),
            style="ResumeName",
            space_before=0,
            space_after=40,
        )
    )
    paragraphs.append(
        _w_para(
            _w_run(profile.get("headline", ""), bold=True, size_half_pt=21, color="1E3A8A"),
            style="ResumeHeadline",
            space_before=0,
            space_after=40,
        )
    )
    paragraphs.append(
        _w_para(
            _w_run(" | ".join(contact_parts), size_half_pt=18, color="334155"),
            style="Normal",
            space_before=0,
            space_after=140,
            bottom_border="0F172A",
        )
    )

    def add_section_heading(title: str) -> None:
        paragraphs.append(
            _w_para(
                _w_run(title.upper(), bold=True, size_half_pt=20, color="0F172A"),
                style="SectionHeading",
                space_before=120,
                space_after=70,
                bottom_border="CBD5E1",
            )
        )

    # Professional Summary
    add_section_heading(t["summary"])
    paragraphs.append(
        _w_para(
            _w_run(profile.get("summary", ""), size_half_pt=20, color="0F172A"),
            space_after=90,
        )
    )

    # Skills
    add_section_heading(t["skills"])
    for group, items in profile.get("skills", {}).items():
        runs = _w_run(f"{group}: ", bold=True, size_half_pt=19, color="0F172A") + _w_run(
            ", ".join(items), size_half_pt=19, color="1E293B"
        )
        paragraphs.append(_w_para(runs, space_after=45))

    # Experience
    add_section_heading(t["experience"])
    for role in profile.get("experience", []):
        title_line = f"{role.get('title', '')} — {role.get('company', '')}"
        dates = str(role.get("dates", ""))
        runs_head = _w_run(title_line, bold=True, size_half_pt=20, color="0F172A")
        if dates:
            runs_head += _w_run(f"   ({dates})", bold=False, size_half_pt=19, color="475569")
        paragraphs.append(_w_para(runs_head, space_before=60, space_after=25))

        meta_parts = [p for p in [role.get("location", ""), role.get("stack", "")] if p]
        if meta_parts:
            paragraphs.append(
                _w_para(
                    _w_run(" | ".join(meta_parts), italic=True, size_half_pt=18, color="475569"),
                    space_after=40,
                )
            )
        for bullet in role.get("bullets", []):
            paragraphs.append(
                _w_para(
                    _w_run(f"\u2022  {bullet}", size_half_pt=19, color="0F172A"),
                    space_after=40,
                    left_indent=320,
                    hanging=180,
                )
            )

    # Projects
    if profile.get("projects"):
        add_section_heading(t["projects"])
        for proj in profile.get("projects", []):
            metric = safe_metric(proj.get("metric", ""))
            runs = (
                _w_run("\u2022  ", size_half_pt=19, color="0F172A")
                + _w_run(f"{proj.get('name', '')}: ", bold=True, size_half_pt=19, color="0F172A")
                + _w_run(
                    f"{proj.get('description', '')} ({t['impact_prefix']}{metric})",
                    size_half_pt=19,
                    color="0F172A",
                )
            )
            paragraphs.append(_w_para(runs, space_after=45, left_indent=320, hanging=180))

    # Education & Languages
    add_section_heading(t["education"])
    for edu in profile.get("education", []):
        runs = _w_run(edu.get("degree", ""), bold=True, size_half_pt=19, color="0F172A")
        if edu.get("dates"):
            runs += _w_run(f"   ({edu.get('dates')})", size_half_pt=19, color="475569")
        paragraphs.append(_w_para(runs, space_after=40))

    if profile.get("languages"):
        runs = _w_run(f"{t['languages']}: ", bold=True, size_half_pt=19, color="0F172A") + _w_run(
            profile.get("languages", ""), size_half_pt=19, color="1E293B"
        )
        paragraphs.append(_w_para(runs, space_after=40))

    document_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        "<w:body>"
        + "".join(paragraphs)
        + '<w:sectPr>'
        '<w:pgSz w:w="12240" w:h="15840"/>'
        '<w:pgMar w:top="680" w:right="720" w:bottom="680" w:left="720" w:header="450" w:footer="450" w:gutter="0"/>'
        "</w:sectPr>"
        "</w:body>"
        "</w:document>"
    )

    styles_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        "<w:docDefaults>"
        "<w:rPrDefault><w:rPr>"
        '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>'
        '<w:sz w:val="20"/><w:szCs w:val="20"/>'
        '<w:color w:val="0F172A"/>'
        "</w:rPr></w:rPrDefault>"
        "</w:docDefaults>"
        '<w:style w:type="paragraph" w:default="1" w:styleId="Normal">'
        '<w:name w:val="Normal"/>'
        "</w:style>"
        '<w:style w:type="paragraph" w:styleId="ResumeName">'
        '<w:name w:val="Resume Name"/><w:basedOn w:val="Normal"/>'
        "</w:style>"
        '<w:style w:type="paragraph" w:styleId="ResumeHeadline">'
        '<w:name w:val="Resume Headline"/><w:basedOn w:val="Normal"/>'
        "</w:style>"
        '<w:style w:type="paragraph" w:styleId="SectionHeading">'
        '<w:name w:val="Section Heading"/><w:basedOn w:val="Normal"/>'
        '<w:pPr><w:keepNext/></w:pPr>'
        "</w:style>"
        "</w:styles>"
    )

    content_types = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
        '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
        "</Types>"
    )

    root_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
        "</Relationships>"
    )

    doc_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
        "</Relationships>"
    )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types)
        zf.writestr("_rels/.rels", root_rels)
        zf.writestr("word/_rels/document.xml.rels", doc_rels)
        zf.writestr("word/styles.xml", styles_xml)
        zf.writestr("word/document.xml", document_xml)


def render_ats_resume(profile: dict) -> str:
    lang = profile.get("lang", "en")
    t = LABELS.get(lang, LABELS["en"])

    contact_parts = [p for p in [
        profile.get("location", ""),
        profile.get("email", ""),
        profile.get("linkedin", "").replace("https://", "").replace("http://", ""),
        profile.get("github", "").replace("https://", "").replace("http://", ""),
    ] if p]

    skills_html = "\n".join(
        f"      <p><strong>{esc(group)}:</strong> {esc(', '.join(items))}</p>"
        for group, items in profile.get("skills", {}).items()
    )

    exp_blocks = []
    for role in profile.get("experience", []):
        bullets = "\n".join(f"          <li>{esc(b)}</li>" for b in role.get("bullets", []))
        exp_blocks.append(
            f"""      <div class="role">
        <div class="role-head">
          <span>{esc(role.get('title'))} — {esc(role.get('company'))}</span>
          <span>{esc(role.get('dates'))}</span>
        </div>
        <div class="role-sub">
          <span>{esc(role.get('location'))}</span>
          <span>{esc(role.get('stack'))}</span>
        </div>
        <ul>
{bullets}
        </ul>
      </div>"""
        )

    proj_items = []
    for p in profile.get("projects", []):
        metric = safe_metric(p.get("metric", ""))
        proj_items.append(
            f"        <li><strong>{esc(p.get('name'))}:</strong> {esc(p.get('description'))} ({esc(t['impact_prefix'])}{esc(metric)})</li>"
        )

    edu_items = "\n".join(
        f'      <div class="role-head"><span>{esc(e.get("degree"))}</span><span>{esc(e.get("dates"))}</span></div>'
        for e in profile.get("education", [])
    )

    return f"""<!DOCTYPE html>
<html lang="{esc(lang)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{esc(profile.get('full_name'))} — ATS Resume</title>
  <style>
    @page {{ size: letter; margin: 0.45in 0.5in; }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0; background: #e2e8f0; color: #0f172a;
      font-family: "Calibri", "Segoe UI", Arial, Helvetica, sans-serif;
      font-size: 10.2pt; line-height: 1.35;
    }}
    .toolbar {{
      max-width: 8.5in; margin: 14px auto 0; padding: 10px 16px;
      background: #0f172a; color: #f8fafc; border-radius: 8px 8px 0 0;
      display: flex; justify-content: space-between; align-items: center; gap: 10px;
      font-family: system-ui, sans-serif; font-size: 13px;
    }}
    .btn-print {{
      background: #2563eb; color: #ffffff; border: none; border-radius: 6px;
      padding: 6px 12px; font-weight: 600; cursor: pointer;
    }}
    .page {{
      width: 8.5in; min-height: 11in; margin: 0 auto 24px; padding: 0.48in 0.55in;
      background: #ffffff; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
    }}
    header.rh {{ border-bottom: 1.5pt solid #0f172a; padding-bottom: 7pt; margin-bottom: 10pt; }}
    h1 {{ margin: 0; font-size: 19pt; letter-spacing: 0.01em; }}
    .hl {{ margin: 2pt 0 5pt; font-size: 10.5pt; font-weight: 700; color: #1e3a8a; }}
    .cl {{ font-size: 9.2pt; color: #334155; }}
    section {{ margin-bottom: 9.5pt; }}
    h2 {{
      margin: 0 0 4.5pt; font-size: 10.3pt; text-transform: uppercase;
      letter-spacing: 0.06em; border-bottom: 0.75pt solid #cbd5e1; padding-bottom: 2pt;
    }}
    p {{ margin: 0 0 3.5pt; }}
    .role {{ margin-bottom: 7.5pt; }}
    .role-head {{ display: flex; justify-content: space-between; gap: 8pt; font-weight: 700; }}
    .role-sub {{ display: flex; justify-content: space-between; font-size: 9.3pt; color: #475569; margin-bottom: 2.5pt; }}
    ul {{ margin: 2pt 0 0; padding-left: 15pt; }}
    li {{ margin-bottom: 2.5pt; }}
    @media print {{
      body {{ background: #ffffff; }}
      .toolbar {{ display: none !important; }}
      .page {{ width: auto; min-height: auto; margin: 0; padding: 0; box-shadow: none; }}
    }}
  </style>
</head>
<body>
  <div class="toolbar">
    <span>{esc(profile.get('full_name'))} · ATS-Friendly Single-Column Resume</span>
    <button class="btn-print" type="button" onclick="window.print()">{esc(t['print_btn'])}</button>
  </div>
  <main class="page">
    <header class="rh">
      <h1>{esc(profile.get('full_name'))}</h1>
      <div class="hl">{esc(profile.get('headline'))}</div>
      <div class="cl">{esc(' · '.join(contact_parts))}</div>
    </header>
    <section>
      <h2>{esc(t['summary'])}</h2>
      <p>{esc(profile.get('summary'))}</p>
    </section>
    <section>
      <h2>{esc(t['skills'])}</h2>
{skills_html}
    </section>
    <section>
      <h2>{esc(t['experience'])}</h2>
{chr(10).join(exp_blocks)}
    </section>
    <section>
      <h2>{esc(t['projects'])}</h2>
      <ul>
{chr(10).join(proj_items)}
      </ul>
    </section>
    <section>
      <h2>{esc(t['education'])}</h2>
{edu_items}
      <p style="margin-top:3pt;"><strong>{esc(t['languages'])}:</strong> {esc(profile.get('languages', ''))}</p>
    </section>
  </main>
</body>
</html>
"""


def render_portfolio(profile: dict) -> str:
    lang = profile.get("lang", "en")
    track = profile.get("track", "tech").lower()
    t = LABELS.get(lang, LABELS["en"])

    is_ops = track == "ops"
    theme_css = (
        """
      --bg: #faf9f6; --surface: #ffffff; --border: #e2e8f0;
      --text: #0f172a; --soft: #334155; --muted: #64748b;
      --accent: #1d4ed8; --accent-soft: #eff6ff; --metric: #0f766e;
      --btn-bg: #0f172a; --btn-fg: #ffffff;
        """
        if is_ops
        else """
      --bg: #080d18; --surface: #0f172a; --border: #1e293b;
      --text: #f1f5f9; --soft: #cbd5e1; --muted: #94a3b8;
      --accent: #38bdf8; --accent-soft: rgba(56, 189, 248, 0.14); --metric: #34d399;
      --btn-bg: #38bdf8; --btn-fg: #04131e;
        """
    )

    project_cards = []
    for p in profile.get("projects", []):
        metric = safe_metric(p.get("metric", ""))
        project_cards.append(
            f"""        <article class="card">
          <span class="badge">{esc(p.get('category', 'Project'))}</span>
          <h3>{esc(p.get('name'))}</h3>
          <p>{esc(p.get('description'))}</p>
          <div class="metric">{esc(t['impact_prefix'])}{esc(metric)}</div>
        </article>"""
        )

    exp_cards = []
    for r in profile.get("experience", []):
        bullets = "".join(f"<li>{esc(b)}</li>" for b in r.get("bullets", []))
        exp_cards.append(
            f"""        <div class="card">
          <div class="role-top"><span>{esc(r.get('title'))} — {esc(r.get('company'))}</span><span>{esc(r.get('dates'))}</span></div>
          <div class="role-meta">{esc(r.get('location'))} · {esc(r.get('stack'))}</div>
          <ul>{bullets}</ul>
        </div>"""
        )

    skill_cards = []
    for grp, items in profile.get("skills", {}).items():
        pills = "".join(f'<span class="pill">{esc(i)}</span>' for i in items)
        skill_cards.append(f'<div class="card"><h3>{esc(grp)}</h3><div class="pills">{pills}</div></div>')

    contact_links = [
        f'<a class="btn btn-primary" href="mailto:{esc(profile.get("email"))}">{esc(profile.get("email"))}</a>',
        f'<a class="btn btn-ghost" href="ats_resume.html">{esc(t["cta_resume"])}</a>',
    ]
    if profile.get("linkedin"):
        contact_links.append(
            f'<a class="btn btn-ghost" href="{esc(profile.get("linkedin"))}" target="_blank" rel="noopener">LinkedIn</a>'
        )
    if profile.get("github"):
        contact_links.append(
            f'<a class="btn btn-ghost" href="{esc(profile.get("github"))}" target="_blank" rel="noopener">GitHub</a>'
        )

    return f"""<!DOCTYPE html>
<html lang="{esc(lang)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{esc(profile.get('full_name'))} — {esc(profile.get('headline'))}</title>
  <style>
    :root {{{theme_css}
      --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }}
    * {{ box-sizing: border-box; }}
    html {{ scroll-behavior: smooth; }}
    body {{ margin: 0; background: var(--bg); color: var(--text); font-family: var(--font-sans); line-height: 1.62; }}
    a {{ color: var(--accent); text-decoration: none; }}
    a:hover {{ text-decoration: underline; }}
    .container {{ width: min(980px, calc(100% - 2rem)); margin: 0 auto; }}
    header.nav {{ position: sticky; top: 0; background: var(--bg); border-bottom: 1px solid var(--border); z-index: 10; }}
    .nav-row {{ display: flex; justify-content: space-between; align-items: center; min-height: 60px; gap: 1rem; }}
    .brand {{ font-weight: 700; color: var(--text); }}
    .nav-links {{ display: flex; gap: 1.2rem; font-size: 0.92rem; }}
    .nav-links a {{ color: var(--soft); }}
    .hero {{ padding: 4.2rem 0 3rem; }}
    .pill-top {{ display: inline-block; padding: 0.25rem 0.72rem; border-radius: 999px; background: var(--accent-soft); color: var(--accent); font-size: 0.82rem; font-weight: 600; }}
    .hero h1 {{ margin: 0.9rem 0 0.5rem; font-size: clamp(2rem, 4.4vw, 3.1rem); line-height: 1.13; letter-spacing: -0.025em; }}
    .hero .hl {{ font-size: 1.12rem; font-weight: 600; color: var(--accent); margin: 0 0 0.85rem; }}
    .hero p {{ max-width: 62ch; color: var(--soft); margin: 0 0 1.5rem; }}
    .actions {{ display: flex; flex-wrap: wrap; gap: 0.7rem; }}
    .btn {{ display: inline-flex; align-items: center; padding: 0.68rem 1.2rem; border-radius: 8px; font-weight: 600; font-size: 0.92rem; border: 1px solid transparent; }}
    .btn:hover {{ text-decoration: none; }}
    .btn-primary {{ background: var(--btn-bg); color: var(--btn-fg); }}
    .btn-ghost {{ background: var(--surface); color: var(--text); border-color: var(--border); }}
    section {{ padding: 2.8rem 0; border-top: 1px solid var(--border); }}
    h2 {{ margin: 0 0 1.2rem; font-size: 1.55rem; letter-spacing: -0.02em; }}
    .grid-2 {{ display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }}
    .stack {{ display: grid; gap: 1rem; }}
    .card {{ background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.3rem; }}
    .card h3 {{ margin: 0.35rem 0 0.45rem; font-size: 1.08rem; }}
    .card p {{ margin: 0 0 0.6rem; color: var(--soft); font-size: 0.93rem; }}
    .badge {{ display: inline-block; font-family: var(--font-mono); font-size: 0.72rem; padding: 0.16rem 0.5rem; border-radius: 6px; background: var(--accent-soft); color: var(--accent); }}
    .metric {{ font-family: var(--font-mono); font-size: 0.82rem; color: var(--metric); font-weight: 600; }}
    .role-top {{ display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem; font-weight: 700; }}
    .role-meta {{ font-family: var(--font-mono); font-size: 0.8rem; color: var(--muted); margin: 0.2rem 0 0.6rem; }}
    ul {{ margin: 0; padding-left: 1.2rem; color: var(--soft); font-size: 0.92rem; }}
    li {{ margin-bottom: 0.3rem; }}
    .pills {{ display: flex; flex-wrap: wrap; gap: 0.4rem; }}
    .pill {{ font-size: 0.8rem; padding: 0.2rem 0.6rem; border-radius: 999px; background: var(--bg); border: 1px solid var(--border); color: var(--soft); }}
    footer {{ padding: 2rem 0; color: var(--muted); font-size: 0.82rem; text-align: center; border-top: 1px solid var(--border); }}
    @media (max-width: 760px) {{ .grid-2 {{ grid-template-columns: 1fr; }} .nav-links {{ display: none; }} }}
  </style>
</head>
<body>
  <header class="nav">
    <div class="container nav-row">
      <span class="brand">{esc(profile.get('full_name'))}</span>
      <nav class="nav-links">
        <a href="#projects">{esc(t['nav_projects'])}</a>
        <a href="#experience">{esc(t['nav_experience'])}</a>
        <a href="#skills">{esc(t['nav_skills'])}</a>
        <a href="#contact">{esc(t['nav_contact'])}</a>
      </nav>
    </div>
  </header>
  <main class="container">
    <section class="hero" style="border-top:none;">
      <span class="pill-top">{esc(profile.get('availability') or profile.get('location'))}</span>
      <h1>{esc(profile.get('full_name'))}</h1>
      <div class="hl">{esc(profile.get('headline'))}</div>
      <p>{esc(profile.get('summary'))}</p>
      <div class="actions">
        <a class="btn btn-primary" href="#contact">{esc(t['cta_contact'])}</a>
        <a class="btn btn-ghost" href="ats_resume.html">{esc(t['cta_resume'])}</a>
      </div>
    </section>
    <section id="projects">
      <h2>{esc(t['projects'])}</h2>
      <div class="grid-2">
{chr(10).join(project_cards)}
      </div>
    </section>
    <section id="experience">
      <h2>{esc(t['experience'])}</h2>
      <div class="stack">
{chr(10).join(exp_cards)}
      </div>
    </section>
    <section id="skills">
      <h2>{esc(t['skills'])}</h2>
      <div class="grid-2">
{chr(10).join(skill_cards)}
      </div>
    </section>
    <section id="contact">
      <div class="card">
        <h2 style="margin-bottom:0.4rem;">{esc(t['contact_title'])}</h2>
        <p style="margin-bottom:1.1rem;">{esc(t['contact_sub'])} ({esc(profile.get('location'))})</p>
        <div class="actions">{''.join(contact_links)}</div>
      </div>
    </section>
  </main>
  <footer>{esc(profile.get('full_name'))} · {esc(profile.get('location'))}</footer>
</body>
</html>
"""


def render_deploy_guide(profile: dict) -> str:
    name = profile.get("full_name", "Client")
    return f"""# 3-Step Zero-Code Deploy Guide — {name}

You own 100% of the files in this bundle (`index.html`, `ats_resume.html`, and `ats_resume.docx`).
No passwords, tokens, or account access are ever needed.

## Option A — Netlify Drop (Fastest: 60 Seconds, Free)
1. Unzip `client_delivery_bundle.zip` onto your computer.
2. Open **https://app.netlify.com/drop** in your browser.
3. Drag and drop the unzipped folder into the drop zone — your live portfolio URL is published immediately.

## Option B — GitHub Pages (Free Permanent URL)
1. Sign in to your own free GitHub account and create a new public repository (e.g., `portfolio`).
2. Click **Add file → Upload files**, upload `index.html` and `ats_resume.html`, and click **Commit changes**.
3. Open **Settings → Pages → Source: Deploy from a branch (`main` / `/root`) → Save**. Your site goes live at `https://<your-username>.github.io/portfolio/` within 1–2 minutes.

## Editing & Exporting Your 1-Page ATS Resume
- **Editable Word / Google Docs Version:** Open `ats_resume.docx` directly in Microsoft Word, LibreOffice Writer, or Google Docs to make future edits anytime.
- **1-Page Print-to-PDF Version:** Open `ats_resume.html` in Chrome, Edge, or Safari, click **Print / Save as ATS PDF** (`Ctrl+P` / `Cmd+P`), choose **Save as PDF**, Margins: Default, and disable Headers/Footers.
- Verify any `[INSERT METRIC]` placeholders have been replaced with your verified numbers before sending applications.
"""


def build_kit(input_json: Path, output_dir: Path) -> dict:
    profile = json.loads(input_json.read_text(encoding="utf-8"))
    output_dir.mkdir(parents=True, exist_ok=True)

    resume_html_path = output_dir / "ats_resume.html"
    resume_docx_path = output_dir / "ats_resume.docx"
    portfolio_path = output_dir / "index.html"
    guide_path = output_dir / "DEPLOY_GUIDE.md"
    zip_path = output_dir / "client_delivery_bundle.zip"

    resume_html = render_ats_resume(profile)
    portfolio_html = render_portfolio(profile)
    guide_md = render_deploy_guide(profile)

    resume_html_path.write_text(resume_html, encoding="utf-8")
    write_ats_docx(resume_docx_path, profile)
    portfolio_path.write_text(portfolio_html, encoding="utf-8")
    guide_path.write_text(guide_md, encoding="utf-8")

    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("index.html", portfolio_html)
        zf.writestr("ats_resume.html", resume_html)
        zf.write(resume_docx_path, arcname="ats_resume.docx")
        zf.writestr("DEPLOY_GUIDE.md", guide_md)

    return {
        "client": profile.get("full_name"),
        "track": profile.get("track", "tech"),
        "lang": profile.get("lang", "en"),
        "files": [
            str(resume_html_path),
            str(resume_docx_path),
            str(portfolio_path),
            str(guide_path),
            str(zip_path),
        ],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate customized ATS resume (HTML + DOCX) + live portfolio + deploy ZIP from JSON.")
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT, help="Client JSON profile")
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT, help="Output folder")
    args = parser.parse_args()

    res = build_kit(args.input, args.output_dir)
    print(f"[OK] Built client kit for {res['client']} (track={res['track']}, lang={res['lang']}):")
    for f in res["files"]:
        print(f"  - {f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
