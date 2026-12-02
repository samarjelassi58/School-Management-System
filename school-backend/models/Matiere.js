// models/Matiere.js
const mongoose = require("mongoose");

const Matiere = new mongoose.Schema({
  nom: { type: String, required: true, trim: true, minlength: 1 },
  coefficient: { type: Number, required: true, min: 0.01 },
  classes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Classe" }],
  chargeHoraire: { type: Number, min: 1, max: 1000 },
});

module.exports = mongoose.model("Matiere", Matiere);
