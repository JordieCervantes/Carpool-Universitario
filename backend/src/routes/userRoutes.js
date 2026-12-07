const { Router } = require("express");
const { authRequired } = require("../middlewares/auth");
const { getMe, updateMe, getPublicProfile, getRatingsSummary } = require("../controllers/userController");
const { updateMeValidators, userIdParamValidators } = require("../validators/userValidators");

const router = Router();

router.get("/me", authRequired, getMe);
router.put("/me", authRequired, updateMeValidators, updateMe);
router.get("/:id", authRequired, userIdParamValidators, getPublicProfile);
router.get("/:id/ratings/summary", authRequired, userIdParamValidators, getRatingsSummary);

module.exports = router;
