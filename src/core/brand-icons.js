// Multi-color official ecosystem app badges (Sheets, Docs, Drive, Gmail, Calendar, Excel, Word, PDF)
// Uses semantic CSS classes (.lp-brand-chip--*) and safe textContent (zero raw HTML label injection).

const BRANDS = {
  sheets: {
    cls: 'lp-brand-chip--sheets',
    label: 'Google Sheets',
    svg: '<rect x="4" y="2" width="16" height="20" rx="2.5" fill="currentColor" opacity="0.9"/><path d="M8 9h8M8 13h8M8 17h8M12 9v8" stroke="#fff" stroke-width="1.6"/>',
  },
  docs: {
    cls: 'lp-brand-chip--docs',
    label: 'Google Docs',
    svg: '<rect x="4" y="2" width="16" height="20" rx="2.5" fill="currentColor" opacity="0.9"/><path d="M8 9h8M8 13h8M8 17h5" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
  },
  drive: {
    cls: 'lp-brand-chip--drive',
    label: 'Google Drive',
    svg: '<polygon points="9,3 15,3 22,15 16,15" fill="currentColor" opacity="0.8"/><polygon points="2,15 9,3 12,9 5,21" fill="currentColor"/><polygon points="5,21 19,21 22,15 8,15" fill="currentColor" opacity="0.65"/>',
  },
  gmail: {
    cls: 'lp-brand-chip--gmail',
    label: 'Gmail Drafts',
    svg: '<rect x="2" y="4" width="20" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 6l9 7 9-7" stroke="currentColor" stroke-width="2.1" fill="none"/>',
  },
  calendar: {
    cls: 'lp-brand-chip--calendar',
    label: 'Calendar',
    svg: '<rect x="3" y="4" width="18" height="17" rx="2.5" fill="currentColor" opacity="0.9"/><rect x="5" y="9" width="14" height="10" rx="1" fill="#fff"/>',
  },
  word: {
    cls: 'lp-brand-chip--word',
    label: 'Word .DOCX',
    svg: '<rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" opacity="0.9"/><path d="M7 8l2 8 3-6 3 6 2-8" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  excel: {
    cls: 'lp-brand-chip--excel',
    label: 'Excel .XLSX',
    svg: '<rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" opacity="0.9"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  },
  pdf: {
    cls: 'lp-brand-chip--pdf',
    label: 'Clean PDF',
    svg: '<rect x="4" y="2" width="16" height="20" rx="2.5" fill="currentColor" opacity="0.9"/><path d="M8 10h8M8 14h6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
  },
};

export function brandChipEl(key, customLabel) {
  const b = BRANDS[key] || BRANDS.docs;
  const chip = document.createElement('span');
  chip.className = `lp-brand-chip ${b.cls}`;
  const iconWrap = document.createElement('span');
  iconWrap.className = 'ui-icon';
  iconWrap.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">${b.svg}</svg>`;
  const lbl = document.createElement('span');
  lbl.textContent = customLabel || b.label;
  chip.append(iconWrap, lbl);
  return chip;
}
