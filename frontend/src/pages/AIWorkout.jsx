
import { useParams } from "react-router-dom";
import WorkoutTracker from "../components/WorkoutTracker";
import Container from "react-bootstrap/Container";
import Card from "react-bootstrap/Card";
import Badge from "react-bootstrap/Badge";
import { useEffect, useState } from "react";

export default function AIWorkout() {
  const { id } = useParams();
  const [exercise, setExercise] = useState(null);
  useEffect(() => {
    if (id) {
      fetch(`/api/exercises/${id}`)
        .then(res => res.json())
        .then(data => setExercise(data));
    }
  }, [id]);
  return (
    <Container style={{ padding: "32px 0", display: "flex", flexDirection: "column", alignItems: "center" }}>
      {exercise && (
        <Card style={{ marginBottom: 24, width: "100%", maxWidth: 640 }}>
          <Card.Body>
            <Card.Title as="h4">{exercise.name}</Card.Title>
            <div style={{ marginBottom: 8 }}>
              {exercise.muscles.map(m => (
                <Badge key={m} bg="primary" style={{ marginRight: 8 }}>{m}</Badge>
              ))}
            </div>
            <Card.Text style={{ color: "#6c757d", marginBottom: 8 }}>
              Recommended: {exercise.recommendedReps || "10 reps x 3 sets"}
            </Card.Text>
          </Card.Body>
        </Card>
      )}
      {exercise && <WorkoutTracker exercise={exercise.name} />}
    </Container>
  );
}
