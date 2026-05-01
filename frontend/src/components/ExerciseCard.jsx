import { Link } from "react-router-dom";
import { Card, Badge, Button } from "react-bootstrap";

import { useState } from "react";

export default function ExerciseCard({ exercise }) {
  const [imgError, setImgError] = useState(false);
  if (imgError) return null;
  return (
    <Card style={{ height: "100%", boxShadow: "0 4px 12px rgba(0,0,0,0.10)" }}>
      <Card.Img
        variant="top"
        src={exercise.thumbnailUrl}
        alt={exercise.name + " thumbnail"}
        style={{ objectFit: "cover", height: 160 }}
        onError={() => setImgError(true)}
      />
      <Card.Body style={{ display: "flex", flexDirection: "column" }}>
        <Card.Title>{exercise.name}</Card.Title>
        <Card.Text style={{ color: "#6c757d", marginBottom: 8 }}>
          {exercise.description || exercise.benefits[0]}
        </Card.Text>
        <div style={{ marginBottom: 8 }}>
          <Badge bg="primary" style={{ marginRight: 8 }}>{exercise.difficulty}</Badge>
          <Badge bg="secondary">{exercise.duration} min</Badge>
        </div>
        <Button
          as={Link}
          to={`/exercise/${exercise._id}`}
          variant="success"
          style={{ marginTop: "auto" }}
        >
          Details
        </Button>
      </Card.Body>
    </Card>
  );
}
