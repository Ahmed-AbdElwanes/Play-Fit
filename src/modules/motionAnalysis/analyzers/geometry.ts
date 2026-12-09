/**
 * PLAY FIT – Pure Biomechanical Geometry Utilities
 * 33-point MediaPipe landmark indexing:
 * 0=nose, 7=left_ear, 8=right_ear,
 * 11=left_shoulder, 12=right_shoulder, 13=left_elbow, 14=right_elbow, 15=left_wrist, 16=right_wrist,
 * 23=left_hip, 24=right_hip, 25=left_knee, 26=right_knee,
 * 27=left_ankle, 28=right_ankle, 29=left_heel, 30=right_heel, 31=left_foot_index, 32=right_foot_index
 */

import type {
  JointAnglesSnapshot,
  PoseLandmarkPoint,
} from "../../../types/motionAnalysis";

export function roundTo(val: number, decimals = 1): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

/**
 * Interior angle at vertex B formed by segments BA and BC in degrees [0, 180].
 */
export function angleDeg2D(
  a: PoseLandmarkPoint | undefined,
  b: PoseLandmarkPoint | undefined,
  c: PoseLandmarkPoint | undefined,
  minConf = 0.45
): number | null {
  if (!a || !b || !c) return null;
  if (a.visibility < minConf || b.visibility < minConf || c.visibility < minConf) {
    return null;
  }
  const bax = a.x - b.x;
  const bay = a.y - b.y;
  const bcx = c.x - b.x;
  const bcy = c.y - b.y;
  const magA = Math.hypot(bax, bay);
  const magC = Math.hypot(bcx, bcy);
  if (magA < 1e-5 || magC < 1e-5) return null;
  const cos = Math.max(-1, Math.min(1, (bax * bcx + bay * bcy) / (magA * magC)));
  return roundTo((Math.acos(cos) * 180) / Math.PI, 1);
}

/**
 * Horizontal tilt angle in degrees relative to flat horizontal line (signed).
 */
export function horizontalTiltDeg(
  left: PoseLandmarkPoint | undefined,
  right: PoseLandmarkPoint | undefined,
  minConf = 0.45
): number | null {
  if (!left || !right) return null;
  if (left.visibility < minConf || right.visibility < minConf) return null;
  const dx = Math.abs(right.x - left.x);
  if (dx < 1e-4) return null;
  const dy = right.y - left.y;
  return roundTo((Math.atan2(dy, dx) * 180) / Math.PI, 1);
}

/**
 * Inclination from vertical axis in degrees [0, 90] (0 = perfectly upright).
 */
export function verticalInclinationDeg(
  topX: number,
  topY: number,
  bottomX: number,
  bottomY: number
): number | null {
  const dx = topX - bottomX;
  const dy = bottomY - topY; // y increases downward in image coordinates
  const mag = Math.hypot(dx, dy);
  if (mag < 1e-5) return null;
  const deg = (Math.atan2(Math.abs(dx), Math.max(1e-5, Math.abs(dy))) * 180) / Math.PI;
  return roundTo(deg, 1);
}

/**
 * Bilateral symmetry index in percent [0, 100], 100 = identical L & R.
 */
export function bilateralSymmetryPct(
  leftVal: number | null | undefined,
  rightVal: number | null | undefined
): number | null {
  if (
    typeof leftVal !== "number" ||
    typeof rightVal !== "number" ||
    !Number.isFinite(leftVal) ||
    !Number.isFinite(rightVal)
  ) {
    return null;
  }
  const denom = Math.max(Math.abs(leftVal), Math.abs(rightVal));
  if (denom < 1e-5) return 100;
  const diff = Math.abs(leftVal - rightVal);
  return roundTo(Math.max(0, Math.min(100, (1 - diff / denom) * 100)), 1);
}

export function meanOf(values: Array<number | null | undefined>): number | null {
  const valid = values.filter(
    (v): v is number => typeof v === "number" && Number.isFinite(v)
  );
  if (valid.length === 0) return null;
  return roundTo(valid.reduce((s, v) => s + v, 0) / valid.length, 2);
}

export function stdDevOf(values: number[]): number | null {
  if (values.length < 2) return 0;
  const avg = values.reduce((s, v) => s + v, 0) / values.length;
  const variance =
    values.reduce((s, v) => s + Math.pow(v - avg, 2), 0) / values.length;
  return Math.sqrt(variance);
}

/**
 * Evaluates full-body visibility inside camera frame bounds [0.015, 0.985].
 */
export function evaluateBodyVisibility(
  landmarks: PoseLandmarkPoint[],
  minConf = 0.45
): { fullBodyVisible: boolean; meanConfidence: number; missingRegions: string[] } {
  const coreIndices = [0, 11, 12, 23, 24, 25, 26, 27, 28];
  const confs = coreIndices.map((i) => landmarks[i]?.visibility ?? 0);
  const meanConfidence = roundTo(
    confs.reduce((s, c) => s + c, 0) / coreIndices.length,
    3
  );

  const inFrame = (i: number) => {
    const p = landmarks[i];
    return (
      !!p &&
      p.visibility >= minConf &&
      p.x >= 0.015 &&
      p.x <= 0.985 &&
      p.y >= 0.015 &&
      p.y <= 0.985
    );
  };

  const missingRegions: string[] = [];
  if (!inFrame(0)) missingRegions.push("head");
  if (!inFrame(11) && !inFrame(12)) missingRegions.push("shoulders");
  if (!inFrame(23) && !inFrame(24)) missingRegions.push("hips");
  if (!inFrame(25) && !inFrame(26)) missingRegions.push("knees");
  if (!inFrame(27) && !inFrame(28)) missingRegions.push("ankles");

  return {
    fullBodyVisible: missingRegions.length === 0,
    meanConfidence,
    missingRegions,
  };
}

/**
 * Extracts all primary joint & alignment angles for a single 33-point frame.
 */
export function extractJointAngles(
  lm: PoseLandmarkPoint[],
  minConf = 0.45
): JointAnglesSnapshot {
  const lSh = lm[11];
  const rSh = lm[12];
  const lHip = lm[23];
  const rHip = lm[24];
  const lEar = lm[7];
  const rEar = lm[8];

  let torsoInclinationDeg: number | null = null;
  if (
    lSh?.visibility >= minConf &&
    rSh?.visibility >= minConf &&
    lHip?.visibility >= minConf &&
    rHip?.visibility >= minConf
  ) {
    torsoInclinationDeg = verticalInclinationDeg(
      (lSh.x + rSh.x) / 2,
      (lSh.y + rSh.y) / 2,
      (lHip.x + rHip.x) / 2,
      (lHip.y + rHip.y) / 2
    );
  } else if (lSh?.visibility >= minConf && lHip?.visibility >= minConf) {
    torsoInclinationDeg = verticalInclinationDeg(lSh.x, lSh.y, lHip.x, lHip.y);
  } else if (rSh?.visibility >= minConf && rHip?.visibility >= minConf) {
    torsoInclinationDeg = verticalInclinationDeg(rSh.x, rSh.y, rHip.x, rHip.y);
  }

  // Forward head shift ratio (side view): horizontal ear-to-shoulder distance / torso height
  let headForwardShiftRatio: number | null = null;
  const activeEar =
    (lEar?.visibility ?? 0) >= (rEar?.visibility ?? 0) ? lEar : rEar;
  const activeSh =
    (lEar?.visibility ?? 0) >= (rEar?.visibility ?? 0) ? lSh : rSh;
  const activeHip =
    (lEar?.visibility ?? 0) >= (rEar?.visibility ?? 0) ? lHip : rHip;
  if (
    activeEar?.visibility >= minConf &&
    activeSh?.visibility >= minConf &&
    activeHip?.visibility >= minConf
  ) {
    const torsoH = Math.hypot(activeSh.x - activeHip.x, activeSh.y - activeHip.y);
    if (torsoH > 0.05) {
      headForwardShiftRatio = roundTo(
        Math.abs(activeEar.x - activeSh.x) / torsoH,
        3
      );
    }
  }

  // Frontal knee valgus / alignment angle deviation from 180° straight hip-knee-ankle line
  const leftKneeDeg = angleDeg2D(lm[23], lm[25], lm[27], minConf);
  const rightKneeDeg = angleDeg2D(lm[24], lm[26], lm[28], minConf);

  // Compute signed frontal valgus deviation (positive = inward collapse)
  let leftKneeValgusDeg: number | null = null;
  let rightKneeValgusDeg: number | null = null;
  if (leftKneeDeg !== null && lm[23] && lm[25] && lm[27]) {
    const midHipAnkX = (lm[23].x + lm[27].x) / 2;
    const isInward = lm[25].x < midHipAnkX; // in normalized image coords, subject's left is typically larger x in front view
    leftKneeValgusDeg = roundTo((180 - leftKneeDeg) * (isInward ? 1 : -1), 1);
  }
  if (rightKneeDeg !== null && lm[24] && lm[26] && lm[28]) {
    const midHipAnkX = (lm[24].x + lm[28].x) / 2;
    const isInward = lm[26].x > midHipAnkX;
    rightKneeValgusDeg = roundTo((180 - rightKneeDeg) * (isInward ? 1 : -1), 1);
  }

  return {
    leftKneeDeg,
    rightKneeDeg,
    leftHipDeg: angleDeg2D(lm[11], lm[23], lm[25], minConf),
    rightHipDeg: angleDeg2D(lm[12], lm[24], lm[26], minConf),
    leftShoulderDeg: angleDeg2D(lm[23], lm[11], lm[13], minConf),
    rightShoulderDeg: angleDeg2D(lm[24], lm[12], lm[14], minConf),
    leftElbowDeg: angleDeg2D(lm[11], lm[13], lm[15], minConf),
    rightElbowDeg: angleDeg2D(lm[12], lm[14], lm[16], minConf),
    leftAnkleDeg: angleDeg2D(lm[25], lm[27], lm[31], minConf),
    rightAnkleDeg: angleDeg2D(lm[26], lm[28], lm[32], minConf),
    torsoInclinationDeg,
    shoulderTiltDeg: horizontalTiltDeg(lSh, rSh, minConf),
    hipTiltDeg: horizontalTiltDeg(lHip, rHip, minConf),
    headTiltDeg: horizontalTiltDeg(lEar, rEar, minConf),
    headForwardShiftRatio,
    leftKneeValgusDeg,
    rightKneeValgusDeg,
  };
}

export function compactLandmarks(
  lm: PoseLandmarkPoint[]
): Array<[number, number, number]> {
  return lm.map((p) => [
    roundTo(p.x, 3),
    roundTo(p.y, 3),
    roundTo(p.visibility, 2),
  ]);
}
