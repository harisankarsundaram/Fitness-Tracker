import React, { useRef, useEffect, useState } from 'react';
import { Button, Alert, Toast } from 'react-bootstrap';
import * as poseDetection from '@tensorflow-models/pose-detection';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';

// draw keypoints (smaller dots)
function drawKeypoints(ctx, keypoints) {
  keypoints.forEach((keypoint) => {
    if (keypoint.score > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(keypoint.x, keypoint.y, 5, 0, 2 * Math.PI); // increased radius (~+25%)
      ctx.fillStyle = 'rgb(0,255,0)';
      ctx.shadowColor = 'black';
      ctx.shadowBlur = 2;
      ctx.fill();
      ctx.restore();
    }
  });
}

function drawSkeleton(ctx, keypoints, edges) {
  edges.forEach(([i, j]) => {
    if (keypoints[i] && keypoints[j] && keypoints[i].score > 0.5 && keypoints[j].score > 0.5) {
      ctx.beginPath();
      ctx.moveTo(keypoints[i].x, keypoints[i].y);
      ctx.lineTo(keypoints[j].x, keypoints[j].y);
      ctx.strokeStyle = 'rgb(255,0,0)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });
}

function getAngle(a, b, c) {
  const ab = { x: b.x - a.x, y: b.y - a.y };
  const cb = { x: b.x - c.x, y: b.y - c.y };
  const dot = ab.x * cb.x + ab.y * cb.y;
  const magAB = Math.sqrt(ab.x * ab.x + ab.y * ab.y);
  const magCB = Math.sqrt(cb.x * cb.x + cb.y * cb.y);
  const angle = Math.acos(Math.max(-1, Math.min(1, dot / (magAB * magCB))));
  return (angle * 180) / Math.PI;
}

function useRepCounter(exercise, keypoints, isActive) {
  const [reps, setReps] = useState(0);
  const [status, setStatus] = useState('');
  const [lastDown, setLastDown] = useState(false);
  const [lastPush, setLastPush] = useState(false);
  const [lastCurl, setLastCurl] = useState(false);
  const [lastJack, setLastJack] = useState(false);
  const [lastShoulder, setLastShoulder] = useState(false);
  const [goodRep, setGoodRep] = useState(false);

  useEffect(() => {
    if (!isActive || !keypoints || keypoints.filter(k => k.score > 0.5).length < 8) {
      setStatus('No/Low pose confidence');
      setGoodRep(false);
      return;
    }
    const get = (name) => keypoints.find(k => k.name === name || k.part === name);
    if (exercise === 'squat') {
      const leftHip = get('left_hip'), leftKnee = get('left_knee'), leftAnkle = get('left_ankle');
      const rightHip = get('right_hip'), rightKnee = get('right_knee'), rightAnkle = get('right_ankle');
      let angles = [];
      if (leftHip && leftKnee && leftAnkle) angles.push(getAngle(leftHip, leftKnee, leftAnkle));
      if (rightHip && rightKnee && rightAnkle) angles.push(getAngle(rightHip, rightKnee, rightAnkle));
      if (angles.length) {
        const avgAngle = angles.reduce((a, b) => a + b, 0) / angles.length;
        if (avgAngle < 90) {
          setStatus('Down');
          setGoodRep(false);
          if (!lastDown) setLastDown(true);
        } else if (avgAngle > 160) {
          setStatus('Up');
          if (lastDown) {
            setReps((r) => r + 1);
            setLastDown(false);
            setStatus('Good rep!');
            setGoodRep(true);
          }
        } else {
          setStatus('In motion');
          setGoodRep(false);
        }
      }
    } else if (exercise === 'pushup') {
      const leftShoulder = get('left_shoulder'), leftElbow = get('left_elbow'), leftWrist = get('left_wrist');
      const rightShoulder = get('right_shoulder'), rightElbow = get('right_elbow'), rightWrist = get('right_wrist');
      let angles = [];
      if (leftShoulder && leftElbow && leftWrist) angles.push(getAngle(leftShoulder, leftElbow, leftWrist));
      if (rightShoulder && rightElbow && rightWrist) angles.push(getAngle(rightShoulder, rightElbow, rightWrist));
      if (angles.length) {
        const avgAngle = angles.reduce((a, b) => a + b, 0) / angles.length;
        if (avgAngle < 90) {
          setStatus('Down');
          setGoodRep(false);
          if (!lastPush) setLastPush(true);
        } else if (avgAngle > 160) {
          setStatus('Up');
          if (lastPush) {
            setReps((r) => r + 1);
            setLastPush(false);
            setStatus('Good rep!');
            setGoodRep(true);
          }
        } else {
          setStatus('In motion');
          setGoodRep(false);
        }
      }
    } else if (exercise === 'bicep_curl') {
      const leftShoulder = get('left_shoulder'), leftElbow = get('left_elbow'), leftWrist = get('left_wrist');
      const rightShoulder = get('right_shoulder'), rightElbow = get('right_elbow'), rightWrist = get('right_wrist');
      let angles = [];
      if (leftShoulder && leftElbow && leftWrist) angles.push(getAngle(leftShoulder, leftElbow, leftWrist));
      if (rightShoulder && rightElbow && rightWrist) angles.push(getAngle(rightShoulder, rightElbow, rightWrist));
      if (angles.length) {
        const avgAngle = angles.reduce((a, b) => a + b, 0) / angles.length;
        if (avgAngle < 50) {
          setStatus('Curl Up');
          setGoodRep(false);
          if (!lastCurl) setLastCurl(true);
        } else if (avgAngle > 160) {
          setStatus('Curl Down');
          if (lastCurl) {
            setReps((r) => r + 1);
            setLastCurl(false);
            setStatus('Good rep!');
            setGoodRep(true);
          }
        } else {
          setStatus('In motion');
          setGoodRep(false);
        }
      }
    } else if (exercise === 'jumping_jack') {
      // simple jumping jack detection using normalized wrist spread
      const lw = get('left_wrist'), rw = get('right_wrist');
      const ls = get('left_shoulder'), rs = get('right_shoulder');
      const la = get('left_ankle'), ra = get('right_ankle');
      if (lw && rw && ls && rs) {
        const wristDist = Math.hypot(lw.x - rw.x, lw.y - rw.y);
        const shoulderDist = Math.hypot(ls.x - rs.x, ls.y - rs.y) || 1;
        const norm = wristDist / shoulderDist;
        // thresholds chosen empirically: open ~ >1.9, closed <1.25
        if (norm > 1.9) {
          setStatus('Open (Jack)');
          setGoodRep(false);
          if (!lastJack) setLastJack(true);
        } else if (norm < 1.25) {
          setStatus('Closed (Jack)');
          if (lastJack) {
            setReps(r => r + 1);
            setLastJack(false);
            setStatus('Good rep!');
            setGoodRep(true);
          }
        } else {
          setStatus('In motion');
          setGoodRep(false);
        }
      }
    } else if (exercise === 'shoulder_press') {
      // shoulder press: measure elbow angle (shoulder-elbow-wrist)
      const leftShoulder = get('left_shoulder'), leftElbow = get('left_elbow'), leftWrist = get('left_wrist');
      const rightShoulder = get('right_shoulder'), rightElbow = get('right_elbow'), rightWrist = get('right_wrist');
      let anglesSP = [];
      if (leftShoulder && leftElbow && leftWrist) anglesSP.push(getAngle(leftShoulder, leftElbow, leftWrist));
      if (rightShoulder && rightElbow && rightWrist) anglesSP.push(getAngle(rightShoulder, rightElbow, rightWrist));
      if (anglesSP.length) {
        const avgAngle = anglesSP.reduce((a, b) => a + b, 0) / anglesSP.length;
        // when arms down (rest) angle ~ >150, when pressed overhead ~ <90
        if (avgAngle > 150) {
          setStatus('Down (Press)');
          setGoodRep(false);
          if (!lastShoulder) setLastShoulder(true);
        } else if (avgAngle < 90) {
          setStatus('Up (Press)');
          if (lastShoulder) {
            setReps((r) => r + 1);
            setLastShoulder(false);
            setStatus('Good rep!');
            setGoodRep(true);
          }
        } else {
          setStatus('In motion');
          setGoodRep(false);
        }
      }
    }
  }, [keypoints, isActive, exercise, lastDown, lastPush, lastCurl, lastJack, lastShoulder]);

  return { reps, status, setReps, goodRep };
}

const EDGES = [
  [5, 7], [7, 9], [6, 8], [8, 10], // arms
  [5, 6], [5, 11], [6, 12], // shoulders/torso
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], // legs
];

export default function WorkoutChecker({ onSessionEnd }) {
  const videoRef = useRef();
  const canvasRef = useRef();
  const [detector, setDetector] = useState(null);
  const [keypoints, setKeypoints] = useState(null);
  const [isActive, setIsActive] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState('');
  const [exercise, setExercise] = useState('');
  const [exerciseConfirmed, setExerciseConfirmed] = useState(false);
  const { reps, status, setReps, goodRep } = useRepCounter(exercise, keypoints, isActive);
  const [toast, setToast] = useState({ show: false, message: '', bg: 'success' });

  useEffect(() => {
    async function loadDetector() {
      try {
        await tf.setBackend('webgl');
        await tf.ready();
        let d;
        try {
          d = await poseDetection.createDetector(poseDetection.SupportedModels.MoveNet, { modelType: 'SinglePose.Thunder' });
        } catch (err) {
          d = await poseDetection.createDetector(poseDetection.SupportedModels.MoveNet, { modelType: 'SinglePose.Lightning' });
        }
        setDetector(d);
      } catch (e) {
        setError('Failed to load pose model: ' + (e?.message || e));
      }
    }
    loadDetector();
  }, []);

  useEffect(() => {
    if (!exerciseConfirmed) return;
    let stream;
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((s) => {
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => setError('Webcam access denied.'));
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, [exerciseConfirmed]);

  useEffect(() => {
    let animationId;
    async function detectPose() {
      if (detector && videoRef.current && isActive) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas) {
          const vw = video.videoWidth || video.width || 960;
          const vh = video.videoHeight || video.height || 720;
          if (canvas.width !== vw || canvas.height !== vh) {
            canvas.width = vw;
            canvas.height = vh;
          }
        }
        // ask detector to flip horizontally so keypoints align with mirrored video/CSS
        const poses = await detector.estimatePoses(videoRef.current, { flipHorizontal: true });
        if (poses && poses[0] && poses[0].keypoints) {
          const namedKeypoints = poses[0].keypoints.map((k, i) => ({
            ...k,
            name: k.name || k.part || (poseDetection.util.getKeypointName ? poseDetection.util.getKeypointName(i) : ''),
          }));
          setKeypoints(namedKeypoints);
          const ctx = canvasRef.current.getContext('2d');
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          drawKeypoints(ctx, namedKeypoints);
          drawSkeleton(ctx, namedKeypoints, EDGES);
        }
      }
      animationId = requestAnimationFrame(detectPose);
    }
    if (isActive) {
      detectPose();
      setStartTime(Date.now());
    } else {
      if (startTime) setDuration(d => d + (Date.now() - startTime));
    }
    return () => cancelAnimationFrame(animationId);
  }, [detector, isActive, exerciseConfirmed]);

  function handleReset() {
    setReps(0);
    setDuration(0);
    setStartTime(null);
    setKeypoints(null);
    setIsActive(false);
  }

  async function handleEnd() {
    setIsActive(false);
    const session = { exercise, reps, duration: Math.floor(duration / 1000), timestamp: new Date().toISOString() };
    try {
      const api = (await import('../utils/api')).default;
      await api.post('/api/workouts', session);
      setToast({ show: true, message: 'Session saved', bg: 'success' });
      if (onSessionEnd) onSessionEnd(session);
    } catch (e) {
      try {
        await fetch('/api/workoutSession', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(session) });
        setToast({ show: true, message: 'Session saved (fallback)', bg: 'success' });
        if (onSessionEnd) onSessionEnd(session);
      } catch (err) {
        setError('Failed to save session.');
        setToast({ show: true, message: 'Failed to save session', bg: 'danger' });
      }
    }
  }

  return (
    <div style={{ marginTop: '-40px', width: '100vw', height: '100vh', margin: 0, padding: 0, background: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 2000 }}>
        <Toast onClose={() => setToast(t => ({ ...t, show: false }))} show={toast.show} bg={toast.bg} delay={3000} autohide>
          <Toast.Body style={{ color: toast.bg === 'dark' ? '#fff' : undefined }}>{toast.message}</Toast.Body>
        </Toast>
      </div>
      <div style={{ width: '95vw', height: '90vh', background: 'white', borderRadius: 16, boxShadow: '0 4px 32px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <h3 className="text-center mb-4">AI Workout Checker</h3>
        {!exerciseConfirmed ? (
          <>
            <div className="mb-3">
              <label htmlFor="exercise-select" className="form-label"><strong>Choose Exercise:</strong></label>
              <select id="exercise-select" className="form-select" value={exercise} onChange={e => setExercise(e.target.value)}>
                <option value="">-- Select --</option>
                <option value="squat">Squat</option>
                <option value="pushup">Push-up</option>
                <option value="bicep_curl">Bicep Curl</option>
                  <option value="jumping_jack">Jumping Jack</option>
                  <option value="shoulder_press">Shoulder Press</option>
              </select>
            </div>
            <Button variant="primary" disabled={!exercise} onClick={() => setExerciseConfirmed(true)}>Start AI Checker</Button>
          </>
        ) : (
          <div style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
            <div style={{ flex: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
              <div style={{ position: 'relative', width: '100%', maxWidth: 960, height: '80vh', background: '#111', borderRadius: 16, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <video ref={videoRef} width={960} height={720} style={{ borderRadius: 16, background: '#222', width: '100%', height: '100%', transform: 'scaleX(-1)' }} autoPlay muted playsInline />
                <canvas ref={canvasRef} width={960} height={720} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', width: '100%', height: '100%', transform: 'scaleX(-1)' }} />
                <div style={{ position: 'absolute', left: 10, top: 10, background: 'rgba(0,0,0,0.7)', color: '#0f0', padding: '6px 12px', borderRadius: 8, fontSize: 16, zIndex: 10 }}>
                  {keypoints && keypoints.length > 0 ? `Pose detected: ${keypoints.filter(k => k.score > 0.3).length} keypoints (raw: ${keypoints.length})` : detector ? 'No pose detected (camera ok, model loaded)' : 'Loading model...'}
                </div>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 260, maxWidth: 350, height: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
              <div className="mb-3 w-100 text-center"><strong>Reps:</strong> {reps}</div>
              <div className="mb-3 w-100 text-center"><strong>Status:</strong> {status}{goodRep && <span style={{color: 'green', fontWeight: 700, marginLeft: 8}}>✔</span>}{!goodRep && status === 'In motion' && <span style={{color: 'orange', fontWeight: 700, marginLeft: 8}}>•</span>}</div>
              <div className="d-flex flex-column gap-2 w-100 align-items-center">
                <Button variant={isActive ? 'warning' : 'success'} className="w-75" onClick={() => setIsActive(a => !a)}>{isActive ? 'Pause' : 'Start'}</Button>
                <Button variant="danger" className="w-75" onClick={handleEnd} disabled={reps === 0}>Finish</Button>
                <Button variant="secondary" className="w-75" onClick={handleReset}>Reset</Button>
              </div>
              <div className="text-center mt-3"><small>Duration: {Math.floor(duration / 1000)}s</small></div>
              {error && <Alert variant="danger" className="mt-2 w-100">{error}</Alert>}
              {!error && isActive && (!keypoints || keypoints.filter(k => k.score > 0.3).length < 3) && (
                <Alert variant="warning" className="mt-2 w-100">No pose detected. Make sure you are visible in the camera, there is enough light, and your whole body is in frame.<br/><span style={{fontSize:12}}>Debug: Model loaded: {detector ? 'yes' : 'no'}, Keypoints: {keypoints ? keypoints.length : 0}</span></Alert>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
