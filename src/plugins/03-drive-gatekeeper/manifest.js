export default {
  id: 'drive-gatekeeper',
  order: 30,
  category: 'security',
  badge: {
    en: 'Timed Drive Access (TVT-Style) + Folder Tree',
    vi: 'Cổng Phát Đề Hẹn Giờ (Kiểu TVT) + Cây Thư Mục',
  },
  title: {
    en: 'Timed Google Drive Gatekeeper & Folder Onboarding Builder',
    vi: 'Trình Tạo Cổng Phát Đề Hẹn Giờ & Chuẩn Hóa Cây Thư Mục Drive',
  },
  subtitle: {
    en: '60/90-min on-demand Drive access with Drive API v3 No-Copy/No-Download lock & auto-revoke',
    vi: 'Cấp quyền xem tài liệu đúng 60/90 phút từ lúc bấm mở, khóa Download/Copy & tự thu hồi quyền',
  },
  presets: ['tvt-exam', 'nda-onboarding'],
  loadView: () => import('./view.js'),
};
