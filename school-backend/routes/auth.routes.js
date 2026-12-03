const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const auth = require("../middlewares/auth");
const { validate } = require("../middlewares/validate");
const { loginSchema } = require("../validators/auth.schema");

router.post("/login", validate(loginSchema), authController.login);
router.post("/logout", auth, authController.logout);

router.get("/verify", auth, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

module.exports = router;
