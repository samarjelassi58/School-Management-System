const express = require("express");
const router = express.Router();
const annonceController = require("../controllers/annonce.controller");
const auth = require("../middlewares/auth");
const checkRole = require("../middlewares/role");

router.post(
  "/",
  auth,
  checkRole(["admin"]),
  annonceController.CreateAnnonce
);

router.get(
  "/",
  auth,
  annonceController.GetAnnonces
);

router.delete(
  "/:id",
  auth,
  checkRole(["admin"]),
  annonceController.DeleteAnnonce
);

module.exports = router;
