const express = require("express");
const router = express.Router();
const uploadController = require("../controllers/upload.controller");
const auth = require("../middlewares/auth");

router.get("/:filename", auth, uploadController.getUpload);

module.exports = router;