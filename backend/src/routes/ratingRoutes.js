const { Router } = require("express");
const { authRequired } = require("../middlewares/auth");
const { createRating, listRatingsForUser } = require("../controllers/ratingController");
const { createRatingValidators } = require("../validators/ratingValidators");

const router = Router();

router.post("/", authRequired, createRatingValidators, createRating);
router.get("/", authRequired, listRatingsForUser);

module.exports = router;
