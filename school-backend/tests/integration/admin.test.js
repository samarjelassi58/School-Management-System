const { call, newId, INVALID_ID } = require("../helpers/http");
const bcrypt = require("bcryptjs");
const Admin = require("../../models/Admin");
const Student = require("../../models/Student");
const Parent = require("../../models/Parent");
const { createParent, createStudent, createUserWithToken } = require("../factories");

let token;
beforeEach(async () => {
  ({ token } = await createUserWithToken("admin"));
});
afterEach(() => jest.restoreAllMocks());

describe("POST /api/admin/register/admin", () => {
  const body = { login: "nouvel.admin", nom: "Admin", prenom: "Nouveau", motDePasse: "Admin123!" };

  test("cas nominal : crée un admin qui peut se connecter", async () => {
    const response = await call("post", "/api/admin/register/admin", { token, body });

    expect(response.status).toBe(201);
    expect(response.body.admin.role).toBe("admin");

    const admin = await Admin.findById(response.body.admin.id).select("+motDePasse");
    expect(admin.motDePasse).not.toBe(body.motDePasse);
    expect(await bcrypt.compare(body.motDePasse, admin.motDePasse)).toBe(true);

    const connexion = await call("post", "/api/auth/login", {
      body: { login: body.login, motDePasse: body.motDePasse },
    });
    expect(connexion.status).toBe(200);
  });

  test("400 : champs manquants", async () => {
    const response = await call("post", "/api/admin/register/admin", { token, body: { login: "seul.login" } });

    expect(response.status).toBe(400);
  });

  test("409 : login dupliqué", async () => {
    await call("post", "/api/admin/register/admin", { token, body });

    const response = await call("post", "/api/admin/register/admin", { token, body });

    expect(response.status).toBe(409);
  });
});

describe("POST /api/admin/add (associer un élève à un parent)", () => {
  test("cas nominal : met à jour le parent et l'élève", async () => {
    const parent = await createParent();
    const student = await createStudent();

    const response = await call("post", "/api/admin/add", {
      token,
      body: { parentId: parent._id, studentId: student._id },
    });

    expect(response.status).toBe(200);
    expect((await Student.findById(student._id)).parent.equals(parent._id)).toBe(true);
    expect((await Parent.findById(parent._id)).enfants.map(String)).toContain(String(student._id));
  });

  test("400 : ObjectId invalide", async () => {
    const response = await call("post", "/api/admin/add", {
      token,
      body: { parentId: INVALID_ID, studentId: newId() },
    });

    expect(response.status).toBe(400);
  });

  test("404 : parent ou élève inexistant", async () => {
    const student = await createStudent();

    expect(
      (await call("post", "/api/admin/add", { token, body: { parentId: newId(), studentId: student._id } })).status
    ).toBe(404);

    const parent = await createParent();
    expect(
      (await call("post", "/api/admin/add", { token, body: { parentId: parent._id, studentId: newId() } })).status
    ).toBe(404);
  });

  test("409 : élève déjà associé à un autre parent", async () => {
    const parentA = await createParent();
    const student = await createStudent({ parent: parentA._id });
    const parentB = await createParent();

    const response = await call("post", "/api/admin/add", {
      token,
      body: { parentId: parentB._id, studentId: student._id },
    });

    expect(response.status).toBe(409);
  });

  test("500 : échec de lecture de l'élève sans modifier le parent", async () => {
    const parent = await createParent();
    const student = await createStudent();
    jest.spyOn(Student, "findById").mockRejectedValueOnce(new Error("base indisponible"));

    const response = await call("post", "/api/admin/add", {
      token,
      body: { parentId: parent._id, studentId: student._id },
    });

    expect(response.status).toBe(500);
    expect(response.body.message).toBe("Erreur lors de l'association de l'élève.");
    expect((await Parent.findById(parent._id)).enfants).toHaveLength(0);
  });
});
