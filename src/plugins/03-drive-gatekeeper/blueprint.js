export function buildDriveGatekeeperAppsScript({
  portalTitle = 'Timed Assessment Portal',
  durationMinutes = 60,
  targetFileId = 'PASTE_DRIVE_FILE_ID',
  lockCopyDownload = true,
  folderBlueprint = [],
}) {
  const foldersJson = JSON.stringify(folderBlueprint);
  return `/**
 * MinhTiLab AutoDocs — Timed Google Drive Gatekeeper & Client Folder Builder (V8)
 * Runs 100% on YOUR Google Drive & Google Sheets (0 exam files ever stored on external websites).
 * Uses Drive REST API v3 via ScriptApp.getOAuthToken() to block Viewer Download/Print/Copy automatically.
 */
const GATE_CFG = {
  PORTAL_TITLE: '${portalTitle.replace(/'/g, "\\'")}',
  DURATION_MINUTES: ${Number(durationMinutes)},
  TARGET_FILE_ID: '${targetFileId}',
  LOCK_COPY_DOWNLOAD: ${Boolean(lockCopyDownload)},
  LOG_TAB: 'Access_Sessions',
  ONBOARDING_SUBFOLDERS: ${foldersJson},
};

function setupGatekeeperTriggers() {
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (t.getHandlerFunction() === 'sweepExpiredSessions') ScriptApp.deleteTrigger(t);
  });
  // Precision 1-minute sweeper avoids standard +/-15m hourly trigger drift
  ScriptApp.newTrigger('sweepExpiredSessions').timeBased().everyMinutes(1).create();
}

function doGet(e) {
  const email = String((e && e.parameter && e.parameter.email) || '').trim();
  const action = String((e && e.parameter && e.parameter.action) || '');
  if (email && action === 'start') {
    const result = startTimedWindow_(email);
    return HtmlService.createHtmlOutput(
      '<div style="font-family:sans-serif;max-width:560px;margin:40px auto;padding:24px;border:1px solid #cbd5e1;border-radius:12px;">'
      + '<h2>' + GATE_CFG.PORTAL_TITLE + '</h2>'
      + '<p><strong>Status:</strong> ' + result.message + '</p>'
      + (result.url ? '<p><a href="' + result.url + '" target="_blank">Open Protected Google Drive File</a></p>' : '')
      + '</div>'
    );
  }
  return HtmlService.createHtmlOutput(
    '<form style="font-family:sans-serif;max-width:480px;margin:40px auto;padding:24px;border:1px solid #cbd5e1;border-radius:12px;">'
    + '<h2>' + GATE_CFG.PORTAL_TITLE + '</h2>'
    + '<p>Your ' + GATE_CFG.DURATION_MINUTES + '-minute timer starts immediately once you click Start.</p>'
    + '<input type="hidden" name="action" value="start" />'
    + '<input type="email" name="email" required placeholder="your.email@gmail.com" style="width:100%;padding:10px;margin-bottom:12px;" />'
    + '<button type="submit" style="padding:10px 18px;background:#0284c7;color:#fff;border:0;border-radius:6px;">Start My Timed Window</button>'
    + '</form>'
  );
}

function startTimedWindow_(candidateEmail) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(GATE_CFG.LOG_TAB);
    if (!sheet) {
      sheet = ss.insertSheet(GATE_CFG.LOG_TAB);
      sheet.appendRow(['Email', 'Started_MS', 'Expires_MS', 'Status', 'File_ID']);
    }
    const rows = sheet.getDataRange().getValues();
    const existing = rows.find((r, idx) => idx > 0 && String(r[0]).toLowerCase() === candidateEmail.toLowerCase());
    if (existing) {
      return { message: 'Window already used or active (' + existing[3] + ').', url: '' };
    }

    const file = DriveApp.getFileById(GATE_CFG.TARGET_FILE_ID);
    if (GATE_CFG.LOCK_COPY_DOWNLOAD) enforceDriveV3NoCopy_(GATE_CFG.TARGET_FILE_ID);
    file.addViewer(candidateEmail);

    const now = Date.now();
    const exp = now + GATE_CFG.DURATION_MINUTES * 60 * 1000;
    sheet.appendRow([candidateEmail, now, exp, 'ACTIVE', GATE_CFG.TARGET_FILE_ID]);
    return { message: 'Access granted for ' + GATE_CFG.DURATION_MINUTES + ' minutes.', url: file.getUrl() };
  } finally {
    lock.releaseLock();
  }
}

function sweepExpiredSessions() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(GATE_CFG.LOG_TAB);
  if (!sheet) return;
  const rows = sheet.getDataRange().getValues();
  const now = Date.now();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][3] === 'ACTIVE' && now >= Number(rows[i][2])) {
      try {
        DriveApp.getFileById(String(rows[i][4])).removeViewer(String(rows[i][0]));
      } catch (err) {}
      sheet.getRange(i + 1, 4).setValue('REVOKED_' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'HH:mm:ss'));
    }
  }
}

function enforceDriveV3NoCopy_(fileId) {
  // Direct Drive API v3 PATCH — disables Download, Print & Make a Copy for Viewers/Commenters
  UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + fileId, {
    method: 'patch',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    payload: JSON.stringify({ copyRequiresWriterPermission: true, writersCanShare: false }),
    muteHttpExceptions: true,
  });
}

function createStandardClientFolderTree(rootFolderId, clientName) {
  const root = DriveApp.getFolderById(rootFolderId);
  const prefix = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM');
  const clientFolder = root.createFolder(prefix + '_' + clientName.replace(/[\\\\/:*?"<>|]/g, '_'));
  GATE_CFG.ONBOARDING_SUBFOLDERS.forEach((sub) => clientFolder.createFolder(sub));
  return clientFolder.getUrl();
}`;
}
