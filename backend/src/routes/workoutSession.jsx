const express = require('express');
const router = express.Router();
const WorkoutSession = require('../models/WorkoutSession');
const auth = require('../middleware/auth');

// POST /api/workoutSession - authenticated
router.post('/', auth, async (req, res) => {
  try {
    const { exercise, reps, duration, timestamp } = req.body;
    const session = new WorkoutSession({
      user: req.user.id,
      exercise,
      reps,
      duration,
      timestamp: timestamp || Date.now()
    });
    await session.save();
    res.status(201).json({ message: 'Session saved', session });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save session' });
  }
});

// GET /api/workoutSession - list user's saved sessions
router.get('/', auth, async (req, res) => {
  try {
    const sessions = await WorkoutSession.find({ user: req.user.id }).sort({ timestamp: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

module.exports = router;
