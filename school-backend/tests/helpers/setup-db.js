const { connectTestDb, clearTestDb, closeTestDb } = require("./db");

// Les modèles doivent être enregistrés avant la création des index
require("../../models/User");
require("../../models/Admin");
require("../../models/Parent");
require("../../models/Student");
require("../../models/Classe");
require("../../models/Matiere");
require("../../models/Resultat");
require("../../models/Absence");
require("../../models/Emploi");
require("../../models/Message");

beforeAll(connectTestDb);
afterEach(clearTestDb);
afterAll(closeTestDb);
