import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';

export default function Profile(){
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name:'', age:'', height:'', weight:'' });

  useEffect(() => {
    let mounted = true;
    api.get('/api/auth/me').then(res => { if (mounted) setUser(res.data); }).catch(() => {});
    return () => { mounted = false };
  }, []);

  if (!user) return <Container className="py-4"><p>Loading...</p></Container>;

  function startEdit() {
    setForm({ name: user.name || '', age: user.age || '', height: user.height || '', weight: user.weight || '' });
    setEditing(true);
  }

  async function save() {
    try {
      const res = await api.put('/api/auth/me', { name: form.name, age: form.age ? Number(form.age) : undefined, height: form.height ? Number(form.height) : undefined, weight: form.weight ? Number(form.weight) : undefined });
      setUser(res.data);
      setEditing(false);
    } catch (err) {
      alert('Failed to save');
    }
  }

  return (
    <Container className="py-4">
      <Row>
        <Col md={6} className="mx-auto">
          <Card>
            <Card.Body>
              <Card.Title>{user.name || user.email}</Card.Title>
              {!editing ? (
                <>
                  <Card.Text>
                    <strong>Email:</strong> {user.email}<br/>
                    <strong>Age:</strong> {user.age || '-'}<br/>
                    <strong>Height:</strong> {user.height ? `${user.height} cm` : '-'}<br/>
                    <strong>Weight:</strong> {user.weight ? `${user.weight} kg` : '-'}<br/>
                  </Card.Text>
                  <Button variant="primary" onClick={startEdit}>Edit Profile</Button>
                </>
              ) : (
                <>
                  <Card.Text>
                    <div className="mb-2">
                      <label className="form-label">Name</label>
                      <input className="form-control" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Age</label>
                      <input type="number" className="form-control" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Height (cm)</label>
                      <input type="number" className="form-control" value={form.height} onChange={e => setForm(f => ({ ...f, height: e.target.value }))} />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Weight (kg)</label>
                      <input type="number" className="form-control" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} />
                    </div>
                  </Card.Text>
                  <div className="d-flex gap-2">
                    <Button variant="success" onClick={save}>Save</Button>
                    <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
                  </div>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
