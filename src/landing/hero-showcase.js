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
    tab: { en: '01. Quotes & Contracts', vi: '01. Báo Giá & Hợp Đồng' },
    winTitle: 'AutoDocs Studio — Q4 B2B Commercial Quotes (4 Records)',
    rows: [
      ['QT-104', 'Oliver Bennett • Apex UK', '3-Warehouse BOM Sync', 'GBP 1,850.00', 'Ready (.DOCX + PDF)'],
      ['QT-105', 'Claire Reynolds • Pacific AU', 'Gmail AP Invoice Parser', 'AUD 2,400.00', 'Ready (.DOCX + PDF)'],
      ['QT-106', 'Markus Weber • Nordic GmbH', 'Multi-Vendor RFQ Audit', 'EUR 1,450.00', 'Ready (.DOCX + PDF)'],
    ],
    floatLeft: {
      tag: 'INPUT -> OUTPUT',
      title: { en: 'Excel/CSV -> .DOCX ZIP in 1.8s', vi: 'Excel/CSV -> .DOCX ZIP trong 1.8s' },
      desc: { en: 'Edit inline on live A4 paper before exporting.', vi: 'Sửa trực tiếp trên tờ A4 trước khi xuất file.' },
    },
    floatRight: {
      tag: 'GOOGLE BRIDGE',
      title: { en: 'Auto Gmail Draft + Drive Folder', vi: 'Tự tạo Gmail Draft + Lưu Drive' },
      desc: { en: '0 bytes uploaded to external servers.', vi: '0 byte dữ liệu gửi ra máy chủ ngoài.' },
    },
  },
  {
    id: 'tour',
    pluginId: 'batch-docs',
    preset: 'tour-dmc',
    tab: { en: '02. Tour & DMC Vouchers', vi: '02. Voucher Điều Hành Tour' },
    winTitle: 'AutoDocs Studio — Inbound DMC Hotel & Transport Vouchers',
    rows: [
      ['VCH-8821', 'Dupont Family (08 Pax)', 'Ha Long Emerald Cruise • 4 Twin', '2027-01-14', 'Prepaid by DMC'],
      ['VCH-8822', 'Dupont Family (08 Pax)', 'Trang An 16-Seater Limousine', '2027-01-15', 'DMC Ledger'],
      ['VCH-8904', 'Morrison Couple (02 Pax)', 'Hoi An Heritage Resort • 3N', '2027-01-18', 'Prepaid by DMC'],
    ],
    floatLeft: {
      tag: 'DMC OPERATIONS',
      title: { en: 'Batch Hotel, Car & Guide Vouchers', vi: 'Xuất loạt Phiếu Khách sạn & Xe' },
      desc: { en: 'Hides confidential cost margins automatically.', vi: 'Tách phiếu nhà cung cấp không lộ giá vốn.' },
    },
    floatRight: {
      tag: 'CALENDAR SYNC',
      title: { en: 'Pins Departure Dates to Calendar', vi: 'Tự ghim ngày đón khách lên Lịch' },
      desc: { en: 'Pairs seamlessly with tour.minhtilab.com.', vi: 'Kết nối mượt với tour.minhtilab.com.' },
    },
  },
  {
    id: 'bom',
    pluginId: 'bom-cockpit',
    preset: 'uk-ca-nj',
    tab: { en: '03. Multi-Hub BOM Stock', vi: '03. Kho Lắp Ráp BOM Đa Kho' },
    winTitle: 'AutoDocs Studio — 3-Warehouse Kit Assembly (UK / US-CA / US-NJ)',
    rows: [
      ['BOX-FRAME-A', 'Extruded Aluminum Frame', 'UK-MAN: 9 units', 'Min: 10', 'Low -> Draft PO (+40)'],
      ['BOX-PANEL-B', 'Acoustic Side Panel Pair', 'UK-MAN: 19 units', 'Min: 20', 'Low -> Draft PO (+60)'],
      ['BOX-PSU-UKUS', 'Dual-Voltage 24V PSU', 'UK-MAN: 13 units', 'Min: 12', 'Healthy'],
    ],
    floatLeft: {
      tag: 'KIT DEDUCTION',
      title: { en: 'Sell 1 Kit -> Deducts 5 Child SKUs', vi: 'Xuất 1 Bộ Kit -> Tự trừ 5 linh kiện' },
      desc: { en: 'Full .XLSX single-file backup & restore.', vi: 'Sao lưu toàn bộ kho chỉ bằng 1 file .XLSX.' },
    },
    floatRight: {
      tag: 'CONCURRENCY SAFE',
      title: { en: 'Sheets LockService + Supplier PO', vi: 'Khóa LockService + Tự soạn thư PO' },
      desc: { en: 'Replaces costly per-seat inventory SaaS.', vi: 'Thay thế hoàn toàn phần mềm kho thuê bao.' },
    },
  },
  {
    id: 'google',
    pluginId: 'drive-gatekeeper',
    preset: 'tvt-exam',
    tab: { en: '04. Timed Drive & Gmail', vi: '04. Khóa Đề Drive & Quét Gmail' },
    winTitle: 'AutoDocs Studio — Timed Drive Gatekeeper & 5-Min Gmail Poller',
    rows: [
      ['GATE-60M', 'linguist.5917@candidate.com', 'Drive API v3 No-Copy Lock', '60 Mins', 'Auto-Revoke Armed'],
      ['INV-8841', 'billing@powercore.com', '/2026/12/INV-8841.pdf', 'USD 2,100', 'Logged + Calendar Pin'],
      ['BR-77510', 'bookings@viator-ota.com', '/2026/12/Manifest.pdf', 'USD 1,980', 'Message-ID Deduped'],
    ],
    floatLeft: {
      tag: 'DRIVE API V3',
      title: { en: 'Blocks Viewer Copy / Download', vi: 'Khóa cứng nút Tải / Copy đề thi' },
      desc: { en: '1-minute precision expiry sweeper.', vi: 'Tự động thu hồi quyền chính xác từng phút.' },
    },
    floatRight: {
      tag: 'GMAIL AUTOMATION',
      title: { en: 'Quota-Safe 5-Min Inbox Poller', vi: 'Quét Hóa đơn Gmail 5 phút/lần' },
      desc: { en: 'Archives PDFs by YYYY-MM + logs Sheets.', vi: 'Lưu PDF theo Năm-Tháng & ghi Google Sheets.' },
    },
  },
];

export function renderHeroShowcase() {
  let activeIdx = 0;
  const wrap = el('div');

  function paint() {
    const lang = getLang();
    const L = LANDING_COPY[lang];
    const cur = SCENARIOS[activeIdx];
    wrap.innerHTML = '';

    const tabs = el(
      'div',
      { className: 'lp-tabs-bar' },
      SCENARIOS.map((s, idx) =>
        el('button', {
          type: 'button',
          className: `lp-tab-btn ${idx === activeIdx ? 'active' : ''}`,
          text: s.tab[lang],
          onClick: () => { activeIdx = idx; paint(); },
        })
      )
    );

    const win = el('div', { className: 'lp-window' }, [
      el('div', { className: 'lp-win-bar' }, [
        el('div', { className: 'lp-win-dots' }, [el('span'), el('span'), el('span')]),
        el('span', { style: 'font-weight:600;', text: cur.winTitle }),
        el('span', { className: 'badge ok', text: 'Local RAM • 0 B' }),
      ]),
      el('div', { className: 'lp-win-body' }, [
        el('div', { className: 'table-wrap', style: 'margin-bottom:14px;' }, [
          el('table', { className: 'data-table' }, [
            el('tbody', {}, cur.rows.map((r) =>
              el('tr', {}, [
                el('td', { className: 'nowrap', style: 'font-family:var(--font-mono);font-weight:700;color:var(--accent);', text: r[0] }),
                el('td', { style: 'font-weight:600;', text: r[1] }),
                el('td', { style: 'color:var(--text-muted);', text: r[2] }),
                el('td', { className: 'nowrap', style: 'font-weight:600;', text: r[3] }),
                el('td', { className: 'nowrap' }, [el('span', { className: `badge ${r[4].startsWith('Low') ? 'rose' : 'ok'}`, text: r[4] })]),
              ])
            )),
          ]),
        ]),
        el('div', { style: 'display:flex;justify-content:flex-end;' }, [
          iconBtn({
            icon: 'play',
            label: L.tryScenario,
            className: 'btn sm primary',
            onClick: () => navigateToPlugin(cur.pluginId, { preset: cur.preset }),
          }),
        ]),
      ]),
    ]);

    const floatL = el('div', { className: 'lp-float-card lp-float-left' }, [
      el('div', { style: 'font-size:10px;font-weight:700;color:var(--accent);margin-bottom:3px;', text: cur.floatLeft.tag }),
      el('div', { style: 'font-weight:700;margin-bottom:2px;', text: cur.floatLeft.title[lang] }),
      el('div', { style: 'color:var(--text-muted);', text: cur.floatLeft.desc[lang] }),
    ]);

    const floatR = el('div', { className: 'lp-float-card lp-float-right' }, [
      el('div', { style: 'font-size:10px;font-weight:700;color:#16a34a;margin-bottom:3px;', text: cur.floatRight.tag }),
      el('div', { style: 'font-weight:700;margin-bottom:2px;', text: cur.floatRight.title[lang] }),
      el('div', { style: 'color:var(--text-muted);', text: cur.floatRight.desc[lang] }),
    ]);

    wrap.append(tabs, el('div', { className: 'lp-showcase-stage' }, [win, floatL, floatR]));
  }

  paint();
  return wrap;
}
