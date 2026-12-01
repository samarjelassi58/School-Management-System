const mongoose = require("mongoose");

const AbsenceSchema = new mongoose.Schema(
  {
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
    duree: {
      type: Number,
      required: true,
      min: 0.01,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Absence", AbsenceSchema);
