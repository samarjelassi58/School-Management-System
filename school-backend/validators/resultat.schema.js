const z = require("zod");
const mongoose = require("mongoose");

const objectId = z.string().refine(
  (val) => mongoose.Types.ObjectId.isValid(val),
  { message: "Identifiant MongoDB invalide." }
);

const grade = z
  .number({ invalid_type_error: "La note doit être un nombre." })
  .min(0, "La note doit être comprise entre 0 et 20.")
  .max(20, "La note doit être comprise entre 0 et 20.");

const createResultatSchema = z.object({
  studentId: objectId,
  subjectId: objectId,
  note1: grade,
  note2: grade,
});

const updateResultatSchema = z.object({
  note1: grade.optional(),
  note2: grade.optional(),
}).refine(
  (data) => data.note1 !== undefined || data.note2 !== undefined,
  { message: "Au moins une note doit être fournie." }
);

module.exports = { createResultatSchema, updateResultatSchema };
