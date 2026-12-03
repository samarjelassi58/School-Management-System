const mongoose = require("mongoose");
const Absence = require("../models/Absence");
const Matiere = require("../models/Matiere");
const Student = require("../models/Student");
const { canAccessStudent } = require("../utils/access");

exports.ajouterAbsence = async (req, res) => {
  try {
    const { idmatiere, ideleve, duree } = req.body;
    const duration = Number(duree);

    if (
      !mongoose.Types.ObjectId.isValid(idmatiere) ||
      !mongoose.Types.ObjectId.isValid(ideleve) ||
      !Number.isFinite(duration) ||
      duration <= 0
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Élève, matière ou durée invalide." });
    }

    const [student, subject] = await Promise.all([
      Student.findById(ideleve).select("classe"),
      Matiere.findById(idmatiere).select("classes"),
    ]);
    if (!student || !subject) {
      return res.status(404).json({
        success: false,
        message: !student ? "Élève non trouvé." : "Matière non trouvée.",
      });
    }
    if (!subject.classes.some((classId) => classId.equals(student.classe))) {
      return res.status(400).json({
        success: false,
        message: "Cette matière n'est pas associée à la classe de l'élève.",
      });
    }

    let absence = await Absence.findOne({ idmatiere, ideleve });

    if (absence) {
      absence.duree += duration;
      await absence.save();
    } else {
      absence = new Absence({ idmatiere, ideleve, duree: duration });
      await absence.save();
    }

    res.status(201).json({ success: true, absence });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de l'ajout de l'absence",
      error: error.message,
    });
  }
};

// ❌ Supprimer une matière et la retirer de toutes les classes
exports.supprimerAbsence = async (req, res) => {
  try {
    const { id } = req.params;
    const { duree } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "ID d'absence invalide." });
    }

    const absence = await Absence.findById(id);
    if (!absence) {
      return res
        .status(404)
        .json({ success: false, message: "Absence non trouvée" });
    }

    if (duree === undefined) {
      await Absence.findByIdAndDelete(id);
      return res
        .status(200)
        .json({ success: true, message: "Absence supprimée" });
    }

    const duration = Number(duree);
    if (!Number.isFinite(duration) || duration <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Durée à retirer invalide." });
    }
    if (duration >= absence.duree) {
      await Absence.findByIdAndDelete(id);
      return res
        .status(200)
        .json({ success: true, message: "Absence supprimée" });
    }

    absence.duree -= duration;
    await absence.save();

    res
      .status(200)
      .json({ success: true, message: "Durée retranchée", absence });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur de suppression",
      error: error.message,
    });
  }
};

exports.listerAbsences = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [absences, total] = await Promise.all([
      Absence.find()
        .skip(skip)
        .limit(limit)
        .populate("idmatiere", "nom")
        .populate("ideleve", "nom prenom"),
      Absence.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      absences,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur de récupération",
      error: error.message,
    });
  }
};
exports.getAbsencePourEleveEtMatiere = async (req, res) => {
  try {
    const { ideleve, idmatiere } = req.params;
    if (
      !mongoose.Types.ObjectId.isValid(ideleve) ||
      !mongoose.Types.ObjectId.isValid(idmatiere)
    ) {
      return res.status(400).json({
        success: false,
        message: "Identifiant élève ou matière invalide.",
      });
    }

    const absence = await Absence.findOne({ ideleve, idmatiere })
      .populate("idmatiere", "nom")
      .populate("ideleve", "parent");

    if (!absence) {
      return res.status(404).json({
        success: false,
        message: "Aucune absence trouvée pour cet élève et cette matière",
      });
    }

    if (!canAccessStudent(req.user, absence.ideleve)) {
      return res.status(403).json({
        success: false,
        message: "Accès refusé aux absences de cet élève.",
      });
    }

    if (!absence.idmatiere) {
      return res.status(500).json({
        success: false,
        message:
          "Référence de matière invalide ou non trouvée (population échouée).",
      });
    }

    res.status(200).json({
      success: true,
      absence: {
        matiereId: absence.idmatiere._id,
        nomMatiere: absence.idmatiere.nom,
        duree: absence.duree,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération",
      error: error.message,
    });
  }
};
