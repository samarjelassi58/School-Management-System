const mongoose = require("mongoose");
const User = require("../models/User");
const Student = require("../models/Student");
const Classe = require("../models/Classe");
const Parent = require("../models/Parent");
const Absence = require("../models/Absence");
const Resultat = require("../models/Resultat");
const { canAccessStudent } = require("../utils/access");

exports.GetInfo = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "ID élève invalide." });
    }
    const eleve = await Student.findById(req.params.id).populate("classe");
    if (!eleve) {
      return res.status(404).json({ message: "Élève non trouvé" });
    }

    if (!canAccessStudent(req.user, eleve)) {
      return res.status(403).json({
        success: false,
        message: "Accès refusé aux informations de cet élève.",
      });
    }

    res.json(JSON.parse(JSON.stringify(eleve)));
  } catch (error) {
    console.error("Erreur lors de la récupération de l'élève:", error.message);
    res.status(500).json({ message: "Erreur serveur." });
  }
};
exports.GetStudents = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const query = search
      ? { nom: { $regex: search, $options: "i" } }
      : {};

    const [students, total] = await Promise.all([
      Student.find(query).skip(skip).limit(limitNum).populate("classe"),
      Student.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      students,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des élèves",
    });
  }
};

exports.UpdateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { login, nom, prenom, motDePasse, dateNaissance, classe } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "ID élève invalide.",
      });
    }

    // Step 1: Find the student by ID
    const studentToUpdate = await Student.findById(id);

    if (!studentToUpdate) {
      return res.status(404).json({
        success: false,
        message: "Élève non trouvé", // "Student not found"
      });
    }

    if (login !== undefined) {
      if (typeof login !== "string" || login.trim().length < 6) {
        return res.status(400).json({
          success: false,
          message: "Le login doit contenir au moins 6 caractères.",
        });
      }
      const existingUser = await User.findOne({
        login: login.trim(),
        _id: { $ne: studentToUpdate._id },
      });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Ce login est déjà utilisé.",
        });
      }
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

    if (
      nom !== undefined &&
      (typeof nom !== "string" || nom.trim().length < 2)
    ) {
      return res.status(400).json({
        success: false,
        message: "Le nom doit contenir au moins 2 caractères.",
      });
    }
    if (
      prenom !== undefined &&
      (typeof prenom !== "string" || !prenom.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Le prénom est invalide.",
      });
    }

    if (
      dateNaissance !== undefined &&
      Number.isNaN(new Date(dateNaissance).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Date de naissance invalide.",
      });
    }

    // Step 2: Check if the class has changed
    const previousClasse = studentToUpdate.classe; // This is the old class of the student
    if (classe !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(classe)) {
        return res.status(400).json({
          success: false,
          message: "ID de classe invalide.",
        });
      }
      const newClass = await Classe.findById(classe);
      if (!newClass) {
        return res.status(404).json({
          success: false,
          message: "Classe non trouvée.",
        });
      }
    }

    if (classe && previousClasse.toString() !== classe) {
      const oldClasse = await Classe.findById(previousClasse).select("matieres");
      if (oldClasse && oldClasse.matieres && oldClasse.matieres.length > 0) {
        const hasResults = await Resultat.exists({
          ideleve: studentToUpdate._id,
          idmatiere: { $in: oldClasse.matieres },
        });
        if (hasResults) {
          return res.status(409).json({
            success: false,
            message:
              "Changement de classe refusé : l'élève possède des résultats liés aux matières de son ancienne classe. Veuillez d'abord gérer ces résultats.",
          });
        }
      }

      // If the class has changed, remove the student from the old class's "enfants" array
      await Classe.findByIdAndUpdate(previousClasse, {
        $pull: { enfants: studentToUpdate._id }, // Remove student ID from the previous class
      });

      // Add the student to the new class's "enfants" array
      await Classe.findByIdAndUpdate(classe, {
        $addToSet: { enfants: studentToUpdate._id }, // Add student ID to the new class
      });
    }

    if (motDePasse !== undefined) {
      studentToUpdate.motDePasse = motDePasse;
    }

    if (login !== undefined) studentToUpdate.login = login.trim();
    if (nom !== undefined) studentToUpdate.nom = nom.trim();
    if (prenom !== undefined) studentToUpdate.prenom = prenom.trim();
    if (dateNaissance !== undefined) {
      studentToUpdate.dateNaissance = new Date(dateNaissance);
    }
    if (classe !== undefined) studentToUpdate.classe = classe;

    // Step 4: Save the updated student
    const updatedStudent = await studentToUpdate.save();

    // Populate the "classe" field to return it in the response
    await updatedStudent.populate("classe");

    // Step 5: Return the updated student details
    res.status(200).json({
      success: true,
      data: updatedStudent,
      message: "Opération effectuée avec succès",
    });
  } catch (error) {
    const status =
      error.code === 11000
        ? 409
        : error.name === "ValidationError" || error.name === "CastError"
          ? 400
          : 500;
    res.status(status).json({
      success: false,
      error: status === 500 ? "Erreur lors de la mise à jour de l'élève." : error.message,
    });
  }
};

exports.DeleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "ID élève invalide.",
      });
    }

    const deletedStudent = await Student.findById(id);

    if (!deletedStudent) {
      return res.status(404).json({
        success: false,
        message: "Élève non trouvé",
      });
    }

    const [hasAbsences, hasResults] = await Promise.all([
      Absence.exists({ ideleve: id }),
      Resultat.exists({ ideleve: id }),
    ]);
    if (hasAbsences || hasResults) {
      return res.status(409).json({
        success: false,
        message:
          "L'élève possède des absences ou des résultats. Supprimez ces données avant de supprimer l'élève.",
      });
    }

    const updates = [];
    if (deletedStudent.parent) {
      updates.push(
        Parent.findByIdAndUpdate(deletedStudent.parent, {
          $pull: { enfants: deletedStudent._id },
        })
      );
    }
    if (deletedStudent.classe) {
      updates.push(
        Classe.findByIdAndUpdate(deletedStudent.classe, {
          $pull: { enfants: deletedStudent._id },
        })
      );
    }
    await Promise.all(updates);
    await Student.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Élève supprimé avec succès",
    });
  } catch (error) {
    console.error("Erreur lors de la suppression de l'élève:", error.message);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression de l'élève",
    });
  }
};

exports.createStudent = async (req, res) => {
  try {
    const { login, nom, prenom, motDePasse, dateNaissance, classe } = req.body;

    if (
      typeof login !== "string" ||
      login.trim().length < 6 ||
      typeof nom !== "string" ||
      !nom.trim() ||
      typeof prenom !== "string" ||
      !prenom.trim() ||
      typeof motDePasse !== "string" ||
      motDePasse.length < 6 ||
      !mongoose.Types.ObjectId.isValid(classe) ||
      Number.isNaN(new Date(dateNaissance).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Les informations de l'élève sont invalides ou incomplètes.",
      });
    }

    const [existingUser, existingClass] = await Promise.all([
      User.findOne({ login: login.trim() }),
      Classe.findById(classe),
    ]);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Ce login est déjà utilisé.",
      });
    }
    if (!existingClass) {
      return res.status(404).json({
        success: false,
        message: "Classe non trouvée.",
      });
    }

    const newStudent = new Student({
      login: login.trim(),
      nom: nom.trim(),
      prenom: prenom.trim(),
      motDePasse,
      dateNaissance: new Date(dateNaissance),
      classe,
      role: "eleve",
    });
    await newStudent.save();

    // 🔄 Mettre à jour la classe concernée
    await Classe.findByIdAndUpdate(
      classe,
      { $addToSet: { enfants: newStudent._id } },
      { new: true }
    );

    res.status(201).json({
      success: true,
      student: {
        id: newStudent._id,
        nom: newStudent.nom,
        prenom: newStudent.prenom,
        classe: newStudent.classe,
        role: newStudent.role,
      },
    });
  } catch (error) {
    const status = error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      success: false,
      message: status === 500 ? "Erreur lors de la création de l'élève." : error.message,
    });
  }
};
