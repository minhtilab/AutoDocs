import{j as f,d as C,e,t as n,r as N,p as b,b as S,s as v}from"./index-Dat7aFzF.js";import"./vendor-dexie-vXILsiOq.js";const k=["https://www.googleapis.com/auth/spreadsheets.currentonly","https://www.googleapis.com/auth/drive","https://www.googleapis.com/auth/script.external_request","https://www.googleapis.com/auth/script.scriptapp"];function y({portalTitle:s="Timed Assessment Portal",durationMinutes:i=60,targetFileId:l="PASTE_DRIVE_FILE_ID",lockCopyDownload:o=!0,folderBlueprint:t=[]}){const a=f(s),d=Math.max(5,Math.min(1440,Number(i)||60)),m=f(C(l,"PASTE_DRIVE_FILE_ID")),p=JSON.stringify((Array.isArray(t)?t:[]).map(T=>String(T).slice(0,64))).replace(/</g,"\\u003c");return`/**
 * MinhTiLab AutoDocs — Timed Google Drive Gatekeeper & Client Folder Builder (V8)
 * Security Architecture (v6.1):
 * - Token-gated POST activation prevents unauthenticated grants & GET link-unfurler slot lockouts.
 * - Fail-closed Drive API v3 copyRequiresWriterPermission PATCH (?supportsAllDrives=true).
 * - LockService-synchronized 1-min sweeper retries transient Drive errors instead of failing open.
 */
const GATE_CFG = {
  PORTAL_TITLE: ${a},
  DURATION_MINUTES: ${d},
  TARGET_FILE_ID: ${m},
  LOCK_COPY_DOWNLOAD: ${!!o},
  LOG_TAB: 'Access_Sessions',
  ONBOARDING_SUBFOLDERS: ${p},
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
}`}const u={"tvt-exam":{id:"tvt-exam",label:{en:"TVT Exam (60m)",vi:"Đề Thi TVT (60p)"},portalTitle:"Timed Localization Assessment (60m)",durationMinutes:60,targetFileId:"1ExamPacket_SourceVideo_Brief_DRIVE_ID",candidateEmail:"linguist.5917@candidate-demo.com",sampleClient:"TVT_Candidate_5917",lockCopyDownload:!0,folderBlueprint:["01_Source_Media_ReadOnly","02_Style_Guide_TTSG","03_Candidate_Submission"]},"nda-onboarding":{id:"nda-onboarding",label:{en:"NDA Bid Room (120m)",vi:"Phòng Thầu NDA (120p)"},portalTitle:"Confidential RFP & NDA Data Room",durationMinutes:120,targetFileId:"1Confidential_RFP_Pricing_DRIVE_ID",candidateEmail:"estimator@pacific-logistics-demo.com.au",sampleClient:"Pacific_Logistics_AU",lockCopyDownload:!0,folderBlueprint:["01_Signed_NDA_&_Contracts","02_Project_Briefs","03_Deliverables_QC","04_Invoices"]}};function g({candidateEmail:s,durationMinutes:i,lockCopyDownload:l,targetFileId:o}){const t=Date.now(),a=t+Number(i)*60*1e3;return{sessionId:"GATE-"+Math.random().toString(36).slice(2,8).toUpperCase(),candidateEmail:s,targetFileId:o,durationMinutes:Number(i),lockCopyDownload:!!l,status:"ACTIVE_VIEWER_GRANTED",startedIso:new Date(t).toISOString().slice(0,19).replace("T"," "),expiresIso:new Date(a).toISOString().slice(0,19).replace("T"," "),remainingSeconds:Number(i)*60,auditEvents:[`[${new Date(t).toTimeString().slice(0,8)}] Drive API v3 PATCH copyRequiresWriterPermission=${!!l}`,`[${new Date(t).toTimeString().slice(0,8)}] DriveApp.addViewer("${s}") executed`,`[${new Date(t).toTimeString().slice(0,8)}] 1-minute precision expiry trigger armed for +${i}m`]}}function h(s){const i=new Date().toTimeString().slice(0,8);return{...s,status:"EXPIRED_ACCESS_REVOKED",remainingSeconds:0,auditEvents:[`[${i}] Expiry reached -> DriveApp.removeViewer("${s.candidateEmail}") executed`,`[${i}] Sheet Audit Row updated: COMPLETED / LOCKED`,...s.auditEvents]}}function R(s,i=[]){const l=new Date().toISOString().slice(0,7),o=String(s).replace(/[^a-zA-Z0-9_-]+/g,"_"),t=`${l}_${o}`;return i.map(a=>`${t}/${a}/`)}function E(s){const i=Math.max(0,Math.floor(Number(s)||0)),l=String(Math.floor(i/60)).padStart(2,"0"),o=String(i%60).padStart(2,"0");return`${l}:${o}`}async function O(s,i){let o=u[i.session?.preset]?i.session.preset:u[i.params?.preset]?i.params.preset:"tvt-exam",t=i.session?.data?.portalTitle?structuredClone(i.session.data):structuredClone(u[o]),a=g(t),d=null,m=null;async function p(){await i.saveSessionData(t,{preset:o})}function T(){d&&clearInterval(d),d=setInterval(()=>{if(a.status==="ACTIVE_VIEWER_GRANTED"){if(a.remainingSeconds=Math.max(0,(a.remainingSeconds||0)-1),a.remainingSeconds===0){a=h(a),c();return}m&&(m.textContent=`${n("activeAccess")} • ${E(a.remainingSeconds)}`)}},1e3)}function c(){if(s.replaceChildren(),i.mode==="script"){const r=e("div",{className:"card"},[e("label",{className:"field no-mb"},[e("span",{className:"field-label",text:n("driveFileId")}),e("input",{className:"input",value:t.targetFileId,onChange:async D=>{t.targetFileId=D.target.value,await p(),c()}})])]);s.append(r,N({filename:"Timed_Drive_Gatekeeper_WebApp.gs",code:y(t),scopes:k,instructions:[{en:"Open Google Sheet -> Extensions -> Apps Script -> paste code, run setupGatekeeperTriggers() once, and issue Invite Tokens from the menu.",vi:"Mở Google Sheet -> Extensions -> Apps Script -> dán mã, chạy setupGatekeeperTriggers() 1 lần và cấp mã mời Token từ menu."},{en:"Deploy as Web App. Token-gated POST activates Drive API v3 No-Copy lock and auto-revokes Viewer access on expiry.",vi:"Bấm Deploy -> Web App. Ứng viên nhập đúng Token mới mở tính giờ, tự khóa Download/Copy và tự thu quyền khi về 00:00."}]}));return}const w=e("div",{className:"toolbar-bar","data-webmcp-tool":"timed_google_drive_gatekeeper"},[e("div",{className:"seg-switch"},Object.values(u).map(r=>e("button",{type:"button",className:`seg-btn ${o===r.id?"active":""}`,text:b(r.label),onClick:()=>i.setPresetParam(r.id)}))),e("div",{className:"btn-row"},[S({icon:"play",label:n("simStart"),className:"btn sm primary",onClick:()=>{a=g(t),v(`${t.durationMinutes}m window started`),c()}}),S({icon:"refresh",label:n("simExpire"),className:"btn sm",onClick:()=>{a=h(a),v(n("revokedAccess")),c()}})])]),A=e("div",{className:"card"},[e("div",{className:"grid-3"},[e("label",{className:"field no-mb"},[e("span",{className:"field-label",text:n("portalName")}),e("input",{className:"input",value:t.portalTitle,onChange:async r=>{t.portalTitle=r.target.value,await p()}})]),e("label",{className:"field no-mb"},[e("span",{className:"field-label",text:n("windowMins")}),e("select",{className:"select",onChange:async r=>{t.durationMinutes=Number(r.target.value),a=g(t),await p(),c()}},[30,60,90,120,240].map(r=>e("option",{value:r,selected:t.durationMinutes===r,text:`${r} min`})))]),e("label",{className:"field no-mb"},[e("span",{className:"field-label",text:n("recipient")}),e("input",{className:"input",value:t.candidateEmail,onChange:async r=>{t.candidateEmail=r.target.value,a=g(t),await p(),c()}})])])]),_=a.status==="ACTIVE_VIEWER_GRANTED";m=e("span",{className:`badge ${_?"ok":"rose"}`,text:_?`${n("activeAccess")} • ${E(a.remainingSeconds)}`:n("revokedAccess")});const I=e("div",{className:"grid-2"},[e("div",{className:"card no-mb"},[e("div",{className:"card-title-row"},[e("h2",{className:"card-title",text:a.sessionId}),m]),e("pre",{className:"code-box compact wrap-lines",text:a.auditEvents.join(`
`)})]),e("div",{className:"card no-mb"},[e("div",{className:"card-title-row"},[e("h2",{className:"card-title",text:n("folderTree")})]),e("label",{className:"field"},[e("span",{className:"field-label",text:n("clientName")}),e("input",{className:"input",value:t.sampleClient||"TVT_Candidate_5917",onChange:async r=>{t.sampleClient=r.target.value,await p(),c()}})]),e("pre",{className:"code-box compact wrap-lines",text:R(t.sampleClient||"TVT_Candidate_5917",t.folderBlueprint).join(`
`)})])]);s.append(w,A,I)}return c(),T(),()=>{d&&clearInterval(d)}}export{O as mount};
