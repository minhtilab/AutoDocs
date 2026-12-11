import{e,r as b,p as I,i as _,t as o,s as S,n as f}from"./index-44Yya_9I.js";import{p as y}from"./pipeline-bus-DymWZtV3.js";function E({gmailQuery:d="label:To-Process has:attachment",processedLabel:i="Processed-To-Sheets",driveFolderId:g="PASTE_DRIVE_ARCHIVE_FOLDER_ID",pinCalendar:a=!0}){return`/**
 * MinhTiLab AutoDocs — Quota-Safe Gmail -> Drive YYYY/MM -> Google Sheets -> Google Calendar Bridge (V8)
 * Solves Apps Script's "no incoming email trigger" limitation via 5-min capped polling + Message-ID dedupe.
 */
const GMAIL_BRIDGE_CFG = {
  SEARCH_QUERY: '${d.replace(/'/g,"\\'")}',
  PROCESSED_LABEL_NAME: '${i.replace(/'/g,"\\'")}',
  DRIVE_ARCHIVE_ROOT_ID: '${g}',
  LOG_TAB: 'Gmail_Auto_Ledger',
  MAX_THREADS_PER_RUN: 20, // Protects daily GmailApp quota
  PIN_TO_CALENDAR: ${!!a},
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
}`}const p={"ap-invoices":{id:"ap-invoices",label:{en:"AP Supplier Invoices -> Drive + Sheets + Due Date",vi:"Hóa Đơn Nhà Cung Cấp -> Lưu Drive + Ghi Sheets + Nhắc Hạn"},gmailQuery:"label:To-Process has:attachment (invoice OR receipt OR statement)",processedLabel:"Processed-To-Sheets",driveFolderId:"1AP_Invoices_Archive_DRIVE_FOLDER_ID",pinCalendar:!0,sampleEmails:[{msgId:"193b8a10f4c01",from:"billing@shenzhen-powercore-demo.com",subject:"Invoice #INV-2026-8841 - 50x Dual-Voltage PSU Carton",date:"2026-12-11",attachment:"INV-2026-8841_PowerCore.pdf",body:"Dear Procurement, Attached is Invoice #INV-2026-8841. Total Amount: USD 2,100.00. Payment Due: 2026-12-25. Wire details enclosed."},{msgId:"193b8a10f4c02",from:"accounts@aluframe-uk-demo.co.uk",subject:"Statement & Tax Invoice #UK-4092 - Manchester Delivery",date:"2026-12-11",attachment:"AluFrame_UK-4092.pdf",body:"Hi Operations, Total Amount: GBP 1,360.00 for 20x Aluminum Frames. Due Date: 2026-12-29."}]},"tour-bookings":{id:"tour-bookings",label:{en:"OTA / Agent Tour Bookings -> Master Sheet + Calendar",vi:"Email Đặt Tour / OTA -> Master Sheet + Lịch Khởi Hành"},gmailQuery:'label:Tour-Inbox ("Booking Confirmed" OR "New Reservation" OR "Rooming List")',processedLabel:"Logged-To-MasterSheet",driveFolderId:"1Tour_Bookings_Vouchers_DRIVE_FOLDER_ID",pinCalendar:!0,sampleEmails:[{msgId:"193c9920a1b11",from:"partner-bookings@viator-ota-demo.com",subject:"Booking Confirmed #BR-775102 - Ha Long & Ninh Binh 3D2N (06 Pax)",date:"2026-12-11",attachment:"Manifest_BR-775102.pdf",body:"New Reservation #BR-775102. Lead Traveler: Sophie Laurent (6 Pax). Total Amount: USD 1,980.00. Departure Date: 2027-01-19."},{msgId:"193c9920a1b12",from:"outbound@sydneytravelgroup-demo.com.au",subject:"New Reservation #AU-5521 - Da Nang & Hoi An Private Family Tour",date:"2026-12-11",attachment:"Rooming_List_AU-5521.xlsx",body:"Hi Inbound Team, Please confirm land package #AU-5521. Total Amount: USD 3,450.00. Arrival / Due Date: 2027-01-24."}]}};function R(d,i=new Set){const g=[];for(const a of d){const s=i.has(a.msgId),r=a.subject.match(/#([A-Z0-9-]+)/i)||a.body.match(/#([A-Z0-9-]+)/i),m=a.body.match(/(?:USD|GBP|EUR|AUD|\$)\s?[\d,]+(?:\.\d{2})?/i),n=a.body.match(/202\d-\d{2}-\d{2}/),u=(a.date||"2026-12").slice(0,7).replace("-","/");g.push({msgId:a.msgId,from:a.from,refCode:r?r[1]:"AUTO-REF",extractedAmount:m?m[0]:"N/A",targetDate:n?n[0]:a.date,driveArchivePath:a.attachment?`/${u}/${a.attachment}`:"(No Attachment)",status:s?"SKIPPED_DUPLICATE_MSG_ID":"LOGGED_TO_SHEETS_&_CALENDAR"})}return g}async function G(d,i){let a=p[i.session?.preset]?i.session.preset:p[i.params?.preset]?i.params.preset:"ap-invoices",s=i.session?.data?.gmailQuery?structuredClone(i.session.data):structuredClone(p[a]),r=!1;async function m(){await i.saveSessionData(s,{preset:a})}function n(){if(d.innerHTML="",i.mode==="script"){const t=e("div",{className:"card"},[e("div",{className:"grid-2"},[e("div",{className:"field",style:"margin:0;"},[e("label",{text:"Drive Archive Folder ID"}),e("input",{className:"input",value:s.driveFolderId,onChange:async l=>{s.driveFolderId=l.target.value,await m(),n()}})]),e("div",{className:"field",style:"margin:0;"},[e("label",{text:"Processed Gmail Label"}),e("input",{className:"input",value:s.processedLabel,onChange:async l=>{s.processedLabel=l.target.value,await m(),n()}})])])]);d.append(t,b({filename:"Gmail_To_Drive_Sheets_Calendar_Poller.gs",code:E(s),instructions:[{en:'Create a Gmail Filter applying label "To-Process" to incoming invoices/bookings, then paste this script into Google Sheets.',vi:'Tạo Bộ lọc Gmail gắn nhãn "To-Process" cho hóa đơn/booking đến, rồi dán mã này vào Google Sheets.'},{en:"Run install5MinGmailPoller() once -> polls every 5 mins, skips duplicate Message_IDs, files PDFs by YYYY-MM, and pins Calendar.",vi:"Chạy install5MinGmailPoller() 1 lần -> quét 5 phút/lần, chặn ghi trùng Message_ID, lưu PDF theo Năm-Tháng và ghim Calendar."}]}));return}const u=r?new Set([s.sampleEmails[0]?.msgId]):new Set,h=R(s.sampleEmails,u),D=e("div",{className:"toolbar-bar","data-webmcp-tool":"gmail_to_sheets_drive_logger"},[e("div",{className:"seg-switch"},Object.values(p).map(t=>e("button",{type:"button",className:`seg-btn ${a===t.id?"active":""}`,text:I(t.label),onClick:()=>i.setPresetParam(t.id)}))),e("div",{className:"btn-row"},[_({icon:"shield",label:r?o("dedupeOn"):o("testDedupe"),className:`btn sm ${r?"primary":""}`,onClick:()=>{r=!r,S(r?o("skippedDup"):o("loggedOk")),n()}}),_({icon:"docs",label:o("pipeToDocs"),className:"btn sm",onClick:()=>{const t=a==="tour-bookings"?"tour-dmc":"b2b-quotes",l=h.map(c=>({Doc_ID:c.refCode||"GMAIL-101",Client_Or_Group:c.sender||"Gmail Extracted Sender",Company_Or_Partner:c.subject||"Gmail Auto-Logger",Service_Or_Scope:`Drive Archive: ${c.driveArchivePath}`,Date_Range:c.targetDate||new Date().toISOString().slice(0,10),Total_Or_Payment:c.extractedAmount||"Verified",Email:c.sender||"",Special_Notes:`RFC Message-ID: ${c.msgId} • Piped 100% in browser RAM.`}));y({targetPluginId:"batch-docs",sourcePluginId:"gmail-logger",rows:l,preset:t}),f("batch-docs",{preset:t})}})])]),A=e("div",{className:"card"},[e("div",{className:"grid-2"},[e("div",{className:"field",style:"margin:0;"},[e("label",{text:o("gmailFilter")}),e("input",{className:"input",value:s.gmailQuery,onChange:async t=>{s.gmailQuery=t.target.value,await m()}})]),e("div",{className:"field",style:"margin:0;"},[e("label",{text:o("sampleBody")}),e("textarea",{className:"textarea",onChange:async t=>{s.sampleEmails[0].body=t.target.value,await m(),n()}},s.sampleEmails[0]?.body||"")])])]),v=e("div",{className:"card",style:"margin-bottom:0;"},[e("div",{className:"card-title-row"},[e("span",{className:"card-title",text:o("extractedRows")})]),e("div",{className:"table-wrap"},[e("table",{className:"data-table responsive-cards"},[e("thead",{},[e("tr",{},[e("th",{text:"Msg ID"}),e("th",{text:"Ref"}),e("th",{text:"Amount"}),e("th",{text:"Date"}),e("th",{text:"Drive Path"}),e("th",{text:"Status"})])]),e("tbody",{},h.map(t=>{const l=t.status.startsWith("SKIPPED");return e("tr",{},[e("td",{"data-label":"Msg ID",className:"nowrap",style:"font-family:var(--font-mono);",text:t.msgId}),e("td",{"data-label":"Ref",className:"nowrap",style:"font-weight:600;",text:t.refCode}),e("td",{"data-label":"Amount",className:"nowrap",text:t.extractedAmount}),e("td",{"data-label":"Date",className:"nowrap",text:t.targetDate}),e("td",{"data-label":"Drive Path",style:"font-family:var(--font-mono);",text:t.driveArchivePath}),e("td",{"data-label":"Status",className:"nowrap"},[e("span",{className:`badge ${l?"amber":"ok"}`,text:l?o("skippedDup"):o("loggedOk")})])])}))])])]);d.append(D,A,v)}n()}export{G as mount};
