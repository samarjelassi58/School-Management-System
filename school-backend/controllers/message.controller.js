const mongoose = require("mongoose");
const User = require("../models/User");
const Message = require("../models/Message");

<<<<<<< HEAD
exports.CreateAdminMessage = async (req, res) => {
  try {
    const { parentId, objet, contenu } = req.body;
    const userId = req.user.id;

    if (!parentId || !mongoose.Types.ObjectId.isValid(parentId)) {
      return res.status(400).json({ success: false, message: "ID du parent invalide" });
    }

    if (!objet || objet.trim().length < 3 || objet.trim().length > 120) {
      return res.status(400).json({ success: false, message: "L'objet doit contenir entre 3 et 120 caractères" });
    }

    if (!contenu || contenu.trim().length < 1 || contenu.trim().length > 2000) {
      return res.status(400).json({ success: false, message: "Le contenu doit contenir entre 1 et 2000 caractères" });
    }

    const parentUser = await User.findById(parentId);
    if (!parentUser) return res.status(404).json({ success: false, message: "Parent introuvable" });

    if (parentUser.role !== "parent") {
      return res.status(400).json({ success: false, message: "L'utilisateur doit être un parent" });
    }

    const message = new Message({
      parent: parentId,
      objet: objet.trim(),
      echanges: [
        {
          auteur: userId,
          role: "admin",
          contenu: contenu.trim(),
        },
      ],
    });

    await message.save();
    await message.populate("parent", "nom prenom role");
    await message.populate("echanges.auteur", "nom prenom role");
    res.status(201).json({ success: true, message });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

=======
>>>>>>> origin/main
exports.CreateMessage = async (req, res) => {
  try {
    const { objet, contenu } = req.body;
    const userId = req.user.id;

    if (!objet || objet.trim().length < 3 || objet.trim().length > 120) {
      return res.status(400).json({ success: false, message: "L'objet doit contenir entre 3 et 120 caractères" });
    }

    if (!contenu || contenu.trim().length < 1 || contenu.trim().length > 2000) {
      return res.status(400).json({ success: false, message: "Le contenu doit contenir entre 1 et 2000 caractères" });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "Utilisateur introuvable" });

    if (user.role !== "parent") {
      return res.status(403).json({ success: false, message: "Seuls les parents peuvent créer un message" });
    }

    const message = new Message({
      parent: userId,
      objet: objet.trim(),
<<<<<<< HEAD
      echanges: [
        {
          auteur: userId,
          role: "parent",
          contenu: contenu.trim(),
        },
      ],
=======
      contenu: contenu.trim(),
>>>>>>> origin/main
    });

    await message.save();
    await message.populate("parent", "nom prenom role");
<<<<<<< HEAD
    await message.populate("echanges.auteur", "nom prenom role");
=======
>>>>>>> origin/main
    res.status(201).json({ success: true, message });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.ReplyMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { contenu } = req.body;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({ success: false, message: "ID de message invalide" });
    }

    if (!contenu || contenu.trim().length < 1 || contenu.trim().length > 2000) {
      return res.status(400).json({ success: false, message: "Le contenu doit contenir entre 1 et 2000 caractères" });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "Utilisateur introuvable" });

<<<<<<< HEAD
    const message = await Message.findById(messageId);
    if (!message) return res.status(404).json({ success: false, message: "Message introuvable" });

    let userRole = null;
    if (user.role === "admin") {
      userRole = "admin";
    } else if (user.role === "parent" && String(message.parent) === String(userId)) {
      userRole = "parent";
    } else {
      return res.status(403).json({ success: false, message: "Accès non autorisé" });
    }

    message.echanges.push({
      auteur: userId,
      role: userRole,
      contenu: contenu.trim(),
    });

    await message.save();
    await message.populate("parent", "nom prenom role");
    await message.populate("echanges.auteur", "nom prenom role");
=======
    if (user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Seuls les administrateurs peuvent répondre" });
    }

    const message = await Message.findById(messageId);
    if (!message) return res.status(404).json({ success: false, message: "Message introuvable" });

    if (message.auteur) {
      return res.status(400).json({ success: false, message: "Ce message a déjà reçu une réponse" });
    }

    message.auteur = userId;
    message.contenu = contenu.trim();
    await message.save();
    await message.populate("parent", "nom prenom role");
    await message.populate("auteur", "nom prenom role");
>>>>>>> origin/main

    res.status(200).json({ success: true, message });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.GetMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ success: false, message: "Utilisateur introuvable" });

    let query = {};
    if (user.role === "parent") {
      query = { parent: userId };
    } else if (user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Accès non autorisé" });
    }

    const messages = await Message.find(query)
      .populate("parent", "nom prenom role")
<<<<<<< HEAD
      .populate("echanges.auteur", "nom prenom role")
=======
      .populate("auteur", "nom prenom role")
>>>>>>> origin/main
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.MarkAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({ success: false, message: "ID de message invalide" });
    }

    const message = await Message.findById(messageId);
    if (!message) return res.status(404).json({ success: false, message: "Message introuvable" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "Utilisateur introuvable" });

    if (user.role === "parent") {
      if (String(message.parent) !== String(userId)) {
        return res.status(403).json({ success: false, message: "Accès non autorisé" });
      }
    } else if (user.role === "admin") {
      return res.status(403).json({ success: false, message: "Seuls les parents peuvent marquer comme lu" });
    } else {
      return res.status(403).json({ success: false, message: "Accès non autorisé" });
    }

    message.lu = true;
    await message.save();
    await message.populate("parent", "nom prenom role");
<<<<<<< HEAD
    await message.populate("echanges.auteur", "nom prenom role");
=======
    await message.populate("auteur", "nom prenom role");
>>>>>>> origin/main

    res.status(200).json({ success: true, message });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
