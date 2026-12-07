/**
 * Seed complet pour School-Management-System (base school_management).
 *
 * Usage (depuis school-backend/) :
 *   node scripts/seed-full.js            # remplit la base
 *   node scripts/seed-full.js --reset    # supprime d'abord les données créées par ce script, puis re-remplit
 *
 * Variables optionnelles :
 *   SEED_FAMILIES=70     nombre de familles (1 parent + 1 à 2 élèves chacune)
 *   SEED_PASSWORD=...    mot de passe commun des comptes générés (défaut : Seed1234!)
 *   SEED_RANDOM=42       graine du générateur aléatoire (même graine = mêmes valeurs)
 *
 * Aucune dépendance en plus de celles du backend (mongoose, bcryptjs, dotenv).
 */
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

try {
  require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
} catch (_) {
  /* dotenv absent : on utilise les variables d'environnement du shell */
}

const User = require("../models/User");
const Admin = require("../models/Admin");
const Student = require("../models/Student");
const Parent = require("../models/Parent");
const Classe = require("../models/Classe");
const Matiere = require("../models/Matiere");
const Annonce = require("../models/Annonce");
const Message = require("../models/Message");
const RendezVous = require("../models/RendezVous");
const Emploi = require("../models/Emploi");
const Absence = require("../models/Absence");
const Resultat = require("../models/Resultat");

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------
const RESET = process.argv.includes("--reset");
const FAMILIES = Number(process.env.SEED_FAMILIES) || 70;
const PASSWORD = process.env.SEED_PASSWORD || "Seed1234!";
const UPLOADS_DIR = process.env.UPLOADS_DIR || "uploads";
const LOGIN_PREFIX = "seed.";

// ---------------------------------------------------------------------------
// Aléatoire reproductible + helpers
// ---------------------------------------------------------------------------
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(Number(process.env.SEED_RANDOM) || 42);
const randInt = (min, max) => Math.floor(rand() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const chance = (p) => rand() < p;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const gauss = () => {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pad = (n, w) => String(n).padStart(w, "0");
const oid = () => new mongoose.Types.ObjectId();
const DAY = 86400000;
const HOUR = 3600000;
const NOW = Date.now();
const daysAgo = (n) => new Date(NOW - n * DAY);
const dateBetween = (from, to) =>
  new Date(from.getTime() + rand() * (to.getTime() - from.getTime()));

// ---------------------------------------------------------------------------
// Données de référence
// ---------------------------------------------------------------------------
const PRENOMS = [
  "Lucas", "Emma", "Hugo", "Léa", "Louis", "Chloé", "Jules", "Inès", "Adam", "Manon",
  "Nathan", "Camille", "Gabriel", "Sarah", "Théo", "Lina", "Rayan", "Jade", "Noah", "Yasmine",
  "Ethan", "Anaïs", "Mehdi", "Zoé", "Tom", "Nour", "Maël", "Eva", "Samy", "Lola",
];
const PRENOMS_ADULTES = [
  "Sophie", "Karim", "Nathalie", "Mohamed", "Isabelle", "Thomas", "Fatima", "Laurent", "Sandrine", "Youssef",
  "Céline", "David", "Amina", "Nicolas", "Valérie", "Samir", "Aurélie", "Julien", "Leïla", "Pierre",
];
const NOMS = [
  "Martin", "Bernard", "Dubois", "Thomas", "Robert", "Richard", "Petit", "Durand", "Leroy", "Moreau",
  "Simon", "Laurent", "Lefebvre", "Michel", "Garcia", "David", "Bertrand", "Roux", "Vincent", "Fournier",
  "Benali", "Haddad", "Trabelsi", "Ferreira", "Nguyen", "Morel", "Girard", "Andre", "Mercier", "Blanc",
];

const CLASSES_DEF = [
  { nom: "6e A", niveau: 6 },
  { nom: "6e B", niveau: 6 },
  { nom: "5e A", niveau: 5 },
  { nom: "5e B", niveau: 5 },
  { nom: "4e A", niveau: 4 },
  { nom: "3e A", niveau: 3 },
];
const AGE_PAR_NIVEAU = { 6: 11, 5: 12, 4: 13, 3: 14 };

// offset : difficulté relative de la matière (négatif = notes plus basses en moyenne)
const MATIERES_DEF = [
  { nom: "Mathématiques", coefficient: 3, chargeHoraire: 4, niveaux: [6, 5, 4, 3], offset: -1.0 },
  { nom: "Français", coefficient: 3, chargeHoraire: 5, niveaux: [6, 5, 4, 3], offset: -0.3 },
  { nom: "Anglais", coefficient: 2, chargeHoraire: 3, niveaux: [6, 5, 4, 3], offset: 0.4 },
  { nom: "Histoire-Géographie", coefficient: 2, chargeHoraire: 3, niveaux: [6, 5, 4, 3], offset: 0.0 },
  { nom: "SVT", coefficient: 1.5, chargeHoraire: 2, niveaux: [6, 5, 4, 3], offset: 0.2 },
  { nom: "Physique-Chimie", coefficient: 1.5, chargeHoraire: 2, niveaux: [5, 4, 3], offset: -0.6 },
  { nom: "EPS", coefficient: 1, chargeHoraire: 3, niveaux: [6, 5, 4, 3], offset: 1.8 },
  { nom: "Arts plastiques", coefficient: 1, chargeHoraire: 1, niveaux: [6, 5], offset: 1.5 },
];

const ANNONCES_TPL = [
  ["Rentrée scolaire", "La rentrée a eu lieu en septembre. Merci de vérifier que le carnet de liaison de votre enfant est bien rempli et signé."],
  ["Réunion parents-professeurs", "Une réunion parents-professeurs est organisée ce trimestre. Les créneaux se réservent via la rubrique rendez-vous."],
  ["Sortie pédagogique", "Une sortie pédagogique est prévue prochainement. Merci de remettre l'autorisation signée avant la date limite."],
  ["Vacances de fin d'année", "Les cours reprendront normalement à la fin des vacances. Bonnes fêtes à toutes les familles."],
  ["Conseil de classe du trimestre", "Les conseils de classe auront lieu la semaine prochaine. Les bulletins seront disponibles juste après."],
  ["Cantine : changement de menus", "Les nouveaux menus de la cantine sont disponibles à l'accueil. Pensez à signaler toute allergie à la vie scolaire."],
  ["Journée portes ouvertes", "L'établissement ouvre ses portes aux futures familles. Les élèves volontaires peuvent s'inscrire pour animer des ateliers."],
  ["Rappel : retards et absences", "Merci de prévenir la vie scolaire pour toute absence ou tout retard de votre enfant, de préférence avant 9h."],
  ["Tournoi sportif inter-classes", "Le tournoi sportif inter-classes aura lieu en fin de mois. Les équipes sont à constituer avec le professeur d'EPS."],
  ["Brevet blanc", "Un brevet blanc est organisé pour les classes de 3e. Le planning des épreuves est affiché au rez-de-chaussée."],
];
const MSG_OBJETS = [
  "Question sur les devoirs", "Absence de mon enfant", "Demande de rendez-vous", "Résultats du trimestre",
  "Changement d'adresse", "Problème de transport scolaire", "Autorisation de sortie", "Soutien en mathématiques",
];
const MSG_PARENT = [
  "Bonjour, mon enfant n'a pas bien compris l'exercice donné en classe. Pouvez-vous m'indiquer comment l'aider ?",
  "Bonjour, je souhaite avoir des précisions sur les résultats du dernier contrôle. Merci d'avance.",
  "Bonjour, mon enfant sera absent demain pour un rendez-vous médical. Je vous enverrai le justificatif.",
  "Merci pour votre réponse, je prends bonne note et je reviens vers vous si besoin.",
];
const MSG_ADMIN = [
  "Bonjour, l'exercice sera revu en classe la semaine prochaine. Votre enfant peut aussi consulter son professeur.",
  "Bonjour, nous avons bien reçu votre message. Les résultats détaillés sont disponibles dans votre espace.",
  "Bonjour, l'absence est bien notée. Merci de transmettre le justificatif à la vie scolaire.",
  "Avec plaisir, n'hésitez pas à nous recontacter si besoin.",
];
const RDV_MOTIFS = [
  "Bilan du premier trimestre", "Difficultés en mathématiques", "Orientation après la 3e",
  "Comportement en classe", "Suivi des absences", "Aménagement du travail à la maison",
];
const RDV_CRENEAUX = ["16h-17h", "16h30-17h30", "17h-18h", "18h-19h", "12h-13h"];
const RDV_PROPOSES = ["16h30-17h", "17h30-18h", "18h-18h30", "12h30-13h"];

// 1 pixel PNG transparent, pour que les chemins d'emploi du temps ne pointent pas vers un fichier absent
const PLACEHOLDER_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

// ---------------------------------------------------------------------------
// Reset ciblé : uniquement ce qui est lié aux comptes "seed.*"
// ---------------------------------------------------------------------------
async function resetSeedData() {
  const seedUsers = await User.find({ login: new RegExp("^" + LOGIN_PREFIX.replace(".", "\\.")) })
    .select("_id role classe")
    .lean();
  const ids = seedUsers.map((u) => u._id);
  const studentIds = seedUsers.filter((u) => u.role === "eleve").map((u) => u._id);
  const classIds = [...new Set(seedUsers.filter((u) => u.classe).map((u) => String(u.classe)))];

  const classes = await Classe.find({ _id: { $in: classIds } }).select("matieres").lean();
  const matiereIds = [...new Set(classes.flatMap((c) => c.matieres.map(String)))];

  await Promise.all([
    Absence.deleteMany({ ideleve: { $in: studentIds } }),
    Resultat.deleteMany({ ideleve: { $in: studentIds } }),
    Message.deleteMany({ parent: { $in: ids } }),
    RendezVous.deleteMany({ parentId: { $in: ids } }),
    Annonce.deleteMany({ auteur: { $in: ids } }),
    Emploi.deleteMany({ idClasse: { $in: classIds } }),
  ]);
  await Matiere.deleteMany({ _id: { $in: matiereIds } });
  await Classe.deleteMany({ _id: { $in: classIds } });
  await User.deleteMany({ _id: { $in: ids } });
  console.log(`Reset : ${ids.length} comptes seed.* et leurs données liées supprimés.`);
}

// ---------------------------------------------------------------------------
// Programme principal
// ---------------------------------------------------------------------------
async function main() {
  if (process.env.NODE_ENV === "production") {
    console.error("Refus : NODE_ENV=production.");
    process.exit(1);
  }
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI manquant (vérifie ton fichier .env).");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connecté à la base "${mongoose.connection.name}".`);

  if (RESET) await resetSeedData();

  const already = await User.countDocuments({ login: /^seed\./ });
  if (already > 0) {
    console.error(`${already} comptes seed.* existent déjà. Relance avec --reset pour les remplacer.`);
    await mongoose.disconnect();
    process.exit(1);
  }

  const hash = await bcrypt.hash(PASSWORD, Number(process.env.BCRYPT_ROUNDS) || 10);
  const schoolYear = new Date().getMonth() >= 8 ? new Date().getFullYear() : new Date().getFullYear() - 1;
  const schoolYearStart = new Date(Date.UTC(schoolYear, 8, 1));

  // 1. Admins ---------------------------------------------------------------
  const admins = [
    { prenom: "Claire", nom: "Dupont" },
    { prenom: "Karim", nom: "Benali" },
  ].map((a, i) => {
    const created = daysAgo(randInt(250, 330));
    return {
      _id: oid(),
      login: `${LOGIN_PREFIX}admin${pad(i + 1, 2)}`,
      nom: a.nom,
      prenom: a.prenom,
      motDePasse: hash,
      role: "admin",
      dateCreation: created,
      createdAt: created,
      updatedAt: created,
    };
  });

  // 2. Classes (ids et emplois pré-générés) ---------------------------------
  const classRows = CLASSES_DEF.map((c) => {
    const created = daysAgo(randInt(250, 330));
    return {
      niveau: c.niveau,
      emploiId: oid(),
      doc: {
        _id: oid(),
        nom: c.nom,
        matieres: [],
        enfants: [],
        dateCreation: created,
        createdAt: created,
        updatedAt: created,
      },
    };
  });
  classRows.forEach((r) => (r.doc.idEmploi = String(r.emploiId)));

  // 3. Matières, reliées aux classes dans les deux sens ---------------------
  const matiereOffset = new Map();
  const matiereDocs = MATIERES_DEF.map((m) => {
    const doc = {
      _id: oid(),
      nom: m.nom,
      coefficient: m.coefficient,
      chargeHoraire: m.chargeHoraire,
      classes: [],
    };
    matiereOffset.set(String(doc._id), m.offset);
    for (const row of classRows) {
      if (m.niveaux.includes(row.niveau)) {
        doc.classes.push(row.doc._id);
        row.doc.matieres.push(doc._id);
      }
    }
    return doc;
  });

  // 4 & 5. Parents et élèves (références pré-remplies) ----------------------
  const parentDocs = [];
  const studentDocs = [];
  const studentClass = new Map();
  const studentAbility = new Map();
  let studentNum = 0;

  for (let f = 1; f <= FAMILIES; f++) {
    const nom = pick(NOMS);
    const created = daysAgo(randInt(120, 300));
    const parent = {
      _id: oid(),
      login: `${LOGIN_PREFIX}parent${pad(f, 3)}`,
      nom,
      prenom: pick(PRENOMS_ADULTES),
      motDePasse: hash,
      role: "parent",
      dateCreation: created,
      enfants: [],
      createdAt: created,
      updatedAt: created,
    };
    const nbEnfants = chance(0.45) ? 2 : 1;
    for (let k = 0; k < nbEnfants; k++) {
      studentNum++;
      const row = pick(classRows);
      const age = AGE_PAR_NIVEAU[row.niveau];
      const birthYear = new Date().getFullYear() - age - (chance(0.5) ? 0 : 1);
      const student = {
        _id: oid(),
        login: `${LOGIN_PREFIX}eleve${pad(studentNum, 3)}`,
        nom,
        prenom: pick(PRENOMS),
        motDePasse: hash,
        role: "eleve",
        dateCreation: created,
        dateNaissance: new Date(Date.UTC(birthYear, randInt(0, 11), randInt(1, 28))),
        classe: row.doc._id,
        parent: parent._id,
        createdAt: created,
        updatedAt: created,
      };
      parent.enfants.push(student._id);
      row.doc.enfants.push(student._id);
      studentClass.set(String(student._id), row);
      studentAbility.set(String(student._id), clamp(12.5 + gauss() * 2.3, 6, 18));
      studentDocs.push(student);
    }
    parentDocs.push(parent);
  }

  // 6. Emplois du temps (un par classe) -------------------------------------
  const emploiDocs = classRows.map((row) => {
    const created = daysAgo(randInt(90, 110));
    return {
      _id: row.emploiId,
      idClasse: row.doc._id,
      image: `${UPLOADS_DIR}/seed-emploi-${row.doc.nom.toLowerCase().replace(/\s+/g, "-")}.png`,
      date: schoolYearStart,
      createdAt: created,
      updatedAt: created,
    };
  });
  const uploadsAbs = path.join(__dirname, "..", UPLOADS_DIR);
  fs.mkdirSync(uploadsAbs, { recursive: true });
  for (const e of emploiDocs) {
    fs.writeFileSync(path.join(__dirname, "..", e.image), Buffer.from(PLACEHOLDER_PNG, "base64"));
  }

  // 7. Annonces -------------------------------------------------------------
  const annonceDocs = Array.from({ length: 14 }, (_, i) => {
    const [titre, contenu] = ANNONCES_TPL[i % ANNONCES_TPL.length];
    const created = dateBetween(daysAgo(70), daysAgo(1));
    return {
      _id: oid(),
      titre,
      contenu,
      auteur: pick(admins)._id,
      classe: chance(0.6) ? null : pick(classRows).doc._id,
      createdAt: created,
      updatedAt: created,
    };
  });

  // 8. Messages (fils parent <-> admin) -------------------------------------
  const messageDocs = Array.from({ length: 28 }, () => {
    const parent = pick(parentDocs);
    const admin = pick(admins);
    const nbEchanges = randInt(1, 4);
    let t = dateBetween(daysAgo(80), daysAgo(6));
    const echanges = [];
    for (let i = 0; i < nbEchanges; i++) {
      const fromParent = i % 2 === 0;
      t = new Date(t.getTime() + randInt(1, 20) * HOUR);
      echanges.push({
        _id: oid(),
        auteur: fromParent ? parent._id : admin._id,
        role: fromParent ? "parent" : "admin",
        contenu: fromParent ? pick(MSG_PARENT) : pick(MSG_ADMIN),
        date: t,
      });
    }
    return {
      _id: oid(),
      parent: parent._id,
      objet: pick(MSG_OBJETS),
      echanges,
      lu: chance(0.6),
      createdAt: echanges[0].date,
    };
  });

  // 9. Rendez-vous ----------------------------------------------------------
  const rdvDocs = Array.from({ length: 22 }, () => {
    const parent = pick(parentDocs);
    const created = dateBetween(daysAgo(45), daysAgo(3));
    const r = rand();
    const statut = r < 0.4 ? "en_attente" : r < 0.8 ? "confirme" : "annule";
    const doc = {
      _id: oid(),
      parentId: parent._id,
      studentId: pick(parent.enfants),
      dateSouhaitee: new Date(created.getTime() + randInt(5, 25) * DAY),
      creneauSouhaite: pick(RDV_CRENEAUX),
      motif: pick(RDV_MOTIFS),
      statut,
      createdAt: created,
      updatedAt: created,
    };
    if (statut === "confirme") {
      doc.creneauPropose = pick(RDV_PROPOSES);
      doc.reponseAdmin = `Rendez-vous confirmé, créneau ${doc.creneauPropose}.`;
      doc.updatedAt = new Date(created.getTime() + randInt(1, 48) * HOUR);
    } else if (statut === "annule") {
      doc.reponseAdmin = "Rendez-vous annulé, merci de proposer un nouveau créneau.";
      doc.updatedAt = new Date(created.getTime() + randInt(1, 48) * HOUR);
    }
    return doc;
  });

  // 10 & 11. Absences et résultats ------------------------------------------
  const absenceDocs = [];
  const resultatDocs = [];
  for (const s of studentDocs) {
    const row = studentClass.get(String(s._id));
    const ability = studentAbility.get(String(s._id));
    const matieresClasse = row.doc.matieres;

    // 0 à 3 matières avec absences (moyenne ≈ 1 par élève => taux d'absence ≈ 10 % dans /api/admin/stats)
    const r = rand();
    const nbAbs = r < 0.35 ? 0 : r < 0.7 ? 1 : r < 0.9 ? 2 : 3;
    for (const mid of shuffle(matieresClasse).slice(0, nbAbs)) {
      const created = dateBetween(daysAgo(90), daysAgo(10));
      absenceDocs.push({
        _id: oid(),
        idmatiere: mid,
        ideleve: s._id,
        duree: randInt(1, 12) / 2,
        createdAt: created,
        updatedAt: dateBetween(created, daysAgo(1)),
      });
    }

    // une ligne de résultat par matière de la classe (index unique ideleve + idmatiere)
    for (const mid of matieresClasse) {
      const offset = matiereOffset.get(String(mid));
      const note = () => clamp(Math.round((ability + offset + gauss() * 2) * 2) / 2, 0, 20);
      const note1 = note();
      const note2 = note();
      resultatDocs.push({
        _id: oid(),
        idmatiere: mid,
        ideleve: s._id,
        note1,
        note2,
        moyenne: Math.round(((note1 + note2) / 2) * 100) / 100,
      });
    }
  }

  // Insertion dans l'ordre des dépendances ----------------------------------
  // insertMany ne passe pas par le hook pre-save : le mot de passe est déjà haché plus haut.
  await Admin.insertMany(admins);
  await Classe.insertMany(classRows.map((r) => r.doc));
  await Matiere.insertMany(matiereDocs);
  await Parent.insertMany(parentDocs);
  await Student.insertMany(studentDocs);
  await Emploi.insertMany(emploiDocs);
  await Annonce.insertMany(annonceDocs);
  await Message.insertMany(messageDocs);
  await RendezVous.insertMany(rdvDocs);
  if (absenceDocs.length) await Absence.insertMany(absenceDocs);
  await Resultat.insertMany(resultatDocs);

  const taux = ((absenceDocs.length / (studentDocs.length * 10)) * 100).toFixed(1);
  console.log("\nSeed terminé :");
  console.log(`  admins        ${admins.length}`);
  console.log(`  classes       ${classRows.length}`);
  console.log(`  matières      ${matiereDocs.length}`);
  console.log(`  parents       ${parentDocs.length}`);
  console.log(`  élèves        ${studentDocs.length}`);
  console.log(`  emplois       ${emploiDocs.length}`);
  console.log(`  annonces      ${annonceDocs.length}`);
  console.log(`  messages      ${messageDocs.length}`);
  console.log(`  rendez-vous   ${rdvDocs.length}`);
  console.log(`  absences      ${absenceDocs.length}  (taux affiché au dashboard ≈ ${taux}%)`);
  console.log(`  résultats     ${resultatDocs.length}`);
  console.log("\nComptes de test (mot de passe commun : " + PASSWORD + ") :");
  console.log(`  admin  ${admins[0].login}`);
  console.log(`  parent ${parentDocs[0].login}`);
  console.log(`  élève  ${studentDocs[0].login}`);

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("Erreur pendant le seed :", err);
  try {
    await mongoose.disconnect();
  } catch (_) {
    /* ignore */
  }
  process.exit(1);
});