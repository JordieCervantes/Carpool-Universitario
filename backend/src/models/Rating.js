const { Schema, model } = require("mongoose");

const ratingSchema = new Schema({
  tripId: { type: Schema.Types.ObjectId, ref: "Trip", required: true, index: true },
  raterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  ratedUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  stars: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, maxlength: 200, default: "" },
}, { timestamps: { createdAt: "createdAt", updatedAt: false } });

// Evita calificar dos veces el mismo viaje a la misma persona.
ratingSchema.index({ tripId: 1, raterId: 1, ratedUserId: 1 }, { unique: true });

module.exports = model("Rating", ratingSchema);
