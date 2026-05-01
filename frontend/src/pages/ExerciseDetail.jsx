import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import VideoPlayer from "../components/VideoPlayer";
import { Container, Row, Col, Badge, Button, ListGroup, Spinner } from "react-bootstrap";

export default function ExerciseDetail() {
  const { id } = useParams();
  const [exercise, setExercise] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`/api/exercises/${id}`)
      .then(res => res.json())
      .then(data => setExercise(data));
  }, [id]);

  if (!exercise) return <Container style={{ padding: "40px 0", textAlign: "center" }}><Spinner animation="border" /> Loading...</Container>;

  return (
    <Container style={{ padding: "40px 0" }}>
      <Row style={{ gap: 24 }}>
        <Col md={6}>
          <VideoPlayer youtubeUrl={exercise.youtubeUrl} localVideoUrl={exercise.localVideoUrl} />
        </Col>
        <Col md={6}>
          <h2 style={{ fontWeight: 700, marginBottom: 8 }}>{exercise.name}</h2>
          <div style={{ marginBottom: 8 }}>
            {exercise.muscles.map(m => (
              <Badge key={m} bg="primary" style={{ marginRight: 8 }}>{m}</Badge>
            ))}
          </div>
          <ListGroup style={{ marginBottom: 8 }}>
            {exercise.benefits.map(b => (
              <ListGroup.Item key={b}>• {b}</ListGroup.Item>
            ))}
          </ListGroup>
          <ol style={{ marginBottom: 16 }}>
            {exercise.instructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
          <div style={{ marginBottom: 16 }}>
            <span style={{ fontWeight: 600 }}>Recommended:</span> {exercise.recommendedReps || "10 reps x 3 sets"}
          </div>
          {/* 'Try with AI' button removed per UI request */}
        </Col>
      </Row>
    </Container>
  );
}
