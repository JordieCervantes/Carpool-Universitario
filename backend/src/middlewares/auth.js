const { COOKIE_NAME, verifyToken } = require("../utils/jwt");
const { fail } = require("../utils/apiResponse");

// Lee el JWT desde la cookie HttpOnly firmada (nunca desde el body ni un
// header Authorization: el Front-end no guarda el token en localStorage).
function authRequired(req, res, next) {
  const token = req.signedCookies[COOKIE_NAME];
  if (!token) {
    return fail(res, 401, "No autenticado. Inicia sesión para continuar.");
  }
  try {
    const payload = verifyToken(token);
    req.userId = payload.userId;
    next();
  } catch (err) {
    return fail(res, 401, "Sesión inválida o expirada. Inicia sesión de nuevo.");
  }
}

module.exports = { authRequired };
