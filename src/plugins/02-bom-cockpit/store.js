import Dexie from 'dexie';
import { assertSafeOoxmlEntries, inspectZipCentralDirectory, safeSheetCell } from '../../core/sec-guards.js';
import { INITIAL_KITS, INITIAL_LEDGER, INITIAL_STOCK } from './presets.js';

let db = null;
try {
  if (typeof indexedDB !== 'undefined' && typeof window !== 'undefined' && window.origin !== 'null') {
    db = new Dexie('minhtilab_autodocs_bom_v3');
    db.version(1).stores({ kv: 'key' });
  }
} catch (_) {
  db = null;
}

let memoryFallback = null;

function cloneDefaults() {
  return {
    kits: structuredClone(INITIAL_KITS),
    stock: structuredClone(INITIAL_STOCK),
    ledger: structuredClone(INITIAL_LEDGER),
  };
}

export async function loadWarehouseState() {
  if (!db) {
    if (!memoryFallback) memoryFallback = cloneDefaults();
    return structuredClone(memoryFallback);
  }
  try {
    const saved = await db.kv.get('state');
    if (saved?.value) return saved.value;
    const fresh = cloneDefaults();
    await db.kv.put({ key: 'state', value: fresh });
    return fresh;
  } catch (_) {
    db = null;
    if (!memoryFallback) memoryFallback = cloneDefaults();
    return structuredClone(memoryFallback);
  }
}

export async function saveWarehouseState(state) {
  memoryFallback = structuredClone(state);
  if (db) {
    await db.kv.put({ key: 'state', value: state }).catch(() => { db = null; });
  }
}

export async function resetWarehouseState() {
  const fresh = cloneDefaults();
  await saveWarehouseState(fresh);
  return fresh;
}

export async function exportWarehouseXlsxBuffer(state) {
  const { default: ExcelJS } = await import('exceljs');
  const wb = new ExcelJS.Workbook();
  const wsStock = wb.addWorksheet('Stock_Levels');
  const sKeys = ['warehouse', 'sku', 'name', 'onHand', 'reorderPoint', 'reorderQty', 'unitCost', 'supplierEmail'];
  wsStock.columns = sKeys.map((k) => ({ header: k, key: k, width: 20 }));
  wsStock.getRow(1).font = { bold: true };
  state.stock.forEach((r) => {
    const clean = {};
    sKeys.forEach((k) => { clean[k] = safeSheetCell(r[k]); });
    wsStock.addRow(clean);
  });

  const wsLedger = wb.addWorksheet('Stock_Ledger');
  const lKeys = ['ts', 'warehouse', 'action', 'details'];
  wsLedger.columns = lKeys.map((k) => ({ header: k, key: k, width: 26 }));
  wsLedger.getRow(1).font = { bold: true };
  state.ledger.forEach((r) => {
    const clean = {};
    lKeys.forEach((k) => { clean[k] = safeSheetCell(r[k]); });
    wsLedger.addRow(clean);
  });
  return wb.xlsx.writeBuffer();
}

export async function importWarehouseXlsxBuffer(arrayBuffer, currentState) {
  inspectZipCentralDirectory(arrayBuffer);
  const [{ default: ExcelJS }, { default: PizZip }] = await Promise.all([import('exceljs'), import('pizzip')]);
  const pzip = new PizZip(arrayBuffer);
  const entries = Object.keys(pzip.files)
    .filter((n) => !pzip.files[n].dir)
    .map((n) => [n, () => pzip.files[n].asText()]);
  assertSafeOoxmlEntries(entries, 'xlsx');

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(arrayBuffer);
  const ws = wb.getWorksheet('Stock_Levels') || wb.worksheets[0];
  if (!ws) return currentState;

  const importedStock = [];
  ws.eachRow((row, idx) => {
    if (idx === 1 || importedStock.length >= 5000) return;
    const warehouse = String(row.getCell(1).text || '').trim();
    const sku = String(row.getCell(2).text || '').trim();
    if (!warehouse || !sku) return;
    importedStock.push({
      warehouse,
      sku,
      name: String(row.getCell(3).text || sku).trim(),
      onHand: Number(row.getCell(4).value ?? 0),
      reorderPoint: Number(row.getCell(5).value ?? 10),
      reorderQty: Number(row.getCell(6).value ?? 40),
      unitCost: Number(row.getCell(7).value ?? 20),
      supplierEmail: String(row.getCell(8).text || '').trim(),
    });
  });

  if (!importedStock.length) return currentState;
  const next = {
    ...currentState,
    stock: importedStock,
    ledger: [
      {
        ts: new Date().toISOString().slice(0, 16).replace('T', ' '),
        warehouse: 'ALL',
        action: 'XLSX_IMPORT',
        details: `Imported ${importedStock.length} SKU records`,
      },
      ...currentState.ledger,
    ],
  };
  await saveWarehouseState(next);
  return next;
}
