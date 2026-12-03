const express = require("express");
const router = express.Router();
const resultatController = require("../controllers/resultat.controller");
const auth = require("../middlewares/auth");
const checkRole = require("../middlewares/role");
const { validate } = require("../middlewares/validate");
const { createResultatSchema, updateResultatSchema } = require("../validators/resultat.schema");

router.get(
  "/eleve/:studentId",
  auth,
  resultatController.getStudentResults
);
router.get(
  "/classe/:classId",
  auth,
  checkRole(["admin"]),
  resultatController.getClassResults
);
router.post(
  "/",
  auth,
  checkRole(["admin"]),
  validate(createResultatSchema),
  resultatController.createResult
);
router.put(
  "/:id",
  auth,
  checkRole(["admin"]),
  validate(updateResultatSchema),
  resultatController.updateResult
);
router.delete(
  "/:id",
  auth,
  checkRole(["admin"]),
  resultatController.deleteResult
);

module.exports = router;
