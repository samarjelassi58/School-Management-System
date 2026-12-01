# Comptes de démonstration

Ces comptes fictifs sont créés dans la base définie par `MONGO_URI` (`school_management`) avec `npm run seed:demo`, lancé depuis `school-backend`. MongoDB crée la base automatiquement. Le script refuse `NODE_ENV=production`.

Ils servent à la démonstration (recruteur, essais locaux). Changez ou supprimez ces comptes avant tout déploiement public.

| Rôle | Login | Mot de passe |
| --- | --- | --- |
| Administrateur | `demo.admin` | `DemoAdmin123!` |
| Élève | `demo.student` | `DemoStudent123!` |
| Parent | `demo.parent` | `DemoParent123!` |

Le seed ajoute également une classe, deux matières, une note et une absence. Il est réexécutable : il met à jour les comptes et données de démonstration au lieu de créer une nouvelle copie à chaque lancement.
