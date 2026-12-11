// Chrome 149/150+ WebMCP Progressive Enhancement (navigator.modelContext / document.modelContext)
// Registers all discovered plugins dynamically so browser AI agents can discover & invoke tools in 1 step.

import { listPlugins } from './registry.js';
import { navigateToPlugin } from './router.js';

let registered = false;

export function registerWebMcpTools() {
  if (registered || typeof window === 'undefined') return;
  const ctx = window.navigator?.modelContext || window.document?.modelContext;
  if (!ctx || typeof ctx.registerTool !== 'function') return;

  registered = true;
  for (const plugin of listPlugins()) {
    const toolMeta = plugin.seo?.mcpTool;
    if (!toolMeta?.name) continue;
    try {
      ctx.registerTool({
        name: toolMeta.name,
        description: toolMeta.description,
        inputSchema: {
          type: 'object',
          properties: {
            preset: {
              type: 'string',
              description: `Optional starter preset (${(plugin.presets || []).join(', ') || 'default'})`,
            },
          },
        },
        execute: async (args = {}) => {
          const preset = args.preset && plugin.presets?.includes(args.preset) ? args.preset : plugin.presets?.[0] || '';
          navigateToPlugin(plugin.id, preset ? { preset } : {});
          return {
            ok: true,
            pluginId: plugin.id,
            preset,
            mode: '100% client-side browser RAM (0 bytes uploaded)',
          };
        },
      });
    } catch (_) {
      // Progressive enhancement: never block UI if experimental browser WebMCP signature evolves
    }
  }
}
