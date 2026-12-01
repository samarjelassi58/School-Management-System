const config = require("./jest.config");

module.exports = {
  ...config,
  reporters: [
    "default",
    ["jest-html-reporters", {
      publicPath: "./reports/api",
      filename: "index.html",
      pageTitle: "Résultats des tests API",
      expand: true,
      inlineSource: true,
      openReport: false,
    }],
  ],
};
