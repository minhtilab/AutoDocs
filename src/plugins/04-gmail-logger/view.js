import { pick, t } from '../../core/i18n.js';
import { pushPipelinePayload } from '../../core/pipeline-bus.js';
import { navigateToPlugin } from '../../core/router.js';
import { el, iconBtn, renderBlueprintBox, showToast } from '../../core/ui.js';
import { buildGmailLoggerAppsScript, GMAIL_OAUTH_SCOPES } from './blueprint.js';
import { GMAIL_PRESETS } from './presets.js';
import { simulateEmailExtraction } from './simulator.js';

export async function mount(container, ctx) {
  const initPreset = GMAIL_PRESETS[ctx.session?.preset] ? ctx.session.preset : GMAIL_PRESETS[ctx.params?.preset] ? ctx.params.preset : 'ap-invoices';
  let presetKey = initPreset;
  let cfg = ctx.session?.data?.gmailQuery ? structuredClone(ctx.session.data) : structuredClone(GMAIL_PRESETS[presetKey]);
  let testDedupe = false;

  async function persist() {
    await ctx.saveSessionData(cfg, { preset: presetKey });
  }

  function render() {
    container.replaceChildren();

    if (ctx.mode === 'script') {
      const folderInputCard = el('div', { className: 'card' }, [
        el('div', { className: 'grid-2' }, [
          el('label', { className: 'field no-mb' }, [
            el('span', { className: 'field-label', text: t('archiveFolderLabel') }),
            el('input', {
              className: 'input',
              value: cfg.driveFolderId,
              onChange: async (e) => { cfg.driveFolderId = e.target.value; await persist(); render(); },
            }),
          ]),
          el('label', { className: 'field no-mb' }, [
            el('span', { className: 'field-label', text: t('processedLabelTitle') }),
            el('input', {
              className: 'input',
              value: cfg.processedLabel,
              onChange: async (e) => { cfg.processedLabel = e.target.value; await persist(); render(); },
            }),
          ]),
        ]),
      ]);
      container.append(
        folderInputCard,
        renderBlueprintBox({
          filename: 'Gmail_To_Drive_Sheets_Calendar_Poller.gs',
          code: buildGmailLoggerAppsScript(cfg),
          scopes: GMAIL_OAUTH_SCOPES,
          instructions: [
            {
              en: 'Create a Gmail Filter applying label "To-Process" to incoming invoices/bookings, then paste this script into Google Sheets.',
              vi: 'Tạo Bộ lọc Gmail gắn nhãn "To-Process" cho hóa đơn/booking đến, rồi dán mã này vào Google Sheets.',
            },
            {
              en: 'Run install5MinGmailPoller() once -> polls every 5 mins, skips duplicate Message_IDs, files PDFs by YYYY-MM, and pins Calendar.',
              vi: 'Chạy install5MinGmailPoller() 1 lần -> quét 5 phút/lần, chặn ghi trùng Message_ID, lưu PDF theo Năm-Tháng và ghim Calendar.',
            },
          ],
        })
      );
      return;
    }

    const seen = testDedupe ? new Set([cfg.sampleEmails[0]?.msgId]) : new Set();
    const extracted = simulateEmailExtraction(cfg.sampleEmails, seen);

    const toolbar = el('div', { className: 'toolbar-bar', 'data-webmcp-tool': 'gmail_to_sheets_drive_logger' }, [
      el('div', { className: 'seg-switch' }, Object.values(GMAIL_PRESETS).map((p) =>
        el('button', {
          type: 'button',
          className: `seg-btn ${presetKey === p.id ? 'active' : ''}`,
          text: pick(p.label),
          onClick: () => ctx.setPresetParam(p.id),
        })
      )),
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'shield',
          label: testDedupe ? t('dedupeOn') : t('testDedupe'),
          className: `btn sm ${testDedupe ? 'primary' : ''}`,
          onClick: () => {
            testDedupe = !testDedupe;
            showToast(testDedupe ? t('skippedDup') : t('loggedOk'));
            render();
          },
        }),
        iconBtn({
          icon: 'docs',
          label: t('pipeToDocs'),
          className: 'btn sm',
          onClick: () => {
            const targetPreset = presetKey === 'tour-bookings' ? 'tour-dmc' : 'b2b-quotes';
            const today = new Date().toISOString().slice(0, 10);
            const pipedRows = extracted.map((row) => {
              const senderDomain = String(row.from || '').split('@')[1] || 'External Partner';
              if (targetPreset === 'tour-dmc') {
                return {
                  Doc_ID: row.refCode || 'VCH-101',
                  Guest_Group: row.subject || 'Tour Booking Group',
                  Supplier: senderDomain,
                  Email: row.from || '',
                  Service_Details: `${row.subject || 'Reservation'} • Drive: ${row.driveArchivePath}`,
                  Meal_Plan: 'As Confirmed',
                  Check_In_Date: row.targetDate || today,
                  Settlement: row.extractedAmount || 'Confirmed',
                  Ops_Notes: `RFC Message-ID: ${row.msgId} • Piped 100% in browser RAM.`,
                };
              }
              return {
                Doc_ID: row.refCode || 'INV-101',
                Client_Name: row.from || 'AP Billing Desk',
                Company: senderDomain,
                Email: row.from || '',
                Service_Scope: `${row.subject || 'Supplier Invoice'} (Drive: ${row.driveArchivePath})`,
                Subtotal: row.extractedAmount || 'USD 0.00',
                Tax: 'Included',
                Total_Amount: row.extractedAmount || 'Verified',
                Valid_Until: row.targetDate || today,
                Notes: `RFC Message-ID: ${row.msgId} • Piped 100% in browser RAM.`,
              };
            });
            pushPipelinePayload({
              targetPluginId: 'batch-docs',
              sourcePluginId: 'gmail-logger',
              rows: pipedRows,
              preset: targetPreset,
            });
            navigateToPlugin('batch-docs', { preset: targetPreset });
          },
        }),
      ]),
    ]);

    const ruleCard = el('div', { className: 'card' }, [
      el('div', { className: 'grid-2' }, [
        el('label', { className: 'field no-mb' }, [
          el('span', { className: 'field-label', text: t('gmailFilter') }),
          el('input', {
            className: 'input',
            value: cfg.gmailQuery,
            onChange: async (e) => { cfg.gmailQuery = e.target.value; await persist(); },
          }),
        ]),
        el('label', { className: 'field no-mb' }, [
          el('span', { className: 'field-label', text: t('sampleBody') }),
          el('textarea', {
            className: 'textarea',
            onChange: async (e) => {
              cfg.sampleEmails[0].body = e.target.value;
              await persist();
              render();
            },
          }, cfg.sampleEmails[0]?.body || ''),
        ]),
      ]),
    ]);

    const previewCard = el('div', { className: 'card no-mb' }, [
      el('div', { className: 'card-title-row' }, [
        el('h2', { className: 'card-title', text: t('extractedRows') }),
      ]),
      el('div', { className: 'table-wrap' }, [
        el('table', { className: 'data-table responsive-cards' }, [
          el('thead', {}, [
            el('tr', {}, [
              el('th', { text: t('thMsgId') }),
              el('th', { text: t('thRef') }),
              el('th', { text: t('thAmount') }),
              el('th', { text: t('thDate') }),
              el('th', { text: t('thDrivePath') }),
              el('th', { text: t('thStatus') }),
            ]),
          ]),
          el('tbody', {}, extracted.map((row) => {
            const isSkip = row.status.startsWith('SKIPPED');
            return el('tr', {}, [
              el('td', { 'data-label': t('thMsgId'), className: 'nowrap mono-cell', text: row.msgId }),
              el('td', { 'data-label': t('thRef'), className: 'nowrap strong-cell', text: row.refCode }),
              el('td', { 'data-label': t('thAmount'), className: 'nowrap', text: row.extractedAmount }),
              el('td', { 'data-label': t('thDate'), className: 'nowrap', text: row.targetDate }),
              el('td', { 'data-label': t('thDrivePath'), className: 'mono-cell', text: row.driveArchivePath }),
              el('td', { 'data-label': t('thStatus'), className: 'nowrap' }, [
                el('span', { className: `badge ${isSkip ? 'amber' : 'ok'}`, text: isSkip ? t('skippedDup') : t('loggedOk') }),
              ]),
            ]);
          })),
        ]),
      ]),
    ]);

    container.append(toolbar, ruleCard, previewCard);
  }

  render();
}
