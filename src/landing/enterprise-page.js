import { iconEl } from '../core/icons.js';
import { getLang, setLang, t } from '../core/i18n.js';
import { goEnterprise, goHome, navigateToPlugin } from '../core/router.js';
import { getTheme, toggleTheme } from '../core/theme.js';
import { copyToClipboard, el, iconBtn } from '../core/ui.js';
import { LANDING_COPY } from './copy.js';

export function renderEnterprisePage(rootEl) {
  const lang = getLang();
  const L = LANDING_COPY[lang];
  if (typeof document !== 'undefined') {
    document.title = `${L.entTitle} | MinhTiLab AutoDocs`;
  }
  rootEl.replaceChildren();

  const themeBtn = el(
    'button',
    {
      type: 'button',
      className: 'btn sm ghost pill',
      title: t('toggleTheme'),
      'aria-label': t('toggleTheme'),
      onClick: () => {
        const nextTh = toggleTheme();
        themeBtn.replaceChildren(iconEl(nextTh === 'dark' ? 'sun' : 'moon', 15));
      },
    },
    [iconEl(getTheme() === 'dark' ? 'sun' : 'moon', 15)]
  );

  const nav = el('div', { className: 'lp-nav-wrap' }, [
    el('header', { className: 'lp-nav-capsule' }, [
      el('button', { type: 'button', className: 'lp-brand', onClick: () => goHome(lang) }, [
        el('span', { className: 'lp-brand-mark', text: 'MT' }),
        el('span', { className: 'lp-brand-text', text: 'MinhTiLab AutoDocs' }),
      ]),
      el('div', { className: 'btn-row' }, [
        el('button', { type: 'button', className: 'btn sm ghost pill', text: `← ${L.entBack}`, onClick: () => goHome(lang) }),
        themeBtn,
        el('button', {
          type: 'button',
          className: 'btn sm pill',
          'aria-label': t('toggleLang'),
          text: lang.toUpperCase(),
          onClick: () => {
            const next = lang === 'en' ? 'vi' : 'en';
            setLang(next, true);
            goEnterprise(next);
          },
        }),
        el('button', {
          type: 'button',
          className: 'btn sm primary pill',
          text: L.openStudio,
          onClick: () => navigateToPlugin('batch-docs'),
        }),
      ]),
    ]),
  ]);

  const body = el('main', { className: 'lp-container ent-main' }, [
    el('span', { className: 'badge', text: L.entBadge }),
    el('h1', { className: 'lp-h1', text: L.entTitle }),
    el('p', { className: 'lp-lead', text: L.entLead }),
    el('div', { className: 'grid-2' }, [
      el('div', { className: 'lp-bento-card' }, [
        el('div', {}, [
          el('span', { className: 'badge ok', text: L.entCard1Meta }),
          el('h2', { className: 'lp-tool-title', text: L.entCard1Title }),
          el('p', { text: L.entCard1Desc }),
        ]),
      ]),
      el('div', { className: 'lp-bento-card' }, [
        el('div', {}, [
          el('span', { className: 'badge ok', text: L.entCard2Meta }),
          el('h2', { className: 'lp-tool-title', text: L.entCard2Title }),
          el('p', { text: L.entCard2Desc }),
        ]),
      ]),
    ]),
    el('div', { className: 'card' }, [
      el('div', { className: 'card-title-row' }, [
        el('h2', { className: 'card-title', text: L.entBriefTitle }),
        iconBtn({
          icon: 'copy',
          label: L.entCopyBtn,
          className: 'btn sm primary',
          onClick: () => copyToClipboard(L.entBriefBody, t('briefCopied')),
        }),
      ]),
      el('pre', { className: 'code-box wrap-lines', text: L.entBriefBody }),
    ]),
  ]);

  rootEl.appendChild(el('div', { className: 'lp-root' }, [el('div', { className: 'lp-aurora' }), nav, body]));
}
