const Parent = require("../models/Parent");
const mongoose = require("mongoose");
const User = require("../models/User");
const Student = require("../models/Student"); // Chemin relatif du modèle Student
const { canAccessParent } = require("../utils/access");

exports.getParentWithChildren = async (req, res) => {
  try {
    const { id: parentId } = req.params;

    // Vérifier si l'ID est valide
    if (!mongoose.Types.ObjectId.isValid(parentId)) {
      return res.status(400).json({ message: "ID du parent invalide." });
    }

    if (!canAccessParent(req.user, parentId)) {
      return res.status(403).json({
        success: false,
        message: "Accès refusé aux informations de ce parent.",
      });
    }

    // Trouver le parent avec ses enfants
    const parent = await Parent.findById(parentId)
      .populate({
        path: "enfants",
        select: "nom prenom dateNaissance classe",
        populate: {
          path: "classe",
          select: "nom",
        },
      })

      .select("nom prenom enfants");

    if (!parent) {
      return res.status(404).json({ message: "Parent non trouvé." });
    }

    res.status(200).json({ success: true, data: JSON.parse(JSON.stringify(parent)) });
  } catch (error) {
    console.error("Erreur lors de la récupération du parent :", error.message);
    res
      .status(500)
      .json({ message: "Erreur serveur. Veuillez réessayer plus tard." });
  }
};

exports.supprimerParent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID du parent invalide." });
    }

    const parent = await Parent.findById(id);
    if (!parent) {
      return res.status(404).json({ message: "Parent non trouvé." });
    }

    await Student.updateMany(
      { parent: parent._id },
      { $unset: { parent: 1 } }
    );
    await Parent.findByIdAndDelete(parent._id);
    res
      .status(200)
      .json({ success: true, message: "Parent supprimé avec succès." });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erreur lors de la suppression du parent." });
  }
};

exports.ajouterParent = async (req, res) => {
  try {
    const { nom, prenom, login, motDePasse, studentIds } = req.body;

    // Vérification des champs requis
    if (
      typeof nom !== "string" ||
      !nom.trim() ||
      typeof prenom !== "string" ||
      !prenom.trim() ||
      typeof login !== "string" ||
      login.trim().length < 6 ||
      typeof motDePasse !== "string" ||
      motDePasse.length < 6 ||
      !Array.isArray(studentIds) ||
      studentIds.length === 0 ||
      studentIds.some((studentId) => !mongoose.Types.ObjectId.isValid(studentId))
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Tous les champs sont requis, et au moins un élève doit être sélectionné.",
      });
    }

    // Vérifier si le login est déjà utilisé
    const userExistant = await User.findOne({ login: login.trim() });
    if (userExistant) {
      return res.status(409).json({
        success: false,
        message: "Ce login est déjà utilisé.",
      });
    }

    // Vérifier si les élèves existent et s'ils n'ont pas déjà un parent
    const uniqueStudentIds = [
      ...new Set(studentIds.map((studentId) => studentId.toString())),
    ];
    const students = await Student.find({ _id: { $in: uniqueStudentIds } });

    if (students.length !== uniqueStudentIds.length) {
      return res.status(400).json({
        success: false,
        message: "Un ou plusieurs IDs d'élève sont invalides.",
      });
    }

    const studentsAvecParent = students.filter((s) => s.parent);
    if (studentsAvecParent.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Les élèves suivants ont déjà un parent : ${studentsAvecParent
          .map((s) => `${s.nom} ${s.prenom}`)
          .join(", ")}`,
      });
    }

    // Création du parent
    const nouveauParent = new Parent({
      nom: nom.trim(),
      prenom: prenom.trim(),
      login: login.trim(),
      motDePasse,
      role: "parent",
      enfants: uniqueStudentIds,
    });

    await nouveauParent.save();

    // Mise à jour des élèves
    await Student.updateMany(
      { _id: { $in: uniqueStudentIds } },
      { $set: { parent: nouveauParent._id } }
    );

    res.status(201).json({
      success: true,
      data: {
        id: nouveauParent._id,
        nom: nouveauParent.nom,
        prenom: nouveauParent.prenom,
        login: nouveauParent.login,
        role: nouveauParent.role,
        enfants: nouveauParent.enfants,
        dateCreation: nouveauParent.dateCreation,
      },
    });
  } catch (error) {
    const status =
      error.code === 11000
        ? 409
        : error.name === "ValidationError"
          ? 400
          : 500;
    res.status(status).json({
      success: false,
      message:
        status === 500
          ? "Erreur lors de la création du parent."
          : error.message,
    });
  }
};

exports.GetParents = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const query = search
      ? { nom: { $regex: search, $options: "i" } }
      : {};

    const [parents, total] = await Promise.all([
      Parent.find(query).skip(skip).limit(limitNum),
      Parent.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      parents,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des parents",
    });
  }
};

exports.updateParent = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nom,
      prenom,
      login,
      motDePasse,
      studentIds, // liste mise à jour des enfants
    } = req.body;

    // Vérification ID valide
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID du parent invalide." });
    }

    // Récupérer le parent existant
    const parent = await Parent.findById(id);
    if (!parent) {
      return res.status(404).json({ message: "Parent non trouvé." });
    }

    // Vérifier si le login est unique (si modifié)
    if (
      login !== undefined &&
      (typeof login !== "string" || login.trim().length < 6)
    ) {
      return res.status(400).json({
        success: false,
        message: "Le login doit contenir au moins 6 caractères.",
      });
    }
    if (login !== undefined && login.trim() !== parent.login) {
      const existingLogin = await User.findOne({
        login: login.trim(),
        _id: { $ne: parent._id },
      });
      if (existingLogin) {
        return res
          .status(409)
          .json({ message: "Ce login est déjà utilisé par un autre parent." });
      }
    }
    if (nom !== undefined && (typeof nom !== "string" || nom.trim().length < 2)) {
      return res.status(400).json({
        success: false,
        message: "Le nom doit contenir au moins 2 caractères.",
      });
    }
    if (prenom !== undefined && (typeof prenom !== "string" || !prenom.trim())) {
      return res.status(400).json({
        success: false,
        message: "Le prénom est invalide.",
      });
    }
    if (
      motDePasse !== undefined &&
      (typeof motDePasse !== "string" || motDePasse.length < 6)
    ) {
      return res.status(400).json({
        success: false,
        message: "Le mot de passe doit contenir au moins 6 caractères.",
      });
    }

    let updatedStudents;
    if (studentIds !== undefined) {
      if (
        !Array.isArray(studentIds) ||
        studentIds.some(
          (studentId) => !mongoose.Types.ObjectId.isValid(studentId)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "La liste des identifiants d'élèves est invalide.",
        });
      }

      const uniqueStudentIds = [
        ...new Set(studentIds.map((studentId) => studentId.toString())),
      ];
      updatedStudents = await Student.find({
        _id: { $in: uniqueStudentIds },
      });
      if (updatedStudents.length !== uniqueStudentIds.length) {
        return res.status(400).json({
          success: false,
          message: "Un ou plusieurs élèves sont introuvables.",
        });
      }
      if (
        updatedStudents.some(
          (student) =>
            student.parent && student.parent.toString() !== parent._id.toString()
        )
      ) {
        return res.status(409).json({
          success: false,
          message: "Un élève est déjà associé à un autre parent.",
        });
      }
      parent.enfants = uniqueStudentIds;
    }

    // Mise à jour des champs
    if (nom !== undefined) parent.nom = nom.trim();
    if (prenom !== undefined) parent.prenom = prenom.trim();
    if (login !== undefined) parent.login = login.trim();
    if (motDePasse !== undefined) {
      parent.motDePasse = motDePasse;
    }

    // Sauvegarde
    await parent.save();
    if (updatedStudents) {
      const updatedIds = updatedStudents.map((student) => student._id);
      await Promise.all([
        Student.updateMany(
          { parent: parent._id, _id: { $nin: updatedIds } },
          { $unset: { parent: 1 } }
        ),
        Student.updateMany(
          { _id: { $in: updatedIds } },
          { $set: { parent: parent._id } }
        ),
      ]);
    }

    res.status(200).json({
      success: true,
      message: "Parent mis à jour avec succès.",
      data: JSON.parse(JSON.stringify(parent)),
    });
  } catch (error) {
    console.error("Erreur mise à jour parent :", error.message);
    const status =
      error.code === 11000
        ? 409
        : error.name === "ValidationError"
          ? 400
          : 500;
    res.status(status).json({
      success: false,
      message:
        status === 500
          ? "Erreur lors de la mise à jour du parent."
          : error.message,
    });
  }
};
exports.deleteParentChildren = async (req, res) => {
  const { parentId, studentId } = req.params;

  try {
    if (
      !mongoose.Types.ObjectId.isValid(parentId) ||
      !mongoose.Types.ObjectId.isValid(studentId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Identifiant parent ou élève invalide.",
      });
    }

    const [parent, student] = await Promise.all([
      Parent.findById(parentId),
      Student.findById(studentId),
    ]);
    if (!parent || !student) {
      return res.status(404).json({
        success: false,
        message: "Parent ou élève introuvable.",
      });
    }
    if (
      !student.parent ||
      student.parent.toString() !== parent._id.toString()
    ) {
      return res.status(409).json({
        success: false,
        message: "Cet élève n'est pas associé à ce parent.",
      });
    }

    await Promise.all([
      Parent.findByIdAndUpdate(parentId, {
        $pull: { enfants: student._id },
      }),
      Student.findByIdAndUpdate(studentId, {
        $unset: { parent: 1 },
      }),
    ]);

    res.status(200).json({
      success: true,
      message: "Association parent-élève supprimée.",
    });
  } catch (error) {
    console.error("Erreur dans deleteParentChildren:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression de l'association.",
    });
  }
};

exports.addParentChildren = async (req, res) => {
  const { parentId } = req.params;
  const { studentIds } = req.body; // attend un tableau

  if (
    !mongoose.Types.ObjectId.isValid(parentId) ||
    !Array.isArray(studentIds) ||
    studentIds.length === 0 ||
    studentIds.some((studentId) => !mongoose.Types.ObjectId.isValid(studentId))
  ) {
    return res
      .status(400)
      .json({ message: "Identifiant parent ou liste d'élèves invalide." });
  }

  try {
    const parent = await Parent.findById(parentId);
    if (!parent) {
      return res.status(404).json({ message: "Parent non trouvé." });
    }

    const uniqueStudentIds = [
      ...new Set(studentIds.map((studentId) => studentId.toString())),
    ];
    const students = await Student.find({
      _id: { $in: uniqueStudentIds },
    });
    if (students.length !== uniqueStudentIds.length) {
      return res.status(400).json({
        message: "Un ou plusieurs élèves sont introuvables.",
      });
    }
    if (
      students.some(
        (student) =>
          student.parent && student.parent.toString() !== parent._id.toString()
      )
    ) {
      return res.status(409).json({
        message: "Un élève est déjà associé à un autre parent.",
      });
    }

    await Promise.all([
      Parent.findByIdAndUpdate(parentId, {
        $addToSet: { enfants: { $each: uniqueStudentIds } },
      }),
      Student.updateMany(
        { _id: { $in: uniqueStudentIds } },
        { $set: { parent: parent._id } }
      ),
    ]);

    res.status(200).json({
      success: true,
      message: "Association(s) parent-élève ajoutée(s).",
      ajoutés: students.length,
      élèves: students,
    });
  } catch (error) {
    console.error("Erreur lors de l'ajout des associations:", error);
    res.status(500).json({
      message: "Erreur lors de l'ajout des associations.",
      error: error.message || error,
    });
  }
};
