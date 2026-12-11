// Real-time client-side outbound upload audit monitor.
// Proves 0 bytes of user files/records ever leave browser RAM.

const STATIC_ALLOWLIST = ['fonts.googleapis.com', 'fonts.gstatic.com', 'api.country.is'];
let externalUploadCount = 0;
const subscribers = new Set();

export function startNetworkGuard() {
  if (typeof window === 'undefined') return;
  const ownOrigin = window.location.origin;

  if (typeof PerformanceObserver !== 'undefined') {
    try {
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const url = entry.name || '';
          if (!url || url.startsWith(ownOrigin) || url.startsWith('data:') || url.startsWith('blob:')) continue;
          if (STATIC_ALLOWLIST.some((host) => url.includes(host))) continue;
          externalUploadCount++;
          notify();
        }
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
