const z = require("zod");
const mongoose = require("mongoose");

const objectId = z.string().refine(
  (val) => mongoose.Types.ObjectId.isValid(val),
  { message: "Identifiant MongoDB invalide." }
);

const createRendezVousSchema = z.object({
  studentId: objectId,
  dateSouhaitee: z
    .string({ required_error: "La date souhaitée est requise." })
    .refine((val) => !isNaN(new Date(val).getTime()), {
      message: "La date souhaitée est invalide.",
    }),
  creneauSouhaite: z
    .string({ required_error: "Le créneau souhaité est requis." })
    .min(1, "Le créneau souhaité ne peut pas être vide."),
  motif: z
    .string({ required_error: "Le motif est requis." })
    .min(3, "Le motif doit contenir au moins 3 caractères.")
    .max(2000, "Le motif ne peut pas dépasser 2000 caractères."),
});

const updateRendezVousSchema = z.object({
  statut: z.enum(["confirme", "annule"]).optional(),
  creneauPropose: z.string().max(100, "Le créneau proposé ne peut pas dépasser 100 caractères.").optional(),
  reponseAdmin: z.string().max(2000, "La réponse admin ne peut pas dépasser 2000 caractères.").optional(),
});

module.exports = { createRendezVousSchema, updateRendezVousSchema };
