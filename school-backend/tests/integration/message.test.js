const { call, newId, INVALID_ID } = require("../helpers/http");
const Message = require("../../models/Message");
const { createUserWithToken } = require("../factories");

let adminToken, parentToken, studentToken;
let admin, parent, student;

beforeEach(async () => {
  ({ user: admin, token: adminToken } = await createUserWithToken("admin"));
  ({ user: parent, token: parentToken } = await createUserWithToken("parent"));
  ({ user: student, token: studentToken } = await createUserWithToken("eleve"));
});

<<<<<<< HEAD
describe("POST /api/message/admin", () => {
  test("cas nominal : admin ouvre un fil", async () => {
    const response = await call("post", "/api/message/admin", {
      token: adminToken,
      body: {
        parentId: parent._id.toString(),
        objet: "Réunion demandée",
        contenu: "Nous vous proposons une réunion.",
      },
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message.parent._id).toBe(parent._id.toString());
    expect(response.body.message.echanges).toHaveLength(1);
    expect(response.body.message.echanges[0].role).toBe("admin");
    expect(response.body.message.echanges[0].contenu).toBe("Nous vous proposons une réunion.");
  });

  test("400 : parentId invalide", async () => {
    const response = await call("post", "/api/message/admin", {
      token: adminToken,
      body: {
        parentId: INVALID_ID,
        objet: "Objet",
        contenu: "Contenu",
      },
    });

    expect(response.status).toBe(400);
  });

  test("404 : parent inexistant", async () => {
    const response = await call("post", "/api/message/admin", {
      token: adminToken,
      body: {
        parentId: newId().toString(),
        objet: "Objet",
        contenu: "Contenu",
      },
    });

    expect(response.status).toBe(404);
  });

  test("403 : parent ne peut pas créer via /admin", async () => {
    const response = await call("post", "/api/message/admin", {
      token: parentToken,
      body: {
        parentId: parent._id.toString(),
        objet: "Objet",
        contenu: "Contenu",
      },
    });

    expect(response.status).toBe(403);
  });

  test("403 : élève ne peut pas créer via /admin", async () => {
    const response = await call("post", "/api/message/admin", {
      token: studentToken,
      body: {
        parentId: parent._id.toString(),
        objet: "Objet",
        contenu: "Contenu",
      },
    });

    expect(response.status).toBe(403);
  });

  test("401 : sans jeton", async () => {
    const response = await call("post", "/api/message/admin", {
      body: {
        parentId: parent._id.toString(),
        objet: "Objet",
        contenu: "Contenu",
      },
    });

    expect(response.status).toBe(401);
  });
});

=======
>>>>>>> origin/main
describe("POST /api/message", () => {
  test("cas nominal : parent crée un message", async () => {
    const response = await call("post", "/api/message", {
      token: parentToken,
      body: {
        objet: "Demande de réunion",
        contenu: "Je souhaiterais prendre rendez-vous pour discuter du bulletin.",
      },
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message.objet).toBe("Demande de réunion");
    expect(response.body.message.parent._id).toBe(parent._id.toString());
<<<<<<< HEAD
    expect(response.body.message.echanges).toHaveLength(1);
    expect(response.body.message.echanges[0].role).toBe("parent");
    expect(response.body.message.echanges[0].contenu).toBe("Je souhaiterais prendre rendez-vous pour discuter du bulletin.");
=======
    expect(response.body.message.auteur).toBeNull();
>>>>>>> origin/main
    expect(response.body.message.lu).toBe(false);
  });

  test("400 : objet trop court", async () => {
    const response = await call("post", "/api/message", {
      token: parentToken,
      body: { objet: "ab", contenu: "Contenu valide" },
    });

    expect(response.status).toBe(400);
  });

  test("400 : objet trop long", async () => {
    const response = await call("post", "/api/message", {
      token: parentToken,
      body: { objet: "a".repeat(121), contenu: "Contenu valide" },
    });

    expect(response.status).toBe(400);
  });

  test("400 : contenu vide", async () => {
    const response = await call("post", "/api/message", {
      token: parentToken,
      body: { objet: "Objet", contenu: "" },
    });

    expect(response.status).toBe(400);
  });

  test("400 : contenu trop long", async () => {
    const response = await call("post", "/api/message", {
      token: parentToken,
      body: { objet: "Objet", contenu: "a".repeat(2001) },
    });

    expect(response.status).toBe(400);
  });

  test("403 : élève ne peut pas créer de message", async () => {
    const response = await call("post", "/api/message", {
      token: studentToken,
      body: { objet: "Test", contenu: "Test" },
    });

    expect(response.status).toBe(403);
  });

  test("403 : admin ne peut pas créer de message", async () => {
    const response = await call("post", "/api/message", {
      token: adminToken,
      body: { objet: "Test", contenu: "Test" },
    });

    expect(response.status).toBe(403);
  });

  test("401 : sans jeton", async () => {
    const response = await call("post", "/api/message", {
      body: { objet: "Test", contenu: "Test" },
    });

    expect(response.status).toBe(401);
  });
});

describe("GET /api/message", () => {
  let msg1, msg2;

  beforeEach(async () => {
    msg1 = await Message.create({
      parent: parent._id,
      objet: "Message 1",
<<<<<<< HEAD
      echanges: [
        {
          auteur: parent._id,
          role: "parent",
          contenu: "Contenu 1",
        },
      ],
=======
      contenu: "Contenu 1",
>>>>>>> origin/main
    });
    msg2 = await Message.create({
      parent: parent._id,
      objet: "Message 2",
<<<<<<< HEAD
      echanges: [
        {
          auteur: parent._id,
          role: "parent",
          contenu: "Contenu 2",
        },
        {
          auteur: admin._id,
          role: "admin",
          contenu: "Réponse admin",
        },
      ],
=======
      contenu: "Contenu 2",
      auteur: admin._id,
>>>>>>> origin/main
    });
  });

  test("cas nominal : parent voit ses messages", async () => {
    const response = await call("get", "/api/message", {
      token: parentToken,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.messages).toHaveLength(2);
  });

  test("cas nominal : admin voit tous les messages", async () => {
    const response = await call("get", "/api/message", {
      token: adminToken,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.messages.length).toBeGreaterThanOrEqual(2);
  });

  test("403 : élève ne peut pas lister", async () => {
    const response = await call("get", "/api/message", {
      token: studentToken,
    });

    expect(response.status).toBe(403);
  });

  test("401 : sans jeton", async () => {
    const response = await call("get", "/api/message");

    expect(response.status).toBe(401);
  });
});

describe("POST /api/message/:id/reponse", () => {
  let msg;

  beforeEach(async () => {
    msg = await Message.create({
      parent: parent._id,
      objet: "Question",
<<<<<<< HEAD
      echanges: [
        {
          auteur: parent._id,
          role: "parent",
          contenu: "Contenu",
        },
      ],
=======
      contenu: "Contenu",
>>>>>>> origin/main
    });
  });

  test("cas nominal : admin répond", async () => {
    const response = await call("post", `/api/message/${msg._id}/reponse`, {
      token: adminToken,
      body: { contenu: "Voici la réponse de l'admin." },
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
<<<<<<< HEAD
    expect(response.body.message.echanges).toHaveLength(2);
    expect(response.body.message.echanges[1].role).toBe("admin");
    expect(response.body.message.echanges[1].contenu).toBe("Voici la réponse de l'admin.");
    expect(response.body.message.echanges[1].auteur._id).toBe(admin._id.toString());
  });

  test("cas nominal : parent propriétaire peut répondre", async () => {
    const response = await call("post", `/api/message/${msg._id}/reponse`, {
      token: parentToken,
      body: { contenu: "Réponse du parent" },
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message.echanges).toHaveLength(2);
    expect(response.body.message.echanges[1].role).toBe("parent");
    expect(response.body.message.echanges[1].contenu).toBe("Réponse du parent");
  });

  test("cas nominal : admin peut ajouter plusieurs réponses", async () => {
    await call("post", `/api/message/${msg._id}/reponse`, {
      token: adminToken,
      body: { contenu: "Première réponse" },
    });

    const response = await call("post", `/api/message/${msg._id}/reponse`, {
      token: adminToken,
      body: { contenu: "Deuxième réponse" },
    });

    expect(response.status).toBe(200);
    expect(response.body.message.echanges).toHaveLength(3);
=======
    expect(response.body.message.auteur._id).toBe(admin._id.toString());
    expect(response.body.message.contenu).toBe("Voici la réponse de l'admin.");
>>>>>>> origin/main
  });

  test("400 : contenu invalide", async () => {
    const response = await call("post", `/api/message/${msg._id}/reponse`, {
      token: adminToken,
      body: { contenu: "" },
    });

    expect(response.status).toBe(400);
  });

<<<<<<< HEAD
  test("403 : autre parent ne peut pas répondre", async () => {
    const anotherParent = (await createUserWithToken("parent")).token;
    const response = await call("post", `/api/message/${msg._id}/reponse`, {
      token: anotherParent,
=======
  test("400 : message déjà répondu", async () => {
    await Message.updateOne({ _id: msg._id }, { auteur: admin._id });

    const response = await call("post", `/api/message/${msg._id}/reponse`, {
      token: adminToken,
      body: { contenu: "Deuxième réponse" },
    });

    expect(response.status).toBe(400);
  });

  test("403 : parent ne peut pas répondre", async () => {
    const response = await call("post", `/api/message/${msg._id}/reponse`, {
      token: parentToken,
>>>>>>> origin/main
      body: { contenu: "Réponse" },
    });

    expect(response.status).toBe(403);
  });

  test("403 : élève ne peut pas répondre", async () => {
    const response = await call("post", `/api/message/${msg._id}/reponse`, {
      token: studentToken,
      body: { contenu: "Réponse" },
    });

    expect(response.status).toBe(403);
  });

  test("404 : message inexistant", async () => {
    const response = await call("post", `/api/message/${newId()}/reponse`, {
      token: adminToken,
      body: { contenu: "Réponse" },
    });

    expect(response.status).toBe(404);
  });

<<<<<<< HEAD
  test("400 : id invalide", async () => {
    const response = await call("post", `/api/message/${INVALID_ID}/reponse`, {
      token: adminToken,
      body: { contenu: "Réponse" },
    });

    expect(response.status).toBe(400);
  });

=======
>>>>>>> origin/main
  test("401 : sans jeton", async () => {
    const response = await call("post", `/api/message/${msg._id}/reponse`, {
      body: { contenu: "Réponse" },
    });

    expect(response.status).toBe(401);
  });
<<<<<<< HEAD

  test("premier échange reste intact après réponse", async () => {
    const msgBefore = await Message.findById(msg._id);
    const premierEchange = msgBefore.echanges[0];

    await call("post", `/api/message/${msg._id}/reponse`, {
      token: adminToken,
      body: { contenu: "Réponse" },
    });

    const msgAfter = await Message.findById(msg._id);
    expect(msgAfter.echanges[0].auteur.toString()).toBe(premierEchange.auteur.toString());
    expect(msgAfter.echanges[0].role).toBe(premierEchange.role);
    expect(msgAfter.echanges[0].contenu).toBe(premierEchange.contenu);
  });
=======
>>>>>>> origin/main
});

describe("PATCH /api/message/:id/lu", () => {
  let msg;

  beforeEach(async () => {
    msg = await Message.create({
      parent: parent._id,
      objet: "Message",
<<<<<<< HEAD
      echanges: [
        {
          auteur: parent._id,
          role: "parent",
          contenu: "Contenu",
        },
      ],
=======
      contenu: "Contenu",
>>>>>>> origin/main
    });
  });

  test("cas nominal : parent marque son message comme lu", async () => {
    const response = await call("patch", `/api/message/${msg._id}/lu`, {
      token: parentToken,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message.lu).toBe(true);
  });

  test("403 : admin ne peut pas marquer comme lu", async () => {
    const response = await call("patch", `/api/message/${msg._id}/lu`, {
      token: adminToken,
    });

    expect(response.status).toBe(403);
  });

  test("403 : parent ne peut pas marquer le message d'un autre comme lu", async () => {
    const anotherParent = (await createUserWithToken("parent")).user;

    const response = await call("patch", `/api/message/${msg._id}/lu`, {
      token: (await createUserWithToken("parent")).token,
    });

    expect(response.status).toBe(403);
  });

  test("403 : élève ne peut pas marquer comme lu", async () => {
    const response = await call("patch", `/api/message/${msg._id}/lu`, {
      token: studentToken,
    });

    expect(response.status).toBe(403);
  });

  test("404 : message inexistant", async () => {
    const response = await call("patch", `/api/message/${newId()}/lu`, {
      token: parentToken,
    });

    expect(response.status).toBe(404);
  });

<<<<<<< HEAD
  test("400 : id invalide", async () => {
    const response = await call("patch", `/api/message/${INVALID_ID}/lu`, {
      token: parentToken,
    });

    expect(response.status).toBe(400);
  });

=======
>>>>>>> origin/main
  test("401 : sans jeton", async () => {
    const response = await call("patch", `/api/message/${msg._id}/lu`);

    expect(response.status).toBe(401);
  });
});
