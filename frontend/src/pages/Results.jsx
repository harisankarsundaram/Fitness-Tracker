import { useEffect, useState } from "react";
import { Container, Row, Col, Card } from "react-bootstrap";

function getLocalSessions() {
  return JSON.parse(localStorage.getItem("sessions") || "[]");
}

export default function Results() {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    setSessions(getLocalSessions());
    // Optionally fetch from backend
    // fetch("/api/sessions").then(res => res.json()).then(data => setSessions([...sessions, ...data]));
  }, []);

  return (
    <Container style={{ padding: "32px 0" }}>
      <h2 style={{ fontWeight: 700, marginBottom: 24 }}>Saved Sessions</h2>
      <Row xs={1} md={2} style={{ gap: 16 }}>
        {sessions.length === 0 ? (
          <Col>No sessions found.</Col>
        ) : (
          sessions.map((s, i) => (
            <Col key={i}>
              <Card style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.10)" }}>
                <Card.Body>
                  <Card.Title>{s.exerciseName || s.exerciseId}</Card.Title>
                  <div>Reps: {s.reps}</div>
                  <div>Duration: {s.durationSeconds}s</div>
                  <div>Accuracy: {s.accuracy}%</div>
                  <div>Source: {s.source}</div>
                  <div style={{ color: "#6c757d", fontSize: 13 }}>{new Date(s.createdAt).toLocaleString()}</div>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>
    </Container>
  );
}
