// Zero-Touch Plugin Registry ("Everything is a Plugin" Law #1)
// Auto-discovers all plugins dropped into src/plugins/*/manifest.js without editing Core.

const manifestModules = import.meta.glob('../plugins/*/manifest.js', { eager: true });

const registry = Object.values(manifestModules)
  .map((mod) => mod.default)
  .filter((m) => m && m.id && typeof m.loadView === 'function')
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

export function listPlugins() {
  return registry;
}

export function getPluginById(id) {
  return registry.find((p) => p.id === id) || registry[0] || null;
}
