# Mettre IvoirePlace en ligne

## Étape A : la vitrine, gratuite, sur GitHub Pages
1. Créer un compte sur github.com, puis un dépôt public nommé `ivoireplace`.
2. Y envoyer tout le contenu de ce dossier, y compris le dossier caché `.github`.
   Le plus simple : installer GitHub Desktop, ajouter ce dossier, puis « Publish repository ».
   La branche doit s'appeler `main`.
3. Dans le dépôt : Settings > Pages > Source : « GitHub Actions ».
4. Onglet Actions > « Publier le site » > « Run workflow ».
5. L'adresse sera https://VOTRE-NOM.github.io/ivoireplace/

La vitrine montre les annonces d'exemple. Les comptes et publications y sont désactivés.
Un dépôt public est visible de tous : ne jamais y mettre de mot de passe ni de clé.
GitHub Pages n'est pas prévu pour faire tourner un commerce en ligne : c'est une solution d'essai.

## Étape B : le serveur (pour les essais)
Chez un hébergeur Node.js (par exemple Render, « Web Service » relié au dépôt) :
- Commande de démarrage : `npm start`
- Variables : `HOST=0.0.0.0`, `ADMIN_KEY` (une longue phrase secrète, saisie chez l'hébergeur uniquement),
  `ALLOWED_ORIGINS=https://VOTRE-NOM.github.io`

Puis écrire l'adresse du serveur dans `web/js/config.js` et envoyer le changement sur GitHub.

Sur une offre gratuite sans disque permanent, les comptes et annonces s'effacent au redémarrage.
Avec un disque permanent, ajouter `DATA_DIR` avec le chemin du disque.

Réservé aux essais avec des données fictives : pas de SMS ni de protection des pièces d'identité.

## Étape C : le nom de domaine
Après l'achat, l'ajouter dans Settings > Pages > Custom domain, et dans `ALLOWED_ORIGINS`.
