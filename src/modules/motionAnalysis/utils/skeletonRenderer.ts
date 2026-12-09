/**
 * PLAY FIT – 2D Canvas 33-Point Skeleton Overlay Renderer
 * Draws anatomical connections, confidence-coded joints, joint angle labels,
 * posture alignment reference lines, and full-body visibility frame guides.
 */

import type {
  JointAnglesSnapshot,
  MotionTestId,
  PoseLandmarkPoint,
} from "../../../types/motionAnalysis";

// Standard MediaPipe 33-point anatomical connections
export const POSE_CONNECTIONS: ReadonlyArray<[number, number]> = [
  // Face / Head reference
  [0, 2],
  [2, 7],
  [0, 5],
  [5, 8],
  // Torso
  [11, 12],
  [11, 23],
  [12, 24],
  [23, 24],
  // Left Arm
  [11, 13],
  [13, 15],
  [15, 17],
  [15, 19],
  [15, 21],
  // Right Arm
  [12, 14],
  [14, 16],
  [16, 18],
  [16, 20],
  [16, 22],
  // Left Leg
  [23, 25],
  [25, 27],
  [27, 29],
  [27, 31],
  [29, 31],
  // Right Leg
  [24, 26],
  [26, 28],
  [28, 30],
  [28, 32],
  [30, 32],
];

const KEY_JOINT_INDICES = new Set([
  0, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32,
]);

export interface SkeletonRenderOptions {
  mirror?: boolean;
  showAngles?: boolean;
  showAlignmentGuides?: boolean;
  testId?: MotionTestId;
  angles?: JointAnglesSnapshot | null;
  fullBodyVisible?: boolean;
  minConfidence?: number;
}

function getConfidenceColor(conf: number): string {
  if (conf >= 0.72) return "#10b981"; // PlayFit Emerald (high confidence)
  if (conf >= 0.48) return "#facc15"; // PlayFit Yellow (moderate)
  return "#f43f5e"; // Rose (low)
}

export function expandCompactLandmarks(
  compact: Array<[number, number, number]>
): PoseLandmarkPoint[] {
  return compact.map(([x, y, visibility]) => ({ x, y, z: 0, visibility }));
}

export function renderSkeletonOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  landmarks: PoseLandmarkPoint[] | null,
  options: SkeletonRenderOptions = {}
) {
  ctx.clearRect(0, 0, width, height);

  const {
    mirror = false,
    showAngles = true,
    showAlignmentGuides = true,
    testId = "posture_front",
    angles = null,
    fullBodyVisible = false,
    minConfidence = 0.45,
  } = options;

  const px = (x: number) => (mirror ? (1 - x) * width : x * width);
  const py = (y: number) => y * height;

  // Subtle corner framing brackets for full-body guidance
  const padX = Math.round(width * 0.06);
  const padY = Math.round(height * 0.05);
  const brLen = Math.min(width, height) * 0.045;
  ctx.save();
  ctx.strokeStyle = fullBodyVisible
    ? "rgba(16, 185, 129, 0.75)"
    : "rgba(250, 204, 21, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(padX, padY + brLen);
  ctx.lineTo(padX, padY);
  ctx.lineTo(padX + brLen, padY);
  // Top-right
  ctx.moveTo(width - padX - brLen, padY);
  ctx.lineTo(width - padX, padY);
  ctx.lineTo(width - padX, padY + brLen);
  // Bottom-left
  ctx.moveTo(padX, height - padY - brLen);
  ctx.lineTo(padX, height - padY);
  ctx.lineTo(padX + brLen, height - padY);
  // Bottom-right
  ctx.moveTo(width - padX - brLen, height - padY);
  ctx.lineTo(width - padX, height - padY);
  ctx.lineTo(width - padX, height - padY - brLen);
  ctx.stroke();
  ctx.restore();

  if (!landmarks || landmarks.length < 33) return;

  // Optional posture alignment reference lines (plumb line & horizontal bars)
  if (
    showAlignmentGuides &&
    (testId === "posture_front" ||
      testId === "posture_side" ||
      testId === "single_leg_balance" ||
      testId === "squat")
  ) {
    const lHip = landmarks[23];
    const rHip = landmarks[24];
    const lSh = landmarks[11];
    const rSh = landmarks[12];
    const lAnk = landmarks[27];
    const rAnk = landmarks[28];

    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.5;

    // Vertical plumb line centered at ankle midpoint
    if (lAnk.visibility >= 0.4 && rAnk.visibility >= 0.4) {
      const midAnkX = px((lAnk.x + rAnk.x) / 2);
      ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
      ctx.beginPath();
      ctx.moveTo(midAnkX, padY);
      ctx.lineTo(midAnkX, height - padY);
      ctx.stroke();
    }

    // Horizontal reference bars for front posture
    if (testId === "posture_front" || testId === "single_leg_balance") {
      if (lSh.visibility >= 0.45 && rSh.visibility >= 0.45) {
        const avgY = py((lSh.y + rSh.y) / 2);
        ctx.strokeStyle = "rgba(16, 185, 129, 0.45)";
        ctx.beginPath();
        ctx.moveTo(px(lSh.x) - 36, avgY);
        ctx.lineTo(px(rSh.x) + 36, avgY);
        ctx.stroke();
      }
      if (lHip.visibility >= 0.45 && rHip.visibility >= 0.45) {
        const avgY = py((lHip.y + rHip.y) / 2);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        ctx.beginPath();
        ctx.moveTo(px(lHip.x) - 36, avgY);
        ctx.lineTo(px(rHip.x) + 36, avgY);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Draw skeletal connections
  const lineW = Math.max(2, Math.min(4.5, width / 260));
  for (const [aIdx, bIdx] of POSE_CONNECTIONS) {
    const a = landmarks[aIdx];
    const b = landmarks[bIdx];
    if (!a || !b) continue;
    const minVis = Math.min(a.visibility, b.visibility);
    if (minVis < 0.25) continue;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px(a.x), py(a.y));
    ctx.lineTo(px(b.x), py(b.y));
    ctx.lineWidth = lineW;
    ctx.lineCap = "round";
    ctx.strokeStyle = getConfidenceColor(minVis);
    ctx.globalAlpha = minVis < minConfidence ? 0.4 : 0.92;
    if (minVis < minConfidence) {
      ctx.setLineDash([4, 4]);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Draw 33 joint landmarks
  const radius = Math.max(3, Math.min(6, width / 200));
  landmarks.forEach((pt, idx) => {
    if (pt.visibility < 0.25) return;
    const isMajor = KEY_JOINT_INDICES.has(idx);
    const x = px(pt.x);
    const y = py(pt.y);

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, isMajor ? radius : radius * 0.65, 0, Math.PI * 2);
    ctx.fillStyle = getConfidenceColor(pt.visibility);
    ctx.fill();
    if (isMajor) {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#064e3b";
      ctx.stroke();
    }
    ctx.restore();
  });

  // Draw joint angle numeric callouts (always upright, never mirrored)
  if (showAngles && angles) {
    const drawAngleTag = (landmarkIdx: number, deg: number | null, dx: number, dy: number) => {
      if (deg === null || !Number.isFinite(deg)) return;
      const pt = landmarks[landmarkIdx];
      if (!pt || pt.visibility < minConfidence) return;
      const text = `${Math.round(deg)}°`;
      const tx = px(pt.x) + dx;
      const ty = py(pt.y) + dy;

      ctx.save();
      ctx.font = `700 ${Math.max(10, Math.min(13, Math.round(width / 75)))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      const metrics = ctx.measureText(text);
      const padH = 5;
      const boxW = metrics.width + padH * 2;
      const boxH = 18;
      ctx.fillStyle = "rgba(6, 24, 18, 0.82)";
      ctx.strokeStyle = "rgba(250, 204, 21, 0.7)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(tx - boxW / 2, ty - boxH / 2, boxW, boxH, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, tx, ty + 0.5);
      ctx.restore();
    };

    drawAngleTag(25, angles.leftKneeDeg, mirror ? -28 : 28, 0);
    drawAngleTag(26, angles.rightKneeDeg, mirror ? 28 : -28, 0);
    drawAngleTag(23, angles.leftHipDeg, mirror ? -30 : 30, -10);
    drawAngleTag(24, angles.rightHipDeg, mirror ? 30 : -30, -10);

    if (
      testId === "shoulder_ankle_mobility" ||
      testId === "running_mechanics"
    ) {
      drawAngleTag(11, angles.leftShoulderDeg, mirror ? -28 : 28, -12);
      drawAngleTag(12, angles.rightShoulderDeg, mirror ? 28 : -28, -12);
    }
    if (testId === "running_mechanics") {
      drawAngleTag(13, angles.leftElbowDeg, mirror ? -24 : 24, 0);
      drawAngleTag(14, angles.rightElbowDeg, mirror ? 24 : -24, 0);
    }
    if (testId === "shoulder_ankle_mobility") {
      drawAngleTag(27, angles.leftAnkleDeg, mirror ? -26 : 26, 8);
      drawAngleTag(28, angles.rightAnkleDeg, mirror ? 26 : -26, 8);
    }
  }
}
