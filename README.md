# School Management System

Un système de gestion scolaire complet avec une API backend Node.js, un tableau de bord web React et une application mobile React Native.

## 🏗️ Architecture du Projet

- **school-backend** : API REST Node.js/Express avec MongoDB
- **dashboard** : Interface web d'administration (React + Vite + Tailwind CSS)
- **MonAppMobile** : Application mobile (React Native + Expo)

## 🚀 Installation et Test du Projet

### Prérequis

- Node.js (version 16 ou supérieure)
- MongoDB (local ou MongoDB Atlas)
- Expo CLI pour l'application mobile
- Git

### 1. Backend (school-backend)

#### Installation

```bash
cd school-backend
npm install
```

#### Configuration

Créez un fichier `.env` dans le dossier `school-backend` :

```env
MONGO_URI=mongodb://localhost:27017/school-management
JWT_SECRET=votre_jwt_secret_key
PORT=5000
NODE_ENV=development
```

#### Lancement

```bash
# Mode développement avec nodemon
npx nodemon server.js

# Ou mode normal
node server.js
```

Le serveur sera accessible sur `http://localhost:5000`

### 2. Dashboard Web (dashboard)

#### Installation

```bash
cd dashboard
npm install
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
npm install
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

#### Endpoints disponibles :

- **Authentification** : `POST /api/auth/login`, `POST /api/auth/register`
- **Administrateurs** : `GET /api/admin/`, `POST /api/admin/`
- **Parents** : `GET /api/parents/`, `POST /api/parents/`
- **Étudiants** : `GET /api/students/`, `POST /api/students/`
- **Classes** : `GET /api/classes/`, `POST /api/classes/`
- **Emplois du temps** : `GET /api/emplois/`, `POST /api/emplois/`
- **Matières** : `GET /api/matieres/`, `POST /api/matieres/`
- **Absences** : `GET /api/absences/`, `POST /api/absences/`

#### Test avec curl ou Postman :

```bash
# Test de connexion au serveur
curl http://localhost:5000/api/health

# Test de login (après avoir créé un utilisateur)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@school.com","password":"password123"}'
```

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
npx nodemon server.js  # Démarrer en mode développement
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

   - Vérifiez la configuration CORS dans `server.js`
   - Assurez-vous que les origines sont correctement configurées

3. **Port déjà utilisé** :

   - Changez le port dans le fichier `.env`
   - Ou tuez le processus : `npx kill-port 5000`

4. **Erreurs de dépendances** :
   - Supprimez `node_modules` et `package-lock.json`
   - Réinstallez avec `npm install`

## 📚 Documentation API

Une fois le backend démarré, vous pouvez tester les endpoints avec des outils comme :

- Postman
- Insomnia
- Thunder Client (extension VS Code)
- curl

## 🤝 Contribution

1. Clonez le repository
2. Créez une branche pour votre fonctionnalité
3. Effectuez vos modifications
4. Testez vos changements
5. Soumettez une pull request

## 📄 Licence

Ce projet est sous licence MIT.
