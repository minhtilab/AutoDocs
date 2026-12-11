import { iconEl } from '../core/icons.js';
import { getLang, setLang, t } from '../core/i18n.js';
import { goHome, navigateToPlugin } from '../core/router.js';
import { getTheme, toggleTheme } from '../core/theme.js';
import { el, iconBtn, showToast } from '../core/ui.js';
import { LANDING_COPY } from './copy.js';

export function renderEnterprisePage(rootEl) {
  const lang = getLang();
  const L = LANDING_COPY[lang];
  rootEl.innerHTML = '';

  const themeBtn = el('button', {
    type: 'button',
    className: 'btn sm ghost',
    onClick: () => {
      toggleTheme();
      themeBtn.innerHTML = '';
      themeBtn.appendChild(iconEl(getTheme() === 'light' ? 'moon' : 'sun', 15));
    },
  }, [iconEl(getTheme() === 'light' ? 'moon' : 'sun', 15)]);

  const nav = el('header', { className: 'lp-nav' }, [
    el('div', { className: 'lp-nav-inner' }, [
      el('div', { className: 'lp-brand', onClick: () => goHome() }, [
        el('span', { className: 'lp-brand-mark', text: 'MT' }),
        el('span', { text: 'MinhTiLab AutoDocs' }),
      ]),
      el('div', { className: 'btn-row' }, [
        el('button', { type: 'button', className: 'btn sm ghost', text: `← ${L.entBack}`, onClick: () => goHome() }),
        themeBtn,
        el('button', { type: 'button', className: 'btn sm', text: lang.toUpperCase(), onClick: () => setLang(lang === 'en' ? 'vi' : 'en') }),
        el('button', { type: 'button', className: 'btn sm primary', text: L.openStudio, onClick: () => navigateToPlugin('batch-docs') }),
      ]),
    ]),
  ]);

  const briefText = `Hi MinhTiLab Engineering Team,\nWe use Google Workspace and need a custom multi-staff setup:\n1. Company / Industry (e.g. Distribution, Tour/DMC, Procurement):\n2. Team Size:\n3. Workflow to automate (Sheets / Docs / Drive / Gmail / Calendar):`;

  const body = el('div', { className: 'lp-container', style: 'padding-top:48px;padding-bottom:64px;max-width:880px;' }, [
    el('span', { className: 'badge', text: L.entBadge }),
    el('h1', { style: 'font-size:32px;margin:12px 0 12px;letter-spacing:-0.03em;', text: L.entTitle }),
    el('p', { style: 'font-size:15px;color:var(--text-muted);margin:0 0 28px;line-height:1.6;', text: L.entLead }),
    el('div', { className: 'grid-2', style: 'margin-bottom:24px;' }, [
      el('div', { className: 'lp-bento-card' }, [
        el('div', {}, [
          el('span', { className: 'badge ok', text: L.entCard1Meta }),
          el('h3', { style: 'margin:10px 0 8px;font-size:18px;', text: L.entCard1Title }),
          el('p', { style: 'margin:0;color:var(--text-muted);font-size:13.5px;', text: L.entCard1Desc }),
        ]),
      ]),
      el('div', { className: 'lp-bento-card' }, [
        el('div', {}, [
          el('span', { className: 'badge ok', text: L.entCard2Meta }),
          el('h3', { style: 'margin:10px 0 8px;font-size:18px;', text: L.entCard2Title }),
          el('p', { style: 'margin:0;color:var(--text-muted);font-size:13.5px;', text: L.entCard2Desc }),
        ]),
      ]),
    ]),
    el('div', { className: 'card' }, [
      el('div', { className: 'card-title-row' }, [
        el('span', { className: 'card-title', text: 'Standard Project Brief Template' }),
        iconBtn({
          icon: 'copy',
          label: L.entCopyBtn,
          className: 'btn sm primary',
          onClick: async () => {
            try { await navigator.clipboard.writeText(briefText); } catch (_) {}
            showToast(t('briefCopied'));
          },
        }),
      ]),
      el('pre', { className: 'code-box wrap-lines', text: briefText }),
    ]),
  ]);

  rootEl.appendChild(el('div', { className: 'lp-root' }, [nav, body]));
}
