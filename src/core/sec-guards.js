// Core Security Guards for AutoDocs v6.1 (Zero-Dependency, Plugin-Agnostic)
// Protects Tier-1 RAM/IndexedDB parsers (ZIP bombs, OOXML macros/XXE/rawXml/CVE-2026-128340, prototype pollution, CSV/XLSX formulas)
// and Tier-2 Apps Script V8 code generators (JS string literal injection & Drive ID validation).

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB compressed ceiling
const MAX_ZIP_ENTRIES = 500;
const MAX_ENTRY_UNCOMPRESSED = 20 * 1024 * 1024; // 20 MB single entry
const MAX_TOTAL_UNCOMPRESSED = 45 * 1024 * 1024; // 45 MB archive total
const MAX_COMPRESSION_RATIO = 100;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function jsLit(val) {
  return JSON.stringify(String(val ?? ''))
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function safeDriveId(raw, fallback = 'PASTE_GOOGLE_DRIVE_ID_HERE') {
  const s = String(raw ?? '').trim();
  if (!s) return fallback;
  const urlMatch = s.match(/\/(?:d|folders)\/([A-Za-z0-9_-]{10,128})/);
  if (urlMatch) return urlMatch[1];
  if (/^[A-Za-z0-9_-]{8,128}$/.test(s)) return s;
  return fallback;
}

export function isSafeHeaderKey(key) {
  const k = String(key ?? '').trim();
  return Boolean(k) && !FORBIDDEN_KEYS.has(k);
}

export function safeSheetCell(val) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const s = String(val ?? '');
  if (!s) return '';
  if (/^[\s]*[=+\-@|\t\r]/.test(s) && !/^-\d+(?:\.\d+)?$/.test(s.trim())) {
    return `'${s}`;
  }
  return s;
}

export function parseSafeJson(jsonText, maxChars = 10 * 1024 * 1024) {
  const raw = String(jsonText ?? '');
  if (raw.length > maxChars) throw new Error('JSON file exceeds 10 MB safety limit.');
  return JSON.parse(raw, (k, v) => (FORBIDDEN_KEYS.has(k) ? undefined : v));
}

export function inspectZipCentralDirectory(arrayBuffer) {
  const buf = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer || 0);
  if (buf.byteLength < 22) throw new Error('Invalid or empty archive.');
  if (buf.byteLength > MAX_UPLOAD_BYTES) throw new Error('File exceeds 15 MB upload limit.');

  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const minEocd = Math.max(0, buf.byteLength - 65557);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= minEocd; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('Corrupt or unsupported ZIP archive.');

  const totalEntries = view.getUint16(eocd + 10, true);
  const cdSize = view.getUint32(eocd + 12, true);
  const cdOffset = view.getUint32(eocd + 16, true);
  if (totalEntries === 0 || totalEntries > MAX_ZIP_ENTRIES) {
    throw new Error(`Archive entry count (${totalEntries}) exceeds safety cap.`);
  }
  if (cdOffset === 0xffffffff || cdSize === 0xffffffff || cdOffset + cdSize > eocd) {
    throw new Error('Unsupported ZIP64 or truncated central directory.');
  }

  const dec = new TextDecoder('utf-8');
  let pos = cdOffset;
  let totalUncomp = 0;
  for (let idx = 0; idx < totalEntries; idx++) {
    if (pos + 46 > eocd || view.getUint32(pos, true) !== 0x02014b50) {
      throw new Error('Malformed ZIP central directory header.');
    }
    const compSize = view.getUint32(pos + 20, true);
    const uncompSize = view.getUint32(pos + 24, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);

    if (compSize === 0xffffffff || uncompSize === 0xffffffff || uncompSize > MAX_ENTRY_UNCOMPRESSED) {
      throw new Error('Archive entry exceeds 20 MB uncompressed safety limit.');
    }
    if (uncompSize > 65536 && (compSize === 0 || uncompSize / compSize > MAX_COMPRESSION_RATIO)) {
      throw new Error('Blocked suspected ZIP decompression bomb.');
    }
    totalUncomp += uncompSize;
    if (totalUncomp > MAX_TOTAL_UNCOMPRESSED) {
      throw new Error('Archive uncompressed size exceeds 45 MB safety limit.');
    }

    const name = dec.decode(buf.subarray(pos + 46, pos + 46 + nameLen));
    if (!name || name.startsWith('/') || name.includes('\\') || name.split('/').includes('..') || /[\x00-\x1f]/.test(name)) {
      throw new Error('Blocked unsafe path traversal in archive.');
    }
    if (/(?:vbaProject\.bin|vbaData\.xml|activeX|oleObject)/i.test(name)) {
      throw new Error('Blocked macro or embedded ActiveX/OLE payload in Office file.');
    }
    pos += 46 + nameLen + extraLen + commentLen;
  }
}

export function assertSafeOoxmlEntries(entries, kind = 'xlsx') {
  for (const [name, getText] of entries) {
    const lower = name.toLowerCase();
    if (!lower.endsWith('.xml') && !lower.endsWith('.rels')) continue;
    const xml = getText();
    if (/<!(?:DOCTYPE|ENTITY)\b/i.test(xml)) {
      throw new Error('Blocked XML DOCTYPE / XXE entity declaration.');
    }
    if (lower === '[content_types].xml' && /macroEnabled/i.test(xml)) {
      throw new Error('Blocked macro-enabled Office document.');
    }
    if (lower.endsWith('.rels')) {
      for (const tag of xml.match(/<Relationship\b[^>]*>/gi) || []) {
        if (/TargetMode\s*=\s*["']External["']/i.test(tag)) {
          const isHttpsLink = /\/hyperlink["']/i.test(tag) && /Target\s*=\s*["']https:\/\//i.test(tag);
          if (!isHttpsLink) throw new Error('Blocked external OOXML relationship target.');
        }
      }
    }
    if (kind === 'docx' && lower.startsWith('word/') && /\{@\s*[A-Za-z0-9_]/.test(xml)) {
      throw new Error('Blocked unsafe {@rawXml} template directive in Word template.');
    }
    if (kind === 'xlsx' && (lower === 'xl/workbook.xml' || lower.startsWith('xl/worksheets/'))) {
      for (const m of xml.matchAll(/\$?[A-Z]{1,3}\$?(\d{5,7})\b/g)) {
        if (Number(m[1]) > 50000) {
          throw new Error('Blocked oversized Excel range (> 50,000 rows).');
        }
      }
    }
  }
}
