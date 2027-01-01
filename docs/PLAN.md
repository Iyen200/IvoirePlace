# Mise en ligne d'IvoirePlace

## 1. Avant d'ouvrir au public
- Connexion par code SMS.
- Vraie base de données et stockage des photos et vidéos.
- Vérification d'identité : stockage chiffré des pièces, accès limité, durée de conservation, démarches ARTCI.
- Signalement et blocage, suppression de compte, politique de confidentialité, limitation des abus.

## 2. Site web
Acheter ivoireplace.com (disponibilité à vérifier) et héberger le serveur en HTTPS.

## 3. Android
Comptes développeur Google Play. Mettre l'adresse du serveur dans web/js/config.js,
puis dans mobile/ : `npm install`, `npx cap add android`, `npx cap sync`, `npx cap open android`.

## 4. iPhone
Compte développeur Apple et un Mac avec Xcode : `npx cap add ios`, `npx cap open ios`.
Apple peut refuser une application qui n'est qu'un site emballé : prévoir notifications,
appareil photo et position.

## 5. Ensuite
Paiement par un prestataire agréé, carte GPS, visite vidéo, annonces mises en avant.
