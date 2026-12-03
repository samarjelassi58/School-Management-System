const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { isTokenBlacklisted } = require("../utils/tokenManager");

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "En-tête d'autorisation manquant ou invalide",
      });
    }

    const token = authHeader.split(" ")[1];

    if (await isTokenBlacklisted(token)) {
      return res.status(401).json({
        success: false,
        message: "Session expirée. Veuillez vous reconnecter.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id || !decoded.role || !decoded.exp) {
      throw new jwt.JsonWebTokenError("Invalid token payload");
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Cet utilisateur n'existe plus." });
    }

    req.user = { id: user._id, role: user.role };
    next();
  } catch (err) {
    const isInvalidToken = [
      "TokenExpiredError",
      "JsonWebTokenError",
      "NotBeforeError",
    ].includes(err.name);
    if (!isInvalidToken) {
      console.error("Authentication middleware error:", err.message);
    }

    res.status(isInvalidToken ? 401 : 500).json({
      success: false,
      message: isInvalidToken
        ? err.name === "TokenExpiredError"
          ? "Session expirée."
          : "Jeton invalide."
        : "Le service d'authentification est indisponible.",
    });
  }
};
