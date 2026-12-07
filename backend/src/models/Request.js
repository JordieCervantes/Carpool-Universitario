const { Schema, model } = require("mongoose");

const requestSchema = new Schema({
  tripId: { type: Schema.Types.ObjectId, ref: "Trip", required: true, index: true },
  passengerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  seats: { type: Number, required: true, min: 1 },
  message: { type: String, maxlength: 140, default: "" },
  status: {
    type: String,
    enum: ["pending", "accepted", "rejected", "cancelled"],
    default: "pending",
    index: true,
  },
}, { timestamps: { createdAt: "createdAt", updatedAt: false } });

// Un pasajero no puede tener más de una solicitud activa (pending/accepted) por viaje.
requestSchema.index(
  { tripId: 1, passengerId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["pending", "accepted"] } },
  }
);

module.exports = model("Request", requestSchema);
