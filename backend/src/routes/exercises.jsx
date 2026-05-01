const express = require("express");
const router = express.Router();
const Exercise = require("../models/Exercise");

// GET /api/exercises
router.get("/", async (req, res) => {
  const { category, search } = req.query;
  let query = {};
  if (category) query.category = category;
  if (search) query.name = { $regex: search, $options: "i" };
  const exercises = await Exercise.find(query);
  res.json(exercises);
});

// GET /api/exercises/:id
router.get("/:id", async (req, res) => {
  const ex = await Exercise.findOne({ _id: req.params.id });
  if (!ex) return res.status(404).json({ error: "Not found" });
  res.json(ex);
});

// POST /api/exercises
router.post("/", async (req, res) => {
  const ex = new Exercise(req.body);
  await ex.save();
  res.json(ex);
});

// PUT /api/exercises/:id
router.put("/:id", async (req, res) => {
  const ex = await Exercise.findOneAndUpdate({ _id: req.params.id }, req.body, { new: true });
  res.json(ex);
});

module.exports = router;
