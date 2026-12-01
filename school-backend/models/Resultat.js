const mongoose = require("mongoose");

const Resultat = new mongoose.Schema({
  idmatiere: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Matiere",
    required: true,
  },
  ideleve: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  note1: { type: Number, required: true, min: 0, max: 20 },
  note2: { type: Number, required: true, min: 0, max: 20 },
  moyenne: { type: Number, required: true, min: 0, max: 20 },
});

Resultat.index({ ideleve: 1, idmatiere: 1 }, { unique: true });

module.exports = mongoose.model("Resultat", Resultat);
