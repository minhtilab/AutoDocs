import { pick, t } from '../../core/i18n.js';
import { el, renderBlueprintBox, showToast } from '../../core/ui.js';
import { buildGmailLoggerAppsScript } from './blueprint.js';
import manifest from './manifest.js';
import { GMAIL_PRESETS } from './presets.js';
import { simulateEmailExtraction } from './simulator.js';

export async function mount(container, ctx) {
  let activeTier = 'tier1';
  let presetKey = GMAIL_PRESETS[ctx.params?.preset] ? ctx.params.preset : 'ap-invoices';
  let cfg = structuredClone(GMAIL_PRESETS[presetKey]);
  let testDedupe = false;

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
            className: `btn ${presetKey === p.id ? 'emerald' : ''}`,
            text: `⚡ ${pick(p.label)}`,
            onClick: () => {
              presetKey = p.id;
              cfg = structuredClone(GMAIL_PRESETS[presetKey]);
              testDedupe = false;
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

    if (activeTier === 'tier1') {
      const ruleCard = el('div', { className: 'card' }, [
        el('div', { className: 'grid-2' }, [
          el('div', { className: 'field' }, [
            el('label', { text: '1. Gmail Search Filter Query (Polled Every 5 Mins)' }),
            el('input', {
              className: 'input',
              value: cfg.gmailQuery,
              onInput: (e) => { cfg.gmailQuery = e.target.value; },
            }),
          ]),
          el('div', { className: 'field' }, [
            el('label', { text: '2. Test Raw Incoming Email Body (Edit Locally in RAM to Test Extraction)' }),
            el('textarea', {
              className: 'textarea',
              onInput: (e) => {
                cfg.sampleEmails[0].body = e.target.value;
                render();
              },
            }, cfg.sampleEmails[0]?.body || ''),
          ]),
        ]),
        el('div', { className: 'btn-row' }, [
          el('button', {
            className: 'btn primary',
            text: testDedupe ? '✓ Message-ID Dedupe Active (Row #1 Skipped)' : '🛡 Simulate Re-Polling Same Inbox (Test Message-ID Dedupe)',
            onClick: () => {
              testDedupe = !testDedupe;
              showToast(testDedupe ? 'Simulated 2nd poll: already-logged Message_ID skipped cleanly!' : 'Reset Message_ID ledger.');
              render();
            },
          }),
          el('button', {
            className: 'btn emerald',
            text: '🔗 Generate Quota-Safe Apps Script (.GS) →',
            onClick: () => { activeTier = 'tier2'; render(); },
          }),
        ]),
      ]);

      const previewCard = el('div', { className: 'card' }, [
        el('div', { style: 'font-weight:700;margin-bottom:10px;', text: 'Dry-Run Output: Google Sheets Ledger + Drive YYYY/MM Path + Calendar Pin' }),
        el('div', { className: 'table-wrap' }, [
          el('table', { className: 'data-table' }, [
            el('thead', {}, [
              el('tr', {}, [
                el('th', { text: 'Msg ID' }),
                el('th', { text: 'Ref Code' }),
                el('th', { text: 'Amount' }),
                el('th', { text: 'Calendar Date' }),
                el('th', { text: 'Drive Archive Path' }),
                el('th', { text: 'Pipeline Result' }),
              ]),
            ]),
            el('tbody', {}, extracted.map((row) =>
              el('tr', {}, [
                el('td', { style: 'font-family:var(--font-mono);', text: row.msgId }),
                el('td', { style: 'font-weight:700;', text: row.refCode }),
                el('td', { text: row.extractedAmount }),
                el('td', { text: row.targetDate }),
                el('td', { style: 'font-family:var(--font-mono);', text: row.driveArchivePath }),
                el('td', {}, [
                  el('span', {
                    className: `badge ${row.status.startsWith('SKIPPED') ? 'amber' : 'emerald'}`,
                    text: row.status,
                  }),
                ]),
              ])
            )),
          ]),
        ]),
      ]);

      container.append(ruleCard, previewCard);
    } else {
      const folderInputCard = el('div', { className: 'card' }, [
        el('div', { className: 'grid-2' }, [
          el('div', { className: 'field' }, [
            el('label', { text: 'Target Google Drive Archive Folder ID' }),
            el('input', {
              className: 'input',
              value: cfg.driveFolderId,
              onInput: (e) => { cfg.driveFolderId = e.target.value; refreshBp(); },
            }),
          ]),
          el('div', { className: 'field' }, [
            el('label', { text: 'Processed Gmail Label Name' }),
            el('input', {
              className: 'input',
              value: cfg.processedLabel,
              onInput: (e) => { cfg.processedLabel = e.target.value; refreshBp(); },
            }),
          ]),
        ]),
      ]);

      const bpWrap = el('div');
      function refreshBp() {
        bpWrap.innerHTML = '';
        bpWrap.appendChild(
          renderBlueprintBox({
            filename: 'Gmail_To_Drive_Sheets_Calendar_Poller.gs',
            code: buildGmailLoggerAppsScript(cfg),
            instructions: [
              {
                en: 'Create a Gmail Filter moving matching incoming emails into label "To-Process", then paste this script into your tracking Google Sheet.',
                vi: 'Tạo Bộ lọc trong Gmail tự gắn nhãn "To-Process" cho email cần theo dõi, rồi dán mã này vào Google Sheet quản lý.',
              },
              {
                en: 'Run install5MinGmailPoller() once -> polls every 5 mins, skips duplicate Message_IDs, files PDFs into YYYY-MM Drive folders, and pins Calendar dates.',
                vi: 'Chạy hàm install5MinGmailPoller() 1 lần -> tự quét 5 phút/lần, chống ghi trùng Message_ID, lưu file đính kèm theo Năm-Tháng trên Drive và ghim lịch Calendar.',
              },
            ],
          })
        );
      }
      refreshBp();
      container.append(folderInputCard, bpWrap);
    }
  }

  render();
}
