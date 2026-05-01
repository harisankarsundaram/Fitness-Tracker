// poseUtils.js
// Core pose detection and rep counting logic for Fitness Trainer
// Uses @tensorflow-models/pose-detection (MoveNet/BlazePose)
// See README for algorithm explanation

import * as posedetection from "@tensorflow-models/pose-detection";
import * as tf from "@tensorflow/tfjs";

// Default thresholds per exercise
export function getDefaultThresholds(exerciseId) {
  // Example: sit-ups, squats, push-ups, jumping jacks, plank
  const defaults = {
    situp: { up: 120, down: 60 },
    squat: { up: 160, down: 90 },
    pushup: { up: 160, down: 90 },
    jumpingjack: { up: 170, down: 100 },
    plank: { up: 180, down: 170 }
  };
  return defaults[exerciseId] || { up: 160, down: 90 };
}

export async function loadPoseModel(modelType = "MoveNet") {
  if (modelType === "MoveNet") {
    return await posedetection.createDetector(posedetection.SupportedModels.MoveNet, {
      modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING
    });
  } else {
    return await posedetection.createDetector(posedetection.SupportedModels.BlazePose, {
      runtime: "tfjs"
    });
  }
}

// Utility: get angle between three points
export function getAngle(a, b, c) {
  const ab = { x: b.x - a.x, y: b.y - a.y };
  const cb = { x: b.x - c.x, y: b.y - c.y };
  const dot = ab.x * cb.x + ab.y * cb.y;
  const magAB = Math.sqrt(ab.x ** 2 + ab.y ** 2);
  const magCB = Math.sqrt(cb.x ** 2 + cb.y ** 2);
  const angle = Math.acos(dot / (magAB * magCB));
  return (angle * 180) / Math.PI;
}

// Normalize landmarks to hip width
function normalizeLandmarks(keypoints) {
  // Use left/right hip
  const leftHip = keypoints.find(k => k.name === "left_hip");
  const rightHip = keypoints.find(k => k.name === "right_hip");
  if (!leftHip || !rightHip) return keypoints;
  const hipWidth = Math.abs(leftHip.x - rightHip.x);
  return keypoints.map(k => ({ ...k, x: (k.x - leftHip.x) / hipWidth, y: (k.y - leftHip.y) / hipWidth }));
}

// Rep counting finite-state logic
export async function runPoseDetection({ videoRef, canvasRef, modelType, thresholds, sensitivity, source, onSessionEnd, stopFlag }) {
  const detector = await loadPoseModel(modelType);
  let state = "down";
  let reps = 0;
  let lastTransitionTime = Date.now();
  let lastAngles = [];
  let lastRepTime = 0;
  let accuracy = 100;
  let cadence = 0;

  function drawSkeleton(ctx, keypoints, usedJoints = []) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    keypoints.forEach(k => {
      ctx.beginPath();
      ctx.arc(k.x, k.y, usedJoints.includes(k.name) ? 8 : 4, 0, 2 * Math.PI);
      ctx.fillStyle = usedJoints.includes(k.name) ? "#f472b6" : "#38bdf8";
      ctx.fill();
    });
    // Draw lines (simple pairs)
    // ...existing code...
  }

  async function detectFrame() {
    if (stopFlag && stopFlag()) return;
    let poses = await detector.estimatePoses(videoRef.current);
    if (!poses || !poses[0]) {
      requestAnimationFrame(detectFrame);
      return;
    }
    let keypoints = poses[0].keypoints;
    keypoints = normalizeLandmarks(keypoints);
    // Example: sit-up uses shoulder-hip-knee angle
    let angle = getAngle(
      keypoints.find(k => k.name === "left_shoulder"),
      keypoints.find(k => k.name === "left_hip"),
      keypoints.find(k => k.name === "left_knee")
    );
    lastAngles.push(angle);
    if (lastAngles.length > 10) lastAngles.shift();
    // Hysteresis
    if (angle < thresholds.down * sensitivity && state === "up") {
      state = "down";
      lastTransitionTime = Date.now();
    } else if (angle > thresholds.up * sensitivity && state === "down") {
      state = "up";
      reps += 1;
      lastRepTime = (Date.now() - lastTransitionTime) / 1000;
      lastTransitionTime = Date.now();
    }
    // Accuracy estimation
    let modelScore = poses[0].score || 1;
    let angleStability = stddev(lastAngles);
    cadence = lastRepTime;
    accuracy = Math.round(
      modelScore * 100 - angleStability * 10 - (cadence < 0.5 ? 10 : 0)
    );
    // Draw overlay
    const ctx = canvasRef.current.getContext("2d");
    drawSkeleton(ctx, keypoints, ["left_shoulder", "left_hip", "left_knee"]);
    // Update HUD
    onSessionEnd && onSessionEnd({ reps, accuracy, cadence, lastRepTime });
    setTimeout(detectFrame, 1000 / 20); // 20 FPS
  }

  detectFrame();
}

function stddev(arr) {
  const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
  return Math.sqrt(arr.map(x => (x - mean) ** 2).reduce((a, b) => a + b, 0) / arr.length);
}

// ...additional utility functions for other exercises...
// See comments in code for how to add new exercise logic
