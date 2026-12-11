export const WAREHOUSES = [
  { id: 'UK-MAN', label: 'UK — Manchester' },
  { id: 'US-CA', label: 'US — California' },
  { id: 'US-NJ', label: 'US — New Jersey' },
];

export const INITIAL_KITS = [
  {
    kitId: 'KIT-PRO-RACK',
    name: 'Pro Studio Rack (5-SKU Kit)',
    components: [
      { sku: 'BOX-FRAME-A', qty: 1 },
      { sku: 'BOX-PANEL-B', qty: 2 },
      { sku: 'BOX-PSU-UKUS', qty: 1 },
      { sku: 'BOX-CABLE-HARNESS', qty: 2 },
      { sku: 'BOX-MOUNT-BOLTS', qty: 4 },
    ],
  },
  {
    kitId: 'KIT-FIELD-MINI',
    name: 'Field Sensor Bundle (3-SKU Kit)',
    components: [
      { sku: 'BOX-PANEL-B', qty: 1 },
      { sku: 'BOX-PSU-UKUS', qty: 1 },
      { sku: 'BOX-CABLE-HARNESS', qty: 1 },
    ],
  },
];

export const INITIAL_STOCK = [
  { sku: 'BOX-FRAME-A', name: 'Extruded Aluminum Main Frame', warehouse: 'UK-MAN', onHand: 11, reorderPoint: 10, reorderQty: 40, unitCost: 68, supplierEmail: 'orders@aluframe-uk-demo.co.uk' },
  { sku: 'BOX-PANEL-B', name: 'Acoustic Side Panel Pair', warehouse: 'UK-MAN', onHand: 21, reorderPoint: 20, reorderQty: 60, unitCost: 34, supplierEmail: 'orders@aluframe-uk-demo.co.uk' },
  { sku: 'BOX-PSU-UKUS', name: 'Dual-Voltage 24V Industrial PSU', warehouse: 'UK-MAN', onHand: 14, reorderPoint: 12, reorderQty: 50, unitCost: 42, supplierEmail: 'sales@powercore-shenzhen-demo.com' },
  { sku: 'BOX-CABLE-HARNESS', name: 'Shielded Loom & XLR Harness', warehouse: 'UK-MAN', onHand: 22, reorderPoint: 20, reorderQty: 80, unitCost: 19, supplierEmail: 'sales@powercore-shenzhen-demo.com' },
  { sku: 'BOX-MOUNT-BOLTS', name: 'M6 Stainless Rack Hardware', warehouse: 'UK-MAN', onHand: 42, reorderPoint: 40, reorderQty: 150, unitCost: 7, supplierEmail: 'fasteners@midlandsbolt-demo.co.uk' },

  { sku: 'BOX-FRAME-A', name: 'Extruded Aluminum Main Frame', warehouse: 'US-CA', onHand: 18, reorderPoint: 12, reorderQty: 50, unitCost: 68, supplierEmail: 'westcoast@pacificalu-demo.com' },
  { sku: 'BOX-PANEL-B', name: 'Acoustic Side Panel Pair', warehouse: 'US-CA', onHand: 25, reorderPoint: 20, reorderQty: 60, unitCost: 34, supplierEmail: 'westcoast@pacificalu-demo.com' },
  { sku: 'BOX-PSU-UKUS', name: 'Dual-Voltage 24V Industrial PSU', warehouse: 'US-CA', onHand: 11, reorderPoint: 12, reorderQty: 50, unitCost: 42, supplierEmail: 'sales@powercore-shenzhen-demo.com' },
  { sku: 'BOX-CABLE-HARNESS', name: 'Shielded Loom & XLR Harness', warehouse: 'US-CA', onHand: 30, reorderPoint: 20, reorderQty: 80, unitCost: 19, supplierEmail: 'sales@powercore-shenzhen-demo.com' },
  { sku: 'BOX-MOUNT-BOLTS', name: 'M6 Stainless Rack Hardware', warehouse: 'US-CA', onHand: 64, reorderPoint: 40, reorderQty: 150, unitCost: 7, supplierEmail: 'ops@califastener-demo.com' },

  { sku: 'BOX-FRAME-A', name: 'Extruded Aluminum Main Frame', warehouse: 'US-NJ', onHand: 9, reorderPoint: 10, reorderQty: 40, unitCost: 68, supplierEmail: 'east@atlanticmetal-demo.com' },
  { sku: 'BOX-PANEL-B', name: 'Acoustic Side Panel Pair', warehouse: 'US-NJ', onHand: 28, reorderPoint: 20, reorderQty: 60, unitCost: 34, supplierEmail: 'east@atlanticmetal-demo.com' },
  { sku: 'BOX-PSU-UKUS', name: 'Dual-Voltage 24V Industrial PSU', warehouse: 'US-NJ', onHand: 19, reorderPoint: 12, reorderQty: 50, unitCost: 42, supplierEmail: 'sales@powercore-shenzhen-demo.com' },
  { sku: 'BOX-CABLE-HARNESS', name: 'Shielded Loom & XLR Harness', warehouse: 'US-NJ', onHand: 19, reorderPoint: 20, reorderQty: 80, unitCost: 19, supplierEmail: 'sales@powercore-shenzhen-demo.com' },
  { sku: 'BOX-MOUNT-BOLTS', name: 'M6 Stainless Rack Hardware', warehouse: 'US-NJ', onHand: 55, reorderPoint: 40, reorderQty: 150, unitCost: 7, supplierEmail: 'ops@califastener-demo.com' },
];

export const INITIAL_LEDGER = [
  { ts: '2026-12-10 16:20', warehouse: 'US-NJ', action: 'KIT_SALE (KIT-PRO-RACK x1)', details: 'Deducted 5 child SKUs (Order #SO-9041)' },
  { ts: '2026-12-10 11:05', warehouse: 'UK-MAN', action: 'PO_RECEIPT (BOX-PSU-UKUS +20)', details: 'Inbound shipment #PO-UK-312 verified' },
];
