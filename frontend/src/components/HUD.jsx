import Card from "react-bootstrap/Card";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";

export default function HUD({ session, isRunning }) {
  if (!isRunning && !session) return null;
  return (
    <Card
      style={{
        position: "absolute",
        top: 16,
        left: 16,
        zIndex: 10,
        minWidth: 200,
        background: "rgba(255,255,255,0.9)",
        boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
      }}
      aria-label="Workout HUD"
    >
      <Card.Body>
        <Card.Title as="h5">Reps: {session?.reps || 0}</Card.Title>
        <Row>
          <Col>
            <div>Accuracy: {session?.accuracy ? `${session.accuracy}%` : "--"}</div>
            <div>Cadence: {session?.cadence ? `${session.cadence}s` : "--"}</div>
            <div>Last Rep: {session?.lastRepTime ? `${session.lastRepTime}s ago` : "--"}</div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
}
