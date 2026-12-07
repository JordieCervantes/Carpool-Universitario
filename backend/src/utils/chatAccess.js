const Request = require("../models/Request");
const Trip = require("../models/Trip");

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Verifica que userId sea uno de los dos participantes (conductor o
 * pasajero) de una solicitud aceptada, y que el chat no se haya
 * cerrado 24h después de que el viaje pasó a "completed".
 * Devuelve { allowed, reason, request, trip }.
 */
async function checkChatAccess(requestId, userId) {
  const request = await Request.findById(requestId);
  if (!request || request.status !== "accepted") {
    return { allowed: false, reason: "La solicitud no existe o no está aceptada." };
  }

  const trip = await Trip.findById(request.tripId);
  if (!trip) return { allowed: false, reason: "El viaje asociado no existe." };

  const isParticipant =
    String(trip.driverId) === String(userId) || String(request.passengerId) === String(userId);
  if (!isParticipant) {
    return { allowed: false, reason: "No tienes permiso sobre este recurso." };
  }

  if (trip.status === "completed" && trip.completedAt) {
    const elapsed = Date.now() - new Date(trip.completedAt).getTime();
    if (elapsed > DAY_MS) {
      return { allowed: false, reason: "El chat se cerró 24 horas después de completar el viaje.", readOnly: true };
    }
  }

  return { allowed: true, request, trip };
}

module.exports = { checkChatAccess, DAY_MS };
