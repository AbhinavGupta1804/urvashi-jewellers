/**
 * Urvashi Jewellers → Google Sheet order webhook
 *
 * Setup:
 * 1. Create a Google Sheet
 * 2. Extensions → Apps Script
 * 3. Paste this file
 * 4. Deploy → New deployment → Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL into .env as GOOGLE_SHEETS_WEBHOOK_URL
 */

const SHEET_NAME = 'Orders'

function ensureSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  let sheet = ss.getSheetByName(SHEET_NAME)
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME)
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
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
    ])
  }
  return sheet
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
          item.name +
          ' | qty ' +
          item.qty +
          ' | size ' +
          item.size +
          ' | ' +
          item.material +
          ' | ₹' +
          item.lineTotal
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

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true }),
    ).setMimeType(ContentService.MimeType.JSON)
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) }),
    ).setMimeType(ContentService.MimeType.JSON)
  }
}

function doGet() {
  return ContentService.createTextOutput('Urvashi Jewellers order webhook is live')
}
