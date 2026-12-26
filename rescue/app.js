/* bet1-rescue-hub/app.js — Zero-dependency client-side interactive demos */
(function () {
  'use strict';

  const SAMPLE_CSV = [
    'Date,Source,Reference_ID,Description,Amount,Currency,Notes',
    '2026-01-05,Stripe,ch_3Qx01A,"  Client Retainer - Northstar Labs  ","$1,450.00",USD,Invoice #2026-001',
    '01/05/2026,Stripe,fee_3Qx01A,"Stripe Processing Fee - ch_3Qx01A","-$42.35",USD,Auto-deducted fee',
    '06/01/2026,UK_Bank,BACS-9012,"  GITHUB INC SUBSCRIPTION  ","-£16.00",GBP,Monthly Pro plan',
    '2026-01-09,PayPal,PP-88201,"Payment from  Beacon Digital LLC","$850.00",USD,Sprint milestone 1',
    '01/09/2026,PayPal,PP-88201-F,"PayPal Fee - Goods & Services","-$29.75",USD,Merchant fee',
    '01/09/2026,PayPal,PP-88201,"Payment from  Beacon Digital LLC","$850.00",USD,Duplicate export row',
    '14-Jan-2026,EU_Bank,SEPA-4410,"  HETZNER ONLINE GMBH  ","-€24,50",EUR,Cloud VPS hosting',
    '2026/01/22,US_Card,TXN-1008,"Google Workspace Business Std","($14.40)",USD,Email & Drive',
    '28/01/2026,UK_Bank,DD-5510,"  VODAFONE BUSINESS FIBER  ","-£42.00",GBP,Office internet',
    '02/03/2026,Stripe,ch_3Qx09B,"  Etsy Shop Payout - Digital Pack  ","$320.00",USD,Jan batch',
    '02/03/2026,Stripe,fee_3Qx09B,"Stripe Processing Fee - ch_3Qx09B","-$9.58",USD,Processing fee',
    '2026-02-11,US_Card,TXN-1044,"  META ADS * CAMPAIGN Q1  ","-$115.00",USD,Lead gen test',
    '14/02/2026,EU_Bank,SEPA-4492,"  TRAINLINE EU - CLIENT MTG  ","-€68,00",EUR,Milan-Turin rail',
    '2026-02-18,PayPal,PP-88940,"  REFUND - Partial Credit Beacon Digital  ","-$150.00",USD,Scope adjustment',
    '22-Feb-2026,UK_Bank,CARD-771,"  APPLE STORE - USB-C DOCK  ","-£79.00",GBP,Desk hardware',
    '2026-02-28,US_Card,TXN-1091,"  FIGMA PROFESSIONAL PLAN  ","-$15.00",USD,Design tool',
    '2026-02-28,US_Card,TXN-1091,"  figma professional plan  ","-$15.00",USD,Duplicate bank sync',
    '03/04/2026,Stripe,ch_3Qx21C,"Website Performance Audit - Harbor Co","$640.00",USD,Invoice #2026-004',
    '03/04/2026,Stripe,fee_3Qx21C,"Stripe Processing Fee - ch_3Qx21C","-$18.86",USD,Auto-deducted fee',
    '11/03/2026,EU_Bank,SEPA-4577,"  AVV. ROSSI LEGAL - CONTRACT REVIEW ","-€180,00",EUR,MSA review',
    '2026-03-19,US_Card,TXN-1155,"  AMAZON WEB SERVICES EMEA  ","-$38.45",USD,S3 & Lambda',
    '2026-03-25,US_Card,TXN-1180,"  POS DEBIT 8841 UNKNOWN VENDOR  ","-$64.20",USD,Check paper receipt',
    '04/02/2026,PayPal,PP-89412,"  Consulting - Evergreen Retail  ","$1,120.00",USD,Invoice #2026-006',
    '04/02/2026,PayPal,PP-89412-F,"PayPal Fee - Cross-Border G&S","-$48.62",USD,Merchant fee',
    '09/04/2026,UK_Bank,BACS-9401,"  ADOBE CREATIVE CLOUD  ","-£56.98",GBP,Monthly license',
    '15-Apr-2026,EU_Bank,SEPA-4680,"  Client Payment - Atelier Nord GmbH  ","€950,00",EUR,SEPA transfer',
    '2026-04-22,US_Card,TXN-1231,"  UBER TRIP - AIRPORT CLIENT VISIT  ","-$44.80",USD,Airport transfer',
    '2026-05-03,US_Card,TXN-1290,"  OPENAI API USAGE  ","-$22.10",USD,Dev API billing',
    '05/03/2026,US_Card,TXN-1290,"  OPENAI API USAGE ","-$22.10",USD,Duplicate CSV line',
    '12/05/2026,UK_Bank,CARD-812,"  AMAZON UK - ERGONOMIC MOUSE  ","-£54.50",GBP,Office hardware',
    '19-May-2026,EU_Bank,SEPA-4799,"  MAILCHIMP MARKETING STANDARD  ","-€29,00",EUR,Newsletter tool',
    '2026-06-01,Stripe,ch_3Qx55D,"  Automation Sprint - Solis Logistics  ","$1,280.00",USD,Invoice #2026-009',
    '06/01/2026,Stripe,fee_3Qx55D,"Stripe Processing Fee - ch_3Qx55D","-$37.42",USD,Auto-deducted fee',
    '06/08/2026,US_Card,TXN-1360,"  AMAZON MARKETPLACE REFUND  ","$54.50",USD,Returned damaged item',
    '17/06/2026,UK_Bank,BACS-9822,"  UPWORK CONTRACTOR - QA REVIEW  ","-£145.00",GBP,External QA help',
    '2026-06-24,EU_Bank,SEPA-4911,"  WISE BANK WIRE FEE  ","-€4,85",EUR,Bank transfer fee',
    '07/02/2026,PayPal,PP-90120,"  Data Cleanup Project - Copperline  ","$490.00",USD,Invoice #2026-011',
    '07/02/2026,PayPal,PP-90120-F,"PayPal Fee - Goods & Services","-$17.55",USD,Merchant fee',
    '18/07/2026,UK_Bank,CARD-905,"  WIRE REF 9912 MISC TRANSFER  ","-£110.00",GBP,Verify business split',
    '2026-07-29,US_Card,TXN-1488,"  CLOUDFLARE PRO + DOMAIN RENEWAL  ","-$34.99",USD,Infrastructure',
  ].join('\n');

  const SAMPLE_INVOICES = [
    '==================================================',
    'NORTHSTAR CLOUD INFRASTRUCTURE INC.',
    'INVOICE # NS-2026-0412',
    'Issued Date: 2026-03-14',
    'Bill To: Sample Solo Business Client',
    'Currency: USD',
    'Items:',
    '  - Managed Postgres Cluster (Mar 2026)     $180.00',
    '  - Automated Backup Storage (200 GB)        $40.00',
    'Subtotal:       $220.00',
    'Sales Tax (8%):  $17.60',
    'TOTAL DUE:      $237.60',
    'Status: PAID',
    '==================================================',
    '',
    '--- Forwarded Receipt ---',
    'Vendor: Hetzner Online GmbH',
    'INV NO: HETZ-992104',
    'Date: 02/04/2026',
    'Line 1: Dedicated Cloud Server CPX31   EUR 42,50',
    'Line 2: Floating IPv4 Address          EUR  5,00',
    'Net Amount: €47,50',
    'VAT (19%): €9,03',
    'Grand Total: €56,53',
    'Payment Method: SEPA Direct Debit',
    '--------------------------------------------------',
    '',
    'HARBOR DESIGN TOOLS LTD (UK)',
    'Receipt ID: HDT-2026-771',
    'Invoice Date: 19-May-2026',
    '  Annual Prototyping License (1 Seat)    £140.00',
    '  Export Plugin Add-on                    £20.00',
    'Sub-Total: £160.00',
    'VAT (20%): £32.00',
    'Amount Paid: £192.00',
    '',
    '==================================================',
    'SOLIS LOGISTICS & FREIGHT CO.',
    'Invoice #: INV-2026-884',
    'Date: 2026-06-11',
    'Description: Q2 Prototype Hardware Shipping + Packaging',
    'Subtotal: $620.00',
    'Tax (8%): $49.60',
    'TOTAL DUE: $679.60',
    'Note: Check carrier fuel surcharge line!',
    '==================================================',
    '',
    'BRIGHTPATH LEGAL CONSULTING LLP',
    'Invoice Number: BPL-0049',
    'Issued: 2026-07-03',
    'Service: Client Service Agreement Review (Fixed Fee)',
    'Net Amount: $450.00',
    'Tax (0%): $0.00',
    'Grand Total: $450.00',
    'Status: PAID',
  ].join('\n');

  const GAS_SOURCE_SNIPPET = [
    '// sheets_automation.gs — Google Apps Script',
    '// Auto-categorize expenses + highlight duplicate Invoice IDs + Slack/Webhook alert',
    'function onExpenseFormSubmit(e) {',
    '  const sheet = (e && e.range) ? e.range.getSheet() : SpreadsheetApp.getActiveSheet();',
    '  const rowIndex = (e && e.range) ? e.range.getRow() : sheet.getLastRow();',
    '  const rowValues = sheet.getRange(rowIndex, 1, 1, 4).getValues()[0];',
    '  const invoiceId = String(rowValues[1] || "").trim().toUpperCase();',
    '  const vendor = String(rowValues[2] || "").trim();',
    '  const amount = Number(rowValues[3] || 0);',
    '',
    '  const category = classifyVendor(vendor);',
    '  const priorIds = sheet.getRange(2, 2, Math.max(0, rowIndex - 2), 1)',
    '    .getValues().map(function (r) { return String(r[0] || "").trim().toUpperCase(); });',
    '  const isDuplicate = invoiceId && priorIds.indexOf(invoiceId) !== -1;',
    '',
    '  const status = isDuplicate',
    '    ? "DUPLICATE_INVOICE_ID"',
    '    : (category === "Uncategorized — Review" ? "NEEDS_REVIEW" : "OK");',
    '',
    '  sheet.getRange(rowIndex, 5).setValue(category);',
    '  sheet.getRange(rowIndex, 6).setValue(status).setBackground(statusColor(status));',
    '',
    '  // Webhook URL loaded securely from Script Properties (zero hardcoded secrets)',
    '  const webhookUrl = PropertiesService.getScriptProperties().getProperty("SLACK_WEBHOOK_URL");',
    '  if (webhookUrl) {',
    '    UrlFetchApp.fetch(webhookUrl, {',
    '      method: "post",',
    '      contentType: "application/json",',
    '      payload: JSON.stringify({ status: status, invoice_id: invoiceId, vendor: vendor, amount: amount, category: category }),',
    '    });',
    '  }',
    '}',
  ].join('\n');

  const FX_TO_USD = { USD: 1.0, EUR: 1.08, GBP: 1.27 };
  const EU_UK_SOURCES = { uk_bank: true, eu_bank: true };
  const MONTHS = {
    jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
    jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
  };

  const CATEGORY_RULES = [
    {
      category: 'Payment & Bank Fees',
      sa103: 'SA103: Bank, credit & financial charges',
      schedC: 'Schedule C: Line 10 / Bank charges',
      keywords: ['processing fee', 'paypal fee', 'wire fee', 'bank fee', 'merchant fee', 'stripe fee'],
    },
    {
      category: 'Refunds & Returns',
      sa103: 'SA103: Sales returns / contra-expense',
      schedC: 'Schedule C: Line 2 Returns & allowances',
      keywords: ['refund', 'chargeback', 'partial credit'],
    },
    {
      category: 'Software & Cloud SaaS',
      sa103: 'SA103: Office / software subscriptions',
      schedC: 'Schedule C: Line 18 Office expense',
      keywords: ['github', 'hetzner', 'google workspace', 'figma', 'amazon web services', 'aws', 'adobe', 'openai', 'cloudflare', 'domain renewal', 'saas', 'subscription'],
    },
    {
      category: 'Advertising & Marketing',
      sa103: 'SA103: Advertising & marketing',
      schedC: 'Schedule C: Line 8 Advertising',
      keywords: ['meta ads', 'google ads', 'mailchimp', 'marketing', 'campaign'],
    },
    {
      category: 'Travel & Transport',
      sa103: 'SA103: Car, van & travel expenses',
      schedC: 'Schedule C: Line 24a Travel',
      keywords: ['trainline', 'uber', 'flight', 'rail', 'hotel', 'airport', 'travel'],
    },
    {
      category: 'Hardware & Equipment',
      sa103: 'SA103: Office & IT equipment',
      schedC: 'Schedule C: Line 22 Supplies',
      keywords: ['apple store', 'usb-c', 'dock', 'mouse', 'keyboard', 'monitor', 'laptop', 'hardware'],
    },
    {
      category: 'Legal & Subcontractor Fees',
      sa103: 'SA103: Legal & professional costs',
      schedC: 'Schedule C: Line 17 Legal & professional',
      keywords: ['legal', 'avv.', 'contract review', 'contractor', 'upwork', 'solicitor', 'accountant'],
    },
    {
      category: 'Telecoms & Office Utilities',
      sa103: 'SA103: Phone, internet & office',
      schedC: 'Schedule C: Line 25 Utilities',
      keywords: ['vodafone', 'fiber', 'internet', 'broadband', 'telecom', 'mobile plan'],
    },
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cleanWs(s) {
    return String(s || '').trim().replace(/\s+/g, ' ');
  }

  function round2(n) {
    const sign = n < 0 ? -1 : 1;
    return sign * (Math.round((Math.abs(n) + 1e-9) * 100) / 100);
  }

  function fmtMoney(n) {
    const sign = n < 0 ? '-' : '';
    return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function parseCsvRows(text) {
    const rows = [];
    let row = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"' && text[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cur);
        cur = '';
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && text[i + 1] === '\n') i += 1;
        row.push(cur);
        if (row.some(function (c) { return c.trim() !== ''; })) {
          rows.push(row);
        }
        row = [];
        cur = '';
      } else {
        cur += ch;
      }
    }
    row.push(cur);
    if (row.some(function (c) { return c.trim() !== ''; })) {
      rows.push(row);
    }
    return rows;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function parseDateIso(raw, source) {
    const val = cleanWs(raw);
    let m = val.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (m) return m[1] + '-' + pad2(m[2]) + '-' + pad2(m[3]);

    m = val.match(/^(\d{1,2})-([A-Za-z]{3,})-(\d{4})$/);
    if (m) {
      const mon = MONTHS[m[2].slice(0, 3).toLowerCase()];
      if (mon) return m[3] + '-' + mon + '-' + pad2(m[1]);
    }

    m = val.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) {
      const a = parseInt(m[1], 10);
      const b = parseInt(m[2], 10);
      const isEu = !!EU_UK_SOURCES[String(source || '').trim().toLowerCase()];
      let day;
      let mon;
      if (a > 12) {
        day = a; mon = b;
      } else if (b > 12) {
        mon = a; day = b;
      } else if (isEu) {
        day = a; mon = b;
      } else {
        mon = a; day = b;
      }
      return m[3] + '-' + pad2(mon) + '-' + pad2(day);
    }
    return val;
  }

  function parseAmount(rawAmt, rawCurr) {
    let text = cleanWs(rawAmt);
    let curr = cleanWs(rawCurr).toUpperCase();
    if (!curr) {
      if (text.indexOf('€') !== -1 || text.toUpperCase().indexOf('EUR') !== -1) curr = 'EUR';
      else if (text.indexOf('£') !== -1 || text.toUpperCase().indexOf('GBP') !== -1) curr = 'GBP';
      else curr = 'USD';
    }
    let negative = false;
    if (text.startsWith('(') && text.endsWith(')')) {
      negative = true;
      text = text.slice(1, -1);
    }
    if (text.indexOf('-') !== -1) negative = true;

    let num = text.replace(/[^0-9.,]/g, '');
    if (num.indexOf(',') !== -1 && num.indexOf('.') !== -1) {
      if (num.lastIndexOf(',') > num.lastIndexOf('.')) {
        num = num.replace(/\./g, '').replace(',', '.');
      } else {
        num = num.replace(/,/g, '');
      }
    } else if (num.indexOf(',') !== -1) {
      const parts = num.split(',');
      num = parts[parts.length - 1].length === 2 ? num.replace(',', '.') : num.replace(/,/g, '');
    }

    let amount = round2(parseFloat(num || '0'));
    if (negative && amount > 0) amount = -amount;
    return { amount: amount, currency: FX_TO_USD[curr] ? curr : 'USD' };
  }

  function categorizeRow(desc, notes, amountUsd) {
    const hay = (desc + ' ' + notes).toLowerCase();
    for (let i = 0; i < CATEGORY_RULES.length; i += 1) {
      const rule = CATEGORY_RULES[i];
      if (rule.keywords.some(function (kw) { return hay.indexOf(kw) !== -1; })) {
        return { category: rule.category, sa103: rule.sa103, schedC: rule.schedC, needsReview: false };
      }
    }
    if (amountUsd > 0) {
      return {
        category: 'Gross Receipts / Turnover',
        sa103: 'SA103: Turnover / Business income',
        schedC: 'Schedule C: Line 1 Gross receipts',
        needsReview: false,
      };
    }
    return {
      category: 'Uncategorized — Review Required',
      sa103: 'SA103: Pending manual review',
      schedC: 'Schedule C: Pending manual review',
      needsReview: true,
    };
  }

  const COPY_SVG_INNER = '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>';
  const CHECK_SVG_INNER = '<polyline points="20 6 9 17 4 12"></polyline>';

  function prefersReducedMotion() {
    try {
      return !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_err) {
      return true;
    }
  }

  /* Micro-Interaction #1: Numbers That Roll (<= 400ms, skipped under prefers-reduced-motion) */
  function rollValue(el, fromVal, toVal, formatter, animate) {
    if (!el) return;
    if (!animate || prefersReducedMotion() || typeof requestAnimationFrame !== 'function' || fromVal === toVal) {
      el.textContent = formatter(toVal);
      return;
    }
    const duration = 320;
    const startTime = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = fromVal + (toVal - fromVal) * eased;
      el.textContent = formatter(cur);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatter(toVal);
      }
    }
    requestAnimationFrame(step);
  }

  /* Micro-Interaction #2: Icons That React (Copy SVG -> Checkmark SVG for 1.6s) */
  function triggerCopyIconReaction(btn, doneLabel, resetLabel) {
    if (!btn) return;
    const svg = btn.querySelector ? btn.querySelector('.copy-ico') : null;
    const lbl = btn.querySelector ? btn.querySelector('.copy-lbl') : null;
    if (svg) svg.innerHTML = CHECK_SVG_INNER;
    if (lbl && doneLabel) lbl.textContent = doneLabel;
    setTimeout(function () {
      if (svg) svg.innerHTML = COPY_SVG_INNER;
      if (lbl && resetLabel) lbl.textContent = resetLabel;
    }, 1600);
  }

  let lastCleanResult = null;
  let activeSubtab = 'summary';

  function runCsvCleaner(animateNumbers) {
    const prevDupes = lastCleanResult ? lastCleanResult.duplicates.length : 0;
    const prevFlagged = lastCleanResult ? lastCleanResult.flagged.length : 0;
    const prevNet = lastCleanResult ? lastCleanResult.netTotal : 0;
    const rawText = document.getElementById('csvInput').value;
    const rows = parseCsvRows(rawText);
    if (rows.length < 2) {
      document.getElementById('csvOutputWrap').innerHTML = '<p style="padding:1rem;color:#fb7185;">Provide a header row plus at least 1 transaction row.</p>';
      return;
    }
    const headers = rows[0].map(function (h) { return cleanWs(h); });
    const idxMap = {};
    headers.forEach(function (h, idx) { idxMap[h.toLowerCase()] = idx; });

    function getCol(arr, name, fallbackIdx) {
      const i = idxMap[name.toLowerCase()];
      return i !== undefined ? (arr[i] || '') : (arr[fallbackIdx] || '');
    }

    const seen = {};
    const cleaned = [];
    const duplicates = [];
    const flagged = [];

    for (let r = 1; r < rows.length; r += 1) {
      const arr = rows[r];
      const source = cleanWs(getCol(arr, 'source', 1));
      const refId = cleanWs(getCol(arr, 'reference_id', 2));
      const desc = cleanWs(getCol(arr, 'description', 3));
      const notes = cleanWs(getCol(arr, 'notes', 6));
      const isoDate = parseDateIso(getCol(arr, 'date', 0), source);
      const parsed = parseAmount(getCol(arr, 'amount', 4), getCol(arr, 'currency', 5));
      const fx = FX_TO_USD[parsed.currency] || 1.0;
      const amtUsd = round2(parsed.amount * fx);

      const dedupKey = [source.toLowerCase(), refId.toLowerCase(), isoDate, parsed.amount.toFixed(2)].join('|');
      if (seen[dedupKey]) {
        duplicates.push({
          date: isoDate,
          source: source,
          refId: refId,
          desc: desc,
          amountUsd: amtUsd,
          reason: 'Duplicate (Source+Reference_ID+Date+Amount)',
        });
        continue;
      }
      seen[dedupKey] = true;

      const cat = categorizeRow(desc, notes, amtUsd);
      const item = {
        date: isoDate,
        source: source,
        refId: refId,
        desc: desc,
        origAmount: parsed.amount,
        currency: parsed.currency,
        fx: fx,
        amountUsd: amtUsd,
        category: cat.category,
        sa103: cat.sa103,
        schedC: cat.schedC,
        needsReview: cat.needsReview,
        notes: notes,
      };
      cleaned.push(item);
      if (cat.needsReview) flagged.push(item);
    }

    cleaned.sort(function (a, b) {
      return a.date === b.date ? a.refId.localeCompare(b.refId) : a.date.localeCompare(b.date);
    });

    const catMap = {};
    let netTotal = 0;
    cleaned.forEach(function (item) {
      netTotal = round2(netTotal + item.amountUsd);
      if (!catMap[item.category]) {
        catMap[item.category] = { category: item.category, sa103: item.sa103, schedC: item.schedC, count: 0, totalUsd: 0 };
      }
      catMap[item.category].count += 1;
      catMap[item.category].totalUsd = round2(catMap[item.category].totalUsd + item.amountUsd);
    });

    const categories = Object.keys(catMap)
      .map(function (k) { return catMap[k]; })
      .sort(function (a, b) { return b.totalUsd - a.totalUsd; });

    const catSum = round2(categories.reduce(function (acc, c) { return acc + c.totalUsd; }, 0));
    const delta = round2(catSum - netTotal);

    lastCleanResult = {
      rawCount: rows.length - 1,
      cleaned: cleaned,
      duplicates: duplicates,
      flagged: flagged,
      categories: categories,
      netTotal: netTotal,
      delta: delta,
    };

    document.getElementById('kpiRows').textContent = lastCleanResult.rawCount + ' → ' + cleaned.length;
    rollValue(document.getElementById('kpiDupes'), prevDupes, duplicates.length, function (v) { return String(Math.round(v)); }, !!animateNumbers);
    rollValue(document.getElementById('kpiFlagged'), prevFlagged, flagged.length, function (v) { return String(Math.round(v)); }, !!animateNumbers);
    rollValue(document.getElementById('kpiNet'), prevNet, netTotal, function (v) { return fmtMoney(round2(v)); }, !!animateNumbers);
    const pill = document.getElementById('csvStatusPill');
    pill.textContent = 'Reconciled: Δ ' + fmtMoney(delta);
    pill.className = delta === 0 ? 'status-tag status-ok' : 'status-tag status-alert';

    const ledgerBtn = document.querySelector('[data-subtab="ledger"]');
    if (ledgerBtn) ledgerBtn.textContent = 'Cleaned Ledger (' + cleaned.length + ')';

    renderCsvSubtab();
  }

  function renderCsvSubtab() {
    if (!lastCleanResult) return;
    const wrap = document.getElementById('csvOutputWrap');

    if (activeSubtab === 'summary') {
      let html = '<table class="data-table"><thead><tr><th>Category</th><th>UK SA103</th><th>US Schedule C</th><th class="num">Rows</th><th class="num">Total USD</th></tr></thead><tbody>';
      lastCleanResult.categories.forEach(function (c) {
        html += '<tr><td>' + escapeHtml(c.category) + '</td><td>' + escapeHtml(c.sa103) + '</td><td>' + escapeHtml(c.schedC) + '</td><td class="num">' + c.count + '</td><td class="num">' + fmtMoney(c.totalUsd) + '</td></tr>';
      });
      html += '</tbody></table>';
      wrap.innerHTML = html;
      return;
    }

    if (activeSubtab === 'ledger') {
      let html = '<table class="data-table"><thead><tr><th>Date ISO</th><th>Source</th><th>Ref ID</th><th>Description</th><th class="num">Orig</th><th>Curr</th><th class="num">USD</th><th>Category</th><th>Flag</th></tr></thead><tbody>';
      lastCleanResult.cleaned.forEach(function (r) {
        const flagHtml = r.needsReview ? '<span class="status-tag status-warn">REVIEW</span>' : '<span class="status-tag status-ok">OK</span>';
        html += '<tr><td>' + escapeHtml(r.date) + '</td><td>' + escapeHtml(r.source) + '</td><td>' + escapeHtml(r.refId) + '</td><td>' + escapeHtml(r.desc) + '</td><td class="num">' + r.origAmount.toFixed(2) + '</td><td>' + escapeHtml(r.currency) + '</td><td class="num">' + fmtMoney(r.amountUsd) + '</td><td>' + escapeHtml(r.category) + '</td><td>' + flagHtml + '</td></tr>';
      });
      html += '</tbody></table>';
      wrap.innerHTML = html;
      return;
    }

    let html = '<table class="data-table"><thead><tr><th>Type</th><th>Date ISO</th><th>Ref ID</th><th>Description</th><th class="num">USD</th><th>Reason</th></tr></thead><tbody>';
    lastCleanResult.flagged.forEach(function (f) {
      html += '<tr><td><span class="status-tag status-warn">NEEDS_REVIEW</span></td><td>' + escapeHtml(f.date) + '</td><td>' + escapeHtml(f.refId) + '</td><td>' + escapeHtml(f.desc) + '</td><td class="num">' + fmtMoney(f.amountUsd) + '</td><td>Unrecognized vendor — confirm bucket</td></tr>';
    });
    lastCleanResult.duplicates.forEach(function (d) {
      html += '<tr><td><span class="status-tag status-alert">DUPLICATE</span></td><td>' + escapeHtml(d.date) + '</td><td>' + escapeHtml(d.refId) + '</td><td>' + escapeHtml(d.desc) + '</td><td class="num">' + fmtMoney(d.amountUsd) + '</td><td>' + escapeHtml(d.reason) + '</td></tr>';
    });
    if (!lastCleanResult.flagged.length && !lastCleanResult.duplicates.length) {
      html += '<tr><td colspan="6">Zero duplicates and zero uncategorized rows.</td></tr>';
    }
    html += '</tbody></table>';
    wrap.innerHTML = html;
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function csvEscapeCell(val) {
    const s = String(val);
    return (s.indexOf(',') !== -1 || s.indexOf('"') !== -1 || s.indexOf('\n') !== -1)
      ? '"' + s.replace(/"/g, '""') + '"'
      : s;
  }

  /* --- Demo 2: Invoice Parser --- */
  let lastInvoiceRecords = [];

  function runInvoiceParser() {
    const text = document.getElementById('invoiceInput').value;
    const rawChunks = text.split(/(?:^|\n)[=-]{10,}\s*(?:\n|$)|\n\s*\n(?=[A-Z][A-Z0-9 &.,()-]{4,}\n)/);
    const blocks = rawChunks
      .map(function (c) { return c.trim(); })
      .filter(function (c) {
        return c && /(?:invoice|inv|receipt)/i.test(c) && /(?:total|amount\s+paid)/i.test(c);
      });

    const records = [];
    const currencies = {};

    blocks.forEach(function (block) {
      let vendor = 'Unknown Vendor';
      const vm = block.match(/^\s*Vendor\s*:\s*(.+)$/im);
      if (vm) {
        vendor = vm[1].trim();
      } else {
        const lines = block.split('\n');
        for (let i = 0; i < lines.length; i += 1) {
          const ln = lines[i].trim();
          if (!ln || ln.startsWith('---') || ln.startsWith('===')) continue;
          if (/^(?:invoice|inv|receipt|date|issued|bill\s+to)/i.test(ln)) continue;
          vendor = ln;
          break;
        }
      }

      const idm = block.match(/(?:INVOICE\s*(?:#|NO\.?|NUMBER)?|INV\s*NO\.?|RECEIPT\s*ID)\s*:?\s*([A-Z0-9][A-Z0-9_-]{3,})/i);
      const dm = block.match(/(?:Issued\s*Date|Invoice\s*Date|Issued|Date)\s*:\s*([0-9A-Za-z/-]+)/i);
      const subm = block.match(/(?:Sub-?Total|Net\s*Amount)\s*:\s*([^\n]+)/i);
      const taxm = block.match(/(?:Sales\s*Tax|VAT|Tax)(?:\s*\([^)]*\))?\s*:\s*([^\n]+)/i);
      const totm = block.match(/(?:TOTAL\s*DUE|Grand\s*Total|Amount\s*Paid)\s*:\s*([^\n]+)/i);

      if (!subm || !totm) return;
      const sub = parseAmount(subm[1], '');
      const tax = taxm ? parseAmount(taxm[1], '') : { amount: 0, currency: sub.currency };
      const tot = parseAmount(totm[1], '');
      const curr = tot.currency || sub.currency;
      currencies[curr] = true;

      const expected = round2(sub.amount + tax.amount);
      const discrepancy = round2(tot.amount - expected);
      const pass = Math.abs(discrepancy) <= 0.01;

      records.push({
        invoice_id: idm ? idm[1].trim() : 'UNKNOWN',
        date_iso: dm ? parseDateIso(dm[1], curr === 'USD' ? 'US' : 'EU_Bank') : '',
        vendor: vendor,
        currency: curr,
        subtotal: sub.amount,
        tax: tax.amount,
        expected_total: expected,
        printed_total: tot.amount,
        discrepancy: discrepancy,
        status: pass ? 'PASS' : 'MISMATCH_FLAGGED',
      });
    });

    lastInvoiceRecords = records;
    const passCount = records.filter(function (r) { return r.status === 'PASS'; }).length;
    const failCount = records.length - passCount;

    document.getElementById('invKpiTotal').textContent = String(records.length);
    document.getElementById('invKpiPass').textContent = String(passCount);
    document.getElementById('invKpiFail').textContent = String(failCount);
    document.getElementById('invKpiCurr').textContent = Object.keys(currencies).join('/') || '—';

    const pill = document.getElementById('invStatusPill');
    if (failCount > 0) {
      pill.textContent = failCount + ' Billing Mismatch Flagged';
      pill.className = 'status-tag status-alert';
    } else {
      pill.textContent = 'All Invoices Reconciled';
      pill.className = 'status-tag status-ok';
    }

    let html = '<table class="data-table"><thead><tr><th>Invoice ID</th><th>Date</th><th>Vendor</th><th>Curr</th><th class="num">Subtotal</th><th class="num">Tax</th><th class="num">Expected</th><th class="num">Printed</th><th class="num">Delta</th><th>Check</th></tr></thead><tbody>';
    records.forEach(function (r) {
      const badge = r.status === 'PASS'
        ? '<span class="status-tag status-ok">PASS</span>'
        : '<span class="status-tag status-alert">MISMATCH</span>';
      html += '<tr><td>' + escapeHtml(r.invoice_id) + '</td><td>' + escapeHtml(r.date_iso) + '</td><td>' + escapeHtml(r.vendor) + '</td><td>' + escapeHtml(r.currency) + '</td><td class="num">' + r.subtotal.toFixed(2) + '</td><td class="num">' + r.tax.toFixed(2) + '</td><td class="num">' + r.expected_total.toFixed(2) + '</td><td class="num">' + r.printed_total.toFixed(2) + '</td><td class="num">' + r.discrepancy.toFixed(2) + '</td><td>' + badge + '</td></tr>';
    });
    html += '</tbody></table>';
    document.getElementById('invoiceOutputWrap').innerHTML = html;
  }

  /* --- Demo 3: Google Apps Script Simulator --- */
  const INITIAL_GAS_ROWS = [
    { date: '2026-12-20', invoiceId: 'INV-2026-101', vendor: 'GitHub Pro Subscription', amount: 16.0, category: 'Software & Cloud SaaS', status: 'OK' },
    { date: '2026-12-22', invoiceId: 'INV-2026-102', vendor: 'Meta Ads Holiday Test', amount: 85.0, category: 'Advertising & Marketing', status: 'OK' },
    { date: '2026-12-24', invoiceId: 'INV-2026-103', vendor: 'Trainline Rail Ticket', amount: 48.5, category: 'Travel & Transport', status: 'OK' },
  ];

  let gasRows = [];

  function highlightGasCode(src) {
    const escaped = escapeHtml(src);
    return escaped
      .replace(/(\/\/[^\n]*)/g, '<span class="tok-com">$1</span>')
      .replace(/(&quot;[^&]*?&quot;)/g, '<span class="tok-str">$1</span>')
      .replace(/\b(function|const|let|return|if|else)\b/g, '<span class="tok-kw">$1</span>')
      .replace(/\b(\d+)\b/g, '<span class="tok-num">$1</span>');
  }

  function classifyGasVendor(vendorText) {
    const s = String(vendorText || '').toLowerCase();
    for (let i = 0; i < CATEGORY_RULES.length; i += 1) {
      if (CATEGORY_RULES[i].keywords.some(function (kw) { return s.indexOf(kw) !== -1; })) {
        return CATEGORY_RULES[i].category;
      }
    }
    return 'Uncategorized — Review';
  }

  function renderGasSheet(lastPayload) {
    let html = '<table class="data-table"><thead><tr><th>Row</th><th>Date</th><th>Invoice ID</th><th>Vendor</th><th class="num">Amount</th><th>Category</th><th>Status</th></tr></thead><tbody>';
    gasRows.forEach(function (r, idx) {
      let badge = '<span class="status-tag status-ok">OK</span>';
      if (r.status === 'DUPLICATE_INVOICE_ID') badge = '<span class="status-tag status-alert">DUPLICATE_INVOICE_ID</span>';
      else if (r.status === 'NEEDS_REVIEW') badge = '<span class="status-tag status-warn">NEEDS_REVIEW</span>';
      html += '<tr><td>#' + (idx + 2) + '</td><td>' + escapeHtml(r.date) + '</td><td>' + escapeHtml(r.invoiceId) + '</td><td>' + escapeHtml(r.vendor) + '</td><td class="num">$' + r.amount.toFixed(2) + '</td><td>' + escapeHtml(r.category) + '</td><td>' + badge + '</td></tr>';
    });
    html += '</tbody></table>';
    document.getElementById('gasSheetWrap').innerHTML = html;

    const out = document.getElementById('gasWebhookOut');
    if (lastPayload) {
      out.textContent = '// Simulated Slack / Webhook JSON Payload:\n' + JSON.stringify(lastPayload, null, 2);
    } else {
      out.textContent = '// Click "Simulate onExpenseFormSubmit(e)" to trigger auto-categorization, duplicate check & webhook payload.';
    }
  }

  function resetGasSim() {
    gasRows = INITIAL_GAS_ROWS.map(function (r) { return Object.assign({}, r); });
    renderGasSheet(null);
  }

  function simulateGasSubmit() {
    const invId = cleanWs(document.getElementById('simInvId').value).toUpperCase() || 'MISSING_ID';
    const vendor = cleanWs(document.getElementById('simVendor').value) || 'Unknown Vendor';
    const amount = round2(parseFloat(document.getElementById('simAmount').value) || 0);
    const category = classifyGasVendor(vendor);
    const isDuplicate = gasRows.some(function (r) { return r.invoiceId.toUpperCase() === invId; });

    const status = isDuplicate
      ? 'DUPLICATE_INVOICE_ID'
      : (category === 'Uncategorized — Review' ? 'NEEDS_REVIEW' : 'OK');

    const newRow = {
      date: '2026-12-26',
      invoiceId: invId,
      vendor: vendor,
      amount: amount,
      category: category,
      status: status,
    };
    gasRows.push(newRow);

    const payload = {
      text: '[' + status + '] Row #' + (gasRows.length + 1) + ' — ' + vendor + ' (' + invId + ') | Amount: $' + amount.toFixed(2) + ' | Category: ' + category,
      metadata: {
        event: 'expense_form_submitted',
        row: gasRows.length + 1,
        invoice_id: invId,
        vendor: vendor,
        amount: amount,
        category: category,
        status: status,
      },
    };
    renderGasSheet(payload);
  }

  /* --- Wire UI --- */
  function init() {
    // Primary Demo Tabs
    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-tab');
        document.querySelectorAll('.tab-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-selected', String(b === btn));
        });
        document.querySelectorAll('.demo-panel').forEach(function (p) {
          p.classList.toggle('active', p.id === target);
        });
      });
    });

    // Demo 1
    const csvInput = document.getElementById('csvInput');
    csvInput.value = SAMPLE_CSV;
    document.getElementById('btnResetCsv').addEventListener('click', function () {
      csvInput.value = SAMPLE_CSV;
      runCsvCleaner(true);
    });
    document.getElementById('btnRunCleaner').addEventListener('click', function () {
      runCsvCleaner(true);
    });
    document.getElementById('btnDownloadCleanCsv').addEventListener('click', function () {
      if (!lastCleanResult) runCsvCleaner();
      const header = ['Date_ISO', 'Source', 'Reference_ID', 'Description', 'Original_Amount', 'Currency', 'FX_Rate_USD', 'Amount_USD', 'Category', 'UK_SA103_Bucket', 'US_SchedC_Line', 'Needs_Review', 'Notes'];
      const lines = [header.join(',')];
      lastCleanResult.cleaned.forEach(function (r) {
        lines.push([
          r.date, r.source, r.refId, r.desc, r.origAmount.toFixed(2), r.currency,
          r.fx.toFixed(2), r.amountUsd.toFixed(2), r.category, r.sa103, r.schedC,
          r.needsReview ? 'YES' : 'NO', r.notes,
        ].map(csvEscapeCell).join(','));
      });
      downloadFile('cleaned_2026_ledger_demo.csv', lines.join('\n'), 'text/csv;charset=utf-8');
    });

    document.querySelectorAll('.subtab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeSubtab = btn.getAttribute('data-subtab');
        document.querySelectorAll('.subtab-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderCsvSubtab();
      });
    });

    // Demo 2
    const invInput = document.getElementById('invoiceInput');
    invInput.value = SAMPLE_INVOICES;
    document.getElementById('btnResetInvoices').addEventListener('click', function () {
      invInput.value = SAMPLE_INVOICES;
      runInvoiceParser();
    });
    document.getElementById('btnRunInvoices').addEventListener('click', runInvoiceParser);
    document.getElementById('btnDownloadInvJson').addEventListener('click', function () {
      if (!lastInvoiceRecords.length) runInvoiceParser();
      downloadFile('parsed_invoices_demo.json', JSON.stringify(lastInvoiceRecords, null, 2), 'application/json');
    });

    // Demo 3
    document.getElementById('gasCodePreview').innerHTML = highlightGasCode(GAS_SOURCE_SNIPPET);
    document.getElementById('btnCopyGas').addEventListener('click', function () {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(GAS_SOURCE_SNIPPET).catch(function () {});
      }
      triggerCopyIconReaction(document.getElementById('btnCopyGas'), 'Copied', 'Copy Script');
    });
    document.getElementById('simPreset').addEventListener('change', function (ev) {
      const val = ev.target.value;
      if (val === 'saas') {
        document.getElementById('simInvId').value = 'INV-2026-109';
        document.getElementById('simVendor').value = 'Amazon Web Services EMEA';
        document.getElementById('simAmount').value = '49.20';
      } else if (val === 'dupe') {
        document.getElementById('simInvId').value = 'INV-2026-102';
        document.getElementById('simVendor').value = 'Meta Ads Holiday Test';
        document.getElementById('simAmount').value = '85.00';
      } else if (val === 'unknown') {
        document.getElementById('simInvId').value = 'INV-2026-114';
        document.getElementById('simVendor').value = 'POS DEBIT 9941 MISC SHOP';
        document.getElementById('simAmount').value = '63.00';
      }
    });
    document.getElementById('btnSimSubmit').addEventListener('click', simulateGasSubmit);
    document.getElementById('btnResetGasSim').addEventListener('click', resetGasSim);

    // Demo 4: De-AI UI Fix Before <-> After Toggle
    document.querySelectorAll('.deai-switch-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const mode = btn.getAttribute('data-deai');
        document.querySelectorAll('.deai-switch-btn').forEach(function (b) {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-pressed', String(isActive));
        });
        const beforeEl = document.getElementById('deaiBefore');
        const afterEl = document.getElementById('deaiAfter');
        const statusEl = document.getElementById('deaiStatusTag');
        if (beforeEl) beforeEl.classList.toggle('active', mode === 'before');
        if (afterEl) afterEl.classList.toggle('active', mode !== 'before');
        if (statusEl) {
          statusEl.textContent = mode === 'before' ? 'Viewing: Typical AI Anti-Patterns' : 'Viewing: Playbook-Fixed UI';
          statusEl.className = mode === 'before' ? 'status-tag status-warn' : 'status-tag status-ok';
        }
      });
    });

    // Copy email CTA with Icons That React micro-interaction
    const copyBtn = document.getElementById('btnCopyEmail');
    const feedback = document.getElementById('copyEmailFeedback');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        const val = copyBtn.getAttribute('data-copy-value') || '';
        triggerCopyIconReaction(copyBtn, 'Copied', 'Copy Email');
        if (navigator.clipboard && val) {
          navigator.clipboard.writeText(val).then(function () {
            feedback.textContent = 'Copied to clipboard: ' + val;
          }).catch(function () {
            feedback.textContent = 'Email: ' + val;
          });
        } else {
          feedback.textContent = 'Email: ' + val;
        }
      });
    }

    // Initial render of live demos (no initial roll animation)
    runCsvCleaner(false);
    runInvoiceParser();
    resetGasSim();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
