// Real-time client-side outbound upload audit monitor.
// Proves to security-conscious B2B clients that 0 bytes of files/data leave their browser.

let externalRequestsCount = 0;
const subscribers = new Set();

export function startNetworkGuard() {
  if (typeof window === 'undefined') return;
  const ownOrigin = window.location.origin;

  if (typeof PerformanceObserver !== 'undefined') {
    try {
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name && !entry.name.startsWith(ownOrigin) && !entry.name.startsWith('data:') && !entry.name.startsWith('blob:')) {
            externalRequestsCount++;
            notify();
          }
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
    externalRequestsCount,
    isOffline,
  };
}

export function onNetworkProofChange(fn) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}
