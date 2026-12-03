const { call } = require("../helpers/http");
const User = require("../../models/User");
const RevokedToken = require("../../models/RevokedToken");
const { DEFAULT_PASSWORD, createAdmin, createUserWithToken } = require("../factories");

afterEach(() => jest.restoreAllMocks());

describe("POST /api/auth/login", () => {
  test("cas nominal : renvoie un jeton et l'utilisateur", async () => {
    const admin = await createAdmin();

    const response = await call("post", "/api/auth/login", {
      body: { login: admin.login, motDePasse: DEFAULT_PASSWORD },
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(typeof response.body.token).toBe("string");
    expect(response.body.user.role).toBe("admin");
  });

  test.each([
    ["corps vide", {}],
    ["mot de passe manquant", { login: "quelquun" }],
    ["login manquant", { motDePasse: "x" }],
    ["login non textuel (injection NoSQL)", { login: { $gt: "" }, motDePasse: "x" }],
    ["mot de passe non textuel", { login: "quelquun", motDePasse: { $gt: "" } }],
  ])("400 : %s", async (_nom, body) => {
    const response = await call("post", "/api/auth/login", { body });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("401 : mot de passe incorrect", async () => {
    const admin = await createAdmin();

    const response = await call("post", "/api/auth/login", {
      body: { login: admin.login, motDePasse: "mauvais" },
    });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Identifiants invalides.");
  });

  test("401 : login inconnu, même message que pour un mot de passe incorrect", async () => {
    const response = await call("post", "/api/auth/login", {
      body: { login: "inconnu_123", motDePasse: "x" },
    });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Identifiants invalides.");
  });

  test("500 : secret absent, sans tenter l'authentification", async () => {
    const secret = process.env.JWT_SECRET;
    const findOne = jest.spyOn(User, "findOne");
    jest.spyOn(console, "error").mockImplementation(() => {});
    delete process.env.JWT_SECRET;
    try {
      const response = await call("post", "/api/auth/login", {
        body: { login: "admin.test", motDePasse: "Secret123!" },
      });

      expect(response.status).toBe(500);
      expect(response.body.message).toBe("Le service d'authentification n'est pas configuré.");
      expect(findOne).not.toHaveBeenCalled();
    } finally {
      process.env.JWT_SECRET = secret;
    }
  });

  test("500 : erreur de base masquée au client", async () => {
    jest.spyOn(User, "findOne").mockImplementationOnce(() => {
      throw new Error("base indisponible");
    });
    const log = jest.spyOn(console, "error").mockImplementation(() => {});

    const response = await call("post", "/api/auth/login", {
      body: { login: "admin.test", motDePasse: "Secret123!" },
    });

    expect(response.status).toBe(500);
    expect(response.body.message).toBe("Une erreur serveur est survenue pendant la connexion.");
    expect(log).toHaveBeenCalledWith("Erreur de connexion:", "base indisponible");
  });
});

describe("GET /api/auth/verify", () => {
  test("cas nominal", async () => {
    const { token } = await createUserWithToken("parent");

    const response = await call("get", "/api/auth/verify", { token });

    expect(response.status).toBe(200);
  });

  test("401 sans jeton", async () => {
    expect((await call("get", "/api/auth/verify")).status).toBe(401);
  });
});

describe("POST /api/auth/logout", () => {
  test("cas nominal : le jeton est ensuite refusé", async () => {
    const { token } = await createUserWithToken("eleve");

    expect((await call("post", "/api/auth/logout", { token })).status).toBe(200);
    expect((await call("get", "/api/auth/verify", { token })).status).toBe(401);
  });

  test("le jeton révoqué est stocké en base (persistant après redémarrage)", async () => {
    const { token } = await createUserWithToken("eleve");

    expect((await call("post", "/api/auth/logout", { token })).status).toBe(200);

    const tokenHash = RevokedToken.hashToken(token);
    const revoked = await RevokedToken.findOne({ tokenHash });
    expect(revoked).toBeTruthy();
    expect(revoked.expiresAt).toBeInstanceOf(Date);
  });

  test("401 sans jeton", async () => {
    expect((await call("post", "/api/auth/logout")).status).toBe(401);
  });

  test("401 avec un jeton illisible", async () => {
    expect((await call("post", "/api/auth/logout", { token: "illisible" })).status).toBe(401);
  });
});
