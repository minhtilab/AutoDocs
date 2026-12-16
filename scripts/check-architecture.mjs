import fs from 'node:fs';
import path from 'node:path';

const MAX_LINES = 220;
const SRC_DIR = path.resolve('src');
const SCRIPTS_DIR = path.resolve('scripts');
const PLUGINS_DIR = path.join(SRC_DIR, 'plugins');
const CORE_DIR = path.join(SRC_DIR, 'core');
const LANDING_DIR = path.join(SRC_DIR, 'landing');

let errors = [];
let checkedFiles = 0;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (/\.(js|mjs|css)$/.test(entry.name)) files.push(full);
  }
  return files;
}

// 1. Check hard per-file line budget (<= 220 lines across both src/ and scripts/)
for (const file of [...walk(SRC_DIR), ...walk(SCRIPTS_DIR)]) {
  checkedFiles++;
  const content = fs.readFileSync(file, 'utf8');
  const lineCount = content.split('\n').length;
  const rel = path.relative(process.cwd(), file);
  if (lineCount > MAX_LINES) {
    errors.push(`[LINE_CAP_EXCEEDED] ${rel} has ${lineCount} lines (hard limit: ${MAX_LINES}). Split into smaller modules.`);
  }
}

// 2. Enforce Zero Core/Landing -> Plugin hardcoding ("Everything is a Plugin")
for (const file of [...walk(CORE_DIR), ...walk(LANDING_DIR)]) {
  const rel = path.relative(process.cwd(), file);
  if (rel.endsWith('registry.js')) continue;
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('../plugins/') || content.includes('src/plugins/')) {
    errors.push(`[CORE_COUPLING_VIOLATION] ${rel} directly references plugins/. Core & Landing must stay 100% plugin-agnostic.`);
  }
}

// 3. Enforce Plugin Manifest + GEO/SEO 6-Block Contract on every folder inside src/plugins/
if (fs.existsSync(PLUGINS_DIR)) {
  const pluginFolders = fs.readdirSync(PLUGINS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory());
  if (pluginFolders.length === 0) {
    errors.push('[NO_PLUGINS] No plugin folders found in src/plugins/.');
  }
  const seenIds = new Set();
  const seenSlugs = new Set();

  for (const folder of pluginFolders) {
    const manifestPath = path.join(PLUGINS_DIR, folder.name, 'manifest.js');
    const viewPath = path.join(PLUGINS_DIR, folder.name, 'view.js');
    const seoPath = path.join(PLUGINS_DIR, folder.name, 'seo.js');

    if (!fs.existsSync(manifestPath)) {
      errors.push(`[PLUGIN_CONTRACT] src/plugins/${folder.name} is missing manifest.js`);
      continue;
    }
    if (!fs.existsSync(viewPath)) errors.push(`[PLUGIN_CONTRACT] src/plugins/${folder.name} is missing view.js`);
    if (!fs.existsSync(seoPath)) {
      errors.push(`[PLUGIN_GEO_CONTRACT] src/plugins/${folder.name} is missing seo.js`);
      continue;
    }

    const m = (await import(`file://${manifestPath}`)).default;
    for (const key of ['id', 'order', 'category', 'title', 'subtitle', 'badge', 'loadView']) {
      if (!m || !(key in m)) errors.push(`[PLUGIN_MANIFEST] src/plugins/${folder.name}/manifest.js missing "${key}"`);
    }
    if (m?.id) {
      if (seenIds.has(m.id)) errors.push(`[DUPLICATE_PLUGIN_ID] "${m.id}" registered more than once.`);
      seenIds.add(m.id);
    }

    const s = (await import(`file://${seoPath}`)).default;
    if (!s || s.pluginId !== m?.id) {
      errors.push(`[PLUGIN_GEO_CONTRACT] src/plugins/${folder.name}/seo.js pluginId must match "${m?.id}"`);
    }
    if (!s?.mcpTool?.name || !s?.mcpTool?.description) {
      errors.push(`[PLUGIN_WEBMCP] src/plugins/${folder.name}/seo.js missing mcpTool.{name,description}`);
    }
    for (const lang of ['en', 'vi']) {
      const slug = s?.slugs?.[lang];
      if (!slug) errors.push(`[PLUGIN_GEO_SLUG] src/plugins/${folder.name}/seo.js missing slugs.${lang}`);
      else {
        const key = `${lang}:${slug}`;
        if (seenSlugs.has(key)) errors.push(`[DUPLICATE_GEO_SLUG] "${key}" used by multiple plugins.`);
        seenSlugs.add(key);
      }
      const block = s?.[lang];
      const words = String(block?.answerFirst || '').trim().split(/\s+/).filter(Boolean).length;
      if (words < 35) {
        errors.push(`[ANTI_THIN_CONTENT] src/plugins/${folder.name}/seo.js ${lang}.answerFirst too thin (${words} words; min 35).`);
      }
      if (!Array.isArray(block?.specs) || block.specs.length < 4 || !Array.isArray(block?.faqs) || block.faqs.length < 3) {
        errors.push(`[ZAPIER_6_BLOCK] src/plugins/${folder.name}/seo.js ${lang} requires >=4 specs and >=3 FAQs.`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error('\nARCHITECTURE & GEO CONTRACT GATE FAILED:');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
} else {
  console.log(`ARCHITECTURE & GEO GATE PASSED: ${checkedFiles} files verified (all <= ${MAX_LINES} lines across src/ & scripts/, 100% decoupled plugins + 6-block GEO contracts).`);
}
