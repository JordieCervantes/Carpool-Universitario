const { body } = require("express-validator");
const validateResult = require("./validateResult");
const { INSTITUTIONAL_DOMAIN } = require("../models/User");

const registerValidators = [
  body("nombre").trim().isLength({ min: 3, max: 80 }).withMessage("El nombre debe tener entre 3 y 80 caracteres."),
  body("email")
    .trim()
    .isEmail().withMessage("Correo no válido.")
    .bail()
    .custom((v) => v.toLowerCase().endsWith(INSTITUTIONAL_DOMAIN))
    .withMessage(`Debes usar tu correo institucional (${INSTITUTIONAL_DOMAIN}).`),
  body("password").isLength({ min: 8 }).withMessage("La contraseña debe tener al menos 8 caracteres."),
  body("carrera").trim().notEmpty().withMessage("La carrera es obligatoria."),
  validateResult,
];

const loginValidators = [
  body("email").trim().isEmail().withMessage("Correo no válido."),
  body("password").notEmpty().withMessage("La contraseña es obligatoria."),
  validateResult,
];

module.exports = { registerValidators, loginValidators };
