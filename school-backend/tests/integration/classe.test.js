const { call, newId, INVALID_ID } = require("../helpers/http");
const Classe = require("../../models/Classe");
const Emploi = require("../../models/Emploi");
const { createClasse, createMatiere, createStudent, createUserWithToken } = require("../factories");

let token;
beforeEach(async () => {
  ({ token } = await createUserWithToken("admin"));
});
afterEach(() => jest.restoreAllMocks());

describe("POST /api/classe/add", () => {
  test("cas nominal", async () => {
    const response = await call("post", "/api/classe/add", { token, body: { nom: "  6e A  " } });

    expect(response.status).toBe(201);
    expect(response.body.classe.nom).toBe("6e A");
  });

  test.each([["absent", {}], ["vide", { nom: "   " }], ["non textuel", { nom: 12 }]])(
    "400 : nom %s",
    async (_nom, body) => {
      expect((await call("post", "/api/classe/add", { token, body })).status).toBe(400);
    }
  );

  test("409 : nom dupliqué", async () => {
    const classe = await createClasse();

    expect((await call("post", "/api/classe/add", { token, body: { nom: classe.nom } })).status).toBe(409);
  });

  test("500 : échec d'enregistrement sans divulguer l'erreur de base", async () => {
    jest.spyOn(Classe.prototype, "save").mockRejectedValueOnce(new Error("base indisponible"));

    const response = await call("post", "/api/classe/add", { token, body: { nom: "Classe test" } });

    expect(response.status).toBe(500);
    expect(response.body.message).toBe("Erreur lors de la création de la classe.");
    expect(await Classe.exists({ nom: "Classe test" })).toBeNull();
  });
});

describe("GET /api/classe/list", () => {
  test("liste triée avec le nombre d'élèves", async () => {
    const classe = await createClasse({ nom: "A" });
    await createStudent({ classe: classe._id });
    await createClasse({ nom: "B" });

    const response = await call("get", "/api/classe/list", { token });

    expect(response.status).toBe(200);
    expect(response.body.classes.map((c) => [c.nom, c.nombreEleves])).toEqual([["A", 1], ["B", 0]]);
  });
});

describe("PUT /api/classe/update/:id", () => {
  test("cas nominal", async () => {
    const classe = await createClasse();

    const response = await call("put", `/api/classe/update/${classe._id}`, { token, body: { nom: "Renommee" } });

    expect(response.status).toBe(200);
    expect((await Classe.findById(classe._id)).nom).toBe("Renommee");
  });

  test("400, 404 et 409", async () => {
    const classe = await createClasse();
    const autre = await createClasse();

    expect((await call("put", `/api/classe/update/${INVALID_ID}`, { token, body: { nom: "X" } })).status).toBe(400);
    expect((await call("put", `/api/classe/update/${classe._id}`, { token, body: {} })).status).toBe(400);
    expect((await call("put", `/api/classe/update/${newId()}`, { token, body: { nom: "X" } })).status).toBe(404);
    expect((await call("put", `/api/classe/update/${classe._id}`, { token, body: { nom: autre.nom } })).status).toBe(409);
  });
});

describe("DELETE /api/classe/delete/:id", () => {
  test("cas nominal", async () => {
    const classe = await createClasse();

    expect((await call("delete", `/api/classe/delete/${classe._id}`, { token })).status).toBe(200);
    expect(await Classe.findById(classe._id)).toBeNull();
  });

  test("409 si la classe a des élèves, des matières ou un emploi du temps", async () => {
    const avecEleve = await createClasse();
    await createStudent({ classe: avecEleve._id });
    const avecMatiere = await createClasse();
    await createMatiere({ classes: [avecMatiere._id] });
    const avecEmploi = await createClasse();
    await Emploi.create({ idClasse: avecEmploi._id, image: "uploads/x.png", date: new Date() });

    for (const classe of [avecEleve, avecMatiere, avecEmploi]) {
      expect((await call("delete", `/api/classe/delete/${classe._id}`, { token })).status).toBe(409);
    }
  });

  test("400 et 404", async () => {
    expect((await call("delete", `/api/classe/delete/${INVALID_ID}`, { token })).status).toBe(400);
    expect((await call("delete", `/api/classe/delete/${newId()}`, { token })).status).toBe(404);
  });
});

describe("GET /api/classe/:id/matieres", () => {
  test("cas nominal", async () => {
    const classe = await createClasse();
    await createMatiere({ nom: "Maths", classes: [classe._id] });
    await createMatiere({ nom: "Hors classe" });

    const response = await call("get", `/api/classe/${classe._id}/matieres`, { token });

    expect(response.status).toBe(200);
    expect(response.body.matieres.map((m) => m.nom)).toEqual(["Maths"]);
  });

  test("400 pour un ObjectId invalide", async () => {
    expect((await call("get", `/api/classe/${INVALID_ID}/matieres`, { token })).status).toBe(400);
  });

  // Bug connu : le code renvoie aujourd'hui 200 avec une liste vide pour une classe inexistante
  test.failing("404 attendu pour une classe inexistante", async () => {
    const response = await call("get", `/api/classe/${newId()}/matieres`, { token });

    expect(response.status).toBe(404);
  });
});
