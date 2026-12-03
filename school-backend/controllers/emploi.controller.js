const mongoose = require("mongoose");
const Emploi = require("../models/Emploi");
const Classe = require("../models/Classe");
const multer = require("multer");
const fs = require("fs");
const crypto = require("crypto");
const path = require("path");

const uploadDirectory = process.env.UPLOADS_DIR || path.join(__dirname, "..", "uploads");
const extensionByMimeType = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDirectory,
  filename: (req, file, callback) => {
    const extension = extensionByMimeType[file.mimetype];
    callback(null, `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!extensionByMimeType[file.mimetype]) {
      const error = new Error("Seules les images JPEG, PNG et WEBP sont acceptées.");
      error.statusCode = 400;
      return callback(error);
    }
    callback(null, true);
  },
});

const removeUploadedFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
};

const removeStoredImage = async (image) => {
  if (!image) return;
  await removeUploadedFile(path.join(uploadDirectory, path.basename(image)));
};

exports.addEmploi = [
  upload.single("image"),
  async (req, res) => {
    const discardUpload = async () => {
      if (!req.file) return;
      try {
        await removeUploadedFile(req.file.path);
      } catch (error) {
        console.error("Erreur lors du nettoyage de l'image téléversée:", error.message);
      }
    };

    try {
      const { idClasse, date } = req.body;

      if (
        !mongoose.Types.ObjectId.isValid(idClasse) ||
        !date ||
        Number.isNaN(new Date(date).getTime()) ||
        !req.file
      ) {
        await discardUpload();
        return res.status(400).json({
          success: false,
          message: "Classe, date valide et image sont requis.",
        });
      }

      const classe = await Classe.findById(idClasse);
      if (!classe) {
        await discardUpload();
        return res.status(404).json({ message: "Classe non trouvée." });
      }

      if (classe.idEmploi || (await Emploi.exists({ idClasse }))) {
        await discardUpload();
        return res.status(409).json({
          message: "Cette classe possède déjà un emploi du temps.",
        });
      }

      const newEmploi = new Emploi({
        idClasse,
        image: `uploads/${req.file.filename}`,
        date: new Date(date),
      });

      const savedEmploi = await newEmploi.save();
      try {
        classe.idEmploi = savedEmploi.id;
        await classe.save();
      } catch (error) {
        await Emploi.findByIdAndDelete(savedEmploi._id);
        throw error;
      }

      return res.status(201).json({ success: true, emploi: savedEmploi });
    } catch (error) {
      await discardUpload();
      const status =
        error.code === 11000
          ? 409
          : error.name === "ValidationError"
            ? 400
            : 500;
      return res.status(status).json({
        success: false,
        message:
          status === 500
            ? "Erreur lors de l'ajout de l'emploi du temps."
            : error.message,
      });
    }
  },
];

exports.deleteEmploi = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID d'emploi invalide." });
    }

    const emploi = await Emploi.findById(id);
    if (!emploi) {
      return res.status(404).json({ message: "Emploi non trouvé." });
    }

    const classe = await Classe.findById(emploi.idClasse);
    await Emploi.findByIdAndDelete(id);
    if (classe && classe.idEmploi === emploi.id) {
      classe.idEmploi = null;
      await classe.save();
    }
    await removeStoredImage(emploi.image);

    res.status(200).json({ success: true, message: "Emploi supprimé." });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression de l'emploi.",
    });
  }
};

exports.getEmploiById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID d'emploi invalide." });
    }

    const emploi = await Emploi.findById(id);
    if (!emploi) {
      return res.status(404).json({ message: "Emploi du temps non trouvé." });
    }

    res.status(200).json(emploi);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors de la récupération de l'emploi du temps.", error: error.message });
  }
};

exports.getAllEmplois = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [emplois, total] = await Promise.all([
      Emploi.find().skip(skip).limit(limit).sort({ date: -1 }).populate("idClasse"),
      Emploi.countDocuments(),
    ]);

    res.status(200).json({
      emplois,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors de la récupération des emplois du temps.", error: error.message });
  }
};

exports.getEmploiByClasseId = async (req, res) => {
  try {
    const { classId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(classId)) {
      return res.status(400).json({ message: "ID de classe invalide." });
    }

    const emploi = await Emploi.findOne({ idClasse: classId }).populate(
      "idClasse"
    );

    if (!emploi) {
      return res
        .status(404)
        .json({ message: "Aucun emploi trouvé pour cette classe" });
    }

    res.status(200).json(emploi);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération de l'emploi",
      error: error.message,
    });
  }
};
