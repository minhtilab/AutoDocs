export function buildBatchDocsAppsScript({
  sheetName = 'Quotes_Vouchers',
  docTemplateId = 'PASTE_GOOGLE_DOC_TEMPLATE_ID_HERE',
  rootFolderId = 'PASTE_GOOGLE_DRIVE_FOLDER_ID_HERE',
  createCalendarPin = true,
}) {
  return `/**
 * MinhTiLab AutoDocs — Google Ecosystem Bridge (V8 Runtime)
 * Connects: Google Sheets -> Google Docs Template -> Drive Client Folder PDF -> Gmail Draft -> Google Calendar
 * Zero Third-Party Server: Runs 100% inside your own Google Workspace account.
 */
const CFG = {
  SHEET_NAME: '${sheetName}',
  DOC_TEMPLATE_ID: '${docTemplateId}',
  ROOT_DRIVE_FOLDER_ID: '${rootFolderId}',
  CREATE_CALENDAR_EVENT: ${Boolean(createCalendarPin)},
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⚡ MinhTiLab AutoDocs')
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
      headers.forEach((h, i) => { record[h] = rowValues[i]; });
      if (!record.Email && !record.Client_Name) continue;

      const clientFolderName = String(record.Company || record.Client_Name || 'General').replace(/[\\\\/:*?"<>|]/g, '_');
      const clientFolder = getOrCreateSubfolder_(rootFolder, clientFolderName);
      const docName = (record.Doc_ID || 'DOC-' + (r + 1)) + '_' + clientFolderName;

      const copyFile = templateFile.makeCopy(docName, clientFolder);
      const doc = DocumentApp.openById(copyFile.getId());
      const body = doc.getBody();
      Object.keys(record).forEach((key) => {
        body.replaceText('\\\\{\\\\{' + key + '\\\\}\\\\}', String(record[key] ?? ''));
      });
      doc.saveAndClose();

      const pdfBlob = copyFile.getAs(MimeType.PDF).setName(docName + '.pdf');
      const pdfFile = clientFolder.createFile(pdfBlob);

      if (record.Email) {
        const subject = '[' + (record.Doc_ID || 'Document') + '] ' + (record.Company || record.Client_Name);
        const emailBody = 'Dear ' + (record.Client_Name || 'Partner') + ',\\n\\n'
          + 'Please find attached "' + docName + '.pdf" (' + (record.Service_Scope || '') + ').\\n'
          + 'Total / Status: ' + (record.Total_Amount || '') + '\\n\\nBest regards,';
        GmailApp.createDraft(String(record.Email).trim(), subject, emailBody, {
          attachments: [pdfBlob],
        });
      }

      if (CFG.CREATE_CALENDAR_EVENT && record.Valid_Until) {
        const dt = new Date(record.Valid_Until);
        if (!isNaN(dt.getTime())) {
          CalendarApp.getDefaultCalendar().createAllDayEvent(
            '📌 ' + docName + ' (' + (record.Total_Amount || '') + ')',
            dt,
            { description: record.Notes || record.Service_Scope || '' }
          );
        }
      }

      const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
      sheet.getRange(r + 1, statusCol + 1).setValue('DRAFTED ' + stamp);
      sheet.getRange(r + 1, statusCol + 2).setValue(pdfFile.getUrl());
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
