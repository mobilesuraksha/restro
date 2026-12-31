import{app,auth,db,esc,PERMS}from'./common.js';
import{getFunctions,httpsCallable}from'https://www.gstatic.com/firebasejs/12.8.0/firebase-functions.js';
import{collection,onSnapshot,doc,setDoc,updateDoc,deleteDoc,serverTimestamp}from'https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js';
const $=id=>document.getElementById(id);
const toast=(t,i='success')=>Swal.fire({toast:true,position:'top-end',icon:i,title:t,showConfirmButton:false,timer:2200});
let list=[];
export function buildUsers(el){
 el.innerHTML=`<div class="max-w-3xl space-y-5"><div class="bg-white border rounded-2xl p-5"><h3 class="font-extrabold">Naya Staff User Banayein</h3>
 <p class="text-xs text-slate-500 mt-1">Staff apne Google (Gmail) se login karega. Yahan uska Gmail daalein aur batayein ki wo kya-kya dekh/kar sakta hai. Settings, Delivery & Logo aur Users sirf Admin ke paas rehte hain.</p>
 <div class="grid md:grid-cols-2 gap-3 mt-3"><input id="uName" placeholder="Naam (jaise Ramesh - Counter)" class="p-3 border rounded-xl"><input id="uMail" type="email" placeholder="Staff ka Gmail" class="p-3 border rounded-xl"></div>
 <div id="uPerms" class="flex flex-wrap gap-4 mt-3 text-sm font-bold">${Object.entries(PERMS).map(([k,v])=>`<label class="flex items-center gap-2"><input type="checkbox" data-p="${k}" class="accent-orange-600" ${k==='orders'?'checked':''}> ${v}</label>`).join('')}</div>
 <button id="uAdd" class="mt-4 bg-orange-600 text-white px-6 py-2.5 rounded-xl font-bold">User Save Karo</button></div>
 <div id="uList" class="space-y-3"></div></div>`;
 el.firstElementChild.insertAdjacentHTML('afterbegin',`<div class="bg-white border rounded-2xl p-5"><h3 class="font-extrabold">🔑 Password set / badlein</h3><p class="text-xs text-slate-500 mt-1">Apna (admin), staff ya customer ka Email likhein aur naya password daalein. Apna password badalne ke baad dobara login karein.</p><div class="grid md:grid-cols-3 gap-3 mt-3"><input id="pwMail" type="email" placeholder="Email" class="p-3 border rounded-xl"><input id="pw1" type="password" autocomplete="new-password" placeholder="Naya password (8+)" class="p-3 border rounded-xl"><input id="pw2" type="password" autocomplete="new-password" placeholder="Dobara likhein" class="p-3 border rounded-xl"></div><button id="pwSave" class="mt-3 bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold">Password Badlo</button></div>`);
 $('pwMail').value=auth.currentUser?.email||'';$('pwSave').onclick=setPass;
 $('uAdd').onclick=add;
 $('uList').onclick=click;
 onSnapshot(collection(db,'staff'),sn=>{list=sn.docs.map(d=>({id:d.id,...d.data()}));draw()},e=>toast('Users: '+e.code,'error'));
}
function draw(){
 $('uList').innerHTML=list.sort((a,b)=>(a.name||'').localeCompare(b.name||'')).map(u=>`<div class="bg-white border rounded-2xl p-4 ${u.active===false?'opacity-60':''}"><div class="flex justify-between gap-2 flex-wrap"><div><b>${esc(u.name||'')}</b><div class="text-xs text-slate-500">${esc(u.email||u.id)}</div></div><span class="text-xs font-extrabold rounded-full px-3 py-1 h-fit ${u.active===false?'bg-red-100 text-red-700':'bg-green-100 text-green-700'}">${u.active===false?'BLOCKED':'ACTIVE'}</span></div>
 <div class="flex flex-wrap gap-4 mt-3 text-sm font-bold">${Object.entries(PERMS).map(([k,v])=>`<label class="flex items-center gap-2"><input type="checkbox" data-id="${esc(u.id)}" data-perm="${k}" class="accent-orange-600" ${u.perms&&u.perms[k]?'checked':''}> ${v}</label>`).join('')}</div>
 <div class="flex gap-4 mt-3 text-xs font-bold"><button data-t="${esc(u.id)}" class="text-blue-600">${u.active===false?'Unblock karo':'Block karo'}</button><button data-r="${esc(u.id)}" class="text-red-600">Delete</button></div></div>`).join('')||'<p class="text-slate-400">Abhi koi staff user nahi hai.</p>';
}
async function setPass(){
 const email=$('pwMail').value.trim().toLowerCase(),password=$('pw1').value;
 if(!email||password.length<8)return toast('Email aur kam se kam 8 akshar ka password likhein','warning');
 if(password!==$('pw2').value)return toast('Dono password same nahi hain','warning');
 if(!confirm(email+' ka password badlein?'))return;
 $('pwSave').disabled=true;
 try{await httpsCallable(getFunctions(app),'setPassword')({email,password});$('pw1').value=$('pw2').value='';toast('Password badal gaya')}
 catch(e){toast(['functions/not-found','functions/internal'].includes(e.code)?'Cloud Function deploy nahi hua':esc(e.message),'error')}
 $('pwSave').disabled=false;
}
async function add(){
 const name=$('uName').value.trim(),email=$('uMail').value.trim().toLowerCase();
 if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return toast('Naam aur sahi Gmail likhein','warning');
 const perms={};document.querySelectorAll('#uPerms [data-p]').forEach(c=>perms[c.dataset.p]=c.checked);
 try{await setDoc(doc(db,'staff',email),{name,email,perms,active:true,createdAt:serverTimestamp()});$('uName').value=$('uMail').value='';toast('User ban gaya')}catch(e){toast(e.code||e.message,'error')}
}
async function click(e){
 const t=e.target.closest('[data-t]'),r=e.target.closest('[data-r]');
 try{
  if(t){const u=list.find(x=>x.id===t.dataset.t);await updateDoc(doc(db,'staff',u.id),{active:u.active===false})}
  else if(r&&confirm('Ye user delete karein?'))await deleteDoc(doc(db,'staff',r.dataset.r));
 }catch(err){toast(err.code||err.message,'error')}
}
document.addEventListener('change',async e=>{
 const c=e.target.closest&&e.target.closest('[data-perm]');if(!c)return;
 const u=list.find(x=>x.id===c.dataset.id);if(!u)return;
 try{await updateDoc(doc(db,'staff',u.id),{perms:{...(u.perms||{}),[c.dataset.perm]:c.checked}});toast('Permission update ho gayi')}catch(err){toast(err.code||err.message,'error')}
});
