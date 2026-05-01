const express = require("express");
const router = express.Router();
const Session = require("../models/Session");
const auth = require('../middleware/auth');

// GET /api/sessions - public for now
router.get("/", async (req, res) => {
  const sessions = await Session.find().sort({ createdAt: -1 });
  res.json(sessions);
});

// POST /api/sessions - attach user if authenticated
router.post("/", auth, async (req, res) => {
  try {
    const session = new Session({ ...req.body, user: req.user.id });
    await session.save();
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
