// controllers/auth.controller.js
const { authenticate } = require("../services/auth.service"); // ou comme tu l’as structuré
const jwt = require("jsonwebtoken");
const { addToBlacklist } = require("../utils/tokenManager");

exports.login = async (req, res) => {
  const { login, motDePasse } = req.body || {};

  if (typeof login !== "string" || typeof motDePasse !== "string") {
    return res.status(400).json({
      success: false,
      message: "Login et mot de passe sont requis.",
    });
  }
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not configured");
    return res.status(500).json({
      success: false,
      message: "Le service d'authentification n'est pas configuré.",
    });
  }

  try {
    const { token, user } = await authenticate(login, motDePasse);

    res.status(200).json({
      success: true,
      token: `${token}`,
      user: JSON.parse(JSON.stringify(user)),
    });
  } catch (error) {
    const status = error.code === "INVALID_CREDENTIALS" ? 401 : 500;
    if (status === 500) console.error("Erreur de connexion:", error.message);
    res.status(status).json({
      success: false,
      message:
        status === 401
          ? error.message
          : "Une erreur serveur est survenue pendant la connexion.",
    });
  }
};

exports.logout = async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Aucun token fourni",
    });
  }

  const token = authHeader.split(" ")[1];
  const decoded = jwt.decode(token);

  if (!decoded || !Number.isInteger(decoded.exp)) {
    return res.status(401).json({
      success: false,
      message: "Token invalide",
    });
  }

  await addToBlacklist(token, decoded.exp * 1000);

  res.status(200).json({
    success: true,
    message: "Déconnexion réussie",
  });
};
