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
Le workflow publie le contenu du dossier `web/` à chaque envoi sur `main`.

## Compiler l'application Android
Le workflow « Compiler l'application Android » prépare un APK de débogage à chaque
changement dans `web/` ou `mobile/`, et pour chaque pull request vers `main`.
Télécharger `app-debug.apk` depuis les artefacts du workflow Actions. Pour le compiler
localement, avec Node.js 22 et Java 21 installés, exécuter dans `mobile/` :

```sh
npm ci
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

L'APK est créé dans `mobile/android/app/build/outputs/apk/debug/app-debug.apk`.
Le projet Android généré n'est pas versionné ; `cap add android` le recrée pour chaque build.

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
