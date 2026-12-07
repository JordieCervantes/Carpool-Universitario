const { body, param, query } = require("express-validator");
const validateResult = require("./validateResult");

const createRequestValidators = [
  body("tripId").isMongoId().withMessage("Id de viaje no válido."),
  body("seats").isInt({ min: 1 }).withMessage("Debes solicitar al menos 1 asiento.").toInt(),
  body("message").optional().isLength({ max: 140 }).withMessage("El mensaje no puede superar 140 caracteres."),
  validateResult,
];

const requestIdParamValidators = [
  param("id").isMongoId().withMessage("Id de solicitud no válido."),
  validateResult,
];

const updateRequestStatusValidators = [
  param("id").isMongoId().withMessage("Id de solicitud no válido."),
  body("status").isIn(["accepted", "rejected", "cancelled"]).withMessage("Estatus no permitido."),
  validateResult,
];

const listRequestsByTripValidators = [
  query("tripId").isMongoId().withMessage("Debes indicar un tripId válido."),
  validateResult,
];

module.exports = {
  createRequestValidators,
  requestIdParamValidators,
  updateRequestStatusValidators,
  listRequestsByTripValidators,
};
