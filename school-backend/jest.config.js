const minimumCoverage = { branches: 80, functions: 80, lines: 80, statements: 80 };

module.exports = {
  testEnvironment: "node",
  clearMocks: true,
  collectCoverageFrom: [
    "controllers/**/*.js",
    "middlewares/**/*.js",
    "services/**/*.js",
    "utils/**/*.js",
  ],
  coverageDirectory: "coverage",
  coverageThreshold: {
    global: minimumCoverage,
    "./controllers/": minimumCoverage,
    "./middlewares/": minimumCoverage,
    "./services/": minimumCoverage,
    "./utils/": minimumCoverage,
  },
  projects: [
    {
      displayName: "unit",
      testEnvironment: "node",
      testMatch: ["<rootDir>/tests/unit/**/*.test.js"],
      setupFiles: ["<rootDir>/tests/helpers/env.js"],
    },
    {
      displayName: "integration",
      testEnvironment: "node",
      testMatch: ["<rootDir>/tests/integration/**/*.test.js"],
      setupFiles: ["<rootDir>/tests/helpers/env.js"],
      setupFilesAfterEnv: ["<rootDir>/tests/helpers/setup-db.js"],
      testTimeout: 30000,
    },
  ],
};
