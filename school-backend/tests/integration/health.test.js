const request = require("supertest");
const { app } = require("../../app");

test("GET /api/health renvoie 200 OK quand la base est connectée", async () => {
  const response = await request(app).get("/api/health");

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ status: "OK", database: "connected" });
});
