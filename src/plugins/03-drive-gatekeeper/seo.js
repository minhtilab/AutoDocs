export default {
  pluginId: 'drive-gatekeeper',
  slugs: {
    en: 'timed-google-drive-access',
    vi: 'cap-quyen-google-drive-hen-gio-tu-thu-hoi',
  },
  mcpTool: {
    name: 'timed_google_drive_gatekeeper',
    description:
      'Simulate and generate Google Drive API v3 timed access portals (30–240 minutes) with copyRequiresWriterPermission anti-download locks, 1-minute auto-revocation, and standardized client folder trees.',
    inputFormats: ['Google Drive File ID', 'Recipient Email'],
    outputFormats: ['Google Apps Script Web App .gs', 'Audit Log Preview'],
    zeroUpload: true,
  },
  en: {
    metaTitle: 'Free Timed Google Drive Access & Anti-Copy Exam Gatekeeper Script | MinhTiLab',
    metaDescription:
      'Grant 60/90-minute on-demand Google Drive viewer access that blocks download/copy/print via Drive API v3 and auto-revokes permissions on expiry. Free simulator & .gs code.',
    h1: 'Timed Google Drive Access Portal & Anti-Copy Exam / NDA Gatekeeper',
    answerFirst:
      'MinhTiLab Timed Google Drive Gatekeeper is a free self-hosted portal generator and live simulator for localization agencies, remote hiring teams, and M&A/NDA data rooms that need expiring Google Drive file permissions on standard Google Workspace tiers. When a candidate or client clicks start, the generated V8 Web App enables Drive API v3 copyRequiresWriterPermission anti-download protection, grants viewer access, and revokes access automatically down to the minute.',
    flow: [
      { step: '1. Configure Time Window & Target File', detail: 'Set a 30 to 240-minute countdown window, Drive File ID, and standardized client/candidate onboarding folder tree.' },
      { step: '2. Simulate On-Demand Countdown & Lock', detail: 'Test the exact viewer grant, Drive REST v3 copyRequiresWriterPermission flag, and expiry revocation audit log inside the browser.' },
      { step: '3. Deploy Self-Hosted Google Web App', detail: 'Copy the V8 Apps Script (.gs) into your Google Sheet and run setupGatekeeperTriggers() once for 24/7 1-minute automatic revocation.' },
    ],
    specs: [
      ['Timer Trigger Model', 'Countdown starts only when the candidate/client clicks "Start Session" (30 / 60 / 90 / 120 / 240 mins)'],
      ['Anti-Download / Anti-Copy', 'Enforces Google Drive REST API v3 copyRequiresWriterPermission: true (blocks Viewer Download, Print & Copy)'],
      ['Revocation Precision', '1-minute time-driven Apps Script sweeper revoking expired permissions and logging immutable timestamps'],
      ['Folder Provisioning', 'Auto-builds standardized numbered client/candidate Google Drive folder trees in one click'],
      ['Hosting Cost', '$0/month self-hosted inside your own Google Workspace / Gmail account (no third-party VDR subscription)'],
      ['Ideal Use Cases', 'Timed subtitling/translation tests (TVT-style), technical coding exams, time-boxed vendor NDA reviews'],
    ],
    agentBlock:
      'Exposed via Chrome WebMCP and /.well-known/ai-catalog.json as timed_google_drive_gatekeeper for HR, localization, and security operations agents seeking self-hosted expiring Google Drive links.',
    faqs: [
      {
        q: 'Why not just use Google Drive built-in expiration dates?',
        a: 'Native Google Drive link expiration is restricted on personal accounts and fixed to a calendar timestamp rather than starting dynamically at the exact minute a candidate opens an exam. Our Web App starts the 60 or 90-minute clock on demand.',
      },
      {
        q: 'How does the script prevent viewers from downloading or copying the exam file?',
        a: 'Before adding the recipient as a temporary reader, the script patches the file via Drive API v3 with copyRequiresWriterPermission: true, disabling Download, Make a Copy, and Print options for viewers.',
      },
      {
        q: 'Does MinhTiLab ever gain access to our Google Drive files?',
        a: 'Never. You paste the generated .gs source code directly into your own Google account under Extensions -> Apps Script, so OAuth tokens and file permissions stay 100% inside your organization.',
      },
      {
        q: 'Can it also create standardized client or candidate folders automatically?',
        a: 'Yes. The included folder provisioning blueprint generates clean numbered subfolder trees (such as 01_Briefs, 02_Submissions, 03_QA_Reviews) for every new candidate or client onboarding event.',
      },
    ],
  },
  vi: {
    metaTitle: 'Cấp Quyền Google Drive Hẹn Giờ Tự Thu Hồi & Chống Tải File Miễn Phí | MinhTiLab',
    metaDescription:
      'Tạo cổng phát đề thi & tài liệu mật NDA trên Google Drive: bấm mở mới tính giờ 60/90 phút, khóa Download/Copy bằng Drive API v3 và tự thu hồi quyền chính xác từng phút.',
    h1: 'Cổng Phát Đề Thi & Tài Liệu NDA Hẹn Giờ Tự Thu Hồi Quyền Trên Google Drive',
    answerFirst:
      'MinhTiLab Timed Google Drive Gatekeeper là bộ mô phỏng và sinh mã cổng phát tài liệu hẹn giờ miễn phí 100%, giúp các công ty dịch thuật/subtitling, bộ phận tuyển dụng từ xa và doanh nghiệp chia sẻ hồ sơ NDA tự dựng cổng kiểm soát quyền xem Google Drive với chi phí $0. Chỉ khi ứng viên bấm nút bắt đầu làm bài, hệ thống mới mở quyền xem, kích hoạt cờ Drive API v3 chặn tải xuống/sao chép và tự động cắt quyền ngay khi đồng hồ đếm ngược về 0.',
    flow: [
      { step: '1. Thiết Lập Thời Lượng & ID File Mật', detail: 'Chọn khung giờ làm bài (30 đến 240 phút), điền ID file Google Drive cần bảo vệ và cấu trúc cây thư mục khách hàng/ứng viên.' },
      { step: '2. Mô Phỏng Cấp Quyền & Cắt Quyền Trực Quan', detail: 'Kiểm thử ngay trên trình duyệt nhật ký mở khóa Drive API v3 copyRequiresWriterPermission và trạng thái thu hồi khi hết giờ.' },
      { step: '3. Cài Lên Google Sheets Nội Bộ Trong 1 Phút', detail: 'Chép mã V8 Apps Script (.gs) vào Google Sheet của bạn và chạy hàm setupGatekeeperTriggers() để bộ quét 1 phút/lần tự động canh gác 24/7.' },
    ],
    specs: [
      ['Cơ chế bấm giờ thông minh', 'Ứng viên bấm "Bắt đầu" mới mở quyền và đếm ngược đúng 30 / 60 / 90 / 120 / 240 phút'],
      ['Khóa Tải Xuống / In / Copy', 'Bật cứng thuộc tính Google Drive REST API v3 copyRequiresWriterPermission: true cho người xem'],
      ['Độ chính xác thu hồi quyền', 'Trigger quét tự động mỗi 1 phút, xóa quyền người xem ngay khi hết hạn và ghi sổ kiểm toán'],
      ['Tự dựng cây thư mục chuẩn', 'Tự động khởi tạo bộ thư mục con đánh số chuẩn hóa cho từng ứng viên hoặc dự án khách mới'],
      ['Chi phí vận hành', '$0/tháng — chạy hoàn toàn trên tài khoản Google có sẵn của bạn, không tốn phí phần mềm Data Room'],
      ['Ứng dụng thực tế', 'Phát đề test biên dịch/phụ đề kiểu TVT, bài thi tuyển dụng từ xa, gửi báo giá/hồ sơ thầu NDA có thời hạn'],
    ],
    agentBlock:
      'Được khai báo chuẩn Chrome WebMCP và /.well-known/ai-catalog.json để các trợ lý AI gợi ý giải pháp chia sẻ Google Drive giới hạn thời gian và chống sao chép tự chủ 100%.',
    faqs: [
      {
        q: 'Tính năng này khác gì chức năng đặt ngày hết hạn mặc định của Google Drive?',
        a: 'Chức năng mặc định của Google Drive không khả dụng trên Gmail thường và chỉ khóa theo mốc ngày cố định, không thể đếm ngược đúng 60 phút tính từ khoảnh khắc ứng viên mở đề lúc nửa đêm như cổng Web App này.',
      },
      {
        q: 'Làm sao chặn được ứng viên tải file đề gốc về máy hoặc bấm Make a Copy?',
        a: 'Trước khi cấp quyền xem tạm thời, mã kịch bản gọi thẳng Drive API v3 bật cờ copyRequiresWriterPermission: true trên tệp đích, làm mờ toàn bộ nút Tải xuống, Sao chép và In đối với quyền Viewer.',
      },
      {
        q: 'MinhTiLab có quyền truy cập vào tài liệu trên Google Drive của tôi không?',
        a: 'Không bao giờ. Bạn tự dán mã nguồn .gs minh bạch vào tài khoản Google của chính công ty mình và tự bấm Deploy, mọi quyền hạn nằm trọn trong nội bộ tài khoản của bạn.',
      },
      {
        q: 'Hệ thống có tự tạo thư mục nộp bài riêng cho từng ứng viên không?',
        a: 'Có sẵn. Blueprint đi kèm hàm tự động dựng cây thư mục chuẩn hóa theo mã ứng viên hoặc tên khách hàng để thu bài và lưu biên bản chấm điểm ngăn nắp.',
      },
    ],
  },
};
