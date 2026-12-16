import { iconEl } from '../../core/icons.js';
import { t } from '../../core/i18n.js';
import { buildGmailComposeUrl, el } from '../../core/ui.js';
import { buildSupplierPoDraft } from './engine.js';

export function renderBomTables({ selectedWh, whRows, activeKit, ledger }) {
  const stockCard = el('div', { className: 'card' }, [
    el('div', { className: 'card-title-row' }, [
      el('h2', { className: 'card-title', text: `${selectedWh} — ${t('stockTitle')}` }),
    ]),
    el('div', { className: 'table-wrap' }, [
      el('table', { className: 'data-table responsive-cards' }, [
        el('thead', {}, [
          el('tr', {}, [
            el('th', { text: t('thSku') }),
            el('th', { text: t('thComp') }),
            el('th', { text: t('thBom') }),
            el('th', { text: t('thStock') }),
            el('th', { text: t('thMin') }),
            el('th', { text: t('thStatusPo') }),
          ]),
        ]),
        el('tbody', {}, whRows.map((item) => {
          const low = item.onHand <= item.reorderPoint;
          const req = activeKit.components.find((c) => c.sku === item.sku);
          const po = buildSupplierPoDraft(item);
          return el('tr', {}, [
            el('td', { 'data-label': t('thSku'), className: 'nowrap mono-cell', text: item.sku }),
            el('td', { 'data-label': t('thComp'), text: item.name }),
            el('td', { 'data-label': t('thBom'), className: 'nowrap', text: req ? `${req.qty}x` : '—' }),
            el('td', { 'data-label': t('thStock'), className: 'nowrap strong-cell', text: String(item.onHand) }),
            el('td', { 'data-label': t('thMin'), className: 'nowrap', text: String(item.reorderPoint) }),
            el('td', { 'data-label': t('thStatusPo'), className: 'nowrap' }, [
              low
                ? el('div', { className: 'btn-row' }, [
                    el('span', { className: 'badge rose', text: `${t('low')} (+${item.reorderQty})` }),
                    el(
                      'a',
                      { className: 'btn sm primary', href: buildGmailComposeUrl(po), target: '_blank', rel: 'noopener noreferrer' },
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

  const ledgerCard = el('div', { className: 'card no-mb' }, [
    el('div', { className: 'card-title-row' }, [
      el('h2', { className: 'card-title', text: t('ledgerTitle') }),
    ]),
    el('div', { className: 'table-wrap' }, [
      el('table', { className: 'data-table responsive-cards' }, [
        el('thead', {}, [
          el('tr', {}, [
            el('th', { text: t('thTime') }),
            el('th', { text: t('thHub') }),
            el('th', { text: t('thEvent') }),
            el('th', { text: t('thDetails') }),
          ]),
        ]),
        el('tbody', {}, ledger.slice(0, 6).map((l) =>
          el('tr', {}, [
            el('td', { 'data-label': t('thTime'), className: 'nowrap mono-cell', text: l.ts }),
            el('td', { 'data-label': t('thHub'), className: 'nowrap', text: l.warehouse }),
            el('td', { 'data-label': t('thEvent'), className: 'nowrap strong-cell', text: l.action }),
            el('td', { 'data-label': t('thDetails'), text: l.details }),
          ])
        )),
      ]),
    ]),
  ]);

  const wrap = el('div');
  wrap.append(stockCard, ledgerCard);
  return wrap;
}
