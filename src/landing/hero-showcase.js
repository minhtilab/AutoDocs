import { brandChipEl } from '../core/brand-icons.js';
import { iconEl } from '../core/icons.js';
import { getLang } from '../core/i18n.js';
import { navigateToPlugin } from '../core/router.js';
import { el, iconBtn } from '../core/ui.js';
import { LANDING_COPY } from './copy.js';

const SCENARIOS = [
  {
    id: 'quotes',
    pluginId: 'batch-docs',
    preset: 'b2b-quotes',
    icon: 'docs',
    tab: { en: 'Quotes & Contracts', vi: 'Báo Giá & Hợp Đồng' },
    winTitle: 'MinhTiLab Studio — Batch Word .DOCX & PDF Quotation Engine',
    apps: ['excel', 'word', 'pdf', 'gmail'],
    items: [
      { id: 'QT-104', party: 'Apex Fulfilment Ltd (UK)', sub: '3-Warehouse BOM Sync + PO Pipeline', val: 'GBP 1,850.00', date: '2026-12-28', note: 'Includes Google Sheets LockService ledger + 30-day warranty.' },
      { id: 'QT-105', party: 'Pacific ColdChain Pty (AU)', sub: 'Automated Gmail AP Invoice Parser', val: 'AUD 2,400.00', date: '2026-12-30', note: '100% self-hosted inside client Google Workspace.' },
      { id: 'QT-106', party: 'Nordic Precision GmbH (DE)', sub: 'Multi-Vendor RFQ Price Audit', val: 'EUR 1,450.00', date: '2026-12-29', note: 'Zero monthly per-seat SaaS subscription fees.' },
    ],
  },
  {
    id: 'tour',
    pluginId: 'batch-docs',
    preset: 'tour-dmc',
    icon: 'docs',
    tab: { en: 'Tour & DMC Vouchers', vi: 'Voucher Điều Hành Tour' },
    winTitle: 'MinhTiLab Studio — Inbound Tour Hotel, Cruise & Car Vouchers',
    apps: ['sheets', 'docs', 'calendar', 'gmail'],
    items: [
      { id: 'VCH-8821', party: 'Dupont Family (08 Pax)', sub: 'Ha Long Emerald Cruise • 4 Twin Balcony', val: 'Prepaid DMC', date: '2027-01-14', note: 'Full Board (B/L/D). 02 vegetarian guests. Pier pickup 11:45.' },
      { id: 'VCH-8822', party: 'Dupont Family (08 Pax)', sub: 'Trang An 16-Seater Luxury Limousine', val: 'Monthly Account', date: '2027-01-15', note: 'Ha Long Pier -> Ninh Binh -> Noi Bai Airport. Welcome board.' },
      { id: 'VCH-8904', party: 'Morrison Couple (02 Pax)', sub: 'Hoi An Heritage Resort • Riverfront Suite', val: 'Prepaid DMC', date: '2027-01-18', note: 'Flight VN183 lands 14:10. Honeymoon room setup confirmed.' },
    ],
  },
  {
    id: 'bom',
    pluginId: 'bom-cockpit',
    preset: 'uk-ca-nj',
    icon: 'boxes',
    tab: { en: '3-Hub BOM Inventory', vi: 'Kho Lắp Ráp BOM Đa Kho' },
    winTitle: 'MinhTiLab Studio — Multi-Warehouse Kit BOM (UK / US-CA / US-NJ)',
    apps: ['excel', 'sheets', 'gmail'],
    items: [
      { id: 'BOX-FRAME-A', party: 'Extruded Aluminum Main Frame', sub: 'UK-MAN Hub • 1x per Pro Rack Kit', val: '9 On Hand (LOW)', date: 'Min: 10', note: 'Auto-triggers Supplier PO Gmail Draft (+40 units @ $68).' },
      { id: 'BOX-PANEL-B', party: 'Acoustic Side Panel Pair', sub: 'US-CA Hub • 2x per Pro Rack Kit', val: '25 On Hand (OK)', date: 'Min: 20', note: 'Immutable Stock Movement Ledger persisted in IndexedDB.' },
      { id: 'BOX-PSU-24V', party: 'Dual-Voltage Industrial PSU', sub: 'US-NJ Hub • 1x per Pro Rack Kit', val: '19 On Hand (OK)', date: 'Min: 12', note: '1-click single-file .XLSX warehouse backup & restore.' },
    ],
  },
  {
    id: 'google',
    pluginId: 'drive-gatekeeper',
    preset: 'tvt-exam',
    icon: 'shield',
    tab: { en: 'Timed Drive & Gmail', vi: 'Khóa Đề Drive & Quét Gmail' },
    winTitle: 'MinhTiLab Studio — Drive API v3 Timed Lock & 5-Min Gmail Poller',
    apps: ['drive', 'gmail', 'sheets', 'calendar'],
    items: [
      { id: 'GATE-60M', party: 'TVT Localization Exam #5917', sub: 'Drive API v3 copyRequiresWriterPermission', val: '60m Active Lock', date: '1-Min Sweeper', note: 'Blocks Viewer Download/Print/Copy & auto-revokes at 00:00.' },
      { id: 'INV-8841', party: 'PowerCore Supplier Invoice PDF', sub: 'Gmail Label Poller -> /2026/12/ Drive', val: 'USD 2,100.00', date: 'Due 2026-12-25', note: 'Message-ID deduplicated -> Logged to Sheets + Calendar reminder.' },
    ],
  },
];

export function renderHeroShowcase() {
  let tabIdx = 0;
  let rowIdx = 0;
  const wrap = el('div');

  function paint() {
    const lang = getLang();
    const L = LANDING_COPY[lang];
    const cur = SCENARIOS[tabIdx];
    const rec = cur.items[rowIdx] || cur.items[0];
    wrap.innerHTML = '';

    const tabs = el(
      'div',
      { className: 'lp-tabs-bar' },
      SCENARIOS.map((s, idx) =>
        el('button', {
          type: 'button',
          className: `lp-tab-btn ${idx === tabIdx ? 'active' : ''}`,
          text: s.tab[lang],
          onClick: () => { tabIdx = idx; rowIdx = 0; paint(); },
        })
      )
    );

    const mockRail = el('div', { className: 'lp-mock-rail' }, [
      el('div', { style: 'width:30px;height:30px;border-radius:8px;background:#2563eb;color:#fff;font-weight:800;font-size:11px;display:grid;place-items:center;', text: 'MT' }),
      ...['docs', 'boxes', 'shield', 'mail'].map((ic, i) =>
        el('div', {
          style: `width:34px;height:34px;border-radius:8px;display:grid;place-items:center;color:${i === tabIdx ? '#fff' : '#a1a1aa'};background:${i === tabIdx ? 'rgba(37,99,235,0.9)' : 'transparent'};`,
        }, [iconEl(ic, 16)])
      ),
    ]);

    const mockList = el(
      'div',
      { className: 'lp-mock-list' },
      cur.items.map((item, idx) =>
        el(
          'div',
          {
            className: `lp-mock-row ${idx === rowIdx ? 'active' : ''}`,
            onClick: () => { rowIdx = idx; paint(); },
          },
          [
            el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;' }, [
              el('span', { style: 'font-family:var(--font-mono);font-size:11px;font-weight:700;color:var(--accent);', text: item.id }),
              el('span', { className: `badge ${item.val.includes('LOW') ? 'rose' : 'ok'}`, text: item.val }),
            ]),
            el('div', { style: 'font-weight:700;font-size:12.5px;', text: item.party }),
            el('div', { style: 'font-size:11.5px;color:var(--text-muted);', text: item.sub }),
          ]
        )
      )
    );

    const mockPaper = el('div', { className: 'lp-mock-preview' }, [
      el('div', {}, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding-bottom:12px;border-bottom:1px solid var(--border-hairline);margin-bottom:14px;' }, [
          el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;' }, cur.apps.map((a) => brandChipEl(a))),
          el('span', { className: 'badge ok', text: '0 B Server Upload' }),
        ]),
        el('div', { style: 'padding:16px 18px;border-radius:10px;border:1px solid var(--border-strong);background:var(--bg-subtle);' }, [
          el('div', { style: 'display:flex;justify-content:space-between;margin-bottom:8px;' }, [
            el('strong', { style: 'font-size:15px;', text: rec.party }),
            el('span', { style: 'font-family:var(--font-mono);font-weight:700;color:var(--accent);', text: rec.id }),
          ]),
          el('div', { style: 'font-size:13px;font-weight:600;margin-bottom:6px;', text: `${rec.sub}  •  ${rec.date}` }),
          el('div', { style: 'font-size:12.5px;color:var(--text-muted);', text: rec.note }),
        ]),
      ]),
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-top:16px;flex-wrap:wrap;gap:8px;' }, [
        el('span', { style: 'font-size:11.5px;color:var(--text-muted);', text: lang === 'vi' ? 'Bấm vào từng dòng bên trái để xem thử' : 'Click any record on the left to inspect live' }),
        iconBtn({
          icon: 'play',
          label: L.tryScenario,
          className: 'btn sm primary',
          onClick: () => navigateToPlugin(cur.pluginId, { preset: cur.preset }),
        }),
      ]),
    ]);

    const win = el('div', { className: 'lp-glass-bezel' }, [
      el('div', { className: 'lp-window' }, [
        el('div', { className: 'lp-win-bar' }, [
          el('div', { className: 'lp-win-dots' }, [el('span'), el('span'), el('span')]),
          el('span', { style: 'font-weight:600;', text: cur.winTitle }),
          el('span', { style: 'font-family:var(--font-mono);font-size:11px;', text: 'RAM / IndexedDB' }),
        ]),
        el('div', { className: 'lp-studio-mock' }, [mockRail, mockList, mockPaper]),
      ]),
    ]);

    wrap.append(tabs, el('div', { className: 'lp-showcase-stage' }, [win]));
  }

  paint();
  return wrap;
}
