const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Admin = require("../../models/Admin");
const Parent = require("../../models/Parent");
const Student = require("../../models/Student");
const Classe = require("../../models/Classe");
const Matiere = require("../../models/Matiere");
const Resultat = require("../../models/Resultat");
const Absence = require("../../models/Absence");
const Message = require("../../models/Message");
const { calculateSubjectAverage } = require("../../utils/results");

const DEFAULT_PASSWORD = "MotDePasse123!";
let sequence = 0;
const next = () => ++sequence;

function userFields(prefix, role, overrides) {
  const n = next();
  return {
    login: `${prefix}_${n}_${new mongoose.Types.ObjectId().toString().slice(-6)}`,
    nom: `Nom${n}`,
    prenom: `Prenom${n}`,
    motDePasse: DEFAULT_PASSWORD,
    role,
    ...overrides,
  };
}

async function createAdmin(overrides = {}) {
  return Admin.create(userFields("admin", "admin", overrides));
}

async function createClasse(overrides = {}) {
  return Classe.create({ nom: `Classe ${next()}`, ...overrides });
}

async function createMatiere(overrides = {}) {
  return Matiere.create({
    nom: `Matiere ${next()}`,
    coefficient: 2,
    ...overrides,
  });
}

async function createParent(overrides = {}) {
  return Parent.create(userFields("parent", "parent", overrides));
}

// Crée la classe si besoin et maintient les relations parent/classe cohérentes
async function createStudent(overrides = {}) {
  const classe = overrides.classe
    ? await Classe.findById(overrides.classe)
    : await createClasse();
  const student = await Student.create({
    ...userFields("eleve", "eleve", {}),
    dateNaissance: new Date("2012-05-10"),
    ...overrides,
    classe: classe._id,
  });
  await Classe.updateOne({ _id: classe._id }, { $addToSet: { enfants: student._id } });
  if (student.parent) {
    await Parent.updateOne({ _id: student.parent }, { $addToSet: { enfants: student._id } });
  }
  return student;
}

async function createResultat(overrides = {}) {
  const ideleve = overrides.ideleve || (await createStudent())._id;
  const idmatiere = overrides.idmatiere || (await createMatiere())._id;
  const note1 = overrides.note1 ?? 12;
  const note2 = overrides.note2 ?? 14;
  return Resultat.create({
    ideleve,
    idmatiere,
    note1,
    note2,
    moyenne: calculateSubjectAverage(note1, note2),
  });
}

async function createAbsence(overrides = {}) {
  const ideleve = overrides.ideleve || (await createStudent())._id;
  const idmatiere = overrides.idmatiere || (await createMatiere())._id;
  return Absence.create({ ideleve, idmatiere, duree: 2, ...overrides });
}

async function createMessage(overrides = {}) {
  const expéditeur = overrides.expéditeur || (await createAdmin())._id;
  const destinataire = overrides.destinataire || (await createStudent())._id;
  return Message.create({
    expéditeur,
    destinataire,
    contenu: "Message de test",
    ...overrides,
  });
}

function tokenFor(user, options = {}) {
  return jwt.sign({ id: String(user._id), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "1d",
    ...options,
  });
}

const creators = { admin: createAdmin, parent: createParent, eleve: createStudent };

// Renvoie un utilisateur du rôle demandé et un jeton valide
async function createUserWithToken(role, overrides = {}) {
  const user = await creators[role](overrides);
  return { user, token: tokenFor(user) };
}

module.exports = {
  DEFAULT_PASSWORD,
  createAdmin,
  createParent,
  createStudent,
  createClasse,
  createMatiere,
  createResultat,
  createAbsence,
  createMessage,
  tokenFor,
  createUserWithToken,
};
