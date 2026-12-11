import { iconEl } from '../../core/icons.js';
import { t } from '../../core/i18n.js';
import { buildGmailComposeUrl, el } from '../../core/ui.js';
import { buildSupplierPoDraft } from './engine.js';

export function renderBomTables({ selectedWh, whRows, activeKit, ledger }) {
  const stockCard = el('div', { className: 'card' }, [
    el('div', { className: 'card-title-row' }, [
      el('span', { className: 'card-title', text: `${selectedWh} — ${t('stockTitle')}` }),
    ]),
    el('div', { className: 'table-wrap' }, [
      el('table', { className: 'data-table responsive-cards' }, [
        el('thead', {}, [
          el('tr', {}, [
            el('th', { text: 'SKU' }),
            el('th', { text: 'Component' }),
            el('th', { text: 'BOM' }),
            el('th', { text: 'Stock' }),
            el('th', { text: 'Min' }),
            el('th', { text: 'Status / PO' }),
          ]),
        ]),
        el('tbody', {}, whRows.map((item) => {
          const low = item.onHand <= item.reorderPoint;
          const req = activeKit.components.find((c) => c.sku === item.sku);
          const po = buildSupplierPoDraft(item);
          return el('tr', {}, [
            el('td', { 'data-label': 'SKU', className: 'nowrap', style: 'font-family:var(--font-mono);font-weight:600;', text: item.sku }),
            el('td', { 'data-label': 'Component', text: item.name }),
            el('td', { 'data-label': 'BOM', className: 'nowrap', text: req ? `${req.qty}x` : '—' }),
            el('td', { 'data-label': 'Stock', className: 'nowrap', style: 'font-weight:700;', text: String(item.onHand) }),
            el('td', { 'data-label': 'Min', className: 'nowrap', text: String(item.reorderPoint) }),
            el('td', { 'data-label': 'Status', className: 'nowrap' }, [
              low
                ? el('div', { className: 'btn-row', style: 'flex-wrap:nowrap;' }, [
                    el('span', { className: 'badge rose', text: `${t('low')} (+${item.reorderQty})` }),
                    el(
                      'a',
                      { className: 'btn sm primary', href: buildGmailComposeUrl(po), target: '_blank', rel: 'noopener' },
                      [iconEl('mail', 12), el('span', { text: t('draftPo') })]
                    ),
                  ])
                : el('span', { className: 'badge ok', text: t('healthy') }),
            ]),
          ]);
        })),
      ]),
    ]),
  ]);

  const ledgerCard = el('div', { className: 'card', style: 'margin-bottom:0;' }, [
    el('div', { className: 'card-title-row' }, [
      el('span', { className: 'card-title', text: t('ledgerTitle') }),
    ]),
    el('div', { className: 'table-wrap' }, [
      el('table', { className: 'data-table responsive-cards' }, [
        el('thead', {}, [
          el('tr', {}, [el('th', { text: 'Time' }), el('th', { text: 'Hub' }), el('th', { text: 'Event' }), el('th', { text: 'Details' })]),
        ]),
        el('tbody', {}, ledger.slice(0, 6).map((l) =>
          el('tr', {}, [
            el('td', { 'data-label': 'Time', className: 'nowrap', style: 'font-family:var(--font-mono);', text: l.ts }),
            el('td', { 'data-label': 'Hub', className: 'nowrap', text: l.warehouse }),
            el('td', { 'data-label': 'Event', className: 'nowrap', style: 'font-weight:600;', text: l.action }),
            el('td', { 'data-label': 'Details', text: l.details }),
          ])
        )),
      ]),
    ]),
  ]);

  const wrap = el('div');
  wrap.append(stockCard, ledgerCard);
  return wrap;
}
