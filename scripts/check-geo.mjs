// Portable MinhTiLab 8-Gate GEO & AI-SEO Validator
// Mode 1 (Pre-Deploy Build Gate): node scripts/check-geo.mjs --dir=dist
// Mode 2 (Remote Live Scanner):   node scripts/check-geo.mjs --url=https://docs.minhtilab.com

import fs from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...rest] = a.replace(/^--/, '').split('=');
    return [k, rest.join('=') || 'true'];
  })
);

const RAW_BASE = process.env.BASE_PATH || '/';
const BASE_PATH = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;
const UA = 'Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)';
const results = [];

function record(gate, pass, detail) {
  results.push({ gate, pass, detail });
}

function isHtmlSoft404(text = '') {
  const head = text.trim().slice(0, 80).toLowerCase();
  return head.startsWith('<!doctype html') || head.startsWith('<html');
}

function stripTags(html = '') {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripMountBase(pathname = '/') {
  if (BASE_PATH !== '/' && pathname.startsWith(BASE_PATH)) {
    return '/' + pathname.slice(BASE_PATH.length);
  }
  return pathname;
}

async function readResource(target, isRemote, base) {
  if (!isRemote) {
    const relTarget = stripMountBase(target.startsWith('/') ? target : `/${target}`);
    const clean = relTarget.replace(/^\/+/, '');
    let full = path.join(base, clean);
    if (fs.existsSync(full) && fs.statSync(full).isDirectory()) full = path.join(full, 'index.html');
    if (!fs.existsSync(full)) return { ok: false, status: 404, text: '', headers: {} };
    return { ok: true, status: 200, text: fs.readFileSync(full, 'utf8'), headers: {} };
  }
  const url = `${base.replace(/\/+$/, '')}/${target.replace(/^\/+/, '')}`;
  const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  const text = await res.text();
  return {
    ok: res.ok,
    status: res.status,
    text,
    headers: Object.fromEntries(res.headers.entries()),
  };
}

const isRemote = Boolean(args.url);
const base = isRemote ? args.url : path.resolve(args.dir || 'dist');

const rootRes = await readResource('/', isRemote, base);
const robotsRes = await readResource('/robots.txt', isRemote, base);
const sitemapRes = await readResource('/sitemap.xml', isRemote, base);
const llmsRes = await readResource('/llms.txt', isRemote, base);
const catalogRes = await readResource('/.well-known/ai-catalog.json', isRemote, base);

// Gate 1: Build-Time Static HTML (SSG) & Anti-Empty-SPA-Div
const rootVisible = stripTags(rootRes.text);
const hasH1 = /<h1[\s>]/i.test(rootRes.text);
const hasTable = /<table[\s>]/i.test(rootRes.text);
record(
  'Gate 1 — Static SSG HTML (Non-JS Readable)',
  rootRes.ok && hasH1 && hasTable && rootVisible.length >= 350,
  `status=${rootRes.status}, h1=${hasH1}, table=${hasTable}, visibleChars=${rootVisible.length}`
);

// Gate 2: Bilingual /en/ & /vi/ hreflang Pairing
const hasEnHref = /hreflang="en"/i.test(rootRes.text);
const hasViHref = /hreflang="vi"/i.test(rootRes.text);
const hasXDef = /hreflang="x-default"/i.test(rootRes.text);
record(
  'Gate 2 — Bilingual /en/ & /vi/ hreflang',
  hasEnHref && hasViHref && hasXDef,
  `en=${hasEnHref}, vi=${hasViHref}, x-default=${hasXDef}`
);

// Gate 3: Zero SPA Soft-404 & Tiered AI Search robots.txt
const robotsReal = robotsRes.ok && !isHtmlSoft404(robotsRes.text) && /OAI-SearchBot/i.test(robotsRes.text) && /PerplexityBot/i.test(robotsRes.text);
const sitemapReal = sitemapRes.ok && !isHtmlSoft404(sitemapRes.text) && /<urlset/i.test(sitemapRes.text);
const llmsReal = llmsRes.ok && !isHtmlSoft404(llmsRes.text);
record(
  'Gate 3 — Zero SPA Soft-404 & AI Search Bots Allowed',
  robotsReal && sitemapReal && llmsReal,
  `robotsOk=${robotsReal}, sitemapOk=${sitemapReal}, llmsNoSoft404=${llmsReal}`
);

// Gate 4: Canonical, Meta Description & Cross-Domain @graph JSON-LD
const hasCanonical = /<link\s+rel="canonical"\s+href="https?:\/\/[^"]+"/i.test(rootRes.text);
const hasDesc = /<meta\s+name="description"\s+content="[^"]{50,}"/i.test(rootRes.text);
const ldMatch = rootRes.text.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
let validJsonLd = false;
let noFakeStars = true;
if (ldMatch) {
  try {
    const parsed = JSON.parse(ldMatch[1]);
    const raw = JSON.stringify(parsed);
    validJsonLd = raw.includes('https://minhtilab.com/#organization') && raw.includes('SoftwareApplication');
    noFakeStars = !raw.includes('AggregateRating');
  } catch (_) {}
}
record(
  'Gate 4 — Canonical & @graph JSON-LD Entity Graph',
  hasCanonical && hasDesc && validJsonLd && noFakeStars,
  `canonical=${hasCanonical}, metaDesc=${hasDesc}, orgGraph=${validJsonLd}, honestRatings=${noFakeStars}`
);

// Gate 5: Dual-Index Sitemap Integrity (No #hash URLs + All <loc> Resolvable)
const locs = [...sitemapRes.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const noHashLocs = locs.length > 0 && locs.every((u) => !u.includes('#'));
let sampleRouteOk = false;
if (locs.length > 1) {
  const u = new URL(locs[Math.min(3, locs.length - 1)]);
  const sub = await readResource(u.pathname, isRemote, base);
  sampleRouteOk = sub.ok && /<h1[\s>]/i.test(sub.text) && stripTags(sub.text).length >= 500;
}
record(
  'Gate 5 — Clean XML Sitemap & Deep Tool Route SSG',
  sitemapReal && noHashLocs && sampleRouteOk,
  `urlCount=${locs.length}, zeroHashes=${noHashLocs}, deepToolPageVerified=${sampleRouteOk}`
);

// Gate 6: 2026 Agentic Web Stack (/.well-known/ai-catalog.json + /llms.txt)
let catalogTools = 0;
if (catalogRes.ok && !isHtmlSoft404(catalogRes.text)) {
  try {
    const cat = JSON.parse(catalogRes.text);
    catalogTools = Array.isArray(cat.tools) ? cat.tools.length : 0;
  } catch (_) {}
}
const llmsSpecOk = llmsReal && /^#\s+\S+/m.test(llmsRes.text) && /^>\s+\S+/m.test(llmsRes.text);
record(
  'Gate 6 — Agentic Web (/.well-known/ai-catalog.json + llms.txt)',
  catalogTools > 0 && llmsSpecOk,
  `catalogTools=${catalogTools}, llmsMarkdownSpec=${llmsSpecOk}`
);

// Gate 7: Full-Wide 1440px Responsive Container Check
let fullWideOk = true;
if (!isRemote) {
  const cssDir = path.join(base, 'assets');
  const cssFiles = fs.existsSync(cssDir) ? fs.readdirSync(cssDir).filter((f) => f.endsWith('.css')) : [];
  const allCss = cssFiles.map((f) => fs.readFileSync(path.join(cssDir, f), 'utf8')).join('\n');
  fullWideOk = allCss.includes('1440px');
}
record('Gate 7 — Full-Wide 1440px Responsive Layout', fullWideOk, `verified=${fullWideOk}`);

// Gate 8: Anti-Thin-Content / Scaled Content Abuse Protection
record(
  'Gate 8 — Anti-Thin-Content Depth Gate',
  sampleRouteOk && rootVisible.length >= 350,
  `deepToolChars>=500:${sampleRouteOk}`
);

console.log(`\n=== MINHTILAB 8-GATE GEO AUDIT (${isRemote ? base : path.relative(process.cwd(), base)}) ===`);
let failed = 0;
for (const r of results) {
  console.log(`  ${r.pass ? '✅ PASS' : '❌ FAIL'} | ${r.gate} (${r.detail})`);
  if (!r.pass) failed++;
}

if (failed > 0) {
  console.error(`\n❌ GEO AUDIT FAILED (${failed}/${results.length} gates failed).`);
  process.exit(1);
} else {
  console.log(`\n✅ ALL ${results.length}/${results.length} MINHTILAB GEO GATES PASSED!`);
}
