const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema(
  {
    login: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 6,
    },
    nom: {
      type: String,
      required: true,

      trim: true,
      minlength: 2,
    },
    prenom: {
      type: String,
      required: true,
      trim: true,
    },
    motDePasse: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      required: true,
      enum: ["eleve", "parent", "admin"],
    },
    dateCreation: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

UserSchema.pre("save", async function () {
  if (!this.isModified("motDePasse")) return;
  this.motDePasse = await bcrypt.hash(this.motDePasse, Number(process.env.BCRYPT_ROUNDS) || 10);
});

// Transformation pour exclure motDePasse de tous les sérialisations JSON
UserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.motDePasse;
  return obj;
};

module.exports = mongoose.model("User", UserSchema);
