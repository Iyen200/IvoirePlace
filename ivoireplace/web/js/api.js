const store = {
  get(k){try{return localStorage.getItem(k)||''}catch{return ''}},
  set(k,v){try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}}
};
let token = store.get('ip-token'), adminKey = '';
// Sur GitHub Pages sans serveur, le site sert de vitrine avec des annonces d'exemple.
const VITRINE = !window.API_BASE && location.hostname.endsWith('.github.io');
const EXEMPLES = [['ex1','Chambre-salon à Angré','À louer',200000,'Cocody','Angré',0],['ex2','Appartement lumineux','À louer',350000,'Marcory','Zone 4',1],['ex3','Villa avec jardin','À vendre',85000000,'Cocody','Riviera',2],['ex4','Studio indépendant','À louer',90000,'Yopougon','Niangon',1],['ex5','Terrain résidentiel','Terrain',32000000,'Cocody','Riviera',3],['ex6','Toyota Corolla','Voiture',7500000,'Treichville','',4]]
  .map(([id,title,category,price,city,district,style])=>({id,title,category,price,city,district,style,description:'Annonce d’exemple.',media:[],status:'Publiée',seller:'Annonceur d’exemple'}));
async function api(path, body){
  if(VITRINE){
    if(body) throw Error('Vitrine : les comptes et les publications ne sont pas encore activés.');
    return {user:null,ads:EXEMPLES,threads:[],visits:[],admin:null};
  }
  const headers = {'Content-Type':'application/json'};
  if(token) headers.Authorization = 'Bearer '+token;
  if(adminKey) headers['X-Admin-Key'] = adminKey;
  const r = await fetch(window.API_BASE+path, body ? {method:'POST',headers,body:JSON.stringify(body)} : {headers,cache:'no-store'});
  const data = await r.json();
  if(!r.ok) throw Error(data.error||'Action impossible');
  return data;
}
