const { Router } = require("express");
const { authRequired } = require("../middlewares/auth");
const {
  createRequest,
  listMyRequests,
  listRequestsByTrip,
  updateRequestStatus,
} = require("../controllers/requestController");
const {
  createRequestValidators,
  updateRequestStatusValidators,
  listRequestsByTripValidators,
} = require("../validators/requestValidators");

const router = Router();

router.post("/", authRequired, createRequestValidators, createRequest);
router.get("/mine", authRequired, listMyRequests);
router.get("/", authRequired, listRequestsByTripValidators, listRequestsByTrip);
router.put("/:id/status", authRequired, updateRequestStatusValidators, updateRequestStatus);

module.exports = router;
