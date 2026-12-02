# Dashboard web — Mon Lycée

Interface d'administration React et Vite pour le backend scolaire.

## Lancement

Depuis `dashboard` :

```bash
npm ci
npm run dev
npm test
npm run build
npm run lint
```

Le backend est attendu sur `http://localhost:5000/api`.
Le dashboard est réservé aux administrateurs. Au rechargement, il vérifie le
jeton auprès de l'API avant d'afficher les pages protégées. Si le serveur est
injoignable, la vérification peut être relancée ou la session locale fermée.
Une déconnexion locale sans révocation serveur est signalée à l'utilisateur.
Un jeton rejeté pendant la navigation entraîne une demande de reconnexion.

Les pages scolaires permettent de gérer les élèves, parents et leurs
associations, classes, matières et emplois du temps. Les absences sont
regroupées par élève et matière ; leur suppression retire l'enregistrement
complet. Les résultats d'un élève peuvent être consultés, ajoutés, modifiés
ou supprimés. Les moyennes affichées proviennent du backend.

## Direction design et étapes

Les interfaces web et mobile partagent une direction éducative douce et
lumineuse : fond blanc cassé, menthe et vert d'eau, accents crème et corail,
cartes arrondies, typographie système et boutons confortables. Les textes et
actions restent contrastés ; les états de chargement, vide et erreur doivent
être explicites.

1. **Web — fondations et session** : identité visuelle, connexion, gestion de
   session et accès réservé aux administrateurs.
2. **Web — gestion scolaire** : fiabiliser élèves, parents, classes, matières,
   emplois du temps, absences et résultats avec les API existantes.
3. **Mobile** : appliquer la même identité aux parcours élève et parent, avec
   cartes lisibles et navigation basse adaptée au tactile.
4. **Validation** : vérifier les parcours, les états d'erreur, les petits écrans
   et l'accessibilité sur chaque plateforme.

Les écrans Messages, Contact et Rendez-vous sont mis de côté tant qu'ils ne
disposent pas de backend. Le format existant des réponses API est conservé.
