// Multi-color official ecosystem app badges (Sheets, Docs, Drive, Gmail, Calendar, Excel, Word, PDF)
// Gives instant visual recognition & authentic color craft on the Landing Page.

const BRANDS = {
  sheets: {
    bg: 'rgba(15, 157, 88, 0.12)',
    border: 'rgba(15, 157, 88, 0.28)',
    color: '#0f9d58',
    label: 'Google Sheets',
    svg: '<rect x="4" y="2" width="16" height="20" rx="2.5" fill="#0F9D58"/><path d="M8 9h8M8 13h8M8 17h8M12 9v8" stroke="#fff" stroke-width="1.6"/>',
  },
  docs: {
    bg: 'rgba(66, 133, 244, 0.12)',
    border: 'rgba(66, 133, 244, 0.28)',
    color: '#2563eb',
    label: 'Google Docs',
    svg: '<rect x="4" y="2" width="16" height="20" rx="2.5" fill="#4285F4"/><path d="M8 9h8M8 13h8M8 17h5" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
  },
  drive: {
    bg: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.3)',
    color: '#d97706',
    label: 'Google Drive',
    svg: '<polygon points="9,3 15,3 22,15 16,15" fill="#FBBC04"/><polygon points="2,15 9,3 12,9 5,21" fill="#0F9D58"/><polygon points="5,21 19,21 22,15 8,15" fill="#4285F4"/>',
  },
  gmail: {
    bg: 'rgba(234, 67, 53, 0.11)',
    border: 'rgba(234, 67, 53, 0.28)',
    color: '#dc2626',
    label: 'Gmail Drafts',
    svg: '<rect x="2" y="4" width="20" height="16" rx="2.5" fill="#fff" stroke="#EA4335" stroke-width="2"/><path d="M3 6l9 7 9-7" stroke="#EA4335" stroke-width="2.2" fill="none"/>',
  },
  calendar: {
    bg: 'rgba(26, 115, 232, 0.11)',
    border: 'rgba(26, 115, 232, 0.28)',
    color: '#1d4ed8',
    label: 'Calendar',
    svg: '<rect x="3" y="4" width="18" height="17" rx="2.5" fill="#1A73E8"/><rect x="5" y="9" width="14" height="10" rx="1" fill="#fff"/><text x="12" y="17" text-anchor="middle" font-size="8" font-weight="700" fill="#1A73E8">31</text>',
  },
  word: {
    bg: 'rgba(37, 99, 235, 0.1)',
    border: 'rgba(37, 99, 235, 0.25)',
    color: '#1e40af',
    label: 'Word .DOCX',
    svg: '<rect x="3" y="3" width="18" height="18" rx="3" fill="#2B579A"/><path d="M7 8l2 8 3-6 3 6 2-8" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  excel: {
    bg: 'rgba(22, 163, 74, 0.11)',
    border: 'rgba(22, 163, 74, 0.26)',
    color: '#15803d',
    label: 'Excel .XLSX',
    svg: '<rect x="3" y="3" width="18" height="18" rx="3" fill="#217346"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  },
  pdf: {
    bg: 'rgba(225, 29, 72, 0.11)',
    border: 'rgba(225, 29, 72, 0.26)',
    color: '#be123c',
    label: 'Clean PDF',
    svg: '<rect x="4" y="2" width="16" height="20" rx="2.5" fill="#E11D48"/><text x="12" y="15" text-anchor="middle" font-size="6.5" font-weight="800" fill="#fff">PDF</text>',
  },
};

export function brandChipEl(key, customLabel) {
  const b = BRANDS[key] || BRANDS.docs;
  const chip = document.createElement('span');
  chip.className = 'lp-brand-chip';
  chip.style.background = b.bg;
  chip.style.borderColor = b.border;
  chip.style.color = b.color;
  chip.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">${b.svg}</svg><span>${customLabel || b.label}</span>`;
  return chip;
}
