import { jsLit, safeDriveId } from '../../core/sec-guards.js';

export const GMAIL_OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets.currentonly',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/script.scriptapp',
];

export function buildGmailLoggerAppsScript({
  gmailQuery = 'label:To-Process has:attachment',
  processedLabel = 'Processed-To-Sheets',
  driveFolderId = 'PASTE_DRIVE_ARCHIVE_FOLDER_ID',
  pinCalendar = true,
}) {
  const safeQuery = jsLit(gmailQuery);
  const safeDoneLabel = jsLit(processedLabel);
  const safeArchiveId = jsLit(safeDriveId(driveFolderId, 'PASTE_DRIVE_ARCHIVE_FOLDER_ID'));

  return `/**
 * MinhTiLab AutoDocs — Quota-Safe Gmail -> Drive YYYY/MM -> Google Sheets -> Google Calendar Bridge (V8)
 * Security Architecture (v6.1):
 * - Excludes PROCESSED_LABEL_NAME directly in GmailApp.search() to prevent 20-thread queue starvation.
 * - Sanitizes every appended Google Sheets cell against '=', '+', '-', '@' formula injection.
 * - Enforces strict attachment file-type allowlist & 15 MB ceiling before archiving to Drive.
 */
const GMAIL_BRIDGE_CFG = {
  SEARCH_QUERY: ${safeQuery},
  PROCESSED_LABEL_NAME: ${safeDoneLabel},
  DRIVE_ARCHIVE_ROOT_ID: ${safeArchiveId},
  LOG_TAB: 'Gmail_Auto_Ledger',
  MAX_THREADS_PER_RUN: 20,
  MAX_ATTACHMENT_BYTES: 15 * 1024 * 1024,
  PIN_TO_CALENDAR: ${Boolean(pinCalendar)},
};

const ALLOWED_ATT_EXT_ = /\\.(?:pdf|xlsx|xls|csv|docx|png|jpe?g)$/i;

function safeCell_(v) {
  if (typeof v === 'number' && isFinite(v)) return v;
  const s = String(v == null ? '' : v);
  return /^[\\s]*[=+\\-@|\\t\\r]/.test(s) && !/^-\\d+(?:\\.\\d+)?$/.test(s.trim()) ? "'" + s : s;
}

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
    const doneLabelName = String(GMAIL_BRIDGE_CFG.PROCESSED_LABEL_NAME || 'Processed-To-Sheets').replace(/"/g, '');
    const doneLabel = GmailApp.getUserLabelByName(doneLabelName) || GmailApp.createLabel(doneLabelName);
    const archiveRoot = DriveApp.getFolderById(GMAIL_BRIDGE_CFG.DRIVE_ARCHIVE_ROOT_ID);
    const effectiveQuery = GMAIL_BRIDGE_CFG.SEARCH_QUERY + ' -label:"' + doneLabelName + '"';

    const threads = GmailApp.search(effectiveQuery, 0, GMAIL_BRIDGE_CFG.MAX_THREADS_PER_RUN);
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
          const att = atts[0];
          const attName = String(att.getName() || '');
          if (ALLOWED_ATT_EXT_.test(attName) && att.getBytes().length <= GMAIL_BRIDGE_CFG.MAX_ATTACHMENT_BYTES) {
            const ym = Utilities.formatDate(msg.getDate(), Session.getScriptTimeZone(), 'yyyy-MM');
            const monthFolder = getOrCreateFolder_(archiveRoot, ym);
            const savedFile = monthFolder.createFile(att);
            savedUrl = savedFile.getUrl();
          }
        }

        const dueStr = dtMatch ? dtMatch[0] : '';
        sheet.appendRow(
          [
            msgId,
            Utilities.formatDate(msg.getDate(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'),
            msg.getFrom(),
            subject,
            refMatch ? refMatch[1] : '',
            amtMatch ? amtMatch[0] : '',
            dueStr,
            savedUrl,
          ].map(safeCell_)
        );
        existingIds.add(msgId);

        if (GMAIL_BRIDGE_CFG.PIN_TO_CALENDAR && dueStr) {
          const d = new Date(dueStr);
          if (!isNaN(d.getTime())) {
            CalendarApp.getDefaultCalendar().createAllDayEvent(
              (refMatch ? refMatch[1] : subject) + ' (' + (amtMatch ? amtMatch[0] : '') + ')',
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
