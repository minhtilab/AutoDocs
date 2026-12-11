import { pick, t } from '../../core/i18n.js';
import { el, renderBlueprintBox, showToast } from '../../core/ui.js';
import { buildDriveGatekeeperAppsScript } from './blueprint.js';
import manifest from './manifest.js';
import { GATEKEEPER_PRESETS } from './presets.js';
import { buildStandardFolderTreePreview, createGateSession, expireGateSession } from './simulator.js';

export async function mount(container, ctx) {
  let activeTier = 'tier1';
  let presetKey = GATEKEEPER_PRESETS[ctx.params?.preset] ? ctx.params.preset : 'tvt-exam';
  let cfg = structuredClone(GATEKEEPER_PRESETS[presetKey]);
  let simSession = createGateSession(cfg);
  let sampleClientName = 'Pacific_Logistics_AU';

  function render() {
    container.innerHTML = '';

    const header = el('div', { className: 'plugin-header' }, [
      el('div', {}, [
        el('span', { className: 'badge', text: pick(manifest.badge) }),
        el('h1', { text: pick(manifest.title) }),
        el('p', { text: pick(manifest.subtitle) }),
      ]),
      el('div', { className: 'btn-row' }, [
        ...Object.values(GATEKEEPER_PRESETS).map((p) =>
          el('button', {
            className: `btn ${presetKey === p.id ? 'emerald' : ''}`,
            text: `⚡ ${pick(p.label)}`,
            onClick: () => {
              presetKey = p.id;
              cfg = structuredClone(GATEKEEPER_PRESETS[presetKey]);
              simSession = createGateSession(cfg);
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
      const configCard = el('div', { className: 'card' }, [
        el('div', { className: 'grid-3' }, [
          el('div', { className: 'field' }, [
            el('label', { text: 'Portal Title' }),
            el('input', {
              className: 'input',
              value: cfg.portalTitle,
              onInput: (e) => { cfg.portalTitle = e.target.value; },
            }),
          ]),
          el('div', { className: 'field' }, [
            el('label', { text: 'Allowed Window (Minutes)' }),
            el(
              'select',
              {
                className: 'select',
                onChange: (e) => {
                  cfg.durationMinutes = Number(e.target.value);
                  simSession = createGateSession(cfg);
                  render();
                },
              },
              [30, 60, 90, 120, 240].map((m) =>
                el('option', { value: m, selected: cfg.durationMinutes === m, text: `${m} Minutes` })
              )
            ),
          ]),
          el('div', { className: 'field' }, [
            el('label', { text: 'Candidate / Recipient Email' }),
            el('input', {
              className: 'input',
              value: cfg.candidateEmail,
              onInput: (e) => { cfg.candidateEmail = e.target.value; },
            }),
          ]),
        ]),
        el('div', { className: 'btn-row' }, [
          el('button', {
            className: 'btn primary',
            text: '▶ Simulate Candidate Clicking "Start My Timed Window"',
            onClick: () => {
              simSession = createGateSession(cfg);
              showToast(`Granted ${cfg.durationMinutes}m Drive Viewer permission with No-Copy lock!`);
              render();
            },
          }),
          el('button', {
            className: 'btn',
            text: '⏱ Simulate Timer Reaching 00:00 (Auto-Revoke)',
            onClick: () => {
              simSession = expireGateSession(simSession);
              showToast('1-minute sweeper revoked Drive access automatically!');
              render();
            },
          }),
          el('button', {
            className: 'btn emerald',
            text: '🔗 Get Ready-to-Deploy Google Drive Script →',
            onClick: () => { activeTier = 'tier2'; render(); },
          }),
        ]),
      ]);

      const isLive = simSession.status === 'ACTIVE_VIEWER_GRANTED';
      const simCard = el('div', { className: 'grid-2' }, [
        el('div', { className: 'card' }, [
          el('div', { className: 'btn-row', style: 'justify-content:space-between;margin-bottom:8px;' }, [
            el('strong', { text: `Candidate Gatekeeper State (${simSession.sessionId})` }),
            el('span', {
              className: `badge ${isLive ? 'emerald' : 'rose'}`,
              text: simSession.status,
            }),
          ]),
          el('div', { style: 'font-size:12.5px;color:var(--text-secondary);margin-bottom:10px;' }, [
            `Recipient: ${simSession.candidateEmail} • Window: ${simSession.durationMinutes} mins • Anti-Download Lock: ${simSession.lockCopyDownload ? 'ON (Drive API v3)' : 'OFF'}`,
          ]),
          el('pre', { className: 'code-box', style: 'max-height:160px;', text: simSession.auditEvents.join('\n') }),
        ]),
        el('div', { className: 'card' }, [
          el('strong', { text: 'Bonus: Standardized Client Drive Folder Tree Preview' }),
          el('div', { className: 'field', style: 'margin-top:8px;' }, [
            el('label', { text: 'New Client / Candidate Name (from Google Form)' }),
            el('input', {
              className: 'input',
              value: sampleClientName,
              onInput: (e) => { sampleClientName = e.target.value; render(); },
            }),
          ]),
          el('pre', {
            className: 'code-box',
            style: 'max-height:130px;',
            text: buildStandardFolderTreePreview(sampleClientName, cfg.folderBlueprint).join('\n'),
          }),
        ]),
      ]);

      container.append(configCard, simCard);
    } else {
      const idCard = el('div', { className: 'card' }, [
        el('div', { className: 'field' }, [
          el('label', { text: 'Protected Google Drive File ID (Your Exam Packet or Confidential Spec)' }),
          el('input', {
            className: 'input',
            value: cfg.targetFileId,
            onInput: (e) => { cfg.targetFileId = e.target.value; refreshBp(); },
          }),
        ]),
      ]);

      const bpBox = el('div');
      function refreshBp() {
        bpBox.innerHTML = '';
        bpBox.appendChild(
          renderBlueprintBox({
            filename: 'Timed_Drive_Gatekeeper_WebApp.gs',
            code: buildDriveGatekeeperAppsScript(cfg),
            instructions: [
              {
                en: 'Create a blank Google Sheet -> Extensions -> Apps Script -> paste this code and run setupGatekeeperTriggers() once.',
                vi: 'Tạo 1 Google Sheet mới -> Extensions -> Apps Script -> dán mã này vào và bấm chạy hàm setupGatekeeperTriggers() 1 lần.',
              },
              {
                en: 'Click Deploy -> New Deployment -> Web App. Send that Web App link to candidates: your exam stays 100% on your Google Drive!',
                vi: 'Bấm Deploy -> New Deployment -> Web App. Gửi link Web App đó cho thí sinh: đề thi nằm 100% trên Google Drive của bạn, hết giờ tự thu quyền!',
              },
            ],
          })
        );
      }
      refreshBp();
      container.append(idCard, bpBox);
    }
  }

  render();
}
