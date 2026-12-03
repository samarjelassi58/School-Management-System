const z = require("zod");

const loginSchema = z.object({
  login: z.string({ required_error: "Le login est requis." }).min(1, "Le login ne peut pas être vide."),
  motDePasse: z.string({ required_error: "Le mot de passe est requis." }).min(1, "Le mot de passe ne peut pas être vide."),
});

module.exports = { loginSchema };
