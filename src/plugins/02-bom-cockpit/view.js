import { pick, t } from '../../core/i18n.js';
import { downloadBlob, el, renderBlueprintBox, showToast } from '../../core/ui.js';
import { buildBomSheetsAppsScript } from './blueprint.js';
import { computeMaxBuildableKits, fulfillKitSale, getLowStockAlerts, receiveRestockForLowItems } from './engine.js';
import manifest from './manifest.js';
import { WAREHOUSES } from './presets.js';
import { exportWarehouseXlsxBuffer, importWarehouseXlsxBuffer, loadWarehouseState, resetWarehouseState, saveWarehouseState } from './store.js';
import { renderBomTables } from './tables.js';

export async function mount(container) {
  let activeTier = 'tier1';
  let selectedWh = 'UK-MAN';
  let selectedKitId = 'KIT-PRO-RACK';
  let state = await loadWarehouseState();

  function render() {
    container.innerHTML = '';
    const alerts = getLowStockAlerts(state.stock, 'ALL');
    const activeKit = state.kits.find((k) => k.kitId === selectedKitId) || state.kits[0];
    const maxKits = computeMaxBuildableKits(state.stock, activeKit, selectedWh);

    const header = el('div', { className: 'plugin-header' }, [
      el('div', {}, [
        el('span', { className: 'badge', text: pick(manifest.badge) }),
        el('h1', { text: pick(manifest.title) }),
        el('p', { text: pick(manifest.subtitle) }),
      ]),
      el('div', { className: 'btn-row' }, [
        el('button', {
          className: 'btn',
          text: '⬇ Export 1-File .XLSX Backup',
          onClick: async () => {
            const buf = await exportWarehouseXlsxBuffer(state);
            downloadBlob(new Blob([buf]), 'MinhTiLab_3Warehouse_BOM_Snapshot.xlsx');
            showToast('Exported complete 3-warehouse inventory & ledger to .xlsx!');
          },
        }),
        el('button', {
          className: 'btn',
          text: '↺ Reset Demo Stock',
          onClick: async () => {
            state = await resetWarehouseState();
            showToast('Reset UK / US-CA / US-NJ demo stock in IndexedDB.');
            render();
          },
        }),
      ]),
    ]);

    const tabs = el('div', { className: 'tier-tabs' }, [
      el('button', {
        className: `tier-tab ${activeTier === 'tier1' ? 'active' : ''}`,
        text: t('tier1Tab'),
        onClick: () => { activeTier = 'tier1'; render(); },
      }),
      el('button', {
        className: `tier-tab ${activeTier === 'tier2' ? 'active' : ''}`,
        text: t('tier2Tab'),
        onClick: () => { activeTier = 'tier2'; render(); },
      }),
    ]);

    container.append(header, tabs);

    if (activeTier === 'tier2') {
      container.appendChild(
        renderBlueprintBox({
          filename: 'MultiWarehouse_BOM_LockService_GmailPO.gs',
          code: buildBomSheetsAppsScript({}),
          instructions: [
            {
              en: 'Create 3 tabs in Google Sheets: Stock_Levels, Kit_BOM, and Stock_Ledger (or export our .XLSX above and open in Google Sheets).',
              vi: 'Tạo 3 tab trong Google Sheets: Stock_Levels, Kit_BOM và Stock_Ledger (hoặc xuất file .XLSX ở Tầng 1 rồi tải lên Google Sheets).',
            },
            {
              en: 'Paste into Extensions -> Apps Script. Uses LockService so UK, CA & NJ staff never overwrite stock counts simultaneously.',
              vi: 'Dán vào Extensions -> Apps Script. Đã tích hợp LockService chống ghi đè khi nhân viên 3 kho xuất hàng cùng lúc + tự soạn Gmail PO.',
            },
          ],
        })
      );
      return;
    }

    const actionCard = el('div', { className: 'card' }, [
      el('div', { className: 'grid-3' }, [
        el('div', { className: 'field' }, [
          el('label', { text: '1. Select Fulfillment Warehouse' }),
          el(
            'select',
            { className: 'select', onChange: (e) => { selectedWh = e.target.value; render(); } },
            WAREHOUSES.map((w) => el('option', { value: w.id, selected: w.id === selectedWh, text: w.label }))
          ),
        ]),
        el('div', { className: 'field' }, [
          el('label', { text: `2. Kit BOM Recipe (Max Buildable Here: ${maxKits})` }),
          el(
            'select',
            { className: 'select', onChange: (e) => { selectedKitId = e.target.value; render(); } },
            state.kits.map((k) => el('option', { value: k.kitId, selected: k.kitId === selectedKitId, text: k.name }))
          ),
        ]),
        el('div', { className: 'field' }, [
          el('label', { text: '3. Restore Warehouse From .XLSX File' }),
          el('input', {
            type: 'file',
            accept: '.xlsx',
            className: 'input',
            onChange: async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              state = await importWarehouseXlsxBuffer(await f.arrayBuffer(), state);
              showToast('Warehouse snapshot restored into browser IndexedDB!');
              render();
            },
          }),
        ]),
      ]),
      el('div', { className: 'btn-row', style: 'margin-top:6px;' }, [
        el('button', {
          className: 'btn primary',
          text: `⚡ Sell 1 Kit in ${selectedWh} (Auto-Deduct ${activeKit.components.length} Child SKUs)`,
          onClick: async () => {
            const res = fulfillKitSale(state, { warehouse: selectedWh, kitId: activeKit.kitId, qty: 1 });
            if (!res.ok) return showToast(res.error);
            state = res.state;
            await saveWarehouseState(state);
            showToast(`Deducted ${activeKit.components.length} child SKUs in ${selectedWh} & logged to Stock Ledger!`);
            render();
          },
        }),
        el('button', {
          className: 'btn emerald',
          text: `📥 Receive PO Restock for Low SKUs (${alerts.length} Global Alerts)`,
          onClick: async () => {
            const res = receiveRestockForLowItems(state, selectedWh);
            state = res.state;
            await saveWarehouseState(state);
            showToast(res.count ? `Restocked ${res.count} low SKUs in ${selectedWh}!` : `No low-stock SKUs in ${selectedWh}.`);
            render();
          },
        }),
      ]),
    ]);

    const whRows = state.stock.filter((s) => s.warehouse === selectedWh);
    container.append(actionCard, renderBomTables({ selectedWh, whRows, activeKit, ledger: state.ledger }));
  }

  render();
}
