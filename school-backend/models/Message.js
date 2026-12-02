const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema(
  {
    expéditeur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    destinataire: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    contenu: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 10000,
    },
    lu: {
      type: Boolean,
      default: false,
    },
    dateEnvoi: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

MessageSchema.methods.toJSON = function () {
  const obj = this.toObject();
  return obj;
};

module.exports = mongoose.model("Message", MessageSchema);
