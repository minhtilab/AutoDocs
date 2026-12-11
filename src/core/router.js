// Hash + Query router supporting:
// 1. "" or "#home" -> Flagship Free-First Landing Page
// 2. "#enterprise" -> Separate Discreet Company Setup Page
// 3. "#studio" or "#<pluginId>?preset=..." -> Dual-Rail App Dashboard

const routeListeners = new Set();

export function parseHashRoute(defaultPluginId = 'batch-docs') {
  const raw = (typeof window !== 'undefined' ? window.location.hash : '').replace(/^#/, '');
  if (!raw || raw === 'home') {
    return { surface: 'home', pluginId: defaultPluginId, params: {} };
  }
  if (raw === 'enterprise') {
    return { surface: 'enterprise', pluginId: defaultPluginId, params: {} };
  }

  const [idPart, queryPart = ''] = raw.split('?');
  const params = {};
  if (queryPart) {
    const sp = new URLSearchParams(queryPart);
    for (const [k, v] of sp.entries()) params[k] = v;
  }
  return {
    surface: 'studio',
    pluginId: idPart === 'studio' ? defaultPluginId : idPart || defaultPluginId,
    params,
  };
}

export function goHome() {
  if (typeof window !== 'undefined') {
    window.location.hash = 'home';
  }
}

export function goEnterprise() {
  if (typeof window !== 'undefined') {
    window.location.hash = 'enterprise';
  }
}

export function navigateToPlugin(pluginId, params = {}) {
  const qs = new URLSearchParams(params).toString();
  const nextHash = qs ? `#${pluginId}?${qs}` : `#${pluginId}`;
  if (typeof window !== 'undefined') {
    if (window.location.hash === nextHash) emitRoute();
    else window.location.hash = nextHash;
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
