const mongoose = require("mongoose");

const AnnonceSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    contenu: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 2000,
    },
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    classe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Classe",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Annonce", AnnonceSchema);
