const Trip = require("../models/Trip");
const Request = require("../models/Request");
const User = require("../models/User");
const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const { ok, created, fail } = require("../utils/apiResponse");
const { haversineKm } = require("../utils/geo");

const DEFAULT_TZ = process.env.APP_TIMEZONE || "America/Mexico_City";

// Hora local (HH:mm) de una fecha en una zona horaria IANA. El servidor corre en UTC,
// por lo que el filtro por horario debe evaluarse en la zona del usuario, no en la del servidor.
function localHHmm(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const h = parts.find((p) => p.type === "hour").value;
  const m = parts.find((p) => p.type === "minute").value;
  return `${h}:${m}`;
}

function resolveTimeZone(tz) {
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: tz });
    return tz;
  } catch (_) {
    return DEFAULT_TZ;
  }
}

const createTrip = asyncHandler(async (req, res) => {
  const { origin, destination, departureAt, seatsTotal, pricePerSeat, notes, distanceKm } = req.body;
  const trip = await Trip.create({
    driverId: req.userId,
    origin,
    destination,
    departureAt,
    seatsTotal,
    pricePerSeat,
    notes,
    distanceKm,
  });
  return created(res, trip, "Viaje publicado correctamente.");
});

const listMyTrips = asyncHandler(async (req, res) => {
  const { role = "driver", status } = req.query;

  if (role === "passenger") {
    const filter = { passengerId: req.userId };
    if (status) filter.status = status;
    const myRequests = await Request.find({
      passengerId: req.userId,
      status: { $in: ["pending", "accepted"] },
    }).select("tripId status");
    const tripIds = myRequests.map((r) => r.tripId);
    const tripFilter = { _id: { $in: tripIds } };
    if (status) tripFilter.status = status;
    const trips = await Trip.find(tripFilter).sort({ departureAt: 1 });
    return ok(res, trips);
  }

  const filter = { driverId: req.userId };
  if (status) filter.status = status;
  const trips = await Trip.find(filter).sort({ departureAt: 1 });
  return ok(res, trips);
});

const getTripById = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.params.id);
  if (!trip) return fail(res, 404, "El viaje no existe.");

  const driver = await User.findById(trip.driverId);
  return ok(res, { trip, driver: driver ? driver.toPublicJSON() : null });
});

const updateTrip = asyncHandler(async (req, res) => {
  const trip = req.resource; // inyectado por ownsResource
  if (trip.seatsTaken > 0) {
    return fail(res, 409, "No puedes editar un viaje que ya tiene pasajeros aceptados; solo puedes cancelarlo.");
  }
  const { origin, destination, departureAt, seatsTotal, pricePerSeat, notes, distanceKm } = req.body;
  Object.assign(trip, { origin, destination, departureAt, seatsTotal, pricePerSeat, notes, distanceKm });
  await trip.save();
  return ok(res, trip, "Viaje actualizado correctamente.");
});

const updateTripStatus = asyncHandler(async (req, res) => {
  const trip = req.resource;
  const { status } = req.body;

  if (trip.status !== "upcoming" && trip.status !== "ongoing") {
    return fail(res, 409, `El viaje ya está en estatus "${trip.status}".`);
  }

  trip.status = status;
  await trip.save();

  if (status === "cancelled") {
    const accepted = await Request.find({ tripId: trip._id, status: "accepted" });
    // Las solicitudes aceptadas de un viaje cancelado dejan de estar
    // "accepted": así checkChatAccess (que exige status === "accepted")
    // cierra automáticamente el chat de cada una, sin reglas adicionales.
    await Request.updateMany({ tripId: trip._id, status: "accepted" }, { status: "cancelled" });
    await Promise.all(
      accepted.map((r) =>
        Notification.create({
          userId: r.passengerId,
          type: "cancelled",
          text: `El conductor canceló el viaje ${trip.origin.label} → ${trip.destination.label}. El chat de esta solicitud ya no está disponible.`,
        })
      )
    );
  }

  if (status === "completed") {
    trip.completedAt = new Date();
    await trip.save();
    await User.findByIdAndUpdate(trip.driverId, { $inc: { tripsConductor: 1 } });
    const accepted = await Request.find({ tripId: trip._id, status: "accepted" });
    await Promise.all(
      accepted.map((r) => User.findByIdAndUpdate(r.passengerId, { $inc: { tripsPasajero: 1 } }))
    );
  }

  return ok(res, trip, `Viaje marcado como ${status}.`);
});

const searchTrips = asyncHandler(async (req, res) => {
  const { origin, dest, from, to, radius, lat, lng, tz } = req.query;
  const timeZone = tz ? resolveTimeZone(tz) : DEFAULT_TZ;

  const filter = {
    status: "upcoming",
    driverId: { $ne: req.userId },
    $expr: { $lt: ["$seatsTaken", "$seatsTotal"] },
  };
  if (origin) filter["origin.label"] = new RegExp(origin, "i");
  if (dest) filter["destination.label"] = new RegExp(dest, "i");

  let trips = await Trip.find(filter).sort({ departureAt: 1 });

  if (from || to) {
    trips = trips.filter((t) => {
      const hhmm = localHHmm(new Date(t.departureAt), timeZone);
      if (from && hhmm < from) return false;
      if (to && hhmm > to) return false;
      return true;
    });
  }

  if (radius && lat && lng) {
    const r = Number(radius);
    trips = trips.filter((t) => {
      if (t.origin.lat == null || t.origin.lng == null) return true;
      return haversineKm(Number(lat), Number(lng), t.origin.lat, t.origin.lng) <= r;
    });
  }

  return ok(res, trips);
});

const tripHistory = asyncHandler(async (req, res) => {
  const { role, from, to } = req.query;
  const dateFilter = {};
  if (from) dateFilter.$gte = new Date(from);
  if (to) dateFilter.$lte = new Date(to);

  let tripIds = null;
  if (role === "passenger") {
    const reqs = await Request.find({ passengerId: req.userId, status: "accepted" }).select("tripId");
    tripIds = reqs.map((r) => r.tripId);
  }

  const filter = { status: "completed" };
  if (Object.keys(dateFilter).length) filter.departureAt = dateFilter;

  if (role === "driver") {
    filter.driverId = req.userId;
  } else if (role === "passenger") {
    filter._id = { $in: tripIds };
  } else {
    const reqs = await Request.find({ passengerId: req.userId, status: "accepted" }).select("tripId");
    filter.$or = [{ driverId: req.userId }, { _id: { $in: reqs.map((r) => r.tripId) } }];
  }

  const trips = await Trip.find(filter).sort({ departureAt: -1 });
  return ok(res, trips);
});

module.exports = {
  createTrip,
  listMyTrips,
  getTripById,
  updateTrip,
  updateTripStatus,
  searchTrips,
  tripHistory,
};
