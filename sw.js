const APP='pokedex-479ba33c13',IMG='pokedex-immagini';
const FILES=["./", "battle.js", "data/champbss.json", "data/champou.json", "data/champvgc.json", "data/dou.json", "data/g1ou.json", "data/g1ubers.json", "data/g1uu.json", "data/g2ou.json", "data/g2ubers.json", "data/g2uu.json", "data/g3ou.json", "data/g3ubers.json", "data/g3uu.json", "data/g4ou.json", "data/g4ubers.json", "data/g4uu.json", "data/g5ou.json", "data/g5ubers.json", "data/g5uu.json", "data/g6ou.json", "data/g6ubers.json", "data/g6uu.json", "data/g7ou.json", "data/g7ubers.json", "data/g7uu.json", "data/g8ou.json", "data/g8ubers.json", "data/g8uu.json", "data/info-1.json", "data/info-2.json", "data/info-3.json", "data/info-4.json", "data/info-5.json", "data/info-6.json", "data/info-7.json", "data/info-8.json", "data/info-9.json", "data/meta.json", "data/official.json", "data/ou.json", "data/team-1.json", "data/team-2.json", "data/team-3.json", "data/team-4.json", "data/team-5.json", "data/team-6.json", "data/team-7.json", "data/team-8.json", "data/team-9.json", "data/team-champ.json", "data/ubers.json", "data/uu.json", "data/vgc.json", "icon-192.png", "icon-512.png", "index.html", "info.js", "manifest.webmanifest", "sim.js", "team.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pokedex-')&&n!==APP&&n!==IMG).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.hostname==='raw.githubusercontent.com'){
  e.respondWith(caches.open(IMG).then(async c=>{const hit=await c.match(r.url);if(hit)return hit;const res=await fetch(r.url,{mode:'cors'});if(res.ok)c.put(r.url,res.clone());return res}));
 }else if(u.origin===location.origin){
  e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();caches.open(APP).then(c=>c.put(r,copy))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));
 }
});
