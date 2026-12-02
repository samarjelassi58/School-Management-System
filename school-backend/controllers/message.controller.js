const mongoose = require("mongoose");
const Message = require("../models/Message");
const User = require("../models/User");

exports.SendMessage = async (req, res) => {
  try {
    const { destinataireId, contenu } = req.body || {};

    if (typeof contenu !== "string" || !contenu.trim()) {
      return res.status(400).json({
        success: false,
        message: "Le contenu du message est requis.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(destinataireId)) {
      return res.status(400).json({
        success: false,
        message: "ID destinataire invalide.",
      });
    }

    if (String(req.user.id) === String(destinataireId)) {
      return res.status(400).json({
        success: false,
        message: "Vous ne pouvez pas envoyer un message à vous-même.",
      });
    }

    const destinataire = await User.findById(destinataireId);
    if (!destinataire) {
      return res.status(404).json({
        success: false,
        message: "Le destinataire n'existe pas.",
      });
    }

    const message = await Message.create({
      expéditeur: req.user.id,
      destinataire: destinataireId,
      contenu: contenu.trim(),
    });

    const populatedMessage = await message.populate([
      { path: "expéditeur", select: "login nom prenom" },
      { path: "destinataire", select: "login nom prenom" },
    ]);

    res.status(201).json({
      success: true,
      message: populatedMessage,
    });
  } catch (error) {
    console.error("Erreur lors de l'envoi du message:", error.message);
    res.status(500).json({
      success: false,
      message: "Une erreur serveur est survenue.",
    });
  }
};

exports.GetReceivedMessages = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));

    const messages = await Message.find({
      destinataire: req.user.id,
    })
      .populate("expéditeur", "login nom prenom")
      .populate("destinataire", "login nom prenom")
      .sort({ dateEnvoi: -1 })
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum);

    const total = await Message.countDocuments({
      destinataire: req.user.id,
    });

    res.status(200).json({
      success: true,
      messages,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des messages reçus:", error.message);
    res.status(500).json({
      success: false,
      message: "Une erreur serveur est survenue.",
    });
  }
};

exports.GetSentMessages = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));

    const messages = await Message.find({
      expéditeur: req.user.id,
    })
      .populate("expéditeur", "login nom prenom")
      .populate("destinataire", "login nom prenom")
      .sort({ dateEnvoi: -1 })
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum);

    const total = await Message.countDocuments({
      expéditeur: req.user.id,
    });

    res.status(200).json({
      success: true,
      messages,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des messages envoyés:", error.message);
    res.status(500).json({
      success: false,
      message: "Une erreur serveur est survenue.",
    });
  }
};

exports.GetConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "ID utilisateur invalide.",
      });
    }

    const otherUser = await User.findById(userId);
    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: "L'utilisateur n'existe pas.",
      });
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 50));

    const messages = await Message.find({
      $or: [
        { expéditeur: req.user.id, destinataire: userId },
        { expéditeur: userId, destinataire: req.user.id },
      ],
    })
      .populate("expéditeur", "login nom prenom")
      .populate("destinataire", "login nom prenom")
      .sort({ dateEnvoi: 1 })
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum);

    const total = await Message.countDocuments({
      $or: [
        { expéditeur: req.user.id, destinataire: userId },
        { expéditeur: userId, destinataire: req.user.id },
      ],
    });

    res.status(200).json({
      success: true,
      messages,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération de la conversation:", error.message);
    res.status(500).json({
      success: false,
      message: "Une erreur serveur est survenue.",
    });
  }
};

exports.MarkAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: "ID message invalide.",
      });
    }

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Le message n'existe pas.",
      });
    }

    if (String(message.destinataire) !== String(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Vous ne pouvez marquer que vos propres messages comme lus.",
      });
    }

    message.lu = true;
    await message.save();

    const updatedMessage = await message.populate([
      { path: "expéditeur", select: "login nom prenom" },
      { path: "destinataire", select: "login nom prenom" },
    ]);

    res.status(200).json({
      success: true,
      message: updatedMessage,
    });
  } catch (error) {
    console.error("Erreur lors du marquage du message comme lu:", error.message);
    res.status(500).json({
      success: false,
      message: "Une erreur serveur est survenue.",
    });
  }
};

exports.DeleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: "ID message invalide.",
      });
    }

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Le message n'existe pas.",
      });
    }

    if (
      String(message.expéditeur) !== String(req.user.id) &&
      String(message.destinataire) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "Vous ne pouvez supprimer que vos propres messages.",
      });
    }

    await Message.deleteOne({ _id: messageId });

    res.status(200).json({
      success: true,
      message: "Message supprimé avec succès.",
    });
  } catch (error) {
    console.error("Erreur lors de la suppression du message:", error.message);
    res.status(500).json({
      success: false,
      message: "Une erreur serveur est survenue.",
    });
  }
};
