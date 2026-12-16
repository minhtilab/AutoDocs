import { iconEl } from '../../core/icons.js';
import { formatFieldLabel, t } from '../../core/i18n.js';
import { isSafeHeaderKey } from '../../core/sec-guards.js';
import { buildGmailComposeUrl, el, iconBtn } from '../../core/ui.js';

const WIDE_KEYS = new Set(['Service_Scope', 'Service_Details', 'Notes', 'Ops_Notes']);

function buildDraftHref(row) {
  const party = row.Client_Name || row.Guest_Group || '';
  const partner = row.Company || row.Supplier || '';
  const scope = row.Service_Scope || row.Service_Details || '';
  const total = row.Total_Amount || row.Settlement || '';
  return buildGmailComposeUrl({
    to: row.Email || '',
    subject: `[${row.Doc_ID || 'Doc'}] ${partner || party}`,
    body: `Dear ${party || 'Partner'},\n\nPlease review ${row.Doc_ID || ''} (${scope}).\nAmount / Status: ${total}\n\nBest regards,`,
  });
}

function triggerSafePrint(row, meta = {}) {
  const printRoot = typeof document !== 'undefined' ? document.getElementById('print-root') : null;
  if (!printRoot) return;
  const tbody = el(
    'tbody',
    {},
    Object.entries(row)
      .filter(([k]) => isSafeHeaderKey(k))
      .map(([k, v]) => el('tr', {}, [el('th', { text: k.replace(/_/g, ' ') }), el('td', { text: String(v ?? '') })]))
  );
  printRoot.replaceChildren(
    el('div', { className: 'print-doc' }, [
      el('h1', { text: meta.docHeading || 'OFFICIAL DOCUMENT' }),
      el('div', { className: 'print-meta' }, [
        `${meta.issuer || 'MinhTiLab AutoDocs'} • Reference: `,
        el('strong', { text: String(row.Doc_ID ?? '') }),
      ]),
      el('table', {}, [tbody]),
      el('p', { className: 'print-sig', text: 'Authorized Signature / Confirmation Stamp: ____________________________' }),
    ])
  );
  if (typeof window !== 'undefined' && typeof window.print === 'function') window.print();
}

export function renderEditablePaperSheet({ row, meta, onLiveFieldInput, onFieldCommit }) {
  if (!row) return el('div');
  const entries = Object.entries(row).filter(([k]) => isSafeHeaderKey(k));

  const docIdNode = el('div', { className: 'paper-docid', text: row.Doc_ID || '' });
  const gmailBtn = el(
    'a',
    {
      className: 'btn sm primary',
      href: buildDraftHref(row),
      target: '_blank',
      rel: 'noopener noreferrer',
    },
    [iconEl('mail', 13), el('span', { text: t('gmailDraft') })]
  );

  function handleLiveEdit(k, val) {
    row[k] = val;
    if (k === 'Doc_ID') docIdNode.textContent = val;
    gmailBtn.setAttribute('href', buildDraftHref(row));
    onLiveFieldInput?.(k, val);
  }

  return el('div', { className: 'card no-mb' }, [
    el('div', { className: 'card-title-row' }, [
      el('h2', { className: 'card-title', text: t('liveSheet') }),
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'printer',
          label: t('printPdf'),
          className: 'btn sm',
          onClick: () => triggerSafePrint(row, meta),
        }),
        gmailBtn,
      ]),
    ]),
    el('div', { className: 'paper-sheet' }, [
      el('div', { className: 'paper-head' }, [
        el('div', {}, [
          el('div', { className: 'paper-heading', text: meta.docHeading }),
          el('div', { className: 'paper-issuer', text: meta.issuer }),
        ]),
        docIdNode,
      ]),
      el(
        'div',
        { className: 'paper-grid' },
        entries.map(([k, v]) => {
          const isWide = WIDE_KEYS.has(k) || String(v || '').length > 36;
          return el('label', { className: `paper-field ${isWide ? 'full-span' : ''}` }, [
            el('span', { className: 'paper-field-label', text: formatFieldLabel(k) }),
            isWide
              ? el(
                  'textarea',
                  {
                    rows: 2,
                    onInput: (e) => handleLiveEdit(k, e.target.value),
                    onChange: () => onFieldCommit?.(),
                  },
                  String(v ?? '')
                )
              : el('input', {
                  value: v ?? '',
                  onInput: (e) => handleLiveEdit(k, e.target.value),
                  onChange: () => onFieldCommit?.(),
                }),
          ]);
        })
      ),
    ]),
  ]);
}
