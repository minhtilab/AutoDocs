// 1-Click In-RAM Pipeline Bus (Zero-Upload Cross-Plugin Data Handoff)
// Lets Tool A hand structured records/blobs straight to Tool B in browser RAM without file download/re-upload.

const pipelineQueue = new Map();

export function pushPipelinePayload({ targetPluginId, sourcePluginId, label, rows = [], preset = '' }) {
  if (!targetPluginId) return;
  pipelineQueue.set(targetPluginId, {
    sourcePluginId: sourcePluginId || 'unknown',
    label: label || 'In-RAM Pipeline',
    rows: structuredClone(rows),
    preset,
    timestamp: Date.now(),
  });
}

export function peekPipelinePayload(targetPluginId) {
  return pipelineQueue.get(targetPluginId) || null;
}

export function consumePipelinePayload(targetPluginId) {
  const payload = pipelineQueue.get(targetPluginId) || null;
  if (payload) pipelineQueue.delete(targetPluginId);
  return payload;
}
