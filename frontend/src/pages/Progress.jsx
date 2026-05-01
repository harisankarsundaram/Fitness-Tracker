import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Container, Row, Col, Form, Button, Alert } from 'react-bootstrap';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

export default function Progress(){
  const [age, setAge] = useState('');
  const [weightData, setWeightData] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    let mounted = true;
    api.get('/api/auth/me').then(res => {
      if (!mounted) return;
      setAge(res.data.age || '');
      setHeight(res.data.height || '');
      setWeight(res.data.weight || '');
    }).catch(() => {});
    return () => { mounted = false };
  }, []);

  // load sessions and prepare charts
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [r1, r2] = await Promise.allSettled([api.get('/api/workouts'), api.get('/api/workoutSession')]);
        const sessions = [];
        if (r1.status === 'fulfilled') sessions.push(...r1.value.data);
        if (r2.status === 'fulfilled') sessions.push(...r2.value.data);
        // normalize timestamps and sort
        sessions.forEach(s => { s.ts = new Date(s.timestamp || s.date || s.createdAt); });
        sessions.sort((a,b) => new Date(a.ts) - new Date(b.ts));
        if (!mounted) return;
        // prepare datasets
        const byDate = {};
        const exerciseCounts = {};
        sessions.forEach(s => {
          const d = s.ts.toISOString().slice(0,10);
          byDate[d] = byDate[d] || { count:0, reps:0, duration:0 };
          byDate[d].count += 1;
          byDate[d].reps += Number(s.reps || 0);
          byDate[d].duration += Number(s.duration || 0);
          exerciseCounts[s.exercise] = (exerciseCounts[s.exercise] || 0) + 1;
        });
        const labels = Object.keys(byDate).sort();
        const counts = labels.map(l => byDate[l].count);
        const reps = labels.map(l => byDate[l].reps);
        setChartData({ labels, counts, reps, exerciseCounts });
        // load weight entries too
        try {
          const we = await api.get('/api/progress');
          if (!mounted) return;
          const weightEntries = we.data.map(w => ({ ts: new Date(w.timestamp), weight: w.weight }));
          setWeightData(weightEntries);
        } catch (err) {
          // ignore
        }
      } catch (err) {
        // ignore
      }
    }
    load();
    return () => { mounted = false };
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/api/auth/me', { age: age ? Number(age) : undefined, height: height ? Number(height) : undefined, weight: weight ? Number(weight) : undefined });
      setMsg('Saved');
      setTimeout(() => setMsg(null), 2000);
    } catch (err) {
      setMsg('Failed to save');
    }
  };

  return (
    <Container className="page-container">
      <div style={{ maxWidth: 820, margin: '0 auto 18px' }}>
        <h3>Your Progress</h3>
        {msg && <Alert variant="info">{msg}</Alert>}
        <Form onSubmit={save} className="d-flex gap-3 align-items-end">
          <Form.Group style={{ flex: 1 }}>
            <Form.Label>Age</Form.Label>
            <Form.Control type="number" value={age} onChange={e => setAge(e.target.value)} />
          </Form.Group>
          <Form.Group style={{ flex: 1 }}>
            <Form.Label>Height (cm)</Form.Label>
            <Form.Control type="number" value={height} onChange={e => setHeight(e.target.value)} />
          </Form.Group>
          <Form.Group style={{ flex: 1 }}>
            <Form.Label>Weight (kg)</Form.Label>
            <Form.Control type="number" value={weight} onChange={e => setWeight(e.target.value)} />
          </Form.Group>
          <div>
            <Button type="submit">Save</Button>
          </div>
        </Form>
      </div>

      <div className="quadrant-grid">
        <div className="quadrant-card">
          <h5 style={{ marginTop: 0 }}>Weight Over Time</h5>
          {weightData && weightData.length > 0 ? (
            <Line data={{ labels: weightData.map(w => w.ts.toISOString().slice(0,10)), datasets: [{ label: 'Weight (kg)', data: weightData.map(w => w.weight), borderColor: 'rgba(255,99,132,1)', backgroundColor: 'rgba(255,99,132,0.08)' }] }} />
          ) : (
            <p className="text-muted">No weight entries yet. Log one below.</p>
          )}
        </div>

        <div className="quadrant-card">
          <h5 style={{ marginTop: 0 }}>Session Counts</h5>
          {chartData && chartData.labels && (
            <Bar data={{ labels: chartData.labels, datasets: [{ label: 'Sessions', data: chartData.counts, backgroundColor: 'rgba(54,162,235,0.6)' }] }} />
          )}
        </div>

        <div className="quadrant-card">
          <h5 style={{ marginTop: 0 }}>Reps Over Time</h5>
          {chartData && chartData.labels && (
            <Line data={{ labels: chartData.labels, datasets: [{ label: 'Reps', data: chartData.reps, borderColor: 'rgba(75,192,192,1)', backgroundColor: 'rgba(75,192,192,0.08)' }] }} />
          )}
        </div>

        <div className="quadrant-card">
          <h5 style={{ marginTop: 0 }}>Exercise Distribution</h5>
          {chartData && chartData.exerciseCounts && (
            <div style={{ width: 240, maxWidth: '100%', margin: '0 auto' }}>
              <Pie data={{ labels: Object.keys(chartData.exerciseCounts), datasets: [{ data: Object.values(chartData.exerciseCounts), backgroundColor: ['#36a2eb','#ff6384','#ffcd56','#4bc0c0','#9966ff'] }] }} />
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
