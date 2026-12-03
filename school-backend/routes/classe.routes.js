const express = require("express");
const router = express.Router();
const classeController = require("../controllers/classe.controller");
const auth = require("../middlewares/auth");
const checkRole = require("../middlewares/role");
const { validate } = require("../middlewares/validate");
const { classeSchema } = require("../validators/classe.schema");

router.post("/add", auth, checkRole(["admin"]), validate(classeSchema), classeController.createClasse);
router.get("/list", auth, checkRole(["admin"]), classeController.listClasses);
router.put(
  "/update/:id",
  auth,
  checkRole(["admin"]),
  validate(classeSchema),
  classeController.updateClasse
);

router.delete(
  "/delete/:id",
  auth,
  checkRole(["admin"]),
  classeController.deleteClasse
);

router.get(
  "/:id/matieres",
  auth,
  checkRole(["admin"]),
  classeController.getMatieresParClasse
);
module.exports = router;
