const RevokedToken = require("../models/RevokedToken");

const addToBlacklist = async (token, expiresAt) => {
  const tokenHash = RevokedToken.hashToken(token);
  const expiresAtDate = new Date(expiresAt);
  await RevokedToken.create({ tokenHash, expiresAt: expiresAtDate });
};

const isTokenBlacklisted = async (token) => {
  const tokenHash = RevokedToken.hashToken(token);
  const doc = await RevokedToken.findOne({ tokenHash });
  return !!doc;
};

module.exports = {
  addToBlacklist,
  isTokenBlacklisted,
};