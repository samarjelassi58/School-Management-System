const mongoose = require("mongoose");
const Annonce = require("../models/Annonce");
const Classe = require("../models/Classe");
const User = require("../models/User");

exports.CreateAnnonce = async (req, res) => {
  try {
    const { titre, contenu, classe } = req.body;
    const userId = req.user.id;

    // Validation du titre
    if (!titre || titre.trim().length < 3 || titre.trim().length > 120) {
      return res.status(400).json({ success: false, message: "Le titre doit contenir entre 3 et 120 caractères" });
    }

    // Validation du contenu
    if (!contenu || contenu.trim().length < 1 || contenu.trim().length > 2000) {
      return res.status(400).json({ success: false, message: "Le contenu doit contenir entre 1 et 2000 caractères" });
    }

    // Validation de la classe si fournie
    if (classe) {
      if (!mongoose.Types.ObjectId.isValid(classe)) {
        return res.status(400).json({ success: false, message: "ID de classe invalide" });
      }

      const classeExiste = await Classe.findById(classe);
      if (!classeExiste) {
        return res.status(404).json({ success: false, message: "Classe introuvable" });
      }
    }

    const annonce = new Annonce({
      titre: titre.trim(),
      contenu: contenu.trim(),
      auteur: userId,
      classe: classe || null,
    });

    await annonce.save();
    await annonce.populate("auteur", "nom prenom role");
    if (annonce.classe) {
      await annonce.populate("classe", "nom");
    }

    res.status(201).json({ success: true, annonce });
  } catch (error) {
    console.error("Erreur création annonce :", error);
    res.status(500).json({ success: false, message: "Erreur lors de la création de l'annonce" });
  }
};

exports.GetAnnonces = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ success: false, message: "Utilisateur introuvable" });

    let query = {};

    if (user.role === "admin") {
      // Admin voit toutes les annonces
      query = {};
    } else if (user.role === "eleve") {
      // Élève voit les annonces générales (classe = null) et celles de sa classe
      const student = await User.findById(userId).populate("classe");
      const userClasse = student.classe?._id;

      query = {
        $or: [
          { classe: null },
          { classe: userClasse },
        ],
      };
    } else if (user.role === "parent") {
      // Parent voit les annonces générales et celles des classes de ses enfants
      const parentUser = await User.findById(userId).populate({
        path: "enfants",
        select: "classe",
        populate: { path: "classe", select: "_id" },
      });

      const classeIds = parentUser.enfants?.map((e) => e.classe?._id).filter(Boolean) || [];

      query = {
        $or: [
          { classe: null },
          { classe: { $in: classeIds } },
        ],
      };
    } else {
      return res.status(403).json({ success: false, message: "Accès non autorisé" });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [annonces, total] = await Promise.all([
      Annonce.find(query)
        .populate("auteur", "nom prenom role")
        .populate("classe", "nom")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Annonce.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      annonces,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Erreur récupération annonces :", error);
    res.status(500).json({ success: false, message: "Erreur lors de la récupération des annonces" });
  }
};

exports.DeleteAnnonce = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "ID d'annonce invalide" });
    }

    const annonce = await Annonce.findById(id);
    if (!annonce) {
      return res.status(404).json({ success: false, message: "Annonce introuvable" });
    }

    await Annonce.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: "Annonce supprimée avec succès" });
  } catch (error) {
    console.error("Erreur suppression annonce :", error);
    res.status(500).json({ success: false, message: "Erreur lors de la suppression de l'annonce" });
  }
};
