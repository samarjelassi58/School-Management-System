const {
  calculateGeneralAverage,
  calculateSubjectAverage,
  isValidGrade,
} = require("../../utils/results");

describe("utils/results", () => {
  test("la moyenne d'une matière est la moyenne arithmétique arrondie à 2 décimales", () => {
    expect(calculateSubjectAverage(12, 16)).toBe(14);
    expect(calculateSubjectAverage(10, 11)).toBe(10.5);
    expect(calculateSubjectAverage(10, 11.01)).toBe(10.51);
  });

  test("la validation n'accepte que des notes numériques de 0 à 20", () => {
    expect(isValidGrade(0)).toBe(true);
    expect(isValidGrade(20)).toBe(true);
    expect(isValidGrade("12")).toBe(false);
    expect(isValidGrade(-1)).toBe(false);
    expect(isValidGrade(20.1)).toBe(false);
  });

  test("la moyenne générale est pondérée par le coefficient de chaque matière", () => {
    const results = [
      { moyenne: 14, idmatiere: { coefficient: 2 } },
      { moyenne: 10, idmatiere: { coefficient: 1 } },
    ];

    expect(calculateGeneralAverage(results)).toBe(12.67);
    expect(calculateGeneralAverage([])).toBe(0);
  });
});
