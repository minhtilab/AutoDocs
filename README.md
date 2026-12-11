# MinhTiLab AutoDocs (v6.0) — Free Local-First Paperwork & Google Workspace Studio

**Live Application:** [https://docs.minhtilab.com](https://docs.minhtilab.com)  
**Parent Ecosystem:** [MinhTiLab AI & Zero-Upload Office Automation Hub (minhtilab.com)](https://minhtilab.com) • [AI Robotics Platform (robot.minhtilab.com)](https://robot.minhtilab.com) • [Inbound Tour Tariff AI (tour.minhtilab.com)](https://tour.minhtilab.com)  
**AI & Agent Discovery:** [`/llms.txt`](https://docs.minhtilab.com/llms.txt) • [`/llms-full.txt`](https://docs.minhtilab.com/llms-full.txt) • [`/.well-known/ai-catalog.json`](https://docs.minhtilab.com/.well-known/ai-catalog.json)

---

## Overview

**MinhTiLab AutoDocs** is a **100% free, local-first paperwork and Google Workspace automation studio** running strictly inside your browser's RAM and local IndexedDB (**`0.00 KB` uploaded to any server**), paired with 1-click self-hosted **Google Apps Script V8 (`.gs`)** bridges that execute directly inside your own Google account.

### 4 Installed Production Plugins (Connected via 1-Click In-RAM `PipelineBus`)

1. **[Batch Quote, Contract & Tour Voucher Studio](https://docs.minhtilab.com/en/batch-docx-pdf-mail-merge/)** ([Bản Tiếng Việt](https://docs.minhtilab.com/vi/tron-bao-gia-hop-dong-voucher-tu-excel/))  
   Merge Excel (`.xlsx`) and UTF-8 CSV spreadsheets into bulk Word (`.docx`) `.zip` archives and clean A4 printable PDFs with inline live-paper editing + Sheets-to-Docs Gmail Draft `.gs` generator.
2. **[Multi-Warehouse Kit/BOM & Supplier PO Cockpit](https://docs.minhtilab.com/en/multi-warehouse-bom-inventory/)** ([Bản Tiếng Việt](https://docs.minhtilab.com/vi/quan-ly-kho-lap-rap-bom-da-kho/))  
   Calculate buildable assembly kits across regional warehouses (`UK-MAN`, `US-CA`, `US-NJ`), deduct BOM component SKUs atomically, pipe low-stock Purchase Orders in 1 click to Batch Docs in RAM, export single-file `.xlsx` snapshots, and deploy `LockService` Google Sheets scripts.
3. **[Timed Google Drive Gatekeeper & Folder Onboarding](https://docs.minhtilab.com/en/timed-google-drive-access/)** ([Bản Tiếng Việt](https://docs.minhtilab.com/vi/cap-quyen-google-drive-hen-gio-tu-thu-hoi/))  
   Grant on-demand 30–240 minute Google Drive viewer sessions enforcing Drive REST API v3 `copyRequiresWriterPermission: true` (anti-download/copy/print) with 1-minute auto-revocation and standardized numbered client/candidate folder trees.
4. **[Gmail-to-Sheets, Drive & Calendar Auto-Logger](https://docs.minhtilab.com/en/gmail-to-google-sheets-automation/)** ([Bản Tiếng Việt](https://docs.minhtilab.com/vi/tu-dong-luu-hoa-don-gmail-vao-sheets-drive/))  
   Quota-safe 5-minute Gmail poller (`MAX_THREADS_PER_RUN: 20`) with strict RFC `Message-ID` deduplication, `/YYYY/YYYY-MM/` Google Drive attachment filing, Calendar due-date pinning, and 1-click in-RAM piping to Batch Docs.

---

## Reference Architecture (MinhTiLab v6.0 Golden Template)

- **Everything is a Plugin (`<= 220` lines/file ceiling)**: Enforced automatically on every build by `scripts/check-architecture.mjs` (`0` direct core/landing-to-plugin imports; dynamic discovery via `import.meta.glob`).
- **8-Gate GEO, AI-SEO & Agentic Web Pipeline (`scripts/generate-geo.mjs` + `scripts/check-geo.mjs`)**:
  - Build-time Static HTML Pre-rendering (SSG) across `/`, `/en/`, `/vi/`, and dedicated 6-block `/en/<slug>/` & `/vi/<slug>/` tool pages with `hreflang` pairing.
  - Cross-domain `@graph` `JSON-LD` (`Organization` anchored to `https://minhtilab.com/#organization` + `SoftwareApplication` + `FAQPage`).
  - Chrome 149/150 **WebMCP** (`navigator.modelContext`) progressive tool registration + **SEP-2127** `/.well-known/ai-catalog.json` + `/llms.txt` & `/llms-full.txt`.
  - `BASE_PATH` portability (`BASE_PATH=/docs npm run build` relocates cleanly from a standalone subdomain to a root-domain subfolder without touching plugin code).

## Commands

```bash
npm run check:arch                     # Verify <= 220 lines/file & plugin contracts
npm test                               # Run E2E unit & pipeline tests
npm run build                          # Vite build + SSG GEO generation + 8-Gate audit
node scripts/check-geo.mjs --url=URL   # Live remote 8-Gate GEO audit on any MinhTiLab domain
```
