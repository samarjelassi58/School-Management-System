const z = require("zod");
const mongoose = require("mongoose");

const objectId = z.string().refine(
  (val) => mongoose.Types.ObjectId.isValid(val),
  { message: "Identifiant MongoDB invalide." }
);

const ajouterAbsenceSchema = z.object({
  idmatiere: objectId,
  ideleve: objectId,
  duree: z
    .number({ required_error: "La durée est requise.", invalid_type_error: "La durée doit être un nombre." })
    .positive("La durée doit être supérieure à 0."),
});

module.exports = { ajouterAbsenceSchema };
