export default {
  id: 'gmail-logger',
  order: 40,
  icon: 'mail',
  shortLabel: { en: 'Gmail', vi: 'Quét Mail' },
  category: 'workspace',
  badge: {
    en: 'Gmail Inbox to Drive + Sheets + Calendar',
    vi: 'Quét Gmail về Drive + Sheets + Calendar',
  },
  title: {
    en: 'Gmail-to-Sheets, Drive & Calendar Auto-Logger',
    vi: 'Bộ Quét Hóa Đơn & Booking Gmail Đổ Về Sheets, Drive & Calendar',
  },
  subtitle: {
    en: 'Quota-safe 5-min poller with Message-ID dedupe for AP Invoices, Tour Bookings & RFQs',
    vi: 'Quét Gmail 5 phút/lần chống trùng Message-ID cho Hóa đơn mua hàng, Booking Tour & Thư hỏi giá',
  },
  presets: ['ap-invoices', 'tour-bookings'],
  loadView: () => import('./view.js'),
};
