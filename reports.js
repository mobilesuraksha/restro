import{esc,secOf,SEC_LBL}from'./common.js';
import{rangeFor,aggregate,unitsStr,fmtQty,dayKey}from'./report-core.js';
const $=id=>document.getElementById(id);
const S={preset:'today',dir:'fwd',from:'',to:'',type:'all',section:'all',cat:'all',status:'pending',q:'',view:'item'};
let G={orders:()=>[],products:()=>[]},last=null;
const PRE=[['today','Aaj'],['tom','Kal'],['7','7 din'],['15','15 din'],['30','30 din'],['custom','Date chuno']];
const VIEWS=[['item','📋 Item-wise'],['day','📅 Din-wise'],['dept','🏷 Department']];
const money=n=>'₹'+Number(n||0).toFixed(0);
const tm=ms=>new Date(ms).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
const dlabel=k=>new Date(k+'T00:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'2-digit',month:'short'});
const sel=(id,opts,v)=>`<select id="${id}" class="p-2 border rounded-xl text-sm font-bold bg-white">${opts.map(o=>`<option value="${esc(o[0])}" ${o[0]===v?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`;
export function buildReports(el,getters){
 G=getters;
 el.innerHTML=`<div class="bg-white border rounded-2xl p-4 mb-4 space-y-3">
 <div id="rpPre" class="flex flex-wrap gap-2"></div>
 <div class="flex flex-wrap gap-3 items-center text-sm font-bold">
  <span id="rpDirBox">${sel('rpDir',[['fwd','Aaj se aage ke din (kitna banana hai)'],['back','Pichhle din (kitna bana)']],S.dir)}</span>
  <span id="rpCustom" class="hidden items-center gap-2">Se <input id="rpFrom" type="date" class="p-2 border rounded-xl"> Tak <input id="rpTo" type="date" class="p-2 border rounded-xl"></span>
 </div>
 <div class="grid grid-cols-2 md:grid-cols-5 gap-2">
  ${sel('rpType',[['all','Sab order type'],['delivery','🛵 Delivery'],['pickup','🛍 Pickup'],['dinein','🍽 Dine-in'],['bulk','📦 Bulk']],S.type)}
  ${sel('rpSec',[['all','Sab department'],['sweets',SEC_LBL.sweets],['restaurant',SEC_LBL.restaurant]],S.section)}
  <span id="rpCatBox"></span>
  ${sel('rpStatus',[['pending','Banana baaki (pending)'],['all','Sab (cancelled chhodkar)'],['done','Complete ho chuke']],S.status)}
  <input id="rpQ" placeholder="Item ka naam…" class="p-2 border rounded-xl text-sm">
 </div></div>
 <div id="rpSum" class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4"></div>
 <div class="flex flex-wrap items-center gap-2 mb-3"><div id="rpViews" class="flex gap-2 flex-wrap"></div><button id="rpCsv" class="ml-auto bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold"><i class="fas fa-file-csv"></i> Excel/CSV</button></div>
 <div id="rpOut"></div>`;
 el.onclick=e=>{const b=e.target.closest('[data-p]');if(b){S.preset=b.dataset.p;render()}const v=e.target.closest('[data-v]');if(v){S.view=v.dataset.v;render()}};
 el.onchange=el.oninput=e=>{const m={rpDir:'dir',rpFrom:'from',rpTo:'to',rpType:'type',rpSec:'section',rpCat:'cat',rpStatus:'status',rpQ:'q'}[e.target.id];if(m){S[m]=e.target.value;render(e.target.id==='rpQ')}};
 $('rpCsv').onclick=csv;render();
}
export const refreshReports=()=>{if($('rpOut'))render(true)};
function render(keepFocus){
 $('rpPre').innerHTML=PRE.map(p=>`<button data-p="${p[0]}" class="px-4 py-2 rounded-xl font-bold text-sm border ${S.preset===p[0]?'bg-orange-600 text-white border-orange-600':'bg-white'}">${p[1]}</button>`).join('');
 $('rpViews').innerHTML=VIEWS.map(v=>`<button data-v="${v[0]}" class="px-4 py-2 rounded-xl font-bold text-sm border ${S.view===v[0]?'bg-slate-900 text-white':'bg-white'}">${v[1]}</button>`).join('');
 const nd=!['today','tom','custom'].includes(S.preset);
 $('rpDirBox').style.display=nd?'':'none';$('rpCustom').style.display=S.preset==='custom'?'flex':'none';
 if(S.preset==='custom'){$('rpFrom').value=S.from;$('rpTo').value=S.to}
 const cats=[...new Set(G.products().map(p=>p.category||'Others'))].sort();
 if(S.cat!=='all'&&!cats.includes(S.cat))S.cat='all';
 const cb=$('rpCatBox');if(cb.dataset.k!==cats.join('|')+S.cat){cb.dataset.k=cats.join('|')+S.cat;cb.innerHTML=sel('rpCat',[['all','Sab category'],...cats.map(c=>[c,c])],S.cat)}
 const r=rangeFor(S);last=aggregate(G.orders(),G.products(),S,secOf,r);
 const T=last.totals,span=`${dlabel(dayKey(r[0]))} – ${dlabel(dayKey(r[1]-1))}`;
 $('rpSum').innerHTML=[['Orders',T.orders,'bg-orange-50 text-orange-700'],['Alag items',T.lines,'bg-blue-50 text-blue-700'],['Total quantity',unitsStr(T.units),'bg-green-50 text-green-700'],['Order value',money(T.value),'bg-purple-50 text-purple-700']].map(c=>`<div class="rounded-2xl p-4 ${c[2]}"><div class="text-xs font-bold uppercase opacity-70">${c[0]}</div><div class="text-xl font-black mt-1 break-words">${esc(c[1])}</div></div>`).join('')+`<div class="col-span-full text-xs text-slate-500 font-bold">📆 ${esc(span)} (order ka banane ka time ke hisab se)</div>`;
 const th=h=>`<th class="p-3">${h}</th>`,wrap=(head,body)=>last.totals.lines?`<div class="bg-white border rounded-2xl overflow-x-auto"><table class="w-full text-left text-sm"><thead class="bg-gray-50 text-xs uppercase text-gray-500"><tr>${head.map(th).join('')}</tr></thead><tbody class="divide-y">${body}</tbody></table></div>`:'<p class="text-slate-400 p-8 text-center bg-white border rounded-2xl">Is filter me koi order nahi mila.</p>';
 const secL=s=>esc(SEC_LBL[s]||s);
 let h='';
 if(S.view==='item')h=wrap(['Item','Department','Category','Total qty','Orders','Sabse pehle'],last.rows.map(x=>`<tr><td class="p-3 font-bold">${esc(x.name)}</td><td class="p-3 text-xs">${secL(x.sec)}</td><td class="p-3 text-xs">${esc(x.cat)}</td><td class="p-3 font-black text-orange-600">${fmtQty(x.qty)} <span class="text-xs font-bold text-slate-500">${esc(x.unit)}</span></td><td class="p-3">${x.orders}</td><td class="p-3 text-xs">${dlabel(dayKey(x.first))} ${tm(x.first)}</td></tr>`).join(''));
 else if(S.view==='day')h=last.totals.lines?last.days.map(d=>`<div class="mb-4"><div class="font-black text-slate-700 mb-2">📅 ${dlabel(d.day)} <span class="text-xs font-bold text-slate-400">· ${d.rows.length} item</span></div>${wrap(['Item','Department','Qty','Orders','Kab tak'],d.rows.map(x=>`<tr><td class="p-3 font-bold">${esc(x.name)}</td><td class="p-3 text-xs">${secL(x.sec)}</td><td class="p-3 font-black text-orange-600">${fmtQty(x.qty)} <span class="text-xs font-bold text-slate-500">${esc(x.unit)}</span></td><td class="p-3">${x.orders}</td><td class="p-3 text-xs">${tm(x.first)}</td></tr>`).join(''))}</div>`).join(''):wrap([],'');
 else h=wrap(['Department','Category','Total qty','Items','Orders'],last.dept.map(x=>`<tr><td class="p-3 font-bold">${secL(x.sec)}</td><td class="p-3">${esc(x.cat)}</td><td class="p-3 font-black text-orange-600">${esc(unitsStr(x.units))}</td><td class="p-3">${x.items}</td><td class="p-3">${x.orders}</td></tr>`).join(''));
 $('rpOut').innerHTML=h;
}
function csv(){
 if(!last||!last.totals.lines)return;
 const q=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"',rows=[['Date','Department','Category','Item','Qty','Unit','Orders','Pehla time']];
 last.days.forEach(d=>d.rows.forEach(x=>rows.push([d.day,x.sec,x.cat,x.name,fmtQty(x.qty),x.unit,x.orders,tm(x.first)])));
 const b=new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');
 a.href=URL.createObjectURL(b);a.download='report-'+dayKey(Date.now())+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
