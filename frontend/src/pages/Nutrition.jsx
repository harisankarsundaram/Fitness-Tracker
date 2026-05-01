import NutritionCheckerForm from "../components/NutritionCheckerForm";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Container, Row, Col, Card, Table, Button } from "react-bootstrap";

export default function Nutrition() {
  return (
    <Container style={{ marginTop: 40, marginBottom: 40 }}>
      <Row className="justify-content-center">
        <Col md={8} style={{ marginBottom: 24 }}>
          <Card>
            <Card.Body>
              <Card.Title>Calorie Summary</Card.Title>
              <CalorieSummary />
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Row>
        <Col md={12} style={{ marginBottom: 24 }}>
          <Card>
            <Card.Body>
              <NutritionCheckerForm />
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

function CalorieSummary() {
  const { user } = useContext(AuthContext);

  if (!user || !user.weight || !user.height || !user.age) {
    return (
      <div>
        <p>Please add your <strong>age, height and weight</strong> in your profile to calculate calories.</p>
        <Button variant="primary" href="/profile">Go to Profile</Button>
      </div>
    );
  }

  // Use Mifflin-St Jeor (male) as previously used in CalorieCalculator component
  const weight = Number(user.weight);
  const height = Number(user.height);
  const age = Number(user.age);
  let bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  bmr = Math.round(bmr);
  const deficit = Math.max(0, bmr - 500);
  const maintenance = bmr;
  const bulking = bmr + 500;

  return (
    <Table bordered>
      <thead>
        <tr>
          <th>Calorie Type</th>
          <th>Calories</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Deficit</td>
          <td>{deficit}</td>
        </tr>
        <tr>
          <td>Maintenance</td>
          <td>{maintenance}</td>
        </tr>
        <tr>
          <td>Bulking</td>
          <td>{bulking}</td>
        </tr>
      </tbody>
    </Table>
  );
}