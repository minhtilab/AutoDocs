import { iconEl } from '../../core/icons.js';
import { pick, t } from '../../core/i18n.js';
import { el, iconBtn, renderBlueprintBox, showToast } from '../../core/ui.js';
import { buildGmailLoggerAppsScript } from './blueprint.js';
import manifest from './manifest.js';
import { GMAIL_PRESETS } from './presets.js';
import { simulateEmailExtraction } from './simulator.js';

export async function mount(container, ctx) {
  let activeTier = 'tier1';
  const initPreset = GMAIL_PRESETS[ctx.session?.preset] ? ctx.session.preset : GMAIL_PRESETS[ctx.params?.preset] ? ctx.params.preset : 'ap-invoices';
  let presetKey = initPreset;
  let cfg = ctx.session?.data?.gmailQuery ? structuredClone(ctx.session.data) : structuredClone(GMAIL_PRESETS[presetKey]);
  let testDedupe = false;

  async function persist() {
    await ctx.saveSessionData(cfg, { preset: presetKey });
  }

  function render() {
    container.innerHTML = '';
    const seen = testDedupe ? new Set([cfg.sampleEmails[0]?.msgId]) : new Set();
    const extracted = simulateEmailExtraction(cfg.sampleEmails, seen);

    const header = el('div', { className: 'plugin-header' }, [
      el('div', {}, [
        el('span', { className: 'badge', text: pick(manifest.badge) }),
        el('h1', { text: pick(manifest.title) }),
        el('p', { text: pick(manifest.subtitle) }),
      ]),
      el('div', { className: 'btn-row' }, [
        ...Object.values(GMAIL_PRESETS).map((p) =>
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
      }, [iconEl('mail', 14), el('span', { text: t('tier1Tab') })]),
      el('button', {
        type: 'button',
        className: `tier-tab ${activeTier === 'tier2' ? 'active' : ''}`,
        onClick: () => { activeTier = 'tier2'; render(); },
      }, [iconEl('code', 14), el('span', { text: t('tier2Tab') })]),
    ]);

    container.append(header, tabs);

    if (activeTier === 'tier2') {
      const folderInputCard = el('div', { className: 'card' }, [
        el('div', { className: 'grid-2' }, [
          el('div', { className: 'field' }, [
            el('label', { text: 'Target Google Drive Archive Folder ID' }),
            el('input', {
              className: 'input',
              value: cfg.driveFolderId,
              onChange: async (e) => { cfg.driveFolderId = e.target.value; await persist(); render(); },
            }),
          ]),
          el('div', { className: 'field' }, [
            el('label', { text: 'Processed Gmail Label Name' }),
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
          instructions: [
            {
              en: 'Create a Gmail Filter applying label "To-Process" to matching emails, then paste this script into your Google Sheet.',
              vi: 'Tạo Bộ lọc Gmail tự gắn nhãn "To-Process" cho email cần bắt, rồi dán mã này vào Google Sheet.',
            },
            {
              en: 'Run install5MinGmailPoller() once -> polls every 5 mins, skips duplicate Message_IDs, archives PDFs to Drive, and pins Calendar.',
              vi: 'Chạy hàm install5MinGmailPoller() 1 lần -> quét 5 phút/lần, chống ghi trùng Message_ID, lưu PDF theo Năm-Tháng và ghim Calendar.',
            },
          ],
        })
      );
      return;
    }

    const ruleCard = el('div', { className: 'card' }, [
      el('div', { className: 'grid-2' }, [
        el('div', { className: 'field' }, [
          el('label', { text: 'Gmail Search Filter Query (Saved to Current Session)' }),
          el('input', {
            className: 'input',
            value: cfg.gmailQuery,
            onChange: async (e) => { cfg.gmailQuery = e.target.value; await persist(); },
          }),
        ]),
        el('div', { className: 'field' }, [
          el('label', { text: 'Test Incoming Email Body (Edit Locally to Preview Extraction)' }),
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
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'shield',
          label: testDedupe ? 'Message-ID Dedupe Active (Row #1 Skipped)' : 'Test Re-Polling Inbox (Verify Message-ID Dedupe)',
          className: 'btn primary',
          onClick: () => {
            testDedupe = !testDedupe;
            showToast(testDedupe ? '2nd poll simulated: duplicate Message_ID skipped.' : 'Reset Message_ID ledger.');
            render();
          },
        }),
        iconBtn({
          icon: 'code',
          label: 'Generate Quota-Safe Apps Script (.gs)',
          className: 'btn',
          onClick: () => { activeTier = 'tier2'; render(); },
        }),
      ]),
    ]);

    const previewCard = el('div', { className: 'card' }, [
      el('div', { style: 'font-weight:600;margin-bottom:10px;font-size:13.5px;', text: 'Extracted Output -> Google Sheets Row + Drive Path + Calendar Event' }),
      el('div', { className: 'table-wrap' }, [
        el('table', { className: 'data-table responsive-cards' }, [
          el('thead', {}, [
            el('tr', {}, [
              el('th', { text: 'Msg ID' }),
              el('th', { text: 'Reference' }),
              el('th', { text: 'Amount' }),
              el('th', { text: 'Calendar Date' }),
              el('th', { text: 'Drive Archive Path' }),
              el('th', { text: 'Status' }),
            ]),
          ]),
          el('tbody', {}, extracted.map((row) =>
            el('tr', {}, [
              el('td', { 'data-label': 'Msg ID', style: 'font-family:var(--font-mono);', text: row.msgId }),
              el('td', { 'data-label': 'Reference', style: 'font-weight:600;', text: row.refCode }),
              el('td', { 'data-label': 'Amount', text: row.extractedAmount }),
              el('td', { 'data-label': 'Calendar Date', text: row.targetDate }),
              el('td', { 'data-label': 'Drive Path', style: 'font-family:var(--font-mono);', text: row.driveArchivePath }),
              el('td', { 'data-label': 'Status' }, [
                el('span', { className: `badge ${row.status.startsWith('SKIPPED') ? 'amber' : 'ok'}`, text: row.status }),
              ]),
            ])
          )),
        ]),
      ]),
    ]);

    container.append(ruleCard, previewCard);
  }

  render();
}
