const STORAGE_KEY = 'minhtilab_docs_lang';
const MANUAL_KEY = 'minhtilab_docs_lang_manual';

const DICT = {
  en: {
    newSession: 'New', newFolder: 'Folder', searchPlaceholder: 'Filter sessions...',
    localBadge: 'Local • 0 B Sent', backupJson: 'Backup', restoreJson: 'Restore',
    tabWorkspace: 'Workspace', tabScript: 'Apps Script (.gs)', shareLink: 'Share',
    copiedLink: 'Copied direct link.', copyFail: 'Clipboard unavailable on this context.',
    copyScript: 'Copy .gs', downloadScript: 'Download', copiedScript: 'Copied Apps Script.',
    renamePrompt: 'Click to rename session', folderPrompt: 'New folder name:',
    footerNote: '100% client-side RAM/IndexedDB • Need custom multi-staff Google Workspace setup?',
    copyBrief: 'For Companies', tourAi: 'Tour Tariff AI', homeBack: '← Home',
    briefCopied: 'Copied custom setup inquiry template.', mobileFolders: 'Folders',
    toggleSidebar: 'Toggle folders panel', toggleTheme: 'Switch light or dark theme',
    toggleLang: 'Switch language', toggleMenu: 'Toggle navigation menu',
    deleteItem: 'Delete item', undoBtn: 'Undo', deletedToast: 'Deleted.',
    importExcel: 'Import .XLSX/.CSV', wordTpl: 'Custom .DOCX', clearTpl: 'Clear .DOCX',
    addRow: 'Add Row', exportZip: 'Export .DOCX ZIP', sampleXlsx: 'Sample .XLSX',
    starterDocx: 'Template .DOCX', recordsList: 'Records',
    liveSheet: 'Editable Document Sheet', printPdf: 'Print / PDF', gmailDraft: 'Gmail Draft',
    tplHint: 'Merge tags match column names: {Doc_ID}, {Client_Name}, {Total_Amount}...',
    hub: 'Warehouse', buildable: 'Buildable Kits', lowSkus: 'Hub Alerts', globalAlerts: 'Total Alerts',
    shipKit: 'Ship 1 Kit', restockLow: 'Receive Restock', exportXlsx: 'Export .XLSX',
    importXlsx: 'Restore .XLSX', resetDemo: 'Reset', healthy: 'Healthy', low: 'Low',
    draftPo: 'Draft PO', stockTitle: 'Component Stock', ledgerTitle: 'Movement Ledger',
    thSku: 'SKU', thComp: 'Component', thBom: 'BOM', thStock: 'Stock', thMin: 'Min', thStatusPo: 'Status / PO',
    thTime: 'Time', thHub: 'Hub', thEvent: 'Event', thDetails: 'Details',
    portalName: 'Portal Name', windowMins: 'Time Limit', recipient: 'Recipient Email',
    simStart: 'Start Timer', simExpire: 'Simulate Expiry', activeAccess: 'Active (No-Copy)',
    revokedAccess: 'Revoked', folderTree: 'Auto Client Folder Tree',
    clientName: 'Client / Candidate', driveFileId: 'Protected Drive File ID',
    sheetTabLabel: 'Google Sheet Tab Name', docTplIdLabel: 'Google Docs Template ID',
    rootFolderIdLabel: 'Target Google Drive Root Folder ID',
    archiveFolderLabel: 'Drive Archive Folder ID', processedLabelTitle: 'Processed Gmail Label',
    gmailFilter: 'Gmail Filter Query', sampleBody: 'Sample Email Body (Edit to Test)',
    testDedupe: 'Simulate 2nd Poll (Dedupe)', dedupeOn: 'Dedupe Active (Skipped #1)',
    loggedOk: 'Logged', skippedDup: 'Duplicate Skipped',
    extractedRows: 'Extracted Sheets & Calendar Output', pipeToDocs: 'Pipe → Docs',
    thMsgId: 'Msg ID', thRef: 'Ref', thAmount: 'Amount', thDate: 'Date', thDrivePath: 'Drive Path', thStatus: 'Status',
    pipedToast: 'Piped records directly in RAM (0 B uploaded).', techSpecsLink: 'Specs & Guide',
    manifestSummary: 'View Least-Privilege appsscript.json OAuth Manifest',
  },
  vi: {
    newSession: 'Mới', newFolder: 'Thư mục', searchPlaceholder: 'Lọc phiên làm việc...',
    localBadge: 'Cục bộ • 0 B Gửi đi', backupJson: 'Sao lưu', restoreJson: 'Khôi phục',
    tabWorkspace: 'Bàn làm việc', tabScript: 'Mã Apps Script (.gs)', shareLink: 'Chia sẻ',
    copiedLink: 'Đã chép đường dẫn trực tiếp.', copyFail: 'Trình duyệt chặn quyền chép tự động.',
    copyScript: 'Chép mã .gs', downloadScript: 'Tải về', copiedScript: 'Đã chép mã Apps Script.',
    renamePrompt: 'Bấm để đổi tên phiên', folderPrompt: 'Tên thư mục mới:',
    footerNote: 'Chạy 100% trên RAM máy bạn • Cần nối tự động đa nhân sự cho công ty?',
    copyBrief: 'Cho Doanh Nghiệp', tourAi: 'Báo Giá Tour AI', homeBack: '← Trang chủ',
    briefCopied: 'Đã chép mẫu yêu cầu triển khai.', mobileFolders: 'Thư mục',
    toggleSidebar: 'Đóng mở cây thư mục', toggleTheme: 'Đổi giao diện Sáng / Tối',
    toggleLang: 'Đổi ngôn ngữ EN / VI', toggleMenu: 'Mở menu điều hướng',
    deleteItem: 'Xóa mục này', undoBtn: 'Hoàn tác', deletedToast: 'Đã xóa.',
    importExcel: 'Nạp .XLSX/.CSV', wordTpl: 'Mẫu .DOCX riêng', clearTpl: 'Bỏ mẫu riêng',
    addRow: 'Thêm dòng', exportZip: 'Xuất .DOCX ZIP', sampleXlsx: 'Mẫu .XLSX',
    starterDocx: 'Mẫu .DOCX', recordsList: 'Danh sách phiếu',
    liveSheet: 'Tờ văn bản (Gõ sửa trực tiếp từng ô)', printPdf: 'In / Lưu PDF', gmailDraft: 'Nháp Gmail',
    tplHint: 'Từ khóa trộn trong Word khớp tên cột: {Doc_ID}, {Client_Name}, {Total_Amount}...',
    hub: 'Kho xuất', buildable: 'Bộ Kit lắp được', lowSkus: 'Cảnh báo tại kho', globalAlerts: 'Tổng cảnh báo PO',
    shipKit: 'Xuất 1 Bộ Kit', restockLow: 'Nhập hàng bù', exportXlsx: 'Xuất .XLSX',
    importXlsx: 'Nạp .XLSX', resetDemo: 'Đặt lại', healthy: 'Đủ tồn', low: 'Chạm đáy',
    draftPo: 'Tạo PO', stockTitle: 'Tồn kho linh kiện', ledgerTitle: 'Nhật ký xuất nhập',
    thSku: 'Mã SKU', thComp: 'Linh kiện', thBom: 'Định mức', thStock: 'Tồn kho', thMin: 'Tối thiểu', thStatusPo: 'Trạng thái / PO',
    thTime: 'Thời gian', thHub: 'Điểm kho', thEvent: 'Nghiệp vụ', thDetails: 'Chi tiết',
    portalName: 'Tên cổng phát đề', windowMins: 'Thời lượng mở', recipient: 'Email người nhận',
    simStart: 'Mở tính giờ', simExpire: 'Giả lập hết giờ', activeAccess: 'Đang mở (Khóa Copy)',
    revokedAccess: 'Đã thu quyền', folderTree: 'Cây thư mục chuẩn hóa',
    clientName: 'Tên khách / Ứng viên', driveFileId: 'ID File Google Drive cần khóa',
    sheetTabLabel: 'Tên Tab Google Sheet', docTplIdLabel: 'ID File Mẫu Google Docs',
    rootFolderIdLabel: 'ID Thư Mục Google Drive Gốc',
    archiveFolderLabel: 'ID Thư Mục Lưu Trữ Drive', processedLabelTitle: 'Nhãn Gmail Đã Xử Lý',
    gmailFilter: 'Câu lệnh lọc Gmail', sampleBody: 'Nội dung Email thử nghiệm (Sửa để test)',
    testDedupe: 'Quét lần 2 (Test chống trùng)', dedupeOn: 'Đã chặn trùng Message-ID',
    loggedOk: 'Đã ghi sổ', skippedDup: 'Bỏ qua trùng',
    extractedRows: 'Dữ liệu bóc sang Sheets, Drive & Calendar', pipeToDocs: 'Chuyển → Văn bản',
    thMsgId: 'Mã thư', thRef: 'Mã phiếu', thAmount: 'Số tiền', thDate: 'Ngày hạn', thDrivePath: 'Thư mục Drive', thStatus: 'Trạng thái',
    pipedToast: 'Đã chuyển dữ liệu trực tiếp trong RAM (0 B gửi đi).', techSpecsLink: 'Hướng dẫn & Đặc tả',
    manifestSummary: 'Xem cấu hình quyền tối thiểu appsscript.json',
  },
};

const FIELD_LABELS_VI = {
  Doc_ID: 'Mã phiếu (Doc_ID)', Client_Name: 'Người nhận (Client_Name)', Company: 'Công ty (Company)',
  Email: 'Email nhận', Service_Scope: 'Hạng mục dịch vụ', Subtotal: 'Tạm tính', Tax: 'Thuế',
  Total_Amount: 'Tổng thanh toán', Valid_Until: 'Hiệu lực đến', Notes: 'Ghi chú',
  Guest_Group: 'Đoàn khách (Guest_Group)', Supplier: 'Nhà cung cấp (Supplier)',
  Service_Details: 'Chi tiết dịch vụ', Meal_Plan: 'Chế độ ăn', Check_In_Date: 'Ngày nhận dịch vụ',
  Settlement: 'Thanh toán', Ops_Notes: 'Ghi chú điều hành',
};

function getUrlExplicitLang() {
  if (typeof window === 'undefined') return '';
  const m = (window.location.pathname || '').match(/(?:^|\/)(en|vi)(?:\/|$)/);
  return m ? m[1] : '';
}

function detectInitialLangSync() {
  const urlLang = getUrlExplicitLang();
  if (urlLang) return urlLang;
  try {
    if (localStorage.getItem(MANUAL_KEY) === '1') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'vi') return saved;
    }
    const navLangs = (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || [];
    if (navLangs.some((l) => String(l || '').toLowerCase().startsWith('vi'))) return 'vi';
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Ho_Chi_Minh' || tz === 'Asia/Saigon') return 'vi';
  } catch (_) {}
  return 'en';
}

let currentLang = detectInitialLangSync();
const listeners = new Set();

export function getLang() {
  return currentLang;
}

export function setLang(next, isManual = true) {
  if (next !== 'en' && next !== 'vi') return;
  const changed = currentLang !== next;
  currentLang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
    if (isManual) localStorage.setItem(MANUAL_KEY, '1');
    if (typeof document !== 'undefined') document.documentElement.lang = next;
  } catch (_) {}
  if (changed) listeners.forEach((fn) => fn(currentLang));
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key) {
  return DICT[currentLang]?.[key] ?? DICT.en[key] ?? key;
}

export function formatFieldLabel(key) {
  if (currentLang === 'vi' && FIELD_LABELS_VI[key]) return FIELD_LABELS_VI[key];
  return String(key || '').replace(/_/g, ' ');
}

export function pick(bilingualObj) {
  if (!bilingualObj) return '';
  if (typeof bilingualObj === 'string') return bilingualObj;
  return bilingualObj[currentLang] ?? bilingualObj.en ?? '';
}
