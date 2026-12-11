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

export function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const node = el('div', { className: 'toast', text: message });
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 2800);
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
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to,
    su: subject,
    body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function renderBlueprintBox({ filename = 'Code.gs', code = '', instructions = [] }) {
  return el('div', { className: 'card' }, [
    el('div', { className: 'plugin-header' }, [
      el('div', {}, [
        el('span', { className: 'badge emerald', text: 'Google Apps Script V8 • Zero Third-Party Server' }),
        el('h3', { text: filename, style: 'margin:8px 0 4px;font-size:16px;' }),
      ]),
      el('div', { className: 'btn-row' }, [
        el('button', {
          className: 'btn primary',
          text: t('copyScript'),
          onClick: async () => {
            await navigator.clipboard.writeText(code);
            showToast(t('copiedScript'));
          },
        }),
        el('button', {
          className: 'btn',
          text: t('downloadScript'),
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
  const briefTemplate = `Hi MinhTiLab,\nWe tested "${pluginTitle}" on docs.minhtilab.com and want a custom multi-user Google Workspace setup:\n- Team size & current tools (Sheets/Docs/Drive/Gmail/Calendar):\n- Monthly volume (quotes / orders / bookings):\n- Specific workflow rules needed:`;
  return el('div', { className: 'cta-banner' }, [
    el('div', { style: 'max-width:740px;' }, [
      el('div', { style: 'font-weight:700;font-size:14.5px;margin-bottom:4px;', text: t('ctaTitle') }),
      el('div', { style: 'color:var(--text-secondary);font-size:12.5px;', text: t('ctaDesc') }),
    ]),
    el('div', { className: 'btn-row' }, [
      el('button', {
        className: 'btn emerald',
        text: t('ctaCopyBrief'),
        onClick: async () => {
          await navigator.clipboard.writeText(briefTemplate);
          showToast(t('briefCopied'));
        },
      }),
      el('a', {
        className: 'btn',
        href: 'https://tour.minhtilab.com',
        target: '_blank',
        rel: 'noopener',
        text: t('ctaTourLink'),
      }),
    ]),
  ]);
}
