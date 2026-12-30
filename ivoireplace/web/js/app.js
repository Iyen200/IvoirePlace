const S = {user:null, ads:[], threads:[], visits:[], admin:null, filtre:{cat:'',city:'',max:0}};
const MENU = [['accueil','Accueil'],['carte','Carte'],['messages','Messages'],['compte','Mon compte']];
const $ = s => document.querySelector(s);
const note = t => { $('#message').textContent = t; };
function render(){
  const [vue,id] = location.hash.slice(1).split('/');
  const nom = VUES[vue] ? vue : 'accueil';
  const liens = MENU.map(([v,l])=>`<a href="#${v}" class="${v===nom?'on':''}">${l}</a>`).join('');
  $('#nav').innerHTML = liens; $('#tabs').innerHTML = liens;
  $('#main').innerHTML = VUES[nom](S,id);
}
async function refresh(){
  Object.assign(S, await api('/api/state'));
  if(token && !S.user){ token=''; store.set('ip-token',''); }
}
async function run(action, ok){
  try{ await action(); await refresh(); render(); note(ok||''); }
  catch(e){ note(e.message); }
}
const lire = f => new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(f)});

document.addEventListener('change', e=>{
  const k = e.target.dataset.f;
  if(k){ S.filtre[k] = k==='max' ? Number(e.target.value) : e.target.value; render(); }
});
document.addEventListener('click', e=>{
  const b = e.target.closest('button'); if(!b) return;
  if(b.dataset.action==='verifier') run(()=>api('/api/verify',{}),'Demande envoyée. Un administrateur doit la valider.');
  if(b.dataset.action==='sortir') run(async()=>{ token=''; store.set('ip-token',''); },'Vous êtes déconnecté.');
  if(b.dataset.review) run(()=>api('/api/review',{type:b.dataset.review,id:b.dataset.id,ok:!!b.dataset.ok}),'Décision enregistrée.');
});
document.addEventListener('submit', e=>{
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f));
  if(f.id==='f-compte') run(async()=>{ const r=await api('/api/signup',d); token=r.token; store.set('ip-token',token); },'Compte créé.');
  if(f.id==='f-message') run(async()=>{ await api('/api/messages',{adId:f.dataset.ad,text:d.text}); location.hash='messages'; },'Message envoyé.');
  if(f.id==='f-reponse') run(()=>api('/api/messages',{threadId:f.dataset.thread,text:d.text}));
  if(f.id==='f-visite') run(()=>api('/api/visits',{adId:f.dataset.ad,...d}),'Demande de visite envoyée.');
  if(f.id==='f-admin') run(async()=>{ adminKey=d.key; const r=await api('/api/state'); if(!r.admin){adminKey='';throw Error('Clé incorrecte');} });
  if(f.id==='f-annonce') run(async()=>{
    const files=[...f.elements.files.files];
    if(files.length>4 || files.reduce((n,x)=>n+x.size,0)>3*1024*1024) throw Error('4 fichiers et 3 Mo au maximum.');
    delete d.files;
    await api('/api/ads',{...d,media:await Promise.all(files.map(lire))});
    location.hash='compte';
  },'Annonce envoyée. Elle sera visible après validation.');
});
window.addEventListener('hashchange', ()=>{ note(''); render(); scrollTo(0,0); });
render();
run(async()=>{});
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
