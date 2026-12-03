const express = require("express");
const router = express.Router();
const rendezVousController = require("../controllers/rendezVous.controller");
const auth = require("../middlewares/auth");
const checkRole = require("../middlewares/role");

router.post("/", auth, checkRole(["parent"]), rendezVousController.CreateRendezVous);

router.get("/", auth, checkRole(["admin"]), rendezVousController.GetRendezVous);

router.get("/parent/:id", auth, checkRole(["admin", "parent"]), rendezVousController.GetRendezVousByParent);

router.patch("/:id", auth, checkRole(["admin"]), rendezVousController.UpdateRendezVous);

module.exports = router;
