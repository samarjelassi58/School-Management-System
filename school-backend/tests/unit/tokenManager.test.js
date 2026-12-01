const {
  addToBlacklist,
  blacklistedTokens,
  cleanExpiredTokens,
  isTokenBlacklisted,
} = require("../../utils/tokenManager");

describe("utils/tokenManager", () => {
  test("un jeton révoqué est refusé jusqu'à son expiration puis retiré", () => {
    const token = "test-token";
    addToBlacklist(token, Date.now() + 60_000);
    expect(isTokenBlacklisted(token)).toBe(true);

    addToBlacklist(token, Date.now() - 1);
    expect(isTokenBlacklisted(token)).toBe(false);
    expect(blacklistedTokens.has(token)).toBe(false);
  });

  test("le nettoyage supprime les entrées expirées ou invalides", () => {
    blacklistedTokens.set("expired-token", Date.now() - 1);
    blacklistedTokens.set("invalid-expiry-token", undefined);

    cleanExpiredTokens();

    expect(blacklistedTokens.has("expired-token")).toBe(false);
    expect(blacklistedTokens.has("invalid-expiry-token")).toBe(false);
  });

  test("un jeton non révoqué n'est pas signalé", () => {
    expect(isTokenBlacklisted("jamais-vu")).toBe(false);
  });

  test("le nettoyage conserve les jetons encore valides", () => {
    blacklistedTokens.set("encore-valide", Date.now() + 60_000);

    cleanExpiredTokens();

    expect(isTokenBlacklisted("encore-valide")).toBe(true);
  });
});
