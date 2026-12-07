const { query, param } = require("express-validator");
const validateResult = require("./validateResult");

const listMessagesValidators = [
  query("requestId").isMongoId().withMessage("Debes indicar un requestId válido."),
  validateResult,
];

const notificationIdParamValidators = [
  param("id").isMongoId().withMessage("Id de notificación no válido."),
  validateResult,
];

module.exports = { listMessagesValidators, notificationIdParamValidators };
