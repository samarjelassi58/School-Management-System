const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be configured before connecting to MongoDB.");
  }

  try {
    // Configuration des options MongoDB
    const options = {
      autoIndex: process.env.MONGO_AUTO_INDEX === "true",
      bufferCommands: process.env.MONGO_BUFFER_COMMANDS !== "false",
    };

    // Connexion à MongoDB avec gestion automatique
    await mongoose.connect(process.env.MONGO_URI, options);

    console.log("✅ MongoDB connecté avec succès");

    // Gestion automatique des erreurs de connexion
    mongoose.connection.on("error", (err) => {
      console.error("❌ Erreur de connexion MongoDB:", err.message);
    });

    // Gestion de la déconnexion
    mongoose.connection.on("disconnected", () => {
      console.log("⚠️  Déconnecté de MongoDB");
    });

  } catch (error) {
    console.error("❌ Échec de connexion à MongoDB:", error.message);
    throw error;
  }
};

module.exports = connectDB;
