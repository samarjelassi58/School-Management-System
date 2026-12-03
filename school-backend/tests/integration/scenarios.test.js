const request = require("supertest");
const { app } = require("../../app");
const {
  DEFAULT_PASSWORD,
  createAdmin,
  createClasse,
  createMatiere,
  createParent,
  createResultat,
  createStudent,
  createUserWithToken,
} = require("../factories");

const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe("scénario : cycle CRUD complet (admin)", () => {
  test("classe, élève, parent, matière, résultat et absence", async () => {
    const { token } = await createUserWithToken("admin");

    const classe = await request(app)
      .post("/api/classe/add").set(auth(token)).send({ nom: "6e Test" });
    expect(classe.status).toBe(201);
    const classeId = classe.body.classe._id;

    const login = "scenario.eleve";
    const studentBody = {
      login, nom: "Testeur", prenom: "Api", motDePasse: "ApiEleve123!",
      dateNaissance: "2011-03-15", classe: classeId,
    };
    const student = await request(app)
      .post("/api/student/student").set(auth(token)).send(studentBody);
    expect(student.status).toBe(201);
    const studentId = student.body.student.id;

    const duplicate = await request(app)
      .post("/api/student/student").set(auth(token)).send(studentBody);
    expect(duplicate.status).toBe(409);

    const parent = await request(app)
      .post("/api/parent/addParent").set(auth(token))
      .send({
        login: "scenario.parent", nom: "Testeur", prenom: "Parent",
        motDePasse: "ApiParent123!", studentIds: [studentId],
      });
    expect(parent.status).toBe(201);

    const matiere = await request(app)
      .post("/api/matiere/addmatiere").set(auth(token))
      .send({ nom: "Maths Test", coefficient: 3, classes: [classeId] });
    expect(matiere.status).toBe(201);
    const matiereId = matiere.body._id;

    const body = { studentId, subjectId: matiereId };
    const resultat = await request(app)
      .post("/api/resultat").set(auth(token)).send({ ...body, note1: 12, note2: 16 });
    expect(resultat.status).toBe(201);
    expect(resultat.body.result.moyenne).toBe(14);

    const doublon = await request(app)
      .post("/api/resultat").set(auth(token)).send({ ...body, note1: 10, note2: 10 });
    expect(doublon.status).toBe(409);

    const invalide = await request(app)
      .post("/api/resultat").set(auth(token)).send({ ...body, note1: 25, note2: 10 });
    expect(invalide.status).toBe(400);

    const modifie = await request(app)
      .put(`/api/resultat/${resultat.body.result._id}`).set(auth(token)).send({ note2: 18 });
    expect(modifie.status).toBe(200);
    expect(modifie.body.result.moyenne).toBe(15);

    const absence = await request(app)
      .post("/api/absence/addabsence").set(auth(token))
      .send({ ideleve: studentId, idmatiere: matiereId, duree: 1.5 });
    expect(absence.status).toBe(201);

    // Le nouvel élève se connecte et lit ses propres résultats
    const connexion = await request(app)
      .post("/api/auth/login").send({ login, motDePasse: "ApiEleve123!" });
    expect(connexion.status).toBe(200);
    const propres = await request(app)
      .get(`/api/resultat/eleve/${studentId}`).set(auth(connexion.body.token));
    expect(propres.status).toBe(200);
    expect(propres.body.moyenneGenerale).toBe(15);

    // Nettoyage dans l'ordre imposé par les contrôles d'intégrité
    for (const route of [
      `/api/resultat/${resultat.body.result._id}`,
      `/api/absence/deleteabsence/${absence.body.absence._id}`,
      `/api/parent/${parent.body.data.id}/deleteParent`,
      `/api/student/${studentId}/delete`,
      `/api/matiere/${matiereId}/deletematiere`,
      `/api/classe/delete/${classeId}`,
    ]) {
      const response = await request(app).delete(route).set(auth(token));
      expect(response.status).toBe(200);
    }
<<<<<<< HEAD
  }, 20000);
=======
  });
>>>>>>> origin/main
});

describe("scénario : contrôle d'accès", () => {
  test("401 sans jeton et 403 pour un rôle ou un propriétaire non autorisé", async () => {
    const classe = await createClasse();
    const eleveA = await createStudent({ classe: classe._id });
    const eleveB = await createStudent({ classe: classe._id });
    const parentA = await createParent();
    const parentB = await createParent();
    const eleve = await createUserWithToken("eleve", { classe: classe._id });
    const parent = await createUserWithToken("parent");

    const cas = [
      ["get", "/api/student/getstudents", undefined, 401],
      ["get", "/api/classe/list", eleve.token, 403],
      ["get", "/api/parent/getparents", parent.token, 403],
      ["post", "/api/resultat", parent.token, 403],
      ["get", `/api/student/${eleveA._id}`, eleve.token, 403],
      ["get", `/api/resultat/eleve/${eleveB._id}`, eleve.token, 403],
      ["get", `/api/parent/${parentA._id}/enfants`, parent.token, 403],
      ["get", `/api/parent/${parentB._id}/enfants`, parent.token, 403],
    ];
    for (const [method, route, token, status] of cas) {
      const req = request(app)[method](route);
      if (token) req.set(auth(token));
      const response = await req.send(method === "post" ? {} : undefined);
      expect([method, route, response.status]).toEqual([method, route, status]);
    }
  });
});

describe("scénario : déconnexion", () => {
  test("un jeton est refusé après logout", async () => {
    const admin = await createAdmin();
    const connexion = await request(app)
      .post("/api/auth/login")
      .send({ login: admin.login, motDePasse: DEFAULT_PASSWORD });
    expect(connexion.status).toBe(200);
    const { token } = connexion.body;

    expect((await request(app).get("/api/auth/verify").set(auth(token))).status).toBe(200);
    expect((await request(app).post("/api/auth/logout").set(auth(token))).status).toBe(200);
    expect((await request(app).get("/api/auth/verify").set(auth(token))).status).toBe(401);
  });
});

describe("scénario : lecture des résultats par l'élève", () => {
  test("l'élève et son parent lisent les résultats, la moyenne est pondérée", async () => {
    const parent = await createParent();
    const eleve = await createUserWithToken("eleve", { parent: parent._id });
    const maths = await createMatiere({ coefficient: 2 });
    const francais = await createMatiere({ coefficient: 3 });
    await createResultat({ ideleve: eleve.user._id, idmatiere: maths._id, note1: 14, note2: 14 });
    await createResultat({ ideleve: eleve.user._id, idmatiere: francais._id, note1: 10, note2: 10 });

    const response = await request(app)
      .get(`/api/resultat/eleve/${eleve.user._id}`).set(auth(eleve.token));

    expect(response.status).toBe(200);
    // (14 × 2 + 10 × 3) / 5 = 11,6
    expect(response.body.moyenneGenerale).toBe(11.6);

    const parentToken = require("../factories").tokenFor(parent);
    const parentResponse = await request(app)
      .get(`/api/resultat/eleve/${eleve.user._id}`).set(auth(parentToken));
    expect(parentResponse.status).toBe(200);
  });
});
