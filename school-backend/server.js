const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { app, allowedOrigins } = require("./app");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  return new Promise((resolve, reject) => {
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`🌍 Allowed origins: ${allowedOrigins.join(", ")}`);
      resolve(server);
    });
    server.once("error", reject);
  });
};

if (require.main === module) {
  let server;
  const shutdown = async (signal) => {
    console.log(`⏹  Arrêt du serveur (${signal})`);
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    await mongoose.connection.close();
  };

  process.once("SIGINT", () => {
    shutdown("SIGINT").catch((error) => {
      console.error("Erreur pendant l'arrêt:", error.message);
      process.exitCode = 1;
    });
  });
  process.once("SIGTERM", () => {
    shutdown("SIGTERM").catch((error) => {
      console.error("Erreur pendant l'arrêt:", error.message);
      process.exitCode = 1;
    });
  });

  startServer()
    .then((startedServer) => {
      server = startedServer;
    })
    .catch((error) => {
      console.error("Échec du démarrage du backend:", error.message);
      process.exitCode = 1;
    });
}

module.exports = { app, startServer };
