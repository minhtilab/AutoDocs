import { jsLit } from '../../core/sec-guards.js';

export const BOM_OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets.currentonly',
  'https://www.googleapis.com/auth/gmail.compose',
];

export function buildBomSheetsAppsScript({
  stockTab = 'Stock_Levels',
  bomTab = 'Kit_BOM',
  ledgerTab = 'Stock_Ledger',
}) {
  return `/**
 * @OnlyCurrentDoc
 * MinhTiLab AutoDocs — Multi-Warehouse BOM & Supplier PO Engine for Google Sheets (V8)
 * Replaces $45/seat Airtable subscriptions using concurrent-safe LockService + Gmail PO Drafts.
 */
const BOM_CFG = {
  STOCK_TAB: ${jsLit(stockTab)},
  BOM_TAB: ${jsLit(bomTab)},
  LEDGER_TAB: ${jsLit(ledgerTab)},
};

function safeCell_(v) {
  if (typeof v === 'number' && isFinite(v)) return v;
  const s = String(v == null ? '' : v);
  return /^[\\s]*[=+\\-@|\\t\\r]/.test(s) && !/^-\\d+(?:\\.\\d+)?$/.test(s.trim()) ? "'" + s : s;
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('MinhTiLab BOM Inventory')
    .addItem('Fulfill Kit Order & Deduct Child SKUs', 'promptFulfillKit')
    .addItem('Scan Low Stock & Draft Supplier POs in Gmail', 'draftLowStockPurchaseOrders')
    .addToUi();
}

function fulfillKitTransaction(warehouse, kitId, orderQty, orderRef) {
  const lock = LockService.getDocumentLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const stockSheet = ss.getSheetByName(BOM_CFG.STOCK_TAB);
    const bomSheet = ss.getSheetByName(BOM_CFG.BOM_TAB);
    const ledgerSheet = ss.getSheetByName(BOM_CFG.LEDGER_TAB);

    const bomRows = bomSheet.getDataRange().getValues().slice(1)
      .filter((r) => String(r[0]) === kitId);
    if (!bomRows.length) throw new Error('Kit ID not found in ' + BOM_CFG.BOM_TAB);

    const stockData = stockSheet.getDataRange().getValues();
    const updates = [];

    bomRows.forEach((bom) => {
      const childSku = String(bom[1]);
      const requiredQty = Number(bom[2]) * Number(orderQty);
      const rowIdx = stockData.findIndex((s, i) => i > 0 && s[0] === warehouse && s[1] === childSku);
      if (rowIdx === -1) throw new Error('Missing SKU ' + childSku + ' in warehouse ' + warehouse);
      const currentOnHand = Number(stockData[rowIdx][3]);
      if (currentOnHand < requiredQty) {
        throw new Error('Insufficient stock for ' + childSku + ' in ' + warehouse);
      }
      updates.push({ rowIdx, childSku, requiredQty, nextQty: currentOnHand - requiredQty });
    });

    const ts = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
    updates.forEach((u) => {
      stockSheet.getRange(u.rowIdx + 1, 4).setValue(u.nextQty);
      ledgerSheet.appendRow([
        ts,
        safeCell_(warehouse),
        'KIT_SALE',
        safeCell_(kitId + ' x' + orderQty),
        safeCell_(u.childSku),
        -u.requiredQty,
        u.nextQty,
        safeCell_(orderRef || ''),
      ]);
    });
  } finally {
    lock.releaseLock();
  }
}

function draftLowStockPurchaseOrders() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ss.getSheetByName(BOM_CFG.STOCK_TAB).getDataRange().getValues().slice(1);
  let drafted = 0;
  rows.forEach((r) => {
    const [wh, sku, name, onHand, reorderPt, reorderQty, unitCost, supplierEmail] = r;
    if (Number(onHand) <= Number(reorderPt) && supplierEmail) {
      const subject = '[PO REPLENISHMENT] ' + sku + ' -> ' + wh + ' Warehouse';
      const body = 'Hello,\\nPlease prepare ' + reorderQty + ' units of ' + sku + ' (' + name + ') for ' + wh + '.\\nCurrent stock: ' + onHand + '. Est unit price: $' + unitCost + '.';
      GmailApp.createDraft(String(supplierEmail).trim(), subject, body);
      drafted++;
    }
  });
  ss.toast('Created ' + drafted + ' Supplier PO drafts in your Gmail Drafts folder.');
}`;
}
