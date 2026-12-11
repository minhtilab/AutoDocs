// Zero-Touch Plugin Registry ("Everything is a Plugin" Law #1)
// Auto-discovers all plugins + SEO/GEO contracts dropped into src/plugins/*/ without editing Core.

const manifestModules = import.meta.glob('../plugins/*/manifest.js', { eager: true });
const seoModules = import.meta.glob('../plugins/*/seo.js', { eager: true });

const seoByPluginId = new Map();
for (const mod of Object.values(seoModules)) {
  const s = mod?.default;
  if (s?.pluginId) seoByPluginId.set(s.pluginId, s);
}

const registry = Object.values(manifestModules)
  .map((mod) => {
    const m = mod.default;
    if (!m || !m.id) return null;
    return { ...m, seo: seoByPluginId.get(m.id) || null };
  })
  .filter((m) => m && m.id && typeof m.loadView === 'function')
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

export function listPlugins() {
  return registry;
}

export function getPluginById(id) {
  return registry.find((p) => p.id === id) || registry[0] || null;
}

export function getPluginBySlug(slug) {
  if (!slug) return null;
  const clean = String(slug).replace(/^\/+|\/+$/g, '').toLowerCase();
  return (
    registry.find(
      (p) =>
        p.id.toLowerCase() === clean ||
        p.seo?.slugs?.en?.toLowerCase() === clean ||
        p.seo?.slugs?.vi?.toLowerCase() === clean
    ) || null
  );
}
