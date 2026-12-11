import { iconEl } from '../../core/icons.js';
import { pick, t } from '../../core/i18n.js';
import { downloadBlob, el, iconBtn, showToast } from '../../core/ui.js';
import { buildStarterTemplateDocxBlob, generateBatchDocxZip, printCleanPdfForRow } from './docx-engine.js';
import manifest from './manifest.js';
import { renderLivePaperPreview } from './paper-preview.js';
import { BATCH_PRESETS } from './presets.js';
import { exportRowsToXlsxBuffer, parseSpreadsheetBuffer } from './spreadsheet-io.js';
import { renderBatchDocsTier2 } from './tier2-panel.js';

export async function mount(container, ctx) {
  let activeTier = 'tier1';
  const initPreset = BATCH_PRESETS[ctx.session?.preset] ? ctx.session.preset : BATCH_PRESETS[ctx.params?.preset] ? ctx.params.preset : 'b2b-quotes';
  let presetKey = initPreset;
  let rows = Array.isArray(ctx.session?.data?.rows)
    ? structuredClone(ctx.session.data.rows)
    : structuredClone(BATCH_PRESETS[presetKey].rows);
  let selectedIdx = 0;
  let customTemplateBuffer = null;
  let customTemplateName = '';
  const bpCfg = {
    sheetName: 'Quotes_Vouchers',
    docTemplateId: '1AbCdEfGhIjKlMnOpQrStUvWxYz_DOC_TEMPLATE_ID',
    rootFolderId: '1ZyXwVuTsRqPoNmLkJiHgFeDcBa_DRIVE_FOLDER_ID',
    createCalendarPin: true,
  };

  async function persist() {
    await ctx.saveSessionData({ rows }, { preset: presetKey });
  }

  function render() {
    container.innerHTML = '';
    const presetMeta = BATCH_PRESETS[presetKey];
    if (selectedIdx >= rows.length) selectedIdx = 0;

    const header = el('div', { className: 'plugin-header' }, [
      el('div', {}, [
        el('span', { className: 'badge', text: pick(manifest.badge) }),
        el('h1', { text: pick(manifest.title) }),
        el('p', { text: pick(manifest.subtitle) }),
      ]),
      el('div', { className: 'btn-row' }, [
        ...Object.values(BATCH_PRESETS).map((p) =>
          el('button', {
            type: 'button',
            className: `btn sm ${presetKey === p.id ? 'primary' : ''}`,
            text: pick(p.label),
            onClick: () => ctx.setPresetParam(p.id),
          })
        ),
      ]),
    ]);

    const tabs = el('div', { className: 'tier-tabs' }, [
      el('button', {
        type: 'button',
        className: `tier-tab ${activeTier === 'tier1' ? 'active' : ''}`,
        onClick: () => { activeTier = 'tier1'; render(); },
      }, [iconEl('docs', 14), el('span', { text: t('tier1Tab') })]),
      el('button', {
        type: 'button',
        className: `tier-tab ${activeTier === 'tier2' ? 'active' : ''}`,
        onClick: () => { activeTier = 'tier2'; render(); },
      }, [iconEl('code', 14), el('span', { text: t('tier2Tab') })]),
    ]);

    container.append(header, tabs);

    if (activeTier === 'tier2') {
      container.appendChild(renderBatchDocsTier2(bpCfg));
      return;
    }

    const toolbarCard = el('div', { className: 'card' }, [
      el('div', { className: 'grid-2' }, [
        el('div', { className: 'field' }, [
          el('label', { text: 'Import Spreadsheet (.xlsx or .csv) — Auto-saves to Current Folder Session' }),
          el('input', {
            type: 'file',
            accept: '.xlsx,.csv',
            className: 'input',
            onChange: async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const parsed = await parseSpreadsheetBuffer(await f.arrayBuffer(), f.name);
              if (parsed.length) {
                rows = parsed;
                selectedIdx = 0;
                await persist();
                showToast(`Imported ${parsed.length} records into current session.`);
                render();
              }
            },
          }),
        ]),
        el('div', { className: 'field' }, [
          el('label', {
            text: customTemplateName
              ? `Custom Word Template Active: ${customTemplateName}`
              : 'Optional Custom .DOCX Template (uses clean built-in layout if empty)',
          }),
          el('input', {
            type: 'file',
            accept: '.docx',
            className: 'input',
            onChange: async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              customTemplateBuffer = await f.arrayBuffer();
              customTemplateName = f.name;
              showToast(`Loaded template "${f.name}" in local memory.`);
              render();
            },
          }),
        ]),
      ]),
      el('div', { className: 'btn-row', style: 'margin-top:6px;' }, [
        iconBtn({
          icon: 'download',
          label: `Export All (${rows.length} .DOCX in .ZIP)`,
          className: 'btn primary',
          onClick: async () => {
            const zipBlob = await generateBatchDocxZip({ rows, customTemplateBuffer, meta: presetMeta });
            downloadBlob(zipBlob, `MinhTiLab_${presetKey}_${rows.length}_Docs.zip`);
            showToast(`Exported ${rows.length} Word documents in .zip!`);
          },
        }),
        iconBtn({
          icon: 'plus',
          label: 'Add Record Row',
          className: 'btn',
          onClick: async () => {
            const blank = {};
            Object.keys(rows[0] || { Doc_ID: '', Client_Name: '', Company: '', Total_Amount: '' }).forEach((k) => { blank[k] = ''; });
            blank.Doc_ID = `NEW-${rows.length + 1}`;
            rows.push(blank);
            selectedIdx = rows.length - 1;
            await persist();
            render();
          },
        }),
        iconBtn({
          icon: 'download',
          label: 'Sample .XLSX',
          className: 'btn',
          onClick: async () => downloadBlob(new Blob([await exportRowsToXlsxBuffer(rows, 'AutoDocs')]), `${presetKey}.xlsx`),
        }),
        iconBtn({
          icon: 'docs',
          label: 'Starter .DOCX Template',
          className: 'btn',
          onClick: async () => downloadBlob(await buildStarterTemplateDocxBlob(), 'MinhTiLab_Template.docx'),
        }),
      ]),
    ]);

    const cols = rows.length ? Object.keys(rows[0]).slice(0, 6) : [];
    const tableCard = el('div', { className: 'card' }, [
      el('div', { style: 'font-weight:600;margin-bottom:10px;font-size:13.5px;', text: 'Click any cell to edit inline • Select a row to preview live below' }),
      el('div', { className: 'table-wrap' }, [
        el('table', { className: 'data-table responsive-cards' }, [
          el('thead', {}, [
            el('tr', {}, [...cols.map((c) => el('th', { text: c.replace(/_/g, ' ') })), el('th', { text: 'Preview / PDF' })]),
          ]),
          el('tbody', {}, rows.map((r, idx) =>
            el('tr', { style: idx === selectedIdx ? 'background:var(--bg-active);' : '' }, [
              ...cols.map((c) =>
                el('td', { 'data-label': c.replace(/_/g, ' ') }, [
                  el('input', {
                    className: 'cell-edit',
                    value: r[c] ?? '',
                    onFocus: () => { selectedIdx = idx; },
                    onChange: async (e) => {
                      rows[idx][c] = e.target.value;
                      await persist();
                      render();
                    },
                  }),
                ])
              ),
              el('td', { 'data-label': 'Actions' }, [
                el('div', { className: 'btn-row' }, [
                  iconBtn({
                    icon: 'eye',
                    label: 'Preview',
                    className: `btn sm ${idx === selectedIdx ? 'primary' : ''}`,
                    size: 13,
                    onClick: () => { selectedIdx = idx; render(); },
                  }),
                  iconBtn({
                    icon: 'printer',
                    className: 'btn sm',
                    size: 13,
                    title: 'Print / Save PDF',
                    onClick: () => printCleanPdfForRow(r, presetMeta),
                  }),
                ]),
              ]),
            ])
          )),
        ]),
      ]),
    ]);

    container.append(toolbarCard, tableCard, renderLivePaperPreview(rows[selectedIdx], presetMeta));
  }

  render();
}
