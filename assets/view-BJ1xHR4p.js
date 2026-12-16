const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/vendor-exceljs-C2htXfPu.js","assets/vendor-dexie-vXILsiOq.js","assets/vendor-ooxml-zip-B3sDh7kS.js"])))=>i.map(i=>d[i]);
import{j as x,k as K,_ as C,l as M,m as A,e,t as a,c as T,a as D,r as H,b as g,g as $,s as y,n as X,h as Q}from"./index-Dat7aFzF.js";import{p as q}from"./pipeline-bus-DymWZtV3.js";import{D as F}from"./vendor-dexie-vXILsiOq.js";const G=["https://www.googleapis.com/auth/spreadsheets.currentonly","https://www.googleapis.com/auth/gmail.compose"];function W({stockTab:t="Stock_Levels",bomTab:r="Kit_BOM",ledgerTab:n="Stock_Ledger"}){return`/**
 * @OnlyCurrentDoc
 * MinhTiLab AutoDocs — Multi-Warehouse BOM & Supplier PO Engine for Google Sheets (V8)
 * Replaces $45/seat Airtable subscriptions using concurrent-safe LockService + Gmail PO Drafts.
 */
const BOM_CFG = {
  STOCK_TAB: ${x(t)},
  BOM_TAB: ${x(r)},
  LEDGER_TAB: ${x(n)},
};

function safeCell_(v) {
  if (typeof v === 'number' && isFinite(v)) return v;
  const s = String(v == null ? '' : v);
  return /^[\\s]*[=+\\-@|\\t\\r]/.test(s) && !/^-\\d+(?:\\.\\d+)?$/.test(s.trim()) ? "'" + s : s;
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('MinhTiLab BOM Inventory')
    .addItem('Fulfill Kit Order & Deduct Child SKUs', 'promptFulfillKit')
    .addItem('Scan Low Stock & Draft Supplier POs in Gmail', 'draftLowStockPurchaseOrders')
    .addToUi();
}

function fulfillKitTransaction(warehouse, kitId, orderQty, orderRef) {
  const lock = LockService.getDocumentLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const stockSheet = ss.getSheetByName(BOM_CFG.STOCK_TAB);
    const bomSheet = ss.getSheetByName(BOM_CFG.BOM_TAB);
    const ledgerSheet = ss.getSheetByName(BOM_CFG.LEDGER_TAB);

    const bomRows = bomSheet.getDataRange().getValues().slice(1)
      .filter((r) => String(r[0]) === kitId);
    if (!bomRows.length) throw new Error('Kit ID not found in ' + BOM_CFG.BOM_TAB);

    const stockData = stockSheet.getDataRange().getValues();
    const updates = [];

    bomRows.forEach((bom) => {
      const childSku = String(bom[1]);
      const requiredQty = Number(bom[2]) * Number(orderQty);
      const rowIdx = stockData.findIndex((s, i) => i > 0 && s[0] === warehouse && s[1] === childSku);
      if (rowIdx === -1) throw new Error('Missing SKU ' + childSku + ' in warehouse ' + warehouse);
      const currentOnHand = Number(stockData[rowIdx][3]);
      if (currentOnHand < requiredQty) {
        throw new Error('Insufficient stock for ' + childSku + ' in ' + warehouse);
      }
      updates.push({ rowIdx, childSku, requiredQty, nextQty: currentOnHand - requiredQty });
    });

    const ts = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
    updates.forEach((u) => {
      stockSheet.getRange(u.rowIdx + 1, 4).setValue(u.nextQty);
      ledgerSheet.appendRow([
        ts,
        safeCell_(warehouse),
        'KIT_SALE',
        safeCell_(kitId + ' x' + orderQty),
        safeCell_(u.childSku),
        -u.requiredQty,
        u.nextQty,
        safeCell_(orderRef || ''),
      ]);
    });
  } finally {
    lock.releaseLock();
  }
}

function draftLowStockPurchaseOrders() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ss.getSheetByName(BOM_CFG.STOCK_TAB).getDataRange().getValues().slice(1);
  let drafted = 0;
  rows.forEach((r) => {
    const [wh, sku, name, onHand, reorderPt, reorderQty, unitCost, supplierEmail] = r;
    if (Number(onHand) <= Number(reorderPt) && supplierEmail) {
      const subject = '[PO REPLENISHMENT] ' + sku + ' -> ' + wh + ' Warehouse';
      const body = 'Hello,\\nPlease prepare ' + reorderQty + ' units of ' + sku + ' (' + name + ') for ' + wh + '.\\nCurrent stock: ' + onHand + '. Est unit price: $' + unitCost + '.';
      GmailApp.createDraft(String(supplierEmail).trim(), subject, body);
      drafted++;
    }
  });
  ss.toast('Created ' + drafted + ' Supplier PO drafts in your Gmail Drafts folder.');
}`}function L(t,r,n){let l=1/0;for(const o of r.components){const m=t.find(s=>s.warehouse===n&&s.sku===o.sku),d=m?Math.floor(m.onHand/o.qty):0;d<l&&(l=d)}return l===1/0?0:Math.max(0,l)}function V(t,{warehouse:r,kitId:n,qty:l=1}){const o=structuredClone(t),m=o.kits.find(u=>u.kitId===n);if(!m)return{ok:!1,error:"Kit recipe not found.",state:t};const d=L(o.stock,m,r);if(d<l)return{ok:!1,error:`Insufficient component stock in ${r} (Max buildable: ${d} kits).`,state:t};const s=[];for(const u of m.components){const c=o.stock.find(f=>f.warehouse===r&&f.sku===u.sku),k=u.qty*l;c.onHand-=k,s.push(`${u.sku} -${k} (now ${c.onHand})`)}const p=new Date().toISOString().slice(0,16).replace("T"," ");return o.ledger.unshift({ts:p,warehouse:r,action:`KIT_SALE (${n} x${l})`,details:s.join(" • ")}),{ok:!0,state:o}}function J(t,r="ALL"){const n=structuredClone(t),l=[];for(const o of n.stock)r!=="ALL"&&o.warehouse!==r||o.onHand<=o.reorderPoint&&(o.onHand+=o.reorderQty,l.push(`${o.warehouse}:${o.sku} +${o.reorderQty}`));if(l.length){const o=new Date().toISOString().slice(0,16).replace("T"," ");n.ledger.unshift({ts:o,warehouse:r,action:`PO_RECEIVED (${l.length} SKUs)`,details:l.join(" • ")})}return{count:l.length,state:n}}function B(t,r="ALL"){return t.filter(n=>(r==="ALL"||n.warehouse===r)&&n.onHand<=n.reorderPoint)}function j(t){const r=(t.reorderQty*t.unitCost).toFixed(2);return{to:t.supplierEmail,subject:`[PURCHASE ORDER] Replenishment for ${t.sku} -> ${t.warehouse} Warehouse`,body:`Hello Supplier Team,

Our ${t.warehouse} warehouse reached the reorder threshold for:
- SKU: ${t.sku} (${t.name})
- Current Stock: ${t.onHand} units (Reorder Point: ${t.reorderPoint})
- Order Quantity Requested: ${t.reorderQty} units
- Reference Unit Price: $${t.unitCost} (Est. Total: $${r})

Please confirm dispatch lead time and attach your Proforma Invoice PDF.

Best regards,
Inventory Operations`}}const z=[{id:"UK-MAN",label:"UK — Manchester"},{id:"US-CA",label:"US — California"},{id:"US-NJ",label:"US — New Jersey"}],Z=[{kitId:"KIT-PRO-RACK",name:"Pro Studio Rack (5-SKU Kit)",components:[{sku:"BOX-FRAME-A",qty:1},{sku:"BOX-PANEL-B",qty:2},{sku:"BOX-PSU-UKUS",qty:1},{sku:"BOX-CABLE-HARNESS",qty:2},{sku:"BOX-MOUNT-BOLTS",qty:4}]},{kitId:"KIT-FIELD-MINI",name:"Field Sensor Bundle (3-SKU Kit)",components:[{sku:"BOX-PANEL-B",qty:1},{sku:"BOX-PSU-UKUS",qty:1},{sku:"BOX-CABLE-HARNESS",qty:1}]}],Y=[{sku:"BOX-FRAME-A",name:"Extruded Aluminum Main Frame",warehouse:"UK-MAN",onHand:11,reorderPoint:10,reorderQty:40,unitCost:68,supplierEmail:"orders@aluframe-uk-demo.co.uk"},{sku:"BOX-PANEL-B",name:"Acoustic Side Panel Pair",warehouse:"UK-MAN",onHand:21,reorderPoint:20,reorderQty:60,unitCost:34,supplierEmail:"orders@aluframe-uk-demo.co.uk"},{sku:"BOX-PSU-UKUS",name:"Dual-Voltage 24V Industrial PSU",warehouse:"UK-MAN",onHand:14,reorderPoint:12,reorderQty:50,unitCost:42,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-CABLE-HARNESS",name:"Shielded Loom & XLR Harness",warehouse:"UK-MAN",onHand:22,reorderPoint:20,reorderQty:80,unitCost:19,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-MOUNT-BOLTS",name:"M6 Stainless Rack Hardware",warehouse:"UK-MAN",onHand:42,reorderPoint:40,reorderQty:150,unitCost:7,supplierEmail:"fasteners@midlandsbolt-demo.co.uk"},{sku:"BOX-FRAME-A",name:"Extruded Aluminum Main Frame",warehouse:"US-CA",onHand:18,reorderPoint:12,reorderQty:50,unitCost:68,supplierEmail:"westcoast@pacificalu-demo.com"},{sku:"BOX-PANEL-B",name:"Acoustic Side Panel Pair",warehouse:"US-CA",onHand:25,reorderPoint:20,reorderQty:60,unitCost:34,supplierEmail:"westcoast@pacificalu-demo.com"},{sku:"BOX-PSU-UKUS",name:"Dual-Voltage 24V Industrial PSU",warehouse:"US-CA",onHand:11,reorderPoint:12,reorderQty:50,unitCost:42,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-CABLE-HARNESS",name:"Shielded Loom & XLR Harness",warehouse:"US-CA",onHand:30,reorderPoint:20,reorderQty:80,unitCost:19,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-MOUNT-BOLTS",name:"M6 Stainless Rack Hardware",warehouse:"US-CA",onHand:64,reorderPoint:40,reorderQty:150,unitCost:7,supplierEmail:"ops@califastener-demo.com"},{sku:"BOX-FRAME-A",name:"Extruded Aluminum Main Frame",warehouse:"US-NJ",onHand:9,reorderPoint:10,reorderQty:40,unitCost:68,supplierEmail:"east@atlanticmetal-demo.com"},{sku:"BOX-PANEL-B",name:"Acoustic Side Panel Pair",warehouse:"US-NJ",onHand:28,reorderPoint:20,reorderQty:60,unitCost:34,supplierEmail:"east@atlanticmetal-demo.com"},{sku:"BOX-PSU-UKUS",name:"Dual-Voltage 24V Industrial PSU",warehouse:"US-NJ",onHand:19,reorderPoint:12,reorderQty:50,unitCost:42,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-CABLE-HARNESS",name:"Shielded Loom & XLR Harness",warehouse:"US-NJ",onHand:19,reorderPoint:20,reorderQty:80,unitCost:19,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-MOUNT-BOLTS",name:"M6 Stainless Rack Hardware",warehouse:"US-NJ",onHand:55,reorderPoint:40,reorderQty:150,unitCost:7,supplierEmail:"ops@califastener-demo.com"}],ee=[{ts:"2026-12-10 16:20",warehouse:"US-NJ",action:"KIT_SALE (KIT-PRO-RACK x1)",details:"Deducted 5 child SKUs (Order #SO-9041)"},{ts:"2026-12-10 11:05",warehouse:"UK-MAN",action:"PO_RECEIPT (BOX-PSU-UKUS +20)",details:"Inbound shipment #PO-UK-312 verified"}];let S=null;try{typeof indexedDB<"u"&&typeof window<"u"&&window.origin!=="null"&&(S=new F("minhtilab_autodocs_bom_v3"),S.version(1).stores({kv:"key"}))}catch{S=null}let w=null;function E(){return{kits:structuredClone(Z),stock:structuredClone(Y),ledger:structuredClone(ee)}}async function te(){if(!S)return w||(w=E()),structuredClone(w);try{const t=await S.kv.get("state");if(t?.value)return t.value;const r=E();return await S.kv.put({key:"state",value:r}),r}catch{return S=null,w||(w=E()),structuredClone(w)}}async function N(t){w=structuredClone(t),S&&await S.kv.put({key:"state",value:t}).catch(()=>{S=null})}async function oe(){const t=E();return await N(t),t}async function se(t){const{default:r}=await C(async()=>{const{default:s}=await import("./vendor-exceljs-C2htXfPu.js").then(p=>p.e);return{default:s}},__vite__mapDeps([0,1])),n=new r.Workbook,l=n.addWorksheet("Stock_Levels"),o=["warehouse","sku","name","onHand","reorderPoint","reorderQty","unitCost","supplierEmail"];l.columns=o.map(s=>({header:s,key:s,width:20})),l.getRow(1).font={bold:!0},t.stock.forEach(s=>{const p={};o.forEach(u=>{p[u]=A(s[u])}),l.addRow(p)});const m=n.addWorksheet("Stock_Ledger"),d=["ts","warehouse","action","details"];return m.columns=d.map(s=>({header:s,key:s,width:26})),m.getRow(1).font={bold:!0},t.ledger.forEach(s=>{const p={};d.forEach(u=>{p[u]=A(s[u])}),m.addRow(p)}),n.xlsx.writeBuffer()}async function ae(t,r){K(t);const[{default:n},{default:l}]=await Promise.all([C(()=>import("./vendor-exceljs-C2htXfPu.js").then(c=>c.e),__vite__mapDeps([0,1])),C(()=>import("./vendor-ooxml-zip-B3sDh7kS.js").then(c=>c.i),__vite__mapDeps([2,1,0]))]),o=new l(t),m=Object.keys(o.files).filter(c=>!o.files[c].dir).map(c=>[c,()=>o.files[c].asText()]);M(m,"xlsx");const d=new n.Workbook;await d.xlsx.load(t);const s=d.getWorksheet("Stock_Levels")||d.worksheets[0];if(!s)return r;const p=[];if(s.eachRow((c,k)=>{if(k===1||p.length>=5e3)return;const f=String(c.getCell(1).text||"").trim(),b=String(c.getCell(2).text||"").trim();!f||!b||p.push({warehouse:f,sku:b,name:String(c.getCell(3).text||b).trim(),onHand:Number(c.getCell(4).value??0),reorderPoint:Number(c.getCell(5).value??10),reorderQty:Number(c.getCell(6).value??40),unitCost:Number(c.getCell(7).value??20),supplierEmail:String(c.getCell(8).text||"").trim()})}),!p.length)return r;const u={...r,stock:p,ledger:[{ts:new Date().toISOString().slice(0,16).replace("T"," "),warehouse:"ALL",action:"XLSX_IMPORT",details:`Imported ${p.length} SKU records`},...r.ledger]};return await N(u),u}function re({selectedWh:t,whRows:r,activeKit:n,ledger:l}){const o=e("div",{className:"card"},[e("div",{className:"card-title-row"},[e("h2",{className:"card-title",text:`${t} — ${a("stockTitle")}`})]),e("div",{className:"table-wrap"},[e("table",{className:"data-table responsive-cards"},[e("thead",{},[e("tr",{},[e("th",{text:a("thSku")}),e("th",{text:a("thComp")}),e("th",{text:a("thBom")}),e("th",{text:a("thStock")}),e("th",{text:a("thMin")}),e("th",{text:a("thStatusPo")})])]),e("tbody",{},r.map(s=>{const p=s.onHand<=s.reorderPoint,u=n.components.find(k=>k.sku===s.sku),c=j(s);return e("tr",{},[e("td",{"data-label":a("thSku"),className:"nowrap mono-cell",text:s.sku}),e("td",{"data-label":a("thComp"),text:s.name}),e("td",{"data-label":a("thBom"),className:"nowrap",text:u?`${u.qty}x`:"—"}),e("td",{"data-label":a("thStock"),className:"nowrap strong-cell",text:String(s.onHand)}),e("td",{"data-label":a("thMin"),className:"nowrap",text:String(s.reorderPoint)}),e("td",{"data-label":a("thStatusPo"),className:"nowrap"},[p?e("div",{className:"btn-row"},[e("span",{className:"badge rose",text:`${a("low")} (+${s.reorderQty})`}),e("a",{className:"btn sm primary",href:T(c),target:"_blank",rel:"noopener noreferrer"},[D("mail",12),e("span",{text:a("draftPo")})])]):e("span",{className:"badge ok",text:a("healthy")})])])}))])])]),m=e("div",{className:"card no-mb"},[e("div",{className:"card-title-row"},[e("h2",{className:"card-title",text:a("ledgerTitle")})]),e("div",{className:"table-wrap"},[e("table",{className:"data-table responsive-cards"},[e("thead",{},[e("tr",{},[e("th",{text:a("thTime")}),e("th",{text:a("thHub")}),e("th",{text:a("thEvent")}),e("th",{text:a("thDetails")})])]),e("tbody",{},l.slice(0,6).map(s=>e("tr",{},[e("td",{"data-label":a("thTime"),className:"nowrap mono-cell",text:s.ts}),e("td",{"data-label":a("thHub"),className:"nowrap",text:s.warehouse}),e("td",{"data-label":a("thEvent"),className:"nowrap strong-cell",text:s.action}),e("td",{"data-label":a("thDetails"),text:s.details})])))])])]),d=e("div");return d.append(o,m),d}async function ce(t,r){let n="UK-MAN",l="KIT-PRO-RACK",o=r.session?.data?.stock?structuredClone(r.session.data):await te();async function m(s){o=s,await N(o),await r.saveSessionData(o)}function d(){if(t.replaceChildren(),r.mode==="script"){t.appendChild(H({filename:"MultiWarehouse_BOM_LockService_GmailPO.gs",code:W({}),scopes:G,instructions:[{en:"Export .XLSX from Workspace -> Open in Google Sheets (creates Stock_Levels & Stock_Ledger tabs).",vi:"Xuất file .XLSX ở Bàn làm việc -> Mở bằng Google Sheets (tự có tab Stock_Levels & Stock_Ledger)."},{en:"Paste into Extensions -> Apps Script. LockService prevents concurrent warehouse overwrites + drafts Gmail POs.",vi:"Dán vào Extensions -> Apps Script. LockService chống xung đột khi nhiều kho xuất cùng lúc + tự tạo nháp PO."}]}));return}const s=B(o.stock,"ALL"),p=B(o.stock,n),u=o.kits.find(i=>i.kitId===l)||o.kits[0],c=L(o.stock,u,n),k=o.stock.filter(i=>i.warehouse===n),f=e("div",{className:"toolbar-bar","data-webmcp-tool":"multi_warehouse_bom_cockpit"},[e("div",{className:"btn-row"},[e("select",{className:"select auto-w","aria-label":a("hub"),onChange:i=>{n=i.target.value,d()}},z.map(i=>e("option",{value:i.id,selected:i.id===n,text:i.label}))),e("select",{className:"select auto-w","aria-label":"Kit BOM",onChange:i=>{l=i.target.value,d()}},o.kits.map(i=>e("option",{value:i.kitId,selected:i.kitId===l,text:i.name}))),g({icon:"play",label:`${a("shipKit")} (-${u.components.length} SKUs)`,className:"btn sm primary",onClick:async()=>{const i=V(o,{warehouse:n,kitId:u.kitId,qty:1});if(!i.ok)return y(i.error);await m(i.state),y(`${n}: -1 Kit`),d()}}),g({icon:"plus",label:a("restockLow"),className:"btn sm",onClick:async()=>{const i=J(o,n);await m(i.state),y(i.count?`+${i.count} SKUs restocked`:"All healthy"),d()}})]),e("div",{className:"btn-row"},[g({icon:"docs",label:a("pipeToDocs"),className:"btn sm",onClick:()=>{const i=s.length?s:k,_=new Date().toISOString().slice(0,10),U=i.map((h,I)=>{const O=h.reorderQty||40,P=h.unitCost||25,v=`USD ${(O*P).toFixed(2)}`,R=String(h.supplierEmail||"").split("@")[1]||"Component Supplier";return{Doc_ID:`PO-${h.warehouse}-${101+I}`,Client_Name:`Purchasing Desk (${h.warehouse})`,Company:R,Email:h.supplierEmail||"",Service_Scope:`${h.sku} — ${h.name} (Replenish +${O} units @ USD ${P})`,Subtotal:v,Tax:"USD 0.00",Total_Amount:v,Valid_Until:_,Notes:`On-hand: ${h.onHand} (Min threshold: ${h.reorderPoint}). Generated via 1-Click In-RAM Pipeline.`}});q({targetPluginId:"batch-docs",sourcePluginId:"bom-cockpit",rows:U,preset:"b2b-quotes"}),X("batch-docs",{preset:"b2b-quotes"})}}),$({label:a("importXlsx"),accept:".xlsx",onFile:async i=>{await m(await ae(await i.arrayBuffer(),o)),y("Restored .xlsx snapshot"),d()}}),g({icon:"download",label:a("exportXlsx"),className:"btn sm",onClick:async()=>{const i=await se(o);Q(new Blob([i]),"BOM_Warehouse_Snapshot.xlsx")}}),g({icon:"refresh",label:a("resetDemo"),className:"btn sm ghost",onClick:async()=>{await m(await oe()),d()}})])]),b=e("div",{className:"kpi-strip"},[e("div",{className:"kpi-box"},[e("div",{className:"kpi-label",text:a("hub")}),e("div",{className:"kpi-val",text:n})]),e("div",{className:"kpi-box"},[e("div",{className:"kpi-label",text:a("buildable")}),e("div",{className:"kpi-val",text:String(c)})]),e("div",{className:"kpi-box"},[e("div",{className:"kpi-label",text:a("lowSkus")}),e("div",{className:"kpi-val",text:String(p.length)})]),e("div",{className:"kpi-box"},[e("div",{className:"kpi-label",text:a("globalAlerts")}),e("div",{className:"kpi-val",text:String(s.length)})])]);t.append(f,b,re({selectedWh:n,whRows:k,activeKit:u,ledger:o.ledger}))}d()}export{ce as mount};
