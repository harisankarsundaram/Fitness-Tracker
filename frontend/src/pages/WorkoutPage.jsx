import React from "react";
import { useParams } from "react-router-dom";
import WorkoutTracker from "../components/WorkoutTracker";

export default function WorkoutPage() {
  const { exercise } = useParams();
  return <WorkoutTracker exercise={exercise} />;
}
