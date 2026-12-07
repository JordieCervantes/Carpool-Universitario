const { Router } = require("express");
const { authRequired } = require("../middlewares/auth");
const { listUnread, markAsRead } = require("../controllers/notificationController");
const { notificationIdParamValidators } = require("../validators/messageValidators");

const router = Router();

router.get("/unread", authRequired, listUnread);
router.put("/:id/read", authRequired, notificationIdParamValidators, markAsRead);

module.exports = router;
