import { t } from '../../core/i18n.js';
import { el, iconBtn, showToast } from '../../core/ui.js';

export function renderBatchRecordList({
  rows,
  selectedIdx,
  summaryCols,
  customTemplateName,
  onSelect,
  onDeleteRow,
  onUndoRow,
}) {
  const [idKey, partyKey, partnerKey, totalKey] =
    rows.length && rows[0][summaryCols[1]] !== undefined ? summaryCols : Object.keys(rows[0] || {});

  const activeDomRefs = {};
  const listItems = el(
    'div',
    { className: 'record-list' },
    rows.map((r, idx) => {
      const idSpan = el('span', { className: 'record-id', text: r[idKey] || '—' });
      const totalSpan = el('span', { className: 'badge', text: r[totalKey] || '—' });
      const partyDiv = el('div', { className: 'record-party', text: r[partyKey] || '—' });
      const partnerDiv = el('div', { className: 'record-partner', text: r[partnerKey] || '' });
      if (idx === selectedIdx) {
        activeDomRefs[idKey] = idSpan;
        activeDomRefs[totalKey] = totalSpan;
        activeDomRefs[partyKey] = partyDiv;
        activeDomRefs[partnerKey] = partnerDiv;
      }
      return el('div', { className: `record-row ${idx === selectedIdx ? 'active' : ''}` }, [
        el(
          'button',
          {
            type: 'button',
            className: 'record-select-btn',
            onClick: () => onSelect(idx),
          },
          [el('div', { className: 'record-top' }, [idSpan, totalSpan]), partyDiv, partnerDiv]
        ),
        rows.length > 1
          ? iconBtn({
              icon: 'trash',
              ariaLabel: `${t('deleteItem')}: ${r[idKey] || idx + 1}`,
              title: t('deleteItem'),
              className: 'btn sm ghost',
              size: 12,
              onClick: async (ev) => {
                ev.stopPropagation();
                const removed = structuredClone(rows[idx]);
                await onDeleteRow(idx);
                showToast(t('deletedToast'), {
                  label: t('undoBtn'),
                  onClick: () => onUndoRow(idx, removed),
                });
              },
            })
          : null,
      ]);
    })
  );

  const card = el('div', { className: 'card no-mb' }, [
    el('div', { className: 'card-title-row' }, [
      el('h2', { className: 'card-title', text: `${t('recordsList')} (${rows.length})` }),
      customTemplateName ? el('span', { className: 'badge ok', text: customTemplateName }) : null,
    ]),
    customTemplateName ? el('p', { className: 'record-partner', text: t('tplHint') }) : null,
    listItems,
  ]);

  return { card, activeDomRefs };
}
