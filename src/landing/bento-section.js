import { brandChipEl } from '../core/brand-icons.js';
import { iconEl } from '../core/icons.js';
import { getLang, pick, t } from '../core/i18n.js';
import { listPlugins } from '../core/registry.js';
import { buildToolSeoHref, goToolSeo, navigateToPlugin } from '../core/router.js';
import { el, iconBtn } from '../core/ui.js';
import { LANDING_COPY } from './copy.js';

export function renderBentoAndTools() {
  const lang = getLang();
  const L = LANDING_COPY[lang];
  const plugins = listPlugins();

  const bentoHead = el('div', { className: 'lp-section-head', id: 'lp-google' }, [
    el('h2', { text: L.bentoHeading }),
    el('p', { text: L.bentoSub }),
  ]);

  const googleVisual = el('div', { className: 'lp-bento-visual' }, [
    el('div', { className: 'btn-row' }, [
      brandChipEl('gmail'),
      brandChipEl('sheets'),
      brandChipEl('docs'),
      brandChipEl('drive'),
    ]),
    el('div', {
      className: 'lp-code-snippet',
      text: 'GmailApp.createDraft(clientEmail, subject, body, { attachments: [pdfBlob] });',
    }),
  ]);

  const privacyVisual = el('div', { className: 'lp-bento-visual' }, [
    el('div', { className: 'lp-row-between' }, [
      el('span', { className: 'mono-cell', text: 'F12 -> Network -> Fetch/XHR' }),
      el('span', { className: 'badge ok', text: 'OFFLINE + 1-CLICK RAM PIPE' }),
    ]),
    el('div', { className: 'lp-zero-stat', text: '0.00 KB Uploaded' }),
  ]);

  const folderVisual = el('div', { className: 'lp-bento-visual btn-row' }, [
    brandChipEl('excel', 'Quotes_Q4.xlsx'),
    brandChipEl('word', 'Contract_Tpl.docx'),
    brandChipEl('pdf', 'ZIP + A4 Print'),
  ]);

  const tourVisual = el('div', { className: 'lp-bento-visual lp-row-between' }, [
    el('div', { className: 'btn-row' }, [
      brandChipEl('pdf', '15p Hotel Tariff.pdf'),
      brandChipEl('sheets', 'EN/VI/FR Quote'),
    ]),
    el(
      'a',
      { className: 'btn sm primary', href: 'https://tour.minhtilab.com', target: '_blank', rel: 'noopener noreferrer' },
      [iconEl('external', 13), el('span', { text: 'tour.minhtilab.com' })]
    ),
  ]);

  const bentoGrid = el('div', { className: 'lp-bento-grid' }, [
    el('div', { className: 'lp-bento-card lp-span-7' }, [
      el('div', {}, [el('h3', { text: L.b1Title }), el('p', { text: L.b1Desc })]),
      googleVisual,
    ]),
    el('div', { className: 'lp-bento-card lp-span-5' }, [
      el('div', {}, [el('h3', { text: L.b2Title }), el('p', { text: L.b2Desc })]),
      privacyVisual,
    ]),
    el('div', { className: 'lp-bento-card lp-span-5' }, [
      el('div', {}, [el('h3', { text: L.b3Title }), el('p', { text: L.b3Desc })]),
      folderVisual,
    ]),
    el('div', { className: 'lp-bento-card lp-span-7' }, [
      el('div', {}, [el('h3', { text: L.b4Title }), el('p', { text: L.b4Desc })]),
      tourVisual,
    ]),
  ]);

  const toolsHead = el('div', { className: 'lp-section-head', id: 'lp-tools' }, [
    el('h2', { text: L.toolsHeading }),
    el('p', { text: L.toolsSub }),
  ]);

  const toolsGrid = el(
    'div',
    { className: 'lp-tools-grid' },
    plugins.map((p) => {
      const seoHref = buildToolSeoHref(p, lang);
      return el('div', { className: 'lp-tool-card' }, [
        el('div', { className: 'lp-row-between' }, [
          el('div', { className: 'lp-tool-icon' }, [iconEl(p.icon || 'docs', 19)]),
          el('span', { className: 'badge ok', text: '100% Free' }),
        ]),
        el('a', {
          href: seoHref,
          className: 'lp-tool-title',
          text: pick(p.title),
          onClick: (ev) => {
            if (!ev.metaKey && !ev.ctrlKey) {
              ev.preventDefault();
              goToolSeo(p, lang);
            }
          },
        }),
        el('div', { className: 'lp-tool-sub', text: pick(p.subtitle) }),
        el('div', { className: 'btn-row' }, [
          iconBtn({
            icon: 'play',
            label: L.openModule,
            className: 'btn sm primary',
            onClick: () => navigateToPlugin(p.id, p.presets?.[0] ? { preset: p.presets[0] } : {}),
          }),
          el('a', {
            href: seoHref,
            className: 'btn sm ghost',
            text: t('techSpecsLink'),
            onClick: (ev) => {
              if (!ev.metaKey && !ev.ctrlKey) {
                ev.preventDefault();
                goToolSeo(p, lang);
              }
            },
          }),
        ]),
      ]);
    })
  );

  const wrap = el('div');
  wrap.append(bentoHead, bentoGrid, toolsHead, toolsGrid);
  return wrap;
}
