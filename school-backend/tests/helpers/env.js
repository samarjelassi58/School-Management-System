// Environnement de test : valeurs fixes, jamais lues depuis .env.
// dotenv ne remplace pas une variable déjà définie, donc un .env local éventuel est sans effet sur ces valeurs.
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "secret-de-test-uniquement-jwt";
process.env.MONGO_URI = "mongodb://127.0.0.1:1/test_non_utilisee";
