const { body, param, query } = require("express-validator");
const validateResult = require("./validateResult");

const createTripValidators = [
  body("origin.label").trim().notEmpty().withMessage("El origen no puede estar vacío."),
  body("destination.label").trim().notEmpty().withMessage("El destino no puede estar vacío."),
  body("origin.lat").optional().isFloat().toFloat(),
  body("origin.lng").optional().isFloat().toFloat(),
  body("destination.lat").optional().isFloat().toFloat(),
  body("destination.lng").optional().isFloat().toFloat(),
  body("departureAt")
    .isISO8601().withMessage("La fecha/hora de salida no es válida.")
    .bail()
    .custom((v) => new Date(v).getTime() > Date.now())
    .withMessage("La fecha/hora de salida debe ser futura."),
  body("seatsTotal").isInt({ min: 1, max: 6 }).withMessage("Los asientos deben ser un entero entre 1 y 6.").toInt(),
  body("pricePerSeat").isFloat({ min: 0 }).withMessage("El precio debe ser mayor o igual a 0.").toFloat(),
  body("notes").optional().isLength({ max: 150 }).withMessage("Las notas no pueden superar 150 caracteres."),
  body("distanceKm").optional().isFloat({ min: 0 }).toFloat(),
  validateResult,
];

const updateTripValidators = [
  param("id").isMongoId().withMessage("Id de viaje no válido."),
  ...createTripValidators,
];

const tripIdParamValidators = [
  param("id").isMongoId().withMessage("Id de viaje no válido."),
  validateResult,
];

const updateTripStatusValidators = [
  param("id").isMongoId().withMessage("Id de viaje no válido."),
  body("status").isIn(["cancelled", "completed"]).withMessage("Estatus no permitido."),
  validateResult,
];

const searchTripValidators = [
  query("from").optional().matches(/^\d{2}:\d{2}$/).withMessage("El formato de hora 'desde' debe ser HH:mm."),
  query("to").optional().matches(/^\d{2}:\d{2}$/).withMessage("El formato de hora 'hasta' debe ser HH:mm."),
  query("radius").optional().isFloat({ min: 0 }).withMessage("El radio debe ser numérico."),
  validateResult,
];

module.exports = {
  createTripValidators,
  updateTripValidators,
  tripIdParamValidators,
  updateTripStatusValidators,
  searchTripValidators,
};
