export default {
  id: 'bom-cockpit',
  order: 20,
  icon: 'boxes',
  shortLabel: { en: 'BOM', vi: 'Kho BOM' },
  category: 'inventory',
  badge: {
    en: 'Multi-Warehouse BOM + .XLSX Backup + PO',
    vi: 'Kho Lắp Ráp BOM Đa Kho + Sao Lưu .XLSX',
  },
  title: {
    en: 'Multi-Warehouse Kit/BOM & Supplier PO Cockpit',
    vi: 'Bàn Điều Hành Kho Định Mức Lắp Ráp (BOM) & Đặt Hàng PO',
  },
  subtitle: {
    en: 'UK / US-CA / US-NJ kit component deduction, movement ledger & 1-file .xlsx sync without Airtable fees',
    vi: 'Trừ lùi linh kiện bộ Kit 3 kho UK / CA / NJ, sổ cái xuất nhập & sao lưu 1 file .xlsx duy nhất',
  },
  presets: ['uk-ca-nj'],
  loadView: () => import('./view.js'),
};
