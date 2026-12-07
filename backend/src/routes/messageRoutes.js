const { Router } = require("express");
const { authRequired } = require("../middlewares/auth");
const { listMessages } = require("../controllers/messageController");
const { listMessagesValidators } = require("../validators/messageValidators");

const router = Router();

router.get("/", authRequired, listMessagesValidators, listMessages);

module.exports = router;
