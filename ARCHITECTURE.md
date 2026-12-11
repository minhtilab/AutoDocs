# ARCHITECTURE & CONSTITUTIONAL ENGINEERING LAWS (`docs.minhtilab.com`)

> **MANDATORY READ FOR EVERY DEVELOPER & AI AGENT BEFORE EDITING ANY FILE**

## 1. Constitutional Engineering Laws (Top Priority)

### Law #1 — "Everything is a Plugin" & Hard `<= 220` Lines/File Budget
1. **Zero-Touch Micro-Kernel (`src/core/`)**:
   - The core shell (`registry.js`, `router.js`, `i18n.js`, `network-guard.js`, `ui.js`, `shell.js`) MUST NEVER import or hardcode any specific tool from `src/plugins/`.
   - All tools are auto-discovered at build/runtime via `import.meta.glob('../plugins/*/manifest.js', { eager: true })` and lazy-loaded on demand via `manifest.loadView()`.
   - Adding Tool #5, #10, or #50 requires **only** adding a new folder `src/plugins/<order>-<slug>/` with a `manifest.js` — **0 lines changed in `src/core/`**.
2. **Strict Line Ceiling (`<= 220` lines per `.js` or `.css` file)**:
   - Monolithic files degrade maintainability and overflow AI/human context windows.
   - Every `.js` and `.css` file under `src/` is mechanically enforced to stay **`<= 220` lines** by `scripts/check-architecture.mjs` (automatically executed on `npm run prebuild`).
   - Split each plugin cleanly by responsibility:
     - `manifest.js` (~35–45 lines): declarative metadata, deep-link ID, category, bilingual labels, lazy `loadView()`.
     - `presets.js` (~90–150 lines): 1-click realistic industry datasets for instant Upwork & SME demos.
     - `engine.js` / `simulator.js` / `db.js` (~100–175 lines): pure client-side RAM / IndexedDB business logic (zero DOM dependency, directly unit-testable).
     - `blueprint.js` (~110–175 lines): production-grade Google Apps Script V8 (`.gs`) code generator.
     - `view.js` (~130–200 lines): clean UI composition consuming `src/core/ui.js`.

### Law #2 — Ban on Blind Local Bug Patching (Research Latest Docs + Cross-File Scan First)
Whenever an error, edge case, or third-party API change arises:
1. **Research Live Official Documentation First**: Never guess from outdated memory. Google Workspace, Apps Script V8, Drive API v3 (`copyRequiresWriterPermission`, `downloadRestrictions`), Gmail quotas, and browser Web APIs evolve continuously. Verify current specs first.
2. **Scan All Related Files & Callers**: Inspect shared interfaces (`src/core/*`, sibling modules inside the plugin, and unit tests in `scripts/run-tests.mjs`) to trace full blast radius before editing.
3. **Fix Root Cause & Add Regression Verification**: Apply a coherent fix across the contract and run `npm run check:arch && npm test && npm run build`.

## 2. How to Plug In a New Tool in 60 Seconds
1. Create `src/plugins/05-your-new-tool/manifest.js` exporting `default`:
   ```js
   export default {
     id: 'your-new-tool',
     order: 50,
     category: 'workspace', // 'documents' | 'inventory' | 'security' | 'workspace'
     badge: { en: 'Sheets <-> Docs', vi: 'Sheets <-> Docs' },
     title: { en: 'Tool Name', vi: 'Tên Công Cụ' },
     subtitle: { en: '1-line value prop', vi: 'Mô tả 1 dòng' },
     presets: ['default-demo'],
     loadView: () => import('./view.js'),
   };
   ```
2. Implement `view.js` exporting `export async function mount(container, ctx)`.
3. Run `npm run check:arch && npm test && npm run build`. The hub sidebar, deep-link router (`#your-new-tool?preset=default-demo`), and bilingual switcher pick it up automatically.
