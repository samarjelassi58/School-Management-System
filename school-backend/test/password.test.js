const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Admin = require("../models/Admin");
const Parent = require("../models/Parent");
const Student = require("../models/Student");

const models = [
  { Model: User, role: "admin" },
  { Model: Admin, role: "admin" },
  { Model: Parent, role: "parent" },
  { Model: Student, role: "eleve" },
];

for (const { Model, role } of models) {
  test(`${Model.modelName} hashes passwords before saving`, async () => {
    const user = new Model({
      login: "test_user",
      nom: "Test",
      prenom: "User",
      motDePasse: "TestPassword123",
      role,
      classe: "507f1f77bcf86cd799439011",
      dateNaissance: new Date("2000-01-01"),
    });

    await new Promise((resolve, reject) => {
      Model.schema.s.hooks.execPre("save", user, [], (error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    assert.notEqual(user.motDePasse, "TestPassword123");
    assert.equal(
      await bcrypt.compare("TestPassword123", user.motDePasse),
      true
    );
  });
}
