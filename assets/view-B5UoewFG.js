import{D as v,e,t as u,b as B,a as L,r as U,i as w,f as I,s as y,n as K,d as R}from"./index-44Yya_9I.js";import{p as M}from"./pipeline-bus-DymWZtV3.js";import{E as O}from"./exceljs.min-BW1CwyEc.js";function _({stockTab:t="Stock_Levels",bomTab:s="Kit_BOM",ledgerTab:a="Stock_Ledger"}){return`/**
 * MinhTiLab AutoDocs — Multi-Warehouse BOM & Supplier PO Engine for Google Sheets (V8)
 * Replaces $45/seat Airtable subscriptions using concurrent-safe LockService + Gmail PO Drafts.
 */
const BOM_CFG = {
  STOCK_TAB: '${t}',
  BOM_TAB: '${s}',
  LEDGER_TAB: '${a}',
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('📦 MinhTiLab BOM Inventory')
    .addItem('Fulfill Kit Order & Deduct Child SKUs', 'promptFulfillKit')
    .addItem('Scan Low Stock & Draft Supplier POs in Gmail', 'draftLowStockPurchaseOrders')
    .addToUi();
}

function fulfillKitTransaction(warehouse, kitId, orderQty, orderRef) {
  const lock = LockService.getDocumentLock();
  lock.waitLock(15000); // Prevents race conditions when UK/CA/NJ teams edit simultaneously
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
      ledgerSheet.appendRow([ts, warehouse, 'KIT_SALE', kitId + ' x' + orderQty, u.childSku, -u.requiredQty, u.nextQty, orderRef || '']);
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
}`}function C(t,s,a){let l=1/0;for(const o of s.components){const c=t.find(n=>n.warehouse===a&&n.sku===o.sku),r=c?Math.floor(c.onHand/o.qty):0;r<l&&(l=r)}return l===1/0?0:Math.max(0,l)}function H(t,{warehouse:s,kitId:a,qty:l=1}){const o=structuredClone(t),c=o.kits.find(d=>d.kitId===a);if(!c)return{ok:!1,error:"Kit recipe not found.",state:t};const r=C(o.stock,c,s);if(r<l)return{ok:!1,error:`Insufficient component stock in ${s} (Max buildable: ${r} kits).`,state:t};const n=[];for(const d of c.components){const f=o.stock.find(b=>b.warehouse===s&&b.sku===d.sku),S=d.qty*l;f.onHand-=S,n.push(`${d.sku} -${S} (now ${f.onHand})`)}const h=new Date().toISOString().slice(0,16).replace("T"," ");return o.ledger.unshift({ts:h,warehouse:s,action:`KIT_SALE (${a} x${l})`,details:n.join(" • ")}),{ok:!0,state:o}}function T(t,s="ALL"){const a=structuredClone(t),l=[];for(const o of a.stock)s!=="ALL"&&o.warehouse!==s||o.onHand<=o.reorderPoint&&(o.onHand+=o.reorderQty,l.push(`${o.warehouse}:${o.sku} +${o.reorderQty}`));if(l.length){const o=new Date().toISOString().slice(0,16).replace("T"," ");a.ledger.unshift({ts:o,warehouse:s,action:`PO_RECEIVED (${l.length} SKUs)`,details:l.join(" • ")})}return{count:l.length,state:a}}function x(t,s="ALL"){return t.filter(a=>(s==="ALL"||a.warehouse===s)&&a.onHand<=a.reorderPoint)}function $(t){const s=(t.reorderQty*t.unitCost).toFixed(2);return{to:t.supplierEmail,subject:`[PURCHASE ORDER] Replenishment for ${t.sku} -> ${t.warehouse} Warehouse`,body:`Hello Supplier Team,

Our ${t.warehouse} warehouse reached the reorder threshold for:
- SKU: ${t.sku} (${t.name})
- Current Stock: ${t.onHand} units (Reorder Point: ${t.reorderPoint})
- Order Quantity Requested: ${t.reorderQty} units
- Reference Unit Price: $${t.unitCost} (Est. Total: $${s})

Please confirm dispatch lead time and attach your Proforma Invoice PDF.

Best regards,
Inventory Operations`}}const D=[{id:"UK-MAN",label:"UK — Manchester"},{id:"US-CA",label:"US — California"},{id:"US-NJ",label:"US — New Jersey"}],Q=[{kitId:"KIT-PRO-RACK",name:"Pro Studio Rack (5-SKU Kit)",components:[{sku:"BOX-FRAME-A",qty:1},{sku:"BOX-PANEL-B",qty:2},{sku:"BOX-PSU-UKUS",qty:1},{sku:"BOX-CABLE-HARNESS",qty:2},{sku:"BOX-MOUNT-BOLTS",qty:4}]},{kitId:"KIT-FIELD-MINI",name:"Field Sensor Bundle (3-SKU Kit)",components:[{sku:"BOX-PANEL-B",qty:1},{sku:"BOX-PSU-UKUS",qty:1},{sku:"BOX-CABLE-HARNESS",qty:1}]}],X=[{sku:"BOX-FRAME-A",name:"Extruded Aluminum Main Frame",warehouse:"UK-MAN",onHand:11,reorderPoint:10,reorderQty:40,unitCost:68,supplierEmail:"orders@aluframe-uk-demo.co.uk"},{sku:"BOX-PANEL-B",name:"Acoustic Side Panel Pair",warehouse:"UK-MAN",onHand:21,reorderPoint:20,reorderQty:60,unitCost:34,supplierEmail:"orders@aluframe-uk-demo.co.uk"},{sku:"BOX-PSU-UKUS",name:"Dual-Voltage 24V Industrial PSU",warehouse:"UK-MAN",onHand:14,reorderPoint:12,reorderQty:50,unitCost:42,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-CABLE-HARNESS",name:"Shielded Loom & XLR Harness",warehouse:"UK-MAN",onHand:22,reorderPoint:20,reorderQty:80,unitCost:19,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-MOUNT-BOLTS",name:"M6 Stainless Rack Hardware",warehouse:"UK-MAN",onHand:42,reorderPoint:40,reorderQty:150,unitCost:7,supplierEmail:"fasteners@midlandsbolt-demo.co.uk"},{sku:"BOX-FRAME-A",name:"Extruded Aluminum Main Frame",warehouse:"US-CA",onHand:18,reorderPoint:12,reorderQty:50,unitCost:68,supplierEmail:"westcoast@pacificalu-demo.com"},{sku:"BOX-PANEL-B",name:"Acoustic Side Panel Pair",warehouse:"US-CA",onHand:25,reorderPoint:20,reorderQty:60,unitCost:34,supplierEmail:"westcoast@pacificalu-demo.com"},{sku:"BOX-PSU-UKUS",name:"Dual-Voltage 24V Industrial PSU",warehouse:"US-CA",onHand:11,reorderPoint:12,reorderQty:50,unitCost:42,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-CABLE-HARNESS",name:"Shielded Loom & XLR Harness",warehouse:"US-CA",onHand:30,reorderPoint:20,reorderQty:80,unitCost:19,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-MOUNT-BOLTS",name:"M6 Stainless Rack Hardware",warehouse:"US-CA",onHand:64,reorderPoint:40,reorderQty:150,unitCost:7,supplierEmail:"ops@califastener-demo.com"},{sku:"BOX-FRAME-A",name:"Extruded Aluminum Main Frame",warehouse:"US-NJ",onHand:9,reorderPoint:10,reorderQty:40,unitCost:68,supplierEmail:"east@atlanticmetal-demo.com"},{sku:"BOX-PANEL-B",name:"Acoustic Side Panel Pair",warehouse:"US-NJ",onHand:28,reorderPoint:20,reorderQty:60,unitCost:34,supplierEmail:"east@atlanticmetal-demo.com"},{sku:"BOX-PSU-UKUS",name:"Dual-Voltage 24V Industrial PSU",warehouse:"US-NJ",onHand:19,reorderPoint:12,reorderQty:50,unitCost:42,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-CABLE-HARNESS",name:"Shielded Loom & XLR Harness",warehouse:"US-NJ",onHand:19,reorderPoint:20,reorderQty:80,unitCost:19,supplierEmail:"sales@powercore-shenzhen-demo.com"},{sku:"BOX-MOUNT-BOLTS",name:"M6 Stainless Rack Hardware",warehouse:"US-NJ",onHand:55,reorderPoint:40,reorderQty:150,unitCost:7,supplierEmail:"ops@califastener-demo.com"}],q=[{ts:"2026-12-10 16:20",warehouse:"US-NJ",action:"KIT_SALE (KIT-PRO-RACK x1)",details:"Deducted 5 child SKUs (Order #SO-9041)"},{ts:"2026-12-10 11:05",warehouse:"UK-MAN",action:"PO_RECEIPT (BOX-PSU-UKUS +20)",details:"Inbound shipment #PO-UK-312 verified"}];let p=null;try{typeof indexedDB<"u"&&typeof window<"u"&&window.origin!=="null"&&(p=new v("minhtilab_autodocs_bom_v3"),p.version(1).stores({kv:"key"}))}catch{p=null}let k=null;function g(){return{kits:structuredClone(Q),stock:structuredClone(X),ledger:structuredClone(q)}}async function G(){if(!p)return k||(k=g()),structuredClone(k);try{const t=await p.kv.get("state");if(t?.value)return t.value;const s=g();return await p.kv.put({key:"state",value:s}),s}catch{return p=null,k||(k=g()),structuredClone(k)}}async function N(t){k=structuredClone(t),p&&await p.kv.put({key:"state",value:t}).catch(()=>{p=null})}async function F(){const t=g();return await N(t),t}async function W(t){const s=new O.Workbook,a=s.addWorksheet("Stock_Levels"),l=["warehouse","sku","name","onHand","reorderPoint","reorderQty","unitCost","supplierEmail"];a.columns=l.map(r=>({header:r,key:r,width:20})),a.getRow(1).font={bold:!0},t.stock.forEach(r=>a.addRow(r));const o=s.addWorksheet("Stock_Ledger"),c=["ts","warehouse","action","details"];return o.columns=c.map(r=>({header:r,key:r,width:26})),o.getRow(1).font={bold:!0},t.ledger.forEach(r=>o.addRow(r)),s.xlsx.writeBuffer()}async function V(t,s){const a=new O.Workbook;await a.xlsx.load(t);const l=a.getWorksheet("Stock_Levels")||a.worksheets[0];if(!l)return s;const o=[];if(l.eachRow((r,n)=>{if(n===1)return;const h=String(r.getCell(1).text||"").trim(),d=String(r.getCell(2).text||"").trim();!h||!d||o.push({warehouse:h,sku:d,name:String(r.getCell(3).text||d).trim(),onHand:Number(r.getCell(4).value??0),reorderPoint:Number(r.getCell(5).value??10),reorderQty:Number(r.getCell(6).value??40),unitCost:Number(r.getCell(7).value??20),supplierEmail:String(r.getCell(8).text||"").trim()})}),!o.length)return s;const c={...s,stock:o,ledger:[{ts:new Date().toISOString().slice(0,16).replace("T"," "),warehouse:"ALL",action:"XLSX_IMPORT",details:`Imported ${o.length} SKU records`},...s.ledger]};return await N(c),c}function J({selectedWh:t,whRows:s,activeKit:a,ledger:l}){const o=e("div",{className:"card"},[e("div",{className:"card-title-row"},[e("span",{className:"card-title",text:`${t} — ${u("stockTitle")}`})]),e("div",{className:"table-wrap"},[e("table",{className:"data-table responsive-cards"},[e("thead",{},[e("tr",{},[e("th",{text:"SKU"}),e("th",{text:"Component"}),e("th",{text:"BOM"}),e("th",{text:"Stock"}),e("th",{text:"Min"}),e("th",{text:"Status / PO"})])]),e("tbody",{},s.map(n=>{const h=n.onHand<=n.reorderPoint,d=a.components.find(S=>S.sku===n.sku),f=$(n);return e("tr",{},[e("td",{"data-label":"SKU",className:"nowrap",style:"font-family:var(--font-mono);font-weight:600;",text:n.sku}),e("td",{"data-label":"Component",text:n.name}),e("td",{"data-label":"BOM",className:"nowrap",text:d?`${d.qty}x`:"—"}),e("td",{"data-label":"Stock",className:"nowrap",style:"font-weight:700;",text:String(n.onHand)}),e("td",{"data-label":"Min",className:"nowrap",text:String(n.reorderPoint)}),e("td",{"data-label":"Status",className:"nowrap"},[h?e("div",{className:"btn-row",style:"flex-wrap:nowrap;"},[e("span",{className:"badge rose",text:`${u("low")} (+${n.reorderQty})`}),e("a",{className:"btn sm primary",href:B(f),target:"_blank",rel:"noopener"},[L("mail",12),e("span",{text:u("draftPo")})])]):e("span",{className:"badge ok",text:u("healthy")})])])}))])])]),c=e("div",{className:"card",style:"margin-bottom:0;"},[e("div",{className:"card-title-row"},[e("span",{className:"card-title",text:u("ledgerTitle")})]),e("div",{className:"table-wrap"},[e("table",{className:"data-table responsive-cards"},[e("thead",{},[e("tr",{},[e("th",{text:"Time"}),e("th",{text:"Hub"}),e("th",{text:"Event"}),e("th",{text:"Details"})])]),e("tbody",{},l.slice(0,6).map(n=>e("tr",{},[e("td",{"data-label":"Time",className:"nowrap",style:"font-family:var(--font-mono);",text:n.ts}),e("td",{"data-label":"Hub",className:"nowrap",text:n.warehouse}),e("td",{"data-label":"Event",className:"nowrap",style:"font-weight:600;",text:n.action}),e("td",{"data-label":"Details",text:n.details})])))])])]),r=e("div");return r.append(o,c),r}async function Y(t,s){let a="UK-MAN",l="KIT-PRO-RACK",o=s.session?.data?.stock?structuredClone(s.session.data):await G();async function c(n){o=n,await N(o),await s.saveSessionData(o)}function r(){if(t.innerHTML="",s.mode==="script"){t.appendChild(U({filename:"MultiWarehouse_BOM_LockService_GmailPO.gs",code:_({}),instructions:[{en:"Export .XLSX from Workspace -> Open in Google Sheets (creates Stock_Levels & Stock_Ledger tabs).",vi:"Xuất file .XLSX ở Bàn làm việc -> Mở bằng Google Sheets (tự có tab Stock_Levels & Stock_Ledger)."},{en:"Paste into Extensions -> Apps Script. LockService prevents concurrent warehouse overwrites + drafts Gmail POs.",vi:"Dán vào Extensions -> Apps Script. LockService chống xung đột khi nhiều kho xuất cùng lúc + tự tạo nháp PO."}]}));return}const n=x(o.stock,"ALL"),h=x(o.stock,a),d=o.kits.find(i=>i.kitId===l)||o.kits[0],f=C(o.stock,d,a),S=o.stock.filter(i=>i.warehouse===a),b=e("div",{className:"toolbar-bar","data-webmcp-tool":"multi_warehouse_bom_cockpit"},[e("div",{className:"btn-row"},[e("select",{className:"select",style:"width:auto;",onChange:i=>{a=i.target.value,r()}},D.map(i=>e("option",{value:i.id,selected:i.id===a,text:i.label}))),e("select",{className:"select",style:"width:auto;",onChange:i=>{l=i.target.value,r()}},o.kits.map(i=>e("option",{value:i.kitId,selected:i.kitId===l,text:i.name}))),w({icon:"play",label:`${u("shipKit")} (-${d.components.length} SKUs)`,className:"btn sm primary",onClick:async()=>{const i=H(o,{warehouse:a,kitId:d.kitId,qty:1});if(!i.ok)return y(i.error);await c(i.state),y(`${a}: -1 Kit`),r()}}),w({icon:"plus",label:u("restockLow"),className:"btn sm",onClick:async()=>{const i=T(o,a);await c(i.state),y(i.count?`+${i.count} SKUs restocked`:"All healthy"),r()}})]),e("div",{className:"btn-row"},[w({icon:"docs",label:u("pipeToDocs"),className:"btn sm",onClick:()=>{const E=(n.length?n:S).map((m,A)=>({Doc_ID:`PO-${a}-${101+A}`,Client_Or_Group:m.supplier||"Primary Component Supplier",Company_Or_Partner:`${m.warehouse} Warehouse Replenishment`,Service_Or_Scope:`${m.sku} — ${m.name} (Reorder +${m.reorderQty||40} units)`,Date_Range:new Date().toISOString().slice(0,10),Total_Or_Payment:`USD ${((m.reorderQty||40)*(m.unitCost||25)).toFixed(2)}`,Email:m.supplierEmail||"orders@supplier.example",Special_Notes:`On-hand: ${m.onHand} (Min threshold: ${m.minStock}). Generated via 1-Click In-RAM Pipeline.`}));M({targetPluginId:"batch-docs",sourcePluginId:"bom-cockpit",rows:E,preset:"b2b-quotes"}),K("batch-docs",{preset:"b2b-quotes"})}}),I({label:u("importXlsx"),accept:".xlsx",onFile:async i=>{await c(await V(await i.arrayBuffer(),o)),y("Restored .xlsx snapshot"),r()}}),w({icon:"download",label:u("exportXlsx"),className:"btn sm",onClick:async()=>{const i=await W(o);R(new Blob([i]),"BOM_Warehouse_Snapshot.xlsx")}}),w({icon:"refresh",label:u("resetDemo"),className:"btn sm ghost",onClick:async()=>{await c(await F()),r()}})])]),P=e("div",{className:"kpi-strip"},[e("div",{className:"kpi-box"},[e("div",{className:"kpi-label",text:u("hub")}),e("div",{className:"kpi-val",text:a})]),e("div",{className:"kpi-box"},[e("div",{className:"kpi-label",text:u("buildable")}),e("div",{className:"kpi-val",text:String(f)})]),e("div",{className:"kpi-box"},[e("div",{className:"kpi-label",text:u("lowSkus")}),e("div",{className:"kpi-val",text:String(h.length)})]),e("div",{className:"kpi-box"},[e("div",{className:"kpi-label",text:u("globalAlerts")}),e("div",{className:"kpi-val",text:String(n.length)})])]);t.append(b,P,J({selectedWh:a,whRows:S,activeKit:d,ledger:o.ledger}))}r()}export{Y as mount};
