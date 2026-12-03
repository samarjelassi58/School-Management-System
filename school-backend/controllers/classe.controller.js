const mongoose = require("mongoose");
const Classe = require("../models/Classe");
const Emploi = require("../models/Emploi");
const Matiere = require("../models/Matiere");
const Student = require("../models/Student");

exports.createClasse = async (req, res) => {
  try {
    const { nom } = req.body;
    if (typeof nom !== "string" || !nom.trim()) {
      return res.status(400).json({
        success: false,
        message: "Le nom de la classe est requis.",
      });
    }

    const classeExistante = await Classe.findOne({ nom: nom.trim() });
    if (classeExistante) {
      return res.status(409).json({
        success: false,
        message: "Une classe avec ce nom existe déjà.",
      });
    }

    const nouvelleClasse = new Classe({ nom: nom.trim() });
    await nouvelleClasse.save();

    res.status(201).json({
      success: true,
      message: "Classe créée avec succès",
      classe: nouvelleClasse,
    });
  } catch (error) {
    const status = error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      success: false,
      message: status === 500 ? "Erreur lors de la création de la classe." : error.message,
    });
  }
};

exports.listClasses = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [classes, total] = await Promise.all([
      Classe.find()
        .skip(skip)
        .limit(limit)
        .populate({
          path: "enfants",
          select: "nom prenom dateNaissance",
          options: { sort: { nom: 1 } },
        })
        .sort({ nom: 1 }),
      Classe.countDocuments(),
    ]);

    const formattedClasses = classes.map((classe) => ({
      _id: classe._id,
      nom: classe.nom,
      dateCreation: classe.dateCreation,
      nombreEleves: classe.enfants.length,
      enfants: classe.enfants.map((eleve) => ({
        _id: eleve._id,
        nomComplet: `${eleve.prenom} ${eleve.nom}`,
        dateNaissance: eleve.dateNaissance,
      })),
    }));

    res.status(200).json({
      success: true,
      classes: formattedClasses,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des classes",
      error: error.message,
    });
  }
};

exports.updateClasse = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "ID de classe invalide.",
      });
    }
    if (typeof nom !== "string" || !nom.trim()) {
      return res.status(400).json({
        success: false,
        message: "Le nom de la classe est requis.",
      });
    }

    // Vérifie si une autre classe porte déjà ce nom (différent de celle qu'on met à jour)
    const classeExistante = await Classe.findOne({
      nom: nom.trim(),
      _id: { $ne: id },
    });
    if (classeExistante) {
      return res.status(409).json({
        success: false,
        message: "Une autre classe avec ce nom existe déjà.",
      });
    }

    const classeUpdated = await Classe.findByIdAndUpdate(
      id,
      { nom: nom.trim() },
      { new: true, runValidators: true }
    );

    if (!classeUpdated) {
      return res.status(404).json({
        success: false,
        message: "Classe non trouvée.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Classe mise à jour avec succès",
      classe: classeUpdated,
    });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      success: false,
      message: status === 500 ? "Erreur lors de la mise à jour de la classe." : error.message,
    });
  }
};

exports.deleteClasse = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "ID de classe invalide.",
      });
    }

    const [hasStudents, hasSchedule, hasSubjects] = await Promise.all([
      Student.exists({ classe: id }),
      Emploi.exists({ idClasse: id }),
      Matiere.exists({ classes: id }),
    ]);
    if (hasStudents || hasSchedule || hasSubjects) {
      return res.status(409).json({
        success: false,
        message:
          "La classe est encore utilisée. Réaffectez les élèves et retirez ses matières et son emploi du temps avant de la supprimer.",
      });
    }

    const classeDeleted = await Classe.findByIdAndDelete(id);

    if (!classeDeleted) {
      return res.status(404).json({
        success: false,
        message: "Classe non trouvée.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Classe supprimée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression de la classe",
    });
  }
};

exports.getMatieresParClasse = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: "ID de classe invalide.",
      });
    }

    const classe = await Classe.findById(id);
    if (!classe) {
      return res.status(404).json({
        success: false,
        error: "Classe non trouvée.",
      });
    }

    const matieres = await Matiere.find({ classes: id }).select(
      "nom coefficient"
    );

    res.status(200).json({
      success: true,
      data: matieres,
      message: "Opération effectuée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Erreur de récupération",
    });
  }
};
