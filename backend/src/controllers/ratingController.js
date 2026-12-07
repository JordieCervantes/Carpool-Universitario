const Rating = require("../models/Rating");
const Trip = require("../models/Trip");
const Request = require("../models/Request");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { created, fail } = require("../utils/apiResponse");

// Recalcula el promedio de un usuario calificado, separando si lo
// calificaron como conductor o como pasajero según cada viaje.
async function recalcUserRatings(userId) {
  const ratings = await Rating.find({ ratedUserId: userId }).select("tripId stars");
  if (ratings.length === 0) return;

  const tripIds = ratings.map((r) => r.tripId);
  const trips = await Trip.find({ _id: { $in: tripIds } }).select("driverId");
  const driverByTrip = new Map(trips.map((t) => [String(t._id), String(t.driverId)]));

  let sumConductor = 0, countConductor = 0;
  let sumPasajero = 0, countPasajero = 0;

  for (const r of ratings) {
    const wasDriver = driverByTrip.get(String(r.tripId)) === String(userId);
    if (wasDriver) { sumConductor += r.stars; countConductor++; }
    else { sumPasajero += r.stars; countPasajero++; }
  }

  const update = {};
  if (countConductor) update.ratingConductor = Math.round((sumConductor / countConductor) * 10) / 10;
  if (countPasajero) update.ratingPasajero = Math.round((sumPasajero / countPasajero) * 10) / 10;
  if (Object.keys(update).length) await User.findByIdAndUpdate(userId, update);
}

const createRating = asyncHandler(async (req, res) => {
  const { tripId, ratedUserId, stars, comment } = req.body;

  const trip = await Trip.findById(tripId);
  if (!trip || trip.status !== "completed") {
    return fail(res, 409, "Solo puedes calificar un viaje que ya haya sido completado.");
  }

  const isDriver = String(trip.driverId) === String(req.userId);
  let isPassenger = false;
  if (!isDriver) {
    const myAccepted = await Request.findOne({ tripId, passengerId: req.userId, status: "accepted" });
    isPassenger = !!myAccepted;
  }
  if (!isDriver && !isPassenger) {
    return fail(res, 403, "Solo los participantes del viaje pueden calificarse entre sí.");
  }

  // Validamos que ratedUserId sea realmente la contraparte válida del viaje.
  if (isDriver) {
    const ratedIsPassenger = await Request.findOne({ tripId, passengerId: ratedUserId, status: "accepted" });
    if (!ratedIsPassenger) return fail(res, 403, "Ese usuario no fue pasajero aceptado en este viaje.");
  } else if (String(trip.driverId) !== String(ratedUserId)) {
    return fail(res, 403, "Solo puedes calificar al conductor de este viaje.");
  }

  // El índice único {tripId, raterId, ratedUserId} evita una segunda
  // calificación (error 11000 → 409, resuelto por el errorHandler central).
  const rating = await Rating.create({ tripId, raterId: req.userId, ratedUserId, stars, comment });

  await recalcUserRatings(ratedUserId);

  return created(res, rating, "Calificación enviada.");
});

const asyncHandler2 = require("../utils/asyncHandler");
const { ok: ok2, fail: fail2 } = require("../utils/apiResponse");

const listRatingsForUser = asyncHandler2(async (req, res) => {
  const { ratedUserId } = req.query;
  if (!ratedUserId) return fail2(res, 400, "Debes indicar ratedUserId.");
  const ratings = await Rating.find({ ratedUserId }).sort({ createdAt: -1 }).limit(20).populate("raterId", "nombre foto");
  return ok2(res, ratings);
});

module.exports = { createRating, listRatingsForUser };
