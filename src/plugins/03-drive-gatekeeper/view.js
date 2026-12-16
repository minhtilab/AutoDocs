import { pick, t } from '../../core/i18n.js';
import { el, iconBtn, renderBlueprintBox, showToast } from '../../core/ui.js';
import { buildDriveGatekeeperAppsScript, GATEKEEPER_OAUTH_SCOPES } from './blueprint.js';
import { GATEKEEPER_PRESETS } from './presets.js';
import { buildStandardFolderTreePreview, createGateSession, expireGateSession } from './simulator.js';

function formatCountdown(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export async function mount(container, ctx) {
  const initPreset = GATEKEEPER_PRESETS[ctx.session?.preset] ? ctx.session.preset : GATEKEEPER_PRESETS[ctx.params?.preset] ? ctx.params.preset : 'tvt-exam';
  let presetKey = initPreset;
  let cfg = ctx.session?.data?.portalTitle ? structuredClone(ctx.session.data) : structuredClone(GATEKEEPER_PRESETS[presetKey]);
  let simSession = createGateSession(cfg);
  let tickTimer = null;
  let liveBadgeNode = null;

  async function persist() {
    await ctx.saveSessionData(cfg, { preset: presetKey });
  }

  function startCountdownLoop() {
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = setInterval(() => {
      if (simSession.status !== 'ACTIVE_VIEWER_GRANTED') return;
      simSession.remainingSeconds = Math.max(0, (simSession.remainingSeconds || 0) - 1);
      if (simSession.remainingSeconds === 0) {
        simSession = expireGateSession(simSession);
        render();
        return;
      }
      if (liveBadgeNode) {
        liveBadgeNode.textContent = `${t('activeAccess')} • ${formatCountdown(simSession.remainingSeconds)}`;
      }
    }, 1000);
  }

  function render() {
    container.replaceChildren();

    if (ctx.mode === 'script') {
      const idCard = el('div', { className: 'card' }, [
        el('label', { className: 'field no-mb' }, [
          el('span', { className: 'field-label', text: t('driveFileId') }),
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
          scopes: GATEKEEPER_OAUTH_SCOPES,
          instructions: [
            {
              en: 'Open Google Sheet -> Extensions -> Apps Script -> paste code, run setupGatekeeperTriggers() once, and issue Invite Tokens from the menu.',
              vi: 'Mở Google Sheet -> Extensions -> Apps Script -> dán mã, chạy setupGatekeeperTriggers() 1 lần và cấp mã mời Token từ menu.',
            },
            {
              en: 'Deploy as Web App. Token-gated POST activates Drive API v3 No-Copy lock and auto-revokes Viewer access on expiry.',
              vi: 'Bấm Deploy -> Web App. Ứng viên nhập đúng Token mới mở tính giờ, tự khóa Download/Copy và tự thu quyền khi về 00:00.',
            },
          ],
        })
      );
      return;
    }

    const toolbar = el('div', { className: 'toolbar-bar', 'data-webmcp-tool': 'timed_google_drive_gatekeeper' }, [
      el('div', { className: 'seg-switch' }, Object.values(GATEKEEPER_PRESETS).map((p) =>
        el('button', {
          type: 'button',
          className: `seg-btn ${presetKey === p.id ? 'active' : ''}`,
          text: pick(p.label),
          onClick: () => ctx.setPresetParam(p.id),
        })
      )),
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'play',
          label: t('simStart'),
          className: 'btn sm primary',
          onClick: () => {
            simSession = createGateSession(cfg);
            showToast(`${cfg.durationMinutes}m window started`);
            render();
          },
        }),
        iconBtn({
          icon: 'refresh',
          label: t('simExpire'),
          className: 'btn sm',
          onClick: () => {
            simSession = expireGateSession(simSession);
            showToast(t('revokedAccess'));
            render();
          },
        }),
      ]),
    ]);

    const configCard = el('div', { className: 'card' }, [
      el('div', { className: 'grid-3' }, [
        el('label', { className: 'field no-mb' }, [
          el('span', { className: 'field-label', text: t('portalName') }),
          el('input', {
            className: 'input',
            value: cfg.portalTitle,
            onChange: async (e) => { cfg.portalTitle = e.target.value; await persist(); },
          }),
        ]),
        el('label', { className: 'field no-mb' }, [
          el('span', { className: 'field-label', text: t('windowMins') }),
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
            [30, 60, 90, 120, 240].map((m) => el('option', { value: m, selected: cfg.durationMinutes === m, text: `${m} min` }))
          ),
        ]),
        el('label', { className: 'field no-mb' }, [
          el('span', { className: 'field-label', text: t('recipient') }),
          el('input', {
            className: 'input',
            value: cfg.candidateEmail,
            onChange: async (e) => {
              cfg.candidateEmail = e.target.value;
              simSession = createGateSession(cfg);
              await persist();
              render();
            },
          }),
        ]),
      ]),
    ]);

    const isLive = simSession.status === 'ACTIVE_VIEWER_GRANTED';
    liveBadgeNode = el('span', {
      className: `badge ${isLive ? 'ok' : 'rose'}`,
      text: isLive ? `${t('activeAccess')} • ${formatCountdown(simSession.remainingSeconds)}` : t('revokedAccess'),
    });

    const simGrid = el('div', { className: 'grid-2' }, [
      el('div', { className: 'card no-mb' }, [
        el('div', { className: 'card-title-row' }, [
          el('h2', { className: 'card-title', text: simSession.sessionId }),
          liveBadgeNode,
        ]),
        el('pre', { className: 'code-box compact wrap-lines', text: simSession.auditEvents.join('\n') }),
      ]),
      el('div', { className: 'card no-mb' }, [
        el('div', { className: 'card-title-row' }, [
          el('h2', { className: 'card-title', text: t('folderTree') }),
        ]),
        el('label', { className: 'field' }, [
          el('span', { className: 'field-label', text: t('clientName') }),
          el('input', {
            className: 'input',
            value: cfg.sampleClient || 'TVT_Candidate_5917',
            onChange: async (e) => { cfg.sampleClient = e.target.value; await persist(); render(); },
          }),
        ]),
        el('pre', {
          className: 'code-box compact wrap-lines',
          text: buildStandardFolderTreePreview(cfg.sampleClient || 'TVT_Candidate_5917', cfg.folderBlueprint).join('\n'),
        }),
      ]),
    ]);

    container.append(toolbar, configCard, simGrid);
  }

  render();
  startCountdownLoop();
  return () => {
    if (tickTimer) clearInterval(tickTimer);
  };
}
