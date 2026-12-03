const jwt = require("jsonwebtoken");

jest.mock("../../models/User", () => ({ findById: jest.fn() }));
jest.mock("../../utils/tokenManager", () => ({
  addToBlacklist: jest.fn(),
  isTokenBlacklisted: jest.fn(),
}));

const User = require("../../models/User");
const auth = require("../../middlewares/auth");
const checkRole = require("../../middlewares/role");
const { isTokenBlacklisted } = require("../../utils/tokenManager");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const sign = (payload = { id: "u1", role: "admin" }, options = { expiresIn: "1h" }) =>
  jwt.sign(payload, process.env.JWT_SECRET, options);

const run = async (authorization) => {
  const req = { headers: authorization ? { authorization } : {} };
  const res = mockRes();
  const next = jest.fn();
  await auth(req, res, next);
  return { req, res, next };
};

describe("middlewares/auth", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  test("401 sans en-tête Authorization", async () => {
    const { res, next } = await run();

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("401 si l'en-tête n'utilise pas le schéma Bearer", async () => {
    const { res, next } = await run(`Basic ${sign()}`);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("401 pour un jeton invalide", async () => {
    const { res, next } = await run("Bearer pas-un-jeton");

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ success: false, message: "Jeton invalide." });
    expect(next).not.toHaveBeenCalled();
  });

  test("401 pour un jeton expiré", async () => {
    const { res } = await run(`Bearer ${sign(undefined, { expiresIn: -10 })}`);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test("401 pour un jeton signé avec un autre secret", async () => {
    const token = jwt.sign({ id: "u1", role: "admin" }, "autre-secret", { expiresIn: "1h" });
    const { res, next } = await run(`Bearer ${token}`);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("401 pour un jeton révoqué", async () => {
    const token = sign();
    isTokenBlacklisted.mockResolvedValue(true);
    const { res, next } = await run(`Bearer ${token}`);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(User.findById).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  test("401 si le jeton ne contient pas id et rôle", async () => {
    const { res } = await run(`Bearer ${sign({ id: "u1" })}`);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test("401 si l'utilisateur n'existe plus", async () => {
    User.findById.mockResolvedValue(null);
    isTokenBlacklisted.mockResolvedValue(false);
    const { res, next } = await run(`Bearer ${sign()}`);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("500 si la base est indisponible", async () => {
    isTokenBlacklisted.mockResolvedValue(false);
    User.findById.mockRejectedValue(new Error("base indisponible"));
    const { res, next } = await run(`Bearer ${sign()}`);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(next).not.toHaveBeenCalled();
  });

  test("jeton valide : req.user est renseigné avec le rôle de la base et next() est appelé", async () => {
    User.findById.mockResolvedValue({ _id: "u1", role: "parent" });
    isTokenBlacklisted.mockResolvedValue(false);
    const { req, res, next } = await run(`Bearer ${sign({ id: "u1", role: "admin" })}`);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
    expect(req.user).toEqual({ id: "u1", role: "parent" });
  });
});

describe("middlewares/role", () => {
  const call = (user, roles) => {
    const req = { user };
    const res = mockRes();
    const next = jest.fn();
    checkRole(roles)(req, res, next);
    return { res, next };
  };

  test("401 si req.user est absent", () => {
    const { res, next } = call(undefined, ["admin"]);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("403 si le rôle n'est pas autorisé", () => {
    const { res, next } = call({ id: "u1", role: "eleve" }, ["admin"]);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test("next() est appelé si le rôle est autorisé", () => {
    const { res, next } = call({ id: "u1", role: "admin" }, ["admin", "parent"]);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("403 si la liste des rôles autorisés est vide", () => {
    const { res } = call({ id: "u1", role: "admin" }, []);

    expect(res.status).toHaveBeenCalledWith(403);
  });
});