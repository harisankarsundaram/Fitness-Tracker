const mongoose = require("mongoose");

const SessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  exerciseId: String,
  reps: Number,
  durationSeconds: Number,
  accuracy: Number,
  source: { type: String, enum: ["webcam", "upload"] },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Session", SessionSchema);
