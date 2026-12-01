const readline = require("readline");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Admin = require("../models/Admin");

const ask = (question) =>
  new Promise((resolve) => {
    const readlineInterface = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    readlineInterface.question(question, (answer) => {
      readlineInterface.close();
      resolve(answer.trim());
    });
  });

const askHidden = (question) => {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") {
    return Promise.reject(
      new Error("La création de l'administrateur doit être lancée dans un terminal interactif.")
    );
  }

  return new Promise((resolve, reject) => {
    let value = "";
    process.stdout.write(question);
    process.stdin.setEncoding("utf8");
    process.stdin.setRawMode(true);
    process.stdin.resume();

    const finish = (error) => {
      process.stdin.removeListener("data", onData);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write("\n");

      if (error) {
        reject(error);
      } else {
        resolve(value);
      }
    };

    const onData = (input) => {
      for (const character of input) {
        if (character === "\u0003") {
          finish(new Error("Saisie annulée."));
          return;
        }

        if (character === "\r" || character === "\n") {
          finish();
          return;
        }

        if (character === "\u007f" || character === "\b") {
          value = value.slice(0, -1);
        } else if (character >= " ") {
          value += character;
        }
      }
    };

    process.stdin.on("data", onData);
  });
};

const createAdmin = async () => {
  const login = await ask("Login (minimum 6 caractères) : ");
  const nom = await ask("Nom : ");
  const prenom = await ask("Prénom : ");
  const motDePasse = await askHidden("Mot de passe (minimum 6 caractères) : ");
  const confirmation = await askHidden("Confirmer le mot de passe : ");

  if (login.length < 6 || !nom || !prenom || motDePasse.length < 6) {
    throw new Error("Les champs sont invalides ou incomplets.");
  }

  if (motDePasse !== confirmation) {
    throw new Error("Les mots de passe ne correspondent pas.");
  }

  await connectDB();

  try {
    if (await Admin.exists({})) {
      throw new Error(
        "Un administrateur existe déjà. Utilisez la route protégée pour en créer un autre."
      );
    }

    const admin = new Admin({
      login,
      nom,
      prenom,
      motDePasse,
      role: "admin",
    });

    await admin.save();
    console.log(`Premier administrateur créé pour le login "${login}".`);
  } finally {
    await mongoose.connection.close();
  }
};

createAdmin().catch((error) => {
  console.error(`Échec de création de l'administrateur : ${error.message}`);
  process.exitCode = 1;
});
