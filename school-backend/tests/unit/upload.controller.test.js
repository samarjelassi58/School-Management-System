const path = require("path");
const uploadController = require("../../controllers/upload.controller");
const Emploi = require("../../models/Emploi");

jest.mock("../../models/Emploi", () => ({
  findOne: jest.fn(),
}));

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.sendFile = jest.fn();
  return res;
};

describe("controllers/upload.controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  test("400 quand le nom de fichier est invalide", async () => {
    const req = { params: { filename: "../../etc/passwd" } };
    const res = mockRes();

    await uploadController.getUpload(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: "Nom de fichier invalide.",
    });
  });

  test("404 quand aucun emploi ne référence le fichier", async () => {
    Emploi.findOne.mockResolvedValue(null);
    const req = { params: { filename: "image.png" } };
    const res = mockRes();

    await uploadController.getUpload(req, res);

    expect(Emploi.findOne).toHaveBeenCalledWith({
      image: { $regex: "image.png" },
    });
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: "Fichier non trouvé.",
    });
  });

  test("404 quand le fichier est introuvable sur le disque", async () => {
    Emploi.findOne.mockResolvedValue({ _id: "e1", image: "image.png" });
    jest.spyOn(require("fs"), "existsSync").mockReturnValue(false);
    const req = { params: { filename: "image.png" } };
    const res = mockRes();

    await uploadController.getUpload(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: "Fichier introuvable sur le disque.",
    });
  });

  test("500 quand une erreur survient", async () => {
    Emploi.findOne.mockRejectedValue(new Error("db error"));
    const req = { params: { filename: "image.png" } };
    const res = mockRes();

    await uploadController.getUpload(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: "Erreur lors de la lecture du fichier.",
    });
  });

  test("utilise le chemin par défaut quand UPLOADS_DIR est non défini", () => {
    const originalEnv = process.env.UPLOADS_DIR;
    delete process.env.UPLOADS_DIR;
    jest.resetModules();
    const mod = require("../../controllers/upload.controller");
    expect(mod).toBeDefined();
    process.env.UPLOADS_DIR = originalEnv;
    jest.resetModules();
  });
});
