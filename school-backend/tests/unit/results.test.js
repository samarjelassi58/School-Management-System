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

  test("une seule matière : la moyenne générale égale la moyenne de la matière", () => {
    expect(calculateGeneralAverage([{ moyenne: 13.5, idmatiere: { coefficient: 4 } }])).toBe(13.5);
  });

  test("plusieurs matières avec les coefficients 2 et 3", () => {
    const results = [
      { moyenne: 14, idmatiere: { coefficient: 2 } },
      { moyenne: 10, idmatiere: { coefficient: 3 } },
    ];

    // (14 × 2 + 10 × 3) / 5 = 11,6
    expect(calculateGeneralAverage(results)).toBe(11.6);
  });

  test("les bornes 0 et 20 sont conservées", () => {
    expect(calculateSubjectAverage(0, 0)).toBe(0);
    expect(calculateSubjectAverage(20, 20)).toBe(20);
    expect(
      calculateGeneralAverage([
        { moyenne: 0, idmatiere: { coefficient: 1 } },
        { moyenne: 20, idmatiere: { coefficient: 1 } },
      ])
    ).toBe(10);
  });

  test("les résultats sans coefficient valide sont ignorés", () => {
    const results = [
      { moyenne: 16, idmatiere: { coefficient: 0 } },
      { moyenne: 16, idmatiere: null },
      { moyenne: Number.NaN, idmatiere: { coefficient: 2 } },
    ];

    expect(calculateGeneralAverage(results)).toBe(0);
  });

  test.each([
    ["NaN", Number.NaN],
    ["Infinity", Infinity],
    ["null", null],
    ["undefined", undefined],
    ["chaîne vide", ""],
    ["objet", {}],
    ["booléen", true],
  ])("une note non numérique ou manquante est refusée (%s)", (_nom, valeur) => {
    expect(isValidGrade(valeur)).toBe(false);
  });

  test("les notes aux bornes et décimales sont acceptées", () => {
    expect(isValidGrade(0.5)).toBe(true);
    expect(isValidGrade(19.99)).toBe(true);
  });
});
