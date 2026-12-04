// Matrice d'autorisation : chaque route de l'API est décrite dans le tableau ROUTES,
// puis vérifiée par une boucle (401, 403 de rôle, 403 de propriétaire, succès).
const fs = require("node:fs");
const path = require("node:path");
const request = require("supertest");
const { app } = require("../../app");
const { call, newId } = require("../helpers/http");
const Classe = require("../../models/Classe");
const Emploi = require("../../models/Emploi");
const Matiere = require("../../models/Matiere");
const { addToBlacklist } = require("../../utils/tokenManager");
const {
  createAbsence,
  createAdmin,
  createClasse,
  createMatiere,
  createParent,
  createResultat,
  createStudent,
  DEFAULT_PASSWORD,
  tokenFor,
} = require("../factories");

const uploadsDir = process.env.UPLOADS_DIR || path.join(__dirname, "..", "..", "uploads");
// PNG 1×1 valide
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);

const ADMIN = ["admin"];
const TOUS = ["admin", "eleve", "parent"];

// Vérifie récursivement qu'un objet ne contient pas de motDePasse
function assertNoPassword(obj, path = "") {
  if (obj === null || obj === undefined) return;
  if (typeof obj !== "object") return;

  for (const key in obj) {
    if (key.toLowerCase().includes("motdepass") || key.toLowerCase().includes("password")) {
      throw new Error(`Fuite détectée dans ${path}.${key} : champ sensible présent`);
    }
    if (typeof obj[key] === "object") {
      assertNoPassword(obj[key], `${path}.${key}`);
    }
  }
}

// owner : null (aucune règle de propriété), "eleve" (l'élève et son parent) ou "parent" (ce parent seulement)
// url/body reçoivent le côté testé (s) et le contexte complet (c)
const ROUTES = [
  { method: "post", template: "/api/auth/logout", roles: TOUS, owner: null, status: 200, url: () => "/api/auth/logout" },
  { method: "get", template: "/api/auth/verify", roles: TOUS, owner: null, status: 200, url: () => "/api/auth/verify" },

  {
    method: "post", template: "/api/admin/register/admin", roles: ADMIN, owner: null, status: 201,
    url: () => "/api/admin/register/admin",
    body: () => ({ login: "nouvel.admin", nom: "Admin", prenom: "Nouveau", motDePasse: "Admin123!" }),
  },
  {
    method: "post", template: "/api/admin/add", roles: ADMIN, owner: null, status: 200,
    url: () => "/api/admin/add",
    body: (s, c) => ({ parentId: s.parent._id, studentId: c.orphelin._id }),
  },
  {
    method: "get", template: "/api/admin/stats", roles: ADMIN, owner: null, status: 200,
    url: () => "/api/admin/stats",
  },

  { method: "get", template: "/api/parent/:id/enfants", roles: ["admin", "parent"], owner: "parent", status: 200, url: (s) => `/api/parent/${s.parent._id}/enfants` },
  {
    method: "post", template: "/api/parent/addParent", roles: ADMIN, owner: null, status: 201,
    url: () => "/api/parent/addParent",
    body: (s, c) => ({ login: "parent.nouveau", nom: "Durand", prenom: "Paul", motDePasse: "Parent123!", studentIds: [String(c.orphelin._id)] }),
  },
  { method: "delete", template: "/api/parent/:id/deleteParent", roles: ADMIN, owner: null, status: 200, url: (s) => `/api/parent/${s.parent._id}/deleteParent` },
  { method: "get", template: "/api/parent/getparents", roles: ADMIN, owner: null, status: 200, url: () => "/api/parent/getparents" },
  {
    method: "put", template: "/api/parent/:id/updateParent", roles: ADMIN, owner: null, status: 200,
    url: (s) => `/api/parent/${s.parent._id}/updateParent`,
    body: () => ({ nom: "Modifie" }),
  },
  {
    method: "delete", template: "/api/parent/:parentId/:studentId/enfants", roles: ADMIN, owner: null, status: 200,
    url: (s) => `/api/parent/${s.parent._id}/${s.eleve._id}/enfants`,
  },
  {
    method: "post", template: "/api/parent/:parentId/enfants", roles: ADMIN, owner: null, status: 200,
    url: (s) => `/api/parent/${s.parent._id}/enfants`,
    body: (s, c) => ({ studentIds: [String(c.orphelin._id)] }),
  },

  { method: "get", template: "/api/student/:id/getinfo", roles: TOUS, owner: "eleve", status: 200, url: (s) => `/api/student/${s.eleve._id}/getinfo` },
  { method: "get", template: "/api/student/:id", roles: TOUS, owner: "eleve", status: 200, url: (s) => `/api/student/${s.eleve._id}` },
  { method: "get", template: "/api/student/getstudents", roles: ADMIN, owner: null, status: 200, url: () => "/api/student/getstudents" },
  {
    method: "post", template: "/api/student/student", roles: ADMIN, owner: null, status: 201,
    url: () => "/api/student/student",
    body: (s) => ({ login: "eleve.nouveau", nom: "Dupont", prenom: "Jean", motDePasse: "Eleve123!", dateNaissance: "2012-04-01", classe: s.classe._id }),
  },
  {
    method: "put", template: "/api/student/:id/update", roles: ADMIN, owner: null, status: 200,
    url: (s) => `/api/student/${s.eleve._id}/update`,
    body: () => ({ nom: "Modifie" }),
  },
  { method: "delete", template: "/api/student/:id/delete", roles: ADMIN, owner: null, status: 200, url: (s, c) => `/api/student/${c.orphelin._id}/delete` },

  { method: "post", template: "/api/classe/add", roles: ADMIN, owner: null, status: 201, url: () => "/api/classe/add", body: () => ({ nom: "Nouvelle classe" }) },
  { method: "get", template: "/api/classe/list", roles: ADMIN, owner: null, status: 200, url: () => "/api/classe/list" },
  { method: "put", template: "/api/classe/update/:id", roles: ADMIN, owner: null, status: 200, url: (s) => `/api/classe/update/${s.classe._id}`, body: () => ({ nom: "Renommée" }) },
  { method: "delete", template: "/api/classe/delete/:id", roles: ADMIN, owner: null, status: 200, url: (s, c) => `/api/classe/delete/${c.classeVide._id}` },
  { method: "get", template: "/api/classe/:id/matieres", roles: ADMIN, owner: null, status: 200, url: (s) => `/api/classe/${s.classe._id}/matieres` },

  {
    method: "post", template: "/api/emploi/addEmploi", roles: ADMIN, owner: null, status: 201,
    url: () => "/api/emploi/addEmploi",
    send: (token, s, c) => {
      const req = request(app).post("/api/emploi/addEmploi");
      if (token) req.set("Authorization", `Bearer ${token}`);
      return req
        .field("idClasse", String(c.classeVide._id))
        .field("date", "2025-09-01")
        .attach("image", PNG, { filename: "emploi.png", contentType: "image/png" });
    },
  },
  { method: "delete", template: "/api/emploi/deleteEmploi/:id", roles: ADMIN, owner: null, status: 200, url: (s) => `/api/emploi/deleteEmploi/${s.emploi._id}` },
  // Les emplois du temps sont lisibles par tout utilisateur authentifié, sans règle de propriété
  { method: "get", template: "/api/emploi/getEmploi/:id", roles: TOUS, owner: null, status: 200, url: (s) => `/api/emploi/getEmploi/${s.emploi._id}` },
  { method: "get", template: "/api/emploi/getEmplois", roles: TOUS, owner: null, status: 200, url: () => "/api/emploi/getEmplois" },
  { method: "get", template: "/api/emploi/classe/:classId", roles: TOUS, owner: null, status: 200, url: (s) => `/api/emploi/classe/${s.classe._id}` },
  { method: "get", template: "/api/upload/:filename", roles: TOUS, owner: null, status: 200, url: (s) => `/api/upload/${path.basename(s.emploi.image)}` },

  { method: "get", template: "/api/matiere/getmatieres", roles: TOUS, owner: null, status: 200, url: () => "/api/matiere/getmatieres" },
  {
    method: "post", template: "/api/matiere/addmatiere", roles: ADMIN, owner: null, status: 201,
    url: () => "/api/matiere/addmatiere",
    body: (s) => ({ nom: "Physique", coefficient: 2, classes: [String(s.classe._id)] }),
  },
  { method: "delete", template: "/api/matiere/:id/deletematiere", roles: ADMIN, owner: null, status: 200, url: (s, c) => `/api/matiere/${c.matiereLibre._id}/deletematiere` },
  { method: "put", template: "/api/matiere/:id/updatematiere", roles: ADMIN, owner: null, status: 200, url: (s, c) => `/api/matiere/${s.matiere._id}/updatematiere`, body: () => ({ chargeHoraire: 50 }) },

  {
    method: "post", template: "/api/absence/addabsence", roles: ADMIN, owner: null, status: 201,
    url: () => "/api/absence/addabsence",
    body: (s) => ({ ideleve: String(s.eleve._id), idmatiere: String(s.matiere._id), duree: 1 }),
  },
  { method: "get", template: "/api/absence/getabsences", roles: ADMIN, owner: null, status: 200, url: () => "/api/absence/getabsences" },
  { method: "delete", template: "/api/absence/deleteabsence/:id", roles: ADMIN, owner: null, status: 200, url: (s) => `/api/absence/deleteabsence/${s.absence._id}` },
  {
    method: "get", template: "/api/absence/:ideleve/:idmatiere", roles: TOUS, owner: "eleve", status: 200,
    url: (s) => `/api/absence/${s.eleve._id}/${s.matiere._id}`,
  },

  { method: "get", template: "/api/resultat/eleve/:studentId", roles: TOUS, owner: "eleve", status: 200, url: (s) => `/api/resultat/eleve/${s.eleve._id}` },
  { method: "get", template: "/api/resultat/classe/:classId", roles: ADMIN, owner: null, status: 200, url: (s) => `/api/resultat/classe/${s.classe._id}` },
  {
    method: "post", template: "/api/resultat", roles: ADMIN, owner: null, status: 201,
    url: () => "/api/resultat",
    body: (s, c) => ({ studentId: String(c.orphelin._id), subjectId: String(s.matiere._id), note1: 10, note2: 12 }),
  },
  { method: "put", template: "/api/resultat/:id", roles: ADMIN, owner: null, status: 200, url: (s) => `/api/resultat/${s.resultat._id}`, body: () => ({ note1: 15 }) },
  { method: "delete", template: "/api/resultat/:id", roles: ADMIN, owner: null, status: 200, url: (s) => `/api/resultat/${s.resultat._id}` },

  { method: "post", template: "/api/annonce", roles: ADMIN, owner: null, status: 201, url: () => "/api/annonce", body: () => ({ titre: "Annonce test", contenu: "Contenu test" }) },
  { method: "get", template: "/api/annonce", roles: TOUS, owner: null, status: 200, url: () => "/api/annonce" },
  { method: "delete", template: "/api/annonce/:id", roles: ADMIN, owner: null, status: 200, url: (s, c) => `/api/annonce/${c.annonce._id}` },

  { method: "post", template: "/api/rendezVous", roles: ["parent"], owner: "parent", status: 201, url: () => "/api/rendezVous", body: (s) => ({ studentId: s.eleve._id, dateSouhaitee: new Date().toISOString(), creneauSouhaite: "Matin", motif: "Motif test" }) },
  { method: "get", template: "/api/rendezVous", roles: ADMIN, owner: null, status: 200, url: () => "/api/rendezVous" },
  { method: "get", template: "/api/rendezVous/parent/:id", roles: ["admin", "parent"], owner: "parent", status: 200, url: (s) => `/api/rendezVous/parent/${s.parent._id}` },
  { method: "patch", template: "/api/rendezVous/:id", roles: ADMIN, owner: null, status: 200, send: (token, s) => call("post", "/api/rendezVous", { token: tokenFor(s.parent), body: { studentId: s.eleve._id, dateSouhaitee: new Date().toISOString(), creneauSouhaite: "Matin", motif: "Motif test" } }).then((r) => call("patch", `/api/rendezVous/${r.body.data._id}`, { token, body: { statut: "confirme" } })) },

  { method: "post", template: "/api/message", roles: ["parent"], owner: null, status: 201, url: () => "/api/message", body: () => ({ objet: "Test", contenu: "Test message" }) },
  { method: "post", template: "/api/message/admin", roles: ADMIN, owner: null, status: 201, url: (s) => "/api/message/admin", body: (s) => ({ parentId: s.parent._id, objet: "Test admin", contenu: "Message admin" }) },
  { method: "get", template: "/api/message", roles: ["admin", "parent"], owner: null, status: 200, url: () => "/api/message" },
  { method: "post", template: "/api/message/:messageId/reponse", roles: ["admin", "parent"], owner: "parent", status: 200, url: (s) => `/api/message/${s.messageParent._id}/reponse`, body: () => ({ contenu: "Réponse" }) },
  { method: "patch", template: "/api/message/:messageId/lu", roles: ["parent"], owner: "parent", status: 200, url: (s) => `/api/message/${s.messageParent._id}/lu` },
];

// Routes volontairement publiques (aucun jeton requis)
const PUBLIQUES = [
  { method: "post", template: "/api/auth/login" },
  { method: "get", template: "/api/health" },
];

// Les cinq acteurs testés pour chaque côté : l'admin, l'élève et son parent, puis un élève et un parent étrangers
const ACTEURS = [
  { cle: "admin", role: "admin" },
  { cle: "eleve", role: "eleve" },
  { cle: "parent", role: "parent" },
  { cle: "autreEleve", role: "eleve" },
  { cle: "autreParent", role: "parent" },
];

const estProprietaire = (acteur, owner) => {
  if (acteur.cle === "admin" || owner === null) return true;
  if (owner === "eleve") return acteur.cle === "eleve" || acteur.cle === "parent";
  return acteur.cle === "parent";
};
const estAutorise = (acteur, route) => route.roles.includes(acteur.role) && estProprietaire(acteur, route.owner);

async function creerCote(nom, admin) {
  const classe = await createClasse();
  const matiere = await createMatiere({ classes: [classe._id] });
  await Classe.updateOne({ _id: classe._id }, { $push: { matieres: matiere._id } });
  const parent = await createParent();
  const eleve = await createStudent({ classe: classe._id, parent: parent._id });
  const resultat = await createResultat({ ideleve: eleve._id, idmatiere: matiere._id });
  const absence = await createAbsence({ ideleve: eleve._id, idmatiere: matiere._id });
  const emploi = await Emploi.create({ idClasse: classe._id, image: `uploads/${nom}.png`, date: new Date() });
  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.writeFileSync(path.join(uploadsDir, `${nom}.png`), PNG);
  const Message = require("../../models/Message");
  const messageParent = await Message.create({ parent: parent._id, objet: "Test", echanges: [{ auteur: parent._id, role: "parent", contenu: "Test message" }] });
  return { classe, matiere, parent, eleve, resultat, absence, emploi, messageParent };
}

async function creerContexte() {
  const admin = await createAdmin();
  const A = await creerCote("a", admin);
  const B = await creerCote("b", admin);
  const Annonce = require("../../models/Annonce");
  const annonce = await Annonce.create({ titre: "Test annonce", contenu: "Contenu test", auteur: admin._id });
  return {
    admin,
    A,
    B,
    orphelin: await createStudent({ classe: A.classe._id }),
    classeVide: await createClasse(),
    matiereLibre: await Matiere.create({ nom: `Libre ${newId()}`, coefficient: 1 }),
    annonce,
  };
}

// Renvoie les jetons des cinq acteurs pour le côté s
function jetons(c, s, autre) {
  const tous = { admin: c.admin, eleve: s.eleve, parent: s.parent, autreEleve: autre.eleve, autreParent: autre.parent };
  return Object.fromEntries(Object.entries(tous).map(([cle, user]) => [cle, tokenFor(user)]));
}

function envoyer(route, token, s, c) {
  if (route.send) return route.send(token, s, c);
  return call(route.method, route.url(s, c), { token, body: route.body?.(s, c) });
}

let c;
beforeEach(async () => {
  c = await creerContexte();
});

// Supprime les fichiers créés par la route d'envoi d'emploi du temps
let uploadsAvant;
beforeEach(() => {
  uploadsAvant = new Set(fs.existsSync(uploadsDir) ? fs.readdirSync(uploadsDir) : []);
});
afterEach(() => {
  if (!fs.existsSync(uploadsDir)) return;
  for (const fichier of fs.readdirSync(uploadsDir)) {
    if (!uploadsAvant.has(fichier)) fs.unlinkSync(path.join(uploadsDir, fichier));
  }
});

// Un seul côté suffit hors règle de propriété ; sinon on teste le côté A et le côté B (accès croisés)
const cotes = (route) => (route.owner ? ["A", "B"] : ["A"]);

describe.each(ROUTES)("$method $template", (route) => {
  test("401 sans jeton", async () => {
    const response = await envoyer(route, undefined, c.A, c);

    expect(response.status).toBe(401);
  });

  test("401 avec un jeton invalide, expiré ou révoqué", async () => {
    const valide = tokenFor(c.admin);
    addToBlacklist(valide, Date.now() + 3600000);
    const expire = tokenFor(c.admin, { expiresIn: -10 });
    const mauvaiseSignature = `${valide.split(".").slice(0, 2).join(".")}.signature-invalide`;

    for (const token of ["pas-un-jeton", mauvaiseSignature, expire, valide]) {
      const response = await envoyer(route, token, c.A, c);
      expect(response.status).toBe(401);
    }
  });

  const refus = ACTEURS.filter((acteur) => !estAutorise(acteur, route));
  (refus.length ? test : test.skip)("403 pour un rôle non autorisé ou un mauvais propriétaire", async () => {
    for (const nomCote of cotes(route)) {
      const s = c[nomCote];
      const autre = nomCote === "A" ? c.B : c.A;
      const tokens = jetons(c, s, autre);
      for (const acteur of refus) {
        const response = await envoyer(route, tokens[acteur.cle], s, c);
        const motif = route.roles.includes(acteur.role) ? "mauvais propriétaire" : "rôle non autorisé";
        expect({ acteur: acteur.cle, motif, côté: nomCote, status: response.status }).toEqual({
          acteur: acteur.cle,
          motif,
          côté: nomCote,
          status: 403,
        });
      }
    }
  });

  test(`succès (${route.status}) pour les acteurs autorisés`, async () => {
    for (const nomCote of cotes(route)) {
      const s = c[nomCote];
      const autre = nomCote === "A" ? c.B : c.A;
      const tokens = jetons(c, s, autre);
      for (const acteur of ACTEURS.filter((a) => estAutorise(a, route))) {
        const response = await envoyer(route, tokens[acteur.cle], s, c);
        expect({ acteur: acteur.cle, côté: nomCote, status: response.status }).toEqual({
          acteur: acteur.cle,
          côté: nomCote,
          status: route.status,
        });
        // Vérifier qu'aucun motDePasse n'est retourné dans la réponse
        assertNoPassword(response.body, `${route.template} (${acteur.cle})`);
      }
    }
  });
});

describe("routes publiques", () => {
  test("/api/health répond sans jeton", async () => {
    expect((await call("get", "/api/health")).status).toBe(200);
  });

  test("/api/auth/login répond sans jeton (401 pour de mauvais identifiants, pas pour l'absence de jeton)", async () => {
    const response = await call("post", "/api/auth/login", { body: { login: "inconnu", motDePasse: "x" } });

    expect([400, 401, 404]).toContain(response.status);
    expect(response.body.message).not.toMatch(/token|jeton/i);
  });

  test("/api/auth/login avec identifiants valides ne retourne pas motDePasse", async () => {
    for (const utilisateur of [c.admin, c.A.parent, c.A.eleve]) {
      const response = await call("post", "/api/auth/login", {
        body: { login: utilisateur.login, motDePasse: DEFAULT_PASSWORD },
      });

      expect(response.status).toBe(200);
      expect(response.body.user).toBeDefined();
      assertNoPassword(response.body, `/api/auth/login (${utilisateur.role})`);
    }
  });
});

describe("couverture de la matrice", () => {
  // Charge dynamiquement tous les fichiers de routes depuis le dossier routes/
  function chargerRoutesDeclarees() {
    const routesDir = path.join(__dirname, "../../routes");
    const fichiers = fs.readdirSync(routesDir).filter((f) => f.endsWith(".routes.js"));
    
    const routes = [];
    for (const fichier of fichiers) {
      const nomModule = fichier.replace(".routes.js", "");
      const prefixe = `/api/${nomModule}`;
      const router = require(`../../routes/${fichier}`);
      
      // Parcourt les couches du routeur pour extraire les chemins et méthodes
      if (router.stack) {
        for (const couche of router.stack) {
          if (couche.route) {
            for (const methode of Object.keys(couche.route.methods)) {
              const chemin = couche.route.path === "/" ? "" : couche.route.path;
              routes.push(`${methode} ${prefixe}${chemin}`);
            }
          }
        }
      }
    }
    return routes;
  }

  const routesDeclarees = chargerRoutesDeclarees();
  const routesDecrites = [...ROUTES, ...PUBLIQUES].map((route) => `${route.method} ${route.template}`);

  test("toute route déclarée dans routes/ figure dans la matrice", () => {
    const manquantes = routesDeclarees
      .filter((route) => !routesDecrites.includes(route));
    if (manquantes.length > 0) {
      console.error("Routes manquantes de la matrice ROUTES:", manquantes);
    }
    expect(manquantes).toEqual([]);
  });

  test("toute route de la matrice existe réellement (hors /api/health, déclarée dans app.js)", () => {
    const attendues = routesDecrites.filter((route) => route !== "get /api/health");
    const orphelines = attendues.filter((route) => !routesDeclarees.includes(route));
    if (orphelines.length > 0) {
      console.error("Routes décrites mais non trouvées:", orphelines);
    }
    expect(orphelines).toEqual([]);
  });

  test("aucune route n'est décrite deux fois", () => {
    const doublets = routesDecrites.filter((r) => routesDecrites.indexOf(r) !== routesDecrites.lastIndexOf(r));
    if (doublets.length > 0) {
      console.error("Routes décrites plusieurs fois:", [...new Set(doublets)]);
    }
    expect(new Set(routesDecrites).size).toBe(routesDecrites.length);
  });
});

describe("POST /api/admin/register/admin", () => {
  const body = { login: "intrus.admin", nom: "Intrus", prenom: "Admin", motDePasse: "Admin123!" };

  test("refusé sans jeton administrateur", async () => {
    expect((await call("post", "/api/admin/register/admin", { body })).status).toBe(401);

    const { A } = c;
    const response = await call("post", "/api/admin/register/admin", { token: tokenFor(A.eleve), body });
    expect(response.status).toBe(403);
  });
});
