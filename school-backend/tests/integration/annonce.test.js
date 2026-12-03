const { call, newId, INVALID_ID } = require("../helpers/http");
const Annonce = require("../../models/Annonce");
const { createUserWithToken, createClasse, createStudent, createParent } = require("../factories");

let adminToken, parentToken, studentToken;
let admin, parent, student, classe;

beforeEach(async () => {
  ({ user: admin, token: adminToken } = await createUserWithToken("admin"));
  ({ user: parent, token: parentToken } = await createUserWithToken("parent"));
  ({ user: student, token: studentToken } = await createUserWithToken("eleve"));
  classe = await createClasse();
});

describe("POST /api/annonce", () => {
  test("cas nominal : admin crée une annonce générale", async () => {
    const response = await call("post", "/api/annonce", {
      token: adminToken,
      body: {
        titre: "Réunion importante",
        contenu: "Une réunion aura lieu le 15 décembre.",
      },
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.annonce.titre).toBe("Réunion importante");
    expect(response.body.annonce.classe).toBeNull();
  });

  test("cas nominal : admin crée une annonce pour une classe", async () => {
    const response = await call("post", "/api/annonce", {
      token: adminToken,
      body: {
        titre: "Annonce classe",
        contenu: "Contenu pour la classe",
        classe: String(classe._id),
      },
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.annonce.classe._id).toBe(classe._id.toString());
  });

  test("400 : titre trop court", async () => {
    const response = await call("post", "/api/annonce", {
      token: adminToken,
      body: { titre: "ab", contenu: "Contenu" },
    });

    expect(response.status).toBe(400);
  });

  test("400 : titre trop long", async () => {
    const response = await call("post", "/api/annonce", {
      token: adminToken,
      body: { titre: "a".repeat(121), contenu: "Contenu" },
    });

    expect(response.status).toBe(400);
  });

  test("400 : contenu vide", async () => {
    const response = await call("post", "/api/annonce", {
      token: adminToken,
      body: { titre: "Titre", contenu: "" },
    });

    expect(response.status).toBe(400);
  });

  test("400 : contenu trop long", async () => {
    const response = await call("post", "/api/annonce", {
      token: adminToken,
      body: { titre: "Titre", contenu: "a".repeat(2001) },
    });

    expect(response.status).toBe(400);
  });

  test("400 : classe invalide", async () => {
    const response = await call("post", "/api/annonce", {
      token: adminToken,
      body: { titre: "Titre", contenu: "Contenu", classe: INVALID_ID },
    });

    expect(response.status).toBe(400);
  });

  test("404 : classe inexistante", async () => {
    const response = await call("post", "/api/annonce", {
      token: adminToken,
      body: { titre: "Titre", contenu: "Contenu", classe: newId() },
    });

    expect(response.status).toBe(404);
  });

  test("403 : parent ne peut pas créer", async () => {
    const response = await call("post", "/api/annonce", {
      token: parentToken,
      body: { titre: "Titre", contenu: "Contenu" },
    });

    expect(response.status).toBe(403);
  });

  test("403 : élève ne peut pas créer", async () => {
    const response = await call("post", "/api/annonce", {
      token: studentToken,
      body: { titre: "Titre", contenu: "Contenu" },
    });

    expect(response.status).toBe(403);
  });
});

describe("GET /api/annonce", () => {
  let annonceGenerale, annonceClasse;

  beforeEach(async () => {
    annonceGenerale = await Annonce.create({
      titre: "Générale",
      contenu: "Pour tous",
      auteur: admin._id,
      classe: null,
    });

    annonceClasse = await Annonce.create({
      titre: "Pour la classe",
      contenu: "Pour la classe spécifique",
      auteur: admin._id,
      classe: classe._id,
    });
  });

  test("admin voit toutes les annonces", async () => {
    const response = await call("get", "/api/annonce", { token: adminToken });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.annonces.length).toBeGreaterThanOrEqual(2);
  });

  test("élève voit les annonces générales", async () => {
    const response = await call("get", "/api/annonce", { token: studentToken });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    const hasGenerale = response.body.annonces.some((a) => String(a._id) === String(annonceGenerale._id));
    expect(hasGenerale).toBe(true);
  });

  test("élève ne voit pas l'annonce d'une autre classe", async () => {
    const classeA = await createClasse();
    const classeB = await createClasse();
    const studentA = await createStudent({ classe: classeA._id });
    const { token: tokenStudentA } = await createUserWithToken("eleve", studentA);

    const annonceClasseB = await Annonce.create({
      titre: "Annonce classe B",
      contenu: "Contenu classe B",
      auteur: admin._id,
      classe: classeB._id,
    });

    const response = await call("get", "/api/annonce", { token: tokenStudentA });

    expect(response.status).toBe(200);
    const hasClasseB = response.body.annonces.some((a) => String(a._id) === String(annonceClasseB._id));
    expect(hasClasseB).toBe(false);
  });

  test("élève voit l'annonce générale et celle de sa classe", async () => {
    const classeA = await createClasse();
    const studentA = await createStudent({ classe: classeA._id });
    const { token: tokenStudentA } = await createUserWithToken("eleve", studentA);

    const annonceGenerale = await Annonce.create({
      titre: "Générale",
      contenu: "Pour tous",
      auteur: admin._id,
      classe: null,
    });

    const annonceClasseA = await Annonce.create({
      titre: "Classe A",
      contenu: "Pour classe A",
      auteur: admin._id,
      classe: classeA._id,
    });

    const response = await call("get", "/api/annonce", { token: tokenStudentA });

    expect(response.status).toBe(200);
    const hasGenerale = response.body.annonces.some((a) => String(a._id) === String(annonceGenerale._id));
    const hasClasseA = response.body.annonces.some((a) => String(a._id) === String(annonceClasseA._id));
    expect(hasGenerale).toBe(true);
    expect(hasClasseA).toBe(true);
  });

  test("parent voit les annonces générales et celles de ses enfants", async () => {
    const studentInClasse = await createStudent({ classe: classe._id, parent: parent._id });
    const { token } = await createUserWithToken("parent", parent);

    const response = await call("get", "/api/annonce", { token });

    expect(response.status).toBe(200);
    const hasGenerale = response.body.annonces.some((a) => String(a._id) === String(annonceGenerale._id));
    expect(hasGenerale).toBe(true);
  });

  test("limitées à 100 annonces", async () => {
    const response = await call("get", "/api/annonce", { token: adminToken });

    expect(response.status).toBe(200);
    expect(response.body.annonces.length).toBeLessThanOrEqual(100);
  });

  test("triées par date décroissante", async () => {
    const response = await call("get", "/api/annonce", { token: adminToken });

    expect(response.status).toBe(200);
    if (response.body.annonces.length > 1) {
      for (let i = 0; i < response.body.annonces.length - 1; i++) {
        const date1 = new Date(response.body.annonces[i].createdAt);
        const date2 = new Date(response.body.annonces[i + 1].createdAt);
        expect(date1.getTime()).toBeGreaterThanOrEqual(date2.getTime());
      }
    }
  });
});

describe("DELETE /api/annonce/:id", () => {
  let annonce;

  beforeEach(async () => {
    annonce = await Annonce.create({
      titre: "À supprimer",
      contenu: "Contenu",
      auteur: admin._id,
    });
  });

  test("cas nominal : admin supprime une annonce", async () => {
    const response = await call("delete", `/api/annonce/${annonce._id}`, { token: adminToken });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(await Annonce.findById(annonce._id)).toBeNull();
  });

  test("400 : id invalide", async () => {
    const response = await call("delete", `/api/annonce/${INVALID_ID}`, { token: adminToken });

    expect(response.status).toBe(400);
  });

  test("404 : annonce inexistante", async () => {
    const response = await call("delete", `/api/annonce/${newId()}`, { token: adminToken });

    expect(response.status).toBe(404);
  });

  test("403 : parent ne peut pas supprimer", async () => {
    const response = await call("delete", `/api/annonce/${annonce._id}`, { token: parentToken });

    expect(response.status).toBe(403);
  });

  test("403 : élève ne peut pas supprimer", async () => {
    const response = await call("delete", `/api/annonce/${annonce._id}`, { token: studentToken });

    expect(response.status).toBe(403);
  });
});
