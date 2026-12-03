const mongoose = require("mongoose");

<<<<<<< HEAD
const EchangeSchema = new mongoose.Schema(
  {
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["parent", "admin"],
      required: true,
    },
    contenu: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 2000,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

=======
>>>>>>> origin/main
const MessageSchema = new mongoose.Schema(
  {
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    objet: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
<<<<<<< HEAD
    echanges: [EchangeSchema],
=======
    contenu: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 2000,
    },
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
>>>>>>> origin/main
    lu: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

module.exports = mongoose.model("Message", MessageSchema);
