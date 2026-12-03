const express = require("express");
const router = express.Router();
const absenceController = require("../controllers/absence.controller");
const auth = require("../middlewares/auth");
const checkRole = require("../middlewares/role");
const { validate } = require("../middlewares/validate");
const { ajouterAbsenceSchema } = require("../validators/absence.schema");

router.post(
  "/addabsence",
  auth,
  checkRole(["admin"]),
  validate(ajouterAbsenceSchema),
  absenceController.ajouterAbsence
);
router.get(
  "/getabsences",
  auth,
  checkRole(["admin"]),
  absenceController.listerAbsences
);
router.delete(
  "/deleteabsence/:id",
  auth,
  checkRole(["admin"]),
  absenceController.supprimerAbsence
);
router.get(
  "/:ideleve/:idmatiere",
  auth,
  absenceController.getAbsencePourEleveEtMatiere
);

module.exports = router;
