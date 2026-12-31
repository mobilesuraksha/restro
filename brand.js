// Admin wala naam/tagline har page par lagata hai
import{db,auth}from'./common.js';
import{doc,onSnapshot}from'https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js';
import{onAuthStateChanged}from'https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js';
const orig=new WeakMap();let shop={},unsub=null,retried=false;
try{shop=JSON.parse(localStorage.getItem('rk_brand')||'null')||JSON.parse(localStorage.getItem('rk_cfg_v8')||'null')?.pd||{}}catch(e){}
function swap(t){const{name,tagline}=shop;
 if(name&&!t.includes(name))t=t.replace(/Hamara Restaurant/gi,()=>name);
 if(tagline&&!t.includes(tagline))t=t.replace(/Sweets (&|and) Restaurant/gi,()=>tagline);return t}
function text(n){if(/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode?.nodeName))return;const o=orig.get(n)??n._o??n.nodeValue,v=swap(o);if(v!==n.nodeValue){orig.set(n,o);n.nodeValue=v}}
function walk(el){if(el.nodeType===3)return text(el);const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())text(n)}
function apply(){window.SHOP=shop;walk(document.documentElement);
 if(shop.name)document.querySelectorAll('[data-initials]').forEach(e=>e.textContent=shop.name.split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase());
 if(/^data:image\/|^https:\/\//.test(shop.logo||''))document.querySelectorAll('[data-logo]').forEach(e=>{const i=new Image();i.src=shop.logo;i.alt='';i.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:inherit';e.replaceChildren(i)});
 window.dispatchEvent(new Event('shop'))}
new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(walk))).observe(document.documentElement,{childList:true,subtree:true});
function listen(){if(unsub)return;unsub=onSnapshot(doc(db,'settings','publicProfile'),s=>{if(!s.exists())return;const{updatedAt,...p}=s.data();shop=p;try{localStorage.setItem('rk_brand',JSON.stringify(p))}catch(e){}apply()},()=>{unsub=null;if(auth.currentUser&&!retried){retried=true;listen()}})}
apply();listen();onAuthStateChanged(auth,listen);

// page poora banne ke baad ek baar aur
addEventListener('DOMContentLoaded',apply);
