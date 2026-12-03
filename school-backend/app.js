require("dotenv").config();

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET doit être configuré avant de démarrer le backend.");
}

const express = require("express");
const cors = require("cors");
const path = require("path");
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
const messageRoutes = require("./routes/message.routes");
const annonceRoutes = require("./routes/annonce.routes");
const rendezVousRoutes = require("./routes/rendezVous.routes");
const uploadRoutes = require("./routes/upload.routes");
const { authLimiter, apiLimiter } = require("./middlewares/rateLimit");

const allowedOrigins = [
  "http://localhost:8081",
  "http://localhost:5173",
];

const app = express();

app.use(express.json({ limit: "1mb" }));

app.use(
  cors({
    origin: function (origin, callback) {
      // Autorise les requêtes sans origine (applications mobiles, Postman)
      if (!origin) return callback(null, true);

      if (allowedOrigins.indexOf(origin) === -1) {
const msg = `La politique CORS du site n'autorise pas l'accès à partir de ${origin}`;
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    credentials: true,
  })
);

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/admin", apiLimiter, adminRoutes);
app.use("/api/parent", apiLimiter, parentRoutes);
app.use("/api/student", apiLimiter, studentRoutes);
app.use("/api/classe", apiLimiter, classeRoutes);
app.use("/api/emploi", apiLimiter, emploiRoutes);
app.use("/api/matiere", apiLimiter, matiereRoutes);
app.use("/api/absence", apiLimiter, absenceRoutes);
app.use("/api/resultat", apiLimiter, resultatRoutes);
app.use("/api/message", apiLimiter, messageRoutes);
app.use("/api/annonce", apiLimiter, annonceRoutes);
app.use("/api/upload", apiLimiter, uploadRoutes);
app.use("/api/rendezvous", apiLimiter, rendezVousRoutes);

app.get("/api/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "OK" : "DEGRADED",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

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

module.exports = { app, allowedOrigins };
