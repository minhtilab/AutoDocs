import { iconEl } from '../core/icons.js';
import { getLang, setLang } from '../core/i18n.js';
import { goEnterprise, navigateToPlugin } from '../core/router.js';
import { getTheme, toggleTheme } from '../core/theme.js';
import { el, iconBtn } from '../core/ui.js';
import { renderBentoAndTools } from './bento-section.js';
import { LANDING_COPY } from './copy.js';
import { renderHeroShowcase } from './hero-showcase.js';

export function renderHomePage(rootEl) {
  const lang = getLang();
  const L = LANDING_COPY[lang];
  rootEl.innerHTML = '';

  const themeBtn = el('button', {
    type: 'button',
    className: 'btn sm ghost',
    title: 'Light / Dark',
    onClick: () => {
      toggleTheme();
      themeBtn.innerHTML = '';
      themeBtn.appendChild(iconEl(getTheme() === 'light' ? 'moon' : 'sun', 15));
    },
  }, [iconEl(getTheme() === 'light' ? 'moon' : 'sun', 15)]);

  const nav = el('header', { className: 'lp-nav' }, [
    el('div', { className: 'lp-nav-inner' }, [
      el('div', { className: 'lp-brand' }, [
        el('span', { className: 'lp-brand-mark', text: 'MT' }),
        el('span', { text: 'MinhTiLab AutoDocs' }),
      ]),
      el('nav', { className: 'lp-nav-links' }, [
        el('button', {
          type: 'button',
          className: 'lp-nav-link',
          text: L.navTools,
          onClick: () => document.getElementById('lp-tools')?.scrollIntoView({ behavior: 'smooth' }),
        }),
        el('button', {
          type: 'button',
          className: 'lp-nav-link',
          text: L.navGoogle,
          onClick: () => document.getElementById('lp-google')?.scrollIntoView({ behavior: 'smooth' }),
        }),
        el('a', { className: 'lp-nav-link', href: 'https://tour.minhtilab.com', target: '_blank', rel: 'noopener', text: L.navTour }),
        el('button', { type: 'button', className: 'lp-nav-link', text: L.navTeams, onClick: () => goEnterprise() }),
      ]),
      el('div', { className: 'btn-row' }, [
        themeBtn,
        el('button', {
          type: 'button',
          className: 'btn sm',
          text: lang.toUpperCase(),
          onClick: () => setLang(lang === 'en' ? 'vi' : 'en'),
        }),
        iconBtn({
          icon: 'play',
          label: L.openStudio,
          className: 'btn sm primary',
          size: 13,
          onClick: () => navigateToPlugin('batch-docs'),
        }),
      ]),
    ]),
  ]);

  const hero = el('section', { className: 'lp-hero' }, [
    el('div', { className: 'lp-pill-top' }, [el('span', { className: 'lp-pill-dot' }), el('span', { text: L.heroPill })]),
    el('h1', { className: 'lp-h1', text: L.heroTitle }),
    el('p', { className: 'lp-lead', text: L.heroLead }),
    el('div', { className: 'lp-cta-row' }, [
      iconBtn({
        icon: 'play',
        label: L.ctaPrimary,
        className: 'btn lg primary',
        size: 15,
        onClick: () => navigateToPlugin('batch-docs'),
      }),
      el('button', {
        type: 'button',
        className: 'btn lg',
        text: L.ctaSecondary,
        onClick: () => document.getElementById('lp-tools')?.scrollIntoView({ behavior: 'smooth' }),
      }),
    ]),
    renderHeroShowcase(),
  ]);

  const footer = el('footer', { className: 'lp-footer' }, [
    el('span', { text: L.footerLeft }),
    el('div', { className: 'btn-row' }, [
      el('button', { type: 'button', className: 'btn sm ghost', text: L.navTeams, onClick: () => goEnterprise() }),
      el('a', { className: 'btn sm ghost', href: 'https://tour.minhtilab.com', target: '_blank', rel: 'noopener', text: L.navTour }),
    ]),
  ]);

  const page = el('div', { className: 'lp-root' }, [
    el('div', { className: 'lp-grid-bg' }),
    nav,
    el('main', { className: 'lp-container' }, [hero, renderBentoAndTools(), footer]),
  ]);

  rootEl.appendChild(page);
}
