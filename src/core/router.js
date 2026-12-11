// Unified Pathname (/en/<slug>/, /vi/<slug>/, BASE_PATH) + Hash (#<pluginId>?preset=...) Router
// 100% portable between root domain (docs.minhtilab.com/) and subfolder (minhtilab.com/docs/).

import { getPluginBySlug } from './registry.js';

const routeListeners = new Set();

export function getBasePath() {
  const b = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  return b.endsWith('/') ? b : `${b}/`;
}

export function withBase(subPath = '') {
  const base = getBasePath();
  const clean = String(subPath).replace(/^\/+/, '');
  return `${base}${clean}`;
}

function stripBase(pathname = '/') {
  const base = getBasePath();
  if (base !== '/' && pathname.startsWith(base)) {
    return '/' + pathname.slice(base.length);
  }
  if (base !== '/' && pathname === base.slice(0, -1)) {
    return '/';
  }
  return pathname || '/';
}

export function parseHashRoute(defaultPluginId = 'batch-docs') {
  if (typeof window === 'undefined') {
    return { surface: 'home', pluginId: defaultPluginId, params: {}, routeLang: '' };
  }

  const rawHash = (window.location.hash || '').replace(/^#/, '');
  if (rawHash) {
    if (rawHash === 'home') return { surface: 'home', pluginId: defaultPluginId, params: {}, routeLang: '' };
    if (rawHash === 'enterprise') return { surface: 'enterprise', pluginId: defaultPluginId, params: {}, routeLang: '' };
    const [idPart, queryPart = ''] = rawHash.split('?');
    const params = {};
    if (queryPart) {
      const sp = new URLSearchParams(queryPart);
      for (const [k, v] of sp.entries()) params[k] = v;
    }
    return {
      surface: 'studio',
      pluginId: idPart === 'studio' ? defaultPluginId : idPart || defaultPluginId,
      params,
      routeLang: '',
    };
  }

  const relPath = stripBase(window.location.pathname || '/');
  const segs = relPath.split('/').filter(Boolean);
  if (segs.length === 0) {
    return { surface: 'home', pluginId: defaultPluginId, params: {}, routeLang: '' };
  }

  let routeLang = '';
  let rest = segs;
  if (segs[0] === 'en' || segs[0] === 'vi') {
    routeLang = segs[0];
    rest = segs.slice(1);
  }

  if (rest.length === 0) {
    return { surface: 'home', pluginId: defaultPluginId, params: {}, routeLang };
  }
  if (rest[0] === 'enterprise') {
    return { surface: 'enterprise', pluginId: defaultPluginId, params: {}, routeLang };
  }

  const matched = getPluginBySlug(rest[0]);
  if (matched) {
    return { surface: 'tool-seo', pluginId: matched.id, params: {}, routeLang };
  }

  return { surface: 'home', pluginId: defaultPluginId, params: {}, routeLang };
}

function pushCleanUrl(url) {
  if (typeof window === 'undefined') return;
  window.history.pushState({}, '', url);
  emitRoute();
}

export function buildToolSeoHref(plugin, lang = 'en') {
  const l = lang === 'vi' ? 'vi' : 'en';
  const slug = plugin?.seo?.slugs?.[l] || plugin?.id || 'batch-docs';
  return withBase(`${l}/${slug}/`);
}

export function goHome(lang = '') {
  const path = lang === 'en' || lang === 'vi' ? withBase(`${lang}/`) : withBase('');
  pushCleanUrl(path);
}

export function goEnterprise(lang = '') {
  const path = lang === 'en' || lang === 'vi' ? withBase(`${lang}/enterprise/`) : withBase('enterprise/');
  pushCleanUrl(path);
}

export function goToolSeo(plugin, lang = 'en') {
  pushCleanUrl(buildToolSeoHref(plugin, lang));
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
  return `${window.location.origin}${withBase('')}${hash}`;
}

function emitRoute() {
  const state = parseHashRoute();
  routeListeners.forEach((fn) => fn(state));
}

export function startRouter(onChange) {
  if (onChange) routeListeners.add(onChange);
  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', emitRoute);
    window.addEventListener('popstate', emitRoute);
  }
  return () => routeListeners.delete(onChange);
}
