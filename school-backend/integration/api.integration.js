// Test d'intégration de bout en bout : démarre l'API, la teste via HTTP sur la vraie base
// MongoDB (MONGO_URI) et écrit chaque requête/réponse dans reports/api-report.json.
// Lancer avec : npm run test:api
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

process.env.PORT = "0";
require("dotenv").config();

const mongoose = require("mongoose");
const { startServer } = require("../server");

const DEMO = {
  admin: { login: "demo.admin", motDePasse: "DemoAdmin123!" },
  student: { login: "demo.student", motDePasse: "DemoStudent123!" },
  parent: { login: "demo.parent", motDePasse: "DemoParent123!" },
};

const report = [];
const state = {};
let baseUrl;
let server;

const mask = (value) =>
  JSON.parse(
    JSON.stringify(value ?? null, (key, val) =>
      key === "motDePasse" || key === "token" ? "***" : val
    )
  );

const call = async (name, method, route, { token, body, expected } = {}) => {
  const started = Date.now();
  const response = await fetch(`${baseUrl}${route}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  report.push({
    name,
    method,
    route,
    request: mask(body),
    status: response.status,
    durationMs: Date.now() - started,
    response: mask(data),
  });

  if (expected !== undefined) {
    assert.equal(response.status, expected, `${name} : ${text}`);
  }
  return data;
};

const login = async (credentials, role) => {
  const data = await call(`Login ${role}`, "POST", "/api/auth/login", {
    body: credentials,
    expected: 200,
  });
  assert.equal(data.user.role, role);
  return data.token;
};

test.before(async () => {
  assert.notEqual(process.env.NODE_ENV, "production", "Test interdit en production.");
  execFileSync(process.execPath, [path.join(__dirname, "..", "scripts", "seed-demo.js")], {
    stdio: "ignore",
  });
  server = await startServer();
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (state.adminToken) {
    const cleanup = [
      ["resultat", state.resultatId && `/api/resultat/${state.resultatId}`],
      ["absence", state.absenceId && `/api/absence/deleteabsence/${state.absenceId}`],
      ["parent", state.parentId && `/api/parent/${state.parentId}/deleteParent`],
      ["eleve", state.studentId && `/api/student/${state.studentId}/delete`],
      ["matiere", state.matiereId && `/api/matiere/${state.matiereId}/deletematiere`],
      ["classe", state.classeId && `/api/classe/delete/${state.classeId}`],
    ];
    for (const [label, route] of cleanup) {
      if (route) {
        await call(`Nettoyage ${label}`, "DELETE", route, { token: state.adminToken });
      }
    }
  }

  const reportDir = path.join(__dirname, "..", "reports");
  fs.mkdirSync(reportDir, { recursive: true });
  fs.writeFileSync(
    path.join(reportDir, "api-report.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), calls: report }, null, 2)
  );

  await new Promise((resolve) => server.close(resolve));
  await mongoose.connection.close();
});

test("API School Management System", async (t) => {
  await t.test("santé et authentification", async () => {
    const health = await call("Health", "GET", "/api/health", { expected: 200 });
    assert.equal(health.database, "connected");

    state.adminToken = await login(DEMO.admin, "admin");
    state.studentToken = await login(DEMO.student, "eleve");
    state.parentToken = await login(DEMO.parent, "parent");

    await call("Login mauvais mot de passe", "POST", "/api/auth/login", {
      body: { login: DEMO.admin.login, motDePasse: "mauvais-mot-de-passe" },
      expected: 401,
    });
    await call("Verify", "GET", "/api/auth/verify", {
      token: state.adminToken,
      expected: 200,
    });
  });

  await t.test("lecture des données de démonstration", async () => {
    const classes = await call("Lister classes", "GET", "/api/classe/list", {
      token: state.adminToken,
      expected: 200,
    });
    state.demoClasseId = classes.classes.find((c) => c.nom === "Demo - 6e A")._id;

    const students = await call("Lister élèves", "GET", "/api/student/getstudents", {
      token: state.adminToken,
      expected: 200,
    });
    state.demoStudentId = students.students.find((s) => s.login === DEMO.student.login)._id;

    const parents = await call("Lister parents", "GET", "/api/parent/getparents", {
      token: state.adminToken,
      expected: 200,
    });
    state.demoParentId = parents.parents.find((p) => p.login === DEMO.parent.login)._id;

    const results = await call(
      "Résultats élève démo",
      "GET",
      `/api/resultat/eleve/${state.demoStudentId}`,
      { token: state.studentToken, expected: 200 }
    );
    assert.equal(results.moyenneGenerale, 16);

    await call("Enfants du parent démo", "GET", `/api/parent/${state.demoParentId}/enfants`, {
      token: state.parentToken,
      expected: 200,
    });
    await call("Parent lit son enfant", "GET", `/api/student/${state.demoStudentId}`, {
      token: state.parentToken,
      expected: 200,
    });
  });

  await t.test("cycle CRUD complet", async () => {
    const runId = Date.now();
    const admin = { token: state.adminToken };

    const classe = await call("Créer classe", "POST", "/api/classe/add", {
      ...admin,
      body: { nom: `Test API Classe ${runId}` },
      expected: 201,
    });
    state.classeId = classe.classe._id;

    const student = await call("Créer élève", "POST", "/api/student/student", {
      ...admin,
      body: {
        login: `api.eleve.${runId}`,
        nom: "Testeur",
        prenom: "Api",
        motDePasse: "ApiEleve123!",
        dateNaissance: "2011-03-15",
        classe: state.classeId,
      },
      expected: 201,
    });
    state.studentId = student.student.id;

    await call("Login dupliqué", "POST", "/api/student/student", {
      ...admin,
      body: {
        login: `api.eleve.${runId}`,
        nom: "Testeur",
        prenom: "Api",
        motDePasse: "ApiEleve123!",
        dateNaissance: "2011-03-15",
        classe: state.classeId,
      },
      expected: 409,
    });

    const parent = await call("Créer parent", "POST", "/api/parent/addParent", {
      ...admin,
      body: {
        login: `api.parent.${runId}`,
        nom: "Testeur",
        prenom: "Parent",
        motDePasse: "ApiParent123!",
        studentIds: [state.studentId],
      },
      expected: 201,
    });
    state.parentId = parent.data.id;

    const matiere = await call("Créer matière", "POST", "/api/matiere/addmatiere", {
      ...admin,
      body: { nom: `Test API Matiere ${runId}`, coefficient: 3, classes: [state.classeId] },
      expected: 201,
    });
    state.matiereId = matiere._id;

    const resultat = await call("Créer résultat", "POST", "/api/resultat", {
      ...admin,
      body: { studentId: state.studentId, subjectId: state.matiereId, note1: 12, note2: 16 },
      expected: 201,
    });
    assert.equal(resultat.result.moyenne, 14);
    state.resultatId = resultat.result._id;

    await call("Résultat en double", "POST", "/api/resultat", {
      ...admin,
      body: { studentId: state.studentId, subjectId: state.matiereId, note1: 10, note2: 10 },
      expected: 409,
    });
    await call("Note invalide", "POST", "/api/resultat", {
      ...admin,
      body: { studentId: state.studentId, subjectId: state.matiereId, note1: 25, note2: 10 },
      expected: 400,
    });

    const updated = await call("Modifier résultat", "PUT", `/api/resultat/${state.resultatId}`, {
      ...admin,
      body: { note2: 18 },
      expected: 200,
    });
    assert.equal(updated.result.moyenne, 15);

    const absence = await call("Ajouter absence", "POST", "/api/absence/addabsence", {
      ...admin,
      body: { ideleve: state.studentId, idmatiere: state.matiereId, duree: 1.5 },
      expected: 201,
    });
    state.absenceId = absence.absence._id;

    const newStudentToken = await login(
      { login: `api.eleve.${runId}`, motDePasse: "ApiEleve123!" },
      "eleve"
    );
    const ownResults = await call(
      "Nouvel élève lit ses résultats",
      "GET",
      `/api/resultat/eleve/${state.studentId}`,
      { token: newStudentToken, expected: 200 }
    );
    assert.equal(ownResults.moyenneGenerale, 15);
  });

  await t.test("contrôle d'accès", async () => {
    const denied = [
      ["Sans jeton : élèves", "GET", "/api/student/getstudents", undefined, 401],
      ["Élève : liste classes", "GET", "/api/classe/list", state.studentToken, 403],
      ["Parent : liste parents", "GET", "/api/parent/getparents", state.parentToken, 403],
      ["Parent : créer résultat", "POST", "/api/resultat", state.parentToken, 403],
      ["Élève démo : autre élève", "GET", `/api/student/${state.studentId}`, state.studentToken, 403],
      ["Élève démo : autres résultats", "GET", `/api/resultat/eleve/${state.studentId}`, state.studentToken, 403],
      ["Parent démo : autre parent", "GET", `/api/parent/${state.parentId}/enfants`, state.parentToken, 403],
    ];
    for (const [name, method, route, token, expected] of denied) {
      await call(name, method, route, {
        token,
        body: method === "POST" ? {} : undefined,
        expected,
      });
    }
  });

  await t.test("déconnexion", async () => {
    const token = await login(DEMO.admin, "admin");
    await call("Logout", "POST", "/api/auth/logout", { token, expected: 200 });
    await call("Jeton révoqué", "GET", "/api/auth/verify", { token, expected: 401 });
  });
});
