# Design System: MinhTiLab AutoDocs (v6.1)

## 1. Mode & Aesthetic Direction
- **Surface Modes**:
  - **Operate** (`#batch-docs`, `#bom-cockpit`, `#drive-gatekeeper`, `#gmail-logger`): Editorial B2B Paperwork & Google Workspace Bridge Studio. High-clarity daylight canvas, crisp `>= 3.5:1` tactile control boundaries, physical A4 sheet preview, and zero nested box clutter.
  - **Persuade** (`/`, `/en/`, `/vi/`, `/<lang>/<slug>/`, `/<lang>/enterprise/`): Answer-first engineering showcase with interactive live scenario preview and bilingual 6-block GEO technical specifications.
- **Anti-References**: No purple/violet AI gradients (`#7c3aed`), no zero-offset neon dark glows, no fake macOS red/yellow/green window dots, no hover-only invisible `1.0–1.5:1` borders, and no unadapted blinding white blocks inside Dark Mode.

## 2. Color Palette & Semantic Tokens
- **Light Mode (`:root`)**:
  - Surfaces: `--bg-surface: #ffffff`, `--explorer-bg: #f8fafc`, `--bg-canvas: #f1f5f9`, `--bg-subtle: #f1f5f9`, `--bg-hover: #e2e8f0`, `--bg-active: #e8f0fe`
  - Ink (WCAG 1.4.3 AA): `--text-primary: #0f172a` (`17.8:1`), `--text-secondary: #334155` (`10.3:1`), `--text-muted: #475569` (`7.58:1` on `#ffffff`, `6.75:1` on `#f1f5f9`)
  - Borders (WCAG 1.4.11 `>= 3.0:1`): `--border-control: #73829c` (`3.95:1` on `#ffffff`, `3.52:1` on `#f1f5f9`), `--border-strong: #73829c`, `--border-divider: #b6c2d4` (`1.82:1` structural grid), `--border-hairline: #b6c2d4`
  - Brand & Semantic: `--accent: #1d4ed8`, `--accent-hover: #1e40af`, `--ok-fg: #166534`, `--warn-fg: #92400e`, `--err-fg: #991b1b`
- **Dark Mode (`[data-theme='dark']`)**:
  - Surfaces: `--bg-surface: #151922`, `--explorer-bg: #10131a`, `--bg-canvas: #0b0e14`, `--bg-subtle: #1c222e`, `--bg-hover: #252d3d`, `--bg-active: rgba(59, 130, 246, 0.24)`
  - Ink: `--text-primary: #f8fafc`, `--text-secondary: #cbd5e1`, `--text-muted: #94a3b8` (`5.95:1`)
  - Borders: `--border-control: #75829b` (`3.98:1` on `#151922`, `3.42:1` on `#1c222e`), `--border-strong: #75829b`, `--border-divider: #3b4456` (`1.82:1`), `--border-hairline: #3b4456`
  - Dark Paper Sheet: `--paper-bg: #1a202c`, `--paper-field-bg: #131822`, `--paper-border: #64748b` (switches back to `#ffffff` / `#09090b` automatically under `@media print`)

## 3. Typography & Numeric Scale
- **Font Family**: Unified `'Plus Jakarta Sans'` across both Landing and Studio (`--font-mono: 'JetBrains Mono'` for IDs, SKUs, and Apps Script V8 code).
- **Type Scale**: Hero Display (`clamp(30px, 4.1vw, 50px)` 800), Section `h2` (`24–28px` 800), Card/Module `h2`/`h3` (`15–18px` 700), Body/Control (`13px` 500–600), Caption/Label (`11.5px` 600).
- **Numeric & Heading Discipline**: `font-variant-numeric: tabular-nums` on all prices, stock counts, timers, and timestamps; `text-wrap: balance` on `h1, h2, h3`.

## 4. Spatial Rhythm & Grouping
- **Single Container Rule**: Top-level `.card` or `.paper-sheet` holds content separated by hairlines or subtle `--paper-field-bg` cells — zero 4-layer nested bordered boxes.
- **Chunking (`<= 4` Rule)**: Cap peer navigation items, mobile bottom rail tabs, and toolbar button clusters to `<= 4` controls per visual group.

## 5. Responsive & Touch Ergonomics
- **Desktop (`>= 1024px`)**: `64px` left tool rail + collapsible `244px` session explorer + fluid `1440px` max-width workspace stage.
- **Mobile (`< 768px`)**: Auto-height 2-row `.tm-topbar` (zero vertical text crushing), 4-tool fixed bottom bar (`min-height: 46px` per tab + `env(safe-area-inset-bottom)`), off-canvas folder drawer (`Escape` dismissible), and 2x2 grid scenario tabs on Landing.
- **Coarse Pointer (`@media (pointer: coarse)`)**: Mandatory `44x44px` minimum touch target on buttons, inputs, selects, segmented tabs, and always-visible delete actions (`touch-action: manipulation`).

## 6. Component & State Contract
- **Strong Resting Signifiers**: Every `.btn`, `.btn.ghost`, `.seg-btn`, `.lp-tab-btn`, `.tm-rail-btn`, `.input`, and `.select` renders a visible `>= 3.0:1` resting boundary; `:hover` shifts tint and border hue.
- **Keyboard & Screen Reader**: Global `2px solid var(--accent)` `:focus-visible` ring, explicit `aria-label` on every icon-only button, associated `<label>` on every form control, and `role="status"` live toasts with Undo on destructive deletes.
- **IME & Focus Preservation**: Live A4 `.paper-field` edits update state, summary rows, and Gmail Draft URLs in-place without rebuilding DOM nodes or breaking `Tab` focus.

## 7. Motion & Performance
- **Transitions**: Explicit `background-color`, `border-color`, `color`, `transform`, `box-shadow` (`140ms ease`) — zero `transition: all`, full `@media (prefers-reduced-motion: reduce)`.
- **Bundle Splitting**: Heavy file engines (`exceljs`, `docx`, `docxtemplater`, `jszip`, `pizzip`) load strictly via on-demand dynamic `import()` so initial Studio interactive JS stays `< 60 kB`.
