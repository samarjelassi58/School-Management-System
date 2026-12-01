const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

// Version figée pour des tests reproductibles (local et CI). Modifier ici pour la changer.
const MONGO_VERSION = "8.2.6";

let memoryServer;

// Chaque fichier de test démarre sa propre base en mémoire : exécution parallèle sans interférence.
async function connectTestDb() {
  memoryServer = await MongoMemoryServer.create({
    binary: { version: MONGO_VERSION },
    instance: { dbName: "school_test" },
  });
  const uri = memoryServer.getUri();
  if (!/127\.0\.0\.1|localhost/.test(uri)) {
    throw new Error("La base de test doit être locale et en mémoire.");
  }
  await mongoose.connect(uri, { autoIndex: true });
  // Garantit que les index uniques (login, résultat) existent avant les tests
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}

async function clearTestDb() {
  const { collections } = mongoose.connection;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({}))
  );
}

async function closeTestDb() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

module.exports = { connectTestDb, clearTestDb, closeTestDb };
