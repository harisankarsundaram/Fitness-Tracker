import React, { useState } from 'react';
import CalorieInputForm from './CalorieInputForm';
import { Card } from 'react-bootstrap';

function CalorieResult() {
  const [result, setResult] = useState(null);

  const handleFormSubmit = (subtractionResult) => {
    setResult(subtractionResult);
  };

  return (
    <Card style={{ margin: "24px 0" }}>
      <Card.Body>
        <CalorieInputForm onSubmit={handleFormSubmit} />
        {result !== null && <div style={{ marginTop: 16 }}>Calories left over: {result}</div>}
      </Card.Body>
    </Card>
  );
}

export default CalorieResult;