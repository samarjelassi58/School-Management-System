const { call, newId, INVALID_ID } = require("../helpers/http");
const Resultat = require("../../models/Resultat");
const { createClasse, createMatiere, createResultat, createStudent, createUserWithToken } = require("../factories");

let token;
beforeEach(async () => {
  ({ token } = await createUserWithToken("admin"));
});

async function classeAvecEleveEtMatiere(coefficient = 2) {
  const classe = await createClasse();
  const student = await createStudent({ classe: classe._id });
  const matiere = await createMatiere({ classes: [classe._id], coefficient });
  return { classe, student, matiere };
}

describe("POST /api/resultat", () => {
  test("cas nominal : calcule la moyenne de la matière", async () => {
    const { student, matiere } = await classeAvecEleveEtMatiere();

    const response = await call("post", "/api/resultat", {
      token,
      body: { studentId: String(student._id), subjectId: String(matiere._id), note1: 12, note2: 16 },
    });

    expect(response.status).toBe(201);
    expect(response.body.result.moyenne).toBe(14);
  });

  test.each([
    ["note1 > 20", { note1: 21 }],
    ["note2 < 0", { note2: -1 }],
    ["note non numérique", { note1: "12" }],
    ["note manquante", { note2: undefined }],
    ["élève invalide", { studentId: INVALID_ID }],
    ["matière invalide", { subjectId: INVALID_ID }],
  ])("400 : %s", async (_nom, overrides) => {
    const { student, matiere } = await classeAvecEleveEtMatiere();

    const response = await call("post", "/api/resultat", {
      token,
      body: { studentId: String(student._id), subjectId: String(matiere._id), note1: 10, note2: 10, ...overrides },
    });

    expect(response.status).toBe(400);
  });

  test("400 : matière hors de la classe de l'élève", async () => {
    const student = await createStudent();
    const matiere = await createMatiere();

    const response = await call("post", "/api/resultat", {
      token,
      body: { studentId: String(student._id), subjectId: String(matiere._id), note1: 10, note2: 10 },
    });

    expect(response.status).toBe(400);
  });

  test("404 : élève ou matière inexistants", async () => {
    const { student, matiere } = await classeAvecEleveEtMatiere();
    const notes = { note1: 10, note2: 10 };

    expect((await call("post", "/api/resultat", { token, body: { studentId: newId(), subjectId: String(matiere._id), ...notes } })).status).toBe(404);
    expect((await call("post", "/api/resultat", { token, body: { studentId: String(student._id), subjectId: newId(), ...notes } })).status).toBe(404);
  });

  test("409 : résultat en double", async () => {
    const { student, matiere } = await classeAvecEleveEtMatiere();
    const body = { studentId: String(student._id), subjectId: String(matiere._id), note1: 10, note2: 10 };
    await call("post", "/api/resultat", { token, body });

    expect((await call("post", "/api/resultat", { token, body })).status).toBe(409);
    expect(await Resultat.countDocuments()).toBe(1);
  });

  test("l'index unique empêche aussi un doublon créé en parallèle", async () => {
    const { student, matiere } = await classeAvecEleveEtMatiere();
    const body = { studentId: String(student._id), subjectId: String(matiere._id), note1: 10, note2: 10 };

    const reponses = await Promise.all([
      call("post", "/api/resultat", { token, body }),
      call("post", "/api/resultat", { token, body }),
    ]);

    expect(reponses.map((r) => r.status).sort()).toEqual([201, 409]);
  });
});

describe("PUT /api/resultat/:id", () => {
  test("cas nominal : recalcule la moyenne", async () => {
    const resultat = await createResultat({ note1: 10, note2: 10 });

    const response = await call("put", `/api/resultat/${resultat._id}`, { token, body: { note2: 18 } });

    expect(response.status).toBe(200);
    expect(response.body.result.moyenne).toBe(14);
  });

  test("400 : aucune note, note invalide, ObjectId invalide ; 404 : inexistant", async () => {
    const resultat = await createResultat();

    expect((await call("put", `/api/resultat/${resultat._id}`, { token, body: {} })).status).toBe(400);
    expect((await call("put", `/api/resultat/${resultat._id}`, { token, body: { note1: 30 } })).status).toBe(400);
    expect((await call("put", `/api/resultat/${INVALID_ID}`, { token, body: { note1: 10 } })).status).toBe(400);
    expect((await call("put", `/api/resultat/${newId()}`, { token, body: { note1: 10 } })).status).toBe(404);
  });
});

describe("DELETE /api/resultat/:id", () => {
  test("cas nominal", async () => {
    const resultat = await createResultat();

    expect((await call("delete", `/api/resultat/${resultat._id}`, { token })).status).toBe(200);
    expect(await Resultat.findById(resultat._id)).toBeNull();
  });

  test("400 et 404", async () => {
    expect((await call("delete", `/api/resultat/${INVALID_ID}`, { token })).status).toBe(400);
    expect((await call("delete", `/api/resultat/${newId()}`, { token })).status).toBe(404);
  });
});

describe("GET /api/resultat/eleve/:studentId", () => {
  test("renvoie les résultats et la moyenne générale pondérée", async () => {
    const { student, matiere } = await classeAvecEleveEtMatiere(2);
    const francais = await createMatiere({ classes: matiere.classes, coefficient: 3 });
    await createResultat({ ideleve: student._id, idmatiere: matiere._id, note1: 14, note2: 14 });
    await createResultat({ ideleve: student._id, idmatiere: francais._id, note1: 10, note2: 10 });

    const response = await call("get", `/api/resultat/eleve/${student._id}`, { token });

    expect(response.status).toBe(200);
    expect(response.body.data.results).toHaveLength(2);
    expect(response.body.data.moyenneGenerale).toBe(11.6);
  });

  test("aucun résultat : moyenne générale à 0", async () => {
    const student = await createStudent();

    const response = await call("get", `/api/resultat/eleve/${student._id}`, { token });

    expect(response.body.data.results).toEqual([]);
    expect(response.body.data.moyenneGenerale).toBe(0);
  });

  test("400 et 404", async () => {
    expect((await call("get", `/api/resultat/eleve/${INVALID_ID}`, { token })).status).toBe(400);
    expect((await call("get", `/api/resultat/eleve/${newId()}`, { token })).status).toBe(404);
  });
});

describe("GET /api/resultat/classe/:classId", () => {
  test("renvoie chaque élève de la classe avec sa moyenne", async () => {
    const { classe, student, matiere } = await classeAvecEleveEtMatiere();
    await createStudent({ classe: classe._id });
    await createResultat({ ideleve: student._id, idmatiere: matiere._id, note1: 8, note2: 12 });

    const response = await call("get", `/api/resultat/classe/${classe._id}`, { token });

    expect(response.status).toBe(200);
    expect(response.body.students).toHaveLength(2);
    expect(response.body.students.map((s) => s.moyenneGenerale).sort()).toEqual([0, 10]);
  });

  test("400 et 404", async () => {
    expect((await call("get", `/api/resultat/classe/${INVALID_ID}`, { token })).status).toBe(400);
    expect((await call("get", `/api/resultat/classe/${newId()}`, { token })).status).toBe(404);
  });
});
