require("dotenv").config();

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be configured before starting the backend.");
}

const express = require("express");
const connectDB = require("./config/db");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const parentRoutes = require("./routes/parent.routes");
const studentRoutes = require("./routes/student.routes");
const classeRoutes = require("./routes/classe.routes");
const emploiRoutes = require("./routes/emploi.routes");
const matiereRoutes = require("./routes/matiere.routes");
const absenceRoutes = require("./routes/absence.routes");
const resultatRoutes = require("./routes/resultat.routes");
const app = express();
const path = require("path");
const PORT = process.env.PORT || 5000;
const allowedOrigins = [
  "http://localhost:8081",
  "http://localhost:5173",
];

// Middleware
app.use(express.json({ limit: "1mb" }));
const cors = require("cors");

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or Postman)
      if (!origin) return callback(null, true);

      if (allowedOrigins.indexOf(origin) === -1) {
        const msg = `The CORS policy for this site does not allow access from ${origin}`;
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    credentials: true,
  })
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/parent", parentRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/classe", classeRoutes);
app.use("/api/emploi", emploiRoutes);
app.use("/api/matiere", matiereRoutes);
app.use("/api/absence", absenceRoutes);
app.use("/api/resultat", resultatRoutes);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Health check endpoint
app.get("/api/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "OK" : "DEGRADED",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const status =
    err.statusCode || (err.name === "MulterError" ? 400 : 500);
  if (status >= 500) console.error(err.stack);
  res.status(status).json({
    success: false,
    message:
      status >= 500 ? "Une erreur serveur est survenue." : err.message,
  });
});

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
