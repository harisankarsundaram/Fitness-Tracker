import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Landing from './pages/Landing';
import Progress from './pages/Progress';
import Profile from './pages/Profile';
import Nutrition from "./pages/Nutrition";
import Exercises from "./pages/Library";
import WorkoutPage from "./pages/WorkoutPage";
import ExerciseDetail from "./pages/ExerciseDetail";
import AIWorkout from "./pages/AIWorkout";
import Results from "./pages/Results";
import Nav from "./components/Nav";
 import WorkoutCheckerPage from './pages/WorkoutCheckerPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { AuthProvider } from './context/AuthContext';
import MySessions from './pages/MySessions';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Nav />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/home" element={<Home />} />
          <Route path="/exercises" element={<Exercises />} />
          <Route path="/workout/:exercise" element={<WorkoutPage />} />
          <Route path="/exercise/:id" element={<ExerciseDetail />} />
          <Route path="/ai-workout/:id?" element={<AIWorkout />} />
          <Route path="/results" element={<Results />} />
          <Route path="/nutrition" element={<Nutrition />} />
          <Route path="/workout-checker" element={<WorkoutCheckerPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/my-sessions" element={<PrivateRoute><MySessions /></PrivateRoute>} />
          <Route path="/progress" element={<PrivateRoute><Progress /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
