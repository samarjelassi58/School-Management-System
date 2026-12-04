const { z } = require("zod");
const { validate, validateParams } = require("../../middlewares/validate");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const validSchema = z.object({
  nom: z.string().min(1),
  age: z.number().positive(),
});

describe("middlewares/validate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("appelle next() quand le corps est valide", () => {
    const req = { body: { nom: "Alice", age: 30 } };
    const res = mockRes();
    const next = jest.fn();

    validate(validSchema)(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("retourne 400 avec erreurs Zod quand le corps est invalide", () => {
    const req = { body: { nom: "", age: -5 } };
    const res = mockRes();
    const next = jest.fn();

    validate(validSchema)(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: "Données de requête invalides",
        errors: expect.arrayContaining([
          expect.objectContaining({ champ: "nom" }),
          expect.objectContaining({ champ: "age" }),
        ]),
      })
    );
    expect(next).not.toHaveBeenCalled();
  });

  test("retourne 400 sans liste d'erreurs pour une erreur non-Zod", () => {
    const errorSchema = z.object({
      nom: z.string().refine(() => {
        throw new Error("erreur inattendue");
      }),
    });
    const req = { body: { nom: "Alice" } };
    const res = mockRes();
    const next = jest.fn();

    validate(errorSchema)(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Données de requête invalides",
    });
    expect(next).not.toHaveBeenCalled();
  });
});

describe("middlewares/validateParams", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("appelle next() quand les params sont valides", () => {
    const paramSchema = z.object({
      id: z.string().min(1),
    });
    const req = { params: { id: "abc123" } };
    const res = mockRes();
    const next = jest.fn();

    validateParams(paramSchema)(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("retourne 400 avec erreurs Zod quand les params sont invalides", () => {
    const paramSchema = z.object({
      id: z.string().uuid(),
    });
    const req = { params: { id: "pas-un-uuid" } };
    const res = mockRes();
    const next = jest.fn();

    validateParams(paramSchema)(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: "Paramètres de requête invalides",
        errors: expect.arrayContaining([
          expect.objectContaining({ champ: "id" }),
        ]),
      })
    );
    expect(next).not.toHaveBeenCalled();
  });

  test("retourne 400 sans liste d'erreurs pour une erreur non-Zod (validate)", () => {
    const errorSchema = z.object({
      nom: z.string().refine(() => {
        throw new Error("erreur inattendue");
      }),
    });
    const req = { body: { nom: "Alice" } };
    const res = mockRes();
    const next = jest.fn();

    validate(errorSchema)(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Données de requête invalides",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("retourne 400 sans liste d'erreurs pour une erreur non-Zod (validateParams)", () => {
    const paramSchema = z.object({
      id: z.string().refine(() => {
        throw new Error("erreur inattendue");
      }),
    });
    const req = { params: { id: "abc" } };
    const res = mockRes();
    const next = jest.fn();

    validateParams(paramSchema)(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Paramètres de requête invalides",
    });
    expect(next).not.toHaveBeenCalled();
  });
});
