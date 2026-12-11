import { iconEl } from '../../core/icons.js';
import { pick, t } from '../../core/i18n.js';
import { el, iconBtn, renderBlueprintBox, showToast } from '../../core/ui.js';
import { buildDriveGatekeeperAppsScript } from './blueprint.js';
import manifest from './manifest.js';
import { GATEKEEPER_PRESETS } from './presets.js';
import { buildStandardFolderTreePreview, createGateSession, expireGateSession } from './simulator.js';

export async function mount(container, ctx) {
  let activeTier = 'tier1';
  const initPreset = GATEKEEPER_PRESETS[ctx.session?.preset] ? ctx.session.preset : GATEKEEPER_PRESETS[ctx.params?.preset] ? ctx.params.preset : 'tvt-exam';
  let presetKey = initPreset;
  let cfg = ctx.session?.data?.portalTitle ? structuredClone(ctx.session.data) : structuredClone(GATEKEEPER_PRESETS[presetKey]);
  let simSession = createGateSession(cfg);
  let sampleClientName = 'Pacific_Logistics_AU';

  async function persist() {
    await ctx.saveSessionData(cfg, { preset: presetKey });
  }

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
      }, [iconEl('shield', 14), el('span', { text: t('tier1Tab') })]),
      el('button', {
        type: 'button',
        className: `tier-tab ${activeTier === 'tier2' ? 'active' : ''}`,
        onClick: () => { activeTier = 'tier2'; render(); },
      }, [iconEl('code', 14), el('span', { text: t('tier2Tab') })]),
    ]);

    container.append(header, tabs);

    if (activeTier === 'tier2') {
      const idCard = el('div', { className: 'card' }, [
        el('div', { className: 'field' }, [
          el('label', { text: 'Protected Google Drive File ID (Your Exam Packet or Confidential Spec)' }),
          el('input', {
            className: 'input',
            value: cfg.targetFileId,
            onChange: async (e) => { cfg.targetFileId = e.target.value; await persist(); render(); },
          }),
        ]),
      ]);
      container.append(
        idCard,
        renderBlueprintBox({
          filename: 'Timed_Drive_Gatekeeper_WebApp.gs',
          code: buildDriveGatekeeperAppsScript(cfg),
          instructions: [
            {
              en: 'Create a Google Sheet -> Extensions -> Apps Script -> paste code and run setupGatekeeperTriggers() once.',
              vi: 'Tạo 1 Google Sheet -> Extensions -> Apps Script -> dán mã và chạy hàm setupGatekeeperTriggers() 1 lần.',
            },
            {
              en: 'Click Deploy -> Web App. Candidates open your link; Drive API v3 locks Copy/Download and auto-revokes on expiry.',
              vi: 'Bấm Deploy -> Web App. Thí sinh mở link; Drive API v3 tự khóa Copy/Download và tự động thu quyền đúng từng phút.',
            },
          ],
        })
      );
      return;
    }

    const configCard = el('div', { className: 'card' }, [
      el('div', { className: 'grid-3' }, [
        el('div', { className: 'field' }, [
          el('label', { text: 'Portal Title' }),
          el('input', {
            className: 'input',
            value: cfg.portalTitle,
            onChange: async (e) => { cfg.portalTitle = e.target.value; await persist(); },
          }),
        ]),
        el('div', { className: 'field' }, [
          el('label', { text: 'Allowed Window (Minutes)' }),
          el(
            'select',
            {
              className: 'select',
              onChange: async (e) => {
                cfg.durationMinutes = Number(e.target.value);
                simSession = createGateSession(cfg);
                await persist();
                render();
              },
            },
            [30, 60, 90, 120, 240].map((m) => el('option', { value: m, selected: cfg.durationMinutes === m, text: `${m} Minutes` }))
          ),
        ]),
        el('div', { className: 'field' }, [
          el('label', { text: 'Candidate / Recipient Email' }),
          el('input', {
            className: 'input',
            value: cfg.candidateEmail,
            onChange: async (e) => { cfg.candidateEmail = e.target.value; await persist(); },
          }),
        ]),
      ]),
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'play',
          label: 'Simulate Candidate Starting Timed Window',
          className: 'btn primary',
          onClick: () => {
            simSession = createGateSession(cfg);
            showToast(`Granted ${cfg.durationMinutes}m Viewer permission with Drive v3 No-Copy lock.`);
            render();
          },
        }),
        iconBtn({
          icon: 'refresh',
          label: 'Simulate Timer Expiry (Auto-Revoke)',
          className: 'btn',
          onClick: () => {
            simSession = expireGateSession(simSession);
            showToast('1-minute sweeper revoked Drive access.');
            render();
          },
        }),
        iconBtn({
          icon: 'code',
          label: 'View Google Drive Web App Script',
          className: 'btn',
          onClick: () => { activeTier = 'tier2'; render(); },
        }),
      ]),
    ]);

    const isLive = simSession.status === 'ACTIVE_VIEWER_GRANTED';
    const simGrid = el('div', { className: 'grid-2' }, [
      el('div', { className: 'card' }, [
        el('div', { className: 'btn-row', style: 'justify-content:space-between;margin-bottom:8px;' }, [
          el('strong', { text: `Session Audit (${simSession.sessionId})` }),
          el('span', { className: `badge ${isLive ? 'ok' : 'rose'}`, text: simSession.status }),
        ]),
        el('div', { style: 'font-size:12.5px;color:var(--text-muted);margin-bottom:10px;' }, [
          `${simSession.candidateEmail} • ${simSession.durationMinutes}m • Copy/Download Lock: ${simSession.lockCopyDownload ? 'ON (Drive API v3)' : 'OFF'}`,
        ]),
        el('pre', { className: 'code-box', style: 'max-height:160px;', text: simSession.auditEvents.join('\n') }),
      ]),
      el('div', { className: 'card' }, [
        el('strong', { text: 'Standardized Client Drive Folder Tree' }),
        el('div', { className: 'field', style: 'margin-top:8px;' }, [
          el('label', { text: 'Client / Candidate Name (from Google Form)' }),
          el('input', {
            className: 'input',
            value: sampleClientName,
            onChange: (e) => { sampleClientName = e.target.value; render(); },
          }),
        ]),
        el('pre', {
          className: 'code-box',
          style: 'max-height:130px;',
          text: buildStandardFolderTreePreview(sampleClientName, cfg.folderBlueprint).join('\n'),
        }),
      ]),
    ]);

    container.append(configCard, simGrid);
  }

  render();
}
