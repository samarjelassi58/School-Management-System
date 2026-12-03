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

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/parent", parentRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/classe", classeRoutes);
app.use("/api/emploi", emploiRoutes);
app.use("/api/matiere", matiereRoutes);
app.use("/api/absence", absenceRoutes);
app.use("/api/resultat", resultatRoutes);
app.use("/api/message", messageRoutes);
app.use("/api/annonce", annonceRoutes);
app.use("/api/rendezvous", rendezVousRoutes);

app.use("/uploads", express.static(process.env.UPLOADS_DIR || path.join(__dirname, "uploads")));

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
