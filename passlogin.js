// Har login screen par Google ke niche Email + Password
import{auth}from'./common.js';
import{signInWithEmailAndPassword}from'https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js';
const g=document.querySelector('#googleLogin,#googleLoginBtn,#tvGoogleLogin,#gbtn,button[onclick="attemptLogin()"]');
if(g){const d=document.createElement('div');d.className='mt-4 space-y-2 text-slate-900';
 d.innerHTML='<p class="text-xs text-slate-400 font-bold">ya Email aur Password se</p><input type="email" placeholder="Email" autocomplete="username" class="w-full border rounded-xl p-3 text-sm"><input type="password" placeholder="Password" autocomplete="current-password" class="w-full border rounded-xl p-3 text-sm"><button type="button" class="w-full bg-orange-600 text-white rounded-xl py-3 font-bold">Login</button><p class="text-red-600 text-xs"></p>';
 g.after(d);const[m,p]=d.querySelectorAll('input'),b=d.querySelector('button'),err=d.lastElementChild;
 const go=async()=>{b.disabled=true;err.textContent='';try{await signInWithEmailAndPassword(auth,m.value.trim(),p.value);p.value=''}catch(e){err.textContent='Email ya password galat hai, ya ye login abhi chalu nahi hai.'}b.disabled=false};
 b.onclick=go;p.onkeydown=e=>{if(e.key==='Enter')go()}}
