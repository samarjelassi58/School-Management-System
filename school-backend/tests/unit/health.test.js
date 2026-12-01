const request = require("supertest");
const { app } = require("../../app");

// Projet « unit » : aucune connexion MongoDB n'est ouverte
test("GET /api/health renvoie 503 DEGRADED quand la base est déconnectée", async () => {
  const response = await request(app).get("/api/health");

  expect(response.status).toBe(503);
  expect(response.body).toEqual({ status: "DEGRADED", database: "disconnected" });
});
