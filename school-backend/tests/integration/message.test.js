const { call, newId, INVALID_ID } = require("../helpers/http");
const Message = require("../../models/Message");
const {
  createAdmin,
  createStudent,
  createUserWithToken,
  createMessage,
} = require("../factories");

let adminToken, studentToken;
let admin, student, anotherStudent;

beforeEach(async () => {
  ({ user: admin, token: adminToken } = await createUserWithToken("admin"));
  ({ user: student, token: studentToken } = await createUserWithToken("eleve"));
  anotherStudent = await createStudent();
});

describe("POST /api/message/send", () => {
  test("cas nominal : crée et envoie un message", async () => {
    const response = await call("post", "/api/message/send", {
      token: adminToken,
      body: {
        destinataireId: String(student._id),
        contenu: "Ceci est un message de test.",
      },
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message.contenu).toBe("Ceci est un message de test.");
    expect(response.body.message.lu).toBe(false);
    expect(String(response.body.message.expéditeur._id)).toBe(String(admin._id));
    expect(String(response.body.message.destinataire._id)).toBe(String(student._id));
  });

  test("400 : contenu manquant", async () => {
    const response = await call("post", "/api/message/send", {
      token: adminToken,
      body: { destinataireId: String(student._id), contenu: "" },
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("400 : contenu non fourni", async () => {
    const response = await call("post", "/api/message/send", {
      token: adminToken,
      body: { destinataireId: String(student._id) },
    });

    expect(response.status).toBe(400);
  });

  test("400 : destinataireId invalide", async () => {
    const response = await call("post", "/api/message/send", {
      token: adminToken,
      body: { destinataireId: INVALID_ID, contenu: "Test" },
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain("ID destinataire");
  });

  test("400 : ne peut pas envoyer à soi-même", async () => {
    const response = await call("post", "/api/message/send", {
      token: adminToken,
      body: {
        destinataireId: String(admin._id),
        contenu: "Auto-message",
      },
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain("vous-même");
  });

  test("404 : destinataire inexistant", async () => {
    const response = await call("post", "/api/message/send", {
      token: adminToken,
      body: { destinataireId: newId(), contenu: "Test" },
    });

    expect(response.status).toBe(404);
    expect(response.body.message).toContain("destinataire n'existe pas");
  });

  test("401 : sans authentification", async () => {
    const response = await call("post", "/api/message/send", {
      body: { destinataireId: String(student._id), contenu: "Test" },
    });

    expect(response.status).toBe(401);
  });
});

describe("GET /api/message/received", () => {
  test("cas nominal : récupère les messages reçus", async () => {
    await createMessage({
      expéditeur: admin._id,
      destinataire: student._id,
      contenu: "Message 1",
    });
    await createMessage({
      expéditeur: anotherStudent._id,
      destinataire: student._id,
      contenu: "Message 2",
    });
    await createMessage({
      expéditeur: admin._id,
      destinataire: anotherStudent._id,
      contenu: "Message à quelqu'un d'autre",
    });

    const response = await call("get", "/api/message/received", {
      token: studentToken,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.messages).toHaveLength(2);
    expect(response.body.pagination.total).toBe(2);
    expect(response.body.pagination.page).toBe(1);
  });

  test("pagination fonctionne correctement", async () => {
    for (let i = 0; i < 25; i++) {
      await createMessage({
        expéditeur: admin._id,
        destinataire: student._id,
        contenu: `Message ${i}`,
      });
    }

    const response1 = await call("get", "/api/message/received?page=1&limit=10", {
      token: studentToken,
    });
    const response2 = await call("get", "/api/message/received?page=2&limit=10", {
      token: studentToken,
    });

    expect(response1.body.messages).toHaveLength(10);
    expect(response2.body.messages).toHaveLength(10);
    expect(response1.body.pagination.total).toBe(25);
    expect(response1.body.pagination.pages).toBe(3);
  });

  test("401 : sans authentification", async () => {
    const response = await call("get", "/api/message/received");

    expect(response.status).toBe(401);
  });
});

describe("GET /api/message/sent", () => {
  test("cas nominal : récupère les messages envoyés", async () => {
    await createMessage({
      expéditeur: admin._id,
      destinataire: student._id,
      contenu: "Message envoyé 1",
    });
    await createMessage({
      expéditeur: admin._id,
      destinataire: anotherStudent._id,
      contenu: "Message envoyé 2",
    });
    await createMessage({
      expéditeur: student._id,
      destinataire: admin._id,
      contenu: "Message de quelqu'un d'autre",
    });

    const response = await call("get", "/api/message/sent", {
      token: adminToken,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.messages).toHaveLength(2);
    expect(response.body.pagination.total).toBe(2);
  });

  test("401 : sans authentification", async () => {
    const response = await call("get", "/api/message/sent");

    expect(response.status).toBe(401);
  });
});

describe("GET /api/message/conversation/:userId", () => {
  test("cas nominal : récupère une conversation", async () => {
    await createMessage({
      expéditeur: admin._id,
      destinataire: student._id,
      contenu: "Message 1",
    });
    await createMessage({
      expéditeur: student._id,
      destinataire: admin._id,
      contenu: "Réponse 1",
    });
    await createMessage({
      expéditeur: anotherStudent._id,
      destinataire: admin._id,
      contenu: "Autre conversation",
    });

    const response = await call("get", `/api/message/conversation/${String(student._id)}`, {
      token: adminToken,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.messages).toHaveLength(2);
    expect(response.body.pagination.total).toBe(2);
  });

  test("400 : userId invalide", async () => {
    const response = await call("get", `/api/message/conversation/${INVALID_ID}`, {
      token: adminToken,
    });

    expect(response.status).toBe(400);
  });

  test("404 : utilisateur inexistant", async () => {
    const response = await call("get", `/api/message/conversation/${newId()}`, {
      token: adminToken,
    });

    expect(response.status).toBe(404);
  });

  test("401 : sans authentification", async () => {
    const response = await call("get", `/api/message/conversation/${String(student._id)}`);

    expect(response.status).toBe(401);
  });
});

describe("PATCH /api/message/:messageId/mark-as-read", () => {
  test("cas nominal : marque le message comme lu", async () => {
    const message = await createMessage({
      expéditeur: admin._id,
      destinataire: student._id,
      contenu: "Message à lire",
      lu: false,
    });

    const response = await call(
      "patch",
      `/api/message/${String(message._id)}/mark-as-read`,
      { token: studentToken }
    );

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message.lu).toBe(true);

    const updated = await Message.findById(message._id);
    expect(updated.lu).toBe(true);
  });

  test("400 : messageId invalide", async () => {
    const response = await call(
      "patch",
      `/api/message/${INVALID_ID}/mark-as-read`,
      { token: studentToken }
    );

    expect(response.status).toBe(400);
  });

  test("404 : message inexistant", async () => {
    const response = await call(
      "patch",
      `/api/message/${newId()}/mark-as-read`,
      { token: studentToken }
    );

    expect(response.status).toBe(404);
  });

  test("403 : ne peut marquer que ses propres messages reçus", async () => {
    const message = await createMessage({
      expéditeur: admin._id,
      destinataire: student._id,
    });

    const response = await call(
      "patch",
      `/api/message/${String(message._id)}/mark-as-read`,
      { token: adminToken }
    );

    expect(response.status).toBe(403);
  });

  test("401 : sans authentification", async () => {
    const message = await createMessage({
      expéditeur: admin._id,
      destinataire: student._id,
    });

    const response = await call(
      "patch",
      `/api/message/${String(message._id)}/mark-as-read`
    );

    expect(response.status).toBe(401);
  });
});

describe("DELETE /api/message/:messageId", () => {
  test("cas nominal : supprime un message comme expéditeur", async () => {
    const message = await createMessage({
      expéditeur: admin._id,
      destinataire: student._id,
    });

    const response = await call("delete", `/api/message/${String(message._id)}`, {
      token: adminToken,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const deleted = await Message.findById(message._id);
    expect(deleted).toBeNull();
  });

  test("cas nominal : supprime un message comme destinataire", async () => {
    const message = await createMessage({
      expéditeur: admin._id,
      destinataire: student._id,
    });

    const response = await call("delete", `/api/message/${String(message._id)}`, {
      token: studentToken,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const deleted = await Message.findById(message._id);
    expect(deleted).toBeNull();
  });

  test("400 : messageId invalide", async () => {
    const response = await call("delete", `/api/message/${INVALID_ID}`, {
      token: adminToken,
    });

    expect(response.status).toBe(400);
  });

  test("404 : message inexistant", async () => {
    const response = await call("delete", `/api/message/${newId()}`, {
      token: adminToken,
    });

    expect(response.status).toBe(404);
  });

  test("403 : ne peut supprimer que ses propres messages", async () => {
    const message = await createMessage({
      expéditeur: admin._id,
      destinataire: student._id,
    });
    const thirdUser = await createStudent();
    const thirdToken = (await require("../factories").createUserWithToken("eleve", {})).token;

    const response = await call("delete", `/api/message/${String(message._id)}`, {
      token: thirdToken,
    });

    expect(response.status).toBe(403);
  });

  test("401 : sans authentification", async () => {
    const message = await createMessage({
      expéditeur: admin._id,
      destinataire: student._id,
    });

    const response = await call("delete", `/api/message/${String(message._id)}`);

    expect(response.status).toBe(401);
  });
});
