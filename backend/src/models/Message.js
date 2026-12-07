const { Schema, model } = require("mongoose");

const messageSchema = new Schema({
  requestId: { type: Schema.Types.ObjectId, ref: "Request", required: true, index: true },
  from: { type: Schema.Types.ObjectId, ref: "User", required: true },
  text: { type: String, required: true, trim: true, maxlength: 300 },
  sentAt: { type: Date, default: Date.now },
  delivered: { type: Boolean, default: false },
});

messageSchema.index({ requestId: 1, sentAt: 1 });

module.exports = model("Message", messageSchema);
