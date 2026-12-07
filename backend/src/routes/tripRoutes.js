const { Router } = require("express");
const { authRequired } = require("../middlewares/auth");
const { ownsResource } = require("../middlewares/ownsResource");
const Trip = require("../models/Trip");
const {
  createTrip,
  listMyTrips,
  getTripById,
  updateTrip,
  updateTripStatus,
  searchTrips,
  tripHistory,
} = require("../controllers/tripController");
const {
  createTripValidators,
  updateTripValidators,
  tripIdParamValidators,
  updateTripStatusValidators,
  searchTripValidators,
} = require("../validators/tripValidators");

const router = Router();

// Rutas con sufijo fijo deben ir antes de "/:id" para no ser capturadas por él.
router.get("/mine", authRequired, listMyTrips);
router.get("/search", authRequired, searchTripValidators, searchTrips);
router.get("/history", authRequired, tripHistory);

router.post("/", authRequired, createTripValidators, createTrip);
router.get("/:id", authRequired, tripIdParamValidators, getTripById);
router.put("/:id", authRequired, updateTripValidators, ownsResource(Trip, "driverId"), updateTrip);
router.put("/:id/status", authRequired, updateTripStatusValidators, ownsResource(Trip, "driverId"), updateTripStatus);

module.exports = router;
