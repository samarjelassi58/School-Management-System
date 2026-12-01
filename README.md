# School Management System

[![Tests du backend](https://github.com/samarjelassi58/School-Management-System/actions/workflows/ci.yml/badge.svg)](https://github.com/samarjelassi58/School-Management-System/actions/workflows/ci.yml)

Un système de gestion scolaire complet avec une API backend Node.js, un tableau de bord web React et une application mobile React Native.

## 🏗️ Architecture du Projet

- **school-backend** : API REST Node.js/Express avec MongoDB
- **dashboard** : Interface web d'administration (React + Vite + Tailwind CSS)
- **MonAppMobile** : Application mobile (React Native + Expo)

## 🚀 Installation et Test du Projet

### Prérequis

- Node.js LTS récent et npm
- MongoDB (local ou MongoDB Atlas) pour lancer le backend ; inutile pour les tests automatisés
- Expo Go ou un émulateur pour l'application mobile
- Git

### 1. Backend (school-backend)

#### Installation

```bash
cd school-backend
npm ci
```

#### Configuration

Si vous n'avez pas encore de fichier `.env` dans `school-backend`, créez-le à
partir de [`school-backend/.env.example`](school-backend/.env.example), sans
écraser une configuration existante. Renseignez `MONGO_URI` et un `JWT_SECRET`
long et aléatoire : le serveur refuse de démarrer sans ce secret. Pour générer
une valeur, utilisez `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
Ne commitez jamais le fichier `.env`.

#### Lancement

```bash
# Mode développement avec nodemon
npm run dev

# Ou mode normal
npm start
```

Le serveur sera accessible sur `http://localhost:5000`

Pour créer le premier administrateur dans une base sans administrateur,
exécutez `npm run create-admin` dans un terminal interactif.

### 2. Dashboard Web (dashboard)

#### Installation

```bash
cd dashboard
npm ci
```

#### Lancement

```bash
# Mode développement
npm run dev
```

Le dashboard sera accessible sur `http://localhost:5173`

### 3. Application Mobile (MonAppMobile)

#### Installation

```bash
cd MonAppMobile
npm ci
```

#### Installation d'Expo CLI (si pas déjà installé)

```bash
npm install -g @expo/cli
```

#### Lancement

```bash
# Démarrer le serveur Expo
npm start

# Ou directement pour Android
npm run android

# Ou directement pour iOS
npm run ios

# Ou pour le web
npm run web
```

## 📱 Comment Tester l'Application

### 1. Tester le Backend

Les routes exactes et leurs accès sont détaillés dans le
[README du backend](school-backend/README.md#6-routes-disponibles).

#### Test avec curl ou Postman :

```bash
# Test de connexion au serveur
curl http://localhost:5000/api/health

# Test de login (après avoir créé un utilisateur)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"votre-login","motDePasse":"votre-mot-de-passe"}'
```

### Tests automatisés et CI

Depuis `school-backend` :

```bash
npm test                     # Toutes les suites
npm run test:unit            # Tests unitaires
npm run test:integration     # Tests d'intégration
npm run test:coverage        # Tests et rapport de couverture
```

Les tests utilisent une base isolée `mongodb-memory-server` (MongoDB 8.2.6) et
un répertoire de téléversement temporaire. Ils ne nécessitent ni serveur MongoDB
local ni fichier `.env` du projet. Au premier lancement, le binaire MongoDB peut
être téléchargé. Le rapport est dans `school-backend/coverage/` ; les seuils
Jest sont de 80 % globalement et pour chaque répertoire de contrôleurs,
middlewares, services et utilitaires, sur les quatre métriques.

La [CI GitHub Actions](.github/workflows/ci.yml) s'exécute sur les push et
pull requests : Node LTS, `npm ci`, lint s'il existe, couverture et artefact
`couverture-backend`. Postman reste disponible pour les tests manuels.

### API des résultats

Toutes les routes ci-dessous nécessitent `Authorization: Bearer <jeton>` :

| Route | Accès | Rôle |
| --- | --- | --- |
| `GET /api/resultat/eleve/:studentId` | Admin, élève concerné ou son parent | Résultats et moyenne générale |
| `GET /api/resultat/classe/:classId` | Admin | Résultats et moyennes des élèves de la classe |
| `POST /api/resultat` | Admin | Créer un résultat |
| `PUT /api/resultat/:id` | Admin | Modifier une ou deux notes |
| `DELETE /api/resultat/:id` | Admin | Supprimer un résultat |

La création attend `studentId`, `subjectId`, `note1` et `note2` :

```json
{ "studentId": "ID_ELEVE", "subjectId": "ID_MATIERE", "note1": 12, "note2": 16 }
```

Les notes sont des nombres de 0 à 20. La matière doit appartenir à la classe de
l'élève et un résultat ne peut exister qu'une fois par élève et matière. La
moyenne par matière est la moyenne des deux notes ; la moyenne générale est
pondérée par les coefficients et vaut 0 en l'absence de résultats. Les détails
de format et de validation figurent dans le [README du backend](school-backend/README.md#api-des-résultats).

### Contrôles de propriété

Un élève peut consulter ses propres informations, absences et résultats ; un
parent peut consulter ceux de ses enfants et la fiche de son propre compte
parent. L'administrateur peut les consulter et gère les opérations de création,
modification et suppression. Les lectures des emplois du temps sont actuellement
ouvertes à tout utilisateur authentifié, sans contrôle de classe.

### 2. Tester le Dashboard Web

1. Accédez à `http://localhost:5173`
2. Testez la page de connexion
3. Naviguez dans les différentes sections (étudiants, parents, classes, etc.)
4. Testez les fonctionnalités CRUD (Créer, Lire, Modifier, Supprimer)

### 3. Tester l'Application Mobile

1. Installez l'application Expo Go sur votre téléphone
2. Scannez le QR code affiché dans le terminal
3. Testez les fonctionnalités sur mobile :
   - Authentification
   - Navigation entre les écrans
   - Consultation des informations
   - Interface utilisateur responsive

## 🔧 Scripts Disponibles

### Backend

```bash
npm start          # Démarrer le serveur en mode production
npm run dev        # Démarrer en mode développement
```

### Dashboard

```bash
npm run dev        # Mode développement
npm run build      # Build pour production
npm run preview    # Prévisualiser le build
npm run lint       # Vérifier le code avec ESLint
```

### Mobile

```bash
npm start          # Démarrer Expo
npm run android    # Lancer sur Android
npm run ios        # Lancer sur iOS
npm run web        # Lancer sur navigateur web
```

## 🐛 Débogage

### Problèmes courants :

1. **Erreur de connexion à MongoDB** :

   - Vérifiez que MongoDB est démarré
   - Vérifiez l'URI dans le fichier `.env`

2. **Erreur CORS** :

   - Vérifiez la configuration CORS dans `school-backend/app.js`
   - Assurez-vous que les origines sont correctement configurées

3. **Port déjà utilisé** :

   - Changez le port dans le fichier `.env`
   - Ou tuez le processus : `npx kill-port 5000`

4. **Erreurs de dépendances** :
   - Depuis le dossier du composant, réinstallez avec `npm ci` en conservant
     son fichier `package-lock.json` versionné.

## 📚 Documentation API

Une fois le backend démarré, vous pouvez tester les endpoints avec des outils comme :

- Postman
- Insomnia
- Thunder Client (extension VS Code)
- curl

Voir également le [contrat des réponses](school-backend/docs/api-consistency.md)
et le [rapport des bugs et limites](school-backend/docs/rapport-bugs.md).

## 🤝 Contribution

1. Clonez le repository
2. Créez une branche pour votre fonctionnalité
3. Effectuez vos modifications
4. Testez vos changements
5. Soumettez une pull request

## 📄 Licence

Ce projet est sous licence MIT.
