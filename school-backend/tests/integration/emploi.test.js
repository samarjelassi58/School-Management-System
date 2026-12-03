const fs = require("node:fs");
const path = require("node:path");
const { call, newId, INVALID_ID } = require("../helpers/http");
const request = require("supertest");
const { app } = require("../../app");
const Classe = require("../../models/Classe");
const Emploi = require("../../models/Emploi");
const { createClasse, createUserWithToken } = require("../factories");

const uploadsDir = process.env.UPLOADS_DIR;
// PNG 1×1 valide
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);

const listUploads = () => new Set(fs.existsSync(uploadsDir) ? fs.readdirSync(uploadsDir) : []);
let avant;
let admin;

beforeEach(async () => {
  avant = listUploads();
  admin = await createUserWithToken("admin");
});

// Supprime tout fichier créé pendant le test
afterEach(() => {
  jest.restoreAllMocks();
  for (const fichier of listUploads()) {
    if (!avant.has(fichier)) fs.unlinkSync(path.join(uploadsDir, fichier));
  }
});

const upload = (token, { classeId, date = "2025-09-01", file = PNG, filename = "emploi.png", contentType = "image/png" }) => {
  const req = request(app).post("/api/emploi/addEmploi").set("Authorization", `Bearer ${token}`);
  if (classeId) req.field("idClasse", String(classeId));
  if (date) req.field("date", date);
  if (file) req.attach("image", file, { filename, contentType });
  return req;
};

describe("POST /api/emploi/addEmploi", () => {
  test("cas nominal : image valide, fichier créé et classe liée", async () => {
    const classe = await createClasse();

    const response = await upload(admin.token, { classeId: classe._id });

    expect(response.status).toBe(201);
    const { image, _id } = response.body.emploi;
    expect(image).toMatch(/^uploads\/.+\.png$/);
    expect(fs.existsSync(path.join(uploadsDir, path.basename(image)))).toBe(true);
    expect((await Classe.findById(classe._id)).idEmploi).toBe(_id);
  });

  test("400 : fichier non image, aucun fichier conservé", async () => {
    const classe = await createClasse();

    const response = await upload(admin.token, {
      classeId: classe._id,
      file: Buffer.from("pas une image"),
      filename: "script.txt",
      contentType: "text/plain",
    });

    expect(response.status).toBe(400);
    expect([...listUploads()].filter((f) => !avant.has(f))).toEqual([]);
    expect(await Emploi.countDocuments()).toBe(0);
  });

  test.each([
    ["image manquante", { file: null }],
    ["date invalide", { date: "pas-une-date" }],
    ["ObjectId de classe invalide", { classeId: INVALID_ID }],
  ])("400 : %s (aucun fichier conservé)", async (_nom, overrides) => {
    const classe = await createClasse();

    const response = await upload(admin.token, { classeId: classe._id, ...overrides });

    expect(response.status).toBe(400);
    expect([...listUploads()].filter((f) => !avant.has(f))).toEqual([]);
  });

  test("404 : classe inexistante", async () => {
    expect((await upload(admin.token, { classeId: newId() })).status).toBe(404);
  });

  test("409 : la classe a déjà un emploi du temps (le second fichier est supprimé)", async () => {
    const classe = await createClasse();
    await upload(admin.token, { classeId: classe._id });
    const apresPremier = listUploads();

    const response = await upload(admin.token, { classeId: classe._id });

    expect(response.status).toBe(409);
    expect(listUploads()).toEqual(apresPremier);
  });

  test("409 : un emploi existe même si la référence de classe est absente", async () => {
    const classe = await createClasse();
    await Emploi.create({ idClasse: classe._id, image: "uploads/existant.png", date: new Date() });

    const response = await upload(admin.token, { classeId: classe._id });

    expect(response.status).toBe(409);
    expect(await Emploi.countDocuments({ idClasse: classe._id })).toBe(1);
    expect(listUploads()).toEqual(avant);
  });

  test("500 : échec de mise à jour de la classe, emploi et fichier supprimés", async () => {
    const classe = await createClasse();
    jest.spyOn(Classe.prototype, "save").mockRejectedValueOnce(new Error("base indisponible"));

    const response = await upload(admin.token, { classeId: classe._id });

    expect(response.status).toBe(500);
    expect(response.body.message).toBe("Erreur lors de l'ajout de l'emploi du temps.");
    expect(await Emploi.countDocuments({ idClasse: classe._id })).toBe(0);
    expect((await Classe.findById(classe._id)).idEmploi).toBeUndefined();
    expect(listUploads()).toEqual(avant);
  });
});

describe("lecture des emplois du temps", () => {
  test("les trois routes GET renvoient l'emploi", async () => {
    const classe = await createClasse();
    const creation = await upload(admin.token, { classeId: classe._id });
    const { _id } = creation.body.emploi;

    const tous = await call("get", "/api/emploi/getEmplois", { token: admin.token });
    const parId = await call("get", `/api/emploi/getEmploi/${_id}`, { token: admin.token });
    const parClasse = await call("get", `/api/emploi/classe/${classe._id}`, { token: admin.token });

    expect(tous.body.emplois).toHaveLength(1);
    expect(parId.body._id).toBe(_id);
    expect(parClasse.body._id).toBe(_id);
  });

  test("400 et 404", async () => {
    expect((await call("get", `/api/emploi/getEmploi/${INVALID_ID}`, { token: admin.token })).status).toBe(400);
    expect((await call("get", `/api/emploi/getEmploi/${newId()}`, { token: admin.token })).status).toBe(404);
    expect((await call("get", `/api/emploi/classe/${INVALID_ID}`, { token: admin.token })).status).toBe(400);
    expect((await call("get", `/api/emploi/classe/${newId()}`, { token: admin.token })).status).toBe(404);
  });
});

describe("DELETE /api/emploi/deleteEmploi/:id", () => {
  test("cas nominal : supprime l'emploi, le fichier et la référence de la classe", async () => {
    const classe = await createClasse();
    const { emploi } = (await upload(admin.token, { classeId: classe._id })).body;

    const response = await call("delete", `/api/emploi/deleteEmploi/${emploi._id}`, { token: admin.token });

    expect(response.status).toBe(200);
    expect(fs.existsSync(path.join(uploadsDir, path.basename(emploi.image)))).toBe(false);
    expect((await Classe.findById(classe._id)).idEmploi).toBeNull();
  });

  test("400 et 404", async () => {
    expect((await call("delete", `/api/emploi/deleteEmploi/${INVALID_ID}`, { token: admin.token })).status).toBe(400);
    expect((await call("delete", `/api/emploi/deleteEmploi/${newId()}`, { token: admin.token })).status).toBe(404);
  });
});
