const STORAGE_KEY = 'minhtilab_docs_lang';

const DICT = {
  en: {
    newSession: 'New',
    newFolder: 'Folder',
    searchPlaceholder: 'Filter sessions...',
    localBadge: 'Local • 0 B Sent',
    backupJson: 'Backup',
    restoreJson: 'Restore',
    tabWorkspace: 'Workspace',
    tabScript: 'Apps Script (.gs)',
    shareLink: 'Share',
    copiedLink: 'Copied direct link.',
    copyScript: 'Copy .gs',
    downloadScript: 'Download',
    copiedScript: 'Copied Apps Script.',
    renamePrompt: 'Rename session:',
    folderPrompt: 'New folder name:',
    footerNote: '100% client-side RAM/IndexedDB • Need custom multi-staff Google Workspace setup?',
    copyBrief: 'Request Custom Setup',
    tourAi: 'Tour Tariff AI',
    briefCopied: 'Copied custom setup inquiry template.',
    mobileFolders: 'Folders',
    // Docs plugin
    importExcel: 'Import .XLSX/.CSV',
    wordTpl: 'Custom .DOCX',
    addRow: 'Add Row',
    exportZip: 'Export .DOCX ZIP',
    sampleXlsx: 'Sample .XLSX',
    starterDocx: 'Template .DOCX',
    recordsList: 'Records',
    liveSheet: 'Editable Document Sheet',
    printPdf: 'Print / PDF',
    gmailDraft: 'Gmail Draft',
    colRef: 'Ref',
    colParty: 'Client / Group',
    colPartner: 'Company / Supplier',
    colTotal: 'Amount / Status',
    // BOM plugin
    hub: 'Warehouse',
    buildable: 'Buildable Kits',
    lowSkus: 'Hub Alerts',
    globalAlerts: 'Total Alerts',
    recipe: 'Kit Recipe',
    shipKit: 'Ship 1 Kit',
    restockLow: 'Receive Restock',
    exportXlsx: 'Export .XLSX',
    importXlsx: 'Restore .XLSX',
    resetDemo: 'Reset',
    healthy: 'Healthy',
    low: 'Low',
    draftPo: 'Draft PO',
    stockTitle: 'Component Stock',
    ledgerTitle: 'Movement Ledger',
    // Gate plugin
    portalName: 'Portal Name',
    windowMins: 'Time Limit',
    recipient: 'Recipient Email',
    simStart: 'Start Timer',
    simExpire: 'Simulate Expiry',
    activeAccess: 'Active (No-Copy)',
    revokedAccess: 'Revoked',
    folderTree: 'Auto Client Folder Tree',
    clientName: 'Client / Candidate',
    driveFileId: 'Protected Drive File ID',
    // Gmail plugin
    gmailFilter: 'Gmail Filter Query',
    sampleBody: 'Sample Email Body (Edit to Test)',
    testDedupe: 'Simulate 2nd Poll (Dedupe)',
    dedupeOn: 'Dedupe Active (Skipped #1)',
    loggedOk: 'Logged',
    skippedDup: 'Duplicate Skipped',
    extractedRows: 'Extracted Sheets & Calendar Output',
  },
  vi: {
    newSession: 'Mới',
    newFolder: 'Thư mục',
    searchPlaceholder: 'Lọc phiên làm việc...',
    localBadge: 'Cục bộ • 0 B Gửi đi',
    backupJson: 'Sao lưu',
    restoreJson: 'Khôi phục',
    tabWorkspace: 'Bàn làm việc',
    tabScript: 'Mã Apps Script (.gs)',
    shareLink: 'Chia sẻ',
    copiedLink: 'Đã copy link trực tiếp.',
    copyScript: 'Copy mã .gs',
    downloadScript: 'Tải về',
    copiedScript: 'Đã copy mã Apps Script.',
    renamePrompt: 'Đổi tên phiên:',
    folderPrompt: 'Tên thư mục mới:',
    footerNote: 'Chạy 100% trên RAM máy bạn • Cần nối tự động đa nhân sự Google Workspace?',
    copyBrief: 'Đặt Gói Cài Đặt Riêng',
    tourAi: 'Báo Giá Tour AI',
    briefCopied: 'Đã copy mẫu yêu cầu triển khai.',
    mobileFolders: 'Thư mục',
    // Docs plugin
    importExcel: 'Nạp .XLSX/.CSV',
    wordTpl: 'Mẫu .DOCX riêng',
    addRow: 'Thêm dòng',
    exportZip: 'Xuất .DOCX ZIP',
    sampleXlsx: 'File mẫu .XLSX',
    starterDocx: 'File mẫu .DOCX',
    recordsList: 'Danh sách phiếu',
    liveSheet: 'Tờ văn bản (Bấm vào ô để sửa)',
    printPdf: 'In / Lưu PDF',
    gmailDraft: 'Nháp Gmail',
    colRef: 'Mã phiếu',
    colParty: 'Khách / Đoàn',
    colPartner: 'Công ty / Đối tác',
    colTotal: 'Giá trị / Trạng thái',
    // BOM plugin
    hub: 'Kho xuất',
    buildable: 'Bộ Kit lắp được',
    lowSkus: 'Cảnh báo tại kho',
    globalAlerts: 'Tổng cảnh báo PO',
    recipe: 'Công thức Kit',
    shipKit: 'Xuất 1 Bộ Kit',
    restockLow: 'Nhập hàng bù',
    exportXlsx: 'Xuất .XLSX',
    importXlsx: 'Nạp .XLSX',
    resetDemo: 'Đặt lại',
    healthy: 'Đủ tồn',
    low: 'Chạm đáy',
    draftPo: 'Tạo PO',
    stockTitle: 'Tồn kho linh kiện',
    ledgerTitle: 'Nhật ký xuất nhập',
    // Gate plugin
    portalName: 'Tên cổng phát đề',
    windowMins: 'Thời lượng mở',
    recipient: 'Email người nhận',
    simStart: 'Mở tính giờ',
    simExpire: 'Giả lập hết giờ',
    activeAccess: 'Đang mở (Khóa Copy)',
    revokedAccess: 'Đã thu quyền',
    folderTree: 'Cây thư mục chuẩn hóa',
    clientName: 'Tên khách / Ứng viên',
    driveFileId: 'ID File Google Drive cần khóa',
    // Gmail plugin
    gmailFilter: 'Câu lệnh lọc Gmail',
    sampleBody: 'Nội dung Email thử nghiệm (Sửa để test)',
    testDedupe: 'Chạy quét lần 2 (Test chống trùng)',
    dedupeOn: 'Đã chặn trùng Message-ID',
    loggedOk: 'Đã ghi sổ',
    skippedDup: 'Bỏ qua trùng',
    extractedRows: 'Dữ liệu bóc sang Sheets, Drive & Calendar',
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
  return DICT[currentLang]?.[key] ?? DICT.en[key] ?? key;
}

export function pick(bilingualObj) {
  if (!bilingualObj) return '';
  if (typeof bilingualObj === 'string') return bilingualObj;
  return bilingualObj[currentLang] ?? bilingualObj.en ?? '';
}
