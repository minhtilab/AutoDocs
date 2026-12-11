import { iconEl } from '../../core/icons.js';
import { pick, t } from '../../core/i18n.js';
import { downloadBlob, el, iconBtn, renderBlueprintBox, showToast } from '../../core/ui.js';
import { buildBomSheetsAppsScript } from './blueprint.js';
import { computeMaxBuildableKits, fulfillKitSale, getLowStockAlerts, receiveRestockForLowItems } from './engine.js';
import manifest from './manifest.js';
import { WAREHOUSES } from './presets.js';
import { exportWarehouseXlsxBuffer, importWarehouseXlsxBuffer, loadWarehouseState, resetWarehouseState, saveWarehouseState } from './store.js';
import { renderBomTables } from './tables.js';

export async function mount(container, ctx) {
  let activeTier = 'tier1';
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
    const alerts = getLowStockAlerts(state.stock, 'ALL');
    const whAlerts = getLowStockAlerts(state.stock, selectedWh);
    const activeKit = state.kits.find((k) => k.kitId === selectedKitId) || state.kits[0];
    const maxKits = computeMaxBuildableKits(state.stock, activeKit, selectedWh);

    const header = el('div', { className: 'plugin-header' }, [
      el('div', {}, [
        el('span', { className: 'badge', text: pick(manifest.badge) }),
        el('h1', { text: pick(manifest.title) }),
        el('p', { text: pick(manifest.subtitle) }),
      ]),
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'download',
          label: 'Export .XLSX Snapshot',
          className: 'btn sm',
          onClick: async () => {
            const buf = await exportWarehouseXlsxBuffer(state);
            downloadBlob(new Blob([buf]), 'MinhTiLab_BOM_Warehouse_Snapshot.xlsx');
            showToast('Exported 3-warehouse snapshot (.xlsx).');
          },
        }),
        iconBtn({
          icon: 'refresh',
          label: 'Reset Stock',
          className: 'btn sm',
          onClick: async () => {
            await persistState(await resetWarehouseState());
            showToast('Reset UK / US-CA / US-NJ demo stock.');
            render();
          },
        }),
      ]),
    ]);

    const tabs = el('div', { className: 'tier-tabs' }, [
      el('button', {
        type: 'button',
        className: `tier-tab ${activeTier === 'tier1' ? 'active' : ''}`,
        onClick: () => { activeTier = 'tier1'; render(); },
      }, [iconEl('boxes', 14), el('span', { text: t('tier1Tab') })]),
      el('button', {
        type: 'button',
        className: `tier-tab ${activeTier === 'tier2' ? 'active' : ''}`,
        onClick: () => { activeTier = 'tier2'; render(); },
      }, [iconEl('code', 14), el('span', { text: t('tier2Tab') })]),
    ]);

    container.append(header, tabs);

    if (activeTier === 'tier2') {
      container.appendChild(
        renderBlueprintBox({
          filename: 'MultiWarehouse_BOM_LockService_GmailPO.gs',
          code: buildBomSheetsAppsScript({}),
          instructions: [
            {
              en: 'Export our .XLSX above -> Open in Google Sheets (creates Stock_Levels & Stock_Ledger tabs).',
              vi: 'Xuất file .XLSX ở trên -> Mở bằng Google Sheets (có sẵn tab Stock_Levels & Stock_Ledger).',
            },
            {
              en: 'Paste into Extensions -> Apps Script. Uses LockService to prevent multi-staff stock collisions + drafts Gmail POs.',
              vi: 'Dán vào Extensions -> Apps Script. Tích hợp LockService chống xung đột khi nhiều nhân viên xuất kho cùng lúc.',
            },
          ],
        })
      );
      return;
    }

    const kpiStrip = el('div', { className: 'kpi-strip' }, [
      el('div', { className: 'kpi-box' }, [el('div', { className: 'kpi-label', text: 'Active Hub' }), el('div', { className: 'kpi-val', text: selectedWh })]),
      el('div', { className: 'kpi-box' }, [el('div', { className: 'kpi-label', text: 'Buildable Kits Here' }), el('div', { className: 'kpi-val', text: String(maxKits) })]),
      el('div', { className: 'kpi-box' }, [el('div', { className: 'kpi-label', text: 'Hub Low-Stock SKUs' }), el('div', { className: 'kpi-val', text: String(whAlerts.length) })]),
      el('div', { className: 'kpi-box' }, [el('div', { className: 'kpi-label', text: 'Global PO Alerts' }), el('div', { className: 'kpi-val', text: String(alerts.length) })]),
    ]);

    const actionCard = el('div', { className: 'card' }, [
      el('div', { className: 'grid-3' }, [
        el('div', { className: 'field' }, [
          el('label', { text: 'Fulfillment Warehouse' }),
          el(
            'select',
            { className: 'select', onChange: (e) => { selectedWh = e.target.value; render(); } },
            WAREHOUSES.map((w) => el('option', { value: w.id, selected: w.id === selectedWh, text: w.label }))
          ),
        ]),
        el('div', { className: 'field' }, [
          el('label', { text: 'Kit BOM Recipe' }),
          el(
            'select',
            { className: 'select', onChange: (e) => { selectedKitId = e.target.value; render(); } },
            state.kits.map((k) => el('option', { value: k.kitId, selected: k.kitId === selectedKitId, text: k.name }))
          ),
        ]),
        el('div', { className: 'field' }, [
          el('label', { text: 'Restore From .XLSX Snapshot' }),
          el('input', {
            type: 'file',
            accept: '.xlsx',
            className: 'input',
            onChange: async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              await persistState(await importWarehouseXlsxBuffer(await f.arrayBuffer(), state));
              showToast('Warehouse snapshot restored to active session.');
              render();
            },
          }),
        ]),
      ]),
      el('div', { className: 'btn-row', style: 'margin-top:4px;' }, [
        iconBtn({
          icon: 'play',
          label: `Fulfill 1 Kit Order in ${selectedWh} (-${activeKit.components.length} Child SKUs)`,
          className: 'btn primary',
          onClick: async () => {
            const res = fulfillKitSale(state, { warehouse: selectedWh, kitId: activeKit.kitId, qty: 1 });
            if (!res.ok) return showToast(res.error);
            await persistState(res.state);
            showToast(`Deducted ${activeKit.components.length} child SKUs in ${selectedWh}.`);
            render();
          },
        }),
        iconBtn({
          icon: 'upload',
          label: `Receive PO Restock in ${selectedWh}`,
          className: 'btn',
          onClick: async () => {
            const res = receiveRestockForLowItems(state, selectedWh);
            await persistState(res.state);
            showToast(res.count ? `Restocked ${res.count} low SKUs in ${selectedWh}.` : `No low SKUs in ${selectedWh}.`);
            render();
          },
        }),
      ]),
    ]);

    const whRows = state.stock.filter((s) => s.warehouse === selectedWh);
    container.append(kpiStrip, actionCard, renderBomTables({ selectedWh, whRows, activeKit, ledger: state.ledger }));
  }

  render();
}
