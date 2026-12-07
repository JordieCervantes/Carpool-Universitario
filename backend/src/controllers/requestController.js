const Request = require("../models/Request");
const Trip = require("../models/Trip");
const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const { ok, created, fail } = require("../utils/apiResponse");

const createRequest = asyncHandler(async (req, res) => {
  const { tripId, seats, message } = req.body;

  const trip = await Trip.findById(tripId);
  if (!trip || trip.status !== "upcoming") {
    return fail(res, 404, "El viaje no existe o ya no está disponible.");
  }
  if (String(trip.driverId) === String(req.userId)) {
    return fail(res, 409, "No puedes solicitar un lugar en tu propio viaje.");
  }
  if (trip.seatsTotal - trip.seatsTaken < seats) {
    return fail(res, 409, "Ya no hay asientos suficientes para esta solicitud.");
  }

  // El índice único parcial {tripId, passengerId, status: pending|accepted}
  // en el modelo Request rechaza una segunda solicitud activa (error 11000),
  // que el errorHandler central traduce a 409.
  const request = await Request.create({ tripId, passengerId: req.userId, seats, message });

  await Notification.create({
    userId: trip.driverId,
    type: "request",
    text: `Tienes una nueva solicitud para tu viaje ${trip.origin.label} → ${trip.destination.label}.`,
  });

  return created(res, request, "Solicitud enviada.");
});

const listMyRequests = asyncHandler(async (req, res) => {
  const requests = await Request.find({ passengerId: req.userId }).sort({ createdAt: -1 });
  return ok(res, requests);
});

const listRequestsByTrip = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.query.tripId);
  if (!trip) return fail(res, 404, "El viaje no existe.");
  if (String(trip.driverId) !== String(req.userId)) {
    return fail(res, 403, "No tienes permiso sobre este recurso.");
  }
  const requests = await Request.find({ tripId: trip._id }).sort({ createdAt: -1 });
  return ok(res, requests);
});

const updateRequestStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const request = await Request.findById(req.params.id);
  if (!request) return fail(res, 404, "La solicitud no existe.");

  const trip = await Trip.findById(request.tripId);
  if (!trip) return fail(res, 404, "El viaje asociado ya no existe.");

  const isDriver = String(trip.driverId) === String(req.userId);
  const isPassenger = String(request.passengerId) === String(req.userId);

  if (status === "cancelled") {
    if (!isPassenger) return fail(res, 403, "Solo el autor de la solicitud puede cancelarla.");
    if (request.status !== "pending") return fail(res, 409, "Solo se puede cancelar una solicitud pendiente.");
    request.status = "cancelled";
    await request.save();
    return ok(res, { request }, "Solicitud cancelada.");
  }

  if (!isDriver) return fail(res, 403, "Solo el conductor del viaje puede aceptar o rechazar solicitudes.");
  if (request.status !== "pending") return fail(res, 409, "Esta solicitud ya fue respondida.");

  if (status === "rejected") {
    request.status = "rejected";
    await request.save();
    await Notification.create({
      userId: request.passengerId,
      type: "rejected",
      text: `Tu solicitud para el viaje ${trip.origin.label} → ${trip.destination.label} fue rechazada.`,
    });
    return ok(res, { request }, "Solicitud rechazada.");
  }

  // status === "accepted": dos actualizaciones atómicas encadenadas para
  // cubrir las dos condiciones de carrera posibles:
  //   1) que la MISMA solicitud se acepte dos veces (doble clic, dos
  //      pestañas) — se resuelve con un findOneAndUpdate condicionado a
  //      que la solicitud siga "pending" (en vez del lectura+escritura
  //      anterior, que no era atómico).
  //   2) que dos solicitudes distintas peleen por los últimos asientos
  //      — se resuelve con el findOneAndUpdate + $expr sobre el viaje.
  // Si el paso 2 falla después de haber confirmado el paso 1, se revierte
  // la solicitud a "pending" para no dejarla marcada como aceptada sin
  // haber reservado el asiento.
  const acceptedRequest = await Request.findOneAndUpdate(
    { _id: request._id, status: "pending" },
    { status: "accepted" },
    { new: true }
  );
  if (!acceptedRequest) {
    return fail(res, 409, "Esta solicitud ya fue respondida.");
  }

  const updatedTrip = await Trip.findOneAndUpdate(
    {
      _id: trip._id,
      $expr: { $lte: [{ $add: ["$seatsTaken", request.seats] }, "$seatsTotal"] },
    },
    { $inc: { seatsTaken: request.seats } },
    { new: true }
  );
  if (!updatedTrip) {
    await Request.findByIdAndUpdate(acceptedRequest._id, { status: "pending" });
    return fail(res, 409, "Ya no hay asientos suficientes para aceptar esta solicitud.");
  }

  await Notification.create({
    userId: request.passengerId,
    type: "accepted",
    text: `Tu solicitud para el viaje ${trip.origin.label} → ${trip.destination.label} fue aceptada. Ya puedes chatear con el conductor.`,
  });

  return ok(
    res,
    { request: acceptedRequest, remainingSeats: updatedTrip.seatsTotal - updatedTrip.seatsTaken },
    "Solicitud aceptada."
  );
});

module.exports = { createRequest, listMyRequests, listRequestsByTrip, updateRequestStatus };
