// Pure logic (no Firebase) - report ke hisab-kitab yahin hote hain.
export const dayKey = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const fmtQty = n => { const r = Math.round(n * 100) / 100; return Number.isInteger(r) ? String(r) : String(r); };
export const unitsStr = u => Object.entries(u).map(([k, v]) => fmtQty(v) + ' ' + k).join(' + ') || '0';

// preset: today | tom | 7 | 15 | 30 | custom ; dir: fwd (aaj se aage) | back (pichhle din)
export function rangeFor(p, now = new Date()) {
  const t = new Date(now); t.setHours(0, 0, 0, 0);
  let a, b;
  if (p.preset === 'today') { a = t; b = add(t, 1); }
  else if (p.preset === 'tom') { a = add(t, 1); b = add(t, 2); }
  else if (p.preset === 'custom') {
    a = p.from ? new Date(p.from + 'T00:00:00') : t;
    let e = p.to ? new Date(p.to + 'T00:00:00') : a;
    if (e < a) [a, e] = [e, a];
    b = add(e, 1);
  } else {
    const n = Math.max(1, Number(p.preset) || 7);
    if (p.dir === 'back') { a = add(t, -(n - 1)); b = add(t, 1); } else { a = t; b = add(t, n); }
  }
  return [a.getTime(), b.getTime()];
}

export function aggregate(orders, products, f, secOf, range) {
  const pm = new Map(products.map(p => [p.id, p]));
  const [a, b] = range, q = (f.q || '').trim().toLowerCase();
  const items = new Map(), days = new Map(), dept = new Map(), used = new Set();
  let value = 0; const totalUnits = {};
  for (const o of orders) {
    if (o.status === 'cancelled') continue;
    if (f.status === 'pending' && o.status === 'completed') continue;
    if (f.status === 'done' && o.status !== 'completed') continue;
    if (f.type && f.type !== 'all' && o.type !== f.type) continue;
    const ts = o.scheduledFor || (o.createdAt && o.createdAt.toMillis ? o.createdAt.toMillis() : 0);
    if (!(ts >= a && ts < b)) continue;
    for (const i of o.items || []) {
      const p = pm.get(i.id);
      const sec = i.section || (p ? secOf(p) : 'restaurant');
      const cat = (p && p.category) || 'Others';
      if (f.section && f.section !== 'all' && sec !== f.section) continue;
      if (f.cat && f.cat !== 'all' && cat !== f.cat) continue;
      if (q && !String(i.name || '').toLowerCase().includes(q)) continue;
      const qty = Number(i.qty) || 0; if (qty <= 0) continue;
      const unit = i.unit || 'plate', key = (i.id || i.name) + '|' + unit, dk = dayKey(ts);
      used.add(o.id || o.orderNo);
      value += (Number(i.price) || 0) * qty;
      totalUnits[unit] = (totalUnits[unit] || 0) + qty;
      const bump = (map, k, init) => { let r = map.get(k); if (!r) { r = { ...init, qty: 0, first: ts, orders: new Set() }; map.set(k, r); } r.qty += qty; r.orders.add(o.id || o.orderNo); if (ts < r.first) r.first = ts; return r; };
      bump(items, key, { name: i.name, sec, cat, unit });
      if (!days.has(dk)) days.set(dk, new Map());
      bump(days.get(dk), key, { name: i.name, sec, cat, unit });
      const dr = bump(dept, sec + '|' + cat, { sec, cat, units: {}, lines: new Set() });
      dr.qty = 0; dr.units[unit] = (dr.units[unit] || 0) + qty; dr.lines.add(key);
    }
  }
  const byName = (x, y) => x.sec.localeCompare(y.sec) || x.cat.localeCompare(y.cat) || String(x.name).localeCompare(String(y.name));
  const fin = r => ({ ...r, orders: r.orders.size });
  return {
    totals: { orders: used.size, lines: items.size, units: totalUnits, value },
    rows: [...items.values()].map(fin).sort(byName),
    days: [...days.entries()].sort((x, y) => x[0].localeCompare(y[0])).map(([day, m]) => ({ day, rows: [...m.values()].map(fin).sort(byName) })),
    dept: [...dept.values()].map(r => ({ sec: r.sec, cat: r.cat, units: r.units, items: r.lines.size, orders: r.orders.size })).sort((x, y) => x.sec.localeCompare(y.sec) || x.cat.localeCompare(y.cat)),
  };
}
