# MinhTiLab AutoDocs (`docs.minhtilab.com`)

**100% Local-First Paperwork & Google Workspace Plugin Hub** — Built on a strict modular micro-kernel (`Everything is a Plugin`, `<= 220` lines per source file enforced by `scripts/check-architecture.mjs`).

- **Live Hub**: [https://docs.minhtilab.com](https://docs.minhtilab.com)
- **Privacy Guarantee**: `0 Bytes` of user spreadsheets, Word templates, or inventory records leave browser RAM / IndexedDB.
- **Architectural Constitution**: Read [`ARCHITECTURE.md`](./ARCHITECTURE.md) before adding or modifying any file.

## Installed Plugins (v1.0)
1. **`#batch-docs` — Batch Quote, Contract & Tour DMC Voucher Engine** (`?preset=b2b-quotes` | `?preset=tour-dmc`)
2. **`#bom-cockpit` — Multi-Warehouse Kit/BOM & Supplier PO Cockpit** (`?preset=uk-ca-nj`)
3. **`#drive-gatekeeper` — Timed Google Drive Gatekeeper & Folder Onboarding Builder** (`?preset=tvt-exam` | `?preset=nda-onboarding`)
4. **`#gmail-logger` — Gmail-to-Sheets, Drive & Calendar Auto-Logger** (`?preset=ap-invoices` | `?preset=tour-bookings`)

## Local Verification Commands
```bash
npm run check:arch   # Enforces <= 220 lines/file & zero core->plugin coupling
npm test             # Executes end-to-end engine & Apps Script blueprint unit tests
npm run build        # Builds production static bundle into dist/
```
