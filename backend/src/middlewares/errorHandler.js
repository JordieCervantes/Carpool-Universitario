const { fail } = require("../utils/apiResponse");

function notFound(req, res) {
  return fail(res, 404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`);
}

// Middleware centralizado: toda la app responde errores con el mismo
// formato JSON y nunca expone stacks ni secretos al cliente.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error("[error]", err);

  // Documento duplicado (índice único de Mongo), p. ej. email repetido
  // o una segunda calificación/solicitud activa para el mismo viaje.
  if (err.code === 11000) {
    return fail(res, 409, "Ya existe un registro con esos datos (duplicado).");
  }

  // Validación de esquema de Mongoose
  if (err.name === "ValidationError") {
    const errors = {};
    for (const field in err.errors) {
      errors[field] = err.errors[field].message;
    }
    return fail(res, 400, "Datos inválidos", errors);
  }

  // ObjectId con formato incorrecto
  if (err.name === "CastError") {
    return fail(res, 400, `El valor de "${err.path}" no es válido.`);
  }

  const status = err.status || 500;
  const message = status === 500 ? "Error interno del servidor" : err.message;
  return fail(res, status, message);
}

module.exports = { notFound, errorHandler };
