const { spawnSync } = require("node:child_process");
const os = require("node:os");
const path = require("node:path");

test("le serveur refuse de démarrer sans JWT_SECRET", () => {
  const env = { ...process.env };
  delete env.JWT_SECRET;
  env.MONGO_URI = "mongodb://127.0.0.1:1/test_non_utilisee";

  // cwd hors du projet : dotenv ne peut pas charger un .env local
  const result = spawnSync(process.execPath, [path.join(__dirname, "../../server.js")], {
    cwd: os.tmpdir(),
    env,
    encoding: "utf8",
    timeout: 20000,
  });

  expect(result.status).not.toBe(0);
  expect(result.stderr).toContain("JWT_SECRET");
  expect(result.stdout).not.toContain("Server running");
});
