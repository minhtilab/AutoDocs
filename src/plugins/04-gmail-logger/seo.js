export default {
  pluginId: 'gmail-logger',
  slugs: {
    en: 'gmail-to-google-sheets-automation',
    vi: 'tu-dong-luu-hoa-don-gmail-vao-sheets-drive',
  },
  mcpTool: {
    name: 'gmail_to_sheets_drive_logger',
    description:
      'Test regex extraction and generate a quota-safe 5-minute Gmail-to-Google Sheets, YYYY/MM Drive folder, and Calendar auto-logger script with Message-ID deduplication.',
    inputFormats: ['Gmail Search Query', 'Raw Email Text / PDF Attachments'],
    outputFormats: ['Extracted Ledger Rows', 'In-RAM Batch Docs Pipe', 'Google Apps Script .gs'],
    zeroUpload: true,
  },
  en: {
    metaTitle: 'Free Gmail to Google Sheets, Drive & Calendar Auto-Logger Script | MinhTiLab',
    metaDescription:
      'Extract invoices, tour bookings, and RFQs from Gmail into Google Sheets, archive PDFs into YYYY/MM Drive folders, and pin Calendar due dates with Message-ID dedupe.',
    h1: 'Gmail to Google Sheets, Drive Archive & Calendar Auto-Logger',
    answerFirst:
      'MinhTiLab Gmail Auto-Logger is a free interactive extraction workbench and quota-safe Google Apps Script generator that turns labeled Gmail threads into structured Google Sheets rows, organized YYYY/MM Google Drive attachment archives, and Google Calendar payment/arrival reminders without recurring Zapier or Make task bills. Built-in RFC Message-ID deduplication and 20-thread batch throttling prevent duplicate entries and Apps Script timeout errors.',
    flow: [
      { step: '1. Live Gmail Filter & Body Sandbox', detail: 'Test your Gmail search query and paste real invoice or tour booking text to preview regex extraction of reference codes, amounts, and due dates.' },
      { step: '2. Verify Message-ID Deduplication', detail: 'Simulate a second 5-minute polling cycle in one click to confirm already-processed Message-IDs are skipped cleanly.' },
      { step: '3. Pipe to Docs or Install 5-Min Poller', detail: 'Pipe extracted records in RAM straight to Batch Docs for voucher/receipt generation, or install the V8 Apps Script inside Google Sheets.' },
    ],
    specs: [
      ['Polling & Quota Safety', '5-minute time-driven trigger capped at MAX_THREADS_PER_RUN: 20 to stay well inside Google Apps Script quotas'],
      ['Zero-Duplicate Guarantee', 'Strict RFC Message-ID ledger lookup before writing rows or saving attachments'],
      ['Drive Filing Structure', 'Automatically creates /YYYY/YYYY-MM/ subfolders in Google Drive and stores clean clickable file URLs'],
      ['Calendar Sync', 'Auto-pins invoice due dates or guest arrival dates onto Google Calendar'],
      ['1-Click In-RAM Pipeline', 'Transfers extracted email rows directly into Batch Document Studio in browser RAM'],
      ['Subscription Savings', '$0/month self-hosted alternative to paid per-task Zapier / Make Gmail-to-Sheets zaps'],
    ],
    agentBlock:
      'Discoverable via Chrome WebMCP and /.well-known/ai-catalog.json as gmail_to_sheets_drive_logger so finance, AP, and travel operations agents can generate deduplicated Gmail ingestion pipelines.',
    faqs: [
      {
        q: 'How does this Gmail-to-Sheets script avoid logging the same email thread twice?',
        a: 'Every individual email carries a globally unique RFC Message-ID. Before appending to Google Sheets or saving a PDF to Drive, the poller checks an in-memory Set of logged Message-IDs and skips previously processed messages.',
      },
      {
        q: 'Will a busy inbox hit the 6-minute Google Apps Script execution timeout?',
        a: 'No. The generated poller processes a safe batch of 20 threads per 5-minute run and swaps the Gmail label once complete, draining large backlogs reliably across consecutive runs without timing out.',
      },
      {
        q: 'Can I test my email parsing rules before installing the script in Gmail?',
        a: 'Yes. Paste any sample supplier invoice, RFQ, or OTA booking confirmation into the live sandbox box on this page to verify extracted reference codes, currency totals, dates, and YYYY/MM Drive paths instantly.',
      },
      {
        q: 'Can extracted bookings be turned immediately into confirmation PDFs or Word vouchers?',
        a: 'Yes. Click the Pipe to Docs button on the toolbar to pass extracted Gmail records directly in browser RAM into Batch Document Studio and export formatted .docx or A4 PDF confirmations.',
      },
    ],
  },
  vi: {
    metaTitle: 'Tự Động Quét Hóa Đơn & Booking Gmail Lưu Vào Google Sheets & Drive | MinhTiLab',
    metaDescription:
      'Tự động bóc tách hóa đơn, booking tour từ Gmail ghi vào Google Sheets, cất file đính kèm PDF theo thư mục Năm/Tháng trên Drive và ghim lịch Calendar miễn phí 100%.',
    h1: 'Bộ Quét Tự Động Hóa Đơn & Booking Từ Gmail Đổ Về Google Sheets, Drive & Calendar',
    answerFirst:
      'MinhTiLab Gmail Auto-Logger là bàn thử nghiệm bóc tách email trực quan kèm bộ sinh mã Google Apps Script miễn phí 100%, giúp kế toán thanh toán (AP), điều hành Tour và bộ phận mua hàng tự động trích xuất mã đơn, số tiền, hạn thanh toán từ Gmail ghi thẳng vào Google Sheets, cất file PDF vào thư mục Năm/Tháng trên Google Drive và nhắc lịch Calendar mà không tốn tiền mua task Zapier hay Make hàng tháng.',
    flow: [
      { step: '1. Thử Nghiệm Lệnh Lọc & Bóc Tách Thực Tế', detail: 'Chỉnh câu lệnh lọc nhãn Gmail và dán thử nội dung email hóa đơn/booking thật để xem ngay kết quả bóc mã phiếu, số tiền và ngày hạn.' },
      { step: '2. Kiểm Chứng Chống Trùng Message-ID', detail: 'Bấm nút giả lập quét lần 2 để kiểm tra cơ chế tự động bỏ qua các email đã ghi sổ dựa trên mã định danh Message-ID duy nhất.' },
      { step: '3. Chuyển Sang Bàn Trộn Phiếu Hoặc Cài Đặt 24/7', detail: 'Truyền dữ liệu vừa bóc sang Bàn trộn Word/PDF ngay trong RAM, hoặc dán mã .gs vào Google Sheets để hệ thống tự chạy ngầm 5 phút/lần.' },
    ],
    specs: [
      ['An toàn hạn ngạch Google', 'Quét định kỳ 5 phút/lần với chốt chặn MAX_THREADS_PER_RUN: 20 không bao giờ bị lỗi quá 6 phút của Google'],
      ['Chống ghi trùng tuyệt đối', 'Đối chiếu mã gốc Message-ID của từng thư trước khi ghi dòng mới hoặc lưu file đính kèm'],
      ['Tự phân loại Google Drive', 'Tự động tạo thư mục con /YYYY/YYYY-MM/ trên Drive để cất hóa đơn PDF gọn gàng theo kỳ kế toán'],
      ['Đồng bộ Google Calendar', 'Tự ghim hạn thanh toán công nợ hoặc ngày đón đoàn lên lịch làm việc chung'],
      ['Nối ống 1-Click Pipeline', 'Đẩy thẳng danh sách booking/hóa đơn vừa bóc trong RAM sang Bàn Trộn Văn Bản để xuất phiếu xác nhận'],
      ['Chi phí duy trì', '$0/tháng — chạy vĩnh viễn trên Google Workspace có sẵn, thay thế hoàn toàn phí thuê bao Zapier'],
    ],
    agentBlock:
      'Tích hợp chuẩn Chrome WebMCP và danh bạ /.well-known/ai-catalog.json giúp các AI Agent kế toán và vận hành kết nối nhanh luồng thu thập chứng từ Gmail tự động không trùng lặp.',
    faqs: [
      {
        q: 'Nếu một luồng email có khách trả lời qua lại nhiều lần thì có bị ghi trùng hóa đơn vào Sheets không?',
        a: 'Không bị trùng. Thuật toán kiểm tra theo từng Message-ID độc nhất của từng bức thư chứ không chỉ nhìn tiêu đề luồng mail, nên thư cũ đã quét sẽ được bỏ qua hoàn toàn trong các chu kỳ 5 phút tiếp theo.',
      },
      {
        q: 'Hộp thư công ty mỗi sáng nhận hàng trăm hóa đơn thì mã Apps Script có bị treo quá giờ không?',
        a: 'Rất an toàn. Kịch bản đã khóa trần xử lý tối đa 20 luồng mỗi 5 phút rồi gắn nhãn hoàn tất; nếu tồn 100 thư hệ thống sẽ chia đều xử lý mượt hết trong 25 phút mà không bao giờ chạm trần timeout của Google.',
      },
      {
        q: 'Tôi có thể tự thử nghiệm với mẫu email tiếng Việt của nhà cung cấp bên tôi trước khi cài không?',
        a: 'Có ngay trên trang này. Bạn chỉ cần sửa nội dung trong ô Email thử nghiệm ở Bàn làm việc, bảng kết quả phía dưới sẽ bóc tách trực tiếp mã chứng từ, số tiền và đường dẫn lưu Drive ngay lập tức.',
      },
      {
        q: 'Bóc xong thông tin Booking từ Gmail tôi có xuất luôn ra Voucher PDF được không?',
        a: 'Được ngay. Bấm nút Chuyển sang Văn bản trên thanh công cụ để truyền trực tiếp các dòng vừa bóc trong RAM sang Bàn Trộn Báo Giá & Voucher mà không cần tải file Excel trung gian.',
      },
    ],
  },
};
