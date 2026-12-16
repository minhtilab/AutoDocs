// Daylight-first theme engine with system prefers-color-scheme & DOM data-theme synchronization.

const THEME_KEY = 'minhtilab_docs_theme';

function resolveInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    if (typeof document !== 'undefined') {
      const attr = document.documentElement.getAttribute('data-theme');
      if (attr === 'light' || attr === 'dark') return attr;
    }
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch (_) {}
  return 'light';
}

let currentTheme = resolveInitialTheme();
const listeners = new Set();

export function applyThemeToDom() {
  if (typeof document !== 'undefined') {
    const domAttr = document.documentElement.getAttribute('data-theme');
    if ((domAttr === 'light' || domAttr === 'dark') && !localStorage?.getItem?.(THEME_KEY)) {
      currentTheme = domAttr;
    }
    document.documentElement.setAttribute('data-theme', currentTheme);
  }
}

export function getTheme() {
  if (typeof document !== 'undefined') {
    const domAttr = document.documentElement.getAttribute('data-theme');
    if (domAttr === 'light' || domAttr === 'dark') currentTheme = domAttr;
  }
  return currentTheme;
}

export function toggleTheme() {
  currentTheme = getTheme() === 'light' ? 'dark' : 'light';
  try {
    localStorage.setItem(THEME_KEY, currentTheme);
  } catch (_) {}
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', currentTheme);
  }
  listeners.forEach((fn) => fn(currentTheme));
  return currentTheme;
}

export function onThemeChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
