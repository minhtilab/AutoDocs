# ALWAYS-ON ENGINEERING & 8-GATE GEO/AI-SEO CONSTITUTION (MinhTiLab 2026)

Every AI agent (Antigravity, Gemini, Claude Code, Cursor) or contributor modifying this repository MUST obey these 3 Constitutional Laws on **every** commit:

## Law #1 — Everything is a Plugin & Strict File-Line Ceiling
- Never hardcode new tools/features into Core shell or router files; drop new features as self-contained plugin folders discovered via `PluginRegistry`.
- Keep every source file strictly within the repository's mechanical line cap (`<= 220` lines/file enforced by `check-architecture.mjs`; `< 100` lines/file in `cloud/src/` on `robot-platform`).

## Law #2 — Ban on Blind Local Patching
- Always check the latest 2026 official documentation/specs and scan all cross-file callers/contracts before modifying shared code. Never commit `.env`, `.dev.vars`, `*.pem`, or API keys.

## Law #3 — Always-On 8-Gate GEO, AI-SEO & WebMCP Synchronization
Whenever you add, rename, or update any feature, tool, or landing section, you **MUST** keep AI/LLM & Search discoverability 100% synchronized before deploying:
1. **Update Plugin `seo.js` / `geo-data.mjs` (Zapier 6-Block Bilingual Contract)**: Provide both `/en/<slug>/` and `/vi/<slug>/`, a direct 50–80 word Answer-First lead summary, Input->Output flow, real HTML `<table>` specs, 3–5 natural Q&As, and `mcpTool` metadata for Chrome `WebMCP` (`navigator.modelContext`).
2. **Run Build-Time SSG & Agent Discovery (`npm run build`)**: Ensure `generate-geo.mjs` outputs static non-JS-readable HTML, `hreflang` pairs, `canonical`, `@graph` `JSON-LD` anchored to `https://minhtilab.com/#organization`, `robots.txt` (allowing `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`, `Googlebot`, `Bingbot`), `sitemap.xml`, `/llms.txt`, `/llms-full.txt`, and SEP-2127 `/.well-known/ai-catalog.json` with zero SPA Soft-404s.
3. **Verify 8/8 Gates (`check-geo.mjs`) & Ping `IndexNow`**: Every build and live deployment must pass `node scripts/check-geo.mjs --dir=dist` and `node scripts/check-geo.mjs --url=https://<domain>` (`8/8 PASS`), keeping private/admin paths (`/engineer/*` or client-only sandboxes) protected with `X-Robots-Tag: noindex, nofollow`.
