// ...existing code removed...
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const exercisesRouter = require("./routes/exercises.jsx");
const sessionsRouter = require("./routes/sessions.jsx");
const workoutsRouter = require("./routes/workouts.jsx");
const authRouter = require("./routes/auth");

const app = express();
app.use(cors());
app.use(express.json());


app.use("/api/exercises", exercisesRouter);
app.use("/api/sessions", sessionsRouter);
app.use("/api/workouts", workoutsRouter);
const progressRouter = require('./routes/progress');
app.use('/api/auth', authRouter);
// consolidated: use /api/workouts as single session endpoint
// remove mounting of /api/workoutSession to avoid duplicate endpoints
app.use('/api/progress', progressRouter);

const PORT = process.env.PORT || 5000;

// sanity checks for required environment variables
const crypto = require('crypto');
if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    console.error('Missing required environment variable: JWT_SECRET.\nIn production you must set JWT_SECRET to a long random string (export or put in backend/.env).');
    process.exit(1);
  }
  // generate a secure random secret for development/runtime usage
  const generated = crypto.randomBytes(48).toString('hex');
  process.env.JWT_SECRET = generated;
  console.warn('No JWT_SECRET found — generated a development secret for this run.');
  console.warn('Save this value to backend/.env as JWT_SECRET if you want it to persist between restarts:');
  console.warn(generated);
}
if (!process.env.MONGODB_URI) {
  console.error('Missing required environment variable: MONGODB_URI.\nCopy backend/.env.example to backend/.env and set MONGODB_URI to your MongoDB Atlas connection string.');
  process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
