# QUY CHUẨN KỸ THUẬT GEO, AI-SEO & KHUNG MẪU HỆ SINH THÁI MINHTILAB (v2.0 — 12/2026)

> **Phạm vi áp dụng**: Toàn bộ hệ sinh thái MinhTiLab gồm Đại bản doanh `minhtilab.com` (`/vi/`, `/en/`, `/studio`) và các Phân khu Kỹ thuật Chuyên sâu (`docs.minhtilab.com`, `robot.minhtilab.com`, `av.minhtilab.com` / `declan.minhtilab.com`, `tour.minhtilab.com`).
> **Hình mẫu đối chuẩn (Industry Benchmarks 2026)**: **Linear / Stripe / Clerk** (Full-Wide 1440px UI & Objection-First Hero), **Zapier `/apps/`** (6-Block Programmatic Tool Page Anatomy & `Disallow: /*?`), **Smallpdf / Foxit** (Free Client-Side Funnel -> AI/Enterprise Upsell), **Deepgram Playground / ElevenLabs** ($0 Static Interactive AV Showcase + Access-Code Sandbox), và **Google Chrome 149/150 WebMCP + SEP-2127 `/.well-known/ai-catalog.json`**.

---

## 1. Quy Hoạch Kiến Trúc Toàn Hệ Sinh Thái MinhTiLab (Master Domain Map)

| Phân khu / Domain | Vai trò Chiến lược | Kiến trúc Giao diện Chuẩn | Cơ chế SEO / GEO & Kiếm tiền |
| :--- | :--- | :--- | :--- |
| **`minhtilab.com`** (`/vi/...` & `/en/...`) | Đại bản doanh Hệ sinh thái + **60–65 Micro-tools Zero-Upload** cho Văn phòng & Giáo viên | Mở vào là dùng ngay trong RAM (`@cantoo/pdf-lib` AES-256, `fflate`) + **1-Click In-RAM Pipeline** | Gom toàn bộ Domain Authority tốn **$0 server**; mồi câu PII Scrubber & Phiếu dặn dò 0.5s lan truyền Zalo |
| **`minhtilab.com/studio`** | Phòng Lab Biểu mẫu AI (Backend Python `markitdown` + `docxtpl` + `openpyxl`) | Nút *"✨ Xử lý bằng AI"* đặt ngay dưới nút Tải file ở Tầng 1 đúng lúc trình duyệt hết phép | Dùng thử 3 file -> Thu **49k–99k/tháng (VietQR)** ở `/vi/`, **$9–$15/tháng** + săn gói **B2B $1k–$5k** ở `/en/` |
| **`docs.minhtilab.com`** *(Khung mẫu v6.0 — có thể gộp `/docs`)* | Bàn làm việc Đa phiên (IndexedDB Folders) & Tự động hóa Google Workspace Apps Script V8 | **2 lớp**: Trang chủ tĩnh SSG Full-Wide 1440px -> **Dual-Rail Studio Dashboard** | Bộ khung mẫu chuẩn đầu tiên của Lab; đánh từ khóa B2B trộn lô Word/PDF, kho BOM, cổng Drive NDA, Gmail Logger |
| **`robot.minhtilab.com`** | Nền tảng Chế tạo & Điều khiển Robot AI *(tách độc lập khỏi `minhtilab.com`)* | **2 lớp**: Trang chủ tĩnh SSG mảng Robot -> **Dashboard Điều khiển Phần cứng/AI** | Xóa trùng lặp bundle với trang mẹ; độc chiếm cụm từ khóa AI Robotics |
| **`declan.minhtilab.com`** -> **`av.minhtilab.com`** | Cổng VIP White-Label riêng cho khách Úc (`declan` gắn `noindex`) + Cổng bán Workflow Nghe-Nhìn Upwork (`av.minhtilab.com`) | **Kiểu Deepgram Playground**: Ngoài là **4 Ca Mẫu Tương Tác Tĩnh ($0 API)** (`R4` Bodycam, `R7` 5-Stem, `R8` ACX, `R6` LUFS) -> Trong là **Unlock Trial Sandbox bằng Access Code** | Bảo mật tuyệt đối video khách hàng hiện tại, đồng thời chốt deal Upwork AV Automation giá cao 24/7 mà không sợ khách lạ đốt API |
| **`tour.minhtilab.com`** | Hệ thống Bóc tách Bảng giá Inbound & Báo giá đa ngôn ngữ cho Sales Tour / DMC | **2 lớp**: Trang chủ tĩnh SSG mảng Lữ hành -> **Tour Tariff Studio** | Phục vụ ngách B2B Du lịch & làm sản phẩm Demo chốt hợp đồng Upwork |

---

## 2. Tám Cổng Kiểm Định Bắt Buộc (The 8 MinhTiLab GEO & UX Gates v2.0)

### Cổng 1: Build-Time Static HTML (SSG) + Giải Phẫu 6 Khối Kiểu Zapier
- Mọi trang chủ `/` và trang công cụ con phải xuất ra file HTML tĩnh thật (`dist/en/<slug>/index.html` & `dist/vi/<slug>/index.html`) trước khi JS chạy để `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot` đọc được 100%.
- Mỗi trang công cụ tuân thủ **Giải phẫu 6 khối chuẩn Zapier 2026** (chống lỗi *Thin Content / Scaled Content Abuse*):
  1. `<h1>` gọi đích danh công cụ + bài toán giải quyết + cam kết `Zero-Upload / Local-First`.
  2. **Đoạn mở đầu Answer-First (50–80 từ)**: Kết luận trực diện ở đầu trang để LLM trích dẫn nguyên văn.
  3. **Preset mẫu bấm thử 1 chạm** + Chuỗi nối ống **1-Click In-RAM Pipeline**.
  4. Lưu đồ `Input -> Engine xử lý -> Output` rõ ràng.
  5. Bảng thông số kỹ thuật `<table>` lấy trực tiếp từ dữ liệu thực của plugin/engine.
  6. Khối hướng dẫn tích hợp **AI Agent / MCP / Google Apps Script** + 3–5 câu **Q&A thực chiến**.

### Cổng 2: Tách Nhánh Song Ngữ `/vi/` — `/en/` (`hreflang`) & Sẵn Sàng Di Cư Subfolder (`BASE_PATH`)
- Xuất song song cặp URL tĩnh `/en/<slug>/` (săn khách Quốc tế & B2B Upwork `$1k–$5k`) và `/vi/<slug>/` (săn Văn phòng/Giáo viên/Doanh nghiệp VN) nối bằng `<link rel="alternate" hreflang="en" | "vi" | "x-default">`.
- Mọi đường dẫn trong Router và SSG đọc từ `SITE_ORIGIN` + `BASE_PATH` để bất kỳ lúc nào muốn dời một mảng từ subdomain về `minhtilab.com/docs` hay `minhtilab.com/app` chỉ cần đổi 1 biến môi trường lúc build.

### Cổng 3: Diệt Lỗi "SPA Soft-404" & Phân Tầng `robots.txt` Chuẩn Zapier + AI Search
- `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, `/.well-known/ai-catalog.json` và `/<indexnow-key>.txt` phải là file vật lý trả đúng MIME type, tuyệt đối không rơi vào catch-all `<!doctype html>`.
- Mở `Allow: /` tường minh cho `Googlebot`, `Bingbot`, `Applebot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`; thêm `Disallow: /*?` cho các URL tham số tạm để tránh trùng lặp chỉ mục (học từ `zapier.com/robots.txt`).
- Các cổng White-Label riêng của từng khách hàng (như `declan.minhtilab.com`) bắt buộc bật `X-Robots-Tag: noindex, nofollow`.

### Cổng 4: `Canonical` & Đồ Thị Thực Thể `@graph` `JSON-LD` Liên Kết Chéo
- Mọi trang công khai có `<link rel="canonical">`, OpenGraph, Twitter Card và `<script type="application/ld+json">` nối về thực thể mẹ thống nhất `"@id": "https://minhtilab.com/#organization"` (`sameAs`: GitHub `minhtilab` + các phân khu chính thức) kèm `SoftwareApplication` trung thực 100% (không chèn sao đánh giá ảo).

### Cổng 5: Phủ Kép Chỉ Mục (`sitemap.xml` + `IndexNow` cho Bing/ChatGPT + Google Search Console)
- `sitemap.xml` chuẩn ISO `<lastmod>` không chứa `#hash`, khai báo đồng thời trên Google Search Console & Bing Webmaster Tools, kèm cơ chế bắn `IndexNow` tự động sau khi deploy.

### Cổng 6: Chuẩn Agentic Web 2026 (`WebMCP` Chrome 149/150 + `/.well-known/ai-catalog.json` + `/llms.txt`)
- Tích hợp progressive enhancement **WebMCP** (`navigator.modelContext` / Declarative tool attributes theo chuẩn Chrome for Developers 2026) để Browser AI Agents gọi thẳng công cụ trên trang không cần mò DOM.
- Tự động xuất chuẩn danh bạ cấp tên miền **`/.well-known/ai-catalog.json`** (theo SEP-2127), `/llms.txt` và `/llms-full.txt` từ manifest của từng plugin.

### Cổng 7: Giao Diện Full-Wide 1440px Chuẩn Linear / Airtable (4 Nhiệm Vụ Above-the-Fold)
- Khung trang chủ rộng thoáng `max-width: 1400px–1440px` (`width: min(1420px, 94vw)`), Bento Grid tự re-flow 4 cột -> 2 cột -> 1 cột trên iPad/điện thoại.
- Màn hình đầu tiên hội tụ đủ 4 yếu tố: Tiêu đề 1 câu trọn nghĩa (Stripe) + Huy hiệu hóa giải nỗi sợ bảo mật `0 Bytes Uploaded` ngay trên đầu (Clerk) + Khung sản phẩm tương tác sống (Linear) + 1 nút CTA rõ ràng.

### Cổng 8: Công Cụ Quét Tự Động Dùng Chung (`scripts/check-geo.mjs`)
- Kiểm định tự động cả bản build cục bộ (`--dir=dist`) lẫn quét live từ xa bất kỳ tên miền nào (`--url=https://...`) qua toàn bộ các cổng trên trước và sau khi lên sóng.
