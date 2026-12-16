import { jsLit, safeDriveId } from '../../core/sec-guards.js';

export const BATCH_DOCS_OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets.currentonly',
  'https://www.googleapis.com/auth/documents',
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/calendar.events',
];

export function buildBatchDocsAppsScript({
  sheetName = 'Quotes_Vouchers',
  docTemplateId = 'PASTE_GOOGLE_DOC_TEMPLATE_ID_HERE',
  rootFolderId = 'PASTE_GOOGLE_DRIVE_FOLDER_ID_HERE',
  createCalendarPin = true,
}) {
  const safeSheet = jsLit(sheetName);
  const safeDocId = jsLit(safeDriveId(docTemplateId, 'PASTE_GOOGLE_DOC_TEMPLATE_ID_HERE'));
  const safeRootId = jsLit(safeDriveId(rootFolderId, 'PASTE_GOOGLE_DRIVE_FOLDER_ID_HERE'));

  return `/**
 * MinhTiLab AutoDocs — Google Ecosystem Bridge (V8 Runtime)
 * Connects: Google Sheets -> Google Docs Template -> Drive Client Folder PDF -> Gmail Draft -> Google Calendar
 * Zero Third-Party Server: Runs 100% inside your own Google Workspace account.
 */
const CFG = {
  SHEET_NAME: ${safeSheet},
  DOC_TEMPLATE_ID: ${safeDocId},
  ROOT_DRIVE_FOLDER_ID: ${safeRootId},
  CREATE_CALENDAR_EVENT: ${Boolean(createCalendarPin)},
};

function escRe_(s) {
  return String(s).replace(/[.*+?^$()|[\\]\\\\{}]/g, '\\\\$&');
}

function safeCell_(v) {
  const s = String(v == null ? '' : v);
  return /^[\\s]*[=+\\-@|\\t\\r]/.test(s) && !/^-\\d+(?:\\.\\d+)?$/.test(s.trim()) ? "'" + s : s;
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('MinhTiLab AutoDocs')
    .addItem('Generate PDFs + Gmail Drafts for Pending Rows', 'processPendingRows')
    .addToUi();
}

function processPendingRows() {
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(10000)) {
    SpreadsheetApp.getActive().toast('Another batch is currently running. Please wait.');
    return;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(CFG.SHEET_NAME) || ss.getActiveSheet();
    const data = sheet.getDataRange().getValues();
    if (data.length < 2) return;

    const headers = data[0].map((h) => String(h).trim());
    let statusCol = headers.indexOf('AutoDocs_Status');
    if (statusCol === -1) {
      statusCol = headers.length;
      sheet.getRange(1, statusCol + 1).setValue('AutoDocs_Status');
      sheet.getRange(1, statusCol + 2).setValue('Drive_PDF_URL');
    }

    const rootFolder = DriveApp.getFolderById(CFG.ROOT_DRIVE_FOLDER_ID);
    const templateFile = DriveApp.getFileById(CFG.DOC_TEMPLATE_ID);
    let processed = 0;

    for (let r = 1; r < data.length; r++) {
      const rowValues = data[r];
      const currentStatus = String(rowValues[statusCol] || '').trim();
      if (currentStatus.startsWith('DRAFTED')) continue;

      const record = {};
      headers.forEach((h, i) => { if (h) record[h] = rowValues[i]; });
      const party = record.Client_Name || record.Guest_Group || '';
      const partner = record.Company || record.Supplier || party;
      if (!record.Email && !party) continue;

      const clientFolderName = String(partner || 'General').replace(/[\\\\/:*?"<>|]/g, '_').slice(0, 80);
      const clientFolder = getOrCreateSubfolder_(rootFolder, clientFolderName);
      const docName = (record.Doc_ID || 'DOC-' + (r + 1)) + '_' + clientFolderName;

      const copyFile = templateFile.makeCopy(docName, clientFolder);
      const doc = DocumentApp.openById(copyFile.getId());
      const body = doc.getBody();
      Object.keys(record).forEach((key) => {
        body.replaceText('\\\\{\\\\{' + escRe_(key) + '\\\\}\\\\}', String(record[key] ?? ''));
      });
      doc.saveAndClose();

      const pdfBlob = copyFile.getAs(MimeType.PDF).setName(docName + '.pdf');
      const pdfFile = clientFolder.createFile(pdfBlob);

      if (record.Email) {
        const scope = record.Service_Scope || record.Service_Details || '';
        const total = record.Total_Amount || record.Settlement || '';
        const subject = '[' + (record.Doc_ID || 'Document') + '] ' + partner;
        const emailBody = 'Dear ' + (party || 'Partner') + ',\\n\\n'
          + 'Please find attached "' + docName + '.pdf" (' + scope + ').\\n'
          + 'Total / Status: ' + total + '\\n\\nBest regards,';
        GmailApp.createDraft(String(record.Email).trim(), subject, emailBody, {
          attachments: [pdfBlob],
        });
      }

      const targetDate = record.Valid_Until || record.Check_In_Date;
      if (CFG.CREATE_CALENDAR_EVENT && targetDate) {
        const dt = new Date(targetDate);
        if (!isNaN(dt.getTime())) {
          CalendarApp.getDefaultCalendar().createAllDayEvent(
            docName + ' (' + (record.Total_Amount || record.Settlement || '') + ')',
            dt,
            { description: String(record.Notes || record.Ops_Notes || '') }
          );
        }
      }

      const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
      sheet.getRange(r + 1, statusCol + 1).setValue(safeCell_('DRAFTED ' + stamp));
      sheet.getRange(r + 1, statusCol + 2).setValue(safeCell_(pdfFile.getUrl()));
      processed++;
    }
    ss.toast('Completed! Generated ' + processed + ' PDFs & Gmail Drafts.');
  } finally {
    lock.releaseLock();
  }
}

function getOrCreateSubfolder_(parent, name) {
  const iter = parent.getFoldersByName(name);
  return iter.hasNext() ? iter.next() : parent.createFolder(name);
}`;
}
