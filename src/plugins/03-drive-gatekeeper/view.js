import { pick, t } from '../../core/i18n.js';
import { el, iconBtn, renderBlueprintBox, showToast } from '../../core/ui.js';
import { buildDriveGatekeeperAppsScript } from './blueprint.js';
import { GATEKEEPER_PRESETS } from './presets.js';
import { buildStandardFolderTreePreview, createGateSession, expireGateSession } from './simulator.js';

export async function mount(container, ctx) {
  const initPreset = GATEKEEPER_PRESETS[ctx.session?.preset] ? ctx.session.preset : GATEKEEPER_PRESETS[ctx.params?.preset] ? ctx.params.preset : 'tvt-exam';
  let presetKey = initPreset;
  let cfg = ctx.session?.data?.portalTitle ? structuredClone(ctx.session.data) : structuredClone(GATEKEEPER_PRESETS[presetKey]);
  let simSession = createGateSession(cfg);

  async function persist() {
    await ctx.saveSessionData(cfg, { preset: presetKey });
  }

  function render() {
    container.innerHTML = '';

    if (ctx.mode === 'script') {
      const idCard = el('div', { className: 'card' }, [
        el('div', { className: 'field', style: 'margin:0;' }, [
          el('label', { text: t('driveFileId') }),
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
              en: 'Open Google Sheet -> Extensions -> Apps Script -> paste code and run setupGatekeeperTriggers() once.',
              vi: 'Mở Google Sheet -> Extensions -> Apps Script -> dán mã và chạy hàm setupGatekeeperTriggers() 1 lần.',
            },
            {
              en: 'Deploy as Web App. Drive API v3 blocks Download/Copy and revokes Viewer access automatically when time expires.',
              vi: 'Bấm Deploy -> Web App. Drive API v3 tự khóa Download/Copy và tự thu quyền chính xác từng phút.',
            },
          ],
        })
      );
      return;
    }

    const toolbar = el('div', { className: 'toolbar-bar' }, [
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
        el('div', { className: 'field', style: 'margin:0;' }, [
          el('label', { text: t('portalName') }),
          el('input', {
            className: 'input',
            value: cfg.portalTitle,
            onChange: async (e) => { cfg.portalTitle = e.target.value; await persist(); },
          }),
        ]),
        el('div', { className: 'field', style: 'margin:0;' }, [
          el('label', { text: t('windowMins') }),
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
        el('div', { className: 'field', style: 'margin:0;' }, [
          el('label', { text: t('recipient') }),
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
    const simGrid = el('div', { className: 'grid-2' }, [
      el('div', { className: 'card', style: 'margin-bottom:0;' }, [
        el('div', { className: 'card-title-row' }, [
          el('span', { className: 'card-title', text: simSession.sessionId }),
          el('span', { className: `badge ${isLive ? 'ok' : 'rose'}`, text: isLive ? t('activeAccess') : t('revokedAccess') }),
        ]),
        el('pre', { className: 'code-box wrap-lines', style: 'max-height:170px;', text: simSession.auditEvents.join('\n') }),
      ]),
      el('div', { className: 'card', style: 'margin-bottom:0;' }, [
        el('div', { className: 'card-title-row' }, [
          el('span', { className: 'card-title', text: t('folderTree') }),
        ]),
        el('div', { className: 'field' }, [
          el('label', { text: t('clientName') }),
          el('input', {
            className: 'input',
            value: cfg.sampleClient || 'TVT_Candidate_5917',
            onChange: async (e) => { cfg.sampleClient = e.target.value; await persist(); render(); },
          }),
        ]),
        el('pre', {
          className: 'code-box wrap-lines',
          style: 'max-height:120px;',
          text: buildStandardFolderTreePreview(cfg.sampleClient || 'TVT_Candidate_5917', cfg.folderBlueprint).join('\n'),
        }),
      ]),
    ]);

    container.append(toolbar, configCard, simGrid);
  }

  render();
}
