const { validationResult } = require("express-validator");
const { fail } = require("../utils/apiResponse");

// Se coloca al final de cada cadena de validadores. Si hay errores,
// responde 400 con un mapa { campo: mensaje } y nunca llega al controlador.
function validateResult(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = {};
  for (const e of result.array()) {
    if (!errors[e.path]) errors[e.path] = e.msg;
  }
  return fail(res, 400, "Datos inválidos", errors);
}

module.exports = validateResult;
