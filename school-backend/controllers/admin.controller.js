const mongoose = require("mongoose");
const Admin = require("../models/Admin");
const Parent = require("../models/Parent");
const Student = require("../models/Student");
const Classe = require("../models/Classe");
const Absence = require("../models/Absence");

exports.addStudentToParent = async (req, res) => {
  try {
    const { parentId, studentId } = req.body;
    if (
      !mongoose.Types.ObjectId.isValid(parentId) ||
      !mongoose.Types.ObjectId.isValid(studentId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Identifiant parent ou élève invalide.",
      });
    }

    // Trouver le parent
    const parent = await Parent.findById(parentId);
    if (!parent) {
      return res.status(404).json({
        success: false,
        message: "Parent non trouvé",
      });
    }

    // Trouver l'élève
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Élève non trouvé",
      });
    }
    if (student.parent && student.parent.toString() !== parent._id.toString()) {
      return res.status(409).json({
        success: false,
        message: "Cet élève est déjà associé à un autre parent.",
      });
    }

    await Promise.all([
      Parent.findByIdAndUpdate(parent._id, {
        $addToSet: { enfants: student._id },
      }),
      Student.findByIdAndUpdate(student._id, {
        $set: { parent: parent._id },
      }),
    ]);

    res.status(200).json({
      success: true,
      message: "Élève ajouté au parent avec succès",
    });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      success: false,
      message: status === 400 ? error.message : "Erreur lors de l'association de l'élève.",
    });
  }
};

exports.createAdmin = async (req, res) => {
  try {
    const { login, nom, prenom, motDePasse } = req.body;

    const newAdmin = new Admin({
      login,
      nom,
      prenom,
      motDePasse,
      role: "admin",
    });
    await newAdmin.save();

    res.status(201).json({
      success: true,
      admin: {
        id: newAdmin._id,
        login: newAdmin.login,
        nom: newAdmin.nom,
        prenom: newAdmin.prenom,
        role: newAdmin.role,
      },
    });
  } catch (error) {
    const status = error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      success: false,
      message: status === 500 ? "Erreur lors de la création de l'administrateur." : error.message,
    });
  }
};

exports.getStats = async (req, res) => {
  try {
    const [totalEleves, totalParents, totalClasses, totalAbsences] = await Promise.all([
      Student.countDocuments(),
      Parent.countDocuments(),
      Classe.countDocuments(),
      Absence.countDocuments(),
    ]);

    const tauxAbsence = totalEleves > 0 ? ((totalAbsences / (totalEleves * 10)) * 100).toFixed(1) : 0;

    res.status(200).json({
      success: true,
      data: {
        totalEleves,
        totalParents,
        totalClasses,
        tauxAbsence: `${tauxAbsence}%`,
      },
    });
  } catch (error) {
    console.error("Erreur récupération stats :", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des statistiques",
    });
  }
};
