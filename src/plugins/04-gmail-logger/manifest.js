export default {
  id: 'gmail-logger',
  order: 40,
  category: 'workspace',
  badge: {
    en: 'Gmail Inbox → Drive Archive + Sheets + Calendar',
    vi: 'Quét Gmail → Lưu Drive + Ghi Sheets + Lịch Calendar',
  },
  title: {
    en: 'Gmail-to-Sheets, Drive & Calendar Auto-Logger',
    vi: 'Trạm Bóc Email & Hóa Đơn Gmail Đổ Về Sheets, Drive & Calendar',
  },
  subtitle: {
    en: 'Quota-safe 5-min label poller with Message-ID dedupe for AP Invoices, Tour Bookings & RFQs',
    vi: 'Quét Gmail 5 phút/lần chống trùng Message-ID cho Hóa đơn mua hàng, Booking Tour & Thư hỏi giá RFQ',
  },
  presets: ['ap-invoices', 'tour-bookings'],
  loadView: () => import('./view.js'),
};
