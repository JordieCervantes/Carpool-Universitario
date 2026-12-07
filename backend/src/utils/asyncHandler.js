// Evita repetir try/catch en cada controlador: envuelve la función async
// y reenvía cualquier error a next() para que lo resuelva errorHandler.
module.exports = function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
