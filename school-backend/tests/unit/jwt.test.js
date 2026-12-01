const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

jest.mock("../../models/User", () => ({ findOne: jest.fn() }));
const User = require("../../models/User");
const { authenticate } = require("../../services/auth.service");

const userWithPassword = async (motDePasse) => ({
  _id: "507f1f77bcf86cd799439011",
  role: "admin",
  motDePasse: await bcrypt.hash(motDePasse, 4),
});

const mockUser = (user) =>
  User.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(user) });

describe("services/auth.service : jeton JWT", () => {
  test("crée un jeton signé avec le secret, l'id, le rôle et 1 jour de validité", async () => {
    mockUser(await userWithPassword("Secret123!"));

    const { token } = await authenticate("admin_login", "Secret123!");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    expect(decoded).toMatchObject({ id: "507f1f77bcf86cd799439011", role: "admin" });
    expect(decoded.exp - decoded.iat).toBe(24 * 60 * 60);
  });

  test("refuse un mot de passe incorrect avec le code INVALID_CREDENTIALS", async () => {
    mockUser(await userWithPassword("Secret123!"));

    await expect(authenticate("admin_login", "mauvais")).rejects.toMatchObject({
      code: "INVALID_CREDENTIALS",
    });
  });

  test("refuse un login inconnu avec le même message", async () => {
    mockUser(null);

    await expect(authenticate("inconnu", "x")).rejects.toMatchObject({
      code: "INVALID_CREDENTIALS",
      message: "Identifiants invalides.",
    });
  });

  test("échoue si JWT_SECRET n'est pas configuré", async () => {
    mockUser(await userWithPassword("Secret123!"));
    const secret = process.env.JWT_SECRET;
    delete process.env.JWT_SECRET;

    try {
      await expect(authenticate("admin_login", "Secret123!")).rejects.toThrow("JWT_SECRET");
    } finally {
      process.env.JWT_SECRET = secret;
    }
  });
});

describe("vérification d'un jeton JWT", () => {
  const payload = { id: "abc", role: "eleve" };

  test("un jeton expiré est refusé (TokenExpiredError)", () => {
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: -10 });

    expect(() => jwt.verify(token, process.env.JWT_SECRET)).toThrow(jwt.TokenExpiredError);
  });

  test("un jeton signé avec un autre secret est refusé", () => {
    const token = jwt.sign(payload, "un-autre-secret", { expiresIn: "1h" });

    expect(() => jwt.verify(token, process.env.JWT_SECRET)).toThrow("invalid signature");
  });

  test("un jeton modifié est refusé", () => {
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });
    const [header, , signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ ...payload, role: "admin" })).toString("base64url");

    expect(() => jwt.verify(`${header}.${forged}.${signature}`, process.env.JWT_SECRET)).toThrow(
      jwt.JsonWebTokenError
    );
  });
});
