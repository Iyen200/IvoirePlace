const CATEGORIES = ['À louer','À vendre','Terrain','Voiture','Autre'];
const COMMUNES = ['Abobo','Adjamé','Anyama','Attécoubé','Bingerville','Cocody','Koumassi','Marcory','Plateau','Port-Bouët','Songon','Treichville','Yopougon'];
const esc = s => String(s??'').replace(/[&<>"']/g, c=>'&#'+c.charCodeAt(0)+';');
const fcfa = n => new Intl.NumberFormat('fr-FR').format(n)+' FCFA';
const prix = a => fcfa(a.price)+(a.category==='À louer'?' / mois':'');
const options = (list, sel) => list.map(x=>`<option ${x===sel?'selected':''}>${esc(x)}</option>`).join('');
const visuel = a => {
  const p = (a.media||[]).find(m=>m.startsWith('data:image/'));
  if(p) return `<img src="${esc(p)}" alt="Photo du bien">`;
  return scene(a.category==='Terrain'?3:a.category==='Voiture'?4:(a.style||0));
};
const carte = a => `<a class="card" href="#bien/${esc(a.id)}"><div class="photo">${visuel(a)}</div><div class="body"><div class="mut">${esc(a.city)}${a.district?', '+esc(a.district):''}</div><h3>${esc(a.title)}</h3><div class="prix">${prix(a)}</div><div class="mut">${esc(a.category)}${a.status!=='Publiée'?' · '+esc(a.status):''}</div></div></a>`;
const verrou = (S) => !S.user
  ? `<div class="panel"><h2>Créez votre compte</h2><p>Les annonces sont libres à consulter. Un compte vérifié est nécessaire pour continuer.</p><a class="btn primary" href="#compte">Créer mon compte</a></div>`
  : `<div class="panel"><h2>Vérification requise</h2><p>Statut actuel : ${esc(S.user.status)}.</p><a class="btn primary" href="#compte">Voir mon compte</a></div>`;
const verifie = S => S.user && S.user.status==='Vérifié';

const VUES = {
  accueil(S){
    const f = S.filtre;
    const list = S.ads.filter(a=>a.status==='Publiée' && (!f.cat||a.category===f.cat) && (!f.city||a.city===f.city) && (!f.max||a.price<=f.max));
    return `<section class="hero"><h1>Trouvez votre prochain chez-vous.</h1><div>Logements, terrains et véhicules à Abidjan.</div>
    <div class="filtres"><select data-f="cat" aria-label="Catégorie"><option value="">Toutes catégories</option>${options(CATEGORIES,f.cat)}</select>
    <select data-f="city" aria-label="Commune"><option value="">Toutes les communes</option>${options(COMMUNES,f.city)}</select>
    <input data-f="max" type="number" min="0" placeholder="Budget maximum" aria-label="Budget maximum" value="${f.max||''}"></div></section>
    <h2>${list.length} annonce${list.length>1?'s':''}</h2><div class="grid">${list.map(carte).join('')||'<p>Aucun résultat. Élargissez la recherche.</p>'}</div>`;
  },
  carte(S){
    const groupes = COMMUNES.map(c=>[c,S.ads.filter(a=>a.city===c&&a.status==='Publiée')]).filter(g=>g[1].length);
    return `<h2>Annonces par commune</h2><p class="mut">La carte GPS sera ajoutée avec un fournisseur de cartes.</p>${groupes.map(([c,l])=>`<h2>${c}</h2><div class="grid">${l.map(carte).join('')}</div>`).join('')}`;
  },
  bien(S,id){
    const a = S.ads.find(x=>x.id===id);
    if(!a) return '<p>Cette annonce n’est plus disponible.</p>';
    const media = (a.media||[]).map(m=>m.startsWith('data:video/')?`<video controls src="${esc(m)}"></video>`:`<img src="${esc(m)}" alt="Photo du bien">`).join('');
    const actions = a.mine ? '<p class="mut">C’est votre annonce.</p>' : !verifie(S) ? verrou(S) : `
      <form id="f-message" data-ad="${esc(a.id)}"><label>Message à l’annonceur<textarea name="text" required maxlength="1000">Bonjour, est-ce toujours disponible ?</textarea></label><button class="primary">Envoyer</button></form>
      <h2>Demander une visite</h2><form id="f-visite" data-ad="${esc(a.id)}"><label>Type<select name="kind"><option>Sur place</option><option>En direct par vidéo</option></select></label><label>Date et heure<input type="datetime-local" name="date" required></label><label>Paiement souhaité<select name="pay"><option>Espèces, face à face</option><option>Mobile money (bientôt)</option><option>Carte bancaire (bientôt)</option></select></label><button>Demander la visite</button></form>`;
    return `<p><a href="#accueil">← Retour aux annonces</a></p><div class="duo"><div class="panel"><div class="photo">${visuel(a)}</div><div class="media">${media}</div><h1>${esc(a.title)}</h1><div class="mut">${esc(a.city)}${a.district?', '+esc(a.district):''}</div><p class="prix">${prix(a)}</p><p>${esc(a.description)}</p>${a.address?`<p><b>Adresse :</b> ${esc(a.address)}</p>`:''}${a.phone?`<p><b>Téléphone :</b> ${esc(a.phone)}</p>`:''}</div>
    <div class="panel"><h2>${esc(a.seller)}</h2><p class="mut">Vérifiez les documents avant tout paiement. Un compte vérifié ne prouve pas la propriété.</p>${actions}</div></div>`;
  },
  publier(S){
    if(!verifie(S)) return verrou(S);
    return `<h2>Publier une annonce</h2><form id="f-annonce" class="panel"><label>Titre<input name="title" required maxlength="70"></label><label>Catégorie<select name="category">${options(CATEGORIES)}</select></label><label>Prix en FCFA<input name="price" type="number" min="1" required></label><label>Commune<select name="city">${options(COMMUNES)}</select></label><label>Quartier<input name="district" maxlength="100"></label><label>Adresse exacte (visible des comptes vérifiés)<input name="address" maxlength="200"></label><label>Description<textarea name="description" maxlength="2000"></textarea></label><label>Photos et vidéo (4 fichiers, 3 Mo au total)<input name="files" type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"></label><button class="primary">Envoyer pour validation</button></form>`;
  },
  messages(S){
    if(!verifie(S)) return verrou(S);
    return `<h2>Messages</h2>${S.threads.map(t=>`<div class="panel"><h3>${esc(t.title)}</h3><div class="mut">Avec ${esc(t.other)}</div>${t.messages.map(m=>`<p class="bulle ${m.mine?'moi':''}">${esc(m.text)}</p>`).join('')}<form id="f-reponse" data-thread="${esc(t.id)}"><input name="text" required maxlength="1000" aria-label="Votre réponse" placeholder="Votre réponse"><button class="primary">Envoyer</button></form></div>`).join('')||'<p>Aucun message pour le moment.</p>'}`;
  },
  compte(S){
    const u = S.user;
    if(!u) return `<h2>Créer mon compte</h2><form id="f-compte" class="panel"><label>Nom complet<input name="name" required maxlength="80"></label><label>Téléphone (fictif pour la démonstration)<input name="phone" type="tel" required maxlength="30"></label><label>Profil<select name="profile"><option>Particulier</option><option>Professionnel</option></select></label><button class="primary">Créer mon compte</button></form>`;
    const mine = S.ads.filter(a=>a.mine);
    return `<h2>${esc(u.name)}</h2><div class="panel"><p><b>Identité :</b> ${esc(u.status)}</p>${u.status==='Non vérifié'?'<p>Pour la sécurité de tous, nous vérifions votre identité. Dans la démonstration, aucune pièce n’est demandée ni envoyée.</p><button class="primary" data-action="verifier">Demander la vérification</button>':''} <button data-action="sortir">Se déconnecter</button></div>
    <h2>Mes visites</h2><div class="panel">${S.visits.map(v=>`<div class="ligne"><span><b>${esc(v.title)}</b><br>${esc(v.kind)}, ${esc(v.date.replace('T',' à '))}</span><span class="mut">${esc(v.pay)}${v.received?' · demande reçue':''}</span></div>`).join('')||'Aucune visite.'}</div>
    <h2>Mes annonces</h2><div class="grid">${mine.map(carte).join('')||'<p>Aucune annonce.</p>'}</div>`;
  },
  admin(S){
    if(!S.admin) return `<h2>Administration</h2><form id="f-admin" class="panel"><label>Clé affichée au démarrage du serveur<input name="key" type="password" required></label><button class="primary">Entrer</button></form>`;
    const ligne = (type,id,titre,info) => `<div class="ligne"><span><b>${esc(titre)}</b><br><span class="mut">${esc(info)}</span></span><span><button class="primary" data-review="${type}" data-id="${esc(id)}" data-ok="1">Valider</button> <button data-review="${type}" data-id="${esc(id)}">Refuser</button></span></div>`;
    return `<h2>Identités à vérifier</h2><div class="panel">${S.admin.users.map(u=>ligne('user',u.id,u.name,u.phone)).join('')||'Rien à examiner.'}</div><h2>Annonces à valider</h2><div class="panel">${S.admin.ads.map(a=>ligne('ad',a.id,a.title,a.city+' · '+prix(a))).join('')||'Rien à examiner.'}</div>`;
  }
};
