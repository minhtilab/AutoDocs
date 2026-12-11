import { iconEl } from '../../core/icons.js';
import { buildGmailComposeUrl, el, iconBtn } from '../../core/ui.js';
import { printCleanPdfForRow } from './docx-engine.js';

export function renderLivePaperPreview(row, meta) {
  if (!row) return el('div');
  const entries = Object.entries(row);

  return el('div', { className: 'card' }, [
    el('div', { className: 'plugin-header', style: 'margin-bottom:12px;' }, [
      el('div', {}, [
        el('span', { className: 'badge ok', text: 'Live Document Preview (Updates As You Type)' }),
        el('h3', { style: 'margin:6px 0 0;font-size:15px;', text: `${row.Doc_ID || 'DOC'} — ${row.Company || row.Client_Name || ''}` }),
      ]),
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'printer',
          label: 'Print / Save A4 PDF',
          className: 'btn sm',
          onClick: () => printCleanPdfForRow(row, meta),
        }),
        el(
          'a',
          {
            className: 'btn sm primary',
            href: buildGmailComposeUrl({
              to: row.Email || '',
              subject: `[${row.Doc_ID || 'Doc'}] ${row.Company || row.Client_Name || ''}`,
              body: `Dear ${row.Client_Name || 'Partner'},\n\nPlease review ${row.Doc_ID || ''} (${row.Service_Scope || ''}).\nTotal / Status: ${row.Total_Amount || ''}\nDate: ${row.Valid_Until || ''}\n\nBest regards,`,
            }),
            target: '_blank',
            rel: 'noopener',
          },
          [iconEl('mail', 14), el('span', { text: 'Open Gmail Draft' })]
        ),
      ]),
    ]),
    el('div', { className: 'paper-preview' }, [
      el('div', { style: 'border-bottom:2px solid #0f172a;padding-bottom:10px;margin-bottom:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;' }, [
        el('div', {}, [
          el('div', { style: 'font-size:16px;font-weight:800;letter-spacing:-0.01em;', text: meta.docHeading || 'OFFICIAL DOCUMENT' }),
          el('div', { style: 'font-size:12px;color:#475569;', text: meta.issuer || 'MinhTiLab AutoDocs' }),
        ]),
        el('div', { style: 'font-family:var(--font-mono);font-size:12px;font-weight:700;', text: `REF: ${row.Doc_ID || '—'}` }),
      ]),
      el(
        'div',
        { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;' },
        entries.map(([k, v]) =>
          el('div', { style: 'padding:7px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;' }, [
            el('div', { style: 'font-size:10.5px;font-weight:700;color:#64748b;text-transform:uppercase;', text: k.replace(/_/g, ' ') }),
            el('div', { style: 'font-size:13px;color:#0f172a;margin-top:2px;word-break:break-word;', text: String(v || '—') }),
          ])
        )
      ),
    ]),
  ]);
}
