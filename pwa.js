// App install + update: sab pages ke liye. Classic script, head me sabse pehle (install event miss na ho).
(()=>{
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
  if(evt){const e=evt;evt=null;e.prompt();if((await e.userChoice).outcome==='accepted')show(false)}
  else alert('Chrome menu (⋮) kholein aur "Install app" ya "Add to Home screen" dabayein.\niPhone: Safari > Share > Add to Home Screen.')});
});
if(!('serviceWorker' in navigator))return;
const had=!!navigator.serviceWorker.controller;
navigator.serviceWorker.register('./sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
navigator.serviceWorker.addEventListener('controllerchange',()=>{
 if(!had||document.getElementById('updBar'))return;
 const b=document.createElement('button');b.id='updBar';b.textContent='🔄 Naya update aaya hai, yahan dabayein';b.style.cssText='position:fixed;top:8px;left:8px;right:8px;z-index:100;background:#0f172a;color:#fff;font-weight:800;border-radius:12px;padding:12px';b.onclick=()=>location.reload();document.body.appendChild(b)});
})();
