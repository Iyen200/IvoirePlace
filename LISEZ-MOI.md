# IvoirePlace

| Dossier | Contenu |
|---|---|
| web/ | L'interface : site pour ordinateur et base de l'application mobile |
| serveur/ | Comptes, annonces, messages, visites, administration |
| mobile/ | Configuration Capacitor pour Android et iPhone |
| tests/ | Contrôle automatique des règles d'accès |
| docs/ | Plan de mise en ligne |

## Essayer sur ordinateur (Node.js requis)
1. Ouvrir Lancer-IvoirePlace.cmd (ou `node serveur/server.cjs`).
2. Créer un compte, puis demander la vérification dans « Mon compte ».
3. Ouvrir http://127.0.0.1:8765/#admin avec la clé affichée dans la fenêtre noire, et valider le compte.
4. Publier une annonce, puis la valider dans #admin.

Vos anciennes données de démonstration ne sont pas reprises.

## Limites
Démonstration locale : pas de mot de passe ni de code SMS, aucune pièce d'identité collectée,
aucun paiement. Ne pas mettre ce serveur en ligne tel quel.
