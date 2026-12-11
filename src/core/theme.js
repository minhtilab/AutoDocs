// Daylight-first theme engine (crisp white document workspace by default like TypingMind,
// with 1-click true achromatic Zinc-950 Dark Mode toggle).

const THEME_KEY = 'minhtilab_docs_theme';
let currentTheme = 'light';

try {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') currentTheme = saved;
} catch (_) {}

const listeners = new Set();

export function applyThemeToDom() {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', currentTheme);
  }
}

export function getTheme() {
  return currentTheme;
}

export function toggleTheme() {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  try {
    localStorage.setItem(THEME_KEY, currentTheme);
  } catch (_) {}
  applyThemeToDom();
  listeners.forEach((fn) => fn(currentTheme));
}

export function onThemeChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
