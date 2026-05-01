import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function Landing(){
  return (
    <Container>
      <Row className="align-items-center">
        <Col md={6}>
          <h1 className="py-4">Fitness Trainer</h1>
          <p className="lead">Track workouts, analyze form with AI, and see your progress over time.</p>
          <ul>
            <li>Exercise library and guided workouts</li>
            <li>AI-powered workout checker to count reps and evaluate form</li>
            <li>Track your progress with height, weight and age inputs</li>
          </ul>
          <div className="mt-5">
            <Button as={Link} to="/signup" variant="primary" className="me-2">Sign Up</Button>
            <Button as={Link} to="/login" variant="outline-primary">Log In</Button>
          </div>
        </Col>
        <Col md={6}>
          <img src="../public/hero.jpg" alt="fitness" style={{ maxWidth: '100%' }} />
        </Col>
      </Row>
    </Container>
  );
}
