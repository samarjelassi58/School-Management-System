const mongoose = require("mongoose");
const crypto = require("crypto");

const RevokedTokenSchema = new mongoose.Schema(
  {
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
  },
  { timestamps: true }
);

RevokedTokenSchema.statics.hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

module.exports = mongoose.model("RevokedToken", RevokedTokenSchema);