import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { Container, Row, Col, Table, Alert } from 'react-bootstrap';

export default function MySessions() {
  const [sessions, setSessions] = useState([]);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let mounted = true;
    api.get('/api/workouts').then(res => {
      if (mounted) setSessions(res.data);
    }).catch(e => setErr(e.response?.data?.error || e.message));
    return () => { mounted = false };
  }, []);

  return (
    <Container className="py-4">
      <Row>
        <Col>
          <h2>My Workout Sessions</h2>
          {err && <Alert variant="danger">{err}</Alert>}
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Date</th>
                <th>Exercise</th>
                <th>Reps</th>
                <th>Duration (s)</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map(s => (
                <tr key={s._id}>
                  <td>{new Date(s.timestamp).toLocaleString()}</td>
                  <td>{s.exercise}</td>
                  <td>{s.reps}</td>
                  <td>{s.duration}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
      </Row>
    </Container>
  );
}
