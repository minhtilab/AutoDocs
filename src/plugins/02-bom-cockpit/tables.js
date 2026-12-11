import { buildGmailComposeUrl, el } from '../../core/ui.js';
import { buildSupplierPoDraft } from './engine.js';

export function renderBomTables({ selectedWh, whRows, activeKit, ledger }) {
  const stockCard = el('div', { className: 'card' }, [
    el('div', { style: 'font-weight:700;margin-bottom:10px;', text: `${selectedWh} Component Inventory & Automated Reorder Alerts` }),
    el('div', { className: 'table-wrap' }, [
      el('table', { className: 'data-table' }, [
        el('thead', {}, [
          el('tr', {}, [
            el('th', { text: 'Child SKU' }),
            el('th', { text: 'Component Box' }),
            el('th', { text: 'Kit Ratio' }),
            el('th', { text: 'On Hand' }),
            el('th', { text: 'Reorder Pt' }),
            el('th', { text: 'Status / Supplier PO Action' }),
          ]),
        ]),
        el('tbody', {}, whRows.map((item) => {
          const low = item.onHand <= item.reorderPoint;
          const req = activeKit.components.find((c) => c.sku === item.sku);
          const po = buildSupplierPoDraft(item);
          return el('tr', {}, [
            el('td', { style: 'font-family:var(--font-mono);', text: item.sku }),
            el('td', { text: item.name }),
            el('td', { text: req ? `${req.qty}x / kit` : '—' }),
            el('td', { style: 'font-weight:700;', text: String(item.onHand) }),
            el('td', { text: String(item.reorderPoint) }),
            el('td', {}, [
              low
                ? el('div', { className: 'btn-row' }, [
                    el('span', { className: 'badge rose', text: `LOW (Order +${item.reorderQty})` }),
                    el('a', {
                      className: 'btn emerald',
                      style: 'padding:3px 8px;font-size:11px;',
                      href: buildGmailComposeUrl(po),
                      target: '_blank',
                      rel: 'noopener',
                      text: '✉ Draft Supplier PO',
                    }),
                  ])
                : el('span', { className: 'badge emerald', text: 'HEALTHY' }),
            ]),
          ]);
        })),
      ]),
    ]),
  ]);

  const ledgerCard = el('div', { className: 'card' }, [
    el('div', { style: 'font-weight:700;margin-bottom:8px;', text: 'Immutable Stock Movement Ledger (Persisted in Browser IndexedDB)' }),
    el('div', { className: 'table-wrap' }, [
      el('table', { className: 'data-table' }, [
        el('thead', {}, [
          el('tr', {}, [el('th', { text: 'Timestamp' }), el('th', { text: 'Warehouse' }), el('th', { text: 'Event' }), el('th', { text: 'Audit Trail' })]),
        ]),
        el('tbody', {}, ledger.slice(0, 6).map((l) =>
          el('tr', {}, [
            el('td', { style: 'font-family:var(--font-mono);', text: l.ts }),
            el('td', { text: l.warehouse }),
            el('td', { style: 'font-weight:600;', text: l.action }),
            el('td', { text: l.details }),
          ])
        )),
      ]),
    ]),
  ]);

  const wrap = el('div');
  wrap.append(stockCard, ledgerCard);
  return wrap;
}
