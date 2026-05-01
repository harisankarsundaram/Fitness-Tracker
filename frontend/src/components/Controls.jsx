import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";

export default function Controls({ isRunning, setIsRunning, sensitivity, setSensitivity, modelType, setModelType, source, setSource }) {
  return (
    <Form className="mt-4">
      <Row className="align-items-center g-3">
        <Col xs="auto">
          <Button
            variant={isRunning ? "danger" : "primary"}
            onClick={() => setIsRunning(!isRunning)}
            aria-label={isRunning ? "Pause" : "Start"}
          >
            {isRunning ? "Pause" : "Start"}
          </Button>
        </Col>
        <Col xs="auto">
          <Button
            variant="secondary"
            onClick={() => setIsRunning(false)}
            aria-label="Stop"
          >
            Stop
          </Button>
        </Col>
        <Col xs="auto">
          <Form.Label className="me-2 mb-0">Sensitivity</Form.Label>
          <Form.Range
            min={0.1}
            max={1}
            step={0.01}
            value={sensitivity}
            onChange={e => setSensitivity(Number(e.target.value))}
            aria-label="Sensitivity slider"
            style={{ width: 120, display: "inline-block", verticalAlign: "middle" }}
          />
        </Col>
        <Col xs="auto">
          <Form.Label className="me-2 mb-0">Model</Form.Label>
          <Form.Select
            value={modelType}
            onChange={e => setModelType(e.target.value)}
            aria-label="Pose model"
            style={{ width: 120, display: "inline-block", verticalAlign: "middle" }}
          >
            <option value="MoveNet">MoveNet</option>
            <option value="BlazePose">BlazePose</option>
          </Form.Select>
        </Col>
        <Col xs="auto">
          <Form.Label className="me-2 mb-0">Source</Form.Label>
          <Form.Select
            value={source}
            onChange={e => setSource(e.target.value)}
            aria-label="Source"
            style={{ width: 120, display: "inline-block", verticalAlign: "middle" }}
          >
            <option value="webcam">Webcam</option>
            <option value="upload">Upload</option>
          </Form.Select>
        </Col>
      </Row>
    </Form>
  );
}
