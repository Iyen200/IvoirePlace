// Serveur de démonstration. Sans dépendance : node serveur/server.cjs
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {randomUUID,randomBytes}=require('node:crypto');
const WEB=path.join(__dirname,'..','web');
const DATA=process.env.DATA_DIR||path.join(__dirname,'data'),FILE=path.join(DATA,'ivoireplace.json');
const ADMIN=process.env.ADMIN_KEY||randomBytes(9).toString('hex');
const CATS=['À louer','À vendre','Terrain','Voiture','Autre'];
const ORIGINES=['capacitor://localhost','https://localhost',...(process.env.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim().replace(/\/$/,'')).filter(Boolean)];
const HOST=process.env.HOST||'127.0.0.1';
const essais=new Map(); // limite les envois par adresse : 60 par tranche de 10 minutes
function limiter(ip){
  const t=Date.now();let e=essais.get(ip);
  if(!e||t-e.debut>600000){e={debut:t,n:0};essais.set(ip,e)}
  if(++e.n>60)throw new Refus('Trop de demandes. Réessayez dans quelques minutes.',429);
}
fs.mkdirSync(DATA,{recursive:true});

const exemple=(id,title,category,price,city,district,style)=>({id,title,category,price,city,district,style,description:'Annonce d’exemple.',media:[],status:'Publiée',owner:'demo',address:'Adresse d’exemple',phone:''});
let db=fs.existsSync(FILE)?JSON.parse(fs.readFileSync(FILE,'utf8')):{users:[],threads:[],visits:[],ads:[
  exemple('ex1','Chambre-salon à Angré','À louer',200000,'Cocody','Angré',0),
  exemple('ex2','Appartement lumineux','À louer',350000,'Marcory','Zone 4',1),
  exemple('ex3','Villa avec jardin','À vendre',85000000,'Cocody','Riviera',2),
  exemple('ex4','Studio indépendant','À louer',90000,'Yopougon','Niangon',1),
  exemple('ex5','Terrain résidentiel','Terrain',32000000,'Cocody','Riviera',3),
  exemple('ex6','Toyota Corolla','Voiture',7500000,'Treichville','',4)]};
const save=()=>{fs.writeFileSync(FILE+'.tmp',JSON.stringify(db));fs.renameSync(FILE+'.tmp',FILE)};

class Refus extends Error{constructor(m,code=400){super(m);this.code=code}}
const txt=(v,n)=>String(v??'').trim().slice(0,n);
const nomDe=id=>db.users.find(u=>u.id===id)?.name||'Annonceur d’exemple';
const exigeVerifie=u=>{if(!u)throw new Refus('Connectez-vous',401);if(u.status!=='Vérifié')throw new Refus('Compte vérifié requis',403)};
const annonce=id=>{const a=db.ads.find(x=>x.id===id&&x.status==='Publiée');if(!a)throw new Refus('Annonce indisponible',404);return a};

// Chaque personne ne reçoit que ce qu'elle a le droit de voir.
function etat(user,admin){
  const ok=user?.status==='Vérifié';
  const ads=db.ads.filter(a=>a.status==='Publiée'||a.owner===user?.id).map(({owner,address,phone,...a})=>({...a,mine:owner===user?.id,seller:nomDe(owner),...(ok?{address,phone:phone||''}:{})}));
  const titre=id=>db.ads.find(a=>a.id===id)?.title||'Annonce';
  const threads=db.threads.filter(t=>user&&(t.buyer===user.id||t.seller===user.id)).map(t=>({id:t.id,title:titre(t.adId),other:nomDe(t.buyer===user.id?t.seller:t.buyer),messages:t.messages.map(m=>({text:m.text,mine:m.from===user.id}))}));
  const visits=db.visits.filter(v=>user&&(v.by===user.id||v.seller===user.id)).map(v=>({title:titre(v.adId),kind:v.kind,date:v.date,pay:v.pay,received:v.seller===user.id}));
  return{user:user?{name:user.name,status:user.status}:null,ads,threads,visits,
    admin:admin?{users:db.users.filter(u=>u.status==='En attente').map(u=>({id:u.id,name:u.name,phone:u.phone})),ads:db.ads.filter(a=>a.status==='En attente')}:null};
}

const actions={
  '/api/signup'(b){
    const name=txt(b.name,80),phone=txt(b.phone,30);
    if(!name||!phone)throw new Refus('Nom et téléphone requis');
    const u={id:randomUUID(),token:randomBytes(32).toString('hex'),name,phone,profile:txt(b.profile,30),status:'Non vérifié'};
    if(db.users.length>=200)throw new Refus('Inscriptions fermées pour le moment',503);
    db.users.push(u);return{token:u.token};
  },
  '/api/verify'(b,u){if(!u)throw new Refus('Connectez-vous',401);if(u.status!=='Vérifié')u.status='En attente';return{}},
  '/api/ads'(b,u){
    exigeVerifie(u);
    const title=txt(b.title,70),price=Number(b.price),city=txt(b.city,60);
    if(!title||!city||!(price>=1)||!Number.isFinite(price)||!CATS.includes(b.category))throw new Refus('Annonce incomplète');
    const media=Array.isArray(b.media)?b.media:[];
    const valide=/^data:(image\/(jpeg|png|webp)|video\/(mp4|webm));base64,[A-Za-z0-9+/]+={0,2}$/;
    if(media.length>4||!media.every(m=>typeof m==='string'&&valide.test(m)))throw new Refus('Fichier refusé');
    if(JSON.stringify(db).length>50e6)throw new Refus('Espace de démonstration plein',503);
    db.ads.push({id:randomUUID(),title,price,city,category:b.category,district:txt(b.district,100),address:txt(b.address,200),phone:u.phone,description:txt(b.description,2000),media,status:'En attente',owner:u.id});
    return{};
  },
  '/api/messages'(b,u){
    exigeVerifie(u);
    const text=txt(b.text,1000);if(!text)throw new Refus('Message vide');
    let t;
    if(b.threadId){t=db.threads.find(x=>x.id===b.threadId&&(x.buyer===u.id||x.seller===u.id));if(!t)throw new Refus('Conversation introuvable',404)}
    else{
      const a=annonce(b.adId);if(a.owner===u.id)throw new Refus('C’est votre annonce');
      t=db.threads.find(x=>x.adId===a.id&&x.buyer===u.id);
      if(!t){t={id:randomUUID(),adId:a.id,buyer:u.id,seller:a.owner,messages:[]};db.threads.push(t)}
    }
    t.messages.push({from:u.id,text,at:new Date().toISOString()});return{};
  },
  '/api/visits'(b,u){
    exigeVerifie(u);const a=annonce(b.adId);
    if(a.owner===u.id||!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(b.date))throw new Refus('Demande invalide');
    db.visits.push({adId:a.id,by:u.id,seller:a.owner,date:b.date,kind:txt(b.kind,40),pay:txt(b.pay,40)});return{};
  },
  '/api/review'(b,u,admin){
    if(!admin)throw new Refus('Réservé à l’administrateur',403);
    const x=(b.type==='user'?db.users:db.ads).find(i=>i.id===b.id&&i.status==='En attente');
    if(!x)throw new Refus('Dossier introuvable',404);
    x.status=b.type==='user'?(b.ok?'Vérifié':'Non vérifié'):(b.ok?'Publiée':'Refusée');return{};
  }
};

const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript; charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json'};
const send=(res,code,v)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(v))};
const lireCorps=req=>new Promise((ok,ko)=>{const c=[];let n=0;
  req.on('data',d=>{n+=d.length;if(n>5*1024*1024){ko(new Refus('Envoi trop volumineux',413));req.destroy()}else c.push(d)});
  req.on('end',()=>{try{ok(JSON.parse(Buffer.concat(c).toString()||'{}')||{})}catch{ko(new Refus('Données illisibles'))}});req.on('error',ko)});

const server=http.createServer(async(req,res)=>{
  try{
    const origin=req.headers.origin;
    if(ORIGINES.includes(origin)){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization, X-Admin-Key')}
    if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
    const p=new URL(req.url,'http://x').pathname;
    const token=(req.headers.authorization||'').replace('Bearer ','');
    const user=token?db.users.find(u=>u.token===token):null;
    const admin=req.headers['x-admin-key']===ADMIN;
    // Derrière un hébergeur, l'adresse du visiteur est la dernière ajoutée à X-Forwarded-For.
    if(req.method==='POST'||(req.headers['x-admin-key']&&!admin))limiter(String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',').pop().trim());
    if(req.method==='GET'&&p==='/api/state')return send(res,200,etat(user,admin));
    if(req.method==='POST'&&Object.hasOwn(actions,p)){const out=actions[p](await lireCorps(req),user,admin);save();return send(res,200,out)}
    const file=path.join(WEB,p==='/'?'index.html':p);
    if(req.method==='GET'&&file.startsWith(WEB+path.sep)&&TYPES[path.extname(file)]&&fs.existsSync(file)){
      res.writeHead(200,{'Content-Type':TYPES[path.extname(file)]});return res.end(fs.readFileSync(file));
    }
    send(res,404,{error:'Introuvable'});
  }catch(e){
    if(!(e instanceof Refus))console.error(e);
    if(!res.headersSent&&!res.destroyed)send(res,e.code&&e instanceof Refus?e.code:500,{error:e instanceof Refus?e.message:'Erreur du serveur'});
  }
});
if(require.main===module)server.listen(Number(process.env.PORT)||8765,HOST,()=>{
  console.log('IvoirePlace : http://127.0.0.1:'+server.address().port+'/');
  console.log(process.env.ADMIN_KEY?'Clé administrateur : celle définie dans ADMIN_KEY':'Clé administrateur (page #admin) : '+ADMIN);
});
module.exports=server;
