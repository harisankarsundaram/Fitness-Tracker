const express = require('express');
const router = express.Router();
const WorkoutSession = require('../models/WorkoutSession');

// POST /api/workoutSession
router.post('/', async (req, res) => {
  try {
    const { exercise, reps, duration, timestamp } = req.body;
    const session = new WorkoutSession({ exercise, reps, duration, timestamp });
    await session.save();
    res.status(201).json({ message: 'Session saved', session });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save session' });
  }
});

module.exports = router;
