
import { Link } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import Button from "react-bootstrap/Button";

const categories = [
  { name: "Core", count: 1 },
  { name: "Legs", count: 2 },
  { name: "Chest", count: 1 },
  { name: "Back", count: 1 },
  { name: "Arms", count: 1 }
];

export default function Home() {
  return (
    <Container style={{ paddingTop: 40, paddingBottom: 40 }}>
      <Row style={{ marginBottom: 32, textAlign: "center" }}>
        <Col>
          <h1 style={{ fontSize: 48, color: "#0d6efd", fontWeight: 700 }}>Fitness Trainer</h1>
          <p style={{ fontSize: 20, color: "#6c757d" }}>
            AI-powered video workouts. Track your reps, improve your form.
          </p>
          <Link to="/exercises">
            <Button variant="success" size="lg" style={{ marginTop: 8 }}>
              Get Started
            </Button>
          </Link>
        </Col>
      </Row>
      <Row xs={1} md={3} style={{ marginBottom: 40 }}>
        {categories.map(cat => (
          <Col key={cat.name} style={{ marginBottom: 24 }}>
            <Card style={{ height: "100%", textAlign: "center", boxShadow: "0 4px 12px rgba(0,0,0,0.10)" }}>
              <Card.Body>
                <Card.Title>{cat.name}</Card.Title>
                <Card.Text>{cat.count} exercise(s)</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
      <Row>
        <Col md={12} style={{ marginBottom: 24 }}>
          <Card>
            <Card.Body>
              <Card.Title>Calorie & Nutrition Tools</Card.Title>
              <p>Track your calories and check nutrition facts for your foods.</p>
              <Link to="/nutrition">
                <Button variant="info">Go to Nutrition Tools</Button>
              </Link>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
