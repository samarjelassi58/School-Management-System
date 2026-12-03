const mongoose = require("mongoose");
const RendezVous = require("../models/RendezVous");
const Student = require("../models/Student");

exports.CreateRendezVous = async (req, res) => {
  try {
    const parentId = req.user.id;

    const { studentId, dateSouhaitee, creneauSouhaite, motif } = req.body;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ success: false, message: "ID de l'élève invalide" });
    }

    const dateParsed = new Date(dateSouhaitee);
    if (!dateSouhaitee || isNaN(dateParsed.getTime())) {
      return res.status(400).json({ success: false, message: "La date souhaitée est invalide" });
    }

    if (typeof creneauSouhaite !== "string" || !creneauSouhaite.trim()) {
      return res.status(400).json({ success: false, message: "Le créneau souhaité est requis" });
    }

    if (typeof motif !== "string" || motif.trim().length < 3 || motif.trim().length > 2000) {
      return res.status(400).json({ success: false, message: "Le motif doit contenir entre 3 et 2000 caractères" });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: "Élève introuvable" });
    }

    if (!student.parent || student.parent.toString() !== String(parentId)) {
      return res.status(403).json({ success: false, message: "Cet élève n'est pas rattaché à votre compte" });
    }

    const rendezVous = new RendezVous({
      parentId,
      studentId,
      dateSouhaitee: dateParsed,
      creneauSouhaite: creneauSouhaite.trim(),
      motif: motif.trim(),
      statut: "en_attente",
    });

    await rendezVous.save();
    await rendezVous.populate("parentId", "nom prenom");
    await rendezVous.populate("studentId", "nom prenom");

    res.status(201).json({ success: true, data: rendezVous });
  } catch (error) {
    console.error("Erreur création rendez-vous :", error);
    const status = error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      success: false,
      message: status === 500 ? "Erreur lors de la création du rendez-vous" : error.message,
    });
  }
};

exports.GetRendezVous = async (req, res) => {
  try {
    const { statut } = req.query;

    let query = {};
    if (statut !== undefined) {
      if (!["en_attente", "confirme", "annule"].includes(statut)) {
        return res.status(400).json({ success: false, message: "Valeur de statut invalide" });
      }
      query.statut = statut;
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [rendezVous, total] = await Promise.all([
      RendezVous.find(query)
        .populate("parentId", "nom prenom")
        .populate("studentId", "nom prenom")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      RendezVous.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: rendezVous,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Erreur récupération rendez-vous :", error);
    res.status(500).json({ success: false, message: "Erreur lors de la récupération des rendez-vous" });
  }
};

exports.GetRendezVousByParent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "ID du parent invalide" });
    }

    if (req.user.role === "parent" && String(req.user.id) !== String(id)) {
      return res.status(403).json({ success: false, message: "Accès refusé aux rendez-vous de ce parent" });
    }

    const rendezVous = await RendezVous.find({ parentId: id })
      .populate("studentId", "nom prenom")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: rendezVous });
  } catch (error) {
    console.error("Erreur récupération rendez-vous parent :", error);
    res.status(500).json({ success: false, message: "Erreur lors de la récupération des rendez-vous" });
  }
};

exports.UpdateRendezVous = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "ID de rendez-vous invalide" });
    }

    const rendezVous = await RendezVous.findById(id);
    if (!rendezVous) {
      return res.status(404).json({ success: false, message: "Rendez-vous introuvable" });
    }

    const { statut, creneauPropose, reponseAdmin } = req.body;

    if (statut !== undefined) {
      if (!["confirme", "annule"].includes(statut)) {
        return res.status(400).json({ success: false, message: "Statut invalide (confirme ou annule attendu)" });
      }

      const current = rendezVous.statut;
      if (current === "confirme" || current === "annule") {
        return res.status(409).json({ success: false, message: "Ce rendez-vous a déjà été traité" });
      }
      if (current === "en_attente" && statut === "confirme") {
        // OK
      } else if (current === "en_attente" && statut === "annule") {
        // OK
      } else {
        return res.status(409).json({ success: false, message: "Transition de statut interdite" });
      }
    }

    if (creneauPropose !== undefined) {
      if (typeof creneauPropose !== "string" || creneauPropose.trim().length > 100) {
        return res.status(400).json({ success: false, message: "Le créneau proposé est invalide (max 100 caractères)" });
      }
    }

    if (reponseAdmin !== undefined) {
      if (typeof reponseAdmin !== "string" || reponseAdmin.trim().length > 2000) {
        return res.status(400).json({ success: false, message: "La réponse admin est invalide (max 2000 caractères)" });
      }
    }

    if (statut !== undefined) rendezVous.statut = statut;
    if (creneauPropose !== undefined) rendezVous.creneauPropose = creneauPropose ? creneauPropose.trim() : null;
    if (reponseAdmin !== undefined) rendezVous.reponseAdmin = reponseAdmin ? reponseAdmin.trim() : null;

    await rendezVous.save();
    await rendezVous.populate("parentId", "nom prenom");
    await rendezVous.populate("studentId", "nom prenom");

    res.status(200).json({ success: true, data: rendezVous });
  } catch (error) {
    console.error("Erreur mise à jour rendez-vous :", error);
    const status = error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      success: false,
      message: status === 500 ? "Erreur lors de la mise à jour du rendez-vous" : error.message,
    });
  }
};
