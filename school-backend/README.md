# Backend — School Management System

API REST de gestion scolaire construite avec Node.js, Express et MongoDB via Mongoose. Elle est consommée par le dashboard web et l'application mobile.

## 1. Architecture en couches

```mermaid
flowchart TB
    subgraph Clients
        Web[Dashboard React / Vite]
        Mobile[Application React Native / Expo]
    end

    subgraph Backend[API REST Express]
        Server[app.js / server.js<br/>CORS, JSON, port 5000]
        Routes[Routes<br/>10 modules sous /api]
        Auth[auth.js<br/>JWT, routes protégées]
        Role[role.js<br/>Rôle requis si nécessaire]
        Controllers[Contrôleurs métier]
        Services[Services et utilitaires<br/>auth.service, tokenManager]
        Models[Modèles Mongoose]
        Uploads[uploads/<br/>servi sous /uploads]
    end

    Mongo[(MongoDB)]

    Web -->|HTTP / JSON| Server
    Mobile -->|HTTP / JSON| Server
    Server --> Routes
    Routes -->|Route publique| Controllers
    Routes -->|Route protégée| Auth
    Auth -->|Authentifié, rôle requis| Role
    Auth -->|Authentifié, sans rôle requis| Controllers
    Auth -->|Chargement de l'utilisateur| Models
    Role -->|Rôle autorisé| Controllers
    Controllers --> Models
    Controllers -.->|Authentification| Services
    Services --> Models
    Models --> Mongo
    Controllers -->|Lecture/écriture des fichiers| Uploads
```

L'application Express et les routes se trouvent dans [`app.js`](./app.js) ; [`server.js`](./server.js) gère la connexion et le démarrage. L'authentification et le contrôle de rôle sont appliqués selon la route : les routes publiques ne passent pas par ces middlewares, et certaines routes protégées ne demandent pas de rôle administrateur.

## 2. Structure du dossier

| Dossier ou fichier | Rôle |
| --- | --- |
| `app.js` | Application Express, configuration CORS, routes et fichiers statiques |
| `server.js` | Connexion MongoDB, écoute HTTP et arrêt du serveur |
| `config/db.js` | Connexion à MongoDB et gestion des événements de connexion |
| `routes/` | Définition des chemins HTTP et des middlewares d'accès |
| `controllers/` | Logique des endpoints |
| `models/` | Schémas et modèles Mongoose |
| `middlewares/auth.js` | Vérification du jeton JWT |
| `middlewares/role.js` | Vérification du rôle requis |
| `services/auth.service.js` | Vérification des identifiants et création du jeton |
| `utils/tokenManager.js` | Liste mémoire des jetons révoqués |
| `uploads/` | Images téléversées pour les emplois du temps |

## 3. Parcours d'une requête protégée

```mermaid
flowchart TB
    Request[Requête HTTP<br/>Authorization: Bearer token] --> Server[app.js<br/>CORS, JSON, route /api/...]
    Server --> Protected{Route protégée ?}
    Protected -->|Non| Controller[Contrôleur]
    Protected -->|Oui| Auth{auth.js<br/>JWT valide et non révoqué ?}
    Auth -->|Non| E401[401 Non autorisé]
    Auth -->|Oui| NeedRole{Rôle requis ?}
    NeedRole -->|Non| Controller
    NeedRole -->|Oui| Role{role.js<br/>Rôle autorisé ?}
    Role -->|Non| E403[403 Interdit]
    Role -->|Oui| Controller
    Controller -->|Lecture ou écriture| DB[(Mongoose / MongoDB)]
    Controller -->|Succès| Response[Réponse JSON]
    Controller -->|Erreur| Error[Réponse d'erreur<br/>400, 404 ou 500]
```

Les routes publiques actuelles sont `POST /api/auth/login` et `GET /api/health`. La déconnexion et la création d'administrateur exigent un jeton valide ; la création d'administrateur exige aussi le rôle admin.

## 4. Cycle de vie du jeton JWT

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant R as Routes
    participant S as auth.service
    participant A as auth.js
    participant T as tokenManager
    participant M as MongoDB

    C->>R: POST /api/auth/login (login, motDePasse)
    R->>S: Vérifier les identifiants
    S->>M: Chercher l'utilisateur
    M-->>S: Utilisateur et mot de passe sélectionné
    S-->>C: Jeton JWT signé (expiration 1 jour)

    C->>R: Requête protégée avec Bearer token
    R->>A: Vérifier le jeton
    A->>T: Vérifier la liste de révocation
    T-->>A: Jeton non révoqué
    A->>M: Rechercher l'utilisateur
    M-->>A: Utilisateur
    A-->>R: Continuer vers role.js ou le contrôleur

    C->>R: POST /api/auth/logout avec Bearer token
    R->>T: Ajouter le jeton à la liste mémoire
    T-->>C: Déconnexion confirmée

    Note over T: Révocations locales au processus, perdues au redémarrage
```

Le jeton est signé avec `JWT_SECRET`, qui est obligatoire au démarrage. Il expire après un jour. La liste de révocation expire les jetons à leur date d'expiration, mais reste en mémoire et ne se partage pas entre plusieurs instances du serveur.

## 5. Modèle de données

```mermaid
erDiagram
    User {
        ObjectId _id
        string login
        string nom
        string prenom
        string motDePasse
        string role
        date dateCreation
    }
    Admin
    Parent {
        ObjectId[] enfants
    }
    Student {
        date dateNaissance
        ObjectId classe
        ObjectId parent
    }
    Classe {
        string nom
        string idEmploi
        ObjectId[] matieres
        ObjectId[] enfants
    }
    Matiere {
        string nom
        number coefficient
        ObjectId[] classes
    }
    Emploi {
        ObjectId idClasse
        string image
        date date
    }
    Absence {
        ObjectId idmatiere
        ObjectId ideleve
        number duree
    }
    Resultat {
        ObjectId idmatiere
        ObjectId ideleve
        number note1
        number note2
        number moyenne
    }
    Message {
        ObjectId expéditeur
        ObjectId destinataire
        string contenu
        boolean lu
        date dateEnvoi
    }

    User ||--o| Admin : "discriminateur"
    User ||--o| Parent : "discriminateur"
    User ||--o| Student : "discriminateur"
    Parent o|--o{ Student : "enfants / parent"
    Classe ||--o{ Student : "classe"
    Classe }o--o{ Matiere : "matieres / classes"
    Classe ||--o| Emploi : "emploi du temps"
    Student ||--o{ Absence : "absences"
    Matiere ||--o{ Absence : "matiere"
    Student ||--o{ Resultat : "resultats"
    Matiere ||--o{ Resultat : "matiere"
    User ||--o{ Message : "expéditeur"
    User ||--o{ Message : "destinataire"
```

`Admin`, `Parent` et `Student` sont des discriminateurs de `User` et partagent donc sa collection MongoDB. Les rôles utilisés sont `admin`, `parent` et `eleve`.

Le mot de passe est exclu des requêtes Mongoose par défaut et n'est sélectionné explicitement que pour la connexion. Un middleware `pre("save")` sur le modèle `User` hache les mots de passe modifiés avant leur enregistrement, y compris pour les discriminateurs. Les notes sont sur 20 ; la moyenne d'une matière est la moyenne simple de `note1` et `note2`, puis la moyenne générale est pondérée par les coefficients des matières.

## 6. Routes disponibles

Toutes les routes sont préfixées par `/api`. « Authentifié » signifie qu'un jeton est attendu dans `Authorization: Bearer <token>`. Les contrôles d'accès ci-dessous décrivent les middlewares actuellement configurés.

| Méthode | Chemin | Accès | Fonction |
| --- | --- | --- | --- |
| `POST` | `/auth/login` | Public | Connexion |
| `POST` | `/auth/logout` | Authentifié | Déconnexion et révocation du jeton |
| `GET` | `/auth/verify` | Authentifié | Vérifier le jeton et récupérer l'utilisateur |
| `POST` | `/admin/register/admin` | Admin | Créer un administrateur |
| `POST` | `/admin/add` | Admin | Associer un élève à un parent |
| `GET` | `/parent/:id/enfants` | Admin ou parent correspondant à `:id` | Consulter les enfants d'un parent |
| `POST` | `/parent/addParent` | Admin | Créer un parent |
| `GET` | `/parent/getparents` | Admin | Lister les parents |
| `PUT` | `/parent/:id/updateParent` | Admin | Modifier un parent |
| `DELETE` | `/parent/:id/deleteParent` | Admin | Supprimer un parent |
| `POST` | `/parent/:parentId/enfants` | Admin | Associer des élèves au parent |
| `DELETE` | `/parent/:parentId/:studentId/enfants` | Admin | Retirer une association parent-élève |
| `GET` | `/student/getstudents` | Admin | Lister les élèves |
| `POST` | `/student/student` | Admin | Créer un élève |
| `GET` | `/student/:id` | Admin, élève correspondant ou parent de l'élève | Récupérer les informations d'un élève |
| `GET` | `/student/:id/getinfo` | Admin, élève correspondant ou parent de l'élève | Même fonction, ancien chemin conservé |
| `PUT` | `/student/:id/update` | Admin | Modifier un élève |
| `DELETE` | `/student/:id/delete` | Admin | Supprimer un élève |
| `POST` | `/classe/add` | Admin | Créer une classe |
| `GET` | `/classe/list` | Admin | Lister les classes |
| `PUT` | `/classe/update/:id` | Admin | Modifier une classe |
| `DELETE` | `/classe/delete/:id` | Admin | Supprimer une classe |
| `GET` | `/classe/:id/matieres` | Admin | Lister les matières d'une classe |
| `POST` | `/emploi/addEmploi` | Admin | Ajouter un emploi du temps avec image |
| `GET` | `/emploi/getEmplois` | Authentifié | Lister les emplois du temps |
| `GET` | `/emploi/getEmploi/:id` | Authentifié | Récupérer un emploi du temps |
| `GET` | `/emploi/classe/:classId` | Authentifié | Récupérer l'emploi du temps d'une classe |
| `DELETE` | `/emploi/deleteEmploi/:id` | Admin | Supprimer un emploi du temps |
| `GET` | `/matiere/getmatieres` | Authentifié | Lister les matières |
| `POST` | `/matiere/addmatiere` | Admin | Créer une matière |
| `DELETE` | `/matiere/:id/deletematiere` | Admin | Supprimer une matière |
| `POST` | `/absence/addabsence` | Admin | Ajouter ou cumuler une absence |
| `GET` | `/absence/getabsences` | Admin | Lister les absences |
| `GET` | `/absence/:ideleve/:idmatiere` | Admin, élève correspondant ou parent de l'élève | Consulter l'absence d'un élève pour une matière |
| `DELETE` | `/absence/deleteabsence/:id` | Admin | Retirer une durée ou supprimer une absence |
| `GET` | `/resultat/eleve/:studentId` | Admin, élève correspondant ou parent de l'élève | Consulter les résultats et la moyenne générale |
| `GET` | `/resultat/classe/:classId` | Admin | Lister les résultats des élèves d'une classe |
| `POST` | `/resultat` | Admin | Créer un résultat |
| `PUT` | `/resultat/:id` | Admin | Modifier les notes d'un résultat |
| `DELETE` | `/resultat/:id` | Admin | Supprimer un résultat |
| `GET` | `/health` | Public | Vérifier que le serveur répond |
| `POST` | `/message/send` | Authentifié | Envoyer un message |
| `GET` | `/message/received` | Authentifié | Lister les messages reçus |
| `GET` | `/message/sent` | Authentifié | Lister les messages envoyés |
| `GET` | `/message/conversation/:userId` | Authentifié | Consulter une conversation |
| `PATCH` | `/message/:messageId/mark-as-read` | Authentifié | Marquer un message comme lu |
| `DELETE` | `/message/:messageId` | Authentifié | Supprimer un message |

Le corps de `POST /api/resultat` attend `studentId`, `subjectId`, `note1` et `note2`. Un seul résultat est autorisé par élève et matière.

### API des résultats

- `POST /api/resultat` attend deux identifiants MongoDB et deux notes numériques entre 0 et 20. La matière doit être associée à la classe de l'élève. La réponse 201 contient `{ success: true, result }` ; un doublon renvoie 409.
- `PUT /api/resultat/:id` accepte `note1`, `note2` ou les deux et recalcule la moyenne ; `DELETE /api/resultat/:id` supprime le résultat.
- `GET /api/resultat/eleve/:studentId` renvoie `{ success, student, results, moyenneGenerale }` ; `GET /api/resultat/classe/:classId` renvoie `{ success, classe, students }`, chaque entrée contenant son élève, ses résultats et sa moyenne.
- La moyenne par matière est `(note1 + note2) / 2` ; la moyenne générale est pondérée par les coefficients des matières et vaut 0 si aucun résultat ne contribue au calcul. Les moyennes sont arrondies à deux décimales.

La lecture d'un élève est réservée à l'administrateur, à cet élève et à son parent. La lecture par classe et les écritures sont réservées aux administrateurs.

### API de la messagerie

L'API de messagerie permet aux utilisateurs authentifiés (admin, élève, parent) d'échanger des messages.

- `POST /api/message/send` crée un message. Le corps attend `{ destinataireId, contenu }`. Le destinataire doit exister et être différent de l'expéditeur. La réponse 201 contient `{ success: true, message }` avec les détails du message créé.
- `GET /api/message/received` retourne les messages reçus par l'utilisateur connecté, triés par date décroissante. Pagination optionnelle via `?page=1&limit=20`.
- `GET /api/message/sent` retourne les messages envoyés par l'utilisateur connecté, triés par date décroissante. Pagination optionnelle.
- `GET /api/message/conversation/:userId` récupère tous les messages échangés avec un utilisateur donné (à l'exclusion des autres), triés par ordre chronologique. Pagination optionnelle.
- `PATCH /api/message/:messageId/mark-as-read` marque un message reçu comme lu. L'utilisateur ne peut marquer que ses propres messages reçus (destinataire).
- `DELETE /api/message/:messageId` supprime un message. L'utilisateur ne peut supprimer que ses propres messages (en tant qu'expéditeur ou destinataire).

Les messages ont les champs suivants :
- `expéditeur` : ObjectId de l'utilisateur qui envoie
- `destinataire` : ObjectId de l'utilisateur qui reçoit
- `contenu` : chaîne de 1 à 10000 caractères
- `lu` : booléen (false par défaut)
- `dateEnvoi` : date de création du message
- `createdAt`, `updatedAt` : horodatages Mongoose

Les réponses 400 pour validation, 401 pour authentification manquante, 403 pour accès non autorisé, 404 pour destinataire ou message inexistant, et 500 pour erreur serveur.

### Vue synthétique des accès

```mermaid
flowchart LR
    subgraph Public
        P1[POST /auth/login]
        P2[GET /health]
    end

    subgraph Authentifie["Authentifié, sans rôle admin requis"]
        A1[GET /auth/verify]
        A2[POST /auth/logout]
        A3[Lecture des enfants du parent connecté]
        A4[Lecture de son profil élève ou de ses enfants]
        A5[Consultation des emplois du temps]
        A6[Consultation des matières]
        A7[Lecture des absences propres ou de ses enfants]
        A8[Lecture des résultats propres ou de ses enfants]
    end

    subgraph Admin["Admin : auth.js + role.js"]
        D1[Gestion des parents]
        D2[Gestion des élèves]
        D3[Gestion des classes]
        D4[Ajout et suppression des emplois]
        D5[Ajout et suppression des matières]
        D6[POST /admin/add]
        D7[POST /admin/register/admin]
        D8[Gestion des résultats]
    end
```

Les routes de lecture parent, élève, absence et résultat individuel vérifient l'appartenance de la ressource au parent ou à l'élève connecté. Les opérations de gestion des associations et des absences sont réservées aux administrateurs. Les lectures des emplois du temps sont accessibles à tout utilisateur authentifié, sans contrôle de classe.

## 7. Configuration et lancement

Depuis ce dossier, installez les dépendances avec `npm ci`. Si aucun fichier
`.env` n'existe, créez-en un à partir de [`.env.example`](./.env.example) sans
écraser une configuration existante. `MONGO_URI` et `JWT_SECRET` sont requis ;
le serveur refuse de démarrer sans `JWT_SECRET`. Générez un secret distinct et
aléatoire avec `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

Variables optionnelles : `PORT` (5000), `NODE_ENV`, `MONGO_AUTO_INDEX`
(`false`), `MONGO_BUFFER_COMMANDS` (`true`), `BCRYPT_ROUNDS` (10) et
`UPLOADS_DIR` (dossier `uploads/` du backend par défaut).

`MONGO_AUTO_INDEX` est désactivé par défaut. Avant d'utiliser l'API des résultats sur une base existante, vérifiez l'absence de doublons élève/matière, puis créez l'index unique défini dans `models/Resultat.js` (ou activez `MONGO_AUTO_INDEX=true`). L'API rejette aussi les doublons déjà présents.

Commandes :

```bash
npm ci
npm run dev
```

Le serveur écoute sur `http://localhost:5000`. Pour le lancer sans le redémarrage automatique : `npm start`.

### Créer le premier administrateur

Sur une base qui ne contient encore aucun administrateur, lancer le script depuis `school-backend` :

```bash
npm run create-admin
```

Le script demande le login, le nom, le prénom et le mot de passe ; la saisie du mot de passe est masquée. Il refuse de créer un second administrateur par cette procédure. Les administrateurs suivants se créent avec `POST /api/admin/register/admin`, après authentification comme administrateur.

Le CORS autorise actuellement le dashboard sur `http://localhost:5173` et l'application mobile/web Expo sur `http://localhost:8081`. Les images JPEG, PNG et WEBP de 5 Mo maximum sont téléversées pour les emplois du temps et servies sous `/uploads`.

### Données de démonstration

Pour remplir la base de `MONGO_URI` avec des données fictives (admin, élève, parent, classe, matières, note, absence), lancer depuis `school-backend` :

```bash
npm run seed:demo
```

Le script est réexécutable (pas de doublons). Les comptes et mots de passe sont dans [`DEMO-ACCOUNTS.md`](./DEMO-ACCOUNTS.md).

## 8. Tests automatisés et rapports

### Commandes

À exécuter depuis `school-backend`, après `npm ci` :

| Commande | Utilisation |
| --- | --- |
| `npm test` | Exécuter tous les tests unitaires et d'intégration. |
| `npm run test:unit` | Exécuter uniquement les tests unitaires. |
| `npm run test:integration` | Exécuter uniquement les tests d'intégration de l'API. |
| `npm run test:api:rapport` | Exécuter les tests d'intégration et générer leur rapport HTML. |
| `npm run test:coverage` | Exécuter les tests avec mesure et contrôle de la couverture. |

### Comment les tests fonctionnent

- **Jest** organise et exécute les tests ; **Supertest** envoie des requêtes
  HTTP à l'application Express sans démarrer le serveur habituel.
- Les tests unitaires couvrent notamment les moyennes et les notes, les jetons
  JWT, leur révocation, les middlewares d'accès, la santé et le refus de
  démarrage sans `JWT_SECRET`. Voir [`tests/unit/`](./tests/unit/).
- Les tests d'intégration utilisent `mongodb-memory-server` et des fabriques de
  données. Chaque fichier de test dispose de sa propre base MongoDB locale ; les
  collections sont vidées entre les tests et les index sont créés avant leur
  exécution. Le binaire MongoDB est fixé à la version **8.2.6** et peut être
  téléchargé au premier lancement.
- Les tests neutralisent `dotenv`, utilisent un secret de test et un dossier
  temporaire pour les téléversements, et fixent `BCRYPT_ROUNDS` à 4. Ils ne
  nécessitent ni serveur MongoDB externe ni fichier `.env` du projet.

La configuration se trouve dans [`jest.config.js`](./jest.config.js), et
l'initialisation de la base dans [`tests/helpers/db.js`](./tests/helpers/db.js).

### Tests d'intégration par ressource

Les méthodes, chemins et droits des routes figurent dans la
[liste des routes](#6-routes-disponibles). Les suites ci-dessous vérifient
leurs principaux comportements, y compris les erreurs et les conflits :

| Suite | Ce qui est testé |
| --- | --- |
| [auth.test.js](./tests/integration/auth.test.js) | Connexion, vérification et déconnexion ; identifiants, jetons et erreurs. |
| [admin.test.js](./tests/integration/admin.test.js) | Création d'administrateur, hachage puis connexion ; association parent-élève et conflits. |
| [classe.test.js](./tests/integration/classe.test.js) | Création, liste, modification, suppression et matières d'une classe. |
| [matiere.test.js](./tests/integration/matiere.test.js) | Création, liste, suppression et liens avec les classes. |
| [emploi.test.js](./tests/integration/emploi.test.js) | Ajout avec image, lectures, suppression et nettoyage en cas d'erreur. |
| [student.test.js](./tests/integration/student.test.js) | Gestion des élèves, recherche, lectures et liens avec classes et parents. |
| [parent.test.js](./tests/integration/parent.test.js) | Gestion des parents, recherche et associations avec leurs enfants. |
| [absence.test.js](./tests/integration/absence.test.js) | Ajout et cumul, lectures, retrait partiel et suppression d'absences. |
| [resultat.test.js](./tests/integration/resultat.test.js) | Gestion des notes, moyennes, validations et protection contre les doublons. |
| [health.test.js](./tests/integration/health.test.js) | Réponse de santé lorsque la base est connectée. |
| [authorization.test.js](./tests/integration/authorization.test.js) | Matrice des routes : authentification, rôles, propriété et absence récursive de champs de mot de passe dans les réponses de succès. |
| [scenarios.test.js](./tests/integration/scenarios.test.js) | Parcours CRUD, refus d'accès, déconnexion et lecture des résultats par l'élève et son parent. |
| [passwordHash.test.js](./tests/integration/passwordHash.test.js) | Hachage des mots de passe des trois rôles et unicité du login. |

La matrice compare les routes déclarées aux routes qu'elle teste. Elle vérifie
notamment les réponses 401 pour les jetons absents ou invalides et 403 pour
les rôles ou propriétaires non autorisés. Certains cas de refus sont ignorés
lorsqu'ils ne s'appliquent pas à une route. Les lectures des emplois du temps
restent accessibles à tout utilisateur authentifié, sans contrôle de classe.

### Rapport HTML des tests API

```bash
npm run test:api:rapport
```

Ouvrir ensuite `school-backend/reports/api/index.html` dans le navigateur
intégré de VS Code ou dans un navigateur habituel. Le rapport est un fichier
HTML autonome généré à partir de la dernière exécution de cette commande :

- le tableau de bord indique le nombre de suites et de tests, les échecs et les
  tests ignorés ;
- les détails présentent les fichiers de test, les noms des cas et leur statut.
  Les noms de routes apparaissent lorsqu'ils sont présents dans les tests ;
- les détails des échecs sont disponibles pour aider au diagnostic.

Ce rapport reflète les résultats des tests, pas un score de couverture par
route. Les scénarios transversaux ne portent pas tous le nom d'une route.
Le dossier `reports/` est généré localement et ignoré par Git : relancer la
commande pour actualiser le rapport.

Deux tests utilisent `test.failing` pour documenter des comportements à
corriger : le 404 attendu pour une classe inexistante et le refus du changement
de classe d'un élève ayant déjà des résultats. Jest les compte comme réussis
tant que leurs assertions échouent : leur statut vert ne signifie donc pas que
ces bugs sont corrigés. Voir le [rapport de bugs](./docs/rapport-bugs.md).

### Couverture du code et CI

`npm run test:coverage` produit un rapport différent dans
`school-backend/coverage/lcov-report/index.html`. Il mesure la couverture du
code, et non le résultat détaillé de chaque route. Les seuils de **80 %** pour
les instructions, branches, fonctions et lignes s'appliquent globalement et
séparément à `controllers`, `middlewares`, `services` et `utils`.

La [CI GitHub Actions](../.github/workflows/ci.yml) se déclenche sur les push et
pull requests. Elle installe Node.js LTS, utilise les caches npm et MongoDB,
exécute `npm ci`, le lint s'il existe, puis `npm run test:coverage`. Elle
publie le dossier de couverture comme artefact quand il est disponible. Elle
ne génère pas actuellement le rapport HTML des tests API décrit ci-dessus.

### Tests manuels avec Postman

La [collection Postman](./postman/) permet de tester l'API manuellement ou avec
le Runner. Le dossier 8 (emploi du temps) demande une image et doit être exclu
du Runner. Exemple en ligne de commande, avec le serveur lancé :

```bash
npx newman run postman/School-Management-System.postman_collection.json -e postman/School-Management-Local.postman_environment.json --folder "0 - Santé" --folder "1 - Authentification"
```

## 9. Travaux réalisés et limites

### Travaux réalisés

| Étape | Réalisation |
| --- | --- |
| Application | Séparation de l'application Express et du démarrage du serveur pour permettre les tests sans écoute HTTP. |
| Isolation | Mise en place de Jest, Supertest, MongoDB de test et fabriques de données. Le fichier `.env` a été retiré du suivi Git. |
| Tests unitaires | Vérification des calculs, de l'authentification, des middlewares et du démarrage sans secret JWT. |
| Tests d'intégration | Suites par ressource et scénarios complets sur une base isolée. |
| Autorisations | Matrice des routes et contrôles des rôles et de la propriété. |
| Données sensibles | Exclusion de `motDePasse` à la sérialisation des modèles et vérifications récursives des réponses. |
| Contrat API | Traduction de messages et documentation des formats existants. Le changement de format des réponses a été annulé pour préserver les clients. Voir [api-consistency.md](./docs/api-consistency.md). |
| CI et couverture | Tests et seuils automatisés dans GitHub Actions ; ajout de cas d'erreur dans les contrôleurs. |
| Hygiène et documentation | Variables documentées, fichiers générés ignorés et [rapport de bugs](./docs/rapport-bugs.md). |
| Rapport des tests API | Commande dédiée produisant les résultats d'intégration en HTML, distincte du rapport de couverture. |

### Limites opérationnelles restantes

| Priorité | Sujet | État actuel |
| --- | --- | --- |
| 1 | Révocation des jetons | La liste expire les jetons correctement, mais reste locale au processus ; un stockage partagé est nécessaire pour plusieurs instances et pour conserver les révocations après redémarrage. |
| 2 | Opérations multi-documents | Les mises à jour liées parent-élève et classe-élève touchent plusieurs documents sans transaction. Utiliser une base MongoDB configurée en replica set et des transactions, ou une stratégie de compensation, avant de dépendre d'une atomicité stricte. |
| 3 | Déploiement d'une base existante | Contrôler les doublons avant de créer les index uniques et effectuer les migrations nécessaires avant le déploiement. L'index unique des résultats n'est pas créé automatiquement par défaut. |
| 4 | Anomalies connues | Deux comportements attendus sont décrits par `test.failing` ; les suites incluent désormais les parcours CRUD sur une base MongoDB isolée. Voir le [rapport final](./docs/rapport-bugs.md). |
