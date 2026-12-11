export function buildGmailLoggerAppsScript({
  gmailQuery = 'label:To-Process has:attachment',
  processedLabel = 'Processed-To-Sheets',
  driveFolderId = 'PASTE_DRIVE_ARCHIVE_FOLDER_ID',
  pinCalendar = true,
}) {
  return `/**
 * MinhTiLab AutoDocs — Quota-Safe Gmail -> Drive YYYY/MM -> Google Sheets -> Google Calendar Bridge (V8)
 * Solves Apps Script's "no incoming email trigger" limitation via 5-min capped polling + Message-ID dedupe.
 */
const GMAIL_BRIDGE_CFG = {
  SEARCH_QUERY: '${gmailQuery.replace(/'/g, "\\'")}',
  PROCESSED_LABEL_NAME: '${processedLabel.replace(/'/g, "\\'")}',
  DRIVE_ARCHIVE_ROOT_ID: '${driveFolderId}',
  LOG_TAB: 'Gmail_Auto_Ledger',
  MAX_THREADS_PER_RUN: 20, // Protects daily GmailApp quota
  PIN_TO_CALENDAR: ${Boolean(pinCalendar)},
};

function install5MinGmailPoller() {
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (t.getHandlerFunction() === 'pollAndArchiveEmails') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('pollAndArchiveEmails').timeBased().everyMinutes(5).create();
}

function pollAndArchiveEmails() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(GMAIL_BRIDGE_CFG.LOG_TAB);
    if (!sheet) {
      sheet = ss.insertSheet(GMAIL_BRIDGE_CFG.LOG_TAB);
      sheet.appendRow(['Message_ID', 'Received_At', 'Sender', 'Subject', 'Ref_Code', 'Amount', 'Due_Or_Event_Date', 'Drive_File_URL']);
    }

    const existingIds = new Set(
      sheet.getDataRange().getValues().slice(1).map((r) => String(r[0]))
    );
    const doneLabel = GmailApp.getUserLabelByName(GMAIL_BRIDGE_CFG.PROCESSED_LABEL_NAME)
      || GmailApp.createLabel(GMAIL_BRIDGE_CFG.PROCESSED_LABEL_NAME);
    const archiveRoot = DriveApp.getFolderById(GMAIL_BRIDGE_CFG.DRIVE_ARCHIVE_ROOT_ID);

    const threads = GmailApp.search(GMAIL_BRIDGE_CFG.SEARCH_QUERY, 0, GMAIL_BRIDGE_CFG.MAX_THREADS_PER_RUN);
    threads.forEach((thread) => {
      thread.getMessages().forEach((msg) => {
        const msgId = msg.getId();
        if (existingIds.has(msgId)) return;

        const body = msg.getPlainBody() || '';
        const subject = msg.getSubject() || '';
        const refMatch = subject.match(/#([A-Z0-9-]+)/i) || body.match(/#([A-Z0-9-]+)/i);
        const amtMatch = body.match(/(?:USD|GBP|EUR|AUD|\\$)\\s?[\\d,]+(?:\\.\\d{2})?/i);
        const dtMatch = body.match(/202\\d-\\d{2}-\\d{2}/);

        let savedUrl = '';
        const atts = msg.getAttachments();
        if (atts.length > 0) {
          const ym = Utilities.formatDate(msg.getDate(), Session.getScriptTimeZone(), 'yyyy-MM');
          const monthFolder = getOrCreateFolder_(archiveRoot, ym);
          const savedFile = monthFolder.createFile(atts[0]);
          savedUrl = savedFile.getUrl();
        }

        const dueStr = dtMatch ? dtMatch[0] : '';
        sheet.appendRow([
          msgId,
          Utilities.formatDate(msg.getDate(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'),
          msg.getFrom(),
          subject,
          refMatch ? refMatch[1] : '',
          amtMatch ? amtMatch[0] : '',
          dueStr,
          savedUrl,
        ]);
        existingIds.add(msgId);

        if (GMAIL_BRIDGE_CFG.PIN_TO_CALENDAR && dueStr) {
          const d = new Date(dueStr);
          if (!isNaN(d.getTime())) {
            CalendarApp.getDefaultCalendar().createAllDayEvent(
              '🔔 ' + (refMatch ? refMatch[1] : subject) + ' (' + (amtMatch ? amtMatch[0] : '') + ')',
              d,
              { description: 'Sender: ' + msg.getFrom() + '\\nDrive File: ' + savedUrl }
            );
          }
        }
      });
      thread.addLabel(doneLabel);
    });
  } finally {
    lock.releaseLock();
  }
}

function getOrCreateFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}`;
}
