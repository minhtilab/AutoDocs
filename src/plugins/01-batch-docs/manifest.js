export default {
  id: 'batch-docs',
  order: 10,
  icon: 'docs',
  shortLabel: { en: 'Docs', vi: 'Văn bản' },
  category: 'documents',
  badge: {
    en: 'Excel/Sheets to .DOCX ZIP + PDF + Gmail',
    vi: 'Excel/Sheets ra .DOCX ZIP + PDF + Gmail',
  },
  title: {
    en: 'Batch Quote, Contract & Tour Voucher Studio',
    vi: 'Bàn Trộn Báo Giá, Hợp Đồng & Voucher Tour Hàng Loạt',
  },
  subtitle: {
    en: 'Edit inline, preview live on A4 paper, and export Word .docx ZIP or printable PDF 100% locally',
    vi: 'Sửa trực tiếp từng ô, xem trước trang giấy A4 thật và xuất hàng loạt Word .docx (.zip) hoặc PDF',
  },
  presets: ['b2b-quotes', 'tour-dmc'],
  loadView: () => import('./view.js'),
};
