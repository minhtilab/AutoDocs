import { pick, t } from '../../core/i18n.js';
import { consumePipelinePayload } from '../../core/pipeline-bus.js';
import { downloadBlob, el, fileUploadBtn, iconBtn, showToast } from '../../core/ui.js';
import { renderEditablePaperSheet } from './paper-preview.js';
import { BATCH_PRESETS } from './presets.js';
import { renderBatchRecordList } from './record-list.js';
import { renderBatchDocsTier2 } from './tier2-panel.js';

export async function mount(container, ctx) {
  const piped = consumePipelinePayload('batch-docs');
  const initPreset =
    piped?.preset && BATCH_PRESETS[piped.preset]
      ? piped.preset
      : BATCH_PRESETS[ctx.session?.preset]
        ? ctx.session.preset
        : BATCH_PRESETS[ctx.params?.preset]
          ? ctx.params.preset
          : 'b2b-quotes';
  let presetKey = initPreset;
  let rows =
    piped?.rows?.length
      ? structuredClone(piped.rows)
      : Array.isArray(ctx.session?.data?.rows)
        ? structuredClone(ctx.session.data.rows)
        : structuredClone(BATCH_PRESETS[presetKey].rows);
  let selectedIdx = 0;
  let customTemplateBuffer = null;
  let customTemplateName = '';
  let isBusy = false;
  let saveTimer = null;

  const bpCfg = {
    sheetName: 'Quotes_Vouchers',
    docTemplateId: '1AbCdEfGhIjKlMnOpQrStUvWxYz_DOC_TEMPLATE_ID',
    rootFolderId: '1ZyXwVuTsRqPoNmLkJiHgFeDcBa_DRIVE_FOLDER_ID',
    createCalendarPin: true,
  };

  async function persist() {
    await ctx.saveSessionData({ rows }, { preset: presetKey });
  }

  function schedulePersist() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { persist(); }, 260);
  }

  if (piped?.rows?.length) {
    await persist();
    showToast(`${t('pipedToast')} (${piped.rows.length})`);
  }

  function render() {
    container.replaceChildren();
    if (ctx.mode === 'script') {
      container.appendChild(renderBatchDocsTier2(bpCfg));
      return;
    }

    const presetMeta = BATCH_PRESETS[presetKey];
    if (selectedIdx >= rows.length) selectedIdx = Math.max(0, rows.length - 1);

    const toolbar = el('div', { className: 'toolbar-bar', 'data-webmcp-tool': 'batch_docx_pdf_generator' }, [
      el('div', { className: 'seg-switch' }, Object.values(BATCH_PRESETS).map((p) =>
        el('button', {
          type: 'button',
          className: `seg-btn ${presetKey === p.id ? 'active' : ''}`,
          text: pick(p.label),
          onClick: () => ctx.setPresetParam(p.id),
        })
      )),
      el('div', { className: 'btn-row' }, [
        fileUploadBtn({
          label: t('importExcel'),
          accept: '.xlsx,.csv',
          onFile: async (f) => {
            const { parseSpreadsheetBuffer } = await import('./spreadsheet-io.js');
            const parsed = await parseSpreadsheetBuffer(await f.arrayBuffer(), f.name);
            if (parsed.length) {
              rows = parsed;
              selectedIdx = 0;
              await persist();
              showToast(`${parsed.length} rows loaded.`);
              render();
            }
          },
        }),
        fileUploadBtn({
          icon: 'docs',
          label: customTemplateName || t('wordTpl'),
          accept: '.docx',
          onFile: async (f) => {
            const buf = await f.arrayBuffer();
            const { validateCustomDocxTemplate } = await import('./docx-engine.js');
            validateCustomDocxTemplate(buf);
            customTemplateBuffer = buf;
            customTemplateName = f.name;
            showToast(`Template: ${f.name}`);
            render();
          },
        }),
        customTemplateName
          ? iconBtn({
              icon: 'close',
              ariaLabel: t('clearTpl'),
              title: t('clearTpl'),
              className: 'btn sm ghost',
              onClick: () => { customTemplateBuffer = null; customTemplateName = ''; render(); },
            })
          : null,
        iconBtn({
          icon: 'plus',
          label: t('addRow'),
          className: 'btn sm',
          onClick: async () => {
            const blank = {};
            Object.keys(rows[0] || presetMeta.rows[0]).forEach((k) => { blank[k] = ''; });
            blank.Doc_ID = `DOC-${rows.length + 1}`;
            rows.push(blank);
            selectedIdx = rows.length - 1;
            await persist();
            render();
          },
        }),
      ]),
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'download',
          label: '.XLSX',
          title: t('sampleXlsx'),
          className: 'btn sm ghost',
          onClick: async () => {
            const { exportRowsToXlsxBuffer } = await import('./spreadsheet-io.js');
            downloadBlob(new Blob([await exportRowsToXlsxBuffer(rows, 'Data')]), `${presetKey}.xlsx`);
          },
        }),
        iconBtn({
          icon: 'download',
          label: '.DOCX',
          title: t('starterDocx'),
          className: 'btn sm ghost',
          onClick: async () => {
            const { buildStarterTemplateDocxBlob } = await import('./docx-engine.js');
            downloadBlob(await buildStarterTemplateDocxBlob(), 'Template.docx');
          },
        }),
        iconBtn({
          icon: 'download',
          label: `${t('exportZip')} (${rows.length})`,
          className: 'btn sm primary',
          disabled: isBusy,
          onClick: async () => {
            if (isBusy) return;
            isBusy = true;
            try {
              const { generateBatchDocxZip } = await import('./docx-engine.js');
              const zipBlob = await generateBatchDocxZip({ rows, customTemplateBuffer, meta: presetMeta });
              downloadBlob(zipBlob, `MinhTiLab_${presetKey}_${rows.length}.zip`);
              showToast(`Exported ${rows.length} .docx files!`);
            } catch (err) {
              showToast(err?.message || 'Export failed.');
            } finally {
              isBusy = false;
            }
          },
        }),
      ]),
    ]);

    const { card: listCard, activeDomRefs } = renderBatchRecordList({
      rows,
      selectedIdx,
      summaryCols: presetMeta.summaryCols,
      customTemplateName,
      onSelect: (idx) => { selectedIdx = idx; render(); },
      onDeleteRow: async (idx) => {
        rows.splice(idx, 1);
        if (selectedIdx >= rows.length) selectedIdx = rows.length - 1;
        await persist();
        render();
      },
      onUndoRow: async (oldIdx, removed) => {
        rows.splice(Math.min(oldIdx, rows.length), 0, removed);
        selectedIdx = Math.min(oldIdx, rows.length - 1);
        await persist();
        render();
      },
    });

    const paperPane = renderEditablePaperSheet({
      row: rows[selectedIdx],
      meta: presetMeta,
      onLiveFieldInput: (field, val) => {
        if (activeDomRefs[field]) activeDomRefs[field].textContent = val || '—';
        schedulePersist();
      },
      onFieldCommit: () => persist(),
    });

    container.append(toolbar, el('div', { className: 'split-studio' }, [listCard, paperPane]));
  }

  render();
  return () => {
    if (saveTimer) clearTimeout(saveTimer);
  };
}
