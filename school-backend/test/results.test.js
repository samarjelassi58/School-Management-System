const test = require("node:test");
const assert = require("node:assert/strict");
const {
  calculateGeneralAverage,
  calculateSubjectAverage,
  isValidGrade,
} = require("../utils/results");

test("subject average is the arithmetic mean rounded to two decimals", () => {
  assert.equal(calculateSubjectAverage(12, 16), 14);
  assert.equal(calculateSubjectAverage(10, 11), 10.5);
  assert.equal(calculateSubjectAverage(10, 11.01), 10.51);
});

test("grade validation accepts only numeric grades from zero to twenty", () => {
  assert.equal(isValidGrade(0), true);
  assert.equal(isValidGrade(20), true);
  assert.equal(isValidGrade("12"), false);
  assert.equal(isValidGrade(-1), false);
  assert.equal(isValidGrade(20.1), false);
});

test("general average is weighted by each subject coefficient", () => {
  const results = [
    { moyenne: 14, idmatiere: { coefficient: 2 } },
    { moyenne: 10, idmatiere: { coefficient: 1 } },
  ];

  assert.equal(calculateGeneralAverage(results), 12.67);
  assert.equal(calculateGeneralAverage([]), 0);
});
