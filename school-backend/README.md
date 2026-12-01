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
        Routes[Routes<br/>9 modules sous /api]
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

Le corps de `POST /api/resultat` attend `studentId`, `subjectId`, `note1` et `note2`. Un seul résultat est autorisé par élève et matière.

### API des résultats

- `POST /api/resultat` attend deux identifiants MongoDB et deux notes numériques entre 0 et 20. La matière doit être associée à la classe de l'élève. La réponse 201 contient `{ success: true, result }` ; un doublon renvoie 409.
- `PUT /api/resultat/:id` accepte `note1`, `note2` ou les deux et recalcule la moyenne ; `DELETE /api/resultat/:id` supprime le résultat.
- `GET /api/resultat/eleve/:studentId` renvoie `{ success, student, results, moyenneGenerale }` ; `GET /api/resultat/classe/:classId` renvoie `{ success, classe, students }`, chaque entrée contenant son élève, ses résultats et sa moyenne.
- La moyenne par matière est `(note1 + note2) / 2` ; la moyenne générale est pondérée par les coefficients des matières et vaut 0 si aucun résultat ne contribue au calcul. Les moyennes sont arrondies à deux décimales.

La lecture d'un élève est réservée à l'administrateur, à cet élève et à son parent. La lecture par classe et les écritures sont réservées aux administrateurs.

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

## Tester l'API

| Commande ou fichier | Usage |
| --- | --- |
| `npm test` | Tous les tests (Jest). Les tests d'intégration utilisent une base MongoDB en mémoire (`mongodb-memory-server`) : aucun MongoDB local ni fichier `.env` requis. |
| `npm run test:unit` / `npm run test:integration` / `npm run test:coverage` | Tests unitaires, tests d'intégration, couverture. |
| `postman/` | Collection et environnement Postman à importer pour tester à la main ou lancer avec le Runner. Le dossier 8 (emploi du temps) demande une image et est à exclure du Runner. |

Les tests neutralisent `dotenv` et utilisent un répertoire temporaire pour les
téléversements. MongoDB 8.2.6 peut être téléchargé au premier lancement. Le
rapport de couverture est dans `coverage/` ; les seuils de 80 % s'appliquent
globalement et à chacun des quatre répertoires configurés dans
[`jest.config.js`](./jest.config.js). La [CI](../.github/workflows/ci.yml)
exécute les tests sur push et pull request et publie le rapport en artefact.

Exécution de la collection en ligne de commande (serveur lancé) :

```bash
npx newman run postman/School-Management-System.postman_collection.json -e postman/School-Management-Local.postman_environment.json --folder "0 - Santé" --folder "1 - Authentification"
```

## 8. Limites opérationnelles restantes

| Priorité | Sujet | État actuel |
| --- | --- | --- |
| 1 | Révocation des jetons | La liste expire les jetons correctement, mais reste locale au processus ; un stockage partagé est nécessaire pour plusieurs instances et pour conserver les révocations après redémarrage. |
| 2 | Opérations multi-documents | Les mises à jour liées parent-élève et classe-élève touchent plusieurs documents sans transaction. Utiliser une base MongoDB configurée en replica set et des transactions, ou une stratégie de compensation, avant de dépendre d'une atomicité stricte. |
| 3 | Déploiement d'une base existante | Contrôler les doublons avant de créer les index uniques et effectuer les migrations nécessaires avant le déploiement. L'index unique des résultats n'est pas créé automatiquement par défaut. |
| 4 | Anomalies connues | Deux comportements attendus sont décrits par `test.failing` ; les suites incluent désormais les parcours CRUD sur une base MongoDB isolée. Voir le [rapport final](./docs/rapport-bugs.md). |
