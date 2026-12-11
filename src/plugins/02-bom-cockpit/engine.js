export function computeMaxBuildableKits(stock, kit, warehouse) {
  let minKits = Infinity;
  for (const req of kit.components) {
    const item = stock.find((s) => s.warehouse === warehouse && s.sku === req.sku);
    const available = item ? Math.floor(item.onHand / req.qty) : 0;
    if (available < minKits) minKits = available;
  }
  return minKits === Infinity ? 0 : Math.max(0, minKits);
}

export function fulfillKitSale(state, { warehouse, kitId, qty = 1 }) {
  const next = structuredClone(state);
  const kit = next.kits.find((k) => k.kitId === kitId);
  if (!kit) return { ok: false, error: 'Kit recipe not found.', state };

  const maxPossible = computeMaxBuildableKits(next.stock, kit, warehouse);
  if (maxPossible < qty) {
    return {
      ok: false,
      error: `Insufficient component stock in ${warehouse} (Max buildable: ${maxPossible} kits).`,
      state,
    };
  }

  const deductedParts = [];
  for (const req of kit.components) {
    const row = next.stock.find((s) => s.warehouse === warehouse && s.sku === req.sku);
    const delta = req.qty * qty;
    row.onHand -= delta;
    deductedParts.push(`${req.sku} -${delta} (now ${row.onHand})`);
  }

  const ts = new Date().toISOString().slice(0, 16).replace('T', ' ');
  next.ledger.unshift({
    ts,
    warehouse,
    action: `KIT_SALE (${kitId} x${qty})`,
    details: deductedParts.join(' • '),
  });

  return { ok: true, state: next };
}

export function receiveRestockForLowItems(state, warehouseFilter = 'ALL') {
  const next = structuredClone(state);
  const touched = [];
  for (const item of next.stock) {
    if (warehouseFilter !== 'ALL' && item.warehouse !== warehouseFilter) continue;
    if (item.onHand <= item.reorderPoint) {
      item.onHand += item.reorderQty;
      touched.push(`${item.warehouse}:${item.sku} +${item.reorderQty}`);
    }
  }
  if (touched.length) {
    const ts = new Date().toISOString().slice(0, 16).replace('T', ' ');
    next.ledger.unshift({
      ts,
      warehouse: warehouseFilter,
      action: `PO_RECEIVED (${touched.length} SKUs)`,
      details: touched.join(' • '),
    });
  }
  return { count: touched.length, state: next };
}

export function getLowStockAlerts(stock, warehouseFilter = 'ALL') {
  return stock.filter(
    (s) => (warehouseFilter === 'ALL' || s.warehouse === warehouseFilter) && s.onHand <= s.reorderPoint
  );
}

export function buildSupplierPoDraft(item) {
  const totalEst = (item.reorderQty * item.unitCost).toFixed(2);
  return {
    to: item.supplierEmail,
    subject: `[PURCHASE ORDER] Replenishment for ${item.sku} -> ${item.warehouse} Warehouse`,
    body: `Hello Supplier Team,\n\nOur ${item.warehouse} warehouse reached the reorder threshold for:\n- SKU: ${item.sku} (${item.name})\n- Current Stock: ${item.onHand} units (Reorder Point: ${item.reorderPoint})\n- Order Quantity Requested: ${item.reorderQty} units\n- Reference Unit Price: $${item.unitCost} (Est. Total: $${totalEst})\n\nPlease confirm dispatch lead time and attach your Proforma Invoice PDF.\n\nBest regards,\nInventory Operations`,
  };
}
