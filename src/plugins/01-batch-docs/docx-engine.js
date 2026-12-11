import { BorderStyle, Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import Docxtemplater from 'docxtemplater';
import JSZip from 'jszip';
import PizZip from 'pizzip';
import { rowsToCsvString } from './spreadsheet-io.js';

function sanitizeFilePart(str) {
  return String(str || 'Document')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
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
  const entries = Object.entries(row);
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

export function mergeCustomDocxTemplate(templateArrayBuffer, row) {
  const pzip = new PizZip(templateArrayBuffer);
  const doc = new Docxtemplater(pzip, { paragraphLoop: true, linebreaks: true });
  doc.render(row);
  return doc.getZip().generate({
    type: 'uint8array',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

export async function generateBatchDocxZip({ rows, customTemplateBuffer = null, meta = {} }) {
  const zip = new JSZip();
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const idPart = sanitizeFilePart(row.Doc_ID || `Row_${i + 1}`);
    const namePart = sanitizeFilePart(row.Company || row.Client_Name || 'Client');
    const filename = `${idPart}_${namePart}.docx`;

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

export function printCleanPdfForRow(row, meta = {}) {
  const printRoot = document.getElementById('print-root');
  if (!printRoot) return;
  const rowsHtml = Object.entries(row)
    .map(([k, v]) => `<tr><th>${k.replace(/_/g, ' ')}</th><td>${String(v ?? '')}</td></tr>`)
    .join('');
  printRoot.innerHTML = `
    <div class="print-doc">
      <h1>${meta.docHeading || 'OFFICIAL DOCUMENT'}</h1>
      <div class="print-meta">${meta.issuer || 'MinhTiLab AutoDocs'} &bull; Reference: <strong>${row.Doc_ID || ''}</strong></div>
      <table><tbody>${rowsHtml}</tbody></table>
      <p style="margin-top:24px;font-size:11px;color:#475569;">Authorized Signature / Confirmation Stamp: ____________________________</p>
    </div>`;
  window.print();
}
