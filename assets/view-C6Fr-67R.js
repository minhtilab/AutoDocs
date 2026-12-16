const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/spreadsheet-io-DPP7De1c.js","assets/vendor-exceljs-C2htXfPu.js","assets/vendor-dexie-vXILsiOq.js","assets/vendor-ooxml-zip-B3sDh7kS.js","assets/index-Dat7aFzF.js","assets/index-R09x6-GU.css","assets/docx-engine-BUKXaMY7.js","assets/vendor-docx-n39onCwa.js"])))=>i.map(i=>d[i]);
import{e,i as B,a as x,t as r,b as S,f as L,c as k,s as y,j as w,d as O,r as M,p as V,g as F,_ as N,h as P}from"./index-Dat7aFzF.js";import{c as H}from"./pipeline-bus-DymWZtV3.js";import"./vendor-dexie-vXILsiOq.js";const $=new Set(["Service_Scope","Service_Details","Notes","Ops_Notes"]);function G(t){const s=t.Client_Name||t.Guest_Group||"",n=t.Company||t.Supplier||"",c=t.Service_Scope||t.Service_Details||"",i=t.Total_Amount||t.Settlement||"";return k({to:t.Email||"",subject:`[${t.Doc_ID||"Doc"}] ${n||s}`,body:`Dear ${s||"Partner"},

Please review ${t.Doc_ID||""} (${c}).
Amount / Status: ${i}

Best regards,`})}function U(t,s={}){const n=typeof document<"u"?document.getElementById("print-root"):null;if(!n)return;const c=e("tbody",{},Object.entries(t).filter(([i])=>B(i)).map(([i,a])=>e("tr",{},[e("th",{text:i.replace(/_/g," ")}),e("td",{text:String(a??"")})])));n.replaceChildren(e("div",{className:"print-doc"},[e("h1",{text:s.docHeading||"OFFICIAL DOCUMENT"}),e("div",{className:"print-meta"},[`${s.issuer||"MinhTiLab AutoDocs"} • Reference: `,e("strong",{text:String(t.Doc_ID??"")})]),e("table",{},[c]),e("p",{className:"print-sig",text:"Authorized Signature / Confirmation Stamp: ____________________________"})])),typeof window<"u"&&typeof window.print=="function"&&window.print()}function j({row:t,meta:s,onLiveFieldInput:n,onFieldCommit:c}){if(!t)return e("div");const i=Object.entries(t).filter(([l])=>B(l)),a=e("div",{className:"paper-docid",text:t.Doc_ID||""}),p=e("a",{className:"btn sm primary",href:G(t),target:"_blank",rel:"noopener noreferrer"},[x("mail",13),e("span",{text:r("gmailDraft")})]);function g(l,u){t[l]=u,l==="Doc_ID"&&(a.textContent=u),p.setAttribute("href",G(t)),n?.(l,u)}return e("div",{className:"card no-mb"},[e("div",{className:"card-title-row"},[e("h2",{className:"card-title",text:r("liveSheet")}),e("div",{className:"btn-row"},[S({icon:"printer",label:r("printPdf"),className:"btn sm",onClick:()=>U(t,s)}),p])]),e("div",{className:"paper-sheet"},[e("div",{className:"paper-head"},[e("div",{},[e("div",{className:"paper-heading",text:s.docHeading}),e("div",{className:"paper-issuer",text:s.issuer})]),a]),e("div",{className:"paper-grid"},i.map(([l,u])=>{const D=$.has(l)||String(u||"").length>36;return e("label",{className:`paper-field ${D?"full-span":""}`},[e("span",{className:"paper-field-label",text:L(l)}),D?e("textarea",{rows:2,onInput:h=>g(l,h.target.value),onChange:()=>c?.()},String(u??"")):e("input",{value:u??"",onInput:h=>g(l,h.target.value),onChange:()=>c?.()})])}))])])}const C={"b2b-quotes":{id:"b2b-quotes",label:{en:"B2B Quotes (4)",vi:"Báo Giá B2B (4)"},docHeading:"COMMERCIAL QUOTATION & AGREEMENT",issuer:"MinhTiLab Operations Division",summaryCols:["Doc_ID","Client_Name","Company","Total_Amount"],rows:[{Doc_ID:"QT-104",Client_Name:"Oliver Bennett",Company:"Apex Fulfilment UK",Email:"o.bennett@apexfulfilment-demo.co.uk",Service_Scope:"3-Warehouse Kit BOM Sync + Automated Supplier PO Pipeline",Subtotal:"GBP 1,850.00",Tax:"GBP 0.00",Total_Amount:"GBP 1,850.00",Valid_Until:"2026-12-28",Notes:"Includes Google Sheets LockService ledger + 30-day warranty."},{Doc_ID:"QT-105",Client_Name:"Claire Reynolds",Company:"Pacific ColdChain AU",Email:"claire.r@pacificcoldchain-demo.com.au",Service_Scope:"Automated AP Invoice Parser (Gmail PDF to Drive + Sheets)",Subtotal:"AUD 2,400.00",Tax:"AUD 0.00",Total_Amount:"AUD 2,400.00",Valid_Until:"2026-12-30",Notes:"Delivery in 5 business days; zero third-party SaaS fees."},{Doc_ID:"QT-106",Client_Name:"Markus Weber",Company:"Nordic Precision GmbH",Email:"m.weber@nordicprecision-demo.de",Service_Scope:"Multi-Vendor RFQ Dispatch & Price Discrepancy Audit",Subtotal:"EUR 1,450.00",Tax:"EUR 0.00",Total_Amount:"EUR 1,450.00",Valid_Until:"2026-12-29",Notes:"100% hosted inside client Google Workspace tenant."},{Doc_ID:"QT-107",Client_Name:"Tran Minh Khoa",Company:"Saigon Precision Co.",Email:"khoa.tran@sgprecision-demo.vn",Service_Scope:"He thong Tron Bao Gia Hang Loat + Nhac Cong No Gmail",Subtotal:"18,000,000 VND",Tax:"1,440,000 VND (8%)",Total_Amount:"19,440,000 VND",Valid_Until:"2026-12-26",Notes:"Ban giao ma nguon Google Apps Script + huong dan noi bo."}]},"tour-dmc":{id:"tour-dmc",label:{en:"Tour Vouchers (4)",vi:"Voucher Tour DMC (4)"},docHeading:"OFFICIAL DMC RESERVATION VOUCHER",issuer:"MinhTiLab Inbound Tour Desk (tour.minhtilab.com)",summaryCols:["Doc_ID","Guest_Group","Supplier","Settlement"],rows:[{Doc_ID:"VCH-8821",Guest_Group:"Dupont Family (08 Pax)",Supplier:"Ha Long Emerald Cruise",Email:"rsvn@emeraldhalong-demo.vn",Service_Details:"04x Deluxe Balcony Twin Cabins • 2D1N + Kayaking",Meal_Plan:"Full Board (B/L/D)",Check_In_Date:"2027-01-14",Settlement:"Prepaid by DMC",Ops_Notes:"4 Twin rooms. 2 vegetarian (no shellfish). Pier pickup 11:45."},{Doc_ID:"VCH-8822",Guest_Group:"Dupont Family (08 Pax)",Supplier:"Trang An Limousine",Email:"dispatch@tranganlimo-demo.vn",Service_Details:"16-Seater DCar: Ha Long Pier to Ninh Binh to Noi Bai",Meal_Plan:"Water & Cold Towels",Check_In_Date:"2027-01-15",Settlement:"DMC Monthly Ledger",Ops_Notes:'English-speaking driver with welcome board "DUPONT GROUP".'},{Doc_ID:"VCH-8904",Guest_Group:"Morrison Couple (02 Pax)",Supplier:"Hoi An Heritage Resort",Email:"booking@hoianheritage-demo.vn",Service_Details:"01x Riverfront Suite Double • 3 Nights Honeymoon",Meal_Plan:"Daily Breakfast",Check_In_Date:"2027-01-18",Settlement:"Prepaid by DMC",Ops_Notes:"Flight VN183 lands 14:10. Complimentary honeymoon bed setup."},{Doc_ID:"VCH-8910",Guest_Group:"Takahashi Corp (14 Pax)",Supplier:"Hanoi Guide Pool",Email:"guides@northdmc-demo.vn",Service_Details:"Senior English/Japanese Guide • Hanoi City & Food Tour",Meal_Plan:"Guide Per Diem Included",Check_In_Date:"2027-01-21",Settlement:"Direct Payout",Ops_Notes:"Meet group at Sofitel Legend lobby 08:15 sharp with mic kit."}]}};function K({rows:t,selectedIdx:s,summaryCols:n,customTemplateName:c,onSelect:i,onDeleteRow:a,onUndoRow:p}){const[g,l,u,D]=t.length&&t[0][n[1]]!==void 0?n:Object.keys(t[0]||{}),h={},f=e("div",{className:"record-list"},t.map((m,_)=>{const E=e("span",{className:"record-id",text:m[g]||"—"}),T=e("span",{className:"badge",text:m[D]||"—"}),v=e("div",{className:"record-party",text:m[l]||"—"}),A=e("div",{className:"record-partner",text:m[u]||""});return _===s&&(h[g]=E,h[D]=T,h[l]=v,h[u]=A),e("div",{className:`record-row ${_===s?"active":""}`},[e("button",{type:"button",className:"record-select-btn",onClick:()=>i(_)},[e("div",{className:"record-top"},[E,T]),v,A]),t.length>1?S({icon:"trash",ariaLabel:`${r("deleteItem")}: ${m[g]||_+1}`,title:r("deleteItem"),className:"btn sm ghost",size:12,onClick:async o=>{o.stopPropagation();const d=structuredClone(t[_]);await a(_),y(r("deletedToast"),{label:r("undoBtn"),onClick:()=>p(_,d)})}}):null])}));return{card:e("div",{className:"card no-mb"},[e("div",{className:"card-title-row"},[e("h2",{className:"card-title",text:`${r("recordsList")} (${t.length})`}),c?e("span",{className:"badge ok",text:c}):null]),c?e("p",{className:"record-partner",text:r("tplHint")}):null,f]),activeDomRefs:h}}const Q=["https://www.googleapis.com/auth/spreadsheets.currentonly","https://www.googleapis.com/auth/documents","https://www.googleapis.com/auth/drive","https://www.googleapis.com/auth/gmail.compose","https://www.googleapis.com/auth/calendar.events"];function W({sheetName:t="Quotes_Vouchers",docTemplateId:s="PASTE_GOOGLE_DOC_TEMPLATE_ID_HERE",rootFolderId:n="PASTE_GOOGLE_DRIVE_FOLDER_ID_HERE",createCalendarPin:c=!0}){const i=w(t),a=w(O(s,"PASTE_GOOGLE_DOC_TEMPLATE_ID_HERE")),p=w(O(n,"PASTE_GOOGLE_DRIVE_FOLDER_ID_HERE"));return`/**
 * MinhTiLab AutoDocs — Google Ecosystem Bridge (V8 Runtime)
 * Connects: Google Sheets -> Google Docs Template -> Drive Client Folder PDF -> Gmail Draft -> Google Calendar
 * Zero Third-Party Server: Runs 100% inside your own Google Workspace account.
 */
const CFG = {
  SHEET_NAME: ${i},
  DOC_TEMPLATE_ID: ${a},
  ROOT_DRIVE_FOLDER_ID: ${p},
  CREATE_CALENDAR_EVENT: ${!!c},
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
}`}function X(t){const s=e("div"),n=e("div");function c(){n.replaceChildren(M({filename:"AutoDocs_Sheets_Docs_Gmail_Calendar.gs",code:W(t),scopes:Q,instructions:[{en:"Open your Google Sheet -> Extensions -> Apps Script, paste this code, and click Save.",vi:"Mở Google Sheet của bạn -> Extensions -> Apps Script, dán bộ mã này vào và bấm Save."},{en:'Reload the Sheet -> click menu "MinhTiLab AutoDocs" -> creates per-client Drive PDFs, Gmail Drafts with attachments, and Calendar pins.',vi:'Tải lại Sheet -> bấm menu "MinhTiLab AutoDocs" -> tự xuất PDF lưu đúng folder khách trên Drive, tạo Gmail Draft đính kèm PDF và ghim lịch Calendar.'}]}))}const i=e("div",{className:"card"},[e("div",{className:"grid-3"},[e("label",{className:"field no-mb"},[e("span",{className:"field-label",text:r("sheetTabLabel")}),e("input",{className:"input",value:t.sheetName,onInput:a=>{t.sheetName=a.target.value,c()}})]),e("label",{className:"field no-mb"},[e("span",{className:"field-label",text:r("docTplIdLabel")}),e("input",{className:"input",value:t.docTemplateId,onInput:a=>{t.docTemplateId=a.target.value,c()}})]),e("label",{className:"field no-mb"},[e("span",{className:"field-label",text:r("rootFolderIdLabel")}),e("input",{className:"input",value:t.rootFolderId,onInput:a=>{t.rootFolderId=a.target.value,c()}})])])]);return c(),s.append(i,n),s}async function J(t,s){const n=H("batch-docs");let i=n?.preset&&C[n.preset]?n.preset:C[s.session?.preset]?s.session.preset:C[s.params?.preset]?s.params.preset:"b2b-quotes",a=n?.rows?.length?structuredClone(n.rows):Array.isArray(s.session?.data?.rows)?structuredClone(s.session.data.rows):structuredClone(C[i].rows),p=0,g=null,l="",u=!1,D=null;const h={sheetName:"Quotes_Vouchers",docTemplateId:"1AbCdEfGhIjKlMnOpQrStUvWxYz_DOC_TEMPLATE_ID",rootFolderId:"1ZyXwVuTsRqPoNmLkJiHgFeDcBa_DRIVE_FOLDER_ID",createCalendarPin:!0};async function f(){await s.saveSessionData({rows:a},{preset:i})}function R(){D&&clearTimeout(D),D=setTimeout(()=>{f()},260)}n?.rows?.length&&(await f(),y(`${r("pipedToast")} (${n.rows.length})`));function m(){if(t.replaceChildren(),s.mode==="script"){t.appendChild(X(h));return}const _=C[i];p>=a.length&&(p=Math.max(0,a.length-1));const E=e("div",{className:"toolbar-bar","data-webmcp-tool":"batch_docx_pdf_generator"},[e("div",{className:"seg-switch"},Object.values(C).map(o=>e("button",{type:"button",className:`seg-btn ${i===o.id?"active":""}`,text:V(o.label),onClick:()=>s.setPresetParam(o.id)}))),e("div",{className:"btn-row"},[F({label:r("importExcel"),accept:".xlsx,.csv",onFile:async o=>{const{parseSpreadsheetBuffer:d}=await N(async()=>{const{parseSpreadsheetBuffer:I}=await import("./spreadsheet-io-DPP7De1c.js");return{parseSpreadsheetBuffer:I}},__vite__mapDeps([0,1,2,3,4,5])),b=await d(await o.arrayBuffer(),o.name);b.length&&(a=b,p=0,await f(),y(`${b.length} rows loaded.`),m())}}),F({icon:"docs",label:l||r("wordTpl"),accept:".docx",onFile:async o=>{const d=await o.arrayBuffer(),{validateCustomDocxTemplate:b}=await N(async()=>{const{validateCustomDocxTemplate:I}=await import("./docx-engine-BUKXaMY7.js");return{validateCustomDocxTemplate:I}},__vite__mapDeps([6,7,2,3,1,4,5,0]));b(d),g=d,l=o.name,y(`Template: ${o.name}`),m()}}),l?S({icon:"close",ariaLabel:r("clearTpl"),title:r("clearTpl"),className:"btn sm ghost",onClick:()=>{g=null,l="",m()}}):null,S({icon:"plus",label:r("addRow"),className:"btn sm",onClick:async()=>{const o={};Object.keys(a[0]||_.rows[0]).forEach(d=>{o[d]=""}),o.Doc_ID=`DOC-${a.length+1}`,a.push(o),p=a.length-1,await f(),m()}})]),e("div",{className:"btn-row"},[S({icon:"download",label:".XLSX",title:r("sampleXlsx"),className:"btn sm ghost",onClick:async()=>{const{exportRowsToXlsxBuffer:o}=await N(async()=>{const{exportRowsToXlsxBuffer:d}=await import("./spreadsheet-io-DPP7De1c.js");return{exportRowsToXlsxBuffer:d}},__vite__mapDeps([0,1,2,3,4,5]));P(new Blob([await o(a,"Data")]),`${i}.xlsx`)}}),S({icon:"download",label:".DOCX",title:r("starterDocx"),className:"btn sm ghost",onClick:async()=>{const{buildStarterTemplateDocxBlob:o}=await N(async()=>{const{buildStarterTemplateDocxBlob:d}=await import("./docx-engine-BUKXaMY7.js");return{buildStarterTemplateDocxBlob:d}},__vite__mapDeps([6,7,2,3,1,4,5,0]));P(await o(),"Template.docx")}}),S({icon:"download",label:`${r("exportZip")} (${a.length})`,className:"btn sm primary",disabled:u,onClick:async()=>{if(!u){u=!0;try{const{generateBatchDocxZip:o}=await N(async()=>{const{generateBatchDocxZip:b}=await import("./docx-engine-BUKXaMY7.js");return{generateBatchDocxZip:b}},__vite__mapDeps([6,7,2,3,1,4,5,0])),d=await o({rows:a,customTemplateBuffer:g,meta:_});P(d,`MinhTiLab_${i}_${a.length}.zip`),y(`Exported ${a.length} .docx files!`)}catch(o){y(o?.message||"Export failed.")}finally{u=!1}}}})])]),{card:T,activeDomRefs:v}=K({rows:a,selectedIdx:p,summaryCols:_.summaryCols,customTemplateName:l,onSelect:o=>{p=o,m()},onDeleteRow:async o=>{a.splice(o,1),p>=a.length&&(p=a.length-1),await f(),m()},onUndoRow:async(o,d)=>{a.splice(Math.min(o,a.length),0,d),p=Math.min(o,a.length-1),await f(),m()}}),A=j({row:a[p],meta:_,onLiveFieldInput:(o,d)=>{v[o]&&(v[o].textContent=d||"—"),R()},onFieldCommit:()=>f()});t.append(E,e("div",{className:"split-studio"},[T,A]))}return m(),()=>{D&&clearTimeout(D)}}export{J as mount};
