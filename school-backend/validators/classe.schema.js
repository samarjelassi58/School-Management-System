const z = require("zod");

const classeSchema = z.object({
  nom: z
    .string({ required_error: "Le nom de la classe est requis." })
    .min(1, "Le nom de la classe ne peut pas être vide.")
    .trim(),
});

module.exports = { classeSchema };
