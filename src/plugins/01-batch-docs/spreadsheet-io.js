import ExcelJS from 'exceljs';

function parseCsvText(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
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
  const headers = splitLine(lines[0]);
  return lines.slice(1).map((line) => {
    const vals = splitLine(line);
    const obj = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = vals[idx] ?? '';
    });
    return obj;
  });
}

export async function parseSpreadsheetBuffer(arrayBuffer, filename = '') {
  if (filename.toLowerCase().endsWith('.csv')) {
    const text = new TextDecoder('utf-8').decode(arrayBuffer);
    return parseCsvText(text);
  }
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(arrayBuffer);
  const ws = wb.worksheets[0];
  if (!ws) return [];

  const headers = [];
  ws.getRow(1).eachCell({ includeEmpty: true }, (cell, colNumber) => {
    headers[colNumber] = String(cell.text || cell.value || `Col_${colNumber}`).trim();
  });

  const rows = [];
  ws.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const item = {};
    let nonEmpty = false;
    headers.forEach((key, colNumber) => {
      if (!key) return;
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

  const keys = Object.keys(rows[0]);
  ws.columns = keys.map((k) => ({ header: k, key: k, width: Math.max(16, k.length + 6) }));
  ws.getRow(1).font = { bold: true };
  rows.forEach((r) => ws.addRow(r));
  return wb.xlsx.writeBuffer();
}

export function rowsToCsvString(rows) {
  if (!rows.length) return '';
  const keys = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const body = rows.map((r) => keys.map((k) => esc(r[k])).join(','));
  return [keys.map(esc).join(','), ...body].join('\n');
}
