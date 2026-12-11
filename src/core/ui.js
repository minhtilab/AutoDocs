import { iconEl } from './icons.js';
import { pick, t } from './i18n.js';

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else {
      node.setAttribute(k, String(v));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
  }
  return node;
}

export function iconBtn({ icon, label, className = 'btn', size = 14, onClick, title }) {
  return el(
    'button',
    { type: 'button', className, onClick, title: title || label || '' },
    [icon ? iconEl(icon, size) : null, label ? el('span', { text: label }) : null]
  );
}

export function fileUploadBtn({ icon = 'upload', label, accept, className = 'btn sm', onFile }) {
  const input = el('input', {
    type: 'file',
    accept,
    onChange: (e) => {
      const f = e.target.files?.[0];
      if (f) onFile(f);
      e.target.value = '';
    },
  });
  return el('label', { className: `${className} file-btn` }, [
    iconEl(icon, 14),
    el('span', { text: label }),
    input,
  ]);
}

export function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const node = el('div', { className: 'toast', text: message });
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 2400);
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

export function renderBlueprintBox({ filename = 'Code.gs', code = '', instructions = [] }) {
  return el('div', { className: 'card' }, [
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
          onClick: async () => {
            await navigator.clipboard.writeText(code);
            showToast(t('copiedScript'));
          },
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
          { style: 'margin:0 0 10px;padding-left:18px;color:var(--text-secondary);font-size:12px;' },
          instructions.map((step) => el('li', { text: pick(step), style: 'margin-bottom:3px;' }))
        )
      : null,
    el('pre', { className: 'code-box', text: code }),
  ]);
}

export function renderProFooter(pluginTitle) {
  const briefTemplate = `Hi MinhTiLab,\nWe tested "${pluginTitle}" on docs.minhtilab.com and want a custom Google Workspace setup:\n- Team size:\n- Monthly volume:\n- Workflow needed:`;
  return el('footer', { className: 'pro-footer' }, [
    el('span', { text: t('footerNote') }),
    el('div', { className: 'btn-row' }, [
      iconBtn({
        icon: 'copy',
        label: t('copyBrief'),
        className: 'btn sm',
        size: 13,
        onClick: async () => {
          await navigator.clipboard.writeText(briefTemplate);
          showToast(t('briefCopied'));
        },
      }),
      el(
        'a',
        { className: 'btn sm ghost', href: 'https://tour.minhtilab.com', target: '_blank', rel: 'noopener' },
        [iconEl('external', 13), el('span', { text: t('tourAi') })]
      ),
    ]),
  ]);
}
