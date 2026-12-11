export default {
  pluginId: 'bom-cockpit',
  slugs: {
    en: 'multi-warehouse-bom-inventory',
    vi: 'quan-ly-kho-lap-rap-bom-da-kho',
  },
  mcpTool: {
    name: 'multi_warehouse_bom_cockpit',
    description:
      'Calculate buildable assembly kits across multiple warehouses (UK, US-CA, US-NJ), deduct BOM component SKUs atomically, flag low-stock POs, and sync single-file .xlsx snapshots locally.',
    inputFormats: ['.xlsx'],
    outputFormats: ['.xlsx', 'In-RAM PO Rows', 'Google Apps Script .gs'],
    zeroUpload: true,
  },
  en: {
    metaTitle: 'Free Multi-Warehouse BOM Inventory & Kit Assembly Calculator | MinhTiLab AutoDocs',
    metaDescription:
      'Track multi-location component stock, calculate buildable BOM kits, deduct SKUs atomically, trigger reorder POs, and export single-file .xlsx backups 100% locally.',
    h1: 'Multi-Warehouse Bill of Materials (BOM) & Kit Inventory Cockpit',
    answerFirst:
      'MinhTiLab Multi-Warehouse BOM Cockpit is a free, zero-upload inventory assembly calculator built for hardware, e-commerce kitting, and wholesale distribution teams running multiple hubs without monthly Airtable or ERP per-seat fees. It computes real-time buildable kits per warehouse, deducts component SKUs atomically into an immutable IndexedDB movement ledger, pipes low-stock Purchase Orders directly into Batch Docs in RAM, and exports portable .xlsx snapshots.',
    flow: [
      { step: '1. Select Hub & Kit Recipe', detail: 'Switch across regional hubs (e.g. UK-MAN, US-CA, US-NJ) or import your single-file .xlsx stock snapshot into local IndexedDB.' },
      { step: '2. Atomic BOM Deduction & Alerts', detail: 'Fulfill kit shipments to deduct multi-SKU BOM quantities simultaneously while monitoring min-threshold reorder alerts and movement audit logs.' },
      { step: '3. 1-Click PO Pipe, .XLSX & LockService', detail: 'Pipe low-stock supplier PO rows straight into Batch Docs in RAM, download a 1-file .xlsx backup, or deploy the Google Sheets LockService script.' },
    ],
    specs: [
      ['Storage & Privacy', 'Local Browser IndexedDB + Portable Single-File Excel (.xlsx) Backup (0 B Server Upload)'],
      ['Multi-Location Support', 'Independent stock thresholds & buildable-kit math per warehouse hub (UK-MAN, US-CA, US-NJ)'],
      ['BOM Kitting Logic', 'Bottleneck component detection, atomic multi-SKU deduction, immutable movement ledger'],
      ['1-Click In-RAM Pipeline', 'Pipes low-stock SKU reorder rows directly into Batch Document Studio without file re-upload'],
      ['Concurrency Protection (Tier 2)', 'Google Apps Script V8 with LockService.getDocumentLock() preventing multi-staff race conditions'],
      ['Cost Model', '100% Free Client-Side Cockpit • Zero Per-Seat SaaS Subscription'],
    ],
    agentBlock:
      'Registered via Chrome WebMCP and /.well-known/ai-catalog.json as multi_warehouse_bom_cockpit so AI operations agents can open multi-hub kitting simulations or chain low-stock PO generation.',
    faqs: [
      {
        q: 'How does the buildable kit calculator handle bottleneck BOM components?',
        a: 'For each selected warehouse, the engine divides every required SKU on-hand balance by its per-kit BOM quantity and takes the floor minimum, showing the exact number of complete kits ready to ship right now.',
      },
      {
        q: 'Can I move my inventory ledger between computers without a cloud database?',
        a: 'Yes. Click Export .XLSX at any time to save both your live Stock_Levels and Stock_Ledger tabs into one standard Excel workbook, then restore it on another browser or open it directly in Google Sheets.',
      },
      {
        q: 'How does the Google Sheets Apps Script prevent two warehouse staff from overwriting stock?',
        a: 'The generated Tier 2 blueprint wraps every kit deduction inside LockService.getDocumentLock(), queuing concurrent edits safely and auto-drafting supplier Purchase Order emails in Gmail when stock drops below minimum.',
      },
      {
        q: 'Can I turn low-stock alerts into formal Purchase Order Word/PDF documents?',
        a: 'Yes. Use the 1-Click Pipe to Docs button on the toolbar to transfer all low-stock SKUs directly in browser RAM into the Batch Quote & PO Document Studio without exporting or uploading intermediate files.',
      },
    ],
  },
  vi: {
    metaTitle: 'Phần Mềm Quản Lý Kho Định Mức Lắp Ráp (BOM) Đa Kho Miễn Phí | MinhTiLab',
    metaDescription:
      'Tính số bộ Kit lắp ráp tối đa theo từng kho, tự động trừ lùi linh kiện BOM, cảnh báo chạm đáy tồn kho PO và sao lưu 1 file Excel .xlsx ngay trên trình duyệt.',
    h1: 'Bàn Điều Hành Tồn Kho Định Mức Lắp Ráp (BOM) Đa Kho & Cảnh Báo Đặt Hàng PO',
    answerFirst:
      'MinhTiLab Multi-Warehouse BOM Cockpit là công cụ quản lý kho lắp ráp theo định mức nguyên vật liệu (BOM/Kitting) miễn phí 100%, thiết kế cho doanh nghiệp sản xuất, thương mại điện tử bán theo combo/bộ Kit và nhà phân phối đa chi nhánh muốn thay thế phí thuê bao Airtable đắt đỏ. Hệ thống tính tức thì số bộ Kit lắp được tại từng kho, trừ lùi linh kiện nguyên tử, truyền thẳng danh sách PO thiếu hàng sang Bàn trộn văn bản trong RAM và sao lưu gọn ra 1 file .xlsx.',
    flow: [
      { step: '1. Chọn Chi Nhánh Kho & Công Thức Kit', detail: 'Chuyển đổi nhanh giữa các kho (UK-MAN, US-CA, US-NJ) hoặc nạp file sao lưu .xlsx từ máy vào bộ nhớ IndexedDB cục bộ.' },
      { step: '2. Trừ Lùi Linh Kiện & Ghi Sổ Cái', detail: 'Bấm xuất bộ Kit để tự động trừ đồng loạt các mã linh kiện thành phần, ghi nhận lịch sử xuất nhập và bật cờ đỏ các mã chạm ngưỡng tồn tối thiểu.' },
      { step: '3. Chuyển 1 Chạm Sang PO, Xuất .XLSX & Sheets', detail: 'Đẩy thẳng danh sách linh kiện cần nhập bù sang Bàn trộn PO Word/PDF trong RAM, tải file .xlsx hoặc cài mã LockService cho Google Sheets đa nhân sự.' },
    ],
    specs: [
      ['Lưu trữ & Bảo mật', 'IndexedDB trình duyệt + Sao lưu/Khôi phục trọn vẹn trong 1 file Excel (.xlsx) (0 B gửi đi)'],
      ['Quản lý đa chi nhánh', 'Theo dõi độc lập tồn kho, định mức an toàn và năng lực lắp ráp theo từng điểm kho'],
      ['Thuật toán định mức BOM', 'Tự tìm linh kiện nút cổ chai, trừ kho nguyên tử chống âm kho, sổ cái kiểm toán bất biến'],
      ['Nối ống 1-Click Pipeline', 'Truyền thẳng các mã hàng chạm đáy sang Bàn Trộn Văn Bản ngay trong RAM để xuất phiếu PO'],
      ['Chống ghi đè đa nhân sự', 'Mã Google Apps Script V8 tích hợp LockService.getDocumentLock() + tự tạo nháp Gmail PO'],
      ['Chi phí sử dụng', 'Miễn phí 100% • Không giới hạn số dòng linh kiện • Không thu phí theo đầu nhân viên'],
    ],
    agentBlock:
      'Tích hợp chuẩn Chrome WebMCP và /.well-known/ai-catalog.json giúp các AI Agent tra cứu trực tiếp mô hình tính định mức BOM đa kho và kích hoạt luồng tạo đơn đặt hàng nhà cung cấp.',
    faqs: [
      {
        q: 'Hệ thống tính số lượng bộ Kit có thể lắp ráp tại mỗi kho như thế nào?',
        a: 'Công cụ lấy tồn kho thực tế của từng linh kiện tại kho đang chọn chia cho định mức tiêu hao trên 1 bộ Kit, sau đó lấy giá trị nguyên nhỏ nhất (linh kiện nút cổ chai) để báo chính xác số bộ hoàn chỉnh xuất được ngay.',
      },
      {
        q: 'Dữ liệu tồn kho lưu trên trình duyệt thì khi đổi máy tính xử lý ra sao?',
        a: 'Bạn chỉ cần bấm Xuất .XLSX để gói toàn bộ bảng Tồn kho và Nhật ký xuất nhập ra 1 tệp Excel chuẩn, mang sang máy khác bấm Nạp .XLSX hoặc đưa thẳng lên Google Sheets là chạy tiếp tức thì.',
      },
      {
        q: 'Khi nhiều thủ kho cùng xuất hàng trên Google Sheets có sợ bị nhảy sai số tồn không?',
        a: 'Không. Bản mã Google Apps Script ở tab bên cạnh đã bọc toàn bộ giao dịch trừ kho trong khóa LockService.getDocumentLock(), xếp hàng xử lý tuần tự từng phiếu xuất và tự soạn thư nháp Gmail gọi hàng khi chạm đáy.',
      },
      {
        q: 'Tôi muốn xuất phiếu Đặt hàng nhà cung cấp (PO) ra file Word hoặc PDF cho các mã sắp hết thì làm sao?',
        a: 'Ngay trên thanh công cụ có nút Chuyển PO sang Văn bản: chỉ 1 cú bấm, danh sách mã chạm đáy sẽ bay thẳng trong RAM sang Bàn trộn Word/PDF mà không cần tải file trung gian.',
      },
    ],
  },
};
