/**
 * sheets_automation.gs — Production-Ready Google Apps Script Automation
 *
 * Features:
 *  1. Auto-categorizes incoming expense rows into clean expense buckets.
 *  2. Detects & highlights duplicate Invoice IDs across the sheet (non-destructive).
 *  3. Dispatches a structured Slack / Webhook alert on Google Form submission
 *     using Script Properties (zero hardcoded secrets).
 *
 * Setup:
 *  - Extensions -> Apps Script -> paste this file.
 *  - Project Settings -> Script Properties -> add key: SLACK_WEBHOOK_URL
 *  - Triggers -> Add Trigger -> choose "onExpenseFormSubmit" -> Event: "On form submit"
 */

const SHEET_CONFIG = {
  sheetName: 'Expenses_2026',
  colDate: 1,        // Column A
  colInvoiceId: 2,   // Column B
  colVendor: 3,      // Column C
  colAmount: 4,      // Column D
  colCategory: 5,    // Column E (auto-filled)
  colStatus: 6,      // Column F (OK / DUPLICATE_ID / REVIEW)
  duplicateBg: '#FEE2E2',
  reviewBg: '#FEF3C7',
  okBg: '#DCFCE7',
};

const CATEGORY_MAP = [
  { bucket: 'Software & Cloud SaaS', keywords: ['aws', 'hetzner', 'github', 'figma', 'openai', 'workspace', 'adobe', 'cloudflare'] },
  { bucket: 'Payment & Bank Fees', keywords: ['paypal fee', 'stripe fee', 'wire fee', 'bank fee', 'processing fee'] },
  { bucket: 'Advertising & Marketing', keywords: ['meta ads', 'google ads', 'mailchimp', 'campaign', 'linkedin ads'] },
  { bucket: 'Travel & Transport', keywords: ['uber', 'trainline', 'flight', 'rail', 'hotel', 'airport'] },
  { bucket: 'Hardware & Equipment', keywords: ['apple store', 'monitor', 'keyboard', 'mouse', 'dock', 'laptop'] },
  { bucket: 'Legal & Subcontractors', keywords: ['legal', 'contractor', 'upwork', 'contract review', 'solicitor'] },
  { bucket: 'Telecoms & Utilities', keywords: ['vodafone', 'fiber', 'broadband', 'internet', 'mobile'] },
];

/**
 * Adds a custom solo-maintained rescue menu inside Google Sheets.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Expense Automation')
    .addItem('Run Auto-Categorize & Duplicate Scan', 'runFullExpenseCheck')
    .addToUi();
}

/**
 * Classifies a vendor description string into a clean category bucket.
 * @param {string} vendorText
 * @return {string}
 */
function classifyVendor(vendorText) {
  const normalized = String(vendorText || '').trim().toLowerCase();
  for (let i = 0; i < CATEGORY_MAP.length; i += 1) {
    const rule = CATEGORY_MAP[i];
    for (let k = 0; k < rule.keywords.length; k += 1) {
      if (normalized.indexOf(rule.keywords[k]) !== -1) {
        return rule.bucket;
      }
    }
  }
  return 'Uncategorized — Review';
}

/**
 * Scans all data rows: assigns categories, highlights duplicate Invoice IDs,
 * and marks rows requiring manual review.
 */
function runFullExpenseCheck() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_CONFIG.sheetName) || ss.getActiveSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return { processed: 0, duplicates: 0, flagged: 0 };
  }

  const range = sheet.getRange(2, 1, lastRow - 1, 6);
  const values = range.getValues();
  const backgrounds = range.getBackgrounds();

  const seenInvoiceIds = {};
  let duplicates = 0;
  let flagged = 0;

  for (let r = 0; r < values.length; r += 1) {
    const invoiceId = String(values[r][SHEET_CONFIG.colInvoiceId - 1] || '').trim().toUpperCase();
    const vendor = String(values[r][SHEET_CONFIG.colVendor - 1] || '').trim();
    const category = classifyVendor(vendor);

    values[r][SHEET_CONFIG.colCategory - 1] = category;

    let status = 'OK';
    let rowColor = SHEET_CONFIG.okBg;

    if (invoiceId && seenInvoiceIds[invoiceId]) {
      status = 'DUPLICATE_INVOICE_ID';
      rowColor = SHEET_CONFIG.duplicateBg;
      duplicates += 1;
    } else if (category === 'Uncategorized — Review') {
      status = 'NEEDS_REVIEW';
      rowColor = SHEET_CONFIG.reviewBg;
      flagged += 1;
    }

    if (invoiceId) {
      seenInvoiceIds[invoiceId] = true;
    }
    values[r][SHEET_CONFIG.colStatus - 1] = status;
    backgrounds[r][SHEET_CONFIG.colStatus - 1] = rowColor;
  }

  range.setValues(values);
  range.setBackgrounds(backgrounds);

  return { processed: values.length, duplicates: duplicates, flagged: flagged };
}

/**
 * Installable trigger handler for Google Form submissions.
 * Auto-categorizes the new row, checks for duplicate Invoice ID, and posts a webhook alert.
 * @param {Object} e Google Apps Script Form Submit event object
 */
function onExpenseFormSubmit(e) {
  const sheet = (e && e.range) ? e.range.getSheet() : SpreadsheetApp.getActiveSheet();
  const rowIndex = (e && e.range) ? e.range.getRow() : sheet.getLastRow();
  if (rowIndex < 2) return;

  const rowValues = sheet.getRange(rowIndex, 1, 1, 4).getValues()[0];
  const submittedDate = String(rowValues[0] || '');
  const invoiceId = String(rowValues[1] || '').trim().toUpperCase();
  const vendor = String(rowValues[2] || '').trim();
  const amount = Number(rowValues[3] || 0);

  const category = classifyVendor(vendor);
  let isDuplicate = false;

  if (invoiceId && rowIndex > 2) {
    const priorIds = sheet
      .getRange(2, SHEET_CONFIG.colInvoiceId, rowIndex - 2, 1)
      .getValues()
      .map(function (r) { return String(r[0] || '').trim().toUpperCase(); });
    isDuplicate = priorIds.indexOf(invoiceId) !== -1;
  }

  const status = isDuplicate
    ? 'DUPLICATE_INVOICE_ID'
    : (category === 'Uncategorized — Review' ? 'NEEDS_REVIEW' : 'OK');
  const bg = isDuplicate
    ? SHEET_CONFIG.duplicateBg
    : (status === 'NEEDS_REVIEW' ? SHEET_CONFIG.reviewBg : SHEET_CONFIG.okBg);

  sheet.getRange(rowIndex, SHEET_CONFIG.colCategory).setValue(category);
  sheet.getRange(rowIndex, SHEET_CONFIG.colStatus).setValue(status).setBackground(bg);

  sendWebhookAlert({
    event: 'expense_form_submitted',
    row: rowIndex,
    date: submittedDate,
    invoice_id: invoiceId || 'MISSING_ID',
    vendor: vendor,
    amount: Number(amount.toFixed(2)),
    category: category,
    status: status,
  });
}

/**
 * Sends a clean JSON summary to Slack or any Make/n8n/Discord-compatible webhook.
 * Webhook URL is read from Script Properties (SLACK_WEBHOOK_URL).
 * @param {Object} payload
 */
function sendWebhookAlert(payload) {
  const webhookUrl = PropertiesService.getScriptProperties().getProperty('SLACK_WEBHOOK_URL');
  if (!webhookUrl) {
    Logger.log('SLACK_WEBHOOK_URL not configured in Script Properties. Payload skipped: ' + JSON.stringify(payload));
    return;
  }

  const slackBody = {
    text:
      '[' + payload.status + '] Row #' + payload.row + ' — ' +
      payload.vendor + ' (' + payload.invoice_id + ') | Amount: $' +
      payload.amount.toFixed(2) + ' | Category: ' + payload.category,
    metadata: payload,
  };

  UrlFetchApp.fetch(webhookUrl, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(slackBody),
    muteHttpExceptions: true,
  });
}
