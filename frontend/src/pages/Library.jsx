import { useState, useEffect } from "react";
import ExerciseCard from "../components/ExerciseCard";
import { Container, Row, Col, Form } from "react-bootstrap";

export default function Exercises() {
  const [exercises, setExercises] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    fetch("/api/exercises")
      .then(res => res.json())
      .then(data => setExercises(data));
  }, []);

  const filtered = exercises.filter(ex => {
    // Only include exercises with a valid YouTube video URL
    const hasValidYoutube = ex.youtubeUrl &&
      (ex.youtubeUrl.includes('youtube.com') || ex.youtubeUrl.includes('youtu.be'));
    // Exclude if thumbnail is missing or is the YouTube 'not found' placeholder
    const hasValidThumbnail = ex.thumbnailUrl &&
      !ex.thumbnailUrl.includes('/default.jpg') &&
      !ex.thumbnailUrl.includes('no_thumbnail') &&
      !ex.thumbnailUrl.includes('hqdefault_live.jpg');
    return hasValidYoutube && hasValidThumbnail &&
      (!category || ex.category === category) &&
      (ex.name.toLowerCase().includes(search.toLowerCase()) ||
        ex.muscles.some(m => m.toLowerCase().includes(search.toLowerCase())));
  });

  const categories = ["Core", "Legs", "Chest", "Back", "Arms", "Shoulders", "Glutes", "Full Body"];

  return (
    <Container fluid style={{ paddingTop: 24, paddingBottom: 24, maxWidth: '100vw' }}>
      <Row style={{ marginBottom: 16, justifyContent: 'center' }}>
        <Col xs={12} md={6} lg={5} style={{ marginBottom: 8 }}>
          <Form.Control
            type="text"
            placeholder="Search exercises..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </Col>
        <Col xs={12} md={4} lg={3} style={{ marginBottom: 8 }}>
          <Form.Select
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </Form.Select>
        </Col>
      </Row>
      <Row xs={1} sm={2} md={3} lg={4} xl={4} xxl={5} className="g-4" style={{ justifyContent: 'center' }}>
        {filtered.map(ex => (
          <Col key={ex._id} className="d-flex align-items-stretch" style={{ marginBottom: 24, marginTop: 8 }}>
            <div style={{ width: '100%', margin: '0 8px' }}>
              <ExerciseCard exercise={ex} />
            </div>
          </Col>
        ))}
      </Row>
    </Container>
  );
}
