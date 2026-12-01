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

    res.status(201).json({ success: true, data: matiere });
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
    const matieres = await Matiere.find().populate("classes", "nom");
    res.status(200).json({ success: true, data: matieres, count: matieres.length });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération", error });
  }
};
