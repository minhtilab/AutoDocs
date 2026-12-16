import { BorderStyle, Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import Docxtemplater from 'docxtemplater';
import JSZip from 'jszip';
import PizZip from 'pizzip';
import { assertSafeOoxmlEntries, inspectZipCentralDirectory, isSafeHeaderKey } from '../../core/sec-guards.js';
import { el } from '../../core/ui.js';
import { rowsToCsvString } from './spreadsheet-io.js';

function sanitizeFilePart(str) {
  return (
    String(str || 'Document')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48) || 'Document'
  );
}

function makeTableRow(label, value) {
  const border = { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' };
  const borders = { top: border, bottom: border, left: border, right: border };
  return new TableRow({
    children: [
      new TableCell({
        width: { size: 32, type: WidthType.PERCENTAGE },
        borders,
        children: [new Paragraph({ children: [new TextRun({ text: label, bold: true, size: 21 })] })],
      }),
      new TableCell({
        width: { size: 68, type: WidthType.PERCENTAGE },
        borders,
        children: [new Paragraph({ children: [new TextRun({ text: String(value ?? '—'), size: 21 })] })],
      }),
    ],
  });
}

export async function buildFormattedDocxBlob(row, meta) {
  const entries = Object.entries(row).filter(([k]) => isSafeHeaderKey(k));
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [new TextRun({ text: meta.docHeading || 'OFFICIAL DOCUMENT', bold: true, size: 28, color: '0F172A' })],
          }),
          new Paragraph({
            spacing: { after: 220 },
            children: [new TextRun({ text: `${meta.issuer || 'MinhTiLab AutoDocs'} • Ref: ${row.Doc_ID || 'N/A'}`, size: 19, color: '475569' })],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: entries.map(([k, v]) => makeTableRow(k.replace(/_/g, ' '), v)),
          }),
          new Paragraph({
            spacing: { before: 280 },
            children: [
              new TextRun({
                text: 'Generated 100% locally in browser memory via docs.minhtilab.com (Zero Server Storage).',
                italics: true,
                size: 17,
                color: '64748B',
              }),
            ],
          }),
        ],
      },
    ],
  });
  return Packer.toBlob(doc);
}

export async function buildStarterTemplateDocxBlob() {
  const fields = ['Doc_ID', 'Client_Name', 'Company', 'Email', 'Service_Scope', 'Subtotal', 'Tax', 'Total_Amount', 'Valid_Until', 'Notes'];
  const placeholderRow = {};
  fields.forEach((f) => {
    placeholderRow[f] = `{${f}}`;
  });
  return buildFormattedDocxBlob(placeholderRow, {
    docHeading: 'CUSTOM WORD TEMPLATE ({Doc_ID})',
    issuer: 'Edit freely in Microsoft Word — keep {Field_Name} tags intact',
  });
}

export function validateCustomDocxTemplate(templateArrayBuffer) {
  inspectZipCentralDirectory(templateArrayBuffer);
  const pzip = new PizZip(templateArrayBuffer);
  const entries = Object.keys(pzip.files)
    .filter((n) => !pzip.files[n].dir)
    .map((n) => [n, () => pzip.files[n].asText()]);
  assertSafeOoxmlEntries(entries, 'docx');
}

export function mergeCustomDocxTemplate(templateArrayBuffer, row) {
  validateCustomDocxTemplate(templateArrayBuffer);
  const pzip = new PizZip(templateArrayBuffer);
  const doc = new Docxtemplater(pzip, { paragraphLoop: true, linebreaks: true });
  doc.render(row);
  return doc.getZip().generate({
    type: 'uint8array',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

export async function generateBatchDocxZip({ rows, customTemplateBuffer = null, meta = {} }) {
  if (customTemplateBuffer) validateCustomDocxTemplate(customTemplateBuffer);
  const zip = new JSZip();
  const usedNames = new Map();

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const idPart = sanitizeFilePart(row.Doc_ID || `Row_${i + 1}`);
    const namePart = sanitizeFilePart(row.Company || row.Supplier || row.Client_Name || row.Guest_Group || 'Client');
    const baseName = `${idPart}_${namePart}`;
    const count = (usedNames.get(baseName) || 0) + 1;
    usedNames.set(baseName, count);
    const filename = count === 1 ? `${baseName}.docx` : `${baseName}_${count}.docx`;

    if (customTemplateBuffer) {
      const mergedBytes = mergeCustomDocxTemplate(customTemplateBuffer, row);
      zip.file(filename, mergedBytes);
    } else {
      const blob = await buildFormattedDocxBlob(row, meta);
      zip.file(filename, await blob.arrayBuffer());
    }
  }
  zip.file('00_Batch_Manifest_Summary.csv', '\uFEFF' + rowsToCsvString(rows));
  return zip.generateAsync({ type: 'blob' });
}

export function renderCleanPrintDom(printRoot, row, meta = {}) {
  if (!printRoot || !row) return;
  const tbody = el(
    'tbody',
    {},
    Object.entries(row)
      .filter(([k]) => isSafeHeaderKey(k))
      .map(([k, v]) => el('tr', {}, [el('th', { text: k.replace(/_/g, ' ') }), el('td', { text: String(v ?? '') })]))
  );
  const docNode = el('div', { className: 'print-doc' }, [
    el('h1', { text: meta.docHeading || 'OFFICIAL DOCUMENT' }),
    el('div', { className: 'print-meta' }, [
      `${meta.issuer || 'MinhTiLab AutoDocs'} • Reference: `,
      el('strong', { text: String(row.Doc_ID ?? '') }),
    ]),
    el('table', {}, [tbody]),
    el('p', { className: 'print-sig', text: 'Authorized Signature / Confirmation Stamp: ____________________________' }),
  ]);
  printRoot.replaceChildren(docNode);
}

export function printCleanPdfForRow(row, meta = {}) {
  const printRoot = typeof document !== 'undefined' ? document.getElementById('print-root') : null;
  if (!printRoot) return;
  renderCleanPrintDom(printRoot, row, meta);
  if (typeof window !== 'undefined' && typeof window.print === 'function') window.print();
}
