// Hash + Query deep-link router (#bom-cockpit?preset=uk-ca-nj)
// Enables direct 1-click Upwork proposal links into any plugin & industry preset.

const routeListeners = new Set();

export function parseHashRoute(defaultPluginId = '') {
  const raw = (typeof window !== 'undefined' ? window.location.hash : '').replace(/^#/, '');
  if (!raw) return { pluginId: defaultPluginId, params: {} };

  const [idPart, queryPart = ''] = raw.split('?');
  const params = {};
  if (queryPart) {
    const sp = new URLSearchParams(queryPart);
    for (const [k, v] of sp.entries()) params[k] = v;
  }
  return {
    pluginId: idPart || defaultPluginId,
    params,
  };
}

export function navigateToPlugin(pluginId, params = {}) {
  const qs = new URLSearchParams(params).toString();
  const nextHash = qs ? `#${pluginId}?${qs}` : `#${pluginId}`;
  if (typeof window !== 'undefined') {
    if (window.location.hash === nextHash) {
      emitRoute();
    } else {
      window.location.hash = nextHash;
    }
  }
}

export function buildDeepLink(pluginId, params = {}) {
  if (typeof window === 'undefined') return `#${pluginId}`;
  const qs = new URLSearchParams(params).toString();
  const hash = qs ? `#${pluginId}?${qs}` : `#${pluginId}`;
  return `${window.location.origin}${window.location.pathname}${hash}`;
}

function emitRoute() {
  const state = parseHashRoute();
  routeListeners.forEach((fn) => fn(state));
}

export function startRouter(onChange) {
  if (onChange) routeListeners.add(onChange);
  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', emitRoute);
  }
  return () => routeListeners.delete(onChange);
}
