const { call, newId, INVALID_ID } = require("../helpers/http");
const Classe = require("../../models/Classe");
const Matiere = require("../../models/Matiere");
const { createAbsence, createClasse, createMatiere, createResultat, createUserWithToken } = require("../factories");

let token;
beforeEach(async () => {
  ({ token } = await createUserWithToken("admin"));
});

describe("POST /api/matiere/addmatiere", () => {
  test("cas nominal : ajoute la matière aux classes", async () => {
    const classe = await createClasse();

    const response = await call("post", "/api/matiere/addmatiere", {
      token,
      body: { nom: "Maths", coefficient: 3, classes: [String(classe._id)] },
    });

    expect(response.status).toBe(201);
    expect((await Classe.findById(classe._id)).matieres.map(String)).toEqual([response.body.data._id]);
  });

  test.each([
    ["nom manquant", { coefficient: 2, classes: [] }],
    ["coefficient nul", { nom: "X", coefficient: 0, classes: [] }],
    ["coefficient négatif", { nom: "X", coefficient: -1, classes: [] }],
    ["coefficient non numérique", { nom: "X", coefficient: "abc", classes: [] }],
    ["classes absentes", { nom: "X", coefficient: 2 }],
    ["ObjectId de classe invalide", { nom: "X", coefficient: 2, classes: [INVALID_ID] }],
    ["classe inexistante", { nom: "X", coefficient: 2, classes: [newId()] }],
  ])("400 : %s", async (_nom, body) => {
    expect((await call("post", "/api/matiere/addmatiere", { token, body })).status).toBe(400);
  });

  test("409 : matière déjà existante", async () => {
    const matiere = await createMatiere();

    const response = await call("post", "/api/matiere/addmatiere", {
      token,
      body: { nom: matiere.nom, coefficient: 1, classes: [] },
    });

    expect(response.status).toBe(409);
  });
});

describe("GET /api/matiere/getmatieres", () => {
  test("liste les matières avec leurs classes", async () => {
    const classe = await createClasse();
    await createMatiere({ classes: [classe._id] });

    const response = await call("get", "/api/matiere/getmatieres", { token });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].classes[0].nom).toBe(classe.nom);
  });
});

describe("DELETE /api/matiere/:id/deletematiere", () => {
  test("cohérence : retire la matière des classes", async () => {
    const classe = await createClasse();
    const matiere = await createMatiere({ classes: [classe._id] });
    await Classe.updateOne({ _id: classe._id }, { $push: { matieres: matiere._id } });

    const response = await call("delete", `/api/matiere/${matiere._id}/deletematiere`, { token });

    expect(response.status).toBe(200);
    expect(await Matiere.findById(matiere._id)).toBeNull();
    expect((await Classe.findById(classe._id)).matieres).toHaveLength(0);
  });

  test("409 si la matière a des absences ou des résultats", async () => {
    const avecResultat = await createResultat();
    const avecAbsence = await createAbsence();

    expect((await call("delete", `/api/matiere/${avecResultat.idmatiere}/deletematiere`, { token })).status).toBe(409);
    expect((await call("delete", `/api/matiere/${avecAbsence.idmatiere}/deletematiere`, { token })).status).toBe(409);
  });

  test("400 et 404", async () => {
    expect((await call("delete", `/api/matiere/${INVALID_ID}/deletematiere`, { token })).status).toBe(400);
    expect((await call("delete", `/api/matiere/${newId()}/deletematiere`, { token })).status).toBe(404);
  });
});
