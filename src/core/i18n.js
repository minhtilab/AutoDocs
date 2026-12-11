const STORAGE_KEY = 'minhtilab_docs_lang';

const UI_STRINGS = {
  en: {
    brandSub: '100% Local-First Paperwork & Google Workspace Plugin Hub',
    zeroBytes: '0 Bytes Sent to Server',
    offlineReady: 'RAM / IndexedDB Only (F12 Verifiable)',
    sidebarTitle: 'Installed Workspace Plugins',
    pluginArchitectureNote: 'Modular Plugin Kernel • Zero Data Retention',
    tier1Tab: '⚡ Tier 1: Live Browser Sandbox (0-Server)',
    tier2Tab: '🔗 Tier 2: 1-Click Google Workspace .GS Bridge',
    copyDeepLink: 'Copy Demo Link',
    copiedLink: 'Copied direct demo link for Upwork / Client!',
    copyScript: 'Copy Google Apps Script (.gs)',
    downloadScript: 'Download Code.gs',
    copiedScript: 'Copied Google Apps Script to clipboard!',
    ctaTitle: 'Need Custom Multi-User Google Workspace, Tour ERP or Airtable Replacement?',
    ctaDesc:
      'These plugins run 100% locally in your browser. For automated 24/7 multi-staff pipelines across Gmail, Sheets, Docs, Drive, Calendar & Accounting, MinhTiLab delivers turnkey setups ($250–$1,500).',
    ctaCopyBrief: 'Copy Custom Setup Brief',
    ctaTourLink: 'Explore Tour Tariff AI (tour.minhtilab.com)',
    briefCopied: 'Copied project inquiry template! Paste directly into Upwork or email.',
  },
  vi: {
    brandSub: 'Trạm Công Cụ Giấy Tờ Local-First & Cầu Nối Google Workspace',
    zeroBytes: '0 Byte Gửi Về Máy Chủ',
    offlineReady: 'Xử lý 100% trên RAM / IndexedDB (Bấm F12 kiểm chứng)',
    sidebarTitle: 'Danh Sách Plugin Đã Cắm',
    pluginArchitectureNote: 'Kiến trúc Lõi Plugin Mở • Không Lưu Dữ Liệu Khách',
    tier1Tab: '⚡ Tầng 1: Chạy Thật Ngay Trên Trình Duyệt (0-Server)',
    tier2Tab: '🔗 Tầng 2: Sinh Bộ Cài Nối Google Workspace (.GS)',
    copyDeepLink: 'Copy Link Demo',
    copiedLink: 'Đã copy link vào thẳng kịch bản mẫu này!',
    copyScript: 'Copy Mã Google Apps Script (.gs)',
    downloadScript: 'Tải File Code.gs',
    copiedScript: 'Đã copy mã Google Apps Script vào bộ nhớ tạm!',
    ctaTitle: 'Cần Nối Tự Động Đa Nhân Sự Giữa Gmail - Sheets - Docs - Drive - Calendar Nội Bộ?',
    ctaDesc:
      'Bản trên web chạy 100% cục bộ miễn phí trên máy bạn. Nếu doanh nghiệp cần cài đặt luồng tự động 24/7 phân quyền nhiều phòng ban hoặc điều hành Tour/Kho riêng, MinhTiLab nhận triển khai trọn gói ($250–$1,500).',
    ctaCopyBrief: 'Copy Mẫu Yêu Cầu Cài Đặt Riêng',
    ctaTourLink: 'Xem Trạm Báo Giá Tour AI (tour.minhtilab.com)',
    briefCopied: 'Đã copy mẫu mô tả yêu cầu triển khai hệ thống!',
  },
};

let currentLang = 'en';
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'en' || saved === 'vi') currentLang = saved;
} catch (_) {
  currentLang = 'en';
}

const listeners = new Set();

export function getLang() {
  return currentLang;
}

export function setLang(next) {
  if (next !== 'en' && next !== 'vi') return;
  currentLang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch (_) {}
  listeners.forEach((fn) => fn(currentLang));
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key) {
  return UI_STRINGS[currentLang]?.[key] ?? UI_STRINGS.en[key] ?? key;
}

export function pick(bilingualObj) {
  if (!bilingualObj) return '';
  if (typeof bilingualObj === 'string') return bilingualObj;
  return bilingualObj[currentLang] ?? bilingualObj.en ?? '';
}
