const bcrypt = require("bcryptjs");
const User = require("../../models/User");
const { createAdmin, createParent, createStudent, DEFAULT_PASSWORD } = require("../factories");

describe("hachage des mots de passe", () => {
  test.each([
    ["Admin", createAdmin],
    ["Parent", createParent],
    ["Student", createStudent],
  ])("%s : le mot de passe est haché avant l'enregistrement", async (_nom, creer) => {
    const created = await creer();
    const stored = await User.findById(created._id).select("+motDePasse");

    expect(stored.motDePasse).not.toBe(DEFAULT_PASSWORD);
    expect(await bcrypt.compare(DEFAULT_PASSWORD, stored.motDePasse)).toBe(true);
  });

  test("un login déjà utilisé est refusé par l'index unique", async () => {
    const admin = await createAdmin();

    await expect(createAdmin({ login: admin.login })).rejects.toMatchObject({ code: 11000 });
  });
});
