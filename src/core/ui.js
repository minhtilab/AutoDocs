import { iconEl } from './icons.js';
import { pick, t } from './i18n.js';
import { MAX_UPLOAD_BYTES } from './sec-guards.js';

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'value' && (tag === 'input' || tag === 'textarea' || tag === 'select')) {
      node.value = String(v);
      node.setAttribute('value', String(v));
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else {
      node.setAttribute(k, v === true ? '' : String(v));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
  }
  return node;
}

export function iconBtn({ icon, label, ariaLabel, className = 'btn', size = 14, onClick, title, disabled = false }) {
  const accessible = ariaLabel || label || title || icon || 'Action';
  return el(
    'button',
    {
      type: 'button',
      className,
      onClick,
      disabled,
      title: title || label || ariaLabel || '',
      'aria-label': label ? undefined : accessible,
    },
    [icon ? iconEl(icon, size) : null, label ? el('span', { text: label }) : null]
  );
}

export function fileUploadBtn({ icon = 'upload', label, accept, className = 'btn sm', onFile }) {
  const input = el('input', {
    type: 'file',
    accept,
    'aria-label': label,
    onChange: async (e) => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (!f) return;
      if (f.size > MAX_UPLOAD_BYTES) {
        showToast('File > 15 MB limit.');
        return;
      }
      try {
        await onFile(f);
      } catch (err) {
        showToast(err?.message || 'Unable to process file.');
      }
    },
  });
  return el('label', { className: `${className} file-btn` }, [
    iconEl(icon, 14),
    el('span', { text: label }),
    input,
  ]);
}

let toastTimer = null;

export function showToast(message, action = null) {
  if (typeof document === 'undefined') return;
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  if (toastTimer) clearTimeout(toastTimer);

  const children = [el('span', { text: message })];
  if (action?.label && typeof action.onClick === 'function') {
    children.push(
      el('button', {
        type: 'button',
        className: 'toast-action',
        text: action.label,
        onClick: () => {
          node.remove();
          action.onClick();
        },
      })
    );
  }
  const node = el('div', { className: 'toast', role: 'status', 'aria-live': 'polite' }, children);
  document.body.appendChild(node);
  toastTimer = setTimeout(() => node.remove(), action ? 4800 : 2600);
}

export async function copyToClipboard(text, okMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(okMsg);
  } catch (_) {
    showToast(t('copyFail'));
  }
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadText(content, filename, mime = 'text/plain;charset=utf-8') {
  downloadBlob(new Blob([content], { type: mime }), filename);
}

export function buildGmailComposeUrl({ to = '', subject = '', body = '' }) {
  const params = new URLSearchParams({ view: 'cm', fs: '1', to, su: subject, body });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function renderBlueprintBox({ filename = 'Code.gs', code = '', scopes = [], instructions = [] }) {
  const manifestObj = scopes.length
    ? JSON.stringify({ timeZone: 'Asia/Ho_Chi_Minh', exceptionLogging: 'STACKDRIVER', runtimeVersion: 'V8', oauthScopes: scopes }, null, 2)
    : '';

  return el('div', { className: 'card no-mb' }, [
    el('div', { className: 'card-title-row' }, [
      el('div', { className: 'btn-row' }, [
        el('strong', { text: filename }),
        el('span', { className: 'badge ok', text: 'Apps Script V8' }),
      ]),
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'copy',
          label: t('copyScript'),
          className: 'btn sm primary',
          onClick: () => copyToClipboard(code, t('copiedScript')),
        }),
        iconBtn({
          icon: 'download',
          label: t('downloadScript'),
          className: 'btn sm',
          onClick: () => downloadText(code, filename),
        }),
      ]),
    ]),
    instructions.length
      ? el(
          'ol',
          { className: 'bp-steps' },
          instructions.map((step) => el('li', { text: pick(step) }))
        )
      : null,
    el('pre', { className: 'code-box', text: code }),
    manifestObj
      ? el('details', { className: 'bp-manifest-details' }, [
          el('summary', { text: t('manifestSummary') }),
          el('pre', { className: 'code-box compact', text: manifestObj }),
        ])
      : null,
  ]);
}
