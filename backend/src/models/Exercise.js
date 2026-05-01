const mongoose = require("mongoose");

const ExerciseSchema = new mongoose.Schema({
  name: String,
  category: String,
  difficulty: String,
  duration: Number,
  youtubeUrl: String,
  localVideoUrl: String,
  instructions: [String],
  muscles: [String],
  benefits: [String],
  thumbnailUrl: String,
  recommendedReps: String
});

module.exports = mongoose.model("Exercise", ExerciseSchema);
