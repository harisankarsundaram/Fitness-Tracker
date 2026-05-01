
import React, { useRef, useEffect, useState, useCallback } from "react";
import { Button, Container, Row, Col, Alert, ProgressBar, Toast } from 'react-bootstrap';

/**
 * Modular rep counting logic for different exercises
 * @param {string} exercise
 * @param {Array} landmarks
 * @param {boolean} lastState
 * @returns {{isDown: boolean, feedback: string}}
 */
function getRepState(exercise, landmarks, lastState) {
  if (!landmarks) return { isDown: false, feedback: "" };
  const ex = exercise.toLowerCase();
  // Squat: hip below knee
  if (ex.includes("squat")) {
    const leftHip = landmarks[23], leftKnee = landmarks[25];
    if (leftHip && leftKnee) {
      const isDown = leftHip.y > leftKnee.y + 0.05;
      return { isDown, feedback: isDown ? "Down position" : "Up position" };
    }
  }
  // Push-up: chest below elbow
  if (ex.includes("push")) {
    const leftShoulder = landmarks[11], leftElbow = landmarks[13];
    if (leftShoulder && leftElbow) {
      const isDown = leftShoulder.y > leftElbow.y + 0.05;
      return { isDown, feedback: isDown ? "Down position" : "Up position" };
    }
  }
  // Bicep curl: wrist above elbow
  if (ex.includes("curl")) {
    const leftWrist = landmarks[15], leftElbow = landmarks[13];
    if (leftWrist && leftElbow) {
      const isDown = leftWrist.y < leftElbow.y - 0.05;
      return { isDown, feedback: isDown ? "Curl up" : "Curl down" };
    }
  }
  return { isDown: false, feedback: "" };
}

export default function WorkoutTracker({ exercise }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [repCount, setRepCount] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ show: false, message: '', bg: 'success' });
  const [cameraActive, setCameraActive] = useState(false);
  const poseRef = useRef(null);
  const lastState = useRef(false);

  // Robust camera and pose setup
  useEffect(() => {
    let pose, animationId, stream;
    let isComponentMounted = true;
    async function loadPose() {
      try {
        const mpPose = await import("@mediapipe/pose");
        const { Pose, POSE_CONNECTIONS } = mpPose;
        const { drawConnectors, drawLandmarks } = await import("@mediapipe/drawing_utils");
        pose = new Pose({
          locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
        });
        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });
        pose.onResults(onResults);
        poseRef.current = pose;
        // Setup webcam
        if (videoRef.current) {
          try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true });
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
            setCameraActive(true);
          } catch (camErr) {
            setError("Camera access denied or unavailable.");
            setCameraActive(false);
            return;
          }
        }
        // Animation loop
        const processFrame = async () => {
          if (!isComponentMounted || !isRunning) return;
          if (videoRef.current && poseRef.current) {
            await poseRef.current.send({ image: videoRef.current });
          }
          animationId = requestAnimationFrame(processFrame);
        };
        if (isRunning) processFrame();
      } catch (err) {
        setError("Could not load pose detection: " + (err?.message || err));
      }
      return () => {
        isComponentMounted = false;
        if (animationId) cancelAnimationFrame(animationId);
      };
    }
    if (isRunning) {
      setStartTime(Date.now());
      setError("");
      loadPose();
    } else {
      setStartTime(null);
      setCameraActive(false);
    }
    return () => {
      isComponentMounted = false;
      if (animationId) cancelAnimationFrame(animationId);
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach(track => track.stop());
      }
      setCameraActive(false);
    };
    // eslint-disable-next-line
  }, [isRunning]);

  // Rep counting logic, scalable for multiple exercises
  const onResults = useCallback((results) => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    if (results.poseLandmarks) {
      import("@mediapipe/drawing_utils").then(({ drawConnectors, drawLandmarks }) => {
        import("@mediapipe/pose").then(({ POSE_CONNECTIONS }) => {
          drawConnectors(ctx, results.poseLandmarks, POSE_CONNECTIONS, { color: "#00FF00", lineWidth: 4 });
          drawLandmarks(ctx, results.poseLandmarks, { color: "#FF0000", lineWidth: 2 });
        });
      });
      // Modular rep logic
      const { isDown, feedback } = getRepState(exercise, results.poseLandmarks, lastState.current);
      setFeedback(feedback);
      if (isDown && !lastState.current) {
        lastState.current = true;
      }
      if (!isDown && lastState.current) {
        setRepCount(c => c + 1);
        setProgress(p => Math.min(100, p + 10));
        lastState.current = false;
      }
    }
  }, [exercise]);

  function handleStart() {
    setRepCount(0);
    setProgress(0);
    setFeedback("");
    setIsRunning(true);
    setDuration(0);
  }
  async function handleStop() {
    setIsRunning(false);
    if (startTime) setDuration(Math.floor((Date.now() - startTime) / 1000));
    // Send session data to backend (use authenticated api)
    try {
      const api = (await import('../utils/api')).default;
      await api.post('/api/workouts', {
        exercise,
        reps: repCount,
        duration,
        date: new Date().toISOString()
      });
      setToast({ show: true, message: 'Session saved', bg: 'success' });
    } catch (e) {
      // fallback: fire-and-forget
      try {
        await fetch('/api/workouts', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ exercise, reps: repCount, duration, date: new Date().toISOString() })
        });
        setToast({ show: true, message: 'Session saved (fallback)', bg: 'success' });
      } catch {}
    }
  }
  function handleReset() {
    setRepCount(0);
    setProgress(0);
    setFeedback("");
    setIsRunning(false);
    setDuration(0);
  }

  return (
    <Container className="py-4 d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "80vh" }}>
      {/* Toast container */}
      <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 2000 }}>
        <Toast onClose={() => setToast(t => ({ ...t, show: false }))} show={toast.show} bg={toast.bg} delay={3000} autohide>
          <Toast.Body style={{ color: toast.bg === 'dark' ? '#fff' : undefined }}>{toast.message}</Toast.Body>
        </Toast>
      </div>
      <Row className="mb-3 w-100 justify-content-center">
        <Col md={8} className="text-center">
          <h2>Workout Tracker: {exercise}</h2>
        </Col>
      </Row>
      {error && <Alert variant="danger" className="text-center w-100">{error}</Alert>}
      <Row className="justify-content-center align-items-center w-100">
        <Col xs={12} md={7} lg={6} className="position-relative d-flex justify-content-center align-items-center mb-3">
          <div style={{ position: "relative", width: 480, maxWidth: "100%" }}>
            <video ref={videoRef} width={480} height={360} style={{ borderRadius: 12, width: "100%", background: cameraActive ? "#000" : "#eee" }} playsInline muted autoPlay />
            <canvas ref={canvasRef} width={480} height={360} style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none", width: "100%" }} />
            {!cameraActive && !error && (
              <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(255,255,255,0.8)", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 12 }}>
                <span style={{ color: "#888", fontSize: 20 }}>Camera not active</span>
              </div>
            )}
          </div>
        </Col>
        <Col xs={12} md={5} lg={4} className="text-center d-flex flex-column align-items-center justify-content-center">
          <h1 style={{ fontSize: 64, fontWeight: 700 }}>{repCount}</h1>
          <ProgressBar now={progress} label={`${progress}%`} className="mb-3 w-100" style={{ height: 20, maxWidth: 320 }} />
          <div className="mb-2"><b>{feedback}</b></div>
          <div className="d-flex gap-2 justify-content-center mb-2">
            <Button variant="success" onClick={handleStart} disabled={isRunning}>Start</Button>
            <Button variant="danger" onClick={handleStop} disabled={!isRunning}>Stop</Button>
            <Button variant="secondary" onClick={handleReset}>Reset</Button>
          </div>
        </Col>
      </Row>
    </Container>
  );
}
