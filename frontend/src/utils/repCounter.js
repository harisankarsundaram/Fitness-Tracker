// Utility for rep counting logic for different exercises
// Extend this for more exercises
export function getSquatAngle(keypoints, getAngle) {
  const leftHip = keypoints.find(k => k.name === 'left_hip');
  const leftKnee = keypoints.find(k => k.name === 'left_knee');
  const leftAnkle = keypoints.find(k => k.name === 'left_ankle');
  if (leftHip && leftKnee && leftAnkle) {
    return getAngle(leftHip, leftKnee, leftAnkle);
  }
  return null;
}
