import { forwardRef, useEffect, useRef } from "react";
import { runPoseDetection } from "../utils/poseUtils";

const PoseCanvas = forwardRef(({ videoRef, isRunning, modelType, thresholds, sensitivity, source, onSessionEnd }, ref) => {
  const localCanvas = useRef();

  useEffect(() => {
    if (!isRunning) return;
    let stop = false;
    runPoseDetection({
      videoRef,
      canvasRef: localCanvas,
      modelType,
      thresholds,
      sensitivity,
      source,
      onSessionEnd,
      stopFlag: () => stop
    });
    return () => { stop = true; };
  }, [isRunning, modelType, thresholds, sensitivity, source]);

  return (
    <canvas
      ref={el => {
        localCanvas.current = el;
        if (ref) ref.current = el;
      }}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
      }}
      aria-label="Pose overlay"
    />
  );
});

export default PoseCanvas;
