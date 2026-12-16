import { jsLit, safeDriveId } from '../../core/sec-guards.js';

export const GATEKEEPER_OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets.currentonly',
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/script.external_request',
  'https://www.googleapis.com/auth/script.scriptapp',
];

export function buildDriveGatekeeperAppsScript({
  portalTitle = 'Timed Assessment Portal',
  durationMinutes = 60,
  targetFileId = 'PASTE_DRIVE_FILE_ID',
  lockCopyDownload = true,
  folderBlueprint = [],
}) {
  const safeTitle = jsLit(portalTitle);
  const safeDuration = Math.max(5, Math.min(1440, Number(durationMinutes) || 60));
  const safeTarget = jsLit(safeDriveId(targetFileId, 'PASTE_DRIVE_FILE_ID'));
  const foldersJson = JSON.stringify((Array.isArray(folderBlueprint) ? folderBlueprint : []).map((f) => String(f).slice(0, 64)))
    .replace(/</g, '\\u003c');

  return `/**
 * MinhTiLab AutoDocs — Timed Google Drive Gatekeeper & Client Folder Builder (V8)
 * Security Architecture (v6.1):
 * - Token-gated POST activation prevents unauthenticated grants & GET link-unfurler slot lockouts.
 * - Fail-closed Drive API v3 copyRequiresWriterPermission PATCH (?supportsAllDrives=true).
 * - LockService-synchronized 1-min sweeper retries transient Drive errors instead of failing open.
 */
const GATE_CFG = {
  PORTAL_TITLE: ${safeTitle},
  DURATION_MINUTES: ${safeDuration},
  TARGET_FILE_ID: ${safeTarget},
  LOCK_COPY_DOWNLOAD: ${Boolean(lockCopyDownload)},
  LOG_TAB: 'Access_Sessions',
  ONBOARDING_SUBFOLDERS: ${foldersJson},
};

function escHtml_(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeCell_(v) {
  if (typeof v === 'number' && isFinite(v)) return v;
  const s = String(v == null ? '' : v);
  return /^[\\s]*[=+\\-@|\\t\\r]/.test(s) ? "'" + s : s;
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('MinhTiLab Gatekeeper')
    .addItem('Invite Candidate & Issue Single-Use Token', 'issueCandidateInvite')
    .addItem('Arm 1-Minute Auto-Revoke Trigger', 'setupGatekeeperTriggers')
    .addToUi();
}

function ensureLogSheet_(ss) {
  let sheet = ss.getSheetByName(GATE_CFG.LOG_TAB);
  if (!sheet) {
    sheet = ss.insertSheet(GATE_CFG.LOG_TAB);
    sheet.appendRow(['Email', 'Invite_Token', 'Started_MS', 'Expires_MS', 'Status', 'File_ID']);
  }
  return sheet;
}

function issueCandidateInvite() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('Issue Timed Invite', 'Enter recipient email address:', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const email = String(res.getResponseText() || '').trim().toLowerCase();
  if (!email || email.indexOf('@') < 1) return;
  const token = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const sheet = ensureLogSheet_(SpreadsheetApp.getActiveSpreadsheet());
  sheet.appendRow([safeCell_(email), token, 0, 0, 'INVITED', GATE_CFG.TARGET_FILE_ID]);
  ui.alert('Invite created! Share Web App URL with token: ' + token);
}

function setupGatekeeperTriggers() {
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (t.getHandlerFunction() === 'sweepExpiredSessions') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('sweepExpiredSessions').timeBased().everyMinutes(1).create();
}

function doGet(e) {
  const prefillToken = escHtml_((e && e.parameter && e.parameter.token) || '');
  return HtmlService.createHtmlOutput(
    '<form method="post" style="font-family:sans-serif;max-width:480px;margin:40px auto;padding:24px;border:1px solid #94a3b8;border-radius:12px;">'
    + '<h2>' + escHtml_(GATE_CFG.PORTAL_TITLE) + '</h2>'
    + '<p>Your ' + Number(GATE_CFG.DURATION_MINUTES) + '-minute timer starts only when you submit below.</p>'
    + '<input type="email" name="email" required placeholder="your.email@gmail.com" style="width:100%;padding:10px;margin-bottom:10px;" />'
    + '<input type="text" name="token" required value="' + prefillToken + '" placeholder="Invite Token" style="width:100%;padding:10px;margin-bottom:12px;" />'
    + '<button type="submit" style="padding:10px 18px;background:#1d4ed8;color:#fff;border:0;border-radius:6px;">Start My Timed Window</button>'
    + '</form>'
  );
}

function doPost(e) {
  const email = String((e && e.parameter && e.parameter.email) || '').trim().toLowerCase();
  const token = String((e && e.parameter && e.parameter.token) || '').trim();
  const result = startTimedWindow_(email, token);
  return HtmlService.createHtmlOutput(
    '<div style="font-family:sans-serif;max-width:560px;margin:40px auto;padding:24px;border:1px solid #94a3b8;border-radius:12px;">'
    + '<h2>' + escHtml_(GATE_CFG.PORTAL_TITLE) + '</h2>'
    + '<p><strong>Status:</strong> ' + escHtml_(result.message) + '</p>'
    + (result.url ? '<p><a href="' + escHtml_(result.url) + '" target="_blank" rel="noopener noreferrer">Open Protected Google Drive File</a></p>' : '')
    + '</div>'
  );
}

function startTimedWindow_(candidateEmail, inviteToken) {
  if (!candidateEmail || !inviteToken) return { message: 'Missing email or invite token.', url: '' };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = ensureLogSheet_(SpreadsheetApp.getActiveSpreadsheet());
    const rows = sheet.getDataRange().getValues();
    let matchRow = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).trim().toLowerCase() === candidateEmail && String(rows[i][1]).trim() === inviteToken) {
        matchRow = i;
        break;
      }
    }
    if (matchRow < 1) return { message: 'Invalid email or invite token.', url: '' };
    const status = String(rows[matchRow][4] || '');
    if (status !== 'INVITED') return { message: 'Invite already used (' + status + ').', url: '' };

    const targetId = String(rows[matchRow][5] || GATE_CFG.TARGET_FILE_ID);
    if (GATE_CFG.LOCK_COPY_DOWNLOAD) enforceDriveV3NoCopy_(targetId);
    const file = DriveApp.getFileById(targetId);
    file.addViewer(candidateEmail);

    const now = Date.now();
    const exp = now + GATE_CFG.DURATION_MINUTES * 60 * 1000;
    sheet.getRange(matchRow + 1, 3, 1, 3).setValues([[now, exp, 'ACTIVE']]);
    return { message: 'Access granted for ' + GATE_CFG.DURATION_MINUTES + ' minutes.', url: file.getUrl() };
  } finally {
    lock.releaseLock();
  }
}

function sweepExpiredSessions() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return;
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GATE_CFG.LOG_TAB);
    if (!sheet) return;
    const rows = sheet.getDataRange().getValues();
    const now = Date.now();
    for (let i = 1; i < rows.length; i++) {
      const st = String(rows[i][4] || '');
      if ((st === 'ACTIVE' || st === 'RETRY_REVOKE') && now >= Number(rows[i][3])) {
        try {
          DriveApp.getFileById(String(rows[i][5])).removeViewer(String(rows[i][0]));
          const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'HH:mm:ss');
          sheet.getRange(i + 1, 5).setValue('REVOKED_' + stamp);
        } catch (err) {
          sheet.getRange(i + 1, 5).setValue('RETRY_REVOKE');
        }
      }
    }
  } finally {
    lock.releaseLock();
  }
}

function enforceDriveV3NoCopy_(fileId) {
  const url = 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fileId) + '?supportsAllDrives=true';
  const res = UrlFetchApp.fetch(url, {
    method: 'patch',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    payload: JSON.stringify({ copyRequiresWriterPermission: true, writersCanShare: false }),
    muteHttpExceptions: true,
  });
  const code = res.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error('Failed to enforce Drive v3 anti-copy lock (HTTP ' + code + ').');
  }
}

function createStandardClientFolderTree(rootFolderId, clientName) {
  const root = DriveApp.getFolderById(rootFolderId);
  const prefix = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM');
  const clientFolder = root.createFolder(prefix + '_' + String(clientName || 'Client').replace(/[\\\\/:*?"<>|]/g, '_'));
  GATE_CFG.ONBOARDING_SUBFOLDERS.forEach((sub) => clientFolder.createFolder(sub));
  return clientFolder.getUrl();
}`;
}
