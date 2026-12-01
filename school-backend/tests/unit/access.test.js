const { canAccessParent, canAccessStudent } = require("../../utils/access");

describe("utils/access", () => {
  test("l'accès parent est limité au parent authentifié ou à un admin", () => {
    expect(canAccessParent({ id: "parent-1", role: "parent" }, "parent-1")).toBe(true);
    expect(canAccessParent({ id: "parent-1", role: "parent" }, "parent-2")).toBe(false);
    expect(canAccessParent({ id: "admin-1", role: "admin" }, "parent-2")).toBe(true);
  });

  test("l'accès élève est limité à l'élève, à son parent ou à un admin", () => {
    const student = { _id: "student-1", parent: "parent-1" };

    expect(canAccessStudent({ id: "student-1", role: "eleve" }, student)).toBe(true);
    expect(canAccessStudent({ id: "student-2", role: "eleve" }, student)).toBe(false);
    expect(canAccessStudent({ id: "parent-1", role: "parent" }, student)).toBe(true);
    expect(canAccessStudent({ id: "parent-2", role: "parent" }, student)).toBe(false);
    expect(canAccessStudent({ id: "admin-1", role: "admin" }, student)).toBe(true);
  });
});
