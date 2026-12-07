const { Router } = require("express");
const { register, login, logout } = require("../controllers/authController");
const { registerValidators, loginValidators } = require("../validators/authValidators");

const router = Router();

router.post("/register", registerValidators, register);
router.post("/login", loginValidators, login);
router.post("/logout", logout);

module.exports = router;
