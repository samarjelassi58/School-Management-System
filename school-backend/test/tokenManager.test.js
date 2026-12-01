const test = require("node:test");
const assert = require("node:assert/strict");
const {
  addToBlacklist,
  blacklistedTokens,
  cleanExpiredTokens,
  isTokenBlacklisted,
} = require("../utils/tokenManager");

test("blacklisted tokens are accepted until their expiry and removed afterward", () => {
  const token = "test-token";
  addToBlacklist(token, Date.now() + 60_000);
  assert.equal(isTokenBlacklisted(token), true);

  addToBlacklist(token, Date.now() - 1);
  assert.equal(isTokenBlacklisted(token), false);
  assert.equal(blacklistedTokens.has(token), false);
});

test("cleanup removes expired or invalid blacklist entries", () => {
  blacklistedTokens.set("expired-token", Date.now() - 1);
  blacklistedTokens.set("invalid-expiry-token", undefined);

  cleanExpiredTokens();

  assert.equal(blacklistedTokens.has("expired-token"), false);
  assert.equal(blacklistedTokens.has("invalid-expiry-token"), false);
});
