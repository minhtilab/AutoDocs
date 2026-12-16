import Dexie from 'dexie';
import { parseSafeJson } from './sec-guards.js';

let db = null;
try {
  if (typeof indexedDB !== 'undefined' && typeof window !== 'undefined' && window.origin !== 'null') {
    db = new Dexie('minhtilab_workspace_hub_v3');
    db.version(1).stores({
      folders: 'id, order',
      sessions: 'id, pluginId, folderId, updatedAt',
    });
  }
} catch (_) {
  db = null;
}

const DEFAULT_FOLDERS = [
  { id: 'fld-sales-tour', name: 'Quotes & Tour Ops', order: 1, collapsed: false },
  { id: 'fld-inventory', name: 'UK / US Warehouse', order: 2, collapsed: false },
  { id: 'fld-google-ops', name: 'Drive & Gmail', order: 3, collapsed: false },
];

const DEFAULT_SESSIONS = [
  { id: 'ses-b2b-q4', pluginId: 'batch-docs', folderId: 'fld-sales-tour', title: 'Q4 B2B Quotes (4)', preset: 'b2b-quotes', data: null, updatedAt: '2026-12-11 09:30' },
  { id: 'ses-tour-dmc', pluginId: 'batch-docs', folderId: 'fld-sales-tour', title: 'Ha Long & Hoi An Vouchers', preset: 'tour-dmc', data: null, updatedAt: '2026-12-11 09:45' },
  { id: 'ses-bom-main', pluginId: 'bom-cockpit', folderId: 'fld-inventory', title: 'UK / CA / NJ Kit Stock', preset: 'uk-ca-nj', data: null, updatedAt: '2026-12-11 10:00' },
  { id: 'ses-tvt-gate', pluginId: 'drive-gatekeeper', folderId: 'fld-google-ops', title: 'TVT 60m Subtitle Exam', preset: 'tvt-exam', data: null, updatedAt: '2026-12-11 08:50' },
  { id: 'ses-nda-room', pluginId: 'drive-gatekeeper', folderId: 'fld-google-ops', title: 'Vendor RFP Data Room', preset: 'nda-onboarding', data: null, updatedAt: '2026-12-10 17:15' },
  { id: 'ses-ap-mail', pluginId: 'gmail-logger', folderId: 'fld-google-ops', title: 'Supplier Invoices -> Sheets', preset: 'ap-invoices', data: null, updatedAt: '2026-12-11 10:10' },
  { id: 'ses-ota-mail', pluginId: 'gmail-logger', folderId: 'fld-google-ops', title: 'OTA Tour Bookings -> Calendar', preset: 'tour-bookings', data: null, updatedAt: '2026-12-10 19:20' },
];

let memFolders = structuredClone(DEFAULT_FOLDERS);
let memSessions = structuredClone(DEFAULT_SESSIONS);

function nowStamp() {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

export async function ensureWorkspaceSeeded() {
  if (!db) return;
  try {
    const count = await db.folders.count();
    if (count === 0) {
      await db.folders.bulkPut(DEFAULT_FOLDERS);
      await db.sessions.bulkPut(DEFAULT_SESSIONS);
    }
  } catch (_) {
    db = null;
  }
}

export async function listWorkspaceTree() {
  await ensureWorkspaceSeeded();
  if (!db) return { folders: structuredClone(memFolders), sessions: structuredClone(memSessions) };
  try {
    const folders = await db.folders.orderBy('order').toArray();
    const sessions = await db.sessions.toArray();
    sessions.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    return { folders, sessions };
  } catch (_) {
    db = null;
    return { folders: structuredClone(memFolders), sessions: structuredClone(memSessions) };
  }
}

export async function getOrPickSession({ sessionId, pluginId, preset }) {
  const { sessions } = await listWorkspaceTree();
  if (sessionId) {
    const exact = sessions.find((s) => s.id === sessionId && (!pluginId || s.pluginId === pluginId));
    if (exact) return exact;
  }
  if (preset) {
    const byPreset = sessions.find((s) => s.pluginId === pluginId && s.preset === preset);
    if (byPreset) return byPreset;
  }
  return sessions.find((s) => s.pluginId === pluginId) || sessions[0];
}

export async function createWorkspaceFolder(name) {
  const { folders } = await listWorkspaceTree();
  const folder = { id: 'fld-' + Date.now().toString(36), name: String(name || '').trim().slice(0, 80), order: folders.length + 1, collapsed: false };
  if (db) await db.folders.put(folder).catch(() => { db = null; memFolders.push(folder); });
  else memFolders.push(folder);
  return folder;
}

export async function toggleFolderCollapsed(folderId) {
  if (!db) {
    const f = memFolders.find((x) => x.id === folderId);
    if (f) f.collapsed = !f.collapsed;
    return;
  }
  const f = await db.folders.get(folderId).catch(() => null);
  if (f) await db.folders.put({ ...f, collapsed: !f.collapsed }).catch(() => {});
}

export async function createWorkspaceSession({ pluginId, folderId, title, preset = '' }) {
  const { folders } = await listWorkspaceTree();
  const targetFolder = folderId || folders[0]?.id || 'fld-sales-tour';
  const ses = {
    id: 'ses-' + Date.now().toString(36),
    pluginId,
    folderId: targetFolder,
    title: String(title || `Untitled (${nowStamp().slice(11)})`).slice(0, 100),
    preset,
    data: null,
    updatedAt: nowStamp(),
  };
  if (db) await db.sessions.put(ses).catch(() => { db = null; memSessions.unshift(ses); });
  else memSessions.unshift(ses);
  return ses;
}

export async function restoreWorkspaceSession(ses) {
  if (!ses?.id) return;
  if (db) await db.sessions.put(ses).catch(() => { db = null; memSessions.unshift(ses); });
  else memSessions.unshift(ses);
}

export async function updateWorkspaceSession(sessionId, patch) {
  const updatedAt = nowStamp();
  if (!db) {
    const idx = memSessions.findIndex((s) => s.id === sessionId);
    if (idx !== -1) memSessions[idx] = { ...memSessions[idx], ...patch, updatedAt };
    return memSessions[idx];
  }
  try {
    const cur = await db.sessions.get(sessionId);
    if (!cur) return null;
    const next = { ...cur, ...patch, updatedAt };
    await db.sessions.put(next);
    return next;
  } catch (_) {
    db = null;
    return null;
  }
}

export async function deleteWorkspaceSession(sessionId) {
  if (db) await db.sessions.delete(sessionId).catch(() => {});
  else memSessions = memSessions.filter((s) => s.id !== sessionId);
}

export async function exportWorkspaceJson() {
  const tree = await listWorkspaceTree();
  return JSON.stringify({ version: 3, exportedAt: nowStamp(), ...tree }, null, 2);
}

export async function importWorkspaceJson(jsonText) {
  const parsed = parseSafeJson(jsonText);
  if (!Array.isArray(parsed?.folders) || !Array.isArray(parsed?.sessions) || !parsed.folders.length || !parsed.sessions.length) {
    throw new Error('Invalid workspace backup file.');
  }
  if (parsed.folders.length > 200 || parsed.sessions.length > 500) {
    throw new Error('Workspace backup exceeds folder/session safety bounds.');
  }
  const cleanFolders = parsed.folders.map((f, i) => ({
    id: String(f?.id || `fld-${i}`).slice(0, 64),
    name: String(f?.name || 'Folder').slice(0, 80),
    order: Number.isFinite(Number(f?.order)) ? Number(f.order) : i + 1,
    collapsed: Boolean(f?.collapsed),
  }));
  const validFolderIds = new Set(cleanFolders.map((f) => f.id));
  const fallbackFolder = cleanFolders[0].id;
  const cleanSessions = parsed.sessions.map((s, i) => ({
    id: String(s?.id || `ses-${i}`).slice(0, 64),
    pluginId: /^[a-z0-9-]{2,40}$/.test(String(s?.pluginId || '')) ? String(s.pluginId) : 'batch-docs',
    folderId: validFolderIds.has(String(s?.folderId)) ? String(s.folderId) : fallbackFolder,
    title: String(s?.title || 'Session').slice(0, 100),
    preset: String(s?.preset || '').slice(0, 48),
    data: s?.data && typeof s.data === 'object' ? s.data : null,
    updatedAt: String(s?.updatedAt || nowStamp()).slice(0, 24),
  }));

  if (db) {
    await db.folders.clear();
    await db.sessions.clear();
    await db.folders.bulkPut(cleanFolders);
    await db.sessions.bulkPut(cleanSessions);
  } else {
    memFolders = cleanFolders;
    memSessions = cleanSessions;
  }
}
