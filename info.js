(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CAT={Physical:'Fisica',Special:'Speciale',Status:'Di stato'},KIND={m:'Mossa',a:'Abilità',i:'Strumento'};
const cache={};
const get=f=>cache[f]||(cache[f]=fetch('data/'+f+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete cache[f];throw e}));
const dlg=document.createElement('dialog');dlg.id='info';document.body.appendChild(dlg);
dlg.onclick=e=>{if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()};
function target(el){
 const r=el.closest('[data-info]');
 if(r)return{kind:r.dataset.info,name:r.dataset.name,team:false};
 const f=el.closest('#tout label');if(!f)return null;
 const c=f.querySelector('[data-mv],[data-f="ab"],[data-f="it"]');if(!c)return null;
 return{kind:c.dataset.mv!==undefined?'m':c.dataset.f==='ab'?'a':'i',name:c.value.trim(),team:true};
}
async function show(t){
 let body,name=t.name;
 if(!name)body='<p>Scegli prima un valore in questo campo.</p>';
 else try{
  let g;
  if(t.team){const k=$('tgen').value;g=k==='champ'?9:+k}
  else{const m=await get('meta');g=m.find(x=>x.id===$('fmt').value).gen}
  const all=(await get('info-'+g))[t.kind];
  const key=Object.keys(all).find(x=>x.toLowerCase()===name.toLowerCase())||Object.keys(all).find(x=>x.startsWith('Hidden Power')&&name.startsWith(x));
  if(!key)body='<p>Nessuna informazione disponibile.</p>';
  else{name=key;const v=all[key];
   if(t.kind==='m'){const[ty,cat,bp,acc,pp,pr,desc]=v;
    body=`<div>${window.pkTY(ty)}</div><dl><dt>Categoria</dt><dd>${CAT[cat]||cat}</dd><dt>Potenza</dt><dd>${bp||'—'}</dd><dt>Precisione</dt><dd>${acc?acc+'%':'—'}</dd><dt>PP massimi</dt><dd>${pp}</dd>${pr?`<dt>Priorità</dt><dd>${pr>0?'+':''}${pr}</dd>`:''}</dl><p lang="en">${esc(desc||'Nessun effetto aggiuntivo.')}</p>`}
   else body=`<p lang="en">${esc(v||'Nessuna descrizione disponibile.')}</p>`;
  }
 }catch(e){body='<p>Informazioni non caricate. Riprova.</p>'}
 dlg.innerHTML=`<p class="mut">${KIND[t.kind]}</p><h3>${esc(name||'Campo vuoto')}</h3>${body}<button class="link" data-close>Chiudi</button>`;
 if(!dlg.open)dlg.showModal();
}
let timer=null,x=0,y=0,fired=0;
const stop=()=>{clearTimeout(timer);timer=null};
document.addEventListener('pointerdown',e=>{
 stop();if(e.target.closest('.info,dialog'))return;
 const el=e.target;if(!target(el))return;x=e.clientX;y=e.clientY;
 timer=setTimeout(()=>{fired=Date.now();document.activeElement?.blur?.();show(target(el))},500);
});
document.addEventListener('pointermove',e=>{if(timer&&Math.hypot(e.clientX-x,e.clientY-y)>10)stop()});
['pointerup','pointercancel','scroll'].forEach(n=>document.addEventListener(n,stop,true));
document.addEventListener('contextmenu',e=>{if(target(e.target))e.preventDefault()});
document.addEventListener('click',e=>{
 const b=e.target.closest('.info');
 if(b){e.preventDefault();show(target(b));return}
 if(Date.now()-fired<700&&!e.target.closest('dialog')){e.preventDefault();e.stopPropagation()}
},true);
})();
