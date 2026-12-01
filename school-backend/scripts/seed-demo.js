require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Admin = require("../models/Admin");
const Parent = require("../models/Parent");
const Student = require("../models/Student");
const Classe = require("../models/Classe");
const Matiere = require("../models/Matiere");
const Absence = require("../models/Absence");
const Resultat = require("../models/Resultat");

const DEMO_ACCOUNTS = {
  admin: {
    login: "demo.admin",
    motDePasse: "DemoAdmin123!",
    nom: "Admin",
    prenom: "Demo",
  },
  student: {
    login: "demo.student",
    motDePasse: "DemoStudent123!",
    nom: "Dupont",
    prenom: "Alex",
    dateNaissance: new Date("2012-05-10T00:00:00.000Z"),
  },
  parent: {
    login: "demo.parent",
    motDePasse: "DemoParent123!",
    nom: "Dupont",
    prenom: "Camille",
  },
};

const upsertUser = async (Model, role, values) => {
  let user = await User.findOne({ login: values.login });
  if (user && user.role !== role) {
    throw new Error(
      `Le login réservé "${values.login}" existe déjà avec un autre rôle.`
    );
  }

  if (!user) user = new Model({ login: values.login });
  Object.assign(user, values, { role });
  await user.save();
  return user;
};

const upsertByName = async (Model, name, values) => {
  let record = await Model.findOne({ nom: name });
  if (!record) record = new Model({ nom: name });
  Object.assign(record, values, { nom: name });
  await record.save();
  return record;
};

const seedDemoData = async () => {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Le jeu de données de démonstration est interdit en production.");
  }

  await connectDB();
  try {
    const databaseName = mongoose.connection.name;
    const admin = await upsertUser(Admin, "admin", DEMO_ACCOUNTS.admin);
    const classe = await upsertByName(Classe, "Demo - 6e A", {});

    const matiereMaths = await upsertByName(Matiere, "Demo - Mathematiques", {
      coefficient: 2,
      classes: [classe._id],
    });
    const matiereFrancais = await upsertByName(Matiere, "Demo - Francais", {
      coefficient: 1,
      classes: [classe._id],
    });

    classe.matieres = [matiereMaths._id, matiereFrancais._id];
    await classe.save();

    const existingStudent = await Student.findOne({
      login: DEMO_ACCOUNTS.student.login,
    });
    const existingParent = await Parent.findOne({
      login: DEMO_ACCOUNTS.parent.login,
    });
    if (
      existingStudent &&
      existingStudent.parent &&
      (!existingParent || !existingStudent.parent.equals(existingParent._id))
    ) {
      throw new Error(
        "Le compte élève de démonstration est déjà associé à un autre parent."
      );
    }

    const student = await upsertUser(Student, "eleve", {
      ...DEMO_ACCOUNTS.student,
      classe: classe._id,
    });
    const parent = await upsertUser(Parent, "parent", DEMO_ACCOUNTS.parent);

    student.parent = parent._id;
    await student.save();
    await Parent.updateOne(
      { _id: parent._id },
      { $addToSet: { enfants: student._id } }
    );
    await Classe.updateOne(
      { _id: classe._id },
      { $addToSet: { enfants: student._id } }
    );

    const resultValues = {
      note1: 15,
      note2: 17,
      moyenne: 16,
    };
    let resultat = await Resultat.findOne({
      ideleve: student._id,
      idmatiere: matiereMaths._id,
    });
    if (!resultat) {
      resultat = new Resultat({
        ideleve: student._id,
        idmatiere: matiereMaths._id,
      });
    }
    Object.assign(resultat, resultValues);
    await resultat.save();

    let absence = await Absence.findOne({
      ideleve: student._id,
      idmatiere: matiereMaths._id,
    });
    if (!absence) {
      absence = new Absence({
        ideleve: student._id,
        idmatiere: matiereMaths._id,
      });
    }
    absence.duree = 2;
    await absence.save();

    console.log(`Données de démonstration prêtes dans la base "${databaseName}".`);
    console.log(`Admin : ${admin.login}`);
    console.log(`Élève : ${student.login}`);
    console.log(`Parent : ${parent.login}`);
    console.log("Les mots de passe de démonstration sont documentés dans DEMO-ACCOUNTS.md.");
  } finally {
    await mongoose.disconnect();
  }
};

seedDemoData().catch((error) => {
  console.error(`Échec du seed de démonstration : ${error.message}`);
  process.exitCode = 1;
});
