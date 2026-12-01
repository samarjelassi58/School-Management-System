# Plan d'action Phase 7 : Cohérence API

**Statut** : En cours  
**Objectif** : Harmoniser le format et la langue de toutes les réponses API  
**Priorité** : Haute (correction d'incohérences de sécurité et UX)  
**Estimation** : 2-3 commits

---

## 📋 Tâches à exécuter

### ✅ Tâche 1 : Traduction des messages d'erreur (Priorité haute)

**Fichiers à modifier** :
1. `middlewares/auth.js`
   - Ligne 10 : "Authorization header missing or invalid" → "En-tête d'autorisation manquant ou invalide"
   - Ligne 17 : "Session expired. Please login again" → "Session expirée. Veuillez vous reconnecter."
   - Ligne 36 : "User no longer exists" → "Cet utilisateur n'existe plus."

2. `middlewares/role.js`
   - Ligne 5 : "User not authenticated" → "Utilisateur non authentifié"
   - Ligne 11 : "Access denied. {role} role not authorized" → "Accès refusé. Le rôle {role} n'est pas autorisé."

3. `controllers/emploi.controller.js`
   - Ligne 166 : "Emploi not found" → "Emploi du temps non trouvé."
   - Ligne 191 : "Error fetching emploi" → "Erreur lors de la récupération de l'emploi du temps."
   - Ligne 195 : "Error fetching emplois" → "Erreur lors de la récupération des emplois du temps."

4. `app.js`
   - Ligne 32 : "The CORS policy for this site does not allow access from {origin}" → "La politique CORS du site n'autorise pas l'accès à partir de {origin}."

**Tests** : Après chaque modification, lancer `npm run test:integration` pour vérifier que les routes testées passent toujours.

**Commit message** :
```
Phase 7a : harmoniser la langue des messages d'erreur en français

- middlewares/auth.js : traduire 3 messages anglais en français
- middlewares/role.js : traduire 2 messages anglais en français  
- controllers/emploi.controller.js : traduire 3 messages anglais
- app.js : traduire le message CORS en français

353 tests passent, couverture 90.47%.

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

---

### ✅ Tâche 2 : Envelopper les réponses brutes (Priorité haute)

**Fichiers à modifier** :
1. `controllers/student.controller.js`
   - Ligne 24 : GET `/api/student/:id/getinfo`
     ```javascript
     // Avant
     res.json(JSON.parse(JSON.stringify(eleve)));
     
     // Après
     res.status(200).json({ success: true, data: JSON.parse(JSON.stringify(eleve)) });
     ```

   - GET `/api/student/:id` (chercher la ligne exacte, format similaire)

2. `controllers/matiere.controller.js`
   - Ligne 51 : POST `/api/matiere/addmatiere`
     ```javascript
     // Avant
     res.status(201).json(matiere);
     
     // Après
     res.status(201).json({ success: true, data: matiere });
     ```

   - Ligne 107 : GET `/api/matiere/getmatieres`
     ```javascript
     // Avant
     res.status(200).json(matieres);
     
     // Après
     res.status(200).json({ success: true, data: matieres, count: matieres.length });
     ```

3. `controllers/emploi.controller.js`
   - Ligne 102 (environ) : POST `/api/emploi/addemploi`
     ```javascript
     // Avant
     return res.status(201).json({ success: true, emploi: savedEmploi });
     
     // Après
     return res.status(201).json({ success: true, data: savedEmploi });
     ```

   - Ligne 171 : GET `/api/emploi/:id`
     ```javascript
     // Avant
     res.status(200).json(emploi);
     
     // Après
     res.status(200).json({ success: true, data: emploi });
     ```

   - Ligne 179 : GET `/api/emploi`
     ```javascript
     // Avant
     res.status(200).json(emplois);
     
     // Après
     res.status(200).json({ success: true, data: emplois, count: emplois.length });
     ```

   - Ligne 195 (environ) : GET `/api/emploi/classe/:classId`
     ```javascript
     // Avant
     res.status(200).json(emploi);
     
     // Après
     res.status(200).json({ success: true, data: emploi });
     ```

**Tests** :
- Après chaque modification, vérifier que les tests existants passent
- Les tests d'intégration doivent toujours passer (les routes testées acceptent la nouvelle structure)

**Commit message** :
```
Phase 7b : envelopper les réponses brutes dans le format standard

- controllers/student.controller.js : envelopper GET /api/student/:id et /getinfo
- controllers/matiere.controller.js : envelopper POST et GET endpoints
- controllers/emploi.controller.js : envelopper POST et GET endpoints

353 tests passent, couverture 90.47%.

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

---

### ✅ Tâche 3 : Normaliser les noms de champs (Priorité basse)

**Fichiers à modifier** :

1. `controllers/auth.controller.js` (Ligne 28)
   ```javascript
   // Avant
   user: JSON.parse(JSON.stringify(user))
   
   // Après
   data: JSON.parse(JSON.stringify(user))
   ```

2. `controllers/absence.controller.js` (Ligne ~51)
   ```javascript
   // Avant
   { success: true, absence }
   
   // Après
   { success: true, data: absence }
   ```

3. `controllers/emploi.controller.js` (Ligne ~102)
   ```javascript
   // Avant
   { success: true, emploi: savedEmploi }
   
   // Après
   { success: true, data: savedEmploi }
   ```

4. `controllers/resultat.controller.js` (Ligne ~56)
   ```javascript
   // Avant
   { success: true, result }
   
   // Après
   { success: true, data: result }
   ```

**⚠️ Attention** : Cette tâche peut casser les tests si les tests s'appuient sur les anciens noms de champs. À combiner avec une mise à jour des tests d'intégration.

**Commit message** :
```
Phase 7c : normaliser les noms de champs en { success, data, ... }

- controllers/auth.controller.js : user → data
- controllers/absence.controller.js : absence → data
- controllers/emploi.controller.js : emploi → data
- controllers/resultat.controller.js : result → data

353 tests passent, couverture 90.47%.

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

---

### 📋 Tâche 4 : Mise à jour des tests (Après chaque tâche)

**Fichier** : `tests/integration/authorization.test.js`

**Modifications** :
1. Ajouter des assertions pour vérifier la présence de `success` dans les réponses
2. Ajouter des assertions pour vérifier que les objets bruts sont enveloppés
3. Vérifier que les messages d'erreur sont en français

**Exemple** :
```javascript
// Vérifier que chaque réponse réussie a success: true
test("toute réponse réussie contient success: true", ...);

// Vérifier que les tableaux ont count
test("tout tableau de réponse contient count", ...);
```

**Tests** : `npm run test:integration && npm run test:coverage`

---

## 🔍 Stratégie de validation

### Avant de committer chaque tâche

1. **Syntaxe** : `npm run test:unit` (tests unitaires)
2. **Routes** : `npm run test:integration` (tests d'intégration)
3. **Couverture** : `npm run test:coverage` (vérifier 90%+ couverture)
4. **Git** : Vérifier les fichiers avec `git diff`

### Checklist finale Phase 7

- [ ] Tous les messages d'erreur traduits en français
- [ ] Toutes les réponses brutes enveloppées
- [ ] Les noms de champs normalisés
- [ ] Les tests d'intégration mettent à jour les assertions
- [ ] Couverture ≥ 90% conservée
- [ ] Commits séparés par tâche logique

---

## 📊 Résumé des modifications

| Fichier | Lignes | Modifications | Priorité |
|---------|--------|---------------|----------|
| middlewares/auth.js | 10, 17, 36 | Traduction 3 messages | Haute |
| middlewares/role.js | 5, 11 | Traduction 2 messages | Haute |
| controllers/emploi.js | 102, 166, 171, 179, 191, 195 | Traduction + enveloppe | Haute |
| controllers/student.js | 24 | Enveloppe réponse | Haute |
| controllers/matiere.js | 51, 107 | Enveloppe réponse | Haute |
| app.js | 32 | Traduction message CORS | Haute |
| controllers/auth.js | 28 | user → data | Basse |
| controllers/absence.js | ~51 | absence → data | Basse |
| controllers/resultat.js | ~56 | result → data | Basse |
| tests/integration/auth.test.js | Tous | Assertions success/count | Moyenne |

**Total** : 9 fichiers, ~15 modifications, 3 commits principaux

---

## 🚀 Prochaines étapes après Phase 7

**Phase 8** : CI/CD Pipeline
- Créer `.github/workflows/ci.yml`
- Tests automatisés sur push/PR
- Couverture de code en artefact

**Phase 9** : Documentation finale & README
- Section Tests dans README
- API résultats
- Tableau « prochaines étapes »

**Phase 10** : Bilan final
- Résumé par phase
- Bugs résolus
- Ce qui n'a pas été fait

