# Cohérence des réponses API

Ce document décrit le contrat actuel après l'annulation du changement de format
de la phase 7. Les chemins ci-dessous incluent le préfixe `/api`. Il ne prévoit
aucune modification immédiate des réponses.

## Réponses de succès sans enveloppe

| Méthode et route | Statut | Corps actuel |
| --- | --- | --- |
| `GET /api/student/:id` | 200 | Objet élève brut, avec sa classe renseignée |
| `GET /api/student/:id/getinfo` | 200 | Même réponse : ces deux routes utilisent `GetInfo` |
| `POST /api/matiere/addmatiere` | 201 | Objet matière brut |
| `GET /api/matiere/getmatieres` | 200 | Tableau brut de matières, avec classes renseignées |
| `GET /api/emploi/getEmploi/:id` | 200 | Objet emploi brut |
| `GET /api/emploi/getEmplois` | 200 | Tableau brut d'emplois, avec classes renseignées |
| `GET /api/emploi/classe/:classId` | 200 | Objet emploi brut, avec classe renseignée |

Voir les routeurs [student](../routes/student.routes.js),
[matiere](../routes/matiere.routes.js) et [emploi](../routes/emploi.routes.js).
Ces routes ne renvoient pas `{ success, data }`.

Les autres routes d'emploi ne sont pas toutes brutes :
`POST /api/emploi/addEmploi` renvoie `{ success: true, emploi }` (201) et
`DELETE /api/emploi/deleteEmploi/:id` renvoie `{ success: true, message }`
(200). `DELETE /api/matiere/:id/deletematiere` renvoie `{ message }` (200),
sans `success`. `GET /api/health` renvoie `{ status, database }` (200 ou 503) :
c'est un contrat de santé distinct.

## Erreurs et champs de données

Certaines erreurs incluent `{ success: false, message }`, d'autres seulement
`{ message }` ou `{ message, error }`. Exemples :

- `GET /api/parent/:id/enfants` : identifiant invalide (400) ou parent absent
  (404), sans `success` ; l'erreur de propriété (403) inclut `success`.
- `PUT /api/parent/:id/updateParent` : identifiant invalide (400) et parent
  absent (404), sans `success`.
- `POST /api/matiere/addmatiere` : matière déjà existante (409), sans `success`.
- `DELETE /api/matiere/:id/deletematiere` : matière absente (404), sans
  `success`.
- `GET /api/matiere/getmatieres` : erreur serveur (500), sans `success`.
- `POST /api/emploi/addEmploi` : classe absente (404) ou emploi existant (409),
  sans `success`.
- `DELETE /api/emploi/deleteEmploi/:id` et
  `GET /api/emploi/getEmploi/:id` : identifiant invalide (400) ou emploi absent
  (404), sans `success`.
- `GET /api/emploi/getEmplois` : erreur serveur (500), sans `success`.
- `GET /api/emploi/classe/:classId` : identifiant invalide (400), emploi absent
  (404) ou erreur serveur (500), sans `success`.
- Les deux routes de lecture d'élève ci-dessus renvoient aussi des erreurs 400,
  404 et 500 sans `success`.

Les enveloppes existantes utilisent des champs différents selon la route :
`user`, `admin`, `students`, `emploi`, `absence`, `result`, `data`, etc.
Ces noms font partie du contrat actuel. Les codes HTTP et les messages
existants doivent également être pris en compte lors d'une migration.

## Langue des messages

Le commit `6e19d0d` a traduit des messages dans les middlewares
[auth](../middlewares/auth.js) et [role](../middlewares/role.js), ainsi que
dans les lectures d'[emploi](../controllers/emploi.controller.js). Les
anciennes chaînes anglaises de ces changements n'ont pas été trouvées dans les
sources accessibles du dashboard React et de l'application Expo. Cela ne
garantit pas la compatibilité avec d'autres clients ou des comparaisons
construites dynamiquement : un message affiché ou comparé peut changer.

Le message interne CORS dans [app.js](../app.js) a également été traduit.
Pour une origine refusée, le gestionnaire actuel répond avec le message générique
français d'erreur serveur (500), tandis que l'erreur interne est journalisée.
Des messages de bibliothèques peuvent encore être propagés par certaines
branches ; il ne faut pas supposer que tous les messages sont en français.

## Migration future, avec les clients et sans rupture

Le format cible pourrait être `{ success: true, data }` en succès et
`{ success: false, message, code }` en erreur ; les détails et les codes restent
à définir avec les consommateurs. L'enveloppement d'un objet ou tableau brut,
le renommage de `emploi` ou `user`, et la traduction d'un message sont des
changements visibles par les clients.

1. Inventorier et tester avec les responsables du dashboard, de l'application
   mobile et des autres consommateurs les routes, champs, statuts et messages
   utilisés. Convenir du contrat et de ses exceptions, notamment `/api/health`.
2. Conserver intégralement les routes et réponses actuelles par défaut. Proposer
   une version explicitement opt-in, par exemple sous `/api/v2`, qui expose
   le nouveau contrat en parallèle ; une simple modification de l'en-tête
   de réponse ne rend pas les anciens clients compatibles.
3. Ajouter des tests de contrat pour les deux versions, y compris les erreurs,
   les rôles et les données imbriquées ; vérifier l'absence de `motDePasse`.
4. Adapter et déployer progressivement chaque client vers la version opt-in.
   Vérifier les parcours réels et prévoir un retour à la version existante.
5. Mesurer l'utilisation de l'ancien contrat, annoncer une échéance de
   dépréciation et ne le retirer qu'après migration et accord des consommateurs.

Cette migration n'est pas implémentée dans cette phase.
