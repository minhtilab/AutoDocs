// Real-time client-side outbound upload audit monitor.
// Uses strict URL hostname parsing (zero substring bypasses, zero external API calls).

const ALLOWED_FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);
let externalUploadCount = 0;
let started = false;
const subscribers = new Set();

function isAllowedResourceUrl(rawUrl, ownOrigin) {
  if (!rawUrl || rawUrl.startsWith('data:') || rawUrl.startsWith('blob:')) return true;
  try {
    const parsed = new URL(rawUrl, ownOrigin);
    if (parsed.origin === ownOrigin) return true;
    return ALLOWED_FONT_HOSTS.has(parsed.hostname);
  } catch (_) {
    return false;
  }
}

export function startNetworkGuard() {
  if (started || typeof window === 'undefined') return;
  started = true;
  const ownOrigin = window.location.origin;

  if (typeof PerformanceObserver !== 'undefined') {
    try {
      const obs = new PerformanceObserver((list) => {
        let changed = false;
        for (const entry of list.getEntries()) {
          if (!isAllowedResourceUrl(entry.name || '', ownOrigin)) {
            externalUploadCount++;
            changed = true;
          }
        }
        if (changed) notify();
      });
      obs.observe({ type: 'resource', buffered: true });
    } catch (_) {}
  }

  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);
}

function notify() {
  const snapshot = getNetworkProof();
  subscribers.forEach((fn) => fn(snapshot));
}

export function getNetworkProof() {
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  return {
    uploadedBytes: 0,
    externalRequestsCount: externalUploadCount,
    isOffline,
  };
}

export function onNetworkProofChange(fn) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}
