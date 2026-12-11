export default {
  pluginId: 'batch-docs',
  slugs: {
    en: 'batch-docx-pdf-mail-merge',
    vi: 'tron-bao-gia-hop-dong-voucher-tu-excel',
  },
  mcpTool: {
    name: 'batch_docx_pdf_generator',
    description:
      'Merge Excel (.xlsx) or CSV rows into batch Word (.docx) ZIP archives, printable A4 PDFs, and Gmail Draft links 100% locally in browser RAM with zero server upload.',
    inputFormats: ['.xlsx', '.csv', '.docx'],
    outputFormats: ['.docx', '.zip', '.pdf', 'Google Apps Script .gs'],
    zeroUpload: true,
  },
  en: {
    metaTitle: 'Free Excel to Word (.DOCX) & PDF Batch Mail Merge Studio | MinhTiLab AutoDocs',
    metaDescription:
      'Generate bulk B2B quotes, contracts, and Tour DMC vouchers from Excel/CSV to Word .docx ZIP and printable A4 PDF 100% in browser RAM. Zero upload, zero login.',
    h1: 'Excel & CSV to Word (.DOCX) & PDF Batch Document Generator',
    answerFirst:
      'MinhTiLab Batch Document Studio is a 100% free, local-first mail merge workbench that converts Excel (.xlsx) and CSV spreadsheets into bulk Word (.docx) ZIP archives and clean A4 PDFs directly inside browser RAM. Zero bytes are uploaded to any external server, making it safe for confidential B2B quotes, legal contracts, HR letters, and inbound Tour/DMC vouchers, with optional 1-click Google Apps Script automation.',
    flow: [
      { step: '1. Spreadsheet & Template Input', detail: 'Load .xlsx/.csv rows (or receive piped rows in RAM from BOM/Gmail tools) alongside a starter or custom .docx template with {Field_Name} tags.' },
      { step: '2. Live A4 Paper In-RAM Engine', detail: 'Click any cell directly on the live A4 paper sheet to refine copy; ExcelJS, PizZip, and Docxtemplater merge records locally at 0 KB network upload.' },
      { step: '3. Bulk ZIP, PDF & Gmail Bridge', detail: 'Download all personalized .docx files in one .zip archive, print crisp A4 PDFs, or copy a self-hosted Google Apps Script (.gs) for Sheets-to-Docs Gmail Drafts.' },
    ],
    specs: [
      ['Execution Runtime', '100% Client-Side Browser RAM & IndexedDB (0.00 KB Server Upload)'],
      ['Supported Inputs', 'Microsoft Excel (.xlsx), UTF-8 CSV (.csv), Custom Word Templates (.docx)'],
      ['Batch Outputs', 'Merged Word (.docx) inside .zip archive, Clean A4 Print/PDF, Direct Gmail Compose Link'],
      ['Built-In Industry Presets', 'B2B Sales Quotations & Service Contracts, Inbound Tour / DMC Hotel & Transport Vouchers'],
      ['Google Workspace Tier 2', 'Auto-generated V8 Apps Script (.gs) linking Google Sheets, Google Docs, Drive folders & Gmail Drafts'],
      ['License & Account', '100% Free Forever • Zero Login Required • Offline-Capable'],
    ],
    agentBlock:
      'Browser AI Agents supporting Chrome WebMCP (navigator.modelContext) and MCP tool catalogs (/.well-known/ai-catalog.json) can launch this tool directly with preset="b2b-quotes" or preset="tour-dmc", or pipe structured JSON rows in RAM via MinhTiLab PipelineBus.',
    faqs: [
      {
        q: 'Does this Excel to Word mail merge tool upload my customer list or contracts to a server?',
        a: 'No. Every spreadsheet cell and .docx template is parsed strictly inside your browser RAM and local IndexedDB. You can open DevTools (F12 -> Network) or disconnect Wi-Fi while merging to verify 0 bytes leave your computer.',
      },
      {
        q: 'Can I use my own company Word (.docx) letterhead with tables and logos?',
        a: 'Yes. Upload any .docx file containing curly-brace placeholders such as {Doc_ID}, {Client_Or_Group}, or any column header from your Excel sheet, and the engine preserves your native Word styles, tables, and margins.',
      },
      {
        q: 'How do travel agencies and DMCs automate multi-service tour vouchers?',
        a: 'Switch to the Tour & DMC Vouchers preset to generate hotel, cruise, and limousine vouchers in bulk, and pair it with tour.minhtilab.com when you need AI extraction from complex 15-page hotel PDF tariffs.',
      },
      {
        q: 'Can my team run this automatically inside Google Sheets and Google Docs?',
        a: 'Yes. Open the Apps Script (.gs) tab inside Studio to copy a ready-to-run V8 script that merges Google Sheets rows into Google Docs PDFs, files them in Drive, and creates Gmail Drafts inside your own Google account.',
      },
    ],
  },
  vi: {
    metaTitle: 'Trộn Báo Giá, Hợp Đồng & Voucher Tour Từ Excel Ra Word/PDF Miễn Phí | MinhTiLab',
    metaDescription:
      'Công cụ trộn hàng loạt Excel/CSV sang Word (.docx) nén ZIP và PDF A4 chạy 100% trên RAM trình duyệt. Không tải file lên server, miễn phí, kèm mã Google Apps Script.',
    h1: 'Công Cụ Trộn Báo Giá, Hợp Đồng & Voucher Tour Hàng Loạt Từ Excel Sang Word/PDF',
    answerFirst:
      'MinhTiLab Batch Document Studio là bàn làm việc trộn văn bản hàng loạt (Mail Merge) miễn phí 100%, chuyển đổi bảng Excel (.xlsx) hoặc CSV thành tệp nén hàng chục file Word (.docx) và bản in PDF khổ A4 trực tiếp trên RAM trình duyệt. Cam kết 0 byte tải lên máy chủ, bảo mật tuyệt đối bảng giá B2B, hợp đồng, quyết định nhân sự và Voucher điều hành Tour, đi kèm bộ sinh mã Google Apps Script tự động.',
    flow: [
      { step: '1. Nạp Bảng Excel & File Mẫu .DOCX', detail: 'Thả file .xlsx/.csv (hoặc nhận dữ liệu truyền 1 chạm trong RAM từ công cụ Kho BOM / Quét Gmail) cùng file Word mẫu có thẻ {Ten_Cot}.' },
      { step: '2. Sửa Trực Tiếp Trên Tờ Giấy A4 Sống', detail: 'Bấm sửa từng chữ ngay trên tờ A4 xem trước; toàn bộ quá trình trộn file diễn ra cục bộ trên máy bạn, rút dây mạng vẫn chạy mượt.' },
      { step: '3. Xuất Gói .ZIP, PDF & Nháp Gmail', detail: 'Tải trọn bộ file .docx đã trộn trong 1 gói .zip, xuất PDF A4 sạch gọn hoặc lấy mã Google Apps Script (.gs) nối thẳng Google Sheets sang Gmail Draft.' },
    ],
    specs: [
      ['Môi trường xử lý', '100% RAM trình duyệt & IndexedDB trên máy người dùng (0.00 KB gửi lên mạng)'],
      ['Định dạng đầu vào', 'Microsoft Excel (.xlsx), CSV chuẩn tiếng Việt UTF-8, File mẫu Word (.docx)'],
      ['Định dạng đầu ra', 'Gói .ZIP chứa hàng loạt file .docx, Bản in PDF A4 chuẩn lề, Link mở Nháp Gmail'],
      ['Mẫu nghiệp vụ nạp sẵn', 'Báo giá & Hợp đồng dịch vụ B2B, Voucher Khách sạn / Du thuyền / Xe điều hành Tour DMC'],
      ['Cầu nối Google Workspace', 'Tự sinh mã Apps Script V8 (.gs) chạy riêng trên tài khoản Google của công ty bạn'],
      ['Chi phí & Tài khoản', 'Miễn phí 100% trọn đời • Không cần đăng ký • Lưu phiên làm việc theo Thư mục'],
    ],
    agentBlock:
      'Hỗ trợ đầy đủ chuẩn Chrome WebMCP (navigator.modelContext) và danh bạ AI (/.well-known/ai-catalog.json), cho phép các trợ lý AI mở thẳng đúng mẫu nghiệp vụ hoặc nối ống dữ liệu trực tiếp trong RAM.',
    faqs: [
      {
        q: 'Danh sách khách hàng và giá hợp đồng của công ty tôi có bị gửi lên server không?',
        a: 'Tuyệt đối không. Toàn bộ bảng tính Excel và file mẫu Word được xử lý ngay trong bộ nhớ RAM trên trình duyệt của bạn. Bạn có thể mở F12 (tab Network) hoặc ngắt mạng Wi-Fi để kiểm chứng không có 1 byte dữ liệu nào rời khỏi máy.',
      },
      {
        q: 'Tôi có thể dùng file Word (.docx) có sẵn Quốc hiệu, logo và bảng biểu của công ty không?',
        a: 'Hoàn toàn được. Bạn chỉ cần đặt các từ khóa dạng {Doc_ID}, {Client_Or_Group} hoặc tên cột bất kỳ trong file Excel vào file .docx mẫu, công cụ sẽ điền dữ liệu và giữ nguyên phông chữ, căn lề, khung bảng.',
      },
      {
        q: 'Công cụ này hỗ trợ gì cho điều hành Tour Inbound và đại lý du lịch?',
        a: 'Chế độ Voucher Điều Hành Tour nạp sẵn khung xác nhận phòng khách sạn, du thuyền, xe đón tiễn sân bay và ghi chú ăn chay/chuyến bay, đồng thời kết nối mượt với tour.minhtilab.com khi cần AI bóc bảng giá khách sạn PDF dài.',
      },
      {
        q: 'Làm sao để nhiều nhân viên trong công ty cùng trộn văn bản tự động trên Google Sheets?',
        a: 'Bạn chuyển sang tab Mã Apps Script (.gs) trên thanh công cụ để chép đoạn mã V8 cài trực tiếp vào Google Sheets nội bộ: tự động xuất PDF từ mẫu Google Docs, cất vào Drive và tạo thư nháp Gmail chờ duyệt.',
      },
    ],
  },
};
