import { iconEl } from '../../core/icons.js';
import { buildGmailComposeUrl, el } from '../../core/ui.js';
import { buildSupplierPoDraft } from './engine.js';

export function renderBomTables({ selectedWh, whRows, activeKit, ledger }) {
  const stockCard = el('div', { className: 'card' }, [
    el('div', { style: 'font-weight:600;margin-bottom:10px;font-size:13.5px;', text: `${selectedWh} Component Stock & Reorder Thresholds` }),
    el('div', { className: 'table-wrap' }, [
      el('table', { className: 'data-table responsive-cards' }, [
        el('thead', {}, [
          el('tr', {}, [
            el('th', { text: 'Child SKU' }),
            el('th', { text: 'Component Box' }),
            el('th', { text: 'Kit BOM' }),
            el('th', { text: 'On Hand' }),
            el('th', { text: 'Reorder Pt' }),
            el('th', { text: 'Status / Supplier PO' }),
          ]),
        ]),
        el('tbody', {}, whRows.map((item) => {
          const low = item.onHand <= item.reorderPoint;
          const req = activeKit.components.find((c) => c.sku === item.sku);
          const po = buildSupplierPoDraft(item);
          return el('tr', {}, [
            el('td', { 'data-label': 'Child SKU', style: 'font-family:var(--font-mono);font-weight:600;', text: item.sku }),
            el('td', { 'data-label': 'Component', text: item.name }),
            el('td', { 'data-label': 'Kit BOM', text: req ? `${req.qty}x / kit` : '—' }),
            el('td', { 'data-label': 'On Hand', style: 'font-weight:700;', text: String(item.onHand) }),
            el('td', { 'data-label': 'Reorder Pt', text: String(item.reorderPoint) }),
            el('td', { 'data-label': 'Status' }, [
              low
                ? el('div', { className: 'btn-row' }, [
                    el('span', { className: 'badge rose', text: `Low (+${item.reorderQty})` }),
                    el(
                      'a',
                      {
                        className: 'btn sm primary',
                        href: buildGmailComposeUrl(po),
                        target: '_blank',
                        rel: 'noopener',
                      },
                      [iconEl('mail', 13), el('span', { text: 'Draft PO' })]
                    ),
                  ])
                : el('span', { className: 'badge ok', text: 'Healthy' }),
            ]),
          ]);
        })),
      ]),
    ]),
  ]);

  const ledgerCard = el('div', { className: 'card' }, [
    el('div', { style: 'font-weight:600;margin-bottom:8px;font-size:13.5px;', text: 'Immutable Stock Movement Ledger' }),
    el('div', { className: 'table-wrap' }, [
      el('table', { className: 'data-table responsive-cards' }, [
        el('thead', {}, [
          el('tr', {}, [el('th', { text: 'Timestamp' }), el('th', { text: 'Hub' }), el('th', { text: 'Operation' }), el('th', { text: 'Component Audit' })]),
        ]),
        el('tbody', {}, ledger.slice(0, 8).map((l) =>
          el('tr', {}, [
            el('td', { 'data-label': 'Timestamp', style: 'font-family:var(--font-mono);', text: l.ts }),
            el('td', { 'data-label': 'Hub', text: l.warehouse }),
            el('td', { 'data-label': 'Operation', style: 'font-weight:600;', text: l.action }),
            el('td', { 'data-label': 'Audit', text: l.details }),
          ])
        )),
      ]),
    ]),
  ]);

  const wrap = el('div');
  wrap.append(stockCard, ledgerCard);
  return wrap;
}
