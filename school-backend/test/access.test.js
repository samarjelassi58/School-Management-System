const test = require("node:test");
const assert = require("node:assert/strict");
const { canAccessParent, canAccessStudent } = require("../utils/access");

test("parent access is limited to the authenticated parent or an admin", () => {
  assert.equal(canAccessParent({ id: "parent-1", role: "parent" }, "parent-1"), true);
  assert.equal(canAccessParent({ id: "parent-1", role: "parent" }, "parent-2"), false);
  assert.equal(canAccessParent({ id: "admin-1", role: "admin" }, "parent-2"), true);
});

test("student access is limited to the student, their parent, or an admin", () => {
  const student = { _id: "student-1", parent: "parent-1" };

  assert.equal(canAccessStudent({ id: "student-1", role: "eleve" }, student), true);
  assert.equal(canAccessStudent({ id: "student-2", role: "eleve" }, student), false);
  assert.equal(canAccessStudent({ id: "parent-1", role: "parent" }, student), true);
  assert.equal(canAccessStudent({ id: "parent-2", role: "parent" }, student), false);
  assert.equal(canAccessStudent({ id: "admin-1", role: "admin" }, student), true);
});
