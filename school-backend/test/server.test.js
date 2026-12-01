const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "test-only-jwt-secret";
}

const { app } = require("../server");

test("health endpoint reports database readiness", async (t) => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      })
  );

  const { status, body } = await new Promise((resolve, reject) => {
    http
      .get(
        {
          hostname: "127.0.0.1",
          port: server.address().port,
          path: "/api/health",
        },
        (response) => {
          let data = "";
          response.setEncoding("utf8");
          response.on("data", (chunk) => {
            data += chunk;
          });
          response.on("end", () => {
            resolve({
              status: response.statusCode,
              body: JSON.parse(data),
            });
          });
        }
      )
      .on("error", reject);
  });

  assert.equal(status, 503);
  assert.deepEqual(body, { status: "DEGRADED", database: "disconnected" });
});
