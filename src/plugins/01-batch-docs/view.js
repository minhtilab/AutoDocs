import { iconEl } from '../../core/icons.js';
import { pick, t } from '../../core/i18n.js';
import { consumePipelinePayload } from '../../core/pipeline-bus.js';
import { downloadBlob, el, fileUploadBtn, iconBtn, showToast } from '../../core/ui.js';
import { buildStarterTemplateDocxBlob, generateBatchDocxZip } from './docx-engine.js';
import { renderEditablePaperSheet } from './paper-preview.js';
import { BATCH_PRESETS } from './presets.js';
import { exportRowsToXlsxBuffer, parseSpreadsheetBuffer } from './spreadsheet-io.js';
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
  const bpCfg = {
    sheetName: 'Quotes_Vouchers',
    docTemplateId: '1AbCdEfGhIjKlMnOpQrStUvWxYz_DOC_TEMPLATE_ID',
    rootFolderId: '1ZyXwVuTsRqPoNmLkJiHgFeDcBa_DRIVE_FOLDER_ID',
    createCalendarPin: true,
  };

  async function persist() {
    await ctx.saveSessionData({ rows }, { preset: presetKey });
  }

  if (piped?.rows?.length) {
    await persist();
    showToast(`${t('pipedToast')} (${piped.rows.length})`);
  }

  function render() {
    container.innerHTML = '';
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
            customTemplateBuffer = await f.arrayBuffer();
            customTemplateName = f.name;
            showToast(`Template: ${f.name}`);
            render();
          },
        }),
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
        iconBtn({
          icon: 'download',
          label: '.XLSX',
          title: t('sampleXlsx'),
          className: 'btn sm ghost',
          onClick: async () => downloadBlob(new Blob([await exportRowsToXlsxBuffer(rows, 'Data')]), `${presetKey}.xlsx`),
        }),
        iconBtn({
          icon: 'download',
          label: '.DOCX',
          title: t('starterDocx'),
          className: 'btn sm ghost',
          onClick: async () => downloadBlob(await buildStarterTemplateDocxBlob(), 'Template.docx'),
        }),
        iconBtn({
          icon: 'download',
          label: `${t('exportZip')} (${rows.length})`,
          className: 'btn sm primary',
          onClick: async () => {
            const zipBlob = await generateBatchDocxZip({ rows, customTemplateBuffer, meta: presetMeta });
            downloadBlob(zipBlob, `MinhTiLab_${presetKey}_${rows.length}.zip`);
            showToast(`Exported ${rows.length} .docx files!`);
          },
        }),
      ]),
    ]);

    const [idKey, partyKey, partnerKey, totalKey] = rows.length && rows[0][presetMeta.summaryCols[1]] !== undefined
      ? presetMeta.summaryCols
      : Object.keys(rows[0] || {});

    const listItems = el(
      'div',
      { style: 'display:flex;flex-direction:column;border:1px solid var(--border-hairline);border-radius:var(--radius-md);overflow:hidden;' },
      rows.map((r, idx) =>
        el(
          'div',
          {
            style: `display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;cursor:pointer;border-bottom:${
              idx < rows.length - 1 ? '1px solid var(--border-hairline)' : '0'
            };background:${idx === selectedIdx ? 'var(--bg-active)' : 'transparent'};`,
            onClick: () => { selectedIdx = idx; render(); },
          },
          [
            el('div', { style: 'min-width:0;flex:1;' }, [
              el('div', { style: 'display:flex;align-items:center;gap:6px;margin-bottom:2px;flex-wrap:wrap;' }, [
                el('span', { style: 'font-family:var(--font-mono);font-size:11px;font-weight:700;color:var(--accent);', text: r[idKey] || '—' }),
                el('span', { className: 'badge', text: r[totalKey] || '—' }),
              ]),
              el('div', { style: 'font-weight:600;color:var(--text-primary);font-size:12.5px;', text: r[partyKey] || '—' }),
              el('div', { style: 'font-size:11.5px;color:var(--text-muted);', text: r[partnerKey] || '' }),
            ]),
            rows.length > 1
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'btn sm ghost',
                    style: 'padding:0 5px;',
                    title: 'Delete',
                    onClick: async (ev) => {
                      ev.stopPropagation();
                      rows.splice(idx, 1);
                      if (selectedIdx >= rows.length) selectedIdx = rows.length - 1;
                      await persist();
                      render();
                    },
                  },
                  [iconEl('trash', 12)]
                )
              : null,
          ]
        )
      )
    );

    const listCard = el('div', { className: 'card', style: 'margin-bottom:0;' }, [
      el('div', { className: 'card-title-row' }, [
        el('span', { className: 'card-title', text: `${t('recordsList')} (${rows.length})` }),
      ]),
      listItems,
    ]);

    const paperPane = renderEditablePaperSheet({
      row: rows[selectedIdx],
      meta: presetMeta,
      onFieldChange: async (field, val) => {
        rows[selectedIdx][field] = val;
        await persist();
        render();
      },
    });

    container.append(toolbar, el('div', { className: 'split-studio' }, [listCard, paperPane]));
  }

  render();
}
