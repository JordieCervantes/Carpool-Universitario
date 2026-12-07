const { Schema, model } = require("mongoose");

const notificationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  type: {
    type: String,
    enum: ["request", "accepted", "rejected", "cancelled", "message"],
    required: true,
  },
  text: { type: String, required: true },
  read: { type: Boolean, default: false, index: true },
}, { timestamps: { createdAt: "createdAt", updatedAt: false } });

module.exports = model("Notification", notificationSchema);
