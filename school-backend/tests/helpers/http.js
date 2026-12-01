const request = require("supertest");
const mongoose = require("mongoose");
const { app } = require("../../app");

// Envoie une requête JSON, avec jeton Bearer optionnel
function call(method, url, { token, body } = {}) {
  const req = request(app)[method](url);
  if (token) req.set("Authorization", `Bearer ${token}`);
  return body === undefined ? req : req.send(body);
}

const newId = () => new mongoose.Types.ObjectId().toString();

module.exports = { call, newId, INVALID_ID: "pas-un-objectid" };
