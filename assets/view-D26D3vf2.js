import{j as A,d as S,e,t,r as E,p as N,b as D,s as R,n as y}from"./index-Dat7aFzF.js";import{p as C}from"./pipeline-bus-DymWZtV3.js";import"./vendor-dexie-vXILsiOq.js";const T=["https://www.googleapis.com/auth/spreadsheets.currentonly","https://www.googleapis.com/auth/gmail.modify","https://www.googleapis.com/auth/drive","https://www.googleapis.com/auth/calendar.events","https://www.googleapis.com/auth/script.scriptapp"];function M({gmailQuery:m="label:To-Process has:attachment",processedLabel:n="Processed-To-Sheets",driveFolderId:p="PASTE_DRIVE_ARCHIVE_FOLDER_ID",pinCalendar:o=!0}){const i=A(m),r=A(n),l=A(S(p,"PASTE_DRIVE_ARCHIVE_FOLDER_ID"));return`/**
 * MinhTiLab AutoDocs — Quota-Safe Gmail -> Drive YYYY/MM -> Google Sheets -> Google Calendar Bridge (V8)
 * Security Architecture (v6.1):
 * - Excludes PROCESSED_LABEL_NAME directly in GmailApp.search() to prevent 20-thread queue starvation.
 * - Sanitizes every appended Google Sheets cell against '=', '+', '-', '@' formula injection.
 * - Enforces strict attachment file-type allowlist & 15 MB ceiling before archiving to Drive.
 */
const GMAIL_BRIDGE_CFG = {
  SEARCH_QUERY: ${i},
  PROCESSED_LABEL_NAME: ${r},
  DRIVE_ARCHIVE_ROOT_ID: ${l},
  LOG_TAB: 'Gmail_Auto_Ledger',
  MAX_THREADS_PER_RUN: 20,
  MAX_ATTACHMENT_BYTES: 15 * 1024 * 1024,
  PIN_TO_CALENDAR: ${!!o},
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
}`}const h={"ap-invoices":{id:"ap-invoices",label:{en:"AP Supplier Invoices -> Drive + Sheets + Due Date",vi:"Hóa Đơn Nhà Cung Cấp -> Lưu Drive + Ghi Sheets + Nhắc Hạn"},gmailQuery:"label:To-Process has:attachment (invoice OR receipt OR statement)",processedLabel:"Processed-To-Sheets",driveFolderId:"1AP_Invoices_Archive_DRIVE_FOLDER_ID",pinCalendar:!0,sampleEmails:[{msgId:"193b8a10f4c01",from:"billing@shenzhen-powercore-demo.com",subject:"Invoice #INV-2026-8841 - 50x Dual-Voltage PSU Carton",date:"2026-12-11",attachment:"INV-2026-8841_PowerCore.pdf",body:"Dear Procurement, Attached is Invoice #INV-2026-8841. Total Amount: USD 2,100.00. Payment Due: 2026-12-25. Wire details enclosed."},{msgId:"193b8a10f4c02",from:"accounts@aluframe-uk-demo.co.uk",subject:"Statement & Tax Invoice #UK-4092 - Manchester Delivery",date:"2026-12-11",attachment:"AluFrame_UK-4092.pdf",body:"Hi Operations, Total Amount: GBP 1,360.00 for 20x Aluminum Frames. Due Date: 2026-12-29."}]},"tour-bookings":{id:"tour-bookings",label:{en:"OTA / Agent Tour Bookings -> Master Sheet + Calendar",vi:"Email Đặt Tour / OTA -> Master Sheet + Lịch Khởi Hành"},gmailQuery:'label:Tour-Inbox ("Booking Confirmed" OR "New Reservation" OR "Rooming List")',processedLabel:"Logged-To-MasterSheet",driveFolderId:"1Tour_Bookings_Vouchers_DRIVE_FOLDER_ID",pinCalendar:!0,sampleEmails:[{msgId:"193c9920a1b11",from:"partner-bookings@viator-ota-demo.com",subject:"Booking Confirmed #BR-775102 - Ha Long & Ninh Binh 3D2N (06 Pax)",date:"2026-12-11",attachment:"Manifest_BR-775102.pdf",body:"New Reservation #BR-775102. Lead Traveler: Sophie Laurent (6 Pax). Total Amount: USD 1,980.00. Departure Date: 2027-01-19."},{msgId:"193c9920a1b12",from:"outbound@sydneytravelgroup-demo.com.au",subject:"New Reservation #AU-5521 - Da Nang & Hoi An Private Family Tour",date:"2026-12-11",attachment:"Rooming_List_AU-5521.xlsx",body:"Hi Inbound Team, Please confirm land package #AU-5521. Total Amount: USD 3,450.00. Arrival / Due Date: 2027-01-24."}]}};function L(m,n=new Set){const p=[];for(const o of m){const i=n.has(o.msgId),r=String(o.subject||""),l=String(o.body||""),d=r.match(/#([A-Z0-9-]+)/i)||l.match(/#([A-Z0-9-]+)/i),u=l.match(/(?:USD|GBP|EUR|AUD|\$)\s?[\d,]+(?:\.\d{2})?/i),g=l.match(/202\d-\d{2}-\d{2}/),_=(o.date||"2026-12").slice(0,7).replace("-","/");p.push({msgId:o.msgId,from:o.from,subject:r,refCode:d?d[1]:"AUTO-REF",extractedAmount:u?u[0]:"N/A",targetDate:g?g[0]:o.date,driveArchivePath:o.attachment?`/${_}/${o.attachment}`:"(No Attachment)",status:i?"SKIPPED_DUPLICATE_MSG_ID":"LOGGED_TO_SHEETS_&_CALENDAR"})}return p}async function F(m,n){let o=h[n.session?.preset]?n.session.preset:h[n.params?.preset]?n.params.preset:"ap-invoices",i=n.session?.data?.gmailQuery?structuredClone(n.session.data):structuredClone(h[o]),r=!1;async function l(){await n.saveSessionData(i,{preset:o})}function d(){if(m.replaceChildren(),n.mode==="script"){const a=e("div",{className:"card"},[e("div",{className:"grid-2"},[e("label",{className:"field no-mb"},[e("span",{className:"field-label",text:t("archiveFolderLabel")}),e("input",{className:"input",value:i.driveFolderId,onChange:async c=>{i.driveFolderId=c.target.value,await l(),d()}})]),e("label",{className:"field no-mb"},[e("span",{className:"field-label",text:t("processedLabelTitle")}),e("input",{className:"input",value:i.processedLabel,onChange:async c=>{i.processedLabel=c.target.value,await l(),d()}})])])]);m.append(a,E({filename:"Gmail_To_Drive_Sheets_Calendar_Poller.gs",code:M(i),scopes:T,instructions:[{en:'Create a Gmail Filter applying label "To-Process" to incoming invoices/bookings, then paste this script into Google Sheets.',vi:'Tạo Bộ lọc Gmail gắn nhãn "To-Process" cho hóa đơn/booking đến, rồi dán mã này vào Google Sheets.'},{en:"Run install5MinGmailPoller() once -> polls every 5 mins, skips duplicate Message_IDs, files PDFs by YYYY-MM, and pins Calendar.",vi:"Chạy install5MinGmailPoller() 1 lần -> quét 5 phút/lần, chặn ghi trùng Message_ID, lưu PDF theo Năm-Tháng và ghim Calendar."}]}));return}const u=r?new Set([i.sampleEmails[0]?.msgId]):new Set,g=L(i.sampleEmails,u),_=e("div",{className:"toolbar-bar","data-webmcp-tool":"gmail_to_sheets_drive_logger"},[e("div",{className:"seg-switch"},Object.values(h).map(a=>e("button",{type:"button",className:`seg-btn ${o===a.id?"active":""}`,text:N(a.label),onClick:()=>n.setPresetParam(a.id)}))),e("div",{className:"btn-row"},[D({icon:"shield",label:r?t("dedupeOn"):t("testDedupe"),className:`btn sm ${r?"primary":""}`,onClick:()=>{r=!r,R(r?t("skippedDup"):t("loggedOk")),d()}}),D({icon:"docs",label:t("pipeToDocs"),className:"btn sm",onClick:()=>{const a=o==="tour-bookings"?"tour-dmc":"b2b-quotes",c=new Date().toISOString().slice(0,10),I=g.map(s=>{const b=String(s.from||"").split("@")[1]||"External Partner";return a==="tour-dmc"?{Doc_ID:s.refCode||"VCH-101",Guest_Group:s.subject||"Tour Booking Group",Supplier:b,Email:s.from||"",Service_Details:`${s.subject||"Reservation"} • Drive: ${s.driveArchivePath}`,Meal_Plan:"As Confirmed",Check_In_Date:s.targetDate||c,Settlement:s.extractedAmount||"Confirmed",Ops_Notes:`RFC Message-ID: ${s.msgId} • Piped 100% in browser RAM.`}:{Doc_ID:s.refCode||"INV-101",Client_Name:s.from||"AP Billing Desk",Company:b,Email:s.from||"",Service_Scope:`${s.subject||"Supplier Invoice"} (Drive: ${s.driveArchivePath})`,Subtotal:s.extractedAmount||"USD 0.00",Tax:"Included",Total_Amount:s.extractedAmount||"Verified",Valid_Until:s.targetDate||c,Notes:`RFC Message-ID: ${s.msgId} • Piped 100% in browser RAM.`}});C({targetPluginId:"batch-docs",sourcePluginId:"gmail-logger",rows:I,preset:a}),y("batch-docs",{preset:a})}})])]),v=e("div",{className:"card"},[e("div",{className:"grid-2"},[e("label",{className:"field no-mb"},[e("span",{className:"field-label",text:t("gmailFilter")}),e("input",{className:"input",value:i.gmailQuery,onChange:async a=>{i.gmailQuery=a.target.value,await l()}})]),e("label",{className:"field no-mb"},[e("span",{className:"field-label",text:t("sampleBody")}),e("textarea",{className:"textarea",onChange:async a=>{i.sampleEmails[0].body=a.target.value,await l(),d()}},i.sampleEmails[0]?.body||"")])])]),f=e("div",{className:"card no-mb"},[e("div",{className:"card-title-row"},[e("h2",{className:"card-title",text:t("extractedRows")})]),e("div",{className:"table-wrap"},[e("table",{className:"data-table responsive-cards"},[e("thead",{},[e("tr",{},[e("th",{text:t("thMsgId")}),e("th",{text:t("thRef")}),e("th",{text:t("thAmount")}),e("th",{text:t("thDate")}),e("th",{text:t("thDrivePath")}),e("th",{text:t("thStatus")})])]),e("tbody",{},g.map(a=>{const c=a.status.startsWith("SKIPPED");return e("tr",{},[e("td",{"data-label":t("thMsgId"),className:"nowrap mono-cell",text:a.msgId}),e("td",{"data-label":t("thRef"),className:"nowrap strong-cell",text:a.refCode}),e("td",{"data-label":t("thAmount"),className:"nowrap",text:a.extractedAmount}),e("td",{"data-label":t("thDate"),className:"nowrap",text:a.targetDate}),e("td",{"data-label":t("thDrivePath"),className:"mono-cell",text:a.driveArchivePath}),e("td",{"data-label":t("thStatus"),className:"nowrap"},[e("span",{className:`badge ${c?"amber":"ok"}`,text:c?t("skippedDup"):t("loggedOk")})])])}))])])]);m.append(_,v,f)}d()}export{F as mount};
