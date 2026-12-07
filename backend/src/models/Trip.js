const { Schema, model } = require("mongoose");

const pointSchema = new Schema({
  label: { type: String, required: true, trim: true },
  lat: { type: Number },
  lng: { type: Number },
}, { _id: false });

const tripSchema = new Schema({
  driverId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  origin: { type: pointSchema, required: true },
  destination: { type: pointSchema, required: true },
  departureAt: { type: Date, required: true },
  seatsTotal: { type: Number, required: true, min: 1, max: 6 },
  seatsTaken: { type: Number, default: 0, min: 0 },
  pricePerSeat: { type: Number, required: true, min: 0 },
  notes: { type: String, maxlength: 150, default: "" },
  status: {
    type: String,
    enum: ["upcoming", "ongoing", "completed", "cancelled"],
    default: "upcoming",
    index: true,
  },
  distanceKm: { type: Number },
  completedAt: { type: Date }, // se fija al marcar el viaje como completed; cierra el chat 24h después
}, { timestamps: { createdAt: "createdAt", updatedAt: false } });

tripSchema.virtual("seatsLeft").get(function () {
  return this.seatsTotal - this.seatsTaken;
});
tripSchema.set("toJSON", { virtuals: true });

module.exports = model("Trip", tripSchema);
