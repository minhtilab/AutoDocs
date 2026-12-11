import { t } from '../../core/i18n.js';
import { downloadBlob, el, fileUploadBtn, iconBtn, renderBlueprintBox, showToast } from '../../core/ui.js';
import { buildBomSheetsAppsScript } from './blueprint.js';
import { computeMaxBuildableKits, fulfillKitSale, getLowStockAlerts, receiveRestockForLowItems } from './engine.js';
import { WAREHOUSES } from './presets.js';
import { exportWarehouseXlsxBuffer, importWarehouseXlsxBuffer, loadWarehouseState, resetWarehouseState, saveWarehouseState } from './store.js';
import { renderBomTables } from './tables.js';

export async function mount(container, ctx) {
  let selectedWh = 'UK-MAN';
  let selectedKitId = 'KIT-PRO-RACK';
  let state = ctx.session?.data?.stock ? structuredClone(ctx.session.data) : await loadWarehouseState();

  async function persistState(next) {
    state = next;
    await saveWarehouseState(state);
    await ctx.saveSessionData(state);
  }

  function render() {
    container.innerHTML = '';

    if (ctx.mode === 'script') {
      container.appendChild(
        renderBlueprintBox({
          filename: 'MultiWarehouse_BOM_LockService_GmailPO.gs',
          code: buildBomSheetsAppsScript({}),
          instructions: [
            {
              en: 'Export .XLSX from Workspace -> Open in Google Sheets (creates Stock_Levels & Stock_Ledger tabs).',
              vi: 'Xuất file .XLSX ở Bàn làm việc -> Mở bằng Google Sheets (tự có tab Stock_Levels & Stock_Ledger).',
            },
            {
              en: 'Paste into Extensions -> Apps Script. LockService prevents concurrent warehouse overwrites + drafts Gmail POs.',
              vi: 'Dán vào Extensions -> Apps Script. LockService chống xung đột khi nhiều kho xuất cùng lúc + tự tạo nháp PO.',
            },
          ],
        })
      );
      return;
    }

    const alerts = getLowStockAlerts(state.stock, 'ALL');
    const whAlerts = getLowStockAlerts(state.stock, selectedWh);
    const activeKit = state.kits.find((k) => k.kitId === selectedKitId) || state.kits[0];
    const maxKits = computeMaxBuildableKits(state.stock, activeKit, selectedWh);

    const toolbar = el('div', { className: 'toolbar-bar' }, [
      el('div', { className: 'btn-row' }, [
        el(
          'select',
          { className: 'select', style: 'width:auto;', onChange: (e) => { selectedWh = e.target.value; render(); } },
          WAREHOUSES.map((w) => el('option', { value: w.id, selected: w.id === selectedWh, text: w.label }))
        ),
        el(
          'select',
          { className: 'select', style: 'width:auto;', onChange: (e) => { selectedKitId = e.target.value; render(); } },
          state.kits.map((k) => el('option', { value: k.kitId, selected: k.kitId === selectedKitId, text: k.name }))
        ),
        iconBtn({
          icon: 'play',
          label: `${t('shipKit')} (-${activeKit.components.length} SKUs)`,
          className: 'btn sm primary',
          onClick: async () => {
            const res = fulfillKitSale(state, { warehouse: selectedWh, kitId: activeKit.kitId, qty: 1 });
            if (!res.ok) return showToast(res.error);
            await persistState(res.state);
            showToast(`${selectedWh}: -1 Kit`);
            render();
          },
        }),
        iconBtn({
          icon: 'plus',
          label: t('restockLow'),
          className: 'btn sm',
          onClick: async () => {
            const res = receiveRestockForLowItems(state, selectedWh);
            await persistState(res.state);
            showToast(res.count ? `+${res.count} SKUs restocked` : 'All healthy');
            render();
          },
        }),
      ]),
      el('div', { className: 'btn-row' }, [
        fileUploadBtn({
          label: t('importXlsx'),
          accept: '.xlsx',
          onFile: async (f) => {
            await persistState(await importWarehouseXlsxBuffer(await f.arrayBuffer(), state));
            showToast('Restored .xlsx snapshot');
            render();
          },
        }),
        iconBtn({
          icon: 'download',
          label: t('exportXlsx'),
          className: 'btn sm',
          onClick: async () => {
            const buf = await exportWarehouseXlsxBuffer(state);
            downloadBlob(new Blob([buf]), 'BOM_Warehouse_Snapshot.xlsx');
          },
        }),
        iconBtn({
          icon: 'refresh',
          label: t('resetDemo'),
          className: 'btn sm ghost',
          onClick: async () => {
            await persistState(await resetWarehouseState());
            render();
          },
        }),
      ]),
    ]);

    const kpiStrip = el('div', { className: 'kpi-strip' }, [
      el('div', { className: 'kpi-box' }, [el('div', { className: 'kpi-label', text: t('hub') }), el('div', { className: 'kpi-val', text: selectedWh })]),
      el('div', { className: 'kpi-box' }, [el('div', { className: 'kpi-label', text: t('buildable') }), el('div', { className: 'kpi-val', text: String(maxKits) })]),
      el('div', { className: 'kpi-box' }, [el('div', { className: 'kpi-label', text: t('lowSkus') }), el('div', { className: 'kpi-val', text: String(whAlerts.length) })]),
      el('div', { className: 'kpi-box' }, [el('div', { className: 'kpi-label', text: t('globalAlerts') }), el('div', { className: 'kpi-val', text: String(alerts.length) })]),
    ]);

    const whRows = state.stock.filter((s) => s.warehouse === selectedWh);
    container.append(toolbar, kpiStrip, renderBomTables({ selectedWh, whRows, activeKit, ledger: state.ledger }));
  }

  render();
}
