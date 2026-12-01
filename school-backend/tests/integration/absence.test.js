const { call, newId, INVALID_ID } = require("../helpers/http");
const Absence = require("../../models/Absence");
const { createAbsence, createClasse, createMatiere, createStudent, createUserWithToken } = require("../factories");

let token;
beforeEach(async () => {
  ({ token } = await createUserWithToken("admin"));
});

// Élève et matière appartenant à la même classe
async function classeAvecEleveEtMatiere() {
  const classe = await createClasse();
  const student = await createStudent({ classe: classe._id });
  const matiere = await createMatiere({ classes: [classe._id] });
  return { student, matiere };
}

describe("POST /api/absence/addabsence", () => {
  test("cas nominal puis cumul de la durée", async () => {
    const { student, matiere } = await classeAvecEleveEtMatiere();
    const body = { ideleve: String(student._id), idmatiere: String(matiere._id), duree: 1.5 };

    const premiere = await call("post", "/api/absence/addabsence", { token, body });
    const seconde = await call("post", "/api/absence/addabsence", { token, body: { ...body, duree: 2 } });

    expect(premiere.status).toBe(201);
    expect(seconde.status).toBe(201);
    expect(seconde.body.absence.duree).toBe(3.5);
    expect(await Absence.countDocuments()).toBe(1);
  });

  test.each([
    ["durée nulle", { duree: 0 }],
    ["durée négative", { duree: -1 }],
    ["durée non numérique", { duree: "abc" }],
    ["élève invalide", { ideleve: INVALID_ID }],
    ["matière invalide", { idmatiere: INVALID_ID }],
  ])("400 : %s", async (_nom, overrides) => {
    const { student, matiere } = await classeAvecEleveEtMatiere();

    const response = await call("post", "/api/absence/addabsence", {
      token,
      body: { ideleve: String(student._id), idmatiere: String(matiere._id), duree: 1, ...overrides },
    });

    expect(response.status).toBe(400);
  });

  test("400 : matière qui n'appartient pas à la classe de l'élève", async () => {
    const student = await createStudent();
    const matiere = await createMatiere();

    const response = await call("post", "/api/absence/addabsence", {
      token,
      body: { ideleve: String(student._id), idmatiere: String(matiere._id), duree: 1 },
    });

    expect(response.status).toBe(400);
  });

  test("404 : élève ou matière inexistants", async () => {
    const { student, matiere } = await classeAvecEleveEtMatiere();

    expect(
      (await call("post", "/api/absence/addabsence", {
        token, body: { ideleve: newId(), idmatiere: String(matiere._id), duree: 1 },
      })).status
    ).toBe(404);
    expect(
      (await call("post", "/api/absence/addabsence", {
        token, body: { ideleve: String(student._id), idmatiere: newId(), duree: 1 },
      })).status
    ).toBe(404);
  });
});

describe("GET /api/absence/getabsences", () => {
  test("cas nominal", async () => {
    await createAbsence();

    const response = await call("get", "/api/absence/getabsences", { token });

    expect(response.status).toBe(200);
    expect(response.body.absences).toHaveLength(1);
  });
});

describe("GET /api/absence/:ideleve/:idmatiere", () => {
  test("cas nominal", async () => {
    const absence = await createAbsence({ duree: 4 });

    const response = await call("get", `/api/absence/${absence.ideleve}/${absence.idmatiere}`, { token });

    expect(response.status).toBe(200);
    expect(response.body.absence.duree).toBe(4);
  });

  test("400 pour un ObjectId invalide, 404 sans absence", async () => {
    expect((await call("get", `/api/absence/${INVALID_ID}/${newId()}`, { token })).status).toBe(400);
    expect((await call("get", `/api/absence/${newId()}/${newId()}`, { token })).status).toBe(404);
  });
});

describe("DELETE /api/absence/deleteabsence/:id", () => {
  test("sans durée : supprime l'absence", async () => {
    const absence = await createAbsence();

    expect((await call("delete", `/api/absence/deleteabsence/${absence._id}`, { token })).status).toBe(200);
    expect(await Absence.findById(absence._id)).toBeNull();
  });

  test("avec durée : retranche, puis supprime si la durée est atteinte", async () => {
    const absence = await createAbsence({ duree: 3 });
    const url = `/api/absence/deleteabsence/${absence._id}`;

    const partielle = await call("delete", url, { token, body: { duree: 1 } });
    expect(partielle.status).toBe(200);
    expect((await Absence.findById(absence._id)).duree).toBe(2);

    expect((await call("delete", url, { token, body: { duree: 5 } })).status).toBe(200);
    expect(await Absence.findById(absence._id)).toBeNull();
  });

  test("400 : durée invalide ou ObjectId invalide ; 404 : absence inexistante", async () => {
    const absence = await createAbsence();

    expect((await call("delete", `/api/absence/deleteabsence/${absence._id}`, { token, body: { duree: -1 } })).status).toBe(400);
    expect((await call("delete", `/api/absence/deleteabsence/${INVALID_ID}`, { token })).status).toBe(400);
    expect((await call("delete", `/api/absence/deleteabsence/${newId()}`, { token })).status).toBe(404);
  });
});
