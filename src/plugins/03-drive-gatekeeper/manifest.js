export default {
  id: 'drive-gatekeeper',
  order: 30,
  icon: 'shield',
  shortLabel: { en: 'Gate', vi: 'Cổng thi' },
  category: 'security',
  badge: {
    en: 'Timed Drive Portal + Anti-Copy v3',
    vi: 'Cổng Phát Đề Hẹn Giờ + Khóa Tải File',
  },
  title: {
    en: 'Timed Google Drive Gatekeeper & Folder Onboarding',
    vi: 'Cổng Phát Đề Hẹn Giờ Kiểu TVT & Cây Thư Mục Khách Mới',
  },
  subtitle: {
    en: '60/90-min on-demand Google Drive access with Drive API v3 No-Copy lock & 1-minute auto-revoke',
    vi: 'Cấp quyền xem tài liệu đúng 60/90 phút từ lúc bấm mở, chặn Download/Copy & tự thu hồi quyền',
  },
  presets: ['tvt-exam', 'nda-onboarding'],
  loadView: () => import('./view.js'),
};
