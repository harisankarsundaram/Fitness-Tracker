// @ts-check
const express = require('express');
const router = express.Router();
const WorkoutSession = require('../models/WorkoutSession');
const auth = require('../middleware/auth');

/**
 * POST /api/workouts
 * Save a workout session (authenticated)
 */
router.post('/', auth, async (req, res) => {
  try {
    const { exercise, reps, duration, date } = req.body;
    const session = new WorkoutSession({
      user: req.user.id,
      exercise,
      reps,
      duration,
      timestamp: date || Date.now()
    });
    await session.save();
    res.status(201).json({ message: 'Workout session saved', session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/workouts - get user's sessions
router.get('/', auth, async (req, res) => {
  try {
    const sessions = await WorkoutSession.find({ user: req.user.id }).sort({ timestamp: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
