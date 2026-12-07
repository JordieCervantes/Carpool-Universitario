const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { ok, fail } = require("../utils/apiResponse");

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return fail(res, 404, "Usuario no encontrado.");
  return ok(res, user.toPrivateJSON());
});

const updateMe = asyncHandler(async (req, res) => {
  const { nombre, carrera, telefono, descripcion } = req.body;
  const user = await User.findById(req.userId);
  if (!user) return fail(res, 404, "Usuario no encontrado.");

  if (nombre !== undefined) user.nombre = nombre;
  if (carrera !== undefined) user.carrera = carrera;
  if (telefono !== undefined) user.telefono = telefono;
  if (descripcion !== undefined) user.descripcion = descripcion;

  await user.save();
  return ok(res, user.toPrivateJSON(), "Perfil actualizado correctamente.");
});

const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return fail(res, 404, "Usuario no encontrado.");
  return ok(res, user.toPublicJSON());
});

const getRatingsSummary = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return fail(res, 404, "Usuario no encontrado.");
  return ok(res, {
    asConductor: { rating: user.ratingConductor, trips: user.tripsConductor },
    asPasajero: { rating: user.ratingPasajero, trips: user.tripsPasajero },
  });
});

module.exports = { getMe, updateMe, getPublicProfile, getRatingsSummary };
