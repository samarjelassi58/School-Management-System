// Environnement de test : valeurs fixes, jamais lues depuis .env.
// dotenv ne remplace pas une variable déjà définie, donc un .env local éventuel est sans effet sur ces valeurs.
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "secret-de-test-uniquement-jwt";
process.env.MONGO_URI = "mongodb://127.0.0.1:1/test_non_utilisee";
// Coût bcrypt minimal pour accélérer les tests (10 en production)
process.env.BCRYPT_ROUNDS = "4";
// Dossier d'envoi propre à chaque processus de test : n'écrit jamais dans uploads/
process.env.UPLOADS_DIR = require("node:path").join(require("node:os").tmpdir(), `ecole-tests-uploads-${process.pid}`);
