const fs = require("fs");
const path = require("path");
const Emploi = require("../models/Emploi");

const uploadDirectory = process.env.UPLOADS_DIR || path.join(__dirname, "..", "uploads");

exports.getUpload = async (req, res) => {
  try {
    const { filename } = req.params;

    if (!filename || !/^[A-Za-z0-9_-]+\.(?:png|jpg|jpeg|webp)$/.test(filename)) {
      return res.status(400).json({
        success: false,
        error: "Nom de fichier invalide.",
      });
    }

    const filePath = path.join(uploadDirectory, filename);
    const emploi = await Emploi.findOne({ image: { $regex: filename } });

    if (!emploi) {
      return res.status(404).json({
        success: false,
        error: "Fichier non trouvé.",
      });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: "Fichier introuvable sur le disque.",
      });
    }

    res.sendFile(filePath);
  } catch (error) {
    console.error("Erreur lors de la lecture du fichier:", error.message);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la lecture du fichier.",
    });
  }
};