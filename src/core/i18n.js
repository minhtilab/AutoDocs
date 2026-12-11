const STORAGE_KEY = 'minhtilab_docs_lang';

const UI_STRINGS = {
  en: {
    workspaces: 'Folders & Sessions',
    newSession: 'New Session',
    newFolder: 'Folder',
    searchPlaceholder: 'Search sessions & folders...',
    autoSaved: 'Saved locally',
    zeroBytes: '0 B Uploaded (Local RAM)',
    backupJson: 'Backup JSON',
    restoreJson: 'Restore',
    tier1Tab: 'Live Document Workspace',
    tier2Tab: 'Google Workspace Script (.gs)',
    copyDeepLink: 'Share Demo Link',
    copiedLink: 'Copied direct demo link to clipboard.',
    copyScript: 'Copy Apps Script',
    downloadScript: 'Download .gs',
    copiedScript: 'Copied Google Apps Script to clipboard.',
    renamePrompt: 'Enter new name:',
    folderPrompt: 'New folder name:',
    moveFolderPrompt: 'Move session to folder:',
    ctaTitle: 'Need Multi-Staff Google Workspace, Tour Ops or ERP Automation?',
    ctaDesc:
      'Your files stay 100% on your device. For 24/7 team workflows connecting Gmail, Sheets, Docs, Drive & Calendar, MinhTiLab builds turnkey setups ($250–$1,500).',
    ctaCopyBrief: 'Copy Setup Brief',
    ctaTourLink: 'Tour Tariff AI',
    briefCopied: 'Copied project brief template to clipboard.',
    mobileFolders: 'Folders',
  },
  vi: {
    workspaces: 'Thư Mục & Phiên Làm Việc',
    newSession: 'Phiên Mới',
    newFolder: 'Tạo Folder',
    searchPlaceholder: 'Tìm phiên hoặc thư mục...',
    autoSaved: 'Đã lưu trên máy',
    zeroBytes: '0 Byte Gửi Đi (100% Cục Bộ)',
    backupJson: 'Sao lưu JSON',
    restoreJson: 'Khôi phục',
    tier1Tab: 'Bàn Làm Việc Trực Tiếp',
    tier2Tab: 'Mã Nối Google Workspace (.gs)',
    copyDeepLink: 'Copy Link Demo',
    copiedLink: 'Đã copy đường dẫn mẫu vào bộ nhớ tạm.',
    copyScript: 'Copy Mã Apps Script',
    downloadScript: 'Tải file .gs',
    copiedScript: 'Đã copy mã Google Apps Script.',
    renamePrompt: 'Nhập tên mới:',
    folderPrompt: 'Tên thư mục làm việc mới:',
    moveFolderPrompt: 'Chuyển phiên vào thư mục:',
    ctaTitle: 'Cần Nối Tự Động Đa Nhân Sự Giữa Gmail • Sheets • Docs • Drive • Calendar?',
    ctaDesc:
      'Dữ liệu trên web nằm 100% tại máy bạn. Nếu công ty cần luồng tự động 24/7 phân quyền nhiều phòng ban hoặc điều hành Tour/Kho riêng, MinhTiLab cài đặt trọn gói ($250–$1,500).',
    ctaCopyBrief: 'Copy Mẫu Yêu Cầu',
    ctaTourLink: 'Báo Giá Tour AI',
    briefCopied: 'Đã copy mẫu yêu cầu cài đặt hệ thống.',
    mobileFolders: 'Thư mục',
  },
};

let currentLang = 'en';
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'en' || saved === 'vi') currentLang = saved;
} catch (_) {}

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
