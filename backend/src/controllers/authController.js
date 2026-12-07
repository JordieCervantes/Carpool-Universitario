const bcrypt = require("bcryptjs");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { ok, created, fail } = require("../utils/apiResponse");
const { sendTokenCookie, clearTokenCookie } = require("../utils/jwt");

const register = asyncHandler(async (req, res) => {
  const { nombre, email, password, carrera, telefono } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return fail(res, 409, "Ese correo ya está registrado.");
  }

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const user = await User.create({ nombre, email, passwordHash, carrera, telefono });
  sendTokenCookie(res, user._id);
  return created(res, user.toPrivateJSON(), "Cuenta creada correctamente.");
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  if (!user) {
    return fail(res, 401, "Correo o contraseña incorrectos.");
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    return fail(res, 401, "Correo o contraseña incorrectos.");
  }

  sendTokenCookie(res, user._id);
  return ok(res, user.toPrivateJSON(), "Sesión iniciada.");
});

const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);
  return ok(res, null, "Sesión cerrada.");
});

module.exports = { register, login, logout };
