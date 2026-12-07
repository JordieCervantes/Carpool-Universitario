const { Router } = require("express");

const router = Router();

router.use("/auth", require("./authRoutes"));
router.use("/users", require("./userRoutes"));
router.use("/trips", require("./tripRoutes"));
router.use("/requests", require("./requestRoutes"));
router.use("/ratings", require("./ratingRoutes"));
router.use("/notifications", require("./notificationRoutes"));
router.use("/messages", require("./messageRoutes"));

module.exports = router;
