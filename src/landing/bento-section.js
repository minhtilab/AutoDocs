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
    el('div', { style: 'display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px;' }, [
      brandChipEl('gmail'),
      brandChipEl('sheets'),
      brandChipEl('docs'),
      brandChipEl('drive'),
      brandChipEl('calendar'),
    ]),
    el('div', {
      style: 'background:#0f172a;color:#38bdf8;padding:9px 12px;border-radius:8px;font-family:var(--font-mono);font-size:11.5px;',
      text: 'GmailApp.createDraft(clientEmail, subject, body, { attachments: [pdfBlob] });',
    }),
  ]);

  const privacyVisual = el('div', { className: 'lp-bento-visual' }, [
    el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;' }, [
      el('span', { style: 'font-family:var(--font-mono);font-size:11px;font-weight:700;', text: 'F12 -> Network -> Fetch/XHR' }),
      el('span', { className: 'badge ok', text: 'OFFLINE + 1-CLICK RAM PIPE' }),
    ]),
    el('div', { style: 'font-size:24px;font-weight:800;color:#16a34a;font-family:var(--font-mono);', text: '0.00 KB Uploaded' }),
  ]);

  const folderVisual = el('div', { className: 'lp-bento-visual', style: 'display:flex;gap:8px;flex-wrap:wrap;' }, [
    brandChipEl('excel', 'Quotes_Q4.xlsx'),
    brandChipEl('word', 'Contract_Tpl.docx'),
    brandChipEl('pdf', 'ZIP + A4 Print'),
  ]);

  const tourVisual = el('div', { className: 'lp-bento-visual', style: 'display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;' }, [
    el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;' }, [
      brandChipEl('pdf', '15p Hotel Tariff.pdf'),
      brandChipEl('sheets', 'EN/VI/FR Quote'),
    ]),
    el(
      'a',
      { className: 'btn sm primary', href: 'https://tour.minhtilab.com', target: '_blank', rel: 'noopener' },
      [iconEl('external', 13), el('span', { text: 'tour.minhtilab.com' })]
    ),
  ]);

  const bentoGrid = el('div', { className: 'lp-bento-grid' }, [
    el('div', { className: 'lp-bento-card lp-span-7' }, [
      el('div', {}, [
        el('h3', { style: 'margin:0 0 6px;font-size:19px;', text: L.b1Title }),
        el('p', { style: 'margin:0;color:var(--text-muted);font-size:13.5px;', text: L.b1Desc }),
      ]),
      googleVisual,
    ]),
    el('div', { className: 'lp-bento-card lp-span-5' }, [
      el('div', {}, [
        el('h3', { style: 'margin:0 0 6px;font-size:19px;', text: L.b2Title }),
        el('p', { style: 'margin:0;color:var(--text-muted);font-size:13.5px;', text: L.b2Desc }),
      ]),
      privacyVisual,
    ]),
    el('div', { className: 'lp-bento-card lp-span-5' }, [
      el('div', {}, [
        el('h3', { style: 'margin:0 0 6px;font-size:19px;', text: L.b3Title }),
        el('p', { style: 'margin:0;color:var(--text-muted);font-size:13.5px;', text: L.b3Desc }),
      ]),
      folderVisual,
    ]),
    el('div', { className: 'lp-bento-card lp-span-7' }, [
      el('div', {}, [
        el('h3', { style: 'margin:0 0 6px;font-size:19px;', text: L.b4Title }),
        el('p', { style: 'margin:0;color:var(--text-muted);font-size:13.5px;', text: L.b4Desc }),
      ]),
      tourVisual,
    ]),
  ]);

  const toolsHead = el('div', { className: 'lp-section-head', id: 'lp-tools' }, [
    el('h2', { text: L.toolsHeading }),
    el('p', { text: L.toolsSub }),
  ]);

  const ACCENTS = ['#2563eb', '#0d9488', '#7c3aed', '#ea580c'];
  const toolsGrid = el(
    'div',
    { className: 'lp-tools-grid' },
    plugins.map((p, i) => {
      const seoHref = buildToolSeoHref(p, lang);
      return el('div', { className: 'lp-tool-card' }, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;' }, [
          el('div', {
            style: `width:38px;height:38px;border-radius:10px;background:${ACCENTS[i % ACCENTS.length]}18;color:${ACCENTS[i % ACCENTS.length]};display:grid;place-items:center;`,
          }, [iconEl(p.icon || 'docs', 19)]),
          el('span', { className: 'badge ok', text: '100% Free' }),
        ]),
        el(
          'a',
          {
            href: seoHref,
            style: 'font-weight:800;font-size:16px;letter-spacing:-0.01em;color:inherit;text-decoration:none;',
            text: pick(p.title),
            onClick: (ev) => {
              if (!ev.metaKey && !ev.ctrlKey) {
                ev.preventDefault();
                goToolSeo(p, lang);
              }
            },
          }
        ),
        el('div', { style: 'color:var(--text-muted);font-size:13px;flex:1;line-height:1.52;', text: pick(p.subtitle) }),
        el('div', { className: 'btn-row', style: 'margin-top:8px;' }, [
          iconBtn({
            icon: 'play',
            label: L.openModule,
            className: 'btn sm primary',
            onClick: () => navigateToPlugin(p.id, p.presets?.[0] ? { preset: p.presets[0] } : {}),
          }),
          el('a', {
            href: seoHref,
            className: 'btn sm ghost',
            style: 'text-decoration:none;',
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
