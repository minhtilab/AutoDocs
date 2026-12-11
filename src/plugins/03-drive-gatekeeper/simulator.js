export function createGateSession({ candidateEmail, durationMinutes, lockCopyDownload, targetFileId }) {
  const now = Date.now();
  const expiresAt = now + Number(durationMinutes) * 60 * 1000;
  return {
    sessionId: 'GATE-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
    candidateEmail,
    targetFileId,
    durationMinutes: Number(durationMinutes),
    lockCopyDownload: Boolean(lockCopyDownload),
    status: 'ACTIVE_VIEWER_GRANTED',
    startedIso: new Date(now).toISOString().slice(0, 19).replace('T', ' '),
    expiresIso: new Date(expiresAt).toISOString().slice(0, 19).replace('T', ' '),
    remainingSeconds: Number(durationMinutes) * 60,
    auditEvents: [
      `[${new Date(now).toTimeString().slice(0, 8)}] Drive API v3 PATCH copyRequiresWriterPermission=${Boolean(lockCopyDownload)}`,
      `[${new Date(now).toTimeString().slice(0, 8)}] DriveApp.addViewer("${candidateEmail}") executed`,
      `[${new Date(now).toTimeString().slice(0, 8)}] 1-minute precision expiry trigger armed for +${durationMinutes}m`,
    ],
  };
}

export function expireGateSession(session) {
  const stamp = new Date().toTimeString().slice(0, 8);
  return {
    ...session,
    status: 'EXPIRED_ACCESS_REVOKED',
    remainingSeconds: 0,
    auditEvents: [
      `[${stamp}] Expiry reached -> DriveApp.removeViewer("${session.candidateEmail}") executed`,
      `[${stamp}] Sheet Audit Row updated: COMPLETED / LOCKED`,
      ...session.auditEvents,
    ],
  };
}

export function buildStandardFolderTreePreview(clientName, subfolders = []) {
  const datePrefix = new Date().toISOString().slice(0, 7);
  const cleanClient = String(clientName || 'Acme_Corp').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const root = `${datePrefix}_${cleanClient}`;
  return subfolders.map((sub) => `${root}/${sub}/`);
}
