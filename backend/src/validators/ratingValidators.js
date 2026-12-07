const { body } = require("express-validator");
const validateResult = require("./validateResult");

const createRatingValidators = [
  body("tripId").isMongoId().withMessage("Id de viaje no válido."),
  body("ratedUserId").isMongoId().withMessage("Id de usuario calificado no válido."),
  body("stars").isInt({ min: 1, max: 5 }).withMessage("La calificación debe ser un entero entre 1 y 5.").toInt(),
  body("comment").optional().isLength({ max: 200 }).withMessage("El comentario no puede superar 200 caracteres."),
  validateResult,
];

module.exports = { createRatingValidators };
