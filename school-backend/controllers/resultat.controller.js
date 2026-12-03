const mongoose = require("mongoose");
const Classe = require("../models/Classe");
const Matiere = require("../models/Matiere");
const Resultat = require("../models/Resultat");
const Student = require("../models/Student");
const { canAccessStudent } = require("../utils/access");
const {
  calculateGeneralAverage,
  calculateSubjectAverage,
  isValidGrade,
} = require("../utils/results");

const sendError = (res, error, action) => {
  console.error(`Erreur ${action}:`, error.message);
  const status =
    error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500;
  const message =
    status === 409
      ? "Un résultat existe déjà pour cet élève et cette matière."
      : status === 400
        ? error.message
        : "Une erreur serveur est survenue.";

  return res.status(status).json({ success: false, message });
};

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.getStudentResults = async (req, res) => {
  try {
    const { studentId } = req.params;
    if (!validId(studentId)) {
      return res.status(400).json({ success: false, error: "ID élève invalide." });
    }

    const student = await Student.findById(studentId).select("nom prenom parent");
    if (!student) {
      return res.status(404).json({ success: false, error: "Élève non trouvé." });
    }
    if (!canAccessStudent(req.user, student)) {
      return res.status(403).json({ success: false, error: "Accès refusé." });
    }

    const results = await Resultat.find({ ideleve: studentId })
      .populate("idmatiere", "nom coefficient")
      .sort({ "idmatiere.nom": 1, _id: 1 });

    return res.status(200).json({
      success: true,
      data: {
        student: {
          _id: student._id,
          nom: student.nom,
          prenom: student.prenom,
        },
        results,
        moyenneGenerale: calculateGeneralAverage(results),
      },
      message: "Opération effectuée avec succès",
    });
  } catch (error) {
    return sendError(res, error, "récupération des résultats");
  }
};

exports.getClassResults = async (req, res) => {
  try {
    const { classId } = req.params;
    if (!validId(classId)) {
      return res.status(400).json({ success: false, message: "ID classe invalide." });
    }

    const classe = await Classe.findById(classId).select("nom");
    if (!classe) {
      return res.status(404).json({ success: false, message: "Classe non trouvée." });
    }

    const students = await Student.find({ classe: classId })
      .select("nom prenom")
      .sort({ nom: 1, prenom: 1 });
    const studentIds = students.map((student) => student._id);
    const results = await Resultat.find({ ideleve: { $in: studentIds } })
      .populate("ideleve", "nom prenom")
      .populate("idmatiere", "nom coefficient");

    const resultsByStudent = new Map(
      students.map((student) => [
        student._id.toString(),
        { student, results: [] },
      ])
    );

    for (const result of results) {
      const studentResults = resultsByStudent.get(result.ideleve._id.toString());
      if (studentResults) studentResults.results.push(result);
    }

    const studentsWithResults = Array.from(resultsByStudent.values()).map(
      ({ student, results: studentResults }) => ({
        student,
        results: studentResults,
        moyenneGenerale: calculateGeneralAverage(studentResults),
      })
    );

    return res.status(200).json({
      success: true,
      classe,
      students: studentsWithResults,
    });
  } catch (error) {
    return sendError(res, error, "récupération des résultats de la classe");
  }
};

exports.createResult = async (req, res) => {
  try {
    const { studentId, subjectId, note1, note2 } = req.body;
    if (!validId(studentId) || !validId(subjectId)) {
      return res.status(400).json({
        success: false,
        message: "Les identifiants de l'élève et de la matière sont requis.",
      });
    }
    if (!isValidGrade(note1) || !isValidGrade(note2)) {
      return res.status(400).json({
        success: false,
        message: "Les deux notes doivent être des nombres entre 0 et 20.",
      });
    }

    const [student, subject] = await Promise.all([
      Student.findById(studentId).select("classe"),
      Matiere.findById(subjectId).select("classes"),
    ]);
    if (!student) {
      return res.status(404).json({ success: false, message: "Élève non trouvé." });
    }
    if (!subject) {
      return res.status(404).json({ success: false, message: "Matière non trouvée." });
    }
    if (!subject.classes.some((classId) => classId.equals(student.classe))) {
      return res.status(400).json({
        success: false,
        message: "Cette matière n'est pas associée à la classe de l'élève.",
      });
    }

    const existingResult = await Resultat.exists({
      ideleve: studentId,
      idmatiere: subjectId,
    });
    if (existingResult) {
      return res.status(409).json({
        success: false,
        message: "Un résultat existe déjà pour cet élève et cette matière.",
      });
    }

    const result = await Resultat.create({
      ideleve: studentId,
      idmatiere: subjectId,
      note1,
      note2,
      moyenne: calculateSubjectAverage(note1, note2),
    });
    await result.populate("idmatiere", "nom coefficient");

    return res.status(201).json({ success: true, result });
  } catch (error) {
    return sendError(res, error, "création du résultat");
  }
};

exports.updateResult = async (req, res) => {
  try {
    const { id } = req.params;
    const { note1, note2 } = req.body;
    if (!validId(id)) {
      return res.status(400).json({ success: false, message: "ID résultat invalide." });
    }
    if (note1 === undefined && note2 === undefined) {
      return res.status(400).json({
        success: false,
        message: "Au moins une note doit être fournie.",
      });
    }
    if (
      (note1 !== undefined && !isValidGrade(note1)) ||
      (note2 !== undefined && !isValidGrade(note2))
    ) {
      return res.status(400).json({
        success: false,
        message: "Les notes doivent être des nombres entre 0 et 20.",
      });
    }

    const result = await Resultat.findById(id);
    if (!result) {
      return res.status(404).json({ success: false, message: "Résultat non trouvé." });
    }
    if (note1 !== undefined) result.note1 = note1;
    if (note2 !== undefined) result.note2 = note2;
    result.moyenne = calculateSubjectAverage(result.note1, result.note2);
    await result.save();
    await result.populate("idmatiere", "nom coefficient");

    return res.status(200).json({ success: true, result });
  } catch (error) {
    return sendError(res, error, "mise à jour du résultat");
  }
};

exports.deleteResult = async (req, res) => {
  try {
    const { id } = req.params;
    if (!validId(id)) {
      return res.status(400).json({ success: false, message: "ID résultat invalide." });
    }

    const result = await Resultat.findByIdAndDelete(id);
    if (!result) {
      return res.status(404).json({ success: false, message: "Résultat non trouvé." });
    }

    return res.status(200).json({ success: true, message: "Résultat supprimé." });
  } catch (error) {
    return sendError(res, error, "suppression du résultat");
  }
};
