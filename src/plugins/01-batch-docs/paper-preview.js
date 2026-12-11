import { iconEl } from '../../core/icons.js';
import { t } from '../../core/i18n.js';
import { buildGmailComposeUrl, el, iconBtn } from '../../core/ui.js';
import { printCleanPdfForRow } from './docx-engine.js';

const WIDE_KEYS = new Set(['Service_Scope', 'Service_Details', 'Notes', 'Ops_Notes']);

export function renderEditablePaperSheet({ row, meta, onFieldChange }) {
  if (!row) return el('div');
  const entries = Object.entries(row);
  const party = row.Client_Name || row.Guest_Group || '';
  const partner = row.Company || row.Supplier || '';
  const scope = row.Service_Scope || row.Service_Details || '';
  const total = row.Total_Amount || row.Settlement || '';

  return el('div', { className: 'card', style: 'margin-bottom:0;' }, [
    el('div', { className: 'card-title-row' }, [
      el('span', { className: 'card-title', text: t('liveSheet') }),
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'printer',
          label: t('printPdf'),
          className: 'btn sm',
          onClick: () => printCleanPdfForRow(row, meta),
        }),
        el(
          'a',
          {
            className: 'btn sm primary',
            href: buildGmailComposeUrl({
              to: row.Email || '',
              subject: `[${row.Doc_ID || 'Doc'}] ${partner || party}`,
              body: `Dear ${party || 'Partner'},\n\nPlease review ${row.Doc_ID || ''} (${scope}).\nAmount / Status: ${total}\n\nBest regards,`,
            }),
            target: '_blank',
            rel: 'noopener',
          },
          [iconEl('mail', 13), el('span', { text: t('gmailDraft') })]
        ),
      ]),
    ]),
    el('div', { className: 'paper-sheet' }, [
      el(
        'div',
        {
          style:
            'border-bottom:2px solid #09090b;padding-bottom:10px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;',
        },
        [
          el('div', {}, [
            el('div', { style: 'font-size:14.5px;font-weight:800;', text: meta.docHeading }),
            el('div', { style: 'font-size:11.5px;color:#64748b;', text: meta.issuer }),
          ]),
          el('div', { style: 'font-family:var(--font-mono);font-size:12px;font-weight:700;', text: row.Doc_ID || '' }),
        ]
      ),
      el(
        'div',
        { className: 'paper-grid' },
        entries.map(([k, v]) => {
          const isWide = WIDE_KEYS.has(k) || String(v || '').length > 36;
          return el('div', { className: `paper-field ${isWide ? 'full-span' : ''}` }, [
            el('label', { text: k.replace(/_/g, ' ') }),
            isWide
              ? el('textarea', {
                  rows: 2,
                  onChange: (e) => onFieldChange(k, e.target.value),
                }, String(v ?? ''))
              : el('input', {
                  value: v ?? '',
                  onChange: (e) => onFieldChange(k, e.target.value),
                }),
          ]);
        })
      ),
    ]),
  ]);
}
