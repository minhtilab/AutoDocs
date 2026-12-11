// Dedicated Full-Wide 6-Block Tool Landing Surface (/en/<slug>/ & /vi/<slug>/)
// Matches 1-to-1 with Build-Time Static SSG HTML (Zero Cloaking, Zapier 5%-Conversion Anatomy).

import { iconEl } from '../core/icons.js';
import { getLang, pick, setLang } from '../core/i18n.js';
import { listPlugins } from '../core/registry.js';
import { buildToolSeoHref, goEnterprise, goHome, goToolSeo, navigateToPlugin, withBase } from '../core/router.js';
import { getTheme, toggleTheme } from '../core/theme.js';
import { el, iconBtn } from '../core/ui.js';

export function renderToolSeoPage(rootEl, plugin, routeLang = '') {
  if (routeLang === 'en' || routeLang === 'vi') setLang(routeLang, false);
  const lang = getLang();
  const S = plugin?.seo?.[lang] || plugin?.seo?.en;
  if (!plugin || !S) {
    goHome();
    return;
  }

  if (typeof document !== 'undefined') {
    document.title = S.metaTitle;
  }
  rootEl.innerHTML = '';

  const themeBtn = el(
    'button',
    {
      type: 'button',
      className: 'btn sm ghost',
      style: 'border-radius:999px;',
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
      el('div', { className: 'lp-brand', onClick: () => goHome(lang) }, [
        el('span', { className: 'lp-brand-mark', text: 'MT' }),
        el('span', { text: 'MinhTiLab AutoDocs' }),
      ]),
      el('div', { className: 'btn-row' }, [
        el('button', {
          type: 'button',
          className: 'btn sm ghost',
          text: lang === 'vi' ? '← Tất cả công cụ' : '← All Free Tools',
          onClick: () => goHome(lang),
        }),
        themeBtn,
        el('button', {
          type: 'button',
          className: 'btn sm',
          style: 'border-radius:999px;',
          text: lang.toUpperCase(),
          onClick: () => {
            const next = lang === 'en' ? 'vi' : 'en';
            setLang(next, true);
            goToolSeo(plugin, next);
          },
        }),
        iconBtn({
          icon: 'play',
          label: lang === 'vi' ? 'Mở Bàn Làm Việc' : 'Launch Studio',
          className: 'btn sm primary',
          onClick: () => navigateToPlugin(plugin.id, plugin.presets?.[0] ? { preset: plugin.presets[0] } : {}),
        }),
      ]),
    ]),
  ]);

  const presetButtons = (plugin.presets || []).map((pr, idx) =>
    el(
      'button',
      {
        type: 'button',
        className: idx === 0 ? 'lp-btn-glow' : 'lp-btn-sec',
        'data-webmcp-tool': plugin.seo?.mcpTool?.name || plugin.id,
        'data-webmcp-preset': pr,
        onClick: () => navigateToPlugin(plugin.id, { preset: pr }),
      },
      [
        iconEl('play', 14),
        el('span', {
          text:
            idx === 0
              ? lang === 'vi'
                ? `Mở ngay Bàn làm việc (${pr})`
                : `Launch Live Studio (${pr})`
              : lang === 'vi'
                ? `Thử mẫu: ${pr}`
                : `Try Preset: ${pr}`,
        }),
      ]
    )
  );

  const hero = el('section', { className: 'lp-hero', style: 'text-align:left;padding-top:34px;' }, [
    el('div', { className: 'lp-pill-top' }, [
      el('span', { className: 'lp-pill-dot' }),
      el('span', { text: pick(plugin.badge) }),
    ]),
    el('h1', { className: 'lp-h1', style: 'margin:0 0 14px;max-width:1100px;', text: S.h1 }),
    el('p', { className: 'lp-answer-box', text: S.answerFirst }),
    el('div', { className: 'lp-cta-row', style: 'justify-content:flex-start;margin-top:18px;' }, [
      ...presetButtons,
      el('button', {
        type: 'button',
        className: 'lp-btn-sec',
        text: lang === 'vi' ? 'Xem Mã Google Apps Script (.gs)' : 'Inspect Google Apps Script (.gs)',
        onClick: () => navigateToPlugin(plugin.id),
      }),
    ]),
  ]);

  const flowSection = el('section', { className: 'lp-geo-section' }, [
    el('h2', { text: lang === 'vi' ? 'Cơ chế vận hành 3 bước (Zero-Upload)' : 'How It Works (3-Step Zero-Upload Pipeline)' }),
    el(
      'div',
      { className: 'lp-flow-grid' },
      S.flow.map((f) =>
        el('div', { className: 'lp-bento-card' }, [
          el('strong', { style: 'font-size:15px;color:var(--accent);', text: f.step }),
          el('p', { style: 'margin:0;font-size:13.5px;color:var(--text-secondary);line-height:1.55;', text: f.detail }),
        ])
      )
    ),
  ]);

  const specSection = el('section', { className: 'lp-geo-section' }, [
    el('h2', { text: lang === 'vi' ? 'Bảng thông số kỹ thuật & Kiến trúc' : 'Technical Specifications & Privacy Guarantees' }),
    el('div', { className: 'table-wrap' }, [
      el('table', { className: 'data-table' }, [
        el('thead', {}, [
          el('tr', {}, [
            el('th', { text: lang === 'vi' ? 'Hạng mục kỹ thuật' : 'Specification' }),
            el('th', { text: lang === 'vi' ? 'Chi tiết chuẩn thực thi' : 'Verified Implementation' }),
          ]),
        ]),
        el(
          'tbody',
          {},
          S.specs.map(([k, v]) => el('tr', {}, [el('td', { style: 'font-weight:700;width:30%;', text: k }), el('td', { text: v })]))
        ),
      ]),
    ]),
  ]);

  const agentSection = el('section', { className: 'lp-geo-section' }, [
    el('div', { className: 'lp-bento-card' }, [
      el('h2', { style: 'margin:0;font-size:19px;', text: lang === 'vi' ? 'Tích hợp AI Agent, Chrome WebMCP & Google Apps Script' : 'AI Agent, Chrome WebMCP & Google Apps Script Discovery' }),
      el('p', { style: 'margin:0;font-size:13.5px;color:var(--text-secondary);', text: S.agentBlock }),
      el('div', { className: 'btn-row' }, [
        el('a', { className: 'btn sm', href: withBase('llms.txt'), target: '_blank', rel: 'noopener', text: '/llms.txt' }),
        el('a', { className: 'btn sm', href: withBase('.well-known/ai-catalog.json'), target: '_blank', rel: 'noopener', text: '/.well-known/ai-catalog.json' }),
        el('button', { type: 'button', className: 'btn sm ghost', text: lang === 'vi' ? 'Cài đặt cho Doanh nghiệp →' : 'Custom Company Setup →', onClick: () => goEnterprise(lang) }),
      ]),
    ]),
  ]);

  const faqSection = el('section', { className: 'lp-geo-section' }, [
    el('h2', { text: lang === 'vi' ? 'Câu hỏi thường gặp (FAQ)' : 'Frequently Asked Questions' }),
    el(
      'div',
      { className: 'lp-faq-grid' },
      S.faqs.map((item) =>
        el('div', { className: 'lp-bento-card', style: 'gap:8px;' }, [
          el('h3', { style: 'margin:0;font-size:15.5px;', text: item.q }),
          el('p', { style: 'margin:0;font-size:13.5px;color:var(--text-muted);line-height:1.58;', text: item.a }),
        ])
      )
    ),
  ]);

  const otherTools = el('section', { className: 'lp-geo-section' }, [
    el('h2', { text: lang === 'vi' ? 'Các công cụ khác trong cùng Bàn làm việc' : 'Explore Connected Modules (1-Click In-RAM Pipeline)' }),
    el(
      'div',
      { className: 'lp-tools-grid' },
      listPlugins().map((p) =>
        el('a', { className: 'lp-tool-card', href: buildToolSeoHref(p, lang), style: 'text-decoration:none;color:inherit;' }, [
          el('span', { className: 'badge ok', style: 'align-self:flex-start;', text: pick(p.shortLabel) }),
          el('strong', { style: 'font-size:15px;', text: pick(p.title) }),
          el('span', { style: 'font-size:12.5px;color:var(--text-muted);', text: pick(p.subtitle) }),
        ])
      )
    ),
  ]);

  rootEl.appendChild(
    el('div', { className: 'lp-root' }, [
      el('div', { className: 'lp-aurora' }),
      el('div', { className: 'lp-grid-bg' }),
      nav,
      el('main', { className: 'lp-container' }, [hero, flowSection, specSection, agentSection, faqSection, otherTools]),
    ])
  );
}
