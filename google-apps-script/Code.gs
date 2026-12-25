/**
 * Urvashi Jewellers → Google Sheet order webhook
 *
 * Sheet: https://docs.google.com/spreadsheets/d/1G6wUnst-UxCfzB-BR3lt0hDyGTz4VacP0_YAMTedueg/edit
 *
 * Setup:
 * 1. Open that Google Sheet
 * 2. Extensions → Apps Script
 * 3. Delete any default code and paste this entire file
 * 4. Save → Deploy → New deployment → type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL into:
 *    - local .env → GOOGLE_SHEETS_WEBHOOK_URL
 *    - Vercel → Project Settings → Environment Variables → same name
 * 6. Redeploy the site (or restart local API)
 *
 * Optional: select setupHeaders and click Run once to create the Orders tab + headers.
 */

const SPREADSHEET_ID = '1G6wUnst-UxCfzB-BR3lt0hDyGTz4VacP0_YAMTedueg'
const SHEET_NAME = 'Orders'

const HEADERS = [
  'Timestamp',
  'Order ID',
  'Full Name',
  'Email',
  'Phone',
  'Address',
  'City',
  'Zip',
  'Payment Method',
  'Items',
  'Item Count',
  'Subtotal',
  'GST',
  'Total',
]

function getSpreadsheet_() {
  try {
    return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID)
  } catch (e) {
    return SpreadsheetApp.openById(SPREADSHEET_ID)
  }
}

function ensureSheet_() {
  const ss = getSpreadsheet_()
  let sheet = ss.getSheetByName(SHEET_NAME)
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME)
  }

  const firstCell = sheet.getRange(1, 1).getValue()
  if (!firstCell) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    sheet.setFrozenRows(1)
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold')
  }
  return sheet
}

/** Run this once from the Apps Script editor to create headers. */
function setupHeaders() {
  ensureSheet_()
}

function doPost(e) {
  try {
    const order = JSON.parse(e.postData.contents || '{}')
    const customer = order.customer || {}
    const totals = order.totals || {}
    const items = Array.isArray(order.items) ? order.items : []

    const itemsText = items
      .map(function (item) {
        return (
          (item.name || '') +
          ' | qty ' +
          (item.qty || 1) +
          ' | size ' +
          (item.size || '') +
          ' | ' +
          (item.material || '') +
          ' | ₹' +
          (item.lineTotal || item.price || 0)
        )
      })
      .join('\n')

    const sheet = ensureSheet_()
    sheet.appendRow([
      order.createdAt || new Date().toISOString(),
      order.id || '',
      customer.fullName || '',
      customer.email || '',
      customer.phone || '',
      customer.address || '',
      customer.city || '',
      customer.zip || '',
      customer.paymentMethod || '',
      itemsText,
      totals.itemCount || items.length,
      totals.subtotal || 0,
      totals.gst || 0,
      totals.total || 0,
    ])

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
      ContentService.MimeType.JSON,
    )
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) }),
    ).setMimeType(ContentService.MimeType.JSON)
  }
}

function doGet() {
  return ContentService.createTextOutput('Urvashi Jewellers order webhook is live')
}
