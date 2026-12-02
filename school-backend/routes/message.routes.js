const express = require("express");
const router = express.Router();
const messageController = require("../controllers/message.controller");
const auth = require("../middlewares/auth");

router.post("/", auth, messageController.CreateMessage);

router.post("/:messageId/reponse", auth, messageController.ReplyMessage);

router.get("/", auth, messageController.GetMessages);

router.patch("/:messageId/lu", auth, messageController.MarkAsRead);

module.exports = router;
