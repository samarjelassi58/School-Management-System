const roundToTwoDecimals = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const isValidGrade = (grade) =>
  typeof grade === "number" &&
  Number.isFinite(grade) &&
  grade >= 0 &&
  grade <= 20;

const calculateSubjectAverage = (note1, note2) =>
  roundToTwoDecimals((note1 + note2) / 2);

const calculateGeneralAverage = (results) => {
  const weightedResults = results.filter(
    (result) =>
      Number.isFinite(result.moyenne) &&
      Number.isFinite(result.idmatiere?.coefficient) &&
      result.idmatiere.coefficient > 0
  );
  const totalCoefficient = weightedResults.reduce(
    (total, result) => total + result.idmatiere.coefficient,
    0
  );

  if (totalCoefficient === 0) return 0;

  const weightedTotal = weightedResults.reduce(
    (total, result) =>
      total + result.moyenne * result.idmatiere.coefficient,
    0
  );

  return roundToTwoDecimals(weightedTotal / totalCoefficient);
};

module.exports = {
  calculateGeneralAverage,
  calculateSubjectAverage,
  isValidGrade,
};
