const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const { ok, fail } = require("../utils/apiResponse");

const listUnread = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.userId, read: false }).sort({ createdAt: -1 });
  return ok(res, notifications);
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);
  if (!notification) return fail(res, 404, "La notificación no existe.");
  if (String(notification.userId) !== String(req.userId)) {
    return fail(res, 403, "No tienes permiso sobre este recurso.");
  }
  notification.read = true;
  await notification.save();
  return ok(res, notification, "Notificación marcada como leída.");
});

module.exports = { listUnread, markAsRead };
