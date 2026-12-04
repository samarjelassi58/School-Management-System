const mongoose = require("mongoose");
const { CreateRendezVous, GetRendezVous, GetRendezVousByParent, UpdateRendezVous } = require("../../controllers/rendezVous.controller");

const PARENT_ID = new mongoose.Types.ObjectId().toString();
const STUDENT_ID = new mongoose.Types.ObjectId().toString();
const RV_ID = new mongoose.Types.ObjectId().toString();

const mockRendezVousInstance = (overrides = {}) => ({
  _id: RV_ID,
  statut: "en_attente",
  save: jest.fn().mockResolvedValue(undefined),
  populate: jest.fn().mockReturnThis(),
  ...overrides,
});

jest.mock("../../models/RendezVous", () => {
  const Constructor = jest.fn().mockImplementation(() => mockRendezVousInstance());
  Constructor.find = jest.fn();
  Constructor.findById = jest.fn();
  Constructor.countDocuments = jest.fn();
  return Constructor;
});

jest.mock("../../models/Student", () => ({
  findById: jest.fn(),
}));

const RendezVous = require("../../models/RendezVous");
const Student = require("../../models/Student");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("controllers/rendezVous", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    RendezVous.mockImplementation(() => mockRendezVousInstance());
  });

  afterEach(() => jest.restoreAllMocks());

  describe("CreateRendezVous", () => {
    const call = (body, user = { id: PARENT_ID }) => {
      const req = { user, body, params: {} };
      const res = mockRes();
      return { req, res };
    };

    test("400 studentId invalide", async () => {
      const { req, res } = call({ studentId: "pas-un-id", dateSouhaitee: "2025-01-01", creneauSouhaite: "9h", motif: "test motif valide" });
      await CreateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });

    test("400 date invalide", async () => {
      const { req, res } = call({ studentId: STUDENT_ID, dateSouhaitee: "", creneauSouhaite: "9h", motif: "test motif valide" });
      await CreateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });

    test("400 créneau manquant", async () => {
      const { req, res } = call({ studentId: STUDENT_ID, dateSouhaitee: "2025-01-01", creneauSouhaite: "", motif: "test motif valide" });
      await CreateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });

    test("400 motif trop court", async () => {
      const { req, res } = call({ studentId: STUDENT_ID, dateSouhaitee: "2025-01-01", creneauSouhaite: "9h", motif: "ab" });
      await CreateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });

    test("404 élève introuvable", async () => {
      Student.findById.mockResolvedValue(null);
      const { req, res } = call({ studentId: STUDENT_ID, dateSouhaitee: "2025-01-01", creneauSouhaite: "9h", motif: "test motif valide" });
      await CreateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });

    test("403 élève non rattaché", async () => {
      Student.findById.mockResolvedValue({ parent: "autre-parent" });
      const { req, res } = call({ studentId: STUDENT_ID, dateSouhaitee: "2025-01-01", creneauSouhaite: "9h", motif: "test motif valide" });
      await CreateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });

    test("201 création réussie", async () => {
      Student.findById.mockResolvedValue({ parent: PARENT_ID });
      const { req, res } = call({ studentId: STUDENT_ID, dateSouhaitee: "2025-01-01", creneauSouhaite: "9h", motif: "test motif valide" });
      await CreateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ success: true, data: expect.anything() });
    });

    test("500 erreur base de données", async () => {
      Student.findById.mockRejectedValue(new Error("db down"));
      const { req, res } = call({ studentId: STUDENT_ID, dateSouhaitee: "2025-01-01", creneauSouhaite: "9h", motif: "test motif valide" });
      await CreateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });

    test("409 code 11000", async () => {
      Student.findById.mockResolvedValue({ parent: PARENT_ID });
      const err = new Error("dup"); err.code = 11000;
      Student.findById.mockRejectedValue(err);
      const { req, res } = call({ studentId: STUDENT_ID, dateSouhaitee: "2025-01-01", creneauSouhaite: "9h", motif: "test motif valide" });
      await CreateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(409);
    });
  });

  describe("GetRendezVous", () => {
    const call = (query = {}) => {
      const req = { user: { role: "admin", id: PARENT_ID }, query };
      const res = mockRes();
      return { req, res };
    };

    test("200 liste par défaut", async () => {
      const chain = { populate: jest.fn().mockReturnThis(), sort: jest.fn().mockReturnThis(), skip: jest.fn().mockReturnThis(), limit: jest.fn().mockResolvedValue([]) };
      RendezVous.find.mockReturnValue(chain);
      RendezVous.countDocuments.mockResolvedValue(0);
      const { req, res } = call({});
      await GetRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, data: [], pagination: expect.any(Object) }));
    });

    test("400 statut invalide", async () => {
      const { req, res } = call({ statut: "invalide" });
      await GetRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });

    test("200 avec statut valide", async () => {
      const chain = { populate: jest.fn().mockReturnThis(), sort: jest.fn().mockReturnThis(), skip: jest.fn().mockReturnThis(), limit: jest.fn().mockResolvedValue([]) };
      RendezVous.find.mockReturnValue(chain);
      RendezVous.countDocuments.mockResolvedValue(0);
      const { req, res } = call({ statut: "en_attente" });
      await GetRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(200);
    });

    test("500 erreur base", async () => {
      RendezVous.countDocuments.mockRejectedValue(new Error("db down"));
      const { req, res } = call({});
      await GetRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe("GetRendezVousByParent", () => {
    const OTHER_PARENT_ID = new mongoose.Types.ObjectId().toString();
    const call = (id, user = { role: "admin", id: PARENT_ID }) => {
      const req = { user, params: { id } };
      const res = mockRes();
      return { req, res };
    };

    test("400 ID parent invalide", async () => {
      const { req, res } = call("pas-un-id");
      await GetRendezVousByParent(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    test("403 parent accède à un autre parent", async () => {
      const { req, res } = call(OTHER_PARENT_ID, { role: "parent", id: PARENT_ID });
      await GetRendezVousByParent(req, res);
      expect(res.status).toHaveBeenCalledWith(403);
    });

    test("200 liste rendez-vous parent", async () => {
      const chain = { populate: jest.fn().mockReturnThis(), sort: jest.fn().mockResolvedValue([]) };
      RendezVous.find.mockReturnValue(chain);
      const { req, res } = call(PARENT_ID, { role: "parent", id: PARENT_ID });
      await GetRendezVousByParent(req, res);
      expect(res.status).toHaveBeenCalledWith(200);
    });

    test("200 admin liste rendez-vous parent", async () => {
      const chain = { populate: jest.fn().mockReturnThis(), sort: jest.fn().mockResolvedValue([]) };
      RendezVous.find.mockReturnValue(chain);
      const { req, res } = call(PARENT_ID, { role: "admin", id: PARENT_ID });
      await GetRendezVousByParent(req, res);
      expect(res.status).toHaveBeenCalledWith(200);
    });

    test("500 erreur base", async () => {
      const chain = { populate: jest.fn().mockReturnThis(), sort: jest.fn().mockRejectedValue(new Error("db down")) };
      RendezVous.find.mockReturnValue(chain);
      const { req, res } = call(PARENT_ID);
      await GetRendezVousByParent(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe("UpdateRendezVous", () => {
    const call = (id, body, user = { role: "admin" }) => {
      const req = { user, params: { id }, body };
      const res = mockRes();
      return { req, res };
    };

    test("400 ID invalide", async () => {
      const { req, res } = call("pas-un-id", {});
      await UpdateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    test("404 introuvable", async () => {
      RendezVous.findById.mockResolvedValue(null);
      const { req, res } = call(RV_ID, {});
      await UpdateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });

    test("400 statut invalide", async () => {
      const rv = makeRendezVous();
      RendezVous.findById.mockResolvedValue(rv);
      const { req, res } = call(RV_ID, { statut: "invalide" });
      await UpdateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    });

    test("409 déjà traité (confirme)", async () => {
      const rv = makeRendezVous({ statut: "confirme" });
      RendezVous.findById.mockResolvedValue(rv);
      const { req, res } = call(RV_ID, { statut: "annule" });
      await UpdateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(409);
    });

    test("409 déjà traité (annule)", async () => {
      const rv = makeRendezVous({ statut: "annule" });
      RendezVous.findById.mockResolvedValue(rv);
      const { req, res } = call(RV_ID, { statut: "confirme" });
      await UpdateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(409);
    });

    test("200 mise à jour annule", async () => {
      const rv = makeRendezVous({ statut: "en_attente" });
      RendezVous.findById.mockResolvedValue(rv);
      const { req, res } = call(RV_ID, { statut: "annule" });
      await UpdateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(200);
    });

    test("409 transition de statut interdite", async () => {
      const rv = makeRendezVous({ statut: "archivé" });
      RendezVous.findById.mockResolvedValue(rv);
      const { req, res } = call(RV_ID, { statut: "confirme" });
      await UpdateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(409);
    });

    test("400 créneau proposé trop long", async () => {
      const rv = makeRendezVous();
      RendezVous.findById.mockResolvedValue(rv);
      const { req, res } = call(RV_ID, { creneauPropose: "x".repeat(101) });
      await UpdateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    test("400 réponse admin trop longue", async () => {
      const rv = makeRendezVous();
      RendezVous.findById.mockResolvedValue(rv);
      const { req, res } = call(RV_ID, { reponseAdmin: "x".repeat(2001) });
      await UpdateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    test("500 erreur base", async () => {
      RendezVous.findById.mockRejectedValue(new Error("db down"));
      const { req, res } = call(RV_ID, {});
      await UpdateRendezVous(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});

function makeRendezVous(overrides = {}) {
  return {
    _id: RV_ID,
    statut: "en_attente",
    save: jest.fn().mockResolvedValue(undefined),
    populate: jest.fn().mockReturnThis(),
    ...overrides,
  };
}
