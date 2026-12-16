import { brandChipEl } from '../core/brand-icons.js';
import { iconEl } from '../core/icons.js';
import { getLang, setLang, t } from '../core/i18n.js';
import { goEnterprise, goHome, navigateToPlugin, withBase } from '../core/router.js';
import { getTheme, toggleTheme } from '../core/theme.js';
import { el } from '../core/ui.js';
import { renderBentoAndTools } from './bento-section.js';
import { LANDING_COPY } from './copy.js';
import { renderHeroShowcase } from './hero-showcase.js';

export function renderHomePage(rootEl) {
  const lang = getLang();
  const L = LANDING_COPY[lang];
  if (typeof document !== 'undefined') {
    document.title =
      lang === 'vi'
        ? 'MinhTiLab AutoDocs — Trạm Trộn Văn Bản, Kho BOM & Google Workspace Miễn Phí (Local-First)'
        : 'MinhTiLab AutoDocs — Free Local-First Paperwork & Google Workspace Studio';
  }
  rootEl.replaceChildren();

  let mobileNavOpen = false;
  const navLinks = el('nav', { className: 'lp-nav-links', 'aria-label': 'Primary' }, [
    el('button', {
      type: 'button',
      className: 'lp-nav-link',
      text: L.navTools,
      onClick: () => {
        mobileNavOpen = false;
        navLinks.classList.remove('open');
        document.getElementById('lp-tools')?.scrollIntoView({ behavior: 'smooth' });
      },
    }),
    el('button', {
      type: 'button',
      className: 'lp-nav-link',
      text: L.navGoogle,
      onClick: () => {
        mobileNavOpen = false;
        navLinks.classList.remove('open');
        document.getElementById('lp-google')?.scrollIntoView({ behavior: 'smooth' });
      },
    }),
    el('a', { className: 'lp-nav-link', href: 'https://tour.minhtilab.com', target: '_blank', rel: 'noopener noreferrer', text: L.navTour }),
    el('button', { type: 'button', className: 'lp-nav-link', text: L.navTeams, onClick: () => goEnterprise(lang) }),
  ]);

  const menuBtn = el(
    'button',
    {
      type: 'button',
      className: 'btn sm ghost pill lp-menu-toggle',
      'aria-label': t('toggleMenu'),
      'aria-expanded': 'false',
      onClick: () => {
        mobileNavOpen = !mobileNavOpen;
        navLinks.classList.toggle('open', mobileNavOpen);
        menuBtn.setAttribute('aria-expanded', String(mobileNavOpen));
        menuBtn.replaceChildren(iconEl(mobileNavOpen ? 'close' : 'menu', 15));
      },
    },
    [iconEl('menu', 15)]
  );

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
      navLinks,
      el('div', { className: 'btn-row' }, [
        menuBtn,
        themeBtn,
        el('button', {
          type: 'button',
          className: 'btn sm pill',
          'aria-label': t('toggleLang'),
          text: lang.toUpperCase(),
          onClick: () => {
            const next = lang === 'en' ? 'vi' : 'en';
            setLang(next, true);
            if (typeof window !== 'undefined' && /\/(en|vi)(\/|$)/.test(window.location.pathname)) {
              goHome(next);
            }
          },
        }),
        el(
          'button',
          {
            type: 'button',
            className: 'btn sm primary pill',
            onClick: () => navigateToPlugin('batch-docs'),
          },
          [iconEl('play', 12), el('span', { text: L.openStudio })]
        ),
      ]),
    ]),
  ]);

  const titleEl = el('h1', { className: 'lp-h1' }, [
    lang === 'vi' ? 'Tự động hóa việc giấy tờ ngay trên ' : 'Automate everyday paperwork inside ',
    el('span', {
      className: 'lp-h1-accent',
      text: lang === 'vi' ? 'Trình duyệt & Google Workspace' : 'your browser & Google Workspace',
    }),
    '.',
  ]);

  const brandStrip = el('div', { className: 'lp-brand-strip' }, [
    brandChipEl('excel'),
    brandChipEl('word'),
    brandChipEl('sheets'),
    brandChipEl('drive'),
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
      el('a', { className: 'btn sm ghost', href: withBase('llms.txt'), target: '_blank', rel: 'noopener noreferrer', text: 'llms.txt' }),
      el('a', { className: 'btn sm ghost', href: withBase('.well-known/ai-catalog.json'), target: '_blank', rel: 'noopener noreferrer', text: 'WebMCP Catalog' }),
      el('button', { type: 'button', className: 'btn sm ghost', text: L.navTeams, onClick: () => goEnterprise(lang) }),
      el('a', { className: 'btn sm ghost', href: 'https://minhtilab.com', target: '_blank', rel: 'noopener noreferrer', text: 'minhtilab.com' }),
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
