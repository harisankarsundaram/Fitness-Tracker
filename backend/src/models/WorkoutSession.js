// @ts-check
const mongoose = require('mongoose');

/**
 * @typedef WorkoutSession
 * @property {string} exercise
 * @property {number} reps
 * @property {number} duration
 * @property {Date} timestamp
 */
const WorkoutSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  exercise: { type: String, required: true },
  reps: { type: Number, required: true },
  duration: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('WorkoutSession', WorkoutSessionSchema);
