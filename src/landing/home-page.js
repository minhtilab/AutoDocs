import { brandChipEl } from '../core/brand-icons.js';
import { iconEl } from '../core/icons.js';
import { getLang, setLang } from '../core/i18n.js';
import { goEnterprise, navigateToPlugin } from '../core/router.js';
import { getTheme, toggleTheme } from '../core/theme.js';
import { el } from '../core/ui.js';
import { renderBentoAndTools } from './bento-section.js';
import { LANDING_COPY } from './copy.js';
import { renderHeroShowcase } from './hero-showcase.js';

export function renderHomePage(rootEl) {
  const lang = getLang();
  const L = LANDING_COPY[lang];
  rootEl.innerHTML = '';

  const themeBtn = el(
    'button',
    {
      type: 'button',
      className: 'btn sm ghost',
      style: 'border-radius:999px;',
      title: 'Light / Dark',
      onClick: () => {
        toggleTheme();
        themeBtn.innerHTML = '';
        themeBtn.appendChild(iconEl(getTheme() === 'light' ? 'moon' : 'sun', 15));
      },
    },
    [iconEl(getTheme() === 'light' ? 'moon' : 'sun', 15)]
  );

  const nav = el('div', { className: 'lp-nav-wrap' }, [
    el('header', { className: 'lp-nav-capsule' }, [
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
          style: 'border-radius:999px;',
          text: lang.toUpperCase(),
          onClick: () => setLang(lang === 'en' ? 'vi' : 'en', true),
        }),
        el(
          'button',
          {
            type: 'button',
            className: 'btn sm primary',
            style: 'border-radius:999px;padding:0 14px;',
            onClick: () => navigateToPlugin('batch-docs'),
          },
          [iconEl('play', 12), el('span', { text: L.openStudio })]
        ),
      ]),
    ]),
  ]);

  const titleEl = el('h1', { className: 'lp-h1' });
  if (lang === 'vi') {
    titleEl.innerHTML = 'Tự động hóa việc giấy tờ ngay trên <span class="lp-h1-accent">Trình duyệt &amp; Google Workspace</span>.';
  } else {
    titleEl.innerHTML = 'Automate everyday paperwork inside <span class="lp-h1-accent">your browser &amp; Google Workspace</span>.';
  }

  const brandStrip = el('div', { className: 'lp-brand-strip' }, [
    brandChipEl('excel'),
    brandChipEl('word'),
    brandChipEl('pdf'),
    brandChipEl('sheets'),
    brandChipEl('docs'),
    brandChipEl('drive'),
    brandChipEl('gmail'),
    brandChipEl('calendar'),
  ]);

  const hero = el('section', { className: 'lp-hero' }, [
    el('div', { className: 'lp-pill-top' }, [el('span', { className: 'lp-pill-dot' }), el('span', { text: L.heroPill })]),
    titleEl,
    el('p', { className: 'lp-lead', text: L.heroLead }),
    brandStrip,
    el('div', { className: 'lp-cta-row' }, [
      el(
        'button',
        { type: 'button', className: 'lp-btn-glow', onClick: () => navigateToPlugin('batch-docs') },
        [iconEl('play', 15), el('span', { text: L.ctaPrimary })]
      ),
      el('button', {
        type: 'button',
        className: 'lp-btn-sec',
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

  rootEl.appendChild(
    el('div', { className: 'lp-root' }, [
      el('div', { className: 'lp-aurora' }),
      el('div', { className: 'lp-grid-bg' }),
      nav,
      el('main', { className: 'lp-container' }, [hero, renderBentoAndTools(), footer]),
    ])
  );
}
