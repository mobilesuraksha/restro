const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
initializeApp();
const db = getFirestore();
const km = (a, b, c, d) => { const r = x => x * Math.PI / 180, h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2; return +(12742 * Math.asin(Math.sqrt(h))).toFixed(2); };
const round = n => Math.round(n * 100) / 100;

// Har naye order ka amount menu aur settings se dobara nikalta hai
exports.verifyOrder = onDocumentCreated('orders/{id}', async event => {
  const o = event.data.data();
  const [ps, ss, ...docs] = await Promise.all([db.doc('settings/publicProfile').get(), db.doc('settings/publicService').get(),
    ...o.items.map(i => db.doc('products/' + String(i.id).replace(/\//g, '_')).get())]);
  const p = ps.data() || {}, s = ss.data() || {};
  let invalid = false;
  const items = o.items.map((i, k) => {
    const x = docs[k].data(), qty = Number(i.qty);
    if (!x || x.available === false || !(qty > 0 && qty <= 1000)) { invalid = true; return i; }
    return { ...i, name: x.name, price: Number(x.price), unit: x.unit || '', qty };
  });
  if (invalid) return event.data.ref.update({ status: 'cancelled', note: 'Auto cancel: galat item ya quantity', priceVerified: true, priceChanged: true });
  const subtotal = round(items.reduce((a, i) => a + i.price * i.qty, 0));
  let fee = 0, distanceKm = o.distanceKm ?? null;
  if (o.type === 'delivery') {
    const slabs = (s.slabs || [2, 3, 5, 7, 10].map((k, n) => ({ km: k, fee: 20 + n * 10, on: true }))).filter(x => x.on).sort((a, b) => a.km - b.km);
    if (typeof p.lat === 'number' && typeof o.lat === 'number') {
      distanceKm = km(p.lat, p.lng, o.lat, o.lng);
      const slab = slabs.find(x => x.km >= distanceKm);
      if (!slab) return event.data.ref.update({ status: 'cancelled', note: 'Auto cancel: delivery area se bahar', priceVerified: true });
      fee = s.freeAbove > 0 && subtotal >= s.freeAbove ? 0 : Number(slab.fee);
    } else fee = Number(o.deliveryFee) || 0;
  }
  const total = round(subtotal + fee);
  const advanceDue = o.type === 'bulk' ? Math.round(subtotal * (s.bulkAdvancePct ?? 50) / 100) : 0;
  await event.data.ref.update({ items, subtotal, deliveryFee: fee, total, advanceDue, distanceKm, priceVerified: true, priceChanged: Math.abs(total - o.total) > 0.01 });
});

// Sirf admin kisi bhi account ka password set kar sakta hai
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getAuth } = require('firebase-admin/auth');
const ADMIN_EMAIL = 'rishabhsisodiya86@gmail.com';
exports.setPassword = onCall(async req => {
  const t = req.auth?.token;
  if (!t || t.email !== ADMIN_EMAIL || t.email_verified !== true) throw new HttpsError('permission-denied', 'Sirf admin');
  const email = String(req.data?.email || '').trim().toLowerCase(), password = String(req.data?.password || '');
  if (!email || password.length < 8) throw new HttpsError('invalid-argument', 'Email aur 8+ akshar ka password chahiye');
  let user;
  try { user = await getAuth().getUserByEmail(email); }
  catch (e) {
    if (e.code !== 'auth/user-not-found') throw e;
    await getAuth().createUser({ email, password, emailVerified: true });
    return { created: true };
  }
  await getAuth().updateUser(user.uid, { password, emailVerified: true });
  return { created: false };
});
