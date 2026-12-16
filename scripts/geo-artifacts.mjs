// Discovery Artifact Builders (robots.txt, sitemap.xml, llms.txt, llms-full.txt, ai-catalog.json)

export function buildRobotsTxt(fullUrl) {
  const aiBots = [
    'Googlebot', 'Bingbot', 'Applebot', 'OAI-SearchBot', 'ChatGPT-User',
    'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User',
    'GPTBot', 'ClaudeBot', 'Google-Extended',
  ];
  return [
    '# MinhTiLab GEO Standard v2.0 — AI Search, Answer Engines & Web Crawlers',
    ...aiBots.map((b) => `User-agent: ${b}\nAllow: /\nDisallow: /*?\n`),
    'User-agent: *\nAllow: /\nDisallow: /*?\n',
    `Sitemap: ${fullUrl('sitemap.xml')}`,
    '',
  ].join('\n');
}

export function buildSitemapXml(sitemapEntries, today) {
  const xmlItems = sitemapEntries
    .map(
      (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${e.en}" />
    <xhtml:link rel="alternate" hreflang="vi" href="${e.vi}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${e.xDef}" />
  </url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${xmlItems}\n</urlset>\n`;
}

export function buildLlmsFiles(plugins, fullUrl) {
  const llmsTxt = [
    '# MinhTiLab AutoDocs',
    '',
    '> 100% free, local-first paperwork and Google Workspace automation studio running strictly in browser RAM & IndexedDB (0 bytes uploaded) with 1-click self-hosted Google Apps Script V8 (.gs) bridges.',
    '',
    '## Core Production Tools (English)',
    ...plugins.map((p) => `- [${p.title.en}](${fullUrl(`en/${p.seo.slugs.en}/`)}): ${p.seo.mcpTool.description}`),
    '',
    '## Bộ Công Cụ Tiếng Việt (Vietnamese)',
    ...plugins.map((p) => `- [${p.title.vi}](${fullUrl(`vi/${p.seo.slugs.vi}/`)}): ${p.subtitle.vi}`),
    '',
    '## Machine-Readable Documentation & Ecosystem',
    `- [Full Technical Documentation (llms-full.txt)](${fullUrl('llms-full.txt')}): Complete architecture, specs, and Q&A for all modules.`,
    `- [AI & WebMCP Tool Catalog](${fullUrl('.well-known/ai-catalog.json')}): Structured SEP-2127 / Chrome WebMCP tool definitions.`,
    `- [Enterprise Google Workspace Setup](${fullUrl('en/enterprise/')}): Turnkey multi-staff deployment for companies.`,
    '- [MinhTiLab Main Ecosystem Hub](https://minhtilab.com/): Parent AI & zero-upload office automation laboratory.',
    '',
  ].join('\n');

  const llmsFull = [
    llmsTxt,
    ...plugins.flatMap((p) => [
      `## ${p.title.en} (${p.id})`,
      `URL (EN): ${fullUrl(`en/${p.seo.slugs.en}/`)}`,
      `URL (VI): ${fullUrl(`vi/${p.seo.slugs.vi}/`)}`,
      '',
      p.seo.en.answerFirst,
      '',
      ...p.seo.en.specs.map(([k, v]) => `- **${k}**: ${v}`),
      '',
      ...p.seo.en.faqs.map((f) => `### Q: ${f.q}\nA: ${f.a}\n`),
    ]),
  ].join('\n');

  const aiCatalog = {
    schemaVersion: '2026-07-28',
    standard: 'SEP-2127 / Chrome WebMCP Progressive Catalog',
    organization: {
      name: 'MinhTiLab',
      url: 'https://minhtilab.com/',
      hubUrl: fullUrl(''),
    },
    privacyGuarantee: '100% client-side execution in browser RAM and IndexedDB (0 bytes uploaded to external servers).',
    tools: plugins.map((p) => ({
      name: p.seo.mcpTool.name,
      pluginId: p.id,
      title: p.title,
      description: p.seo.mcpTool.description,
      inputFormats: p.seo.mcpTool.inputFormats,
      outputFormats: p.seo.mcpTool.outputFormats,
      zeroUpload: p.seo.mcpTool.zeroUpload,
      presets: p.presets || [],
      urls: {
        en: fullUrl(`en/${p.seo.slugs.en}/`),
        vi: fullUrl(`vi/${p.seo.slugs.vi}/`),
        directStudio: `${fullUrl('')}#${p.id}`,
      },
    })),
  };

  return { llmsTxt, llmsFull, aiCatalog };
}
