import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";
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
export const DEF_SVC = { tableOn: true, bookingKm: 0, orderOn: true, orderKm: 0, pickupOn: true, dineinOn: true, advanceOn: true, advanceKm: 0, advanceLeadMin: 30, deliveryOn: true, minOrder: 0, freeAbove: 0, slabs: [2, 3, 5, 7, 10].map((k, i) => ({ km: k, fee: 20 + i * 10, on: true })) };
export async function getCfg() {
  const [p, s] = await Promise.all([getDoc(doc(db, 'settings', 'publicProfile')).catch(() => null), getDoc(doc(db, 'settings', 'publicService')).catch(() => null)]);
  return { p: { name: "Ram Kishan's", tagline: 'Sweets & Restaurant', ...(p && p.exists() ? p.data() : {}) }, s: { ...DEF_SVC, ...(s && s.exists() ? s.data() : {}) } };
}
export const hasLoc = p => typeof p.lat === 'number' && typeof p.lng === 'number';
export const slabFor = (s, d) => (s.slabs || []).filter(x => x.on).sort((a, b) => a.km - b.km).find(x => x.km >= d) || null;
export const maxSlab = s => Math.max(0, ...(s.slabs || []).filter(x => x.on).map(x => x.km));
export function applyBrand(p) { const n = document.getElementById('brandName'), l = document.getElementById('brandLogo'); if (n) n.textContent = p.name; if (l && p.logo) { l.src = p.logo; l.classList.remove('hidden'); } document.title = p.name; }
export function compressImage(file, max = 500, q = .72) { return new Promise((res, rej) => { const r = new FileReader(); r.onerror = rej; r.onload = () => { const i = new Image(); i.onerror = rej; i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; i.src = r.result; }; r.readAsDataURL(file); }); }
export const mapLink = (a, b) => `https://www.google.com/maps?q=${a},${b}`;
