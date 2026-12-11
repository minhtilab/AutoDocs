import{e,t as n,r as S,p as f,i as g,s as T}from"./index-44Yya_9I.js";function w({portalTitle:s="Timed Assessment Portal",durationMinutes:i=60,targetFileId:l="PASTE_DRIVE_FILE_ID",lockCopyDownload:o=!0,folderBlueprint:t=[]}){const r=JSON.stringify(t);return`/**
 * MinhTiLab AutoDocs — Timed Google Drive Gatekeeper & Client Folder Builder (V8)
 * Runs 100% on YOUR Google Drive & Google Sheets (0 exam files ever stored on external websites).
 * Uses Drive REST API v3 via ScriptApp.getOAuthToken() to block Viewer Download/Print/Copy automatically.
 */
const GATE_CFG = {
  PORTAL_TITLE: '${s.replace(/'/g,"\\'")}',
  DURATION_MINUTES: ${Number(i)},
  TARGET_FILE_ID: '${l}',
  LOCK_COPY_DOWNLOAD: ${!!o},
  LOG_TAB: 'Access_Sessions',
  ONBOARDING_SUBFOLDERS: ${r},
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
}`}const p={"tvt-exam":{id:"tvt-exam",label:{en:"TVT Exam (60m)",vi:"Đề Thi TVT (60p)"},portalTitle:"Timed Localization Assessment (60m)",durationMinutes:60,targetFileId:"1ExamPacket_SourceVideo_Brief_DRIVE_ID",candidateEmail:"linguist.5917@candidate-demo.com",sampleClient:"TVT_Candidate_5917",lockCopyDownload:!0,folderBlueprint:["01_Source_Media_ReadOnly","02_Style_Guide_TTSG","03_Candidate_Submission"]},"nda-onboarding":{id:"nda-onboarding",label:{en:"NDA Bid Room (120m)",vi:"Phòng Thầu NDA (120p)"},portalTitle:"Confidential RFP & NDA Data Room",durationMinutes:120,targetFileId:"1Confidential_RFP_Pricing_DRIVE_ID",candidateEmail:"estimator@pacific-logistics-demo.com.au",sampleClient:"Pacific_Logistics_AU",lockCopyDownload:!0,folderBlueprint:["01_Signed_NDA_&_Contracts","02_Project_Briefs","03_Deliverables_QC","04_Invoices"]}};function m({candidateEmail:s,durationMinutes:i,lockCopyDownload:l,targetFileId:o}){const t=Date.now(),r=t+Number(i)*60*1e3;return{sessionId:"GATE-"+Math.random().toString(36).slice(2,8).toUpperCase(),candidateEmail:s,targetFileId:o,durationMinutes:Number(i),lockCopyDownload:!!l,status:"ACTIVE_VIEWER_GRANTED",startedIso:new Date(t).toISOString().slice(0,19).replace("T"," "),expiresIso:new Date(r).toISOString().slice(0,19).replace("T"," "),remainingSeconds:Number(i)*60,auditEvents:[`[${new Date(t).toTimeString().slice(0,8)}] Drive API v3 PATCH copyRequiresWriterPermission=${!!l}`,`[${new Date(t).toTimeString().slice(0,8)}] DriveApp.addViewer("${s}") executed`,`[${new Date(t).toTimeString().slice(0,8)}] 1-minute precision expiry trigger armed for +${i}m`]}}function D(s){const i=new Date().toTimeString().slice(0,8);return{...s,status:"EXPIRED_ACCESS_REVOKED",remainingSeconds:0,auditEvents:[`[${i}] Expiry reached -> DriveApp.removeViewer("${s.candidateEmail}") executed`,`[${i}] Sheet Audit Row updated: COMPLETED / LOCKED`,...s.auditEvents]}}function h(s,i=[]){const l=new Date().toISOString().slice(0,7),o=String(s).replace(/[^a-zA-Z0-9_-]+/g,"_"),t=`${l}_${o}`;return i.map(r=>`${t}/${r}/`)}async function C(s,i){let o=p[i.session?.preset]?i.session.preset:p[i.params?.preset]?i.params.preset:"tvt-exam",t=i.session?.data?.portalTitle?structuredClone(i.session.data):structuredClone(p[o]),r=m(t);async function d(){await i.saveSessionData(t,{preset:o})}function c(){if(s.innerHTML="",i.mode==="script"){const a=e("div",{className:"card"},[e("div",{className:"field",style:"margin:0;"},[e("label",{text:n("driveFileId")}),e("input",{className:"input",value:t.targetFileId,onChange:async E=>{t.targetFileId=E.target.value,await d(),c()}})])]);s.append(a,S({filename:"Timed_Drive_Gatekeeper_WebApp.gs",code:w(t),instructions:[{en:"Open Google Sheet -> Extensions -> Apps Script -> paste code and run setupGatekeeperTriggers() once.",vi:"Mở Google Sheet -> Extensions -> Apps Script -> dán mã và chạy hàm setupGatekeeperTriggers() 1 lần."},{en:"Deploy as Web App. Drive API v3 blocks Download/Copy and revokes Viewer access automatically when time expires.",vi:"Bấm Deploy -> Web App. Drive API v3 tự khóa Download/Copy và tự thu quyền chính xác từng phút."}]}));return}const _=e("div",{className:"toolbar-bar"},[e("div",{className:"seg-switch"},Object.values(p).map(a=>e("button",{type:"button",className:`seg-btn ${o===a.id?"active":""}`,text:f(a.label),onClick:()=>i.setPresetParam(a.id)}))),e("div",{className:"btn-row"},[g({icon:"play",label:n("simStart"),className:"btn sm primary",onClick:()=>{r=m(t),T(`${t.durationMinutes}m window started`),c()}}),g({icon:"refresh",label:n("simExpire"),className:"btn sm",onClick:()=>{r=D(r),T(n("revokedAccess")),c()}})])]),v=e("div",{className:"card"},[e("div",{className:"grid-3"},[e("div",{className:"field",style:"margin:0;"},[e("label",{text:n("portalName")}),e("input",{className:"input",value:t.portalTitle,onChange:async a=>{t.portalTitle=a.target.value,await d()}})]),e("div",{className:"field",style:"margin:0;"},[e("label",{text:n("windowMins")}),e("select",{className:"select",onChange:async a=>{t.durationMinutes=Number(a.target.value),r=m(t),await d(),c()}},[30,60,90,120,240].map(a=>e("option",{value:a,selected:t.durationMinutes===a,text:`${a} min`})))]),e("div",{className:"field",style:"margin:0;"},[e("label",{text:n("recipient")}),e("input",{className:"input",value:t.candidateEmail,onChange:async a=>{t.candidateEmail=a.target.value,r=m(t),await d(),c()}})])])]),u=r.status==="ACTIVE_VIEWER_GRANTED",A=e("div",{className:"grid-2"},[e("div",{className:"card",style:"margin-bottom:0;"},[e("div",{className:"card-title-row"},[e("span",{className:"card-title",text:r.sessionId}),e("span",{className:`badge ${u?"ok":"rose"}`,text:u?n("activeAccess"):n("revokedAccess")})]),e("pre",{className:"code-box wrap-lines",style:"max-height:170px;",text:r.auditEvents.join(`
`)})]),e("div",{className:"card",style:"margin-bottom:0;"},[e("div",{className:"card-title-row"},[e("span",{className:"card-title",text:n("folderTree")})]),e("div",{className:"field"},[e("label",{text:n("clientName")}),e("input",{className:"input",value:t.sampleClient||"TVT_Candidate_5917",onChange:async a=>{t.sampleClient=a.target.value,await d(),c()}})]),e("pre",{className:"code-box wrap-lines",style:"max-height:120px;",text:h(t.sampleClient||"TVT_Candidate_5917",t.folderBlueprint).join(`
`)})])]);s.append(_,v,A)}c()}export{C as mount};
