import fs from 'node:fs';
import path from 'node:path';

const MAX_LINES = 220;
const SRC_DIR = path.resolve('src');
const PLUGINS_DIR = path.join(SRC_DIR, 'plugins');
const CORE_DIR = path.join(SRC_DIR, 'core');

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

// 1. Check hard per-file line budget (<= 220 lines)
for (const file of walk(SRC_DIR)) {
  checkedFiles++;
  const content = fs.readFileSync(file, 'utf8');
  const lineCount = content.split('\n').length;
  const rel = path.relative(process.cwd(), file);
  if (lineCount > MAX_LINES) {
    errors.push(`[LINE_CAP_EXCEEDED] ${rel} has ${lineCount} lines (hard limit: ${MAX_LINES}). Split into smaller modules.`);
  }
}

// 2. Enforce Zero Core->Plugin hardcoding ("Everything is a Plugin")
for (const file of walk(CORE_DIR)) {
  const rel = path.relative(process.cwd(), file);
  if (rel.endsWith('registry.js')) continue; // registry uses dynamic glob discovery only
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('../plugins/') || content.includes('src/plugins/')) {
    errors.push(`[CORE_COUPLING_VIOLATION] ${rel} directly references plugins/. Core must stay 100% plugin-agnostic.`);
  }
}

// 3. Enforce Plugin Manifest Contract on every folder inside src/plugins/
if (fs.existsSync(PLUGINS_DIR)) {
  const pluginFolders = fs.readdirSync(PLUGINS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory());
  if (pluginFolders.length === 0) {
    errors.push('[NO_PLUGINS] No plugin folders found in src/plugins/.');
  }
  const seenIds = new Set();
  for (const folder of pluginFolders) {
    const manifestPath = path.join(PLUGINS_DIR, folder.name, 'manifest.js');
    const viewPath = path.join(PLUGINS_DIR, folder.name, 'view.js');
    if (!fs.existsSync(manifestPath)) {
      errors.push(`[PLUGIN_CONTRACT] src/plugins/${folder.name} is missing manifest.js`);
      continue;
    }
    if (!fs.existsSync(viewPath)) {
      errors.push(`[PLUGIN_CONTRACT] src/plugins/${folder.name} is missing view.js`);
    }
    const mod = await import(`file://${manifestPath}`);
    const m = mod.default;
    for (const key of ['id', 'order', 'category', 'title', 'subtitle', 'badge', 'loadView']) {
      if (!m || !(key in m)) {
        errors.push(`[PLUGIN_MANIFEST] src/plugins/${folder.name}/manifest.js missing required field "${key}"`);
      }
    }
    if (m?.id) {
      if (seenIds.has(m.id)) errors.push(`[DUPLICATE_PLUGIN_ID] "${m.id}" registered more than once.`);
      seenIds.add(m.id);
    }
  }
}

if (errors.length > 0) {
  console.error('\n❌ ARCHITECTURE GATE FAILED:');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
} else {
  console.log(`✅ ARCHITECTURE GATE PASSED: ${checkedFiles} source files verified (all <= ${MAX_LINES} lines, 100% decoupled plugins).`);
}
