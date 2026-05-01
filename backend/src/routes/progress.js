const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const WeightEntry = require('../models/WeightEntry');

// POST /api/progress - add a weight entry
router.post('/', auth, async (req, res) => {
  try {
    const { weight, timestamp } = req.body;
    if (weight == null) return res.status(400).json({ error: 'weight is required' });
    const entry = new WeightEntry({ user: req.user.id, weight, timestamp: timestamp || Date.now() });
    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/progress - list user's weight entries
router.get('/', auth, async (req, res) => {
  try {
    const entries = await WeightEntry.find({ user: req.user.id }).sort({ timestamp: 1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
