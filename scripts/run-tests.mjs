import assert from 'node:assert/strict';
import JSZip from 'jszip';

import { consumePipelinePayload, peekPipelinePayload, pushPipelinePayload } from '../src/core/pipeline-bus.js';
import {
  createWorkspaceFolder,
  createWorkspaceSession,
  exportWorkspaceJson,
  importWorkspaceJson,
  listWorkspaceTree,
  updateWorkspaceSession,
} from '../src/core/workspace-db.js';

import { buildBatchDocsAppsScript } from '../src/plugins/01-batch-docs/blueprint.js';
import { buildStarterTemplateDocxBlob, generateBatchDocxZip } from '../src/plugins/01-batch-docs/docx-engine.js';
import { BATCH_PRESETS } from '../src/plugins/01-batch-docs/presets.js';
import batchSeo from '../src/plugins/01-batch-docs/seo.js';
import { exportRowsToXlsxBuffer, parseSpreadsheetBuffer } from '../src/plugins/01-batch-docs/spreadsheet-io.js';

import { buildBomSheetsAppsScript } from '../src/plugins/02-bom-cockpit/blueprint.js';
import { computeMaxBuildableKits, fulfillKitSale, getLowStockAlerts } from '../src/plugins/02-bom-cockpit/engine.js';
import bomSeo from '../src/plugins/02-bom-cockpit/seo.js';
import { exportWarehouseXlsxBuffer, importWarehouseXlsxBuffer, resetWarehouseState } from '../src/plugins/02-bom-cockpit/store.js';

import { buildDriveGatekeeperAppsScript } from '../src/plugins/03-drive-gatekeeper/blueprint.js';
import { GATEKEEPER_PRESETS } from '../src/plugins/03-drive-gatekeeper/presets.js';
import gateSeo from '../src/plugins/03-drive-gatekeeper/seo.js';
import { buildStandardFolderTreePreview, createGateSession, expireGateSession } from '../src/plugins/03-drive-gatekeeper/simulator.js';

import { buildGmailLoggerAppsScript } from '../src/plugins/04-gmail-logger/blueprint.js';
import { GMAIL_PRESETS } from '../src/plugins/04-gmail-logger/presets.js';
import gmailSeo from '../src/plugins/04-gmail-logger/seo.js';
import { simulateEmailExtraction } from '../src/plugins/04-gmail-logger/simulator.js';
import { runSecurityV61RegressionSuite } from './test-security-v61.mjs';

// 0. Test TypingMind Workspace Folders & Saved Sessions DB + JSON Backup/Restore
const fld = await createWorkspaceFolder('VIP Australia Retainers');
const ses = await createWorkspaceSession({ pluginId: 'batch-docs', folderId: fld.id, title: 'Sydney Tour Batch', preset: 'tour-dmc' });
await updateWorkspaceSession(ses.id, { data: { rows: [{ Doc_ID: 'TEST-1' }] } });
const backup = await exportWorkspaceJson();
await importWorkspaceJson(backup);
const tree = await listWorkspaceTree();
assert.ok(tree.folders.some((f) => f.name === 'VIP Australia Retainers'), 'Custom folder must persist across JSON backup/restore');
assert.ok(tree.sessions.some((s) => s.title === 'Sydney Tour Batch' && s.data?.rows?.[0]?.Doc_ID === 'TEST-1'), 'Saved session data must persist');

// 0b. Test 1-Click In-RAM PipelineBus + 4 Plugin SEO/WebMCP Contracts
pushPipelinePayload({
  targetPluginId: 'batch-docs',
  sourcePluginId: 'bom-cockpit',
  rows: [{ Doc_ID: 'PO-RAM-1', Client_Name: 'Purchasing Desk', Company: 'Supplier A', Total_Amount: 'USD 680.00' }],
  preset: 'b2b-quotes',
});
assert.equal(peekPipelinePayload('batch-docs')?.rows.length, 1);
const consumed = consumePipelinePayload('batch-docs');
assert.equal(consumed?.rows[0].Doc_ID, 'PO-RAM-1');
assert.equal(consumePipelinePayload('batch-docs'), null, 'Consumed pipeline payload must clear from RAM queue');

for (const seo of [batchSeo, bomSeo, gateSeo, gmailSeo]) {
  assert.ok(seo.slugs.en && seo.slugs.vi && seo.mcpTool.name, `Valid SEO/WebMCP contract required for ${seo.pluginId}`);
}

// 1. Test Plugin 1: Spreadsheet Roundtrip + Batch .DOCX .ZIP + Custom Template Merge + Apps Script
const tourRows = BATCH_PRESETS['tour-dmc'].rows;
const xlsxBuf = await exportRowsToXlsxBuffer(tourRows, 'TourVouchers');
const parsedBack = await parseSpreadsheetBuffer(xlsxBuf, 'test.xlsx');
assert.equal(parsedBack.length, tourRows.length);

const starterDocxBlob = await buildStarterTemplateDocxBlob();
const zipBlob = await generateBatchDocxZip({
  rows: tourRows,
  customTemplateBuffer: await starterDocxBlob.arrayBuffer(),
  meta: BATCH_PRESETS['tour-dmc'],
});
const loadedZip = await JSZip.loadAsync(await zipBlob.arrayBuffer());
assert.equal(Object.keys(loadedZip.files).length, tourRows.length + 1);
assert.ok(buildBatchDocsAppsScript({}).includes('GmailApp.createDraft'));

// 2. Test Plugin 2: Multi-Warehouse BOM Deduction + .XLSX Snapshot + LockService Blueprint
let bomState = await resetWarehouseState();
const kit = bomState.kits[0];
assert.ok(computeMaxBuildableKits(bomState.stock, kit, 'UK-MAN') >= 10);
const saleRes = fulfillKitSale(bomState, { warehouse: 'UK-MAN', kitId: kit.kitId, qty: 2 });
assert.equal(saleRes.ok, true);
bomState = saleRes.state;
assert.ok(getLowStockAlerts(bomState.stock, 'UK-MAN').length >= 2);
const whXlsx = await exportWarehouseXlsxBuffer(bomState);
const restoredState = await importWarehouseXlsxBuffer(whXlsx, bomState);
assert.equal(restoredState.stock.length, bomState.stock.length);
assert.ok(buildBomSheetsAppsScript({}).includes('LockService.getDocumentLock()'));

// 3. Test Plugin 3: Timed Drive Gatekeeper + Drive API v3 copyRequiresWriterPermission
const gateCfg = GATEKEEPER_PRESETS['tvt-exam'];
const session = createGateSession(gateCfg);
assert.equal(session.status, 'ACTIVE_VIEWER_GRANTED');
assert.equal(expireGateSession(session).status, 'EXPIRED_ACCESS_REVOKED');
assert.equal(buildStandardFolderTreePreview('TVT Media', gateCfg.folderBlueprint).length, 3);
assert.ok(buildDriveGatekeeperAppsScript(gateCfg).includes('copyRequiresWriterPermission: true'));

// 4. Test Plugin 4: Gmail Deduplicated Extraction + 5-min Quota-Safe Apps Script
const mailCfg = GMAIL_PRESETS['ap-invoices'];
const firstPass = simulateEmailExtraction(mailCfg.sampleEmails, new Set());
assert.equal(firstPass[0].refCode, 'INV-2026-8841');
assert.ok(firstPass[0].subject.includes('INV-2026-8841'));
const secondPass = simulateEmailExtraction(mailCfg.sampleEmails, new Set([mailCfg.sampleEmails[0].msgId]));
assert.equal(secondPass[0].status, 'SKIPPED_DUPLICATE_MSG_ID');
assert.ok(buildGmailLoggerAppsScript(mailCfg).includes('MAX_THREADS_PER_RUN: 20'));

// 5. Run Full v6.1 Security Hardening & Session Isolation Regression Suite
await runSecurityV61RegressionSuite();

console.log('WORKSPACE DB + 1-CLICK RAM PIPELINEBUS + WEBMCP CONTRACTS + ALL 4 PLUGINS + SECURITY V6.1 PASSED!');
