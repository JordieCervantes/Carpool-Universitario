const { fail } = require("../utils/apiResponse");

/**
 * Verifica que req.userId sea el dueño del documento antes de permitir
 * editar/cancelar/aceptar. No hay un rol "admin": la autorización es
 * siempre por relación (ownership) con el recurso.
 *
 * @param {import('mongoose').Model} Model
 * @param {string} ownerField  campo del documento que contiene el ObjectId dueño
 * @param {string} paramName   nombre del param de ruta con el id del documento (default "id")
 */
function ownsResource(Model, ownerField, paramName = "id") {
  return async function (req, res, next) {
    try {
      const doc = await Model.findById(req.params[paramName]);
      if (!doc) {
        return fail(res, 404, "El recurso solicitado no existe.");
      }
      if (String(doc[ownerField]) !== String(req.userId)) {
        return fail(res, 403, "No tienes permiso sobre este recurso.");
      }
      req.resource = doc;
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { ownsResource };
