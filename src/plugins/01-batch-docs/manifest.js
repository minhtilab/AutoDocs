export default {
  id: 'batch-docs',
  order: 10,
  category: 'documents',
  badge: {
    en: 'Excel/Sheets → .DOCX ZIP + PDF + Gmail',
    vi: 'Excel/Sheets → .DOCX ZIP + PDF + Gmail',
  },
  title: {
    en: 'Batch Quote, Contract & Tour Voucher Engine',
    vi: 'Trạm Trộn Báo Giá, Hợp Đồng & Voucher Tour Hàng Loạt',
  },
  subtitle: {
    en: 'Merge .xlsx/.csv into Word .docx ZIP, printable PDF & Gmail drafts 100% in RAM',
    vi: 'Trộn bảng Excel/CSV ra hàng loạt Word .docx (.zip), in PDF sạch & tạo nháp Gmail',
  },
  presets: ['b2b-quotes', 'tour-dmc'],
  loadView: () => import('./view.js'),
};
