import { iconEl } from '../core/icons.js';
import { getLang, pick } from '../core/i18n.js';
import { listPlugins } from '../core/registry.js';
import { navigateToPlugin } from '../core/router.js';
import { el, iconBtn } from '../core/ui.js';
import { LANDING_COPY } from './copy.js';

export function renderBentoAndTools() {
  const lang = getLang();
  const L = LANDING_COPY[lang];
  const plugins = listPlugins();

  const googleNodes = ['Gmail Inbox', 'Google Sheets', 'Google Docs / PDF', 'Drive Folder Tree', 'Google Calendar', 'Gmail Drafts'];

  const bentoHead = el('div', { className: 'lp-section-head', id: 'lp-google' }, [
    el('h2', { text: L.bentoHeading }),
    el('p', { text: L.bentoSub }),
  ]);

  const bentoGrid = el('div', { className: 'lp-bento-grid' }, [
    el('div', { className: 'lp-bento-card lp-span-8' }, [
      el('div', {}, [
        el('span', { className: 'badge ok', text: 'Google Apps Script V8 • Self-Hosted' }),
        el('h3', { style: 'margin:10px 0 6px;font-size:18px;', text: L.b1Title }),
        el('p', { style: 'margin:0;color:var(--text-muted);font-size:13.5px;', text: L.b1Desc }),
      ]),
      el(
        'div',
        { className: 'lp-flow-pills' },
        googleNodes.map((n) => el('span', { className: 'lp-flow-node', text: n }))
      ),
    ]),
    el('div', { className: 'lp-bento-card lp-span-4' }, [
      el('div', {}, [
        el('span', { className: 'badge', text: 'RAM + IndexedDB' }),
        el('h3', { style: 'margin:10px 0 6px;font-size:17px;', text: L.b2Title }),
        el('p', { style: 'margin:0;color:var(--text-muted);font-size:13.5px;', text: L.b2Desc }),
      ]),
    ]),
    el('div', { className: 'lp-bento-card lp-span-6' }, [
      el('div', {}, [
        el('span', { className: 'badge', text: 'Persistent Sessions' }),
        el('h3', { style: 'margin:10px 0 6px;font-size:17px;', text: L.b3Title }),
        el('p', { style: 'margin:0;color:var(--text-muted);font-size:13.5px;', text: L.b3Desc }),
      ]),
    ]),
    el('div', { className: 'lp-bento-card lp-span-6' }, [
      el('div', {}, [
        el('span', { className: 'badge ok', text: 'Travel & DMC Ecosystem' }),
        el('h3', { style: 'margin:10px 0 6px;font-size:17px;', text: L.b4Title }),
        el('p', { style: 'margin:0 0 12px;color:var(--text-muted);font-size:13.5px;', text: L.b4Desc }),
      ]),
      el('div', {}, [
        el(
          'a',
          { className: 'btn sm', href: 'https://tour.minhtilab.com', target: '_blank', rel: 'noopener' },
          [iconEl('external', 13), el('span', { text: 'tour.minhtilab.com' })]
        ),
      ]),
    ]),
  ]);

  const toolsHead = el('div', { className: 'lp-section-head', id: 'lp-tools' }, [
    el('h2', { text: L.toolsHeading }),
    el('p', { text: L.toolsSub }),
  ]);

  const toolsGrid = el(
    'div',
    { className: 'lp-tools-grid' },
    plugins.map((p) =>
      el('div', { className: 'lp-tool-card' }, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;' }, [
          el('div', {
            style: 'width:34px;height:34px;border-radius:8px;background:var(--bg-active);color:var(--accent);display:grid;place-items:center;',
          }, [iconEl(p.icon || 'docs', 18)]),
          el('span', { className: 'badge ok', text: 'Free' }),
        ]),
        el('div', { style: 'font-weight:700;font-size:15px;', text: pick(p.title) }),
        el('div', { style: 'color:var(--text-muted);font-size:12.5px;flex:1;', text: pick(p.subtitle) }),
        el('div', { style: 'margin-top:4px;' }, [
          iconBtn({
            icon: 'play',
            label: L.openModule,
            className: 'btn sm primary',
            onClick: () => navigateToPlugin(p.id, p.presets?.[0] ? { preset: p.presets[0] } : {}),
          }),
        ]),
      ])
    )
  );

  const wrap = el('div');
  wrap.append(bentoHead, bentoGrid, toolsHead, toolsGrid);
  return wrap;
}
