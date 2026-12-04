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
        Routes[Routes<br/>12 modules sous /api]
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
| `middlewares/auth.js` | Vérification du jeton JWT (vérifie aussi la liste de révocation persistante) |
| `middlewares/rateLimit.js` | Limiteurs de requêtes (authLimiter, apiLimiter) |
| `middlewares/validate.js` | Middleware de validation Zod (corps et params) |
| `middlewares/role.js` | Vérification du rôle requis |
| `services/auth.service.js` | Vérification des identifiants et création du jeton |
| `utils/tokenManager.js` | Gestion des jetons révoqués (stockage MongoDB avec TTL) |
| `utils/paginate.js` | Helper de pagination (page, limit, skip, total) |
| `validators/` | Schémas Zod par ressource (auth, absence, resultat, classe, rendezVous) |
| `models/RevokedToken.js` | Modèle de jetons révoqués persistés en MongoDB (index TTL) |
| `controllers/upload.controller.js` | Contrôleur de téléversement et service des fichiers uploads |
| `routes/upload.routes.js` | Routes d'upload et de téléchargement de fichiers |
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
        number chargeHoraire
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
        ObjectId parent
        string objet
        Echange[] echanges
        boolean lu
        date createdAt
    }
    Echange {
        ObjectId auteur
        string role
        string contenu
        date date
    }
    Annonce {
        ObjectId auteur
        string titre
        string contenu
        ObjectId classe
        date createdAt
        date updatedAt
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
    User ||--o{ Message : "parent"
    Message ||--o{ Echange : "echanges"
    Echange }o--o| User : "auteur"
    User ||--o{ Annonce : "auteur"
    Classe ||--o{ Annonce : "classe"
```

`Admin`, `Parent` et `Student` sont des discriminateurs de `User` et partagent donc sa collection MongoDB. Les rôles utilisés sont `admin`, `parent` et `eleve`.

Le mot de passe est exclu des requêtes Mongoose par défaut et n'est sélectionné explicitement que pour la connexion. Un middleware `pre("save")` sur le modèle `User` hache les mots de passe modifiés avant leur enregistrement, y compris pour les discriminateurs. Les notes sont sur 20 ; la moyenne d'une matière est la moyenne simple de `note1` et `note2`, puis la moyenne générale est pondérée par les coefficients des matières.

Les `Matiere` disposent d'un champ optionnel `chargeHoraire` (entier de 1 à 1000 heures par trimestre) ; les matières existantes sans ce champ restent accessibles en lecture. Les `Message` sont des fils de communication entre un parent et l'administration : chaque fil contient un array d'échanges (parent + réponses admin), et le parent peut les marquer comme lus. Les `Annonce` sont créées par un admin, avec un titre, un contenu, et une classe optionnelle (null = générale) ; elles sont filtrées à la lecture selon le rôle de l'utilisateur.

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
| `GET` | `/parent/getparents` | Admin | Lister les parents (paginé) |
| `PUT` | `/parent/:id/updateParent` | Admin | Modifier un parent |
| `DELETE` | `/parent/:id/deleteParent` | Admin | Supprimer un parent |
| `POST` | `/parent/:parentId/enfants` | Admin | Associer des élèves au parent |
| `DELETE` | `/parent/:parentId/:studentId/enfants` | Admin | Retirer une association parent-élève |
| `GET` | `/student/getstudents` | Admin | Lister les élèves (paginé) |
| `POST` | `/student/student` | Admin | Créer un élève |
| `GET` | `/student/:id` | Admin, élève correspondant ou parent de l'élève | Récupérer les informations d'un élève |
| `GET` | `/student/:id/getinfo` | Admin, élève correspondant ou parent de l'élève | Même fonction, ancien chemin conservé |
| `PUT` | `/student/:id/update` | Admin | Modifier un élève |
| `DELETE` | `/student/:id/delete` | Admin | Supprimer un élève |
| `POST` | `/classe/add` | Admin | Créer une classe |
| `GET` | `/classe/list` | Admin | Lister les classes (paginé) |
| `PUT` | `/classe/update/:id` | Admin | Modifier une classe |
| `DELETE` | `/classe/delete/:id` | Admin | Supprimer une classe |
| `GET` | `/classe/:id/matieres` | Admin | Lister les matières d'une classe |
| `POST` | `/emploi/addEmploi` | Admin | Ajouter un emploi du temps avec image |
| `GET` | `/emploi/getEmplois` | Authentifié | Lister les emplois du temps (paginé) |
| `GET` | `/emploi/getEmploi/:id` | Authentifié | Récupérer un emploi du temps |
| `GET` | `/emploi/classe/:classId` | Authentifié | Récupérer l'emploi du temps d'une classe |
| `DELETE` | `/emploi/deleteEmploi/:id` | Admin | Supprimer un emploi du temps |
| `GET` | `/upload/:filename` | Authentifié | Télécharger un fichier d'emploi du temps (image PNG/JPG/WEBP) |
| `GET` | `/matiere/getmatieres` | Authentifié | Lister les matières (paginé) |
| `POST` | `/matiere/addmatiere` | Admin | Créer une matière |
| `PUT` | `/matiere/:id/updatematiere` | Admin | Modifier une matière (nom, coefficient, chargeHoraire) |
| `DELETE` | `/matiere/:id/deletematiere` | Admin | Supprimer une matière |
| `POST` | `/absence/addabsence` | Admin | Ajouter ou cumuler une absence |
| `GET` | `/absence/getabsences` | Admin | Lister les absences (paginé) |
| `GET` | `/absence/:ideleve/:idmatiere` | Admin, élève correspondant ou parent de l'élève | Consulter l'absence d'un élève pour une matière |
| `DELETE` | `/absence/deleteabsence/:id` | Admin | Retirer une durée ou supprimer une absence |
| `GET` | `/resultat/eleve/:studentId` | Admin, élève correspondant ou parent de l'élève | Consulter les résultats et la moyenne générale |
| `GET` | `/resultat/classe/:classId` | Admin | Lister les résultats des élèves d'une classe |
| `POST` | `/resultat` | Admin | Créer un résultat |
| `PUT` | `/resultat/:id` | Admin | Modifier les notes d'un résultat |
| `DELETE` | `/resultat/:id` | Admin | Supprimer un résultat |
| `GET` | `/health` | Public | Vérifier que le serveur répond |
| `POST` | `/annonce` | Admin | Créer une annonce |
| `GET` | `/annonce` | Authentifié | Lister les annonces (filtrées par rôle, paginé, limité à 100) |
| `DELETE` | `/annonce/:id` | Admin | Supprimer une annonce |
| `POST` | `/rendezVous` | Parent | Créer une demande de rendez-vous |
| `GET` | `/rendezVous` | Admin | Lister tous les rendez-vous (optionnel filtre par statut, paginé) |
| `GET` | `/rendezVous/parent/:id` | Admin, parent correspondant à `:id` | Lister les rendez-vous d'un parent |
| `PATCH` | `/rendezVous/:id` | Admin | Confirmer ou annuler un rendez-vous (statut, créneau proposé, réponse admin) |
| `POST` | `/message` | Parent | Envoyer un message à l'administration |
| `POST` | `/message/admin` | Admin | Ouvrir un fil auprès d'un parent |
| `GET` | `/message` | Admin, parent | Lister les messages (tous pour admin, les siens pour parent, paginé) |
| `POST` | `/message/:messageId/reponse` | Admin, parent propriétaire du fil | Ajouter une réponse à un fil |
| `PATCH` | `/message/:messageId/lu` | Parent | Marquer un message comme lu |

### API des annonces

L'API des annonces permet à **l'administration** de communiquer des informations à l'école. Les annonces peuvent être générales (destinées à toute l'école) ou ciblées à une ou plusieurs classes.

- `POST /api/annonce` crée une annonce. Le corps attend `{ titre, contenu, classe? }`. Le `titre` doit avoir 3 à 120 caractères, le `contenu` 1 à 2000. La classe est optionnelle (null = annonce générale). La réponse 201 contient `{ success: true, annonce }`. Seuls les admins peuvent créer (403 pour parent/élève). 400 si valeurs invalides, 404 si classe inexistante.
- `GET /api/annonce` retourne les annonces filtrées selon le rôle connecté :
  - **Admin** : toutes les annonces, triées par date décroissante, limitées à 100
  - **Élève** : annonces générales (classe = null) + annonces de sa classe
  - **Parent** : annonces générales + annonces des classes de ses enfants
- `DELETE /api/annonce/:id` supprime une annonce. Réponse 200 avec `{ success: true, message }`. 400 si ID invalide, 404 si inexistante. Seuls les admins (403 sinon).

Les annonces ont les champs suivants :
- `titre` : chaîne de 3 à 120 caractères
- `contenu` : chaîne de 1 à 2000 caractères
- `auteur` : ObjectId de l'admin (créateur)
- `classe` : ObjectId de la classe cible (null = générale)
- `createdAt` : date de création
- `updatedAt` : date de dernière modification

### API des rendez-vous

L'API des rendez-vous permet aux **parents** de demander des rendez-vous, et à **l'administration** de les lister, consulter par parent, confirmer ou annuler.

- `POST /api/rendezVous` crée une demande par un parent. Le corps attend `{ studentId, dateSouhaitee, creneauSouhaite, motif }`. Validation : `studentId` valide (400 sinon), `dateSouhaitee` date valide (400), `creneauSouhaite` chaîne non vide (400), `motif` 3-2000 caractères (400). Vérification que l'élève est rattaché au parent (403 sinon). Réponse 201 : `{ success: true, data: rendezVous }`. 404 si élève inexistant.
- `GET /api/rendezVous` liste tous les rendez-vous (admin seulement). Query optionnel `statut` (`en_attente`, `confirme`, `annule`). Réponse 200 : `{ success: true, data: [...] }`. Tri par date de création décroissante.
- `GET /api/rendezVous/parent/:id` liste les rendez-vous d'un parent (admin ou parent correspondant). 400 si ID invalide, 403 si parent non autorisé. Réponse 200 : `{ success: true, data: [...] }`.
- `PATCH /api/rendezVous/:id` met à jour un rendez-vous (admin seulement). Corps : `{ statut?, creneauPropose?, reponseAdmin? }`. `statut` doit être `confirme` ou `annule` (400 sinon). Transitions interdites : `confirme` → `annule`, `annule` → `confirme`, `en_attente` → autre que `confirme`/`annule` (409). `creneauPropose` max 100 caractères, `reponseAdmin` max 2000 caractères. Réponse 200 : `{ success: true, data: rendezVous }`. 404 si rendez-vous inexistant.

Les rendez-vous ont les champs suivants :
- `parentId` : ObjectId du parent demandeur
- `studentId` : ObjectId de l'élève concerné
- `dateSouhaitee` : date souhaitée par le parent
- `creneauSouhaite` : créneau horaire souhaité
- `creneauPropose` : créneau proposé par l'admin (optionnel)
- `motif` : motif de la demande (3-2000 caractères)
- `statut` : `en_attente` (défaut), `confirme`, `annule`
- `reponseAdmin` : réponse de l'admin (optionnel, max 2000 caractères)
- `createdAt`, `updatedAt` : timestamps automatiques

Codes HTTP : 201 création, 200 succès, 400 validation, 401 authentification, 403 autorisation, 404 inexistant, 409 conflit/transition interdite, 500 serveur.

### API de la messagerie

L'API de messagerie permet aux **parents** d'envoyer des messages à **l'administration**, et à l'**administration** d'ouvrir ou de continuer des fils. Chaque message est un fil contenant un array d'échanges (parent + réponses admin).

- `POST /api/message` crée un fil initié par un parent. Le corps attend `{ objet, contenu }`. L'`objet` doit avoir 3 à 120 caractères, le `contenu` 1 à 2000. La réponse 201 contient `{ success: true, message }` avec le fil créé (premier échange : parent). Seuls les parents peuvent envoyer (403 pour élève/admin).
- `POST /api/message/admin` ouvre un fil auprès d'un parent. Le corps attend `{ parentId, objet, contenu }`. Seuls les admins peuvent créer (403 pour parent/élève). La réponse 201 contient le fil créé (premier échange : admin). 400 si parentId invalide, 404 si parent inexistant.
- `GET /api/message` retourne tous les messages pour un admin ; pour un parent, retourne uniquement ses propres fils. Triés par date décroissante. 403 pour élève.
- `POST /api/message/:messageId/reponse` ajoute un nouvel échange à un fil. Le corps attend `{ contenu }` (1 à 2000 caractères). La réponse 200 contient `{ success: true, message }` avec le fil mis à jour. Les admins peuvent toujours répondre ; un parent ne peut répondre que sur son propre fil. 403 sinon, 404 si le fil n'existe pas.
- `PATCH /api/message/:messageId/lu` marque un fil comme lu. La réponse 200 contient `{ success: true, message }`. Seul le parent propriétaire du fil peut effectuer cette action (403 sinon).

Les messages ont la structure suivante :
- `parent` : ObjectId du parent propriétaire du fil
- `objet` : chaîne de 3 à 120 caractères
- `echanges` : array d'échanges, chacun contenant :
  - `auteur` : ObjectId de l'utilisateur (parent ou admin)
  - `role` : chaîne « parent » ou « admin »
  - `contenu` : chaîne de 1 à 2000 caractères
  - `date` : date et heure de l'échange (défaut : maintenant)
  - `_id` : ObjectId interne du sous-document (permis les opérations d'array)
- `lu` : booléen (false par défaut, marque la lecture par le parent)
- `createdAt` : date de création du fil (date du premier échange)

Les codes HTTP sont : 201 pour création, 200 pour succès, 400 pour validation, 401 pour authentification manquante, 403 pour accès non autorisé, 404 pour ressource inexistante, 500 pour erreur serveur.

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
        A9[Lecture des annonces filtrées par rôle]
        A10[Messagerie parent : envoi, lecture, réponse sur son fil, marquage lu]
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
        D9[Création et suppression d'annonces]
        D10[Messagerie : ouvrir un fil, répondre, tout lire]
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
| [annonce.test.js](./tests/integration/annonce.test.js) | Création d'annonces générales et par classe, suppression, filtrage par rôle (admin voit tout, élève/parent voient selon leur contexte). |
| [message.test.js](./tests/integration/message.test.js) | Ouverture de fils (parent et admin), réponses des deux côtés, marquage comme lu, refus d'accès pour élève et autre parent. |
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

### Dernière exécution des tests

```bash
npm test
```

**Résultat (dernière exécution) :**
- 27 suites de tests réussies
- 530 tests réussis
- 8 tests ignorés
- 0 tests échoués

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

## 9. Annonces et messagerie : flux détaillés

### Flux des annonces (admin → étudiants/parents)

```mermaid
flowchart TD
    Admin["Admin"]
    Dashboard["Dashboard web / Mobile"]
    
    Admin -->|POST /api/annonce<br/>{ titre, contenu, classe? }| CreateAnnonce["Créer annonce<br/>201 success"]
    CreateAnnonce -->|Stockée| DB1["Annonce<br/>auteur, titre, contenu,<br/>classe nullable,<br/>timestamps"]
    
    Dashboard -->|GET /api/annonce| ListAnnonces["Lister annonces<br/>200 annonces[]"]
    
    Admin -->|Voit TOUTES| All["Annonces générales<br/>+ de toutes les classes"]
    Parent -->|Voit| Parents["Annonces générales<br/>+ de ses enfants"]
    Student -->|Voit| Students["Annonces générales<br/>+ de sa classe"]
    
    Admin -->|DELETE /api/annonce/:id<br/>200 success| Delete["Supprimer annonce"]
    Delete -->|Supprimée| DB1
    
    style CreateAnnonce fill:#90EE90
    style Delete fill:#FFB6C6
    style DB1 fill:#E6E6FA
```

### Flux de la messagerie (parent ↔ admin)

```mermaid
flowchart TD
    Parent["Parent"]
    Admin["Admin"]
    Mobile["Application mobile"]
    Dashboard["Dashboard web"]
    
    Parent -->|POST /api/message<br/>{ objet, contenu }| SendMsg["Envoyer message<br/>201 success"]
    SendMsg -->|Stocké| DB2["Message<br/>parent, objet,<br/>echanges[0] = premier échange,<br/>lu=false, createdAt"]
    
    Admin -->|POST /api/message/admin<br/>{ parentId, objet, contenu }| OpenMsg["Ouvrir un fil<br/>201 success"]
    OpenMsg -->|Stocké dans le même Message| DB2
    Admin -->|GET /api/message| ReadAll["Admin voit TOUS<br/>les messages avec fils"]
    Parent -->|GET /api/message| ReadOwn["Parent voit<br/>SES messages avec fils"]
    
    Dashboard -->|Affiche| ReadAll
    Mobile -->|Affiche| ReadOwn
    
    Admin -->|POST /api/message/:id/reponse<br/>{ contenu }| Reply["Ajouter réponse admin<br/>200 success"]
    Reply -->|Mise à jour| DB2Update["Message<br/>echanges.push nouveau"]
    
    Parent -->|POST /api/message/:id/reponse<br/>{ contenu }| ReplyParent["Réponse parent sur son fil<br/>200 success"]
    ReplyParent -->|Mise à jour| DB2Update
    Parent -->|PATCH /api/message/:id/lu| MarkRead["Marquer comme lu<br/>200 success"]
    MarkRead -->|Mise à jour| DB2Read["Message<br/>lu=true"]
    
    Mobile -->|Affiche| DB2Read
    
    style SendMsg fill:#90EE90
    style OpenMsg fill:#90EE90
    style ReplyParent fill:#90EE90
    style Reply fill:#90EE90
    style MarkRead fill:#87CEEB
    style DB2 fill:#E6E6FA
    style DB2Update fill:#E6E6FA
    style DB2Read fill:#E6E6FA
```

### Contrôle d'accès : annonces et messagerie

```mermaid
flowchart LR
    Admin["Admin<br/>auth.js + role.js"]
    Parent["Parent<br/>auth.js"]
    Student["Élève<br/>auth.js"]
    Public["Public"]
    
    Admin -->|✓ Créer| AnnCreate["POST /api/annonce"]
    Admin -->|✓ Lire toutes| AnnRead["GET /api/annonce"]
    Admin -->|✓ Supprimer| AnnDelete["DELETE /api/annonce/:id"]
    
    Parent -->|✗| AnnCreate
    Student -->|✗| AnnCreate
    Parent -->|✓ Lire siennes| AnnRead
    Student -->|✓ Lire siennes| AnnRead
    
    Parent -->|✓ Envoyer| MsgSend["POST /api/message"]
    Parent -->|✓ Lire siennes| MsgRead["GET /api/message"]
    Parent -->|✓ Marquer lues| MsgMark["PATCH /api/message/:id/lu"]
    
    Admin -->|✗| MsgSend
    Student -->|✗| MsgSend
    Admin -->|✓ Lire toutes| MsgRead
    Student -->|✗| MsgRead
    
    Admin -->|✓ Répondre| MsgReply["POST /api/message/:id/reponse"]
    Admin -->|✓ Ouvrir un fil| MsgOpen["POST /api/message/admin"]
    Parent -->|✗| MsgOpen
    Student -->|✗| MsgOpen
    Parent -->|✓ Sur son fil| MsgReply
    Student -->|✗| MsgReply
    
    style AnnCreate fill:#FFB6C6
    style AnnRead fill:#90EE90
    style AnnDelete fill:#FFB6C6
    style MsgSend fill:#90EE90
    style MsgRead fill:#90EE90
    style MsgMark fill:#87CEEB
    style MsgReply fill:#90EE90
    style MsgOpen fill:#FFB6C6
```

## 10. Travaux réalisés et limites

### Travaux réalisés

| Étape | Réalisation |
| --- | --- |
| Application | Séparation de l'application Express et du démarrage du serveur pour permettre les tests sans écoute HTTP. |
| Isolation | Mise en place de Jest, Supertest, MongoDB de test et fabriques de données. Le fichier `.env` a été retiré du suivi Git. |
| Tests unitaires | Vérification des calculs, de l'authentification, des middlewares et du démarrage sans secret JWT. |
| Tests d'intégration | Suites par ressource et scénarios complets sur une base isolée. |
| Autorisations | Matrice des routes et contrôles des rôles et de la propriété. |
| Données sensibles | Exclusion de `motDePasse` à la sérialisation des modèles et vérifications récursives des réponses. |
| Contrat API | Uniformisation des enveloppes JSON (succès : `success/data/message`, erreur : `success/error`). |
| **Bloc 1 — Module RendezVous** | Modèle, contrôleur, routes, enregistrement dans app.js, tests d'intégration (création, lecture admin/parent, transitions de statut, protection mass-assignment). |
| **Bloc 2 — Corrections et cohérence** | 2.1 Sécurisation changement de classe (409 si résultats anciens), 2.2 GET /classe/:id/matieres (400/404/200), 2.3 Tri déterministe getStudentResults, 2.4 Déduplication routes Student (GetInfo mutualisé), 2.5 Uniformisation enveloppes JSON. Tests associés ajoutés. |
| Annonces | Modèle avec classe optionnelle, filtrage par rôle (admin/élève/parent), 3 routes CRUD. |
| Messagerie | Fils de discussion bidirectionnels parent ↔ admin (échanges), ouverture par l'admin, réponse du parent sur son fil, marquage comme lu, 5 routes. |
| CI et couverture | Tests et seuils automatisés dans GitHub Actions ; ajout de cas d'erreur dans les contrôleurs. |
| Hygiène et documentation | Variables documentées, fichiers générés ignorés et [rapport de bugs](./docs/rapport-bugs.md). |
| Rapport des tests API | Commande dédiée produisant les résultats d'intégration en HTML, distincte du rapport de couverture. |
| **Bloc 3 — Sécurité et fiabilité du backend** | 3.1 Révocation persistante JWT (modèle RevokedToken, stockage MongoDB avec TTL, vérification async dans auth.js), 3.2 Protection des fichiers upload et des emplois du temps, 3.3 Validation Zod sur toutes les routes d'écriture, 3.4 Atomicité des opérations multi-documents (rollback manuel, compatible test env sans replica set), 3.5 Rate limiting (authLimiter 20 req/15min, apiLimiter 100 req/15min) + pagination sur toutes les listes. |

### Limites opérationnelles restantes

| Priorité | Sujet | État actuel |
|----------|-------|-------------|
| 1 | Révocation des jetons | Résolu : stockage persistant dans MongoDB via `models/RevokedToken.js` avec index TTL, vérification asynchrone dans `middlewares/auth.js`. Restreint à l'instance pour le cache, mais survivant au redémarrage. |
| 2 | Opérations multi-documents | Résolu : rollback manuel implémenté dans `controllers/emploi.controller.js` (addEmploi) et compatible avec l'environnement de test sans replica set. |
| 3 | Déploiement d'une base existante | Contrôler les doublons avant de créer les index uniques et effectuer les migrations nécessaires avant le déploiement. L'index unique des résultats n'est pas créé automatiquement par défaut. |
| 4 | Anomalies connues | Les deux `test.failing` (404 classe inexistante, 409 changement classe avec résultats) ont été corrigés et convertis en tests réguliers. Voir le [rapport de bugs](./docs/rapport-bugs.md). |

