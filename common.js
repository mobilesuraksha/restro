import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { getFirestore, doc, getDoc, collection, runTransaction, onSnapshot } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";
import { getAuth, setPersistence, browserLocalPersistence, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";
export const ADMIN_EMAIL = 'rishabhsisodiya86@gmail.com';
const firebaseConfig = { apiKey: "AIzaSyDOSOk-yzUfih7rUlCtuskN5Xa1rfxbBhQ", authDomain: "restaurant-waiting.firebaseapp.com", projectId: "restaurant-waiting", storageBucket: "restaurant-waiting.firebasestorage.app", messagingSenderId: "119262626333", appId: "1:119262626333:web:e51d2685a1b0918b103cf4", measurementId: "G-6HZFX3BW0J" };
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
await setPersistence(auth, browserLocalPersistence);
export const userReady = () => new Promise(r => { const u = onAuthStateChanged(auth, x => { u(); r(x); }, () => r(null)); });
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const km = (a, b, c, d) => { const R = 6371, r = x => x * Math.PI / 180, dl = r(c - a), dn = r(d - b); const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dn / 2) ** 2; return +(2 * R * Math.asin(Math.sqrt(h))).toFixed(2); };
export const getPos = () => new Promise((res, rej) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }), e => rej(new Error(e.code === 1 ? 'Location permission band hai. Browser settings me allow karein.' : 'Location nahi mil paayi.')), { enableHighAccuracy: true, timeout: 15000 }) : rej(new Error('Is device me GPS support nahi hai.')));
export const DEF_SVC = { kmV2: true, onSiteM: 150, bulkOn: true, bulkKm: 0, bulkLeadHours: 24, bulkMinTotal: 0, bulkAdvancePct: 50, tableOn: true, bookingKm: -1, orderOn: true, orderKm: -1, pickupOn: true, dineinOn: true, advanceOn: true, advanceKm: -1, advanceLeadMin: 30, deliveryOn: true, minOrder: 0, freeAbove: 0, slabs: [2, 3, 5, 7, 10].map((k, i) => ({ km: k, fee: 20 + i * 10, on: true })) };
const KMK = ['bookingKm', 'orderKm', 'advanceKm', 'bulkKm'];
function mergeCfg(pd, sd) {
  const s0 = sd ? { ...sd } : {};
  if (sd && !sd.kmV2) KMK.forEach(k => { if (k !== 'bulkKm' && !(s0[k] > 0)) s0[k] = -1; }); // purana 0 = kahin se bhi
  return { p: { name: "Hamara Restaurant", tagline: 'Sweets & Restaurant', ...(pd || {}) }, s: { ...DEF_SVC, ...s0 } };
}
const CK = 'rk_cfg_v8';
async function fetchCfg() {
  const [p, s] = await Promise.all([getDoc(doc(db, 'settings', 'publicProfile')).catch(() => null), getDoc(doc(db, 'settings', 'publicService')).catch(() => null)]);
  const pd = p && p.exists() ? p.data() : null, sd = s && s.exists() ? s.data() : null;
  const strip = o => o ? JSON.parse(JSON.stringify(o, (k, v) => (v && typeof v === 'object' && 'seconds' in v && 'nanoseconds' in v) ? undefined : v)) : null;
  try { if (pd) localStorage.setItem('rk_brand', JSON.stringify(strip(pd))); } catch (e) {}
  try { localStorage.setItem(CK, JSON.stringify({ pd: strip(pd), sd: strip(sd) })); } catch (e) {}
  return mergeCfg(pd, sd);
}
// fast = true: pichli saved settings turant (0 wait), background me refresh. Admin fresh=true se aata hai.
export async function getCfg(fresh = false) {
  if (!fresh) { try { const c = JSON.parse(localStorage.getItem(CK) || 'null'); if (c) { fetchCfg().catch(() => {}); return mergeCfg(c.pd, c.sd); } } catch (e) {} }
  return fetchCfg();
}
// Admin settings badalte hi customer page ko batata hai
export function watchCfg(current, cb) {
  const key = c => JSON.stringify(c, (k, v) => k === 'updatedAt' ? undefined : (v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.entries(v).sort()) : v);
  let last = key(current), pd, sd;
  const run = () => { if (pd === undefined || sd === undefined) return; const c = mergeCfg(pd, sd), k = key(c); if (k !== last) { last = k; cb(c); } };
  onSnapshot(doc(db, 'settings', 'publicProfile'), s => { pd = s.exists() ? s.data() : null; run(); }, () => {});
  onSnapshot(doc(db, 'settings', 'publicService'), s => { sd = s.exists() ? s.data() : null; run(); }, () => {});
}
// ---- Section (Indian Sweets / Restaurant) ----
export const secOf = x => x.section === 'sweets' || x.section === 'restaurant' ? x.section : (/sweet|mithai|mithaai|namkeen|barfi|ladoo|laddu|halwa|peda|kaju|rasgulla|jalebi|bakery|dry ?fruit/i.test(x.category || '') ? 'sweets' : 'restaurant');
export const SEC_LBL = { sweets: '🍬 Indian Sweets', restaurant: '🍛 Restaurant' };
// ---- Distance limit: <0 = kahin se bhi, 0 = sirf restaurant/shop par, >0 = utne km tak ----
export const unlimited = l => l == null || l < 0;
export const limLabel = (l, s) => unlimited(l) ? 'Kahin se bhi' : l === 0 ? `Sirf restaurant/shop par (${s.onSiteM || 150} m)` : `${l} km tak`;
export function geoCheck(lim, s, p, dist) {
  if (unlimited(lim) || !hasLoc(p)) return { ok: true };
  if (dist == null) return { ok: false, needLoc: true, msg: 'Location allow karein' };
  const L = lim === 0 ? (s.onSiteM || 150) / 1000 : lim;
  if (dist <= L) return { ok: true };
  return { ok: false, msg: lim === 0 ? `Ye sirf restaurant/shop par aakar ho sakta hai (aap ${dist} km door ho)` : `Aap ${dist} km door ho (limit ${lim} km)` };
}
export const hasLoc = p => typeof p.lat === 'number' && typeof p.lng === 'number';
export const slabFor = (s, d) => (s.slabs || []).filter(x => x.on).sort((a, b) => a.km - b.km).find(x => x.km >= d) || null;
export const maxSlab = s => Math.max(0, ...(s.slabs || []).filter(x => x.on).map(x => x.km));
export function applyBrand(p) { const n = document.getElementById('brandName'), l = document.getElementById('brandLogo'); if (n) n.textContent = p.name; if (l && p.logo) { l.src = p.logo; l.classList.remove('hidden'); } document.title = p.name; }
export function compressImage(file, max = 500, q = .72) { return new Promise((res, rej) => { const r = new FileReader(); r.onerror = rej; r.onload = () => { const i = new Image(); i.onerror = rej; i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; i.src = r.result; }; r.readAsDataURL(file); }); }
export const mapLink = (a, b) => `https://www.google.com/maps?q=${encodeURIComponent(a)},${encodeURIComponent(b)}`;

// ---- Staff roles: admin (sab) ya staff (Admin -> Users me di gayi permissions) ----
export const PERMS = { queue: 'Queue & Tables', orders: 'Orders', menu: 'Menu / Products', reports: 'Reports' };
export async function getRole(u) {
  if (!u) return null;
  const em = (u.email || '').toLowerCase();
  if (em === ADMIN_EMAIL.toLowerCase()) return { admin: true, name: 'Admin', perms: { queue: true, orders: true, menu: true, reports: true } };
  try { const s = await getDoc(doc(db, 'staff', em)); if (s.exists() && s.data().active !== false) return { admin: false, name: s.data().name || em, perms: s.data().perms || {} }; } catch (e) {}
  return null;
}

// ---- Unique number: counter + document ek hi transaction me ----
export async function addNumbered(col, kind, field, data) {
  const c = doc(db, 'counters', kind), ref = doc(collection(db, col));
  for (let i = 0; ; i++) {
    try {
      return await runTransaction(db, async t => { const s = await t.get(c), n = s.exists() ? s.data().n + 1 : (kind === 'orders' ? 10001 : 1001); t.set(c, { n }); t.set(ref, { ...data, [field]: n }); return n; });
    } catch (e) { if (i >= 3 || e.code !== 'permission-denied') throw e; await new Promise(r => setTimeout(r, 300 * (i + 1))); }
  }
}

// Location mil jaane tak: permission ON hote hi ya app par wapas aate hi dobara koshish
export function autoRetry(need, fn) {
  const go = () => { if (document.visibilityState === 'visible' && need()) fn(); };
  document.addEventListener('visibilitychange', go);
  navigator.permissions?.query({ name: 'geolocation' }).then(p => { p.onchange = go; }).catch(() => {});
}
