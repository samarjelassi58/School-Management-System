const mongoose = require("mongoose");
const Matiere = require("../models/Matiere");
const Classe = require("../models/Classe");
const Absence = require("../models/Absence");
const Resultat = require("../models/Resultat");

// ➕ Ajouter une matière et lier aux classes
exports.addMatiere = async (req, res) => {
  try {
    const { nom, coefficient, classes } = req.body;
    const coefficientValue = Number(coefficient);
    if (
      typeof nom !== "string" ||
      !nom.trim() ||
      !Number.isFinite(coefficientValue) ||
      coefficientValue <= 0 ||
      !Array.isArray(classes) ||
      classes.some((classId) => !mongoose.Types.ObjectId.isValid(classId))
    ) {
      return res.status(400).json({
        success: false,
        message: "Nom, coefficient positif et liste de classes valides requis.",
      });
    }

    const uniqueClasses = [...new Set(classes.map((classId) => classId.toString()))];
    const existingClasses = await Classe.find({
      _id: { $in: uniqueClasses },
    }).select("_id");
    if (existingClasses.length !== uniqueClasses.length) {
      return res.status(400).json({
        success: false,
        message: "Une ou plusieurs classes sont introuvables.",
      });
    }

    const existe = await Matiere.findOne({ nom: nom.trim() });
    if (existe) {
      return res.status(409).json({ message: "Cette matière existe déjà." });
    }

    const nouvelleMatiere = new Matiere({
      nom: nom.trim(),
      coefficient: coefficientValue,
      classes: uniqueClasses,
    });
    const matiere = await nouvelleMatiere.save();

    // Ajouter la matière dans le tableau `matieres` de chaque classe
    if (uniqueClasses.length > 0) {
      await Classe.updateMany(
        { _id: { $in: uniqueClasses } },
        { $addToSet: { matieres: matiere._id } }
      );
    }

    res.status(201).json(matiere);
  } catch (error) {
    console.error("Erreur ajout matière :", error);
    const status = error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      success: false,
      message: status === 500 ? "Erreur lors de l'ajout de la matière." : error.message,
    });
  }
};

// ❌ Supprimer une matière et la retirer de toutes les classes
exports.deleteMatiere = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "ID matière invalide." });
    }

    const matiere = await Matiere.findById(id);
    if (!matiere) {
      return res.status(404).json({ message: "Matière non trouvée" });
    }

    const [hasAbsences, hasResults] = await Promise.all([
      Absence.exists({ idmatiere: id }),
      Resultat.exists({ idmatiere: id }),
    ]);
    if (hasAbsences || hasResults) {
      return res.status(409).json({
        success: false,
        message:
          "La matière est utilisée par des absences ou des résultats et ne peut pas être supprimée.",
      });
    }

    await Matiere.findByIdAndDelete(id);
    // Supprimer la référence à la matière dans toutes les classes
    await Classe.updateMany({ matieres: id }, { $pull: { matieres: id } });

    res.status(200).json({ message: "Matière supprimée avec succès" });
  } catch (error) {
    console.error("Erreur suppression matière :", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression de la matière.",
    });
  }
};

// 📥 Récupérer toutes les matières avec les classes associées
exports.getMatiere = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [matieres, total] = await Promise.all([
      Matiere.find()
        .skip(skip)
        .limit(limit)
        .populate("classes", "nom")
        .sort({ nom: 1 }),
      Matiere.countDocuments(),
    ]);

    res.status(200).json({
      matieres,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération", error });
  }
};

// ✏️ Modifier une matière (nom, coefficient, chargeHoraire)
exports.updateMatiere = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, coefficient, chargeHoraire } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "ID matière invalide." });
    }

    const matiere = await Matiere.findById(id);
    if (!matiere) {
      return res.status(404).json({ success: false, message: "Matière non trouvée." });
    }

    // Au moins un champ doit être fourni
    if (!nom && coefficient === undefined && chargeHoraire === undefined) {
      return res.status(400).json({
        success: false,
        message: "Au moins un champ (nom, coefficient, chargeHoraire) est requis.",
      });
    }

    // Validation du nom
    if (nom !== undefined) {
      if (typeof nom !== "string" || !nom.trim()) {
        return res.status(400).json({ success: false, message: "Nom invalide." });
      }
      const nomTrimmed = nom.trim();
      const existingMatiere = await Matiere.findOne({ nom: nomTrimmed, _id: { $ne: id } });
      if (existingMatiere) {
        return res.status(409).json({ success: false, message: "Cette matière existe déjà." });
      }
      matiere.nom = nomTrimmed;
    }

    // Validation du coefficient
    if (coefficient !== undefined) {
      const coefficientValue = Number(coefficient);
      if (!Number.isFinite(coefficientValue) || coefficientValue <= 0) {
        return res.status(400).json({ success: false, message: "Coefficient invalide." });
      }
      matiere.coefficient = coefficientValue;
    }

    // Validation de chargeHoraire
    if (chargeHoraire !== undefined) {
      if (chargeHoraire === null) {
        matiere.chargeHoraire = undefined;
      } else {
        const chargeValue = Number(chargeHoraire);
        if (!Number.isFinite(chargeValue) || chargeValue < 1 || chargeValue > 1000) {
          return res.status(400).json({
            success: false,
            message: "Charge horaire doit être un nombre entre 1 et 1000.",
          });
        }
        matiere.chargeHoraire = chargeValue;
      }
    }

    await matiere.save();
    res.status(200).json({ success: true, data: matiere });
  } catch (error) {
    console.error("Erreur modification matière :", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la modification de la matière.",
    });
  }
};
