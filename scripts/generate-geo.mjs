// Reusable MinhTiLab Build-Time SSG, Sitemap, Robots, llms.txt & WebMCP Catalog Generator
// Zero hardcoding: discovers every plugin from src/plugins/*/manifest.js + seo.js automatically.

import fs from 'node:fs';
import path from 'node:path';
import { buildLlmsFiles, buildRobotsTxt, buildSitemapXml } from './geo-artifacts.mjs';
import {
  buildEnterpriseStaticBody,
  buildHomeStaticBody,
  buildPageJsonLd,
  buildToolStaticBody,
  injectSeoDocument,
} from './geo-templates.mjs';

const DIST_DIR = path.resolve('dist');
const PLUGINS_DIR = path.resolve('src/plugins');
const SITE_ORIGIN = (process.env.SITE_ORIGIN || 'https://docs.minhtilab.com').replace(/\/+$/, '');
const RAW_BASE = process.env.BASE_PATH || '/';
const BASE_PATH = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;
const INDEXNOW_KEY = 'minhtilab-autodocs-indexnow-2026';
const TODAY = new Date().toISOString().slice(0, 10);

function fullUrl(relPath = '') {
  const clean = String(relPath).replace(/^\/+/, '');
  return `${SITE_ORIGIN}${BASE_PATH}${clean}`;
}

function writeOut(relFile, content) {
  const dest = path.join(DIST_DIR, relFile);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content, 'utf8');
}

const baseHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');

const pluginDirs = fs.readdirSync(PLUGINS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory());
const plugins = [];
for (const d of pluginDirs) {
  const m = (await import(`file://${path.join(PLUGINS_DIR, d.name, 'manifest.js')}`)).default;
  const seo = (await import(`file://${path.join(PLUGINS_DIR, d.name, 'seo.js')}`)).default;
  plugins.push({ ...m, seo });
}
plugins.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

const sitemapEntries = [];

// 1. Pre-render Root /, /en/, /vi/ Homepages
const homeMeta = {
  en: {
    title: 'MinhTiLab AutoDocs — Free Local-First Paperwork & Google Workspace Studio',
    desc: '100% free client-side paperwork studio & 1-click Google Apps Script bridges for Excel-to-Word/PDF Batch Quotes, Tour Vouchers, Multi-Warehouse BOM, Timed Drive Portals, and Gmail-to-Sheets.',
  },
  vi: {
    title: 'MinhTiLab AutoDocs — Trạm Trộn Văn Bản, Kho BOM & Google Workspace Miễn Phí (Local-First)',
    desc: 'Trạm công cụ giấy tờ miễn phí 100% chạy trên RAM trình duyệt & Google Apps Script: Trộn Excel ra Word/PDF hàng loạt, Kho lắp ráp BOM đa kho, Khóa đề Drive hẹn giờ và Quét hóa đơn Gmail.',
  },
};

for (const variant of [
  { file: 'index.html', lang: 'en', url: fullUrl('') },
  { file: 'en/index.html', lang: 'en', url: fullUrl('en/') },
  { file: 'vi/index.html', lang: 'vi', url: fullUrl('vi/') },
]) {
  const M = homeMeta[variant.lang];
  const html = injectSeoDocument({
    baseHtml,
    lang: variant.lang,
    title: M.title,
    description: M.desc,
    canonicalUrl: variant.url,
    enUrl: fullUrl('en/'),
    viUrl: fullUrl('vi/'),
    xDefaultUrl: fullUrl(''),
    basePath: BASE_PATH,
    jsonLd: buildPageJsonLd({
      canonicalUrl: variant.url,
      lang: variant.lang,
      title: M.title,
      description: M.desc,
      featureList: plugins.map((p) => p.title[variant.lang]),
    }),
    bodyHtml: buildHomeStaticBody({ lang: variant.lang, plugins, basePath: BASE_PATH }),
  });
  writeOut(variant.file, html);
  sitemapEntries.push({ loc: variant.url, en: fullUrl('en/'), vi: fullUrl('vi/'), xDef: fullUrl('') });
}

// 2. Pre-render Dedicated 6-Block Tool Pages (/en/<slug>/ & /vi/<slug>/)
for (const plugin of plugins) {
  const enUrl = fullUrl(`en/${plugin.seo.slugs.en}/`);
  const viUrl = fullUrl(`vi/${plugin.seo.slugs.vi}/`);

  for (const lang of ['en', 'vi']) {
    const S = plugin.seo[lang];
    const url = lang === 'vi' ? viUrl : enUrl;
    const slug = plugin.seo.slugs[lang];
    const html = injectSeoDocument({
      baseHtml,
      lang,
      title: S.metaTitle,
      description: S.metaDescription,
      canonicalUrl: url,
      enUrl,
      viUrl,
      xDefaultUrl: enUrl,
      basePath: BASE_PATH,
      jsonLd: buildPageJsonLd({
        canonicalUrl: url,
        lang,
        title: S.h1,
        description: S.metaDescription,
        faqs: S.faqs,
        featureList: S.specs.map(([k, v]) => `${k}: ${v}`),
        isTool: true,
      }),
      bodyHtml: buildToolStaticBody({ lang, plugin, allPlugins: plugins, basePath: BASE_PATH }),
    });
    writeOut(`${lang}/${slug}/index.html`, html);
    sitemapEntries.push({ loc: url, en: enUrl, vi: viUrl, xDef: enUrl });
  }
}

// 3. Pre-render Enterprise Pages (/enterprise/, /en/enterprise/, /vi/enterprise/)
for (const variant of [
  { file: 'enterprise/index.html', lang: 'en', url: fullUrl('enterprise/') },
  { file: 'en/enterprise/index.html', lang: 'en', url: fullUrl('en/enterprise/') },
  { file: 'vi/enterprise/index.html', lang: 'vi', url: fullUrl('vi/enterprise/') },
]) {
  const isVi = variant.lang === 'vi';
  const title = isVi
    ? 'Triển Khai Hệ Thống Google Workspace Đa Nhân Sự Cho Doanh Nghiệp | MinhTiLab'
    : 'Custom Multi-Staff Google Workspace Setup for Companies | MinhTiLab AutoDocs';
  const desc = isVi
    ? 'Dịch vụ cài đặt trọn gói hệ thống Google Workspace tự động đa nhân sự, Kho BOM LockService và Điều hành Tour DMC trên tài khoản nội bộ công ty.'
    : 'Turnkey Google Workspace automation engineering for multi-staff BOM inventory, DMC tour operations, timed Drive portals, and AP Gmail-to-Sheets pipelines.';
  const html = injectSeoDocument({
    baseHtml,
    lang: variant.lang,
    title,
    description: desc,
    canonicalUrl: variant.url,
    enUrl: fullUrl('en/enterprise/'),
    viUrl: fullUrl('vi/enterprise/'),
    xDefaultUrl: fullUrl('en/enterprise/'),
    basePath: BASE_PATH,
    jsonLd: buildPageJsonLd({ canonicalUrl: variant.url, lang: variant.lang, title, description: desc }),
    bodyHtml: buildEnterpriseStaticBody({ lang: variant.lang, basePath: BASE_PATH }),
  });
  writeOut(variant.file, html);
  sitemapEntries.push({ loc: urlFrom(variant), en: fullUrl('en/enterprise/'), vi: fullUrl('vi/enterprise/'), xDef: fullUrl('en/enterprise/') });
}

function urlFrom(v) {
  return v.url;
}

// 4. Smart 404.html Fallback + .nojekyll + CNAME + IndexNow Key + _headers
writeOut('404.html', fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8'));
writeOut('.nojekyll', '');
if (SITE_ORIGIN === 'https://docs.minhtilab.com' && BASE_PATH === '/') {
  writeOut('CNAME', 'docs.minhtilab.com\n');
}
writeOut(`${INDEXNOW_KEY}.txt`, `${INDEXNOW_KEY}\n`);
writeOut('robots.txt', buildRobotsTxt(fullUrl));
writeOut('sitemap.xml', buildSitemapXml(sitemapEntries, TODAY));

const { llmsTxt, llmsFull, aiCatalog } = buildLlmsFiles(plugins, fullUrl);
writeOut('llms.txt', llmsTxt);
writeOut('llms-full.txt', llmsFull);
writeOut('.well-known/ai-catalog.json', JSON.stringify(aiCatalog, null, 2) + '\n');

console.log(`✅ GEO/SSG ENGINE GENERATED ${sitemapEntries.length} STATIC ROUTES + llms.txt + ai-catalog.json + sitemap.xml!`);
