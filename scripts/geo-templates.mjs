// Pure HTML & Schema.org @graph Templates for MinhTiLab Build-Time SSG Engine

export function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function safeJsonLdStringify(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildSharedOrgNode() {
  return {
    '@type': 'Organization',
    '@id': 'https://minhtilab.com/#organization',
    name: 'MinhTiLab',
    url: 'https://minhtilab.com/',
    sameAs: [
      'https://github.com/minhtilab',
      'https://github.com/minhtilab/AutoDocs',
      'https://minhtilab.com/',
      'https://docs.minhtilab.com/',
      'https://edu.minhtilab.com/',
      'https://robot.minhtilab.com/',
    ],
  };
}

export function buildPageJsonLd({ canonicalUrl, lang, title, description, faqs = [], featureList = [], isTool = false }) {
  const graph = [
    buildSharedOrgNode(),
    {
      '@type': 'WebSite',
      '@id': 'https://docs.minhtilab.com/#website',
      url: 'https://docs.minhtilab.com/',
      name: 'MinhTiLab AutoDocs',
      publisher: { '@id': 'https://minhtilab.com/#organization' },
      inLanguage: ['en', 'vi'],
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${canonicalUrl}#software`,
      name: title,
      url: canonicalUrl,
      inLanguage: lang,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All (Local-First Web Browser RAM & IndexedDB + Google Workspace)',
      isPartOf: { '@id': 'https://docs.minhtilab.com/#website' },
      publisher: { '@id': 'https://minhtilab.com/#organization' },
      description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      ...(featureList.length ? { featureList } : {}),
      ...(isTool ? { browserRequirements: 'Modern HTML5 Browser with IndexedDB (0 Bytes Server Upload)' } : {}),
    },
  ];

  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

export function injectSeoDocument({
  baseHtml,
  lang,
  title,
  description,
  canonicalUrl,
  enUrl,
  viUrl,
  xDefaultUrl,
  basePath,
  jsonLd,
  bodyHtml,
}) {
  const headTags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />`,
    `<link rel="canonical" href="${esc(canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="en" href="${esc(enUrl)}" />`,
    `<link rel="alternate" hreflang="vi" href="${esc(viUrl)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${esc(xDefaultUrl)}" />`,
    `<link rel="alternate" type="text/markdown" href="${esc(basePath)}llms.txt" title="LLM Context" />`,
    `<link rel="api-catalog" href="${esc(basePath)}.well-known/ai-catalog.json" type="application/json" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="MinhTiLab AutoDocs" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(canonicalUrl)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<script type="application/ld+json">${safeJsonLdStringify(jsonLd)}</script>`,
  ].join('\n    ');

  let out = baseHtml.replace(/<html[^>]*>/i, `<html lang="${esc(lang)}">`);
  out = out.replace(/<title>[\s\S]*?<\/title>/i, '');
  out = out.replace(/<meta\s+name="description"[\s\S]*?\/>/i, '');
  out = out.replace('</head>', `    ${headTags}\n  </head>`);
  out = out.replace('<div id="app"></div>', `<div id="app">${bodyHtml}</div>`);
  return out;
}

export function buildHomeStaticBody({ lang, plugins, basePath }) {
  const isVi = lang === 'vi';
  const h1 = isVi
    ? 'Tự động hóa việc giấy tờ ngay trên Trình duyệt & Google Workspace (0 Byte Tải Lên Server)'
    : 'Automate Everyday Paperwork Inside Your Browser & Google Workspace (0 Bytes Uploaded)';
  const answer = isVi
    ? 'MinhTiLab AutoDocs là trạm công cụ văn phòng Local-First miễn phí 100%, xử lý trộn báo giá/hợp đồng/voucher từ Excel sang Word (.docx) và PDF, quản lý tồn kho lắp ráp BOM đa kho, khóa đề thi Google Drive hẹn giờ tự thu hồi và tự động quét hóa đơn Gmail vào Google Sheets ngay trên RAM trình duyệt cùng mã Google Apps Script V8 tự chủ.'
    : 'MinhTiLab AutoDocs is a 100% free, local-first paperwork and Google Workspace automation studio. Merge Excel/CSV rows into batch Word (.docx) ZIP archives and A4 PDFs, calculate multi-warehouse BOM kit inventory, lock timed anti-copy Google Drive portals, and auto-log Gmail attachments into Google Sheets — processed strictly in browser RAM with zero server uploads.';

  const rows = plugins
    .map((p) => {
      const slug = p.seo.slugs[isVi ? 'vi' : 'en'];
      const href = `${basePath}${isVi ? 'vi' : 'en'}/${slug}/`;
      return `<tr><td><a href="${esc(href)}"><strong>${esc(p.title[isVi ? 'vi' : 'en'])}</strong></a></td><td>${esc(p.badge[isVi ? 'vi' : 'en'])}</td><td>${esc(p.subtitle[isVi ? 'vi' : 'en'])}</td></tr>`;
    })
    .join('');

  return `<main class="lp-container">
    <article>
      <h1>${esc(h1)}</h1>
      <p class="lp-answer-box">${esc(answer)}</p>
      <h2>${isVi ? '4 Bàn Công Cụ Miễn Phí (Local-First + Google Apps Script V8)' : '4 Free Production Studios (Local-First RAM + Google Apps Script V8)'}</h2>
      <table class="data-table">
        <thead><tr><th>${isVi ? 'Công cụ' : 'Module'}</th><th>${isVi ? 'Đầu vào / Đầu ra' : 'Pipeline'}</th><th>${isVi ? 'Chức năng chính' : 'Core Capability'}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p><a href="${esc(basePath)}${isVi ? 'vi' : 'en'}/enterprise/">${isVi ? 'Triển khai hệ thống Google Workspace đa nhân sự cho Doanh nghiệp' : 'Custom Multi-Staff Google Workspace Setup for Companies'}</a> • <a href="${esc(basePath)}llms.txt">llms.txt</a> • <a href="${esc(basePath)}.well-known/ai-catalog.json">WebMCP AI Catalog</a></p>
    </article>
  </main>`;
}

export function buildToolStaticBody({ lang, plugin, allPlugins, basePath }) {
  const isVi = lang === 'vi';
  const S = plugin.seo[isVi ? 'vi' : 'en'];
  const flowHtml = S.flow.map((f) => `<li><strong>${esc(f.step)}:</strong> ${esc(f.detail)}</li>`).join('');
  const specRows = S.specs.map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(v)}</td></tr>`).join('');
  const faqHtml = S.faqs.map((f) => `<section><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></section>`).join('');
  const navLinks = allPlugins
    .map((p) => `<li><a href="${esc(`${basePath}${isVi ? 'vi' : 'en'}/${p.seo.slugs[isVi ? 'vi' : 'en']}/`)}">${esc(p.title[isVi ? 'vi' : 'en'])}</a></li>`)
    .join('');

  return `<main class="lp-container">
    <article data-webmcp-tool="${esc(plugin.seo.mcpTool.name)}">
      <p><a href="${esc(`${basePath}${isVi ? 'vi/' : 'en/'}`)}">← MinhTiLab AutoDocs</a></p>
      <h1>${esc(S.h1)}</h1>
      <p class="lp-answer-box">${esc(S.answerFirst)}</p>
      <h2>${isVi ? 'Cơ chế vận hành 3 bước (Zero-Upload)' : 'How It Works (3-Step Zero-Upload Pipeline)'}</h2>
      <ol>${flowHtml}</ol>
      <h2>${isVi ? 'Bảng thông số kỹ thuật & Bảo mật' : 'Technical Specifications & Privacy Guarantees'}</h2>
      <table class="data-table">
        <thead><tr><th>${isVi ? 'Hạng mục' : 'Specification'}</th><th>${isVi ? 'Chuẩn thực thi' : 'Implementation'}</th></tr></thead>
        <tbody>${specRows}</tbody>
      </table>
      <h2>${isVi ? 'Tích hợp AI Agent, Chrome WebMCP & Google Apps Script' : 'AI Agent, Chrome WebMCP & Google Apps Script Discovery'}</h2>
      <p>${esc(S.agentBlock)}</p>
      <h2>${isVi ? 'Câu hỏi thường gặp (FAQ)' : 'Frequently Asked Questions'}</h2>
      ${faqHtml}
      <h2>${isVi ? 'Các công cụ liên thông 1 chạm trong RAM' : 'Connected Modules (1-Click In-RAM Pipeline)'}</h2>
      <ul>${navLinks}</ul>
    </article>
  </main>`;
}

export function buildEnterpriseStaticBody({ lang, basePath }) {
  const isVi = lang === 'vi';
  return `<main class="lp-container">
    <article>
      <h1>${isVi ? 'Triển Khai Hệ Thống Tự Động Hóa Nội Bộ Đa Nhân Sự Trên Google Workspace' : 'Custom Multi-Staff Google Workspace & Operations Architecture'}</h1>
      <p class="lp-answer-box">${
        isVi
          ? 'Toàn bộ công cụ trình duyệt và mã mẫu trên docs.minhtilab.com đều miễn phí 100%. Với doanh nghiệp cần phân quyền nhiều phòng ban, khóa chống ghi đè dữ liệu LockService cho kho BOM hoặc điều hành Tour đa nhà cung cấp, đội ngũ kỹ sư MinhTiLab nhận cài đặt trọn gói trực tiếp trên tài khoản Google Workspace nội bộ của công ty.'
          : 'All client-side tools and standard Apps Script blueprints on docs.minhtilab.com are 100% free. For companies requiring multi-department permissions, concurrent-safe LockService BOM inventory, ERP/AP invoice sync, or DMC tour operations inside their own Google Workspace, MinhTiLab delivers turnkey engineering implementations.'
      }</p>
      <h2>${isVi ? 'Các gói triển khai kỹ thuật' : 'Turnkey Implementation Packages'}</h2>
      <table class="data-table">
        <thead><tr><th>${isVi ? 'Gói triển khai' : 'Package'}</th><th>${isVi ? 'Thời gian bàn giao' : 'Timeline'}</th><th>${isVi ? 'Phạm vi kỹ thuật' : 'Deliverables'}</th></tr></thead>
        <tbody>
          <tr><td><strong>${isVi ? 'Nối tự động 1 quy trình chuẩn' : 'Single Google Workflow Setup'}</strong></td><td>3–5 ${isVi ? 'ngày' : 'days'}</td><td>Sheets -> Docs PDF + Gmail Draft, Timed Drive Portal, Gmail AP Invoice Poller</td></tr>
          <tr><td><strong>${isVi ? 'Hệ thống điều hành đa nhân sự' : 'Multi-Staff Operations Cockpit'}</strong></td><td>7–10 ${isVi ? 'ngày' : 'days'}</td><td>LockService Multi-Warehouse BOM / DMC Cockpit, Audit Ledger, 30-Day Warranty</td></tr>
        </tbody>
      </table>
      <p><a href="${esc(`${basePath}${isVi ? 'vi/' : 'en/'}`)}">← MinhTiLab AutoDocs</a></p>
    </article>
  </main>`;
}
