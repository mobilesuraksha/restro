// App install + update: sab pages ke liye. Classic script, head me sabse pehle (install event miss na ho).
(()=>{
// Saved naam turant lagao taaki refresh par default naam na jhalke
try{const p=JSON.parse(localStorage.getItem('rk_brand')||'null')||JSON.parse(localStorage.getItem('rk_cfg_v8')||'null')?.pd;
 if(p?.name){const mo=new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{
  if(n.nodeType!==3||/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode?.nodeName))return;
  const o=n.nodeValue;let v=o.replace(/Hamara Restaurant/gi,()=>p.name);if(p.tagline)v=v.replace(/Sweets (&|and) Restaurant/gi,()=>p.tagline);
  if(v!==o){n._o=o;n.nodeValue=v}})));
 mo.observe(document.documentElement,{childList:true,subtree:true});addEventListener('DOMContentLoaded',()=>mo.disconnect())}}catch(e){}
const me=document.currentScript,float=me.hasAttribute('data-float');
const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
let evt=null,btn=null,box=null;
const show=on=>{if(btn)btn.classList.toggle('hidden',!on);if(box)box.classList.toggle('hidden',!on)};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();evt=e;show(true)});
addEventListener('appinstalled',()=>{evt=null;show(false)});
addEventListener('DOMContentLoaded',()=>{
 btn=document.getElementById('btnInstall');box=document.getElementById('installContainer');
 if(!btn&&float){btn=document.createElement('button');btn.textContent='⬇ App Install Karein';btn.style.cssText='position:fixed;left:12px;bottom:12px;z-index:40;background:#ea580c;color:#fff;font-weight:800;border-radius:99px;padding:12px 18px;box-shadow:0 6px 20px #0004';document.body.appendChild(btn)}
 if(!btn)return;
 show(!installed);
 btn.addEventListener('click',async()=>{
  // Chrome kabhi install event der se bhejta hai: 4 second tak intezar
  if(!evt){const t=btn.innerHTML;btn.disabled=true;btn.textContent='Taiyar ho raha hai…';for(let i=0;i<16&&!evt;i++)await new Promise(r=>setTimeout(r,250));btn.disabled=false;btn.innerHTML=t}
  if(evt){const e=evt;evt=null;e.prompt();if((await e.userChoice).outcome==='accepted')show(false);return}
  const miss=[];for(const f of ['manifest_user.json','icon-user-192.png','icon-user-512.png','sw.js'])try{if(!(await fetch(f,{cache:'no-store'})).ok)miss.push(f)}catch(e){miss.push(f)}
  alert(miss.length?'Ye file server par nahi mili, upload karein:\n'+miss.join('\n'):'Chrome ne abhi install ki ijazat nahi di.\n1. Purana Admin/User app phone se uninstall karein.\n2. Chrome band karke dobara kholein, page par 30 second rukein.\n3. Phir bhi na ho to menu (⋮) > "Add to Home screen" > "Install".\niPhone: Safari > Share > Add to Home Screen.')});
});
if(!('serviceWorker' in navigator))return;
const had=!!navigator.serviceWorker.controller;
navigator.serviceWorker.register('./sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
navigator.serviceWorker.addEventListener('controllerchange',()=>{
 if(!had||document.getElementById('updBar'))return;
 const b=document.createElement('button');b.id='updBar';b.textContent='🔄 Naya update aaya hai, yahan dabayein';b.style.cssText='position:fixed;top:8px;left:8px;right:8px;z-index:100;background:#0f172a;color:#fff;font-weight:800;border-radius:12px;padding:12px';b.onclick=()=>location.reload();document.body.appendChild(b)});
})();
