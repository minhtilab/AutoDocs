import { pick, t } from '../../core/i18n.js';
import { buildGmailComposeUrl, downloadBlob, el, showToast } from '../../core/ui.js';
import { buildStarterTemplateDocxBlob, generateBatchDocxZip, printCleanPdfForRow } from './docx-engine.js';
import manifest from './manifest.js';
import { BATCH_PRESETS } from './presets.js';
import { exportRowsToXlsxBuffer, parseSpreadsheetBuffer } from './spreadsheet-io.js';
import { renderBatchDocsTier2 } from './tier2-panel.js';

export async function mount(container, ctx) {
  let activeTier = 'tier1';
  let presetKey = BATCH_PRESETS[ctx.params?.preset] ? ctx.params.preset : 'b2b-quotes';
  let rows = structuredClone(BATCH_PRESETS[presetKey].rows);
  let customTemplateBuffer = null;
  let customTemplateName = '';
  const bpCfg = {
    sheetName: 'Quotes_Vouchers',
    docTemplateId: '1AbCdEfGhIjKlMnOpQrStUvWxYz_DOC_TEMPLATE_ID',
    rootFolderId: '1ZyXwVuTsRqPoNmLkJiHgFeDcBa_DRIVE_FOLDER_ID',
    createCalendarPin: true,
  };

  function render() {
    container.innerHTML = '';
    const presetMeta = BATCH_PRESETS[presetKey];

    const header = el('div', { className: 'plugin-header' }, [
      el('div', {}, [
        el('span', { className: 'badge', text: pick(manifest.badge) }),
        el('h1', { text: pick(manifest.title) }),
        el('p', { text: pick(manifest.subtitle) }),
      ]),
      el('div', { className: 'btn-row' }, [
        ...Object.values(BATCH_PRESETS).map((p) =>
          el('button', {
            className: `btn ${presetKey === p.id ? 'emerald' : ''}`,
            text: `⚡ ${pick(p.label)}`,
            onClick: () => {
              presetKey = p.id;
              rows = structuredClone(BATCH_PRESETS[presetKey].rows);
              ctx.setPresetParam(presetKey);
            },
          })
        ),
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
      container.appendChild(renderBatchDocsTier2(bpCfg));
      return;
    }

    const controlsCard = el('div', { className: 'card' }, [
      el('div', { className: 'grid-2' }, [
        el('div', { className: 'field' }, [
          el('label', { text: '1. Upload Excel (.xlsx) or CSV Data (or test active preset below)' }),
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
                showToast(`Loaded ${parsed.length} rows locally in RAM!`);
                render();
              }
            },
          }),
        ]),
        el('div', { className: 'field' }, [
          el('label', {
            text: customTemplateName
              ? `2. Active Word Template: ${customTemplateName} ({Tag} mode)`
              : '2. Optional Custom .DOCX Template (uses built-in Word layout if empty)',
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
              showToast(`Custom Word template "${f.name}" loaded in RAM!`);
              render();
            },
          }),
        ]),
      ]),
      el('div', { className: 'btn-row', style: 'margin-top:8px;' }, [
        el('button', {
          className: 'btn primary',
          text: `📦 Generate & Download All (${rows.length} .DOCX in .ZIP)`,
          onClick: async () => {
            const zipBlob = await generateBatchDocxZip({ rows, customTemplateBuffer, meta: presetMeta });
            downloadBlob(zipBlob, `MinhTiLab_${presetKey}_${rows.length}_Docs.zip`);
            showToast(`Generated ${rows.length} Word .docx files in .zip (0 bytes sent to server)!`);
          },
        }),
        el('button', {
          className: 'btn',
          text: '⬇ Sample .XLSX Data',
          onClick: async () => {
            const buf = await exportRowsToXlsxBuffer(rows, 'AutoDocs_Data');
            downloadBlob(new Blob([buf]), `${presetKey}_sample.xlsx`);
          },
        }),
        el('button', {
          className: 'btn',
          text: '⬇ Starter Word .DOCX Template',
          onClick: async () => {
            downloadBlob(await buildStarterTemplateDocxBlob(), 'MinhTiLab_Starter_Template.docx');
          },
        }),
      ]),
    ]);

    const cols = rows.length ? Object.keys(rows[0]).slice(0, 6) : [];
    const tableCard = el('div', { className: 'card' }, [
      el('div', { style: 'font-weight:700;margin-bottom:10px;', text: `Live Batch Queue (${rows.length} Documents in Browser RAM)` }),
      el('div', { className: 'table-wrap' }, [
        el('table', { className: 'data-table' }, [
          el('thead', {}, [
            el('tr', {}, [...cols.map((c) => el('th', { text: c.replace(/_/g, ' ') })), el('th', { text: 'Instant Actions (PDF / Gmail)' })]),
          ]),
          el('tbody', {}, rows.map((r) =>
            el('tr', {}, [
              ...cols.map((c) => el('td', { text: r[c] || '—' })),
              el('td', {}, [
                el('div', { className: 'btn-row' }, [
                  el('button', {
                    className: 'btn',
                    style: 'padding:4px 9px;font-size:11.5px;',
                    text: '🖨 Print / Save PDF',
                    onClick: () => printCleanPdfForRow(r, presetMeta),
                  }),
                  el('a', {
                    className: 'btn emerald',
                    style: 'padding:4px 9px;font-size:11.5px;',
                    href: buildGmailComposeUrl({
                      to: r.Email || '',
                      subject: `[${r.Doc_ID || 'Doc'}] ${r.Company || r.Client_Name || ''}`,
                      body: `Dear ${r.Client_Name || 'Partner'},\n\nPlease review ${r.Doc_ID || ''} (${r.Service_Scope || ''}).\nTotal / Status: ${r.Total_Amount || ''}\nDate: ${r.Valid_Until || ''}\n\nBest regards,`,
                    }),
                    target: '_blank',
                    rel: 'noopener',
                    text: '✉ Open Gmail Draft',
                  }),
                ]),
              ]),
            ])
          )),
        ]),
      ]),
    ]);

    container.append(controlsCard, tableCard);
  }

  render();
}
