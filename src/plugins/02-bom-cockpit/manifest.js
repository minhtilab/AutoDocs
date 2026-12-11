export default {
  id: 'bom-cockpit',
  order: 20,
  category: 'inventory',
  badge: {
    en: 'IndexedDB + .XLSX ↔ Sheets BOM + Supplier PO',
    vi: 'IndexedDB + .XLSX ↔ Kho Định Mức BOM + PO',
  },
  title: {
    en: 'Multi-Warehouse Kit/BOM & Supplier PO Cockpit',
    vi: 'Trạm Quản Lý Kho Định Mức Lắp Ráp (BOM) Đa Kho & Tự Tạo PO',
  },
  subtitle: {
    en: '3-warehouse (UK / US-CA / US-NJ) kit deduction, stock ledger & 1-file .xlsx backup without Airtable fees',
    vi: 'Trừ lùi linh kiện theo bộ Kit đa kho (UK / CA / NJ), sổ cái xuất nhập & sao lưu 1 file .xlsx duy nhất',
  },
  presets: ['uk-ca-nj'],
  loadView: () => import('./view.js'),
};
