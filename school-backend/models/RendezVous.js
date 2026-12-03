const mongoose = require("mongoose");

const RendezVousSchema = new mongoose.Schema(
  {
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    dateSouhaitee: {
      type: Date,
      required: true,
    },
    creneauSouhaite: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    creneauPropose: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    motif: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 2000,
    },
    statut: {
      type: String,
      enum: ["en_attente", "confirme", "annule"],
      default: "en_attente",
    },
    reponseAdmin: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RendezVous", RendezVousSchema);
