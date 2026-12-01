const User = require("../models/User"); // Assure-toi que c’est le bon modèle
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const authenticate = async (login, motDePasse) => {
  // This will find both Users and Students (since they're in the same collection)
  const user = await User.findOne({ login }).select("+motDePasse");

  if (!user) {
    const error = new Error("Identifiants invalides.");
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  const isMatch = await bcrypt.compare(motDePasse, user.motDePasse);
  if (!isMatch) {
    const error = new Error("Identifiants invalides.");
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  // Exclure le motDePasse via toJSON et JSON.parse/stringify pour garantir l'exclusion
  return { token, user: JSON.parse(JSON.stringify(user)) };
};

module.exports = { authenticate };
