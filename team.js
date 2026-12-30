(()=>{
const IC={Normal:'<circle cx="12" cy="12" r="7"/>',Fire:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 1 3 2 3 2-2 1-5 1-8z"/>',Water:'<path d="M3 9q3-3 6 0t6 0t6 0M3 15q3-3 6 0t6 0t6 0"/>',Electric:'<path d="M14 3 6 14h5l-1 7 8-11h-5z"/>',Grass:'<path d="M12 21v-9M12 13C6 13 4 9 4 5c5 0 8 3 8 8zM12 15c5 0 8-3 8-7-5 0-8 3-8 7z"/>',Ice:'<path d="M12 3v18M4 7.5l16 9M20 7.5l-16 9"/>',Fighting:'<g fill="#fff" stroke="none"><rect x="4" y="5" width="3.7" height="8" rx="1.8"/><rect x="8.1" y="4" width="3.7" height="9" rx="1.8"/><rect x="12.2" y="4" width="3.7" height="9" rx="1.8"/><rect x="16.3" y="5" width="3.7" height="8" rx="1.8"/><path d="M4 13.6h16V15c0 2-1 3.5-2.5 4.3V22h-10v-2.7C5.5 18 4 16 4 14z"/></g><path d="M3.5 14.5h9a1.8 1.8 0 0 1 0 3.6H9" stroke="#b5322b" stroke-width="1.3"/>',Poison:'<circle cx="9" cy="15" r="5"/><circle cx="17" cy="9" r="3"/><circle cx="9" cy="5" r="2"/>',Ground:'<path d="M3 7h18M3 12h7l3 3 3-3h5M3 18h18"/>',Flying:'<path d="M3 8h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 18h6"/>',Psychic:'<path d="M2 12q10-12 20 0-10 12-20 0z"/><circle cx="12" cy="12" r="3"/>',Bug:'<ellipse cx="12" cy="14" rx="5" ry="7"/><path d="M12 7v14M9 8 6 3M15 8l3-5M7 12H3M17 12h4M7 17l-3 3M17 17l3 3"/>',Rock:'<path d="M7 5h9l5 8-4 6H6l-3-7zM7 5l5 7 9 1M12 12l-6 7"/>',Ghost:'<path d="M5 21V11a7 7 0 0 1 14 0v10l-3-2-2 2-2-2-2 2-2-2zM9 11h.01M15 11h.01"/>',Dragon:'<path fill="#fff" stroke="none" d="M2 2l6 5 4-2 4 2 6-5-2 8 1 3-4 2-2 6-3 2-3-2-2-6-4-2 1-3z"/><path fill="#5b32d6" stroke="none" d="M7 10.5l4 1.5-1 2zM17 10.5L13 12l1 2zM10 18h1.2v1.2H10zM12.8 18H14v1.2h-1.2z"/>',Dark:'<path d="M19 15A9 9 0 0 1 9 3a9 9 0 1 0 10 12z"/>',Steel:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><circle cx="12" cy="12" r="3.5"/>',Fairy:'<path d="M12 3q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9z"/>'};
window.pkIC=IC;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEYS=['champ','9','8','7','6','5','4','3','2','1'];
const label=k=>k==='champ'?'Champions':'Generazione '+k;
const NATS={Hardy:[],Lonely:[1,2],Brave:[1,5],Adamant:[1,3],Naughty:[1,4],Bold:[2,1],Docile:[],Relaxed:[2,5],Impish:[2,3],Lax:[2,4],Timid:[5,1],Hasty:[5,2],Serious:[],Jolly:[5,3],Naive:[5,4],Modest:[3,1],Mild:[3,2],Quiet:[3,5],Bashful:[],Rash:[3,4],Calm:[4,1],Gentle:[4,2],Sassy:[4,5],Careful:[4,3],Quirky:[]};
const ST=['PS','Att','Dif','AtS','DiS','Vel'];
const PS=['HP','Atk','Def','SpA','SpD','Spe'];
let key='9',D=null,team=[],cur=0,db=null,uid=null,timer=null,chain=Promise.resolve(),ready=false,token=0;
const files={};
let num10=1;
const tid=()=>'team-'+key+(num10>1?'-'+num10:'');
const blank=()=>({p:'',lv:key==='champ'||key==='9'?50:100,ab:'',it:'',tera:'',nat:'Hardy',mv:['','','',''],ev:[0,0,0,0,0,0],iv:key<3&&key!=='champ'?[15,15,15,15,15,15]:[31,31,31,31,31,31]});
const gen=()=>key==='champ'?9:+key;
const champ=()=>key==='champ';
const old=()=>gen()<3;
const cols=()=>gen()===1?[0,1,2,3,5]:[0,1,2,3,4,5];
const stName=i=>gen()===1&&i===3?'Spe':ST[i];
function calc(s,sp){
 const n=NATS[s.nat]||[];
 return cols().map((i,k)=>{
  const B=sp.b[k],L=s.lv;
  if(old()){
   let dv=s.iv[gen()===2&&i===4?3:i];
   if(i===0)dv=(s.iv[1]&1)*8+(s.iv[2]&1)*4+(s.iv[5]&1)*2+(s.iv[3]&1);
   const c=Math.floor(((B+dv)*2+63)*L/100);return i===0?c+L+10:c+5}
  const m=n[0]===i?1.1:n[1]===i?.9:1;
  if(i===0&&s.p==='Shedinja')return 1;
  if(champ())return i===0?B+75+s.ev[0]:Math.floor((B+20+s.ev[i])*m+1e-9);
  const c=Math.floor((2*B+s.iv[i]+Math.floor(s.ev[i]/4))*L/100);
  return i===0?c+L+10:Math.floor((c+5)*m+1e-9)});
}
function paste(){
 return team.filter(s=>s.p).map(s=>{
  const L=[s.p+(s.it?' @ '+s.it:'')];
  if(s.ab)L.push('Ability: '+s.ab);
  if(!champ()&&s.lv!==100)L.push('Level: '+s.lv);
  if(key==='9'&&s.tera)L.push('Tera Type: '+s.tera);
  if(!old()){const e=s.ev.map((v,i)=>v?v+' '+PS[i]:'').filter(Boolean);if(e.length)L.push('EVs: '+e.join(' / '));L.push(s.nat+' Nature')}
  if(!champ()){const iv=cols().filter(i=>i||!old()).map(i=>old()?(s.iv[i]<15?s.iv[i]*2+' '+PS[i]:''):(s.iv[i]<31?s.iv[i]+' '+PS[i]:'')).filter(Boolean);if(iv.length)L.push('IVs: '+iv.join(' / '))}
  s.mv.filter(Boolean).forEach(m=>L.push('- '+m));return L.join('\n')}).join('\n\n');
}
const status=t=>{const e=$('tstat');if(e)e.textContent=t};
function save(){
 if(!ready)return;
 const id=tid(),body={slots:JSON.parse(JSON.stringify(team))};
 try{localStorage.setItem(id,JSON.stringify(body))}catch(e){}
 clearTimeout(timer);
 if(!db){status('Salvata solo in questo browser');return}
 status('Salvataggio…');
 timer=setTimeout(()=>{chain=chain.then(()=>db.collection('data/users/'+uid).doc(id).set(body)).then(()=>status('Squadra salvata'),()=>status('Salvataggio online non riuscito'))},700);
}
async function connect(){
 try{const d=await window.claude?.use('db'),u=await window.claude?.use('user');if(d&&u){uid=await u.id();if(uid)db=d}}catch(e){}
}
let connected=null;
let names={};
try{names=JSON.parse(localStorage.getItem('team-names'))||{}}catch(e){}
const labels=()=>{[...$('tnum').options].forEach(o=>{const n=+o.value,id='team-'+key+(n>1?'-'+n:'');o.textContent=names[id]||'Squadra '+n})};
function rename(v){
 const id=tid(),name=v.trim().slice(0,30);
 if(name)names[id]=name;else delete names[id];
 labels();
 try{localStorage.setItem('team-names',JSON.stringify(names))}catch(e){}
 if(!db){status('Nome salvato solo in questo browser');return}
 status('Salvataggio del nome…');
 chain=chain.then(async()=>{const d=db.collection('data/users/'+uid).doc('team-names'),s=await d.get(),all=Object.assign({},s.exists?s.data():{});if(name)all[id]=name;else delete all[id];await d.set(all)}).then(()=>status('Nome salvato'),()=>status('Nome non salvato online'));
}
const extra={};
const get=f=>extra[f]||(extra[f]=fetch('data/'+f+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete extra[f];throw e}));
const base=n=>n.replace(/-Mega.*$/,'').replace(/^Floette-.*/,'Floette').replace(/^(Basculegion|Meowstic)-.*/,'$1').replace(/^Vivillon-.*/,'Vivillon');
let source='';
const rec=(n,sub)=>`<button class="link" data-add="${esc(n)}">${esc(n)} <span class="mut">${sub}</span></button>`;
async function suggest(){
 const box=$('sugg'),s=team[cur];if(!box||!D.sp[s.p])return;
 const k=key,name=s.p,alive=()=>box.isConnected&&k===key&&team[cur].p===name;
 try{
  const meta=await get('meta');
  const fm=meta.filter(m=>champ()?m.id.startsWith('champ'):m.gen===gen()&&!m.id.startsWith('champ'));
  const data=await Promise.all(fm.map(m=>get(m.id)));
  const found=fm.map((m,i)=>({m,p:data[i].find(x=>x.n===name)})).filter(x=>x.p&&x.p.x.length);
  const off=champ()?await get('official'):null;
  if(!alive())return;
  const sel=found.find(x=>x.m.id===source)||found[0];
  let h=`<section class="card"><h3>Compagni consigliati · Showdown</h3>`;
  if(sel)h+=`<label>Formato<select data-source>${found.map(x=>opt(x.m.id,x.m.label,sel.m.id)).join('')}</select></label><div class="chips" style="margin-top:8px">${sel.p.x.map(([n,v])=>rec(n,Math.round(v*100)+'%')).join('')}</div><p class="mut">Quanto spesso compaiono in squadra con ${esc(name)} · ladder, ${sel.m.month||'data non indicata'}.</p>`;
  else h+=`<p class="mut">Nessun dato per ${esc(name)} nei formati disponibili.</p>`;
  h+='</section>';
  if(off){
   const b=base(name),teams=off.filter(t=>t.some(x=>base(x)===b)),c={};
   teams.forEach(t=>t.forEach(x=>{if(base(x)!==b)c[x]=(c[x]||0)+1}));
   const top=Object.entries(c).sort((a,z)=>z[1]-a[1]||a[0].localeCompare(z[0])).slice(0,6);
   h+=`<section class="card"><h3>Compagni consigliati · tornei ufficiali</h3>${top.length?`<div class="chips">${top.map(([n,v])=>rec(n,v+' su '+teams.length)).join('')}</div>`:`<p class="mut">${esc(name)} non compare nelle squadre raccolte.</p>`}<p class="mut">${off.length} squadre: top 50 del Regional di Las Vegas (4–6 dicembre 2026) e top 12 di Francoforte (26–27 settembre 2026), Regolamento M-C. Le Megaevoluzioni sono contate insieme alla forma base.</p></section>`;
  }
  box.innerHTML=h;
 }catch(e){if(alive())box.innerHTML='<p class="mut">Consigli non caricati.</p>'}
}
function add(n){
 if(!D.sp[n]){status('Pokémon non disponibile qui');return}
 if(team.some(t=>t.p&&base(t.p)===base(n))){status(n+' è già in squadra');return}
 const i=team.findIndex(t=>!t.p);if(i<0){status('Squadra piena: svuota un posto');return}
 team[i]=Object.assign(blank(),{p:n});save();draw();status(n+' aggiunto al posto '+(i+1));
}
async function open(k){
 const my=++token;key=k;ready=false;cur=0;
 $('tout').textContent='Caricamento…';
 let data,stored=null,failed=false;
 try{data=files[k]||(files[k]=await fetch('data/team-'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}))}catch(e){if(my===token)$('tout').textContent='Dati non caricati. Ricarica la pagina.';return}
 await (connected||(connected=connect()));
 if(db){try{await chain;const s=await Promise.race([db.collection('data/users/'+uid).doc(tid()).get(),new Promise((_,no)=>setTimeout(no,10000))]);if(s.exists)stored=s.data()}catch(e){failed=true}}
 if(db){try{const s=await db.collection('data/users/'+uid).doc('team-names').get();if(s.exists)names=Object.assign({},s.data())}catch(e){}}
 if(!stored){try{stored=JSON.parse(localStorage.getItem(tid()))}catch(e){}}
 if(my!==token)return;
 labels();
 D=data;team=[0,1,2,3,4,5].map(i=>Object.assign(blank(),JSON.parse(JSON.stringify(stored?.slots?.[i]||{}))));
 ready=!(failed&&!stored);
 draw();
 status(!ready?'Non riesco a leggere la squadra salvata: le modifiche non vengono salvate. Ricarica la pagina.':db?'':'Le squadre restano solo in questo browser');
}
const opt=(v,t,sel)=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(t)}</option>`;
const list=(id,a)=>`<datalist id="${id}">${a.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`;
function draw(){
 const s=team[cur],sp=D.sp[s.p];
 
 const mega=n=>/-Mega($|-)/.test(n)?'<span class="mega" role="img" aria-label="Megaevoluzione" title="Megaevoluzione"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19V5l7 9 7-9v14"/></svg></span>':'';
 const badge=t=>{const m=D.sp[t.p];return m?`<span class="dots">${m.t.map(x=>`<span class="dot" role="img" aria-label="${window.pkIT[x]||x}" title="${window.pkIT[x]||x}" style="background:${window.pkCOL[x]||'#666'}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${IC[x]||''}</svg></span>`).join('')}</span>`:''};
 const slots=team.map((t,i)=>`<button class="slot${i===cur?' on':''}" data-slot="${i}">${badge(t)}<span style="display:flex;align-items:center;justify-content:center;gap:4px">${D.sp[t.p]?`<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${D.sp[t.p].num}.png" alt="" width="36" height="36" style="flex:none;object-fit:contain" onerror="this.remove()">`:''}<span style="min-width:0">${esc(t.p.replace(/-Mega(?=$|-)-?/,' ').trim()||'Posto '+(i+1))}</span>${mega(t.p)}</span></button>`).join('');
 let h=`<label style="margin-bottom:12px">Nome della squadra<input id="t-name" maxlength="30" value="${esc(names[tid()]||'')}" placeholder="Squadra ${num10}" autocomplete="off"></label><div class="slots">${slots}</div><section class="card"><label>Pokémon<input id="t-p" list="dl-p" value="${esc(s.p)}" placeholder="Nome in inglese" autocomplete="off"></label>${list('dl-p',Object.keys(D.sp).filter(n=>n===D.sp[n].bs||!D.sp[D.sp[n].bs]).sort((a,b)=>D.sp[a].num-D.sp[b].num))}`;
 if(sp){
  const T=window.pkTY;
  const forms=Object.keys(D.sp).filter(n=>n!==s.p&&D.sp[n].num===sp.num);
  if(forms.length)h+=`<label style="margin:10px 0">Varianti<select data-variant>${[s.p,...forms].sort().map(n=>opt(n,n,s.p)).join('')}</select></label>`;
  h+=`<div style="display:flex;flex-wrap:wrap;align-items:center">${sp.t.map(x=>T(x)).join('')}</div><div class="two">
  ${champ()?'':`<label>Livello<input type="number" inputmode="numeric" data-f="lv" min="1" max="100" value="${s.lv}"></label>`}
  ${gen()>2?`<label>Abilità<select data-f="ab">${opt('','Scegli',s.ab)}${sp.ab.map(a=>opt(a,a,s.ab)).join('')}</select><button type="button" class="info" aria-label="Cosa fa">i</button></label>`:''}
  ${gen()>1?`<label>Strumento<input data-f="it" list="dl-i" value="${esc(s.it)}" autocomplete="off"><button type="button" class="info" aria-label="Cosa fa">i</button></label>${list('dl-i',D.items)}`:''}
  ${key==='9'?`<label>Teratipo<select data-f="tera">${opt('','Scegli',s.tera)}${[...Object.keys(D.chart),'Stellar'].map(t=>opt(t,window.pkIT[t]||t,s.tera)).join('')}</select></label>`:''}
  ${gen()>2?`<label>Natura<select data-f="nat">${Object.entries(NATS).map(([n,m])=>opt(n,(window.pkNAT[n]||n)+(m.length?` (+${ST[m[0]]} −${ST[m[1]]})`:''),s.nat)).join('')}</select></label>`:''}
  </div><h3>Mosse</h3><div class="two">${s.mv.map((m,i)=>`<label>Mossa ${i+1}<input data-mv="${i}" list="dl-m" value="${esc(m)}" autocomplete="off"><button type="button" class="info" aria-label="Cosa fa">i</button></label>`).join('')}</div>${list('dl-m',sp.mv.map(i=>D.moves[i]))}<p class="mut" id="warn"></p></section>
  <section class="card"><h3>Statistiche</h3><div class="grid ${champ()?'g3':old()?'g3':'g4'}"><span></span><span>Base</span>${old()?'':`<span>${champ()?'Punti':'EV'}</span>`}${champ()?'':`<span>${old()?'DV':'IV'}</span>`}<span>Totale</span>
  ${cols().map((i,k)=>`<b>${stName(i)}</b><span>${sp.b[k]}</span>${old()?'':`<input type="number" inputmode="numeric" data-ev="${i}" min="0" max="${champ()?32:252}" value="${s.ev[i]}" aria-label="${champ()?'Punti':'EV'} ${stName(i)}">`}${champ()?'':old()&&(i===0||(gen()===2&&i===4))?'<span class="mut">auto</span>':`<input type="number" inputmode="numeric" data-iv="${i}" min="0" max="${old()?15:31}" value="${s.iv[i]}" aria-label="${old()?'DV':'IV'} ${stName(i)}">`}<strong data-tot="${k}"></strong>`).join('')}</div>
  <p class="mut" id="left"></p></section><button class="link" data-clear>Svuota questo posto</button>`;
 }else h+=`<p class="mut">${s.p?'Nome non trovato in questa generazione.':'Scegli un Pokémon per questo posto.'}</p></section>`;
 if(sp)h+='<div id="sugg" style="margin-top:12px"></div>';
 h+=`<section class="card" style="margin-top:12px"><h3>La squadra è efficace contro</h3><div id="strong"></div></section>
 <section class="card"><h3>Debolezze della squadra</h3><div id="weak"></div></section>
 <section class="card"><h3>Confronto velocità</h3><div id="speed"></div></section>
 <section class="card"><h3>Importa da Showdown</h3><textarea id="imtext" rows="6" aria-label="Testo della squadra da importare" placeholder="Incolla qui la squadra">${esc(imText)}</textarea><button class="link" data-import>Importa in questa squadra</button><p class="mut" id="immsg" role="status"></p></section>
 <section class="card"><h3>Esporta per Showdown</h3><button class="link" data-copy>Copia squadra</button><textarea id="paste" readonly rows="8" aria-label="Squadra in formato Showdown"></textarea></section><p class="mut" id="tstat" role="status"></p>`;
 const st=$('tstat')?.textContent;$('tout').innerHTML=h;if(st)status(st);imArmed='';refresh();suggest();
}
let imText='',imArmed='',rival='';
const spe=(s,sp)=>{const v=calc(s,sp);return v[v.length-1]};
async function speed(){
 const box=$('speed');if(!box)return;
 const k=key,mine=team.filter(t=>D.sp[t.p]).map(t=>JSON.parse(JSON.stringify(t)));
 if(!mine.length){box.innerHTML='<span class="mut">Aggiungi Pokémon per vedere il confronto.</span>';return}
 try{
  const meta=await get('meta');
  const fm=meta.filter(m=>champ()?m.id.startsWith('champ'):m.gen===gen()&&!m.id.startsWith('champ'));
  const m=fm.find(x=>x.id===rival)||fm[0];
  const data=await get(m.id);
  if(k!==key||!box.isConnected)return;
  const top=data.filter(p=>D.sp[p.n]).slice(0,20);
  const open_=[...box.querySelectorAll('details')].map(d=>d.open);
  box.innerHTML=`<label>Avversari: i più usati in<select data-rival>${fm.map(x=>opt(x.id,x.label,m.id)).join('')}</select></label>`+mine.map((t,j)=>{
   let v=spe(t,D.sp[t.p]);const scarf=t.it==='Choice Scarf';if(scarf)v=Math.floor(v*1.5);
   const foes=top.filter(p=>p.n!==t.p).map(p=>{
    const f=Object.assign(blank(),{p:p.n,lv:t.lv});
    if(p.s.length){const[n,e]=p.s[0][0].split(':');f.nat=n;f.ev=e.split('/').map(Number)}
    return[p.n,spe(f,D.sp[p.n])]});
   const fast=foes.filter(f=>f[1]>v).sort((a,b)=>b[1]-a[1]),tie=foes.filter(f=>f[1]===v),beat=foes.length-fast.length-tie.length;
   const chips=a=>a.map(f=>`<span class="pill">${esc(f[0])} <b>${f[1]}</b></span>`).join('');
   return `<details${open_[j]?' open':''}><summary>${esc(t.p)} · ${v}${scarf?' (con Choice Scarf)':''}<span class="mut"> · superi ${beat} su ${foes.length}</span></summary>${fast.length?`<p class="mut">Più veloci di te</p><div class="chips">${chips(fast)}</div>`:'<p class="mut">Nessuno è più veloce di te.</p>'}${tie.length?`<p class="mut">Stessa velocità</p><div class="chips">${chips(tie)}</div>`:''}</details>`}).join('')
   +`<p class="mut">Tocca un nome per i dettagli. Gli avversari usano la loro distribuzione più comune, al tuo stesso livello, senza strumenti, abilità, meteo o modifiche in lotta.</p>`;
 }catch(e){if(box.isConnected)box.innerHTML='<span class="mut">Confronto non caricato.</span>'}
}
function parse(text){
 const found=[],bad=[];
 const keys=Object.keys(D.sp),match=(a,v)=>a.find(x=>x.toLowerCase()===v.toLowerCase());
 const stats=(line,into)=>line.split('/').forEach(x=>{const r=x.trim().match(/^(\d+)\s+(\w+)$/);if(r){const i=PS.findIndex(n=>n.toLowerCase()===r[2].toLowerCase());if(i>=0)into(i,+r[1])}});
 for(const block of text.replace(/\r/g,'').split(/\n\s*\n/)){
  const L=block.split('\n').map(x=>x.trim()).filter(x=>x&&!x.startsWith('==='));if(!L.length)continue;
  let[head,item='']=L[0].split(' @ ');head=head.replace(/\s*\((M|F)\)\s*$/,'');
  const nick=head.match(/\(([^()]+)\)\s*$/);const raw=(nick?nick[1]:head).trim();
  const name=match(keys,raw);if(!name){bad.push(raw);continue}
  const s=Object.assign(blank(),{p:name,lv:100});if(champ())s.lv=50;
  s.it=match(D.items,item.trim())||item.trim();
  let moves=0,r;
  for(const l of L.slice(1)){
   if(r=l.match(/^Ability:\s*(.+)/i))s.ab=match(D.sp[name].ab,r[1])||'';
   else if(r=l.match(/^Level:\s*(\d+)/i))s.lv=Math.max(1,Math.min(100,+r[1]));
   else if(r=l.match(/^Tera Type:\s*(\w+)/i))s.tera=match([...Object.keys(D.chart),'Stellar'],r[1])||'';
   else if(r=l.match(/^EVs:\s*(.+)/i)){if(!old()){let left=champ()?66:510;stats(r[1],(i,v)=>{s.ev[i]=Math.min(v,champ()?32:252,left);left-=s.ev[i]})}}
   else if(r=l.match(/^IVs:\s*(.+)/i))stats(r[1],(i,v)=>{s.iv[i]=old()?Math.min(15,Math.floor(v/2)):Math.min(31,v)});
   else if(r=l.match(/^(\w+) Nature/i))s.nat=match(Object.keys(NATS),r[1])||'Hardy';
   else if(l.startsWith('-')&&moves<4){const v=l.slice(1).split(' / ')[0].replace(/[\[\]]/g,'').trim();s.mv[moves++]=match(D.moves,v)||v}
  }
  found.push(s);
 }
 return{found,bad};
}
function importTeam(btn){
 const msg=$('immsg');imText=$('imtext').value;
 if(!ready){msg.textContent='La squadra non è pronta: ricarica la pagina.';return}
 const{found,bad}=parse(imText);
 if(!found.length){msg.textContent=bad.length?'Non disponibili in questa generazione: '+bad.join(', '):'Non ho trovato nessun Pokémon nel testo.';return}
 if(team.some(t=>t.p)&&imArmed!==imText){imArmed=imText;btn.textContent='Conferma: sostituisci la squadra';msg.textContent='La squadra attuale verrà sostituita.';return}
 team=[0,1,2,3,4,5].map(i=>found[i]||blank());cur=0;imText='';save();draw();
 const n=Math.min(6,found.length);
 $('immsg').textContent=(n===1?'Importato 1 Pokémon.':'Importati '+n+' Pokémon.')+(bad.length?' Non riconosciuti: '+bad.join(', '):'');
}
const FIXED=['Seismic Toss','Night Shade','Dragon Rage','Sonic Boom','Super Fang','Endeavor','Counter','Mirror Coat','Metal Burst','Final Gambit','Psywave','Nature\u2019s Madness','Ruination','Comeuppance','Bide'];
async function strong(){
 const box=$('strong');if(!box)return;
 const k=key,snap=team.map(t=>({p:t.p,mv:[...t.mv]})).filter(t=>D.sp[t.p]);
 if(!snap.length){box.innerHTML='<span class="mut">Aggiungi Pokémon per vedere il riepilogo.</span>';return}
 let info;try{info=(await get('info-'+(k==='champ'?9:k))).m}catch(e){box.innerHTML='<span class="mut">Riepilogo non caricato.</span>';return}
 if(k!==key||!box.isConnected)return;
 let byType=0;
 const atk=snap.map(t=>{const a=t.mv.map(m=>{if(!m||FIXED.includes(m))return null;const v=info[m]||(m.startsWith('Hidden Power ')?[m.slice(13),'Special']:null);return v&&v[1]!=='Status'?v[0]:null}).filter(Boolean);if(a.length)return a;byType++;return D.sp[t.p].t});
 const rows=Object.keys(D.chart).map(d=>[d,atk.filter(a=>a.some(x=>D.chart[d][x]>1)).length]).sort((a,b)=>b[1]-a[1]);
 const no=rows.filter(r=>!r[1]);
 box.innerHTML=(rows.filter(r=>r[1]).map(([t,n])=>window.pkTY(t,` ${n} Pokémon`)).join('')||'<span class="mut">Nessun tipo colpito in modo superefficace.</span>')
  +(no.length&&no.length<rows.length?`<p class="mut">Nessuno è superefficace contro:</p>${no.map(r=>window.pkTY(r[0])).join('')}`:'')
  +`<p class="mut">Calcolato sulle mosse d’attacco scelte${byType?'; per chi non ne ha, sui suoi tipi':''}. Abilità e Teratipo non sono considerati.</p>`;
}
function refresh(){
 strong();speed();
 const s=team[cur],sp=D.sp[s.p];
 if(sp){
  calc(s,sp).forEach((v,k)=>{const e=document.querySelector(`[data-tot="${k}"]`);if(e)e.textContent=v});
  const sum=s.ev.reduce((a,b)=>a+b,0);$('left').textContent=old()?'In queste generazioni l’esperienza statistica è considerata al massimo.':champ()?`Punti usati: ${sum} su 66. Valori al livello 50.`:`EV usati: ${sum} su 510.`;
  const legal=new Set(sp.mv.map(i=>D.moves[i]));const bad=s.mv.filter(m=>m&&!legal.has(m));
  const dup=s.mv.filter((m,i)=>m&&s.mv.indexOf(m)!==i);
  $('warn').textContent=[bad.length&&'Non risulta imparabile: '+bad.join(', '),dup.length&&'Mossa ripetuta: '+dup.join(', '),s.it&&!D.items.includes(s.it)&&'Strumento non riconosciuto: '+s.it].filter(Boolean).join('. ');
 }
 const mons=team.map(t=>D.sp[t.p]).filter(Boolean);
 const rows=Object.keys(D.chart).map(a=>{let w=0,r=0;for(const m of mons){const x=m.t.reduce((v,t)=>v*(D.chart[t]?.[a]??1),1);if(x>1)w++;else if(x<1)r++}return[a,w,r]}).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]);
 $('weak').innerHTML=rows.length?rows.map(([t,w,r])=>window.pkTY(t,` ${w} deboli · ${r} resist.`)).join(''):'<span class="mut">Aggiungi Pokémon per vedere il riepilogo.</span>';
 $('paste').value=paste();
}
const num=(el,max,min=0)=>Math.max(min,Math.min(max,Math.floor(+el.value)||0));
function edit(e,final){
 const t=e.target,s=team[cur];if(!s)return;
 if(t.id==='t-name'){if(final&&ready)rename(t.value);return}
 if(t.id==='imtext'){imText=t.value;return}
 if('rival' in t.dataset){if(final){rival=t.value;speed()}return}
 if('source' in t.dataset){if(final){source=t.value;suggest()}return}
 if('variant' in t.dataset){if(final&&t.value!==s.p){team[cur]=Object.assign(blank(),{p:t.value});draw();save()}return}
 if(t.id==='t-p'){const v=t.value.trim();const n=Object.keys(D.sp).find(x=>x.toLowerCase()===v.toLowerCase())||v;if(!final&&!D.sp[n])return;if(n===s.p)return;team[cur]=Object.assign(blank(),{p:n});draw();save();return}
 if(t.dataset.ev!==undefined){const i=+t.dataset.ev,cap=champ()?32:252,total=champ()?66:510;const others=s.ev.reduce((a,b,j)=>j===i?a:a+b,0);s.ev[i]=Math.min(num(t,cap),total-others);if(final)t.value=s.ev[i]}
 else if(t.dataset.iv!==undefined){const i=+t.dataset.iv;s.iv[i]=num(t,old()?15:31);if(final)t.value=s.iv[i]}
 else if(t.dataset.mv!==undefined){const v=t.value.trim();s.mv[+t.dataset.mv]=D.moves.find(x=>x.toLowerCase()===v.toLowerCase())||v}
 else if(t.dataset.f){const f=t.dataset.f;if(f==='lv'){if(!final&&!t.value)return;s.lv=num(t,100,1);if(final)t.value=s.lv}else s[f]=t.value.trim()}
 else return;
 refresh();save();
}
$('tout').addEventListener('input',e=>edit(e,false));
$('tout').addEventListener('change',e=>edit(e,true));
$('tout').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.slot!==undefined){cur=+b.dataset.slot;draw()}
 else if(b.dataset.add)add(b.dataset.add)
 else if('clear' in b.dataset){team[cur]=blank();draw();save()}
 else if('import' in b.dataset)importTeam(b)
 else if('copy' in b.dataset){const x=$('paste');const fall=()=>{x.select();status('Testo selezionato: copialo a mano')};try{navigator.clipboard.writeText(x.value).then(()=>status('Copiata'),fall)}catch(err){fall()}}
});
$('tgen').innerHTML=KEYS.map(k=>`<option value="${k}">${label(k)}</option>`).join('');
$('tnum').innerHTML=Array.from({length:10},(_,i)=>`<option value="${i+1}">Squadra ${i+1}</option>`).join('');
const change=()=>{clearTimeout(timer);if(ready&&D)flush();ready=false;num10=+$('tnum').value;open($('tgen').value)};
$('tgen').onchange=change;$('tnum').onchange=change;
function flush(){if(!db||$('tstat')?.textContent!=='Salvataggio…')return;const id=tid(),body={slots:JSON.parse(JSON.stringify(team))};chain=chain.then(()=>db.collection('data/users/'+uid).doc(id).set(body)).catch(()=>{})}
let started=false;
const imp=document.createElement('dialog');imp.id='imp';document.body.appendChild(imp);
let pend=null;
const first=v=>Array.isArray(v)?v[0]:v;
function show(title,body){imp.innerHTML=`<h3>${esc(title)}</h3>${body}<div><button class="link" data-close>Annulla</button></div>`;if(!imp.open)imp.showModal()}
async function choose(el){
 const m=(await get('meta')).find(x=>x.id===$('fmt').value);
 const k=m.id.startsWith('champ')?'champ':String(m.gen);
 pend={k,fmt:m.id,name:el.dataset.mon,title:el.dataset.set,set:JSON.parse(el.dataset.json)};
 await (connected||(connected=connect()));
 if(db){try{const s=await db.collection('data/users/'+uid).doc('team-names').get();if(s.exists)names=Object.assign({},s.data())}catch(e){}}
 show('Aggiungi '+pend.name,`<p class="mut">${esc(pend.title)} · ${label(k)}. Scegli la squadra.</p>${Array.from({length:10},(_,i)=>{const id='team-'+k+(i?'-'+(i+1):'');return `<button class="link" data-team="${i+1}">${esc(names[id]||'Squadra '+(i+1))}</button>`}).join('')}`);
}
function build(){
 const x=pend.set,s=Object.assign(blank(),{p:pend.name}),sp=D.sp[s.p];
 s.lv=x.level||(/vgc|dou|champ/.test(pend.fmt)?50:100);
 s.mv=[0,1,2,3].map(i=>first(x.moves[i])||'');
 s.it=first(x.item)||'';s.ab=first(x.ability)||sp.ab[0]||'';s.nat=first(x.nature)||'Hardy';s.tera=first(x.teratypes)||'';
 const keys=['hp','atk','def','spa','spd','spe'],ev=first(x.evs)||{},iv=first(x.ivs)||{};
 if(!old())s.ev=keys.map(k=>ev[k]||0);
 s.iv=keys.map(k=>old()?(iv[k]===undefined?15:Math.floor(iv[k]/2)):(iv[k]??31));
 return s;
}
function put(i){
 team[i]=build();cur=i;save();draw();imp.close();
 status(pend.name+' aggiunto al posto '+(i+1));scrollTo(0,0);
}
async function into(n){
 show('Carico la squadra…','');
 if(ready&&D)flush();clearTimeout(timer);ready=false;
 num10=n;$('tnum').value=n;$('tgen').value=pend.k;started=true;tab('t');
 await open(pend.k);
 if(!ready||key!==pend.k||num10!==n){show('Squadra non caricata','<p>Ricarica la pagina e riprova.</p>');return}
 if(!D.sp[pend.name]){show('Non disponibile','<p>Questo Pokémon non è nell’elenco della squadra.</p>');return}
 const i=team.findIndex(t=>!t.p);
 if(i>=0){put(i);return}
 show('Squadra piena',`<p class="mut">Quale Pokémon vuoi sostituire?</p>${team.map((t,j)=>`<button class="link" data-rep="${j}">${esc(t.p)}</button>`).join('')}`);
}
$('out').addEventListener('click',e=>{const el=e.target.closest('[data-set]');if(el)choose(el).catch(()=>show('Errore','<p>Non riesco a leggere il set. Riprova.</p>'))});
imp.onclick=e=>{const b=e.target.closest('button');if(e.target===imp||b?.dataset.close!==undefined){imp.close();return}
 if(b?.dataset.team)into(+b.dataset.team);else if(b?.dataset.rep!==undefined)put(+b.dataset.rep)};
window.pkRead=async k=>{
 await (connected||(connected=connect()));
 const coll=db&&db.collection('data/users/'+uid);
 const local=id=>{try{return JSON.parse(localStorage.getItem(id))}catch(e){return null}};
 let nm=local('team-names')||{};
 if(db){await chain;try{const s=await coll.doc('team-names').get();if(s.exists)nm=s.data()}catch(e){}}
 const ids=Array.from({length:10},(_,i)=>'team-'+k+(i?'-'+(i+1):''));
 const list=await Promise.all(ids.map(async id=>{
  let st=null;if(db){const s=await coll.doc(id).get();if(s.exists)st=s.data()}
  if(!st)st=local(id);
  return [0,1,2,3,4,5].map(i=>{const d={p:'',lv:k==='champ'||k==='9'?50:100,ab:'',it:'',tera:'',nat:'Hardy',mv:['','','',''],ev:[0,0,0,0,0,0],iv:Array(6).fill(k==='1'||k==='2'?15:31)};return Object.assign(d,JSON.parse(JSON.stringify(st?.slots?.[i]||{})))});
 }));
 return{list,names:ids.map(id=>nm[id]||'')};
};
function tab(t){
 $('v-search').hidden=t!=='s';$('v-team').hidden=t!=='t';$('v-battle').hidden=t!=='b';
 $('tab-s').setAttribute('aria-pressed',t==='s');$('tab-t').setAttribute('aria-pressed',t==='t');$('tab-b').setAttribute('aria-pressed',t==='b');
 if(t==='b')window.pkBattleOpen();
 if(t==='t'&&!started){started=true;open($('tgen').value)}
}
$('tab-b').onclick=()=>tab('b');$('tab-s').onclick=()=>tab('s');$('tab-t').onclick=()=>tab('t');
})();
