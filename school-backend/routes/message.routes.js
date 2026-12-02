const express = require("express");
const router = express.Router();
const messageController = require("../controllers/message.controller");
const auth = require("../middlewares/auth");

router.post("/send", auth, messageController.SendMessage);

router.get("/received", auth, messageController.GetReceivedMessages);

router.get("/sent", auth, messageController.GetSentMessages);

router.get("/conversation/:userId", auth, messageController.GetConversation);

router.patch("/:messageId/mark-as-read", auth, messageController.MarkAsRead);

router.delete("/:messageId", auth, messageController.DeleteMessage);

module.exports = router;
