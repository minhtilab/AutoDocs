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

export function iconBtn({ icon, label, className = 'btn', size = 15, onClick, title }) {
  return el(
    'button',
    { type: 'button', className, onClick, title: title || label || '' },
    [icon ? iconEl(icon, size) : null, label ? el('span', { text: label }) : null]
  );
}

export function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const node = el('div', { className: 'toast', text: message });
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 2600);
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
    el('div', { className: 'plugin-header' }, [
      el('div', {}, [
        el('span', { className: 'badge ok', text: 'Google Apps Script V8 • Self-Hosted on Your Google Account' }),
        el('h3', { text: filename, style: 'margin:8px 0 2px;font-size:15px;' }),
      ]),
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'copy',
          label: t('copyScript'),
          className: 'btn primary',
          onClick: async () => {
            await navigator.clipboard.writeText(code);
            showToast(t('copiedScript'));
          },
        }),
        iconBtn({
          icon: 'download',
          label: t('downloadScript'),
          className: 'btn',
          onClick: () => downloadText(code, filename),
        }),
      ]),
    ]),
    instructions.length
      ? el(
          'ol',
          { style: 'margin:0 0 12px;padding-left:18px;color:var(--text-secondary);font-size:12.5px;' },
          instructions.map((step) => el('li', { text: pick(step), style: 'margin-bottom:4px;' }))
        )
      : null,
    el('pre', { className: 'code-box', text: code }),
  ]);
}

export function renderCtaFooter(pluginTitle) {
  const briefTemplate = `Hi MinhTiLab,\nWe tested "${pluginTitle}" on docs.minhtilab.com and want a custom multi-user Google Workspace setup:\n- Team size & current tools:\n- Monthly document / order volume:\n- Specific workflow rules:`;
  return el('div', { className: 'cta-banner' }, [
    el('div', { style: 'max-width:720px;' }, [
      el('div', { style: 'font-weight:700;font-size:14px;margin-bottom:3px;', text: t('ctaTitle') }),
      el('div', { style: 'color:var(--text-muted);font-size:12.5px;', text: t('ctaDesc') }),
    ]),
    el('div', { className: 'btn-row' }, [
      iconBtn({
        icon: 'copy',
        label: t('ctaCopyBrief'),
        className: 'btn primary',
        onClick: async () => {
          await navigator.clipboard.writeText(briefTemplate);
          showToast(t('briefCopied'));
        },
      }),
      el(
        'a',
        { className: 'btn', href: 'https://tour.minhtilab.com', target: '_blank', rel: 'noopener' },
        [iconEl('external', 14), el('span', { text: t('ctaTourLink') })]
      ),
    ]),
  ]);
}
