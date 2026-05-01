const mongoose = require("mongoose");
const Exercise = require("../models/Exercise");
const seedData = require("../../../frontend/src/data/seedExercises.json");
require("dotenv").config();

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  await Exercise.deleteMany({});
  await Exercise.insertMany(seedData);
  console.log("Seeded exercises.");
  mongoose.disconnect();
}

seed();
