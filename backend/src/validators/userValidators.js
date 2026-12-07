const { body, param } = require("express-validator");
const validateResult = require("./validateResult");

const updateMeValidators = [
  body("nombre").optional().trim().isLength({ min: 3, max: 80 }).withMessage("El nombre debe tener entre 3 y 80 caracteres."),
  body("carrera").optional().trim().notEmpty().withMessage("La carrera no puede estar vacía."),
  body("telefono").optional().trim().matches(/^[0-9 ]{10,14}$/).withMessage("El teléfono debe tener 10 dígitos."),
  body("descripcion").optional().isLength({ max: 200 }).withMessage("La descripción no puede superar 200 caracteres."),
  validateResult,
];

const userIdParamValidators = [
  param("id").isMongoId().withMessage("Id de usuario no válido."),
  validateResult,
];

module.exports = { updateMeValidators, userIdParamValidators };
