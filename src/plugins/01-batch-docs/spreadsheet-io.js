import ExcelJS from 'exceljs';
import PizZip from 'pizzip';
import {
  assertSafeOoxmlEntries,
  inspectZipCentralDirectory,
  isSafeHeaderKey,
  MAX_UPLOAD_BYTES,
  safeSheetCell,
} from '../../core/sec-guards.js';

function assertSafeXlsxBuffer(arrayBuffer) {
  inspectZipCentralDirectory(arrayBuffer);
  const pzip = new PizZip(arrayBuffer);
  const entries = Object.keys(pzip.files)
    .filter((n) => !pzip.files[n].dir)
    .map((n) => [n, () => pzip.files[n].asText()]);
  assertSafeOoxmlEntries(entries, 'xlsx');
}

function parseCsvText(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  if (lines.length > 10001) throw new Error('CSV exceeds 10,000 rows safety limit.');
  const splitLine = (line) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  const headers = splitLine(lines[0]).map((h, i) => (isSafeHeaderKey(h) ? h : `Col_${i + 1}`));
  return lines.slice(1).map((line) => {
    const vals = splitLine(line);
    const obj = {};
    headers.forEach((h, idx) => {
      if (isSafeHeaderKey(h)) obj[h] = vals[idx] ?? '';
    });
    return obj;
  });
}

export async function parseSpreadsheetBuffer(arrayBuffer, filename = '') {
  const byteLen = arrayBuffer?.byteLength ?? 0;
  if (byteLen > MAX_UPLOAD_BYTES) throw new Error('Spreadsheet exceeds 15 MB upload limit.');
  if (filename.toLowerCase().endsWith('.csv')) {
    const text = new TextDecoder('utf-8').decode(arrayBuffer);
    return parseCsvText(text);
  }
  assertSafeXlsxBuffer(arrayBuffer);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(arrayBuffer);
  const ws = wb.worksheets[0];
  if (!ws) return [];

  const headers = [];
  ws.getRow(1).eachCell({ includeEmpty: true }, (cell, colNumber) => {
    const rawKey = String(cell.text || cell.value || `Col_${colNumber}`).trim();
    headers[colNumber] = isSafeHeaderKey(rawKey) ? rawKey : `Col_${colNumber}`;
  });

  const rows = [];
  ws.eachRow((row, rowNumber) => {
    if (rowNumber === 1 || rows.length >= 10000) return;
    const item = {};
    let nonEmpty = false;
    headers.forEach((key, colNumber) => {
      if (!isSafeHeaderKey(key)) return;
      const cell = row.getCell(colNumber);
      const val = cell.text ?? (cell.value !== null && cell.value !== undefined ? String(cell.value) : '');
      item[key] = String(val).trim();
      if (item[key]) nonEmpty = true;
    });
    if (nonEmpty) rows.push(item);
  });
  return rows;
}

export async function exportRowsToXlsxBuffer(rows, sheetName = 'BatchData') {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheetName);
  if (!rows.length) return wb.xlsx.writeBuffer();

  const keys = Object.keys(rows[0]).filter(isSafeHeaderKey);
  ws.columns = keys.map((k) => ({ header: safeSheetCell(k), key: k, width: Math.max(16, k.length + 6) }));
  ws.getRow(1).font = { bold: true };
  rows.forEach((r) => {
    const safeRow = {};
    keys.forEach((k) => { safeRow[k] = safeSheetCell(r[k]); });
    ws.addRow(safeRow);
  });
  return wb.xlsx.writeBuffer();
}

export function rowsToCsvString(rows) {
  if (!rows.length) return '';
  const keys = Object.keys(rows[0]).filter(isSafeHeaderKey);
  const esc = (v) => `"${String(safeSheetCell(v ?? '')).replace(/"/g, '""')}"`;
  const body = rows.map((r) => keys.map((k) => esc(r[k])).join(','));
  return [keys.map(esc).join(','), ...body].join('\n');
}
