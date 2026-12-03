const { call, newId, INVALID_ID } = require("../helpers/http");
const Student = require("../../models/Student");
const Parent = require("../../models/Parent");
const Classe = require("../../models/Classe");
const {
  createAbsence,
  createClasse,
  createMatiere,
  createParent,
  createResultat,
  createStudent,
  createUserWithToken,
} = require("../factories");

let token;
beforeEach(async () => {
  ({ token } = await createUserWithToken("admin"));
});

const validBody = (overrides = {}) => ({
  login: "eleve.nouveau",
  nom: "Dupont",
  prenom: "Jean",
  motDePasse: "Eleve123!",
  dateNaissance: "2012-04-01",
  ...overrides,
});

describe("POST /api/student/student", () => {
  test("cas nominal : crée l'élève et l'ajoute à la classe", async () => {
    const classe = await createClasse();

    const response = await call("post", "/api/student/student", {
      token,
      body: validBody({ classe: classe._id }),
    });

    expect(response.status).toBe(201);
    expect(response.body.student.role).toBe("eleve");
    expect((await Classe.findById(classe._id)).enfants.map(String)).toContain(response.body.student.id);
  });

  test.each([
    ["login trop court", { login: "abc" }],
    ["mot de passe trop court", { motDePasse: "123" }],
    ["nom manquant", { nom: "" }],
    ["date invalide", { dateNaissance: "pas-une-date" }],
    ["ObjectId de classe invalide", { classe: INVALID_ID }],
  ])("400 : %s", async (_nom, overrides) => {
    const classe = await createClasse();

    const response = await call("post", "/api/student/student", {
      token,
      body: validBody({ classe: classe._id, ...overrides }),
    });

    expect(response.status).toBe(400);
  });

  test("409 : login dupliqué", async () => {
    const classe = await createClasse();
    const body = validBody({ classe: classe._id });
    await call("post", "/api/student/student", { token, body });

    expect((await call("post", "/api/student/student", { token, body })).status).toBe(409);
  });

  test("404 : classe inexistante", async () => {
    const response = await call("post", "/api/student/student", {
      token,
      body: validBody({ classe: newId() }),
    });

    expect(response.status).toBe(404);
  });
});

describe("GET /api/student/getstudents", () => {
  test("liste et recherche par nom", async () => {
    await createStudent({ nom: "Martin" });
    await createStudent({ nom: "Durand" });

    const tous = await call("get", "/api/student/getstudents", { token });
    const filtre = await call("get", "/api/student/getstudents?search=mart", { token });

    expect(tous.body.students).toHaveLength(2);
    expect(filtre.body.students.map((s) => s.nom)).toEqual(["Martin"]);
  });
});

describe("GET /api/student/:id et /:id/getinfo", () => {
  test("cas nominal", async () => {
    const student = await createStudent();

    for (const route of [`/api/student/${student._id}`, `/api/student/${student._id}/getinfo`]) {
      const response = await call("get", route, { token });
      expect(response.status).toBe(200);
      expect(response.body.login).toBe(student.login);
    }
  });

  test("400 pour un ObjectId invalide, 404 pour un élève inexistant", async () => {
    expect((await call("get", `/api/student/${INVALID_ID}`, { token })).status).toBe(400);
    expect((await call("get", `/api/student/${newId()}`, { token })).status).toBe(404);
  });
});

describe("PUT /api/student/:id/update", () => {
  test("cas nominal : changer de classe met à jour les deux classes", async () => {
    const ancienne = await createClasse();
    const nouvelle = await createClasse();
    const student = await createStudent({ classe: ancienne._id });

    const response = await call("put", `/api/student/${student._id}/update`, {
      token,
      body: { nom: "Nouveau", classe: String(nouvelle._id) },
    });

    expect(response.status).toBe(200);
    expect(response.body.data.nom).toBe("Nouveau");
    expect((await Classe.findById(ancienne._id)).enfants).toHaveLength(0);
    expect((await Classe.findById(nouvelle._id)).enfants.map(String)).toEqual([String(student._id)]);
  });

  // Bug connu : le code accepte le changement de classe et laisse des résultats liés à une matière de l'ancienne classe
  test("changer de classe d'un élève ayant des résultats liés aux matières de l'ancienne classe doit être refusé (409)", async () => {
    const ancienne = await createClasse();
    const matiere = await createMatiere({ classes: [ancienne._id] });
    await ancienne.updateOne({ $addToSet: { matieres: matiere._id } });
    const student = await createStudent({ classe: ancienne._id });
    await createResultat({ ideleve: student._id, idmatiere: matiere._id });

    const nouvelle = await createClasse();

    const response = await call("put", `/api/student/${student._id}/update`, {
      token,
      body: { classe: String(nouvelle._id) },
    });

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain("résultats liés aux matières de son ancienne classe");
  });

  test("changer de classe d'un élève sans résultats sur les matières de l'ancienne classe est autorisé (200)", async () => {
    const ancienne = await createClasse();
    const matiere = await createMatiere({ classes: [ancienne._id] });
    await ancienne.updateOne({ $addToSet: { matieres: matiere._id } });
    const student = await createStudent({ classe: ancienne._id });
    // Résultat sur une matière NON liée à l'ancienne classe
    const autreMatiere = await createMatiere();
    await createResultat({ ideleve: student._id, idmatiere: autreMatiere._id });

    const nouvelle = await createClasse();

    const response = await call("put", `/api/student/${student._id}/update`, {
      token,
      body: { classe: String(nouvelle._id) },
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.classe._id).toBe(String(nouvelle._id));
  });

  test.each([
    ["login trop court", { login: "abc" }],
    ["mot de passe trop court", { motDePasse: "1" }],
    ["nom trop court", { nom: "A" }],
    ["prénom vide", { prenom: "   " }],
    ["prénom non textuel", { prenom: 12 }],
    ["date invalide", { dateNaissance: "x" }],
    ["classe invalide", { classe: INVALID_ID }],
  ])("400 : %s", async (_nom, body) => {
    const student = await createStudent();

    expect((await call("put", `/api/student/${student._id}/update`, { token, body })).status).toBe(400);
  });

  test("409 : login déjà pris", async () => {
    const autre = await createStudent();
    const student = await createStudent();

    const response = await call("put", `/api/student/${student._id}/update`, {
      token,
      body: { login: autre.login },
    });

    expect(response.status).toBe(409);
  });

  test("404 : élève ou classe inexistante", async () => {
    const student = await createStudent();

    expect((await call("put", `/api/student/${newId()}/update`, { token, body: {} })).status).toBe(404);
    expect(
      (await call("put", `/api/student/${student._id}/update`, { token, body: { classe: newId() } })).status
    ).toBe(404);
  });

  test("400 : identifiant invalide sans modifier d'élève", async () => {
    const student = await createStudent();

    const response = await call("put", `/api/student/${INVALID_ID}/update`, {
      token,
      body: { nom: "Modifié" },
    });

    expect(response.status).toBe(400);
    expect((await Student.findById(student._id)).nom).toBe(student.nom);
  });
});

describe("DELETE /api/student/:id/delete", () => {
  test("cohérence : retire l'élève du parent et de la classe", async () => {
    const parent = await createParent();
    const classe = await createClasse();
    const student = await createStudent({ classe: classe._id, parent: parent._id });
    expect((await Parent.findById(parent._id)).enfants).toHaveLength(1);

    const response = await call("delete", `/api/student/${student._id}/delete`, { token });

    expect(response.status).toBe(200);
    expect(await Student.findById(student._id)).toBeNull();
    expect((await Parent.findById(parent._id)).enfants).toHaveLength(0);
    expect((await Classe.findById(classe._id)).enfants).toHaveLength(0);
  });

  test("409 si l'élève a des résultats ou des absences", async () => {
    const withResult = await createResultat();
    const withAbsence = await createAbsence();

    expect((await call("delete", `/api/student/${withResult.ideleve}/delete`, { token })).status).toBe(409);
    expect((await call("delete", `/api/student/${withAbsence.ideleve}/delete`, { token })).status).toBe(409);
  });

  test("400 pour un ObjectId invalide, 404 pour un élève inexistant", async () => {
    expect((await call("delete", `/api/student/${INVALID_ID}/delete`, { token })).status).toBe(400);
    expect((await call("delete", `/api/student/${newId()}/delete`, { token })).status).toBe(404);
  });
});
