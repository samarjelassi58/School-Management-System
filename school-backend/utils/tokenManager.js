const blacklistedTokens = new Map();

const addToBlacklist = (token, expiresAt) => {
  blacklistedTokens.set(token, expiresAt);
};

const isTokenBlacklisted = (token) => {
  const expiresAt = blacklistedTokens.get(token);
  if (expiresAt === undefined) return false;
  if (expiresAt <= Date.now()) {
    blacklistedTokens.delete(token);
    return false;
  }
  return true;
};

const cleanExpiredTokens = () => {
  const now = Date.now();
  for (const [token, expiresAt] of blacklistedTokens.entries()) {
    if (typeof expiresAt !== "number" || expiresAt <= now) {
      blacklistedTokens.delete(token);
    }
  }
};

const cleanupTimer = setInterval(cleanExpiredTokens, 3600000);
cleanupTimer.unref();

module.exports = {
  blacklistedTokens,
  addToBlacklist,
  isTokenBlacklisted,
  cleanExpiredTokens,
};
