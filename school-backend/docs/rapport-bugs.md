# Rapport final des bugs et limites

Ce rapport décrit l'état du backend sans modifier son comportement. Les
priorités tiennent compte de l'impact potentiel ; elles ne supposent pas un
déploiement en production.

## Critique — secrets potentiellement exposés dans l'historique

Un fichier `.env` a été suivi auparavant, puis retiré du dépôt. Sa suppression
des fichiers actuels ne le retire pas de l'historique Git. Le contenu historique
n'a pas été consulté pour ce rapport : toute clé ou tout identifiant ayant pu y
figurer doit être considéré comme compromis jusqu'à vérification par le
responsable.

**Action recommandée :** remplacer les secrets concernés auprès de leurs
services, notamment le secret JWT s'il a été exposé, et révoquer les anciens.
Une rotation du secret JWT invalide les jetons existants. Une nouvelle valeur
peut être générée avec :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Ne pas la publier ni l'ajouter au dépôt. Toute intervention sur l'historique
nécessite une décision séparée.

## Haute — intégrité des données

### Changement de classe avec résultats existants

La mise à jour d'un élève peut changer sa classe malgré des résultats liés à
une matière de l'ancienne classe. Cela peut rendre les résultats incohérents
avec l'appartenance actuelle. Le comportement attendu — refus en 409 — est
documenté par un [`test.failing`](../tests/integration/student.test.js).

**Action recommandée :** définir la politique métier avec le propriétaire du
projet avant d'implémenter le refus ou une migration des résultats.

### Mises à jour multi-documents sans transaction

Les associations parent-élève et classe-élève, ainsi que d'autres opérations
liées, modifient plusieurs documents séparément. Une panne intermédiaire peut
laisser des références incohérentes. Voir les contrôleurs
[admin](../controllers/admin.controller.js), [parent](../controllers/parent.controller.js)
et [student](../controllers/student.controller.js).

**Action recommandée :** envisager des transactions avec un replica set MongoDB
ou une stratégie explicite de compensation et de vérification des relations.

## Moyenne — sécurité et disponibilité

### Révocation des jetons locale au processus

La [liste noire](../utils/tokenManager.js) est une `Map` en mémoire : les
révocations sont perdues au redémarrage et ne sont pas partagées entre
instances. Un jeton déconnecté mais encore valide peut donc être accepté dans
ces conditions.

**Action recommandée :** utiliser un stockage partagé persistant avec
expiration, ou définir une autre stratégie de révocation.

### Accès aux emplois du temps

Les trois routes de lecture des emplois du temps sont accessibles à tout
utilisateur authentifié, sans contrôle de classe
([routes](../routes/emploi.routes.js)). Les images sous `/uploads` sont en outre
servies par un middleware statique sans authentification
([app.js](../app.js)) : une personne connaissant leur URL peut les récupérer.

**Action recommandée :** décider si ces données doivent être publiques ou
restreintes, puis aligner l'accès aux métadonnées et aux images sur cette
politique, avec les clients.

### Index uniques en base existante

`MONGO_AUTO_INDEX` est désactivé par défaut. Sans l'index unique des résultats,
la vérification applicative des doublons ne protège pas contre deux créations
simultanées. Le [modèle](../models/Resultat.js) définit cet index et les tests
l'initialisent explicitement.

**Action recommandée :** vérifier et traiter les doublons, puis créer les
index avant déploiement ou activer leur création après évaluation.

## Basse — exactitude et cohérence de l'API

### Matières d'une classe inexistante

`GET /api/classe/:id/matieres` renvoie actuellement 200 et une liste vide pour
un identifiant valide mais inexistant. Le 404 souhaité est décrit par un
[`test.failing`](../tests/integration/classe.test.js).

### Tri des résultats par matière

Dans [`getStudentResults`](../controllers/resultat.controller.js), le tri est
demandé sur `idmatiere.nom` avant le peuplement de la référence. Le nom n'étant
pas stocké dans le document résultat à cet emplacement, l'ordre alphabétique
des matières n'est pas garanti.

### Formats et messages hétérogènes

Certaines routes renvoient des objets ou tableaux bruts, d'autres des enveloppes
variées ; les erreurs n'ont pas toutes `success`. Des messages de bibliothèques
peuvent encore être en anglais. Le
[document de cohérence](./api-consistency.md) décrit les routes et une
migration future coordonnée avec les clients.

## Point corrigé — mot de passe dans les réponses

Le modèle [User](../models/User.js) exclut `motDePasse` à la sérialisation JSON.
La [matrice d'autorisation](../tests/integration/authorization.test.js) vérifie
récursivement les réponses de succès et la connexion des trois rôles. Ces tests
ne constituent pas une garantie pour de futures routes ou des objets construits
hors des modèles : maintenir la vérification lors de chaque évolution.
