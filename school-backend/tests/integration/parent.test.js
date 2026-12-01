const { call, newId, INVALID_ID } = require("../helpers/http");
const Student = require("../../models/Student");
const Parent = require("../../models/Parent");
const { createParent, createStudent, createUserWithToken } = require("../factories");

let token;
beforeEach(async () => {
  ({ token } = await createUserWithToken("admin"));
});

const body = (studentIds, overrides = {}) => ({
  login: "parent.nouveau",
  nom: "Durand",
  prenom: "Paul",
  motDePasse: "Parent123!",
  studentIds,
  ...overrides,
});

describe("POST /api/parent/addParent", () => {
  test("cas nominal : lie le parent et l'élève dans les deux sens", async () => {
    const student = await createStudent();

    const response = await call("post", "/api/parent/addParent", { token, body: body([String(student._id)]) });

    expect(response.status).toBe(201);
    expect((await Student.findById(student._id)).parent.toString()).toBe(response.body.data.id);
    expect(response.body.data.enfants).toEqual([String(student._id)]);
  });

  test.each([
    ["aucun élève", { studentIds: [] }],
    ["studentIds absent", { studentIds: undefined }],
    ["ObjectId invalide", { studentIds: [INVALID_ID] }],
    ["login trop court", { login: "abc" }],
    ["mot de passe trop court", { motDePasse: "1" }],
    ["nom manquant", { nom: "" }],
  ])("400 : %s", async (_nom, overrides) => {
    const student = await createStudent();

    const response = await call("post", "/api/parent/addParent", {
      token,
      body: body([String(student._id)], overrides),
    });

    expect(response.status).toBe(400);
  });

  test("400 : élève inexistant ou déjà rattaché à un parent", async () => {
    const parent = await createParent();
    const adopte = await createStudent({ parent: parent._id });

    expect((await call("post", "/api/parent/addParent", { token, body: body([newId()]) })).status).toBe(400);
    expect((await call("post", "/api/parent/addParent", { token, body: body([String(adopte._id)]) })).status).toBe(400);
  });

  test("409 : login dupliqué", async () => {
    const existant = await createParent();
    const student = await createStudent();

    const response = await call("post", "/api/parent/addParent", {
      token,
      body: body([String(student._id)], { login: existant.login }),
    });

    expect(response.status).toBe(409);
  });
});

describe("GET /api/parent/getparents", () => {
  test("liste et recherche par nom", async () => {
    await createParent({ nom: "Alpha" });
    await createParent({ nom: "Beta" });

    const tous = await call("get", "/api/parent/getparents", { token });
    const filtre = await call("get", "/api/parent/getparents?search=alp", { token });

    expect(tous.body.parents).toHaveLength(2);
    expect(filtre.body.parents.map((p) => p.nom)).toEqual(["Alpha"]);
  });
});

describe("GET /api/parent/:id/enfants", () => {
  test("cas nominal", async () => {
    const parent = await createParent();
    await createStudent({ parent: parent._id });

    const response = await call("get", `/api/parent/${parent._id}/enfants`, { token });

    expect(response.status).toBe(200);
    expect(response.body.data.enfants).toHaveLength(1);
  });

  test("400 pour un ObjectId invalide, 404 pour un parent inexistant", async () => {
    expect((await call("get", `/api/parent/${INVALID_ID}/enfants`, { token })).status).toBe(400);
    expect((await call("get", `/api/parent/${newId()}/enfants`, { token })).status).toBe(404);
  });
});

describe("PUT /api/parent/:id/updateParent", () => {
  test("cas nominal : remplacer les enfants met à jour les élèves", async () => {
    const parent = await createParent();
    const ancien = await createStudent({ parent: parent._id });
    const nouveau = await createStudent();

    const response = await call("put", `/api/parent/${parent._id}/updateParent`, {
      token,
      body: { nom: "Modifie", studentIds: [String(nouveau._id)] },
    });

    expect(response.status).toBe(200);
    expect((await Student.findById(ancien._id)).parent).toBeUndefined();
    expect((await Student.findById(nouveau._id)).parent.equals(parent._id)).toBe(true);
  });

  test.each([
    ["login trop court", { login: "abc" }],
    ["nom trop court", { nom: "A" }],
    ["mot de passe trop court", { motDePasse: "1" }],
    ["studentIds invalide", { studentIds: [INVALID_ID] }],
    ["élève introuvable", { studentIds: [newId()] }],
  ])("400 : %s", async (_nom, payload) => {
    const parent = await createParent();

    expect((await call("put", `/api/parent/${parent._id}/updateParent`, { token, body: payload })).status).toBe(400);
  });

  test("409 : login pris ou élève d'un autre parent", async () => {
    const autre = await createParent();
    const enfantAutre = await createStudent({ parent: autre._id });
    const parent = await createParent();

    expect(
      (await call("put", `/api/parent/${parent._id}/updateParent`, { token, body: { login: autre.login } })).status
    ).toBe(409);
    expect(
      (await call("put", `/api/parent/${parent._id}/updateParent`, { token, body: { studentIds: [String(enfantAutre._id)] } })).status
    ).toBe(409);
  });

  test("404 : parent inexistant", async () => {
    expect((await call("put", `/api/parent/${newId()}/updateParent`, { token, body: {} })).status).toBe(404);
  });
});

describe("DELETE /api/parent/:id/deleteParent", () => {
  test("cohérence : les élèves perdent leur référence au parent", async () => {
    const parent = await createParent();
    const student = await createStudent({ parent: parent._id });

    const response = await call("delete", `/api/parent/${parent._id}/deleteParent`, { token });

    expect(response.status).toBe(200);
    expect(await Parent.findById(parent._id)).toBeNull();
    expect((await Student.findById(student._id)).parent).toBeUndefined();
  });

  test("400 et 404", async () => {
    expect((await call("delete", `/api/parent/${INVALID_ID}/deleteParent`, { token })).status).toBe(400);
    expect((await call("delete", `/api/parent/${newId()}/deleteParent`, { token })).status).toBe(404);
  });
});

describe("POST /api/parent/:parentId/enfants", () => {
  test("cas nominal", async () => {
    const parent = await createParent();
    const student = await createStudent();

    const response = await call("post", `/api/parent/${parent._id}/enfants`, {
      token,
      body: { studentIds: [String(student._id)] },
    });

    expect(response.status).toBe(200);
    expect(response.body["ajoutés"]).toBe(1);
    expect((await Parent.findById(parent._id)).enfants.map(String)).toEqual([String(student._id)]);
  });

  test("400 : identifiants invalides ou élève introuvable", async () => {
    const parent = await createParent();

    expect((await call("post", `/api/parent/${INVALID_ID}/enfants`, { token, body: { studentIds: [newId()] } })).status).toBe(400);
    expect((await call("post", `/api/parent/${parent._id}/enfants`, { token, body: { studentIds: [] } })).status).toBe(400);
    expect((await call("post", `/api/parent/${parent._id}/enfants`, { token, body: { studentIds: [newId()] } })).status).toBe(400);
  });

  test("404 : parent inexistant", async () => {
    const student = await createStudent();

    expect(
      (await call("post", `/api/parent/${newId()}/enfants`, { token, body: { studentIds: [String(student._id)] } })).status
    ).toBe(404);
  });

  test("409 : élève d'un autre parent", async () => {
    const autre = await createParent();
    const student = await createStudent({ parent: autre._id });
    const parent = await createParent();

    expect(
      (await call("post", `/api/parent/${parent._id}/enfants`, { token, body: { studentIds: [String(student._id)] } })).status
    ).toBe(409);
  });
});

describe("DELETE /api/parent/:parentId/:studentId/enfants", () => {
  test("cas nominal : supprime l'association des deux côtés", async () => {
    const parent = await createParent();
    const student = await createStudent({ parent: parent._id });

    const response = await call("delete", `/api/parent/${parent._id}/${student._id}/enfants`, { token });

    expect(response.status).toBe(200);
    expect((await Parent.findById(parent._id)).enfants).toHaveLength(0);
    expect((await Student.findById(student._id)).parent).toBeUndefined();
  });

  test("400, 404 et 409", async () => {
    const parent = await createParent();
    const student = await createStudent();

    expect((await call("delete", `/api/parent/${INVALID_ID}/${student._id}/enfants`, { token })).status).toBe(400);
    expect((await call("delete", `/api/parent/${newId()}/${student._id}/enfants`, { token })).status).toBe(404);
    expect((await call("delete", `/api/parent/${parent._id}/${student._id}/enfants`, { token })).status).toBe(409);
  });
});
