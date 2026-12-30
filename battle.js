(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEYS=['champ','9','8','7','6','5','4','3','2','1'],KEYN=['hp','atk','def','spa','spd','spe'];
const gl=k=>k==='champ'?'Champions':'Generazione '+k;
const opt=(v,t,s)=>`<option value="${esc(v)}"${v===s?' selected':''}>${esc(t)}</option>`;
let S={k:'champ',dbl:false,mine:1,foe:2,picks:[]},teams=null,B=null,pend=[],log=[],seen=0,started=false,simP=null,token=0,gim={},target=null;
const root=()=>$('bout');
const sim=()=>simP||(simP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='sim.js';s.onload=()=>ok(window.pkSim);s.onerror=()=>{simP=null;s.remove();no()};document.head.appendChild(s)}));
const filled=n=>teams.list[n-1].filter(s=>s.p);
async function setup(){
 const my=++token;B=null;S.picks=[];
 root().innerHTML='Caricamento…';
 let t,x;try{[t,x]=await Promise.all([window.pkRead(S.k),sim()])}catch(e){if(my===token)root().innerHTML='<p>Non riesco a caricare la lotta. Controlla la connessione e <button class="link" data-retry>riprova</button></p>';return}
 if(my!==token)return;teams=t;draw();
}
function draw(msg=''){
 const old=S.k==='1'||S.k==='2';if(old)S.dbl=false;
 const mine=filled(S.mine),foe=filled(S.foe),need=S.dbl?Math.min(4,mine.length):1;
 S.picks=S.picks.filter(i=>i<mine.length).slice(0,need);
 const tl=v=>teams.list.map((l,i)=>opt(String(i+1),(teams.names[i]||'Squadra '+(i+1))+' ('+l.filter(s=>s.p).length+')',String(v))).join('');
 root().innerHTML=`<section class="card"><div class="two">
 <label>Generazione<select data-s="k">${KEYS.map(k=>opt(k,gl(k),S.k)).join('')}</select></label>
 <label>Tipo di lotta<select data-s="dbl">${opt('0','Singolo',S.dbl?'1':'0')}${old?'':opt('1','Doppio (VGC)',S.dbl?'1':'0')}</select></label>
 <label>La tua squadra<select data-s="mine">${tl(S.mine)}</select></label>
 <label>Avversario (computer)<select data-s="foe">${tl(S.foe)}</select></label></div></section>
 <section class="card"><h3>${S.dbl?'Scegli '+need+' Pokémon (i primi 2 entrano)':'Chi entra per primo?'}</h3><div class="chips">${mine.map((s,i)=>{const n=S.picks.indexOf(i);return `<button class="link" data-pick="${i}" aria-pressed="${n>=0}">${n>=0&&S.dbl?n+1+'. ':''}${esc(s.p)}</button>`}).join('')||'<span class="mut">Questa squadra è vuota: compilala in “Le mie squadre”.</span>'}</div>
 <p class="mut">Avversario: ${foe.map(s=>esc(s.p)).join(', ')||'squadra vuota'}</p></section>
 <button class="go" data-start>Inizia la lotta</button><p class="mut" role="status">${esc(msg)}</p>`;
}
function toSet(slot,dex,champ){
 let sp=dex.species.get(slot.p);if(!sp.exists)throw slot.p+' non è disponibile in questa generazione.';
 let item=slot.it,ab=slot.ab,g=dex.gen;
 if(/^(Mega|Primal)/.test(sp.forme)||/-Mega($|-)/.test(sp.name)){
  const base=dex.species.get([].concat(sp.battleOnly||sp.changesFrom||sp.baseSpecies)[0]);
  if(sp.requiredItem)item=sp.requiredItem;else if(sp.requiredItems)item=sp.requiredItems[0];
  sp=base;ab='';
 }
 const moves=slot.mv.filter(m=>m&&dex.moves.get(m).exists);
 if(!moves.length)throw slot.p+' non ha mosse: aggiungile in “Le mie squadre”.';
 const abs=Object.values(sp.abilities);
 const evs={},ivs={};
 if(g<3){const d=slot.iv;const hp=(d[1]&1)*8+(d[2]&1)*4+(d[5]&1)*2+(d[3]&1);KEYN.forEach((k,i)=>{evs[k]=252;ivs[k]=2*(i===0?hp:g===2&&i===4?d[3]:d[i])})}
 else KEYN.forEach((k,i)=>{evs[k]=slot.ev[i];ivs[k]=champ?31:slot.iv[i]});
 return{name:sp.name,species:sp.name,item:g>1?item:'',ability:g<3?'No Ability':abs.includes(ab)?ab:abs[0],moves,nature:g<3?'':slot.nat,evs,ivs,level:champ?50:slot.lv,teraType:slot.tera||sp.types[0]};
}
function start(){
 const{Battle,Dex}=window.pkSim,champ=S.k==='champ',mod=champ?'champions':'gen'+S.k;
 const mine=filled(S.mine),foe=filled(S.foe),min=S.dbl?2:1;
 if(mine.length<min||foe.length<min)return draw('Servono almeno '+min+' Pokémon per squadra.');
 const need=S.dbl?Math.min(4,mine.length):1;
 if(S.picks.length<need)return draw(S.dbl?'Scegli '+need+' Pokémon.':'Scegli chi entra per primo.');
 try{
  const dex=Dex.mod(mod).includeData();
  const a=mine.map(s=>toSet(s,dex,champ)),b=foe.map(s=>toSet(s,dex,champ));
  const fn=Math.min(4,foe.length),name=`[${mod}] App ${S.dbl?'doppio':'singolo'} ${a.length}-${b.length}`;
  const rules=['Team Preview','Cancel Mod','HP Percentage Mod','Max Team Size = 6'];
  if(S.dbl&&mine.length>=4&&foe.length>=4)rules.push('Picked Team Size = 4');
  Dex.formats.extend([{name,mod,gameType:S.dbl?'doubles':'singles',ruleset:rules}]);
  B=new Battle({formatid:Dex.formats.get(name).id});
  B.setPlayer('p1',{name:'Tu',team:a});B.setPlayer('p2',{name:'Computer',team:b});
  const order=(first,n)=>[...first,...Array.from({length:n},(_,i)=>i).filter(i=>!first.includes(i))].map(i=>i+1);
  const rnd=[...b.keys()].sort(()=>Math.random()-.5);
  const picked=rules.some(r=>r.startsWith('Picked'));
  const send=(id,o)=>{if(!B.choose(id,'team '+(picked?o.slice(0,4):o).join(',')))B.choose(id,'default')};
  send('p1',order(S.picks,a.length));send('p2',order(rnd.slice(0,fn),b.length));
  run++;playing=false;queue=[];log=[];seen=0;pend=[];gim={};target=null;advance();
 }catch(e){B=null;console.error(e);draw(typeof e==='string'?e:'La lotta non è partita con queste squadre.')}
}
/* ---- avversario ---- */
function score(move,user,foe){
 const m=B.dex.moves.get(move);if(!foe||foe.fainted)return 0;
 if(m.category==='Status')return 35;
 if(!B.dex.getImmunity(m.type,foe))return 1;
 const eff=Math.pow(2,B.dex.getEffectiveness(m.type,foe));
 return (m.basePower||60)*eff*(user.getTypes().includes(m.type)?1.5:1)*(m.accuracy===true?1:m.accuracy/100);
}
const foesOf=side=>side.foe.active.filter(p=>p&&!p.fainted);
function matchup(mon,side){return foesOf(side).reduce((v,f)=>v+mon.moves.reduce((x,m)=>Math.max(x,score(m,mon,f)),0)/100-f.getTypes().reduce((x,t)=>x+(B.dex.getImmunity(t,mon)?Math.pow(2,B.dex.getEffectiveness(t,mon)):0),0),0)}
function needs(r){
 if(r.forceSwitch)return r.forceSwitch.map((f,i)=>f?i:null).filter(i=>i!==null);
 return (r.active||[]).map((a,i)=>{const p=r.side.pokemon[i];return p.condition.endsWith(' fnt')||p.commanding?null:i}).filter(i=>i!==null);
}
function bench(r,i,chosen){
 const rev=r.forceSwitch&&r.side.pokemon[i].reviving;
 return r.side.pokemon.map((p,j)=>({p,j})).filter(({p,j})=>!p.active&&(rev?p.condition.endsWith(' fnt'):!p.condition.endsWith(' fnt'))&&!chosen.includes(j));
}
function compose(r,choices){
 if(r.forceSwitch)return r.forceSwitch.map((f,i)=>choices[i]?.str||'pass').join(', ');
 return r.active.map((a,i)=>choices[i]?.str||'pass').join(', ');
}
function cpu(){
 const side=B.sides[1],r=side.activeRequest,ch=[],used=[];let gimUsed=false;
 for(const i of needs(r)){
  const options=bench(r,i,used);
  if(r.forceSwitch){if(options.length){const best=options.map(o=>[o,matchup(side.pokemon[o.j],side)+Math.random()]).sort((a,b)=>b[1]-a[1])[0][0];used.push(best.j);ch[i]={str:'switch '+(best.j+1)}}continue}
  const a=r.active[i],user=side.active[i];let best=null;
  a.moves.forEach((mv,n)=>{if(mv.disabled)return;
   const foes=side.foe.active.map((f,t)=>({f,t})).filter(x=>x.f&&!x.f.fainted);
   for(const{f,t}of foes){const v=score(mv.id,user,f)*(0.75+Math.random()*.5);if(!best||v>best.v)best={v,n,mv,loc:t+1}}});
  if(!best)best={n:0,mv:a.moves[0],loc:1};
  let str='move '+(best.n+1);
  if(B.gameType==='doubles'&&['normal','any','adjacentFoe'].includes(best.mv.target))str+=' '+best.loc;
  if(B.gameType==='doubles'&&['adjacentAlly','adjacentAllyOrSelf'].includes(best.mv.target))str+=' -'+(best.mv.target==='adjacentAllyOrSelf'?i+1:2-i);
  if(!gimUsed){const g=a.canMegaEvo?' mega':a.canMegaEvoX?' megax':a.canMegaEvoY?' megay':a.canTerastallize&&Math.random()<.2?' terastallize':'';if(g){str+=g;gimUsed=true}}
  ch[i]={str};
 }
 if(!B.choose('p2',compose(r,ch)))B.choose('p2','default');
}
function advance(){
 for(let n=0;n<50&&!B.ended;n++){
  const[a,b]=B.sides,ra=a.activeRequest,rb=b.activeRequest;
  if(rb&&!rb.wait&&!b.isChoiceDone())cpu();
  const na=a.activeRequest;
  if(na&&!na.wait&&!a.isChoiceDone())break;
 }
 pend=[];gim={};target=null;read();render();
}
/* ---- registro ---- */
const ST={brn:'scottato',par:'paralizzato',slp:'addormentato',frz:'congelato',psn:'avvelenato',tox:'iperavvelenato'};
const SB={brn:'BRU',par:'PAR',slp:'SON',frz:'CON',psn:'AVV',tox:'AVV'};
const STN={atk:'l’Attacco',def:'la Difesa',spa:'l’Attacco Speciale',spd:'la Difesa Speciale',spe:'la Velocità',accuracy:'la precisione',evasion:'l’elusione'};
const nm=x=>{if(!x)return'';const[id,n]=x.split(': ');return (n||x)+(id.startsWith('p2')?' (avv.)':'')};
const eff=x=>(x||'').replace(/^(move|ability|item): /,'');
function line(l){
 const[,c,...a]=l.split('|'),from=(l.match(/\[from\] ([^|]+)/)||[])[1],why=from?` (${eff(from)})`:'';
 const who=nm(a[0]);
 switch(c){
  case'turn':return '#Turno '+a[0];
  case'move':return `${who} usa ${a[1]}.`;
  case'switch':return `${a[0].startsWith('p1')?'Mandi in campo':'Il computer manda'} ${a[1].split(',')[0]}.`;
  case'drag':return `${who} è trascinato in campo.`;
  case'faint':return `${who} è KO!`;
  case'-damage':return from?`${who} subisce danni${why}.`:'';
  case'-heal':return `${who} recupera PS${why}.`;
  case'-supereffective':return 'È superefficace!';
  case'-resisted':return 'Non è molto efficace.';
  case'-immune':return `Non ha effetto su ${who}.`;
  case'-crit':return 'Brutto colpo!';
  case'-miss':return `${who} manca il bersaglio.`;
  case'-fail':return 'Ma fallisce.';
  case'-status':return `${who} è ${ST[a[1]]||a[1]}${why}.`;
  case'-curestatus':return `${who} non è più ${ST[a[1]]||a[1]}.`;
  case'-boost':case'-unboost':return +a[2]?`${who}: ${c==='-boost'?'aumenta':'cala'} ${STN[a[1]]||a[1]}${+a[2]>1?' di molto':''}.`:'';
  case'cant':return `${who} non riesce a muoversi (${ST[a[1]]||eff(a[1])}).`;
  case'-weather':return l.includes('[upkeep]')?'':a[0]==='none'?'Il meteo torna normale.':`Meteo: ${a[0]}.`;
  case'-fieldstart':return `Campo: ${eff(a[0])}.`;
  case'-fieldend':return `Finisce ${eff(a[0])}.`;
  case'-sidestart':return `${a[0].startsWith('p1')?'Dal tuo lato':'Dal lato avversario'}: ${eff(a[1])}.`;
  case'-sideend':return `Finisce ${eff(a[1])} ${a[0].startsWith('p1')?'dal tuo lato':'dal lato avversario'}.`;
  case'-ability':return `Abilità di ${who}: ${a[1]}.`;
  case'-item':return `${who} ha lo strumento ${a[1]}.`;
  case'-enditem':return `${who} consuma o perde ${a[1]}.`;
  case'-mega':return `${who} si megaevolve!`;
  case'-terastallize':return `${who} si teracristallizza: tipo ${window.pkIT[a[1]]||a[1]}.`;
  case'-zpower':return `${who} libera la Forza Z!`;
  case'-start':return a[1]==='Dynamax'?`${who} si dynamaxizza!`:`${who}: ${eff(a[1])}.`;
  case'-activate':return a[1]?`${who}: ${eff(a[1])}.`:'';
  case'win':return '#'+(a[0]==='Tu'?'Hai vinto!':'Ha vinto il computer.');
  case'tie':return '#Pareggio.';
  default:return'';
 }
}
let view={},queue=[],playing=false,skip=false,run=0;
function read(){
 const L=B.log;
 while(seen<L.length){
  let l=L[seen++];
  if(l.startsWith('|split|')){const priv=L[seen++],pub=L[seen++];l=l.endsWith('p1')?priv:pub}
  const[,c,...a]=l.split('|'),t=line(l);
  if(t)log.push(t);
  queue.push({c,a,t});
 }
}
const species=n=>B.dex.species.get(n);
function hpOf(m,x){
 if(!x)return;const[h,st]=x.split(' '),[c,max]=h.split('/').map(Number);
 m.hp=c;if(max)m.max=max;m.status=st==='fnt'?'':st||'';
}
function apply({c,a}){
 const key=(a[0]||'').split(':')[0],m=view[key];
 if(c==='switch'||c==='drag'||c==='replace'){
  const name=a[1].split(',')[0],n={name,types:species(name).types,hp:1,max:1,status:''};
  if(c==='replace'&&m){n.hp=m.hp;n.max=m.max;n.status=m.status}else hpOf(n,a[2]);
  view[key]=n;return{key,fx:c==='replace'?'':'enter'};
 }
 if(c==='swap'){const o=key.slice(0,2)+'ab'[+a[1]];if(o!==key)[view[key],view[o]]=[view[o],view[key]];return}
 if(!m)return;
 if(c==='-damage'){hpOf(m,a[1]);return{key,fx:'hit'}}
 if(c==='-heal'||c==='-sethp'){hpOf(m,a[1]);return{key,fx:'heal'}}
 if(c==='faint'){m.hp=0;m.out=true;return{key,fx:'ko'}}
 if(c==='-status'){m.status=a[1];return}
 if(c==='-curestatus'){m.status='';return}
 if(c==='detailschange'||c==='-formechange'){const name=a[1].split(',')[0];if(!m.tera){m.types=species(name).types}m.name=name;return{key,fx:'heal'}}
 if(c==='-terastallize'){m.tera=true;m.types=[a[1]];return{key,fx:'heal'}}
 if(c==='-mega')return{key,fx:'evo'};
 if(c==='-start'&&a[1]==='Dynamax'){m.big=true;return}
 if(c==='-end'&&a[1]==='Dynamax'){m.big=false;return}
 if(c==='move')return{key,fx:'atk',target:(a[2]||'').split(':')[0],type:B.dex.moves.get(a[1]).type};
}
const svg=t=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${window.pkIC?.[t]||''}</svg>`;
function paint(){
 for(const key of['p1a','p1b','p2a','p2b']){
  const el=root().querySelector(`[data-slot="${key}"]`),box=root().querySelector(`[data-box="${key}"]`);if(!el)continue;
  const m=view[key];el.classList.toggle('gone',!m||!!m.out);box.hidden=!m;if(!m)continue;
  const id=m.name+m.types.join();
  if(el.dataset.id!==id){
   el.dataset.id=id;const ty=m.types.filter(t=>t!=='???'),c1=window.pkCOL[ty[0]]||'#777',c2=window.pkCOL[ty[1]]||c1;
   el.querySelector('.ball').style.background=`linear-gradient(135deg,${c1} 50%,${c2} 50%)`;
   el.querySelector('.ball').innerHTML=ty.map(svg).join('');
   el.querySelector('.ball').setAttribute('aria-label',m.name);
   const ball=el.querySelector('.ball'),num=B.dex.species.get(m.name).num;ball.style.borderColor=ball.style.boxShadow='';
   if(num>0){const img=new Image();img.alt='';img.style.cssText='flex:none;width:130%;height:130%;object-fit:contain';
    img.onload=()=>{if(el.dataset.id!==id)return;ball.style.background='none';ball.style.borderColor='transparent';ball.style.boxShadow='none';ball.replaceChildren(img)};
    img.src=`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${num}.png`}
  }
  el.classList.toggle('big',!!m.big);
  const pc=m.hp?Math.max(1,Math.round(100*m.hp/m.max)):0;
  box.querySelector('b').textContent=m.name;
  box.querySelector('em').textContent=SB[m.status]||'';
  const bar=box.querySelector('i');bar.style.width=pc+'%';bar.style.background=pc>50?'#35b558':pc>20?'#e0a31c':'#dc3d50';
  box.querySelector('small').textContent=key.startsWith('p2')?pc+'%':m.hp+' / '+m.max+' PS';
 }
}
function fx(el,name){if(!el)return;el.classList.remove(name);void el.offsetWidth;el.classList.add(name)}
function animate(e){
 if(!e||!e.fx)return;const q=k=>root().querySelector(`[data-slot="${k}"]`),el=q(e.key);
 if(e.fx==='atk'){fx(el,'atk');const t=q(e.target);if(t&&e.target!==e.key){t.style.setProperty('--fx',window.pkCOL[e.type]||'#fff');fx(t,'burst')}}
 else fx(el,e.fx);
}
function say(t){const d=root().querySelector('.say');if(d&&t)d.textContent=t.replace(/^#/,'')}
async function play(){
 const my=++run;playing=true;skip=false;controlsBox();
 while(queue.length){
  const step=queue.shift(),e=apply(step);paint();say(step.t);
  if(!skip&&!window.pkFast){animate(e);const ms=step.t?850:e?450:0;if(ms)for(let w=0;w<ms&&!skip;w+=50){await new Promise(ok=>setTimeout(ok,50));if(my!==run)return}}
  if(my!==run)return;
 }
 playing=false;controlsBox();
}
const left=s=>s.pokemon.filter(p=>!p.fainted).length;
function controls(){
 if(B.ended)return '<button class="go" data-new>Nuova lotta</button>';
 const side=B.sides[0],r=side.activeRequest;
 if(!r||r.wait)return '<button class="go" data-new>Lotta bloccata: ricomincia</button>';
 const list=needs(r),used=Object.values(pend).map(c=>c?.sw).filter(x=>x!==undefined);
 const i=list.find(i=>!pend[i]);if(i===undefined)return'';
 const me=r.side.pokemon[i].details.split(',')[0],undo=pend.some(Boolean)?'<button class="link" data-undo>Annulla scelta</button>':'';
 if(target){
  const t=target.target,dbl=[];
  side.foe.active.forEach((p,n)=>{if(p&&!p.fainted)dbl.push([n+1,p.species.name+' (avv.)'])});
  if(t!=='adjacentFoe'){const o=side.active[1-i];if(o&&!o.fainted)dbl.push([-(2-i),o.species.name+' (tuo)'])}
  return `<h3>${esc(me)}: ${esc(target.move)} contro chi?</h3><div class="chips">${dbl.map(([loc,n])=>`<button class="link" data-loc="${loc}">${esc(n)}</button>`).join('')}<button class="link" data-back>Indietro</button></div>`;
 }
 const opts=bench(r,i,used);
 const sw=opts.map(({p,j})=>`<button class="link" data-sw="${j}">${esc(p.details.split(',')[0])} <span class="mut">${esc(p.condition.split(' ')[0])}</span></button>`).join('');
 if(r.forceSwitch){
  if(!opts.length){pend[i]={str:'pass'};return controls()}
  return `<h3>Chi entra al posto di ${esc(me)}?</h3><div class="chips">${sw}${undo}</div>`;
 }
 const a=r.active[i],taken=pend.some(c=>c?.gim);
 const gs=[['canMegaEvo','mega','Megaevolvi'],['canMegaEvoX','megax','Megaevolvi X'],['canMegaEvoY','megay','Megaevolvi Y'],['canUltraBurst','ultra','Ultraesplosione'],['canZMove','zmove','Mossa Z'],['canDynamax','dynamax','Dynamax'],['canTerastallize','terastallize','Teracristallizza']].filter(g=>a[g[0]]&&!taken);
 const g=gim[i]||'';
 const moves=a.moves.map((mv,n)=>{
  const z=g==='zmove'?a.canZMove[n]:null,mx=(g==='dynamax'||side.active[i].volatiles.dynamax)&&a.maxMoves?a.maxMoves.maxMoves[n]:null;
  const d=B.dex.moves.get(mx?mx.move:mv.id),name=z?z.move:mx?B.dex.moves.get(mx.move).name:mv.move;
  const dis=g==='zmove'?!z:mx?mx.disabled:mv.disabled;
  return `<button class="mv" data-mv="${n}"${dis?' disabled':''} style="border-left-color:${window.pkCOL[B.dex.moves.get(mv.id).type]||'#888'}"><b>${esc(name)}</b><span class="mut">${window.pkIT[d.type]||d.type}${mv.maxpp?' · PP '+mv.pp+'/'+mv.maxpp:''}</span></button>`}).join('');
 return `<h3>Cosa fa ${esc(me)}?</h3>${gs.map(x=>`<label class="chk"><input type="checkbox" data-gim="${x[1]}"${g===x[1]?' checked':''}> ${x[2]}</label>`).join('')}<div class="mvs">${moves}</div>
 ${a.trapped?'<p class="mut">Non può uscire dal campo.</p>':sw?'<p class="mut">Oppure cambia:</p><div class="chips">'+sw+'</div>':''}${undo}`;
}
const mon=k=>`<div class="pk gone" data-slot="${k}"><div class="ball" role="img"></div></div>`;
const hud=k=>`<div class="hud" data-box="${k}" hidden><div><b></b><em></em></div><div class="hp"><i></i></div><small></small></div>`;
function build(){
 const keys=side=>B.gameType==='doubles'?[side+'a',side+'b']:[side+'a'];
 view={};
 root().innerHTML=`<div class="arena ${B.gameType}" data-skip><div class="row foe"><div class="huds">${keys('p2').map(hud).join('')}</div><div class="stage">${keys('p2').reverse().map(mon).join('')}</div></div>
 <div class="row me"><div class="stage">${keys('p1').map(mon).join('')}</div><div class="huds">${keys('p1').map(hud).join('')}</div></div></div>
 <div class="say" data-skip role="status" aria-live="polite"></div><p class="mut" data-left></p><section class="card" data-ctrl></section>
 <details class="card"><summary>Cronologia</summary><div data-log></div></details><button class="link" data-new data-quit>Abbandona la lotta</button>`;
}
function controlsBox(){
 const c=root().querySelector('[data-ctrl]');if(!c)return;
 if(playing){c.innerHTML='<button class="link" data-skip>Salta animazione ▸▸</button>';return}
 const html=controls();if(html)c.innerHTML=html;
 const[a,b]=B.sides;
 root().querySelector('[data-left]').textContent=`Ancora in gara: tu ${left(a)}, computer ${left(b)}`;
 root().querySelector('[data-quit]').hidden=B.ended;
 const me=B.sides[0].activeRequest,i=me&&!me.wait&&!B.ended?needs(me).find(j=>!pend[j]):undefined;
 if(i!==undefined)say(me.forceSwitch?'Scegli chi mandare in campo.':'Cosa deve fare '+me.side.pokemon[i].details.split(',')[0]+'?');
}
function render(){
 if(!root().querySelector('.arena'))build();
 root().querySelector('[data-log]').innerHTML=log.map(t=>t.startsWith('#')?`<p><b>${esc(t.slice(1))}</b></p>`:`<div>${esc(t)}</div>`).join('');
 if(queue.length)play();else{paint();controlsBox()}
}
function commit(i,choice){
 pend[i]=choice;target=null;
 const r=B.sides[0].activeRequest,list=needs(r);
 const rest=list.filter(j=>!pend[j]);
 if(rest.length&&!(r.forceSwitch&&rest.every(j=>!bench(r,j,pend.map(c=>c?.sw)).length)))return render();
 if(!B.choose('p1',compose(r,pend))){const err=B.sides[0].choice.error;pend=[];B.sides[0].clearChoice();render();const s=root().querySelector('[data-ctrl]');s.insertAdjacentHTML('beforeend',`<p class="mut">Scelta non valida: ${esc(err)}</p>`);return}
 advance();
}
function act(e){
 if(playing&&e.target.closest('[data-skip]')){skip=true;return}
 const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if('retry' in d)return setup();
 if('start' in d)return start();
 if('new' in d){run++;playing=false;queue=[];return setup()}
 if(d.pick!==undefined){const i=+d.pick;if(!S.dbl)S.picks=[i];else{const n=S.picks.indexOf(i);if(n>=0)S.picks.splice(n,1);else if(S.picks.length<4)S.picks.push(i)}return draw()}
 if(!B)return;
 const r=B.sides[0].activeRequest,i=needs(r).find(i=>!pend[i]);
 if('undo' in d){pend=[];gim={};target=null;return render()}
 if('back' in d){target=null;return render()}
 if(d.sw!==undefined)return commit(i,{str:'switch '+(+d.sw+1),sw:+d.sw});
 if(d.loc!==undefined)return commit(i,{str:target.str+' '+d.loc,gim:target.gim});
 if(d.mv!==undefined){
  const n=+d.mv,a=r.active[i],g=gim[i]||'',mv=a.moves[n];
  const tg=g==='zmove'?a.canZMove[n].target:(g==='dynamax'||B.sides[0].active[i].volatiles.dynamax)&&a.maxMoves?a.maxMoves.maxMoves[n].target:mv.target;
  let str='move '+(n+1)+(g?' '+g:'');
  if(B.gameType==='doubles'){
   if(['normal','any','adjacentFoe'].includes(tg)){target={target:tg,move:mv.move,str,gim:g};return render()}
   if(tg==='adjacentAlly')str+=' -'+(2-i);
   if(tg==='adjacentAllyOrSelf')str+=' -'+(i+1);
  }
  commit(i,{str,gim:g});
 }
}
$('bout').addEventListener('click',act);
$('bout').addEventListener('change',e=>{const d=e.target.dataset;
 if(d.gim!==undefined){const r=B.sides[0].activeRequest,i=needs(r).find(i=>!pend[i]);gim[i]=e.target.checked?d.gim:'';return render()}
 if(!d.s)return;const v=e.target.value;
 if(d.s==='k'){S.k=v;return setup()}
 if(d.s==='dbl')S.dbl=v==='1';else S[d.s]=+v;
 S.picks=[];draw();
});
window.pkBattleOpen=()=>{if(!B)setup()};
})();
