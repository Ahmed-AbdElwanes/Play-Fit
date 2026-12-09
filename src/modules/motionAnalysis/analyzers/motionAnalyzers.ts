/**
 * PLAY FIT – Domain Biomechanical Analyzers (Phases 4–7)
 * Covers:
 *  - Body Posture (front & side) — observational indicators only, NO medical diagnoses
 *  - Vertical Jump (single & repeated jumps, flight time, est. height, landing symmetry & stability)
 *  - Running Mechanics (cadence, stride cycle, symmetry, calibrated distance + external timing ONLY)
 *  - Functional Movement (squat, single-leg squat, single-leg balance, forward lunge, mobility)
 */

import type {
  CameraCalibrationConfig,
  JointAnglesSnapshot,
  JumpTrialResult,
  MotionFrameSample,
  MotionIndicatorItem,
  MotionTestConfiguration,
  MotionTestId,
  PoseLandmarkPoint,
} from "../../../types/motionAnalysis";
import {
  bilateralSymmetryPct,
  compactLandmarks,
  evaluateBodyVisibility,
  extractJointAngles,
  meanOf,
  roundTo,
  stdDevOf,
} from "./geometry";

const GRAVITY_MPS2 = 9.81;

const ANGLE_KEYS: Array<keyof JointAnglesSnapshot> = [
  "leftKneeDeg",
  "rightKneeDeg",
  "leftHipDeg",
  "rightHipDeg",
  "leftShoulderDeg",
  "rightShoulderDeg",
  "leftElbowDeg",
  "rightElbowDeg",
  "leftAnkleDeg",
  "rightAnkleDeg",
  "torsoInclinationDeg",
  "shoulderTiltDeg",
  "hipTiltDeg",
  "headTiltDeg",
  "headForwardShiftRatio",
  "leftKneeValgusDeg",
  "rightKneeValgusDeg",
];

/**
 * Lightweight frame-level phase classifier for real-time HUD feedback.
 */
export function classifyLivePhase(
  testId: MotionTestId,
  angles: JointAnglesSnapshot,
  hipMidY: number | null,
  baselineHipY: number | null,
  sideEvaluated: "bilateral" | "left" | "right" = "bilateral"
): string {
  const avgKnee = meanOf([angles.leftKneeDeg, angles.rightKneeDeg]);
  const workingKnee =
    sideEvaluated === "left"
      ? angles.leftKneeDeg
      : sideEvaluated === "right"
      ? angles.rightKneeDeg
      : avgKnee;

  switch (testId) {
    case "posture_front":
    case "posture_side":
      return "static_hold";
    case "vertical_jump": {
      if (hipMidY !== null && baselineHipY !== null) {
        const delta = baselineHipY - hipMidY; // positive when rising above baseline
        if (delta > 0.045) return "flight";
        if (delta < -0.04) return "countermovement";
      }
      if (avgKnee !== null && avgKnee < 140) return "countermovement_or_landing";
      return "standing";
    }
    case "running_mechanics":
      if (angles.leftKneeDeg !== null && angles.rightKneeDeg !== null) {
        if (Math.abs(angles.leftKneeDeg - angles.rightKneeDeg) > 25) {
          return "swing_drive";
        }
      }
      return "mid_stance";
    case "squat":
    case "single_leg_squat":
      if (workingKnee === null) return "tracking";
      if (workingKnee <= 102) return "bottom_depth";
      if (workingKnee <= 145) return "transition";
      return "standing";
    case "forward_lunge": {
      const minKnee =
        angles.leftKneeDeg !== null && angles.rightKneeDeg !== null
          ? Math.min(angles.leftKneeDeg, angles.rightKneeDeg)
          : workingKnee;
      if (minKnee === null) return "tracking";
      if (minKnee <= 108) return "lunge_bottom";
      if (minKnee <= 145) return "stepping";
      return "standing";
    }
    case "single_leg_balance":
      return "balance_hold";
    case "shoulder_ankle_mobility": {
      const maxSh = Math.max(
        angles.leftShoulderDeg ?? 0,
        angles.rightShoulderDeg ?? 0
      );
      if (maxSh >= 135) return "overhead_reach";
      const minAnk = Math.min(
        angles.leftAnkleDeg ?? 180,
        angles.rightAnkleDeg ?? 180
      );
      if (minAnk <= 95) return "ankle_dorsiflexion";
      return "neutral";
    }
    default:
      return "tracking";
  }
}

/**
 * Builds a structured MotionFrameSample from raw 33-point MediaPipe landmarks.
 */
export function buildFrameSample(
  frameIndex: number,
  timestampMs: number,
  landmarks: PoseLandmarkPoint[],
  testId: MotionTestId,
  minConf: number,
  baselineHipY: number | null,
  sideEvaluated: "bilateral" | "left" | "right" = "bilateral",
  includeLandmarks = true
): MotionFrameSample {
  const vis = evaluateBodyVisibility(landmarks, minConf);
  const angles = extractJointAngles(landmarks, minConf);

  const lHip = landmarks[23];
  const rHip = landmarks[24];
  const lAnk = landmarks[27];
  const rAnk = landmarks[28];

  const hipMidY =
    lHip.visibility >= minConf && rHip.visibility >= minConf
      ? roundTo((lHip.y + rHip.y) / 2, 4)
      : lHip.visibility >= minConf
      ? roundTo(lHip.y, 4)
      : rHip.visibility >= minConf
      ? roundTo(rHip.y, 4)
      : null;

  const hipMidX =
    lHip.visibility >= minConf && rHip.visibility >= minConf
      ? roundTo((lHip.x + rHip.x) / 2, 4)
      : lHip.visibility >= minConf
      ? roundTo(lHip.x, 4)
      : rHip.visibility >= minConf
      ? roundTo(rHip.x, 4)
      : null;

  const leftAnkleY = lAnk.visibility >= minConf ? roundTo(lAnk.y, 4) : null;
  const rightAnkleY = rAnk.visibility >= minConf ? roundTo(rAnk.y, 4) : null;
  const ankleMidY = meanOf([leftAnkleY, rightAnkleY]);

  const phase = classifyLivePhase(
    testId,
    angles,
    hipMidY,
    baselineHipY,
    sideEvaluated
  );

  return {
    frameIndex,
    timestampMs: Math.round(timestampMs),
    confidence: vis.meanConfidence,
    fullBodyVisible: vis.fullBodyVisible,
    missingRegions: vis.missingRegions,
    phase,
    angles,
    hipMidY,
    hipMidX,
    ankleMidY,
    leftAnkleY,
    rightAnkleY,
    landmarks: includeLandmarks ? compactLandmarks(landmarks) : undefined,
  };
}

export interface AggregatedMotionResult {
  durationSec: number;
  frameCount: number;
  validFrameCount: number;
  rawMeasurements: {
    meanAngles: Partial<Record<keyof JointAnglesSnapshot, number | null>>;
    minAngles: Partial<Record<keyof JointAnglesSnapshot, number | null>>;
    maxAngles: Partial<Record<keyof JointAnglesSnapshot, number | null>>;
    jumpTrials?: JumpTrialResult[];
    repCount?: number;
    holdDurationSec?: number;
    stepCount?: number;
    strideCycles?: number;
    swayIndex?: number | null;
    calibratedSpeedMps?: number | null;
  };
  calculatedIndicators: MotionIndicatorItem[];
  summaryMetrics: Record<string, number | null>;
  landmarkConfidence: {
    mean: number;
    min: number;
    validFrameRatio: number;
    fullBodyVisibleRatio: number;
  };
  recommendations: string[];
  keyframeSamples: MotionFrameSample[];
}

function downsampleKeyframes(
  frames: MotionFrameSample[],
  maxCount = 24
): MotionFrameSample[] {
  const withLm = frames.filter((f) => f.landmarks && f.landmarks.length === 33);
  const pool = withLm.length > 0 ? withLm : frames;
  if (pool.length <= maxCount) return pool;
  const step = (pool.length - 1) / (maxCount - 1);
  const picked: MotionFrameSample[] = [];
  for (let i = 0; i < maxCount; i++) {
    picked.push(pool[Math.round(i * step)]);
  }
  return picked;
}

/**
 * Pure vertical jump cycle detector supporting repeated jumps.
 * Uses calibrated standing hip baseline and ankle elevation to identify takeoff & landing.
 */
function analyzeVerticalJumps(frames: MotionFrameSample[]): JumpTrialResult[] {
  const hipFrames = frames.filter((f) => f.hipMidY !== null);
  if (hipFrames.length < 6) return [];

  // Standing baseline: median of upper-most resting y values (first 20% or 60th percentile)
  const firstBatch = hipFrames
    .slice(0, Math.max(4, Math.floor(hipFrames.length * 0.25)))
    .map((f) => f.hipMidY as number)
    .sort((a, b) => a - b);
  const baselineHipY = firstBatch[Math.floor(firstBatch.length * 0.5)];

  // Standing ankle baseline for corroborating airborne state
  const ankBatch = hipFrames
    .slice(0, Math.max(4, Math.floor(hipFrames.length * 0.25)))
    .map((f) => f.ankleMidY)
    .filter((v): v is number => v !== null)
    .sort((a, b) => a - b);
  const baselineAnkY =
    ankBatch.length > 0 ? ankBatch[Math.floor(ankBatch.length * 0.5)] : null;

  const hipTakeoffThreshold = 0.038; // normalized frame height rise above standing
  const ankleRiseThreshold = 0.025;

  const trials: JumpTrialResult[] = [];
  let inFlight = false;
  let takeoffIdx = -1;

  for (let i = 1; i < hipFrames.length; i++) {
    const f = hipFrames[i];
    const hipRise = baselineHipY - (f.hipMidY as number);
    const ankRise =
      baselineAnkY !== null && f.ankleMidY !== null
        ? baselineAnkY - f.ankleMidY
        : hipRise;

    const airborne =
      hipRise > hipTakeoffThreshold &&
      (baselineAnkY === null || ankRise > ankleRiseThreshold);

    if (!inFlight && airborne) {
      inFlight = true;
      takeoffIdx = i;
    } else if (inFlight && !airborne) {
      inFlight = false;
      const takeoffMs = hipFrames[takeoffIdx].timestampMs;
      const landingMs = f.timestampMs;
      const flightTimeMs = landingMs - takeoffMs;

      // Filter physiologically plausible jump flight times (140ms to 1100ms => ~2.4cm to ~148cm)
      if (flightTimeMs >= 140 && flightTimeMs <= 1100) {
        const flightSec = flightTimeMs / 1000;
        const estHeightCm = roundTo(
          (0.125 * GRAVITY_MPS2 * flightSec * flightSec) * 100,
          1
        );

        // Countermovement knee minimum in 600ms prior to takeoff
        const preWindow = hipFrames.filter(
          (p) => p.timestampMs >= takeoffMs - 650 && p.timestampMs <= takeoffMs
        );
        const preKnees = preWindow
          .map((p) => meanOf([p.angles.leftKneeDeg, p.angles.rightKneeDeg]))
          .filter((v): v is number => v !== null);
        const cmKnee = preKnees.length > 0 ? roundTo(Math.min(...preKnees), 1) : null;

        // Landing absorption window (450ms after landing)
        const postWindow = hipFrames.filter(
          (p) => p.timestampMs >= landingMs && p.timestampMs <= landingMs + 450
        );
        const postLK = postWindow
          .map((p) => p.angles.leftKneeDeg)
          .filter((v): v is number => v !== null);
        const postRK = postWindow
          .map((p) => p.angles.rightKneeDeg)
          .filter((v): v is number => v !== null);
        const postHip = postWindow
          .map((p) => meanOf([p.angles.leftHipDeg, p.angles.rightHipDeg]))
          .filter((v): v is number => v !== null);
        const landingLeftKneeDeg =
          postLK.length > 0 ? roundTo(Math.min(...postLK), 1) : null;
        const landingRightKneeDeg =
          postRK.length > 0 ? roundTo(Math.min(...postRK), 1) : null;
        const landingHipDeg =
          postHip.length > 0 ? roundTo(Math.min(...postHip), 1) : null;

        const landingSymmetryPct = bilateralSymmetryPct(
          landingLeftKneeDeg,
          landingRightKneeDeg
        );

        // Horizontal hip sway during landing absorption => stability index (0-100)
        const postHipX = postWindow
          .map((p) => p.hipMidX)
          .filter((v): v is number => v !== null);
        const swayStd = stdDevOf(postHipX) ?? 0;
        const landingStabilityIndex = roundTo(
          Math.max(0, Math.min(100, 100 - swayStd * 1800)),
          1
        );

        const flightSlice = hipFrames.slice(takeoffIdx, i + 1);
        const trialConf =
          meanOf(flightSlice.map((s) => s.confidence)) ?? f.confidence;

        trials.push({
          trialNumber: trials.length + 1,
          takeoffMs,
          landingMs,
          flightTimeMs: Math.round(flightTimeMs),
          estimatedHeightCm: estHeightCm,
          countermovementKneeDeg: cmKnee,
          landingLeftKneeDeg,
          landingRightKneeDeg,
          landingHipDeg,
          landingSymmetryPct,
          landingStabilityIndex,
          confidence: roundTo(trialConf, 2),
        });
      }
      takeoffIdx = -1;
    }
  }

  return trials;
}

/**
 * Counts flexion-extension repetitions for squats / lunges using hysteresis thresholds.
 */
function countKneeReps(
  series: Array<{ t: number; deg: number }>,
  downThresholdDeg: number,
  upThresholdDeg: number
): number {
  let state: "up" | "down" = "up";
  let reps = 0;
  let lastRepTime = -1000;
  for (const pt of series) {
    if (state === "up" && pt.deg <= downThresholdDeg) {
      state = "down";
    } else if (
      state === "down" &&
      pt.deg >= upThresholdDeg &&
      pt.t - lastRepTime >= 350
    ) {
      state = "up";
      reps += 1;
      lastRepTime = pt.t;
    }
  }
  return reps;
}

/**
 * Detects cyclic steps in running mechanics via left-right ankle vertical crossover.
 */
function analyzeRunningSteps(frames: MotionFrameSample[]): {
  stepCount: number;
  strideCycles: number;
  cadenceSpm: number | null;
  strideCycleSec: number | null;
} {
  const valid = frames.filter(
    (f) => f.leftAnkleY !== null && f.rightAnkleY !== null
  );
  if (valid.length < 6) {
    return { stepCount: 0, strideCycles: 0, cadenceSpm: null, strideCycleSec: null };
  }

  let prevSign = 0;
  let lastCrossMs = -1000;
  const crossTimes: number[] = [];

  for (const f of valid) {
    const diff = (f.leftAnkleY as number) - (f.rightAnkleY as number);
    if (Math.abs(diff) < 0.014) continue; // deadband against jitter
    const sign = diff > 0 ? 1 : -1;
    if (prevSign !== 0 && sign !== prevSign && f.timestampMs - lastCrossMs >= 160) {
      crossTimes.push(f.timestampMs);
      lastCrossMs = f.timestampMs;
    }
    prevSign = sign;
  }

  const stepCount = crossTimes.length;
  const strideCycles = Math.floor(stepCount / 2);

  let cadenceSpm: number | null = null;
  let strideCycleSec: number | null = null;
  if (crossTimes.length >= 2) {
    const spanSec =
      (crossTimes[crossTimes.length - 1] - crossTimes[0]) / 1000;
    if (spanSec >= 0.4) {
      const stepsPerSec = (crossTimes.length - 1) / spanSec;
      cadenceSpm = roundTo(stepsPerSec * 60, 1);
      strideCycleSec = roundTo(2 / stepsPerSec, 2);
    }
  }

  return { stepCount, strideCycles, cadenceSpm, strideCycleSec };
}

/**
 * Master aggregator: runs cleanly either inside Web Worker or synchronously on main thread.
 */
export function aggregateMotionSession(params: {
  testId: MotionTestId;
  frames: MotionFrameSample[];
  calibration: CameraCalibrationConfig;
  config: MotionTestConfiguration;
}): AggregatedMotionResult {
  const { testId, frames, calibration, config } = params;
  const frameCount = frames.length;
  const minConf = config.minConfidence ?? 0.45;
  const validFrames = frames.filter((f) => f.confidence >= minConf);
  const validFrameCount = validFrames.length;
  const fullBodyCount = frames.filter((f) => f.fullBodyVisible).length;

  const durationSec =
    frameCount >= 2
      ? roundTo(
          Math.max(
            0,
            (frames[frameCount - 1].timestampMs - frames[0].timestampMs) / 1000
          ),
          2
        )
      : 0;

  const meanConf = meanOf(frames.map((f) => f.confidence)) ?? 0;
  const minFrameConf =
    frameCount > 0 ? roundTo(Math.min(...frames.map((f) => f.confidence)), 3) : 0;

  const pool = validFrames.length > 0 ? validFrames : frames;

  const meanAngles: Partial<Record<keyof JointAnglesSnapshot, number | null>> = {};
  const minAngles: Partial<Record<keyof JointAnglesSnapshot, number | null>> = {};
  const maxAngles: Partial<Record<keyof JointAnglesSnapshot, number | null>> = {};

  for (const k of ANGLE_KEYS) {
    const vals = pool
      .map((f) => f.angles[k])
      .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
    meanAngles[k] = vals.length > 0 ? roundTo(vals.reduce((a, b) => a + b, 0) / vals.length, 1) : null;
    minAngles[k] = vals.length > 0 ? roundTo(Math.min(...vals), 1) : null;
    maxAngles[k] = vals.length > 0 ? roundTo(Math.max(...vals), 1) : null;
  }

  const indicators: MotionIndicatorItem[] = [];
  const summaryMetrics: Record<string, number | null> = {};
  const recommendations: string[] = [];

  const rawMeasurements: AggregatedMotionResult["rawMeasurements"] = {
    meanAngles,
    minAngles,
    maxAngles,
  };

  if (meanConf < 0.55) {
    recommendations.push(
      "Low landmark confidence detected — improve lighting, keep full body inside frame, and re-test."
    );
  }

  // ---- PHASE 4: BODY POSTURE ----
  if (testId === "posture_front") {
    const shTilt = meanAngles.shoulderTiltDeg !== null && meanAngles.shoulderTiltDeg !== undefined
      ? Math.abs(meanAngles.shoulderTiltDeg)
      : null;
    const hipTilt = meanAngles.hipTiltDeg !== null && meanAngles.hipTiltDeg !== undefined
      ? Math.abs(meanAngles.hipTiltDeg)
      : null;
    const headTilt = meanAngles.headTiltDeg !== null && meanAngles.headTiltDeg !== undefined
      ? Math.abs(meanAngles.headTiltDeg)
      : null;
    const kneeSym = bilateralSymmetryPct(meanAngles.leftKneeDeg, meanAngles.rightKneeDeg);
    const hipSym = bilateralSymmetryPct(meanAngles.leftHipDeg, meanAngles.rightHipDeg);
    const ankleSym = bilateralSymmetryPct(meanAngles.leftAnkleDeg, meanAngles.rightAnkleDeg);
    const overallSym = meanOf([kneeSym, hipSym, ankleSym]);

    summaryMetrics.shoulderTiltDeg = shTilt;
    summaryMetrics.hipTiltDeg = hipTilt;
    summaryMetrics.headTiltDeg = headTilt;
    summaryMetrics.torsoInclinationDeg = meanAngles.torsoInclinationDeg ?? null;
    summaryMetrics.overallSymmetryPct = overallSym;

    indicators.push(
      {
        key: "shoulderTiltDeg",
        label: { en: "Shoulder Alignment Tilt", ar: "ميل استقامة الكتفين", fr: "Inclinaison épaules", es: "Inclinación hombros" },
        value: shTilt,
        unit: "°",
        status: shTilt === null ? "neutral" : shTilt <= 2.5 ? "optimal" : shTilt <= 5 ? "moderate" : "attention",
      },
      {
        key: "hipTiltDeg",
        label: { en: "Hip / Pelvic Alignment Tilt", ar: "ميل استقامة الحوض", fr: "Inclinaison hanches", es: "Inclinación cadera" },
        value: hipTilt,
        unit: "°",
        status: hipTilt === null ? "neutral" : hipTilt <= 2.5 ? "optimal" : hipTilt <= 5 ? "moderate" : "attention",
      },
      {
        key: "headTiltDeg",
        label: { en: "Head Lateral Tilt", ar: "ميل الرأس الجانبي", fr: "Inclinaison tête", es: "Inclinación cabeza" },
        value: headTilt,
        unit: "°",
        status: headTilt === null ? "neutral" : headTilt <= 3 ? "optimal" : headTilt <= 6 ? "moderate" : "attention",
      },
      {
        key: "torsoInclinationDeg",
        label: { en: "Torso Lateral Inclination", ar: "ميل الجذع الجانبي", fr: "Inclinaison tronc", es: "Inclinación torso" },
        value: meanAngles.torsoInclinationDeg ?? null,
        unit: "°",
        status:
          meanAngles.torsoInclinationDeg == null
            ? "neutral"
            : meanAngles.torsoInclinationDeg <= 3
            ? "optimal"
            : meanAngles.torsoInclinationDeg <= 6
            ? "moderate"
            : "attention",
      },
      {
        key: "kneeSymmetryPct",
        label: { en: "Knee Alignment Symmetry", ar: "تماثل استقامة الركبتين", fr: "Symétrie genoux", es: "Simetría rodillas" },
        value: kneeSym,
        unit: "%",
        status: kneeSym === null ? "neutral" : kneeSym >= 95 ? "optimal" : kneeSym >= 90 ? "moderate" : "attention",
      },
      {
        key: "overallSymmetryPct",
        label: { en: "Overall L/R Symmetry", ar: "التماثل الكلي يمين/يسار", fr: "Symétrie globale G/D", es: "Simetría global I/D" },
        value: overallSym,
        unit: "%",
        status: overallSym === null ? "neutral" : overallSym >= 94 ? "optimal" : overallSym >= 88 ? "moderate" : "attention",
      }
    );

    if (shTilt !== null && shTilt > 5) {
      recommendations.push("Observed frontal shoulder tilt > 5° — pair with side-view posture check and overhead mobility screen.");
    }
    if (hipTilt !== null && hipTilt > 5) {
      recommendations.push("Observed pelvic level difference > 5° — follow up with single-leg balance and single-leg squat screening.");
    }
    recommendations.push("Non-diagnostic screening note: confirm notable visual asymmetries with a qualified specialist.");
  } else if (testId === "posture_side") {
    const fwdRatio = meanAngles.headForwardShiftRatio ?? null;
    const fwdPct = fwdRatio !== null ? roundTo(fwdRatio * 100, 1) : null;
    const torso = meanAngles.torsoInclinationDeg ?? null;
    const avgKnee = meanOf([meanAngles.leftKneeDeg, meanAngles.rightKneeDeg]);
    const avgHip = meanOf([meanAngles.leftHipDeg, meanAngles.rightHipDeg]);

    summaryMetrics.headForwardShiftPct = fwdPct;
    summaryMetrics.torsoInclinationDeg = torso;
    summaryMetrics.sagittalKneeDeg = avgKnee;
    summaryMetrics.sagittalHipDeg = avgHip;

    indicators.push(
      {
        key: "headForwardShiftPct",
        label: { en: "Forward Head Offset", ar: "نسبة تقدم الرأس للأمام", fr: "Décalage tête avant", es: "Adelantamiento cabeza" },
        value: fwdPct,
        unit: "% torso",
        status: fwdPct === null ? "neutral" : fwdPct <= 14 ? "optimal" : fwdPct <= 24 ? "moderate" : "attention",
      },
      {
        key: "torsoInclinationDeg",
        label: { en: "Torso Inclination", ar: "ميل الجذع الجانبي", fr: "Inclinaison tronc", es: "Inclinación torso" },
        value: torso,
        unit: "°",
        status: torso === null ? "neutral" : torso <= 5 ? "optimal" : torso <= 10 ? "moderate" : "attention",
      },
      {
        key: "sagittalHipDeg",
        label: { en: "Hip Alignment Angle", ar: "زاوية استقامة الحوض", fr: "Angle hanche", es: "Ángulo cadera" },
        value: avgHip,
        unit: "°",
        status: avgHip === null ? "neutral" : avgHip >= 165 ? "optimal" : avgHip >= 155 ? "moderate" : "attention",
      },
      {
        key: "sagittalKneeDeg",
        label: { en: "Knee Alignment Angle", ar: "زاوية استقامة الركبة", fr: "Angle genou", es: "Ángulo rodilla" },
        value: avgKnee,
        unit: "°",
        status: avgKnee === null ? "neutral" : avgKnee >= 168 ? "optimal" : avgKnee >= 158 ? "moderate" : "attention",
      }
    );

    if (fwdPct !== null && fwdPct > 24) {
      recommendations.push("Notable forward head offset observed — consider repeating with strictly perpendicular camera and checking upper-back posture cues.");
    }
    recommendations.push("Non-diagnostic screening note: visual indicators do not replace clinical evaluation.");
  }

  // ---- PHASE 5: VERTICAL JUMP ----
  else if (testId === "vertical_jump") {
    const trials = analyzeVerticalJumps(pool);
    rawMeasurements.jumpTrials = trials;
    rawMeasurements.repCount = trials.length;

    const heights = trials.map((t) => t.estimatedHeightCm);
    const bestHeight = heights.length > 0 ? roundTo(Math.max(...heights), 1) : null;
    const avgHeight = meanOf(heights);
    const bestFlightMs =
      trials.length > 0 ? Math.max(...trials.map((t) => t.flightTimeMs)) : null;
    const avgLandingSym = meanOf(trials.map((t) => t.landingSymmetryPct));
    const avgStability = meanOf(trials.map((t) => t.landingStabilityIndex));
    const avgCmKnee = meanOf(trials.map((t) => t.countermovementKneeDeg));

    summaryMetrics.jumpCount = trials.length;
    summaryMetrics.bestJumpCm = bestHeight;
    summaryMetrics.avgJumpCm = avgHeight;
    summaryMetrics.bestFlightMs = bestFlightMs;
    summaryMetrics.landingSymmetryPct = avgLandingSym;
    summaryMetrics.landingStabilityIndex = avgStability;

    indicators.push(
      {
        key: "jumpCount",
        label: { en: "Detected Jumps", ar: "الوثبات المسجلة", fr: "Sauts détectés", es: "Saltos detectados" },
        value: trials.length,
        unit: "reps",
        status: trials.length > 0 ? "optimal" : "attention",
      },
      {
        key: "bestJumpCm",
        label: { en: "Best Est. Jump Height", ar: "أفضل ارتفاع مقدّر", fr: "Meilleure hauteur est.", es: "Mejor altura est." },
        value: bestHeight,
        unit: "cm",
        status: bestHeight === null ? "neutral" : bestHeight >= 42 ? "optimal" : bestHeight >= 28 ? "moderate" : "attention",
      },
      {
        key: "avgJumpCm",
        label: { en: "Average Jump Height", ar: "متوسط ارتفاع الوثب", fr: "Hauteur moyenne", es: "Altura promedio" },
        value: avgHeight,
        unit: "cm",
        status: avgHeight === null ? "neutral" : "optimal",
      },
      {
        key: "bestFlightMs",
        label: { en: "Best Flight Time", ar: "أفضل زمن طيران", fr: "Meilleur temps de vol", es: "Mejor tiempo de vuelo" },
        value: bestFlightMs,
        unit: "ms",
        status: bestFlightMs === null ? "neutral" : "neutral",
      },
      {
        key: "landingSymmetryPct",
        label: { en: "Landing Knee Symmetry", ar: "تماثل الركبتين عند الهبوط", fr: "Symétrie d'atterrissage", es: "Simetría de aterrizaje" },
        value: avgLandingSym,
        unit: "%",
        status: avgLandingSym === null ? "neutral" : avgLandingSym >= 92 ? "optimal" : avgLandingSym >= 85 ? "moderate" : "attention",
      },
      {
        key: "landingStabilityIndex",
        label: { en: "Landing Stability Index", ar: "مؤشر ثبات الهبوط", fr: "Indice de stabilité", es: "Índice de estabilidad" },
        value: avgStability,
        unit: "/100",
        status: avgStability === null ? "neutral" : avgStability >= 80 ? "optimal" : avgStability >= 65 ? "moderate" : "attention",
      },
      {
        key: "countermovementKneeDeg",
        label: { en: "Countermovement Knee Flex", ar: "ثني الركبة قبل الإقلاع", fr: "Flexion genou CMJ", es: "Flexión rodilla CMJ" },
        value: avgCmKnee,
        unit: "°",
        status: avgCmKnee === null ? "neutral" : avgCmKnee >= 80 && avgCmKnee <= 125 ? "optimal" : "moderate",
      }
    );

    if (trials.length === 0) {
      recommendations.push("No complete jump cycle detected. Stand still 1.5s before jumping and keep ankles visible throughout flight.");
    } else {
      if (avgLandingSym !== null && avgLandingSym < 90) {
        recommendations.push("Landing knee symmetry below 90% — include bilateral landing absorption and single-leg control assessments.");
      }
      if (avgStability !== null && avgStability < 70) {
        recommendations.push("Moderate horizontal sway on landing — follow up with Single-Leg Balance screening.");
      }
    }
  }

  // ---- PHASE 6: RUNNING MECHANICS ----
  else if (testId === "running_mechanics") {
    const stepData = analyzeRunningSteps(pool);
    rawMeasurements.stepCount = stepData.stepCount;
    rawMeasurements.strideCycles = stepData.strideCycles;

    const lKneeRom =
      maxAngles.leftKneeDeg != null && minAngles.leftKneeDeg != null
        ? roundTo(maxAngles.leftKneeDeg - minAngles.leftKneeDeg, 1)
        : null;
    const rKneeRom =
      maxAngles.rightKneeDeg != null && minAngles.rightKneeDeg != null
        ? roundTo(maxAngles.rightKneeDeg - minAngles.rightKneeDeg, 1)
        : null;
    const kneeSym = bilateralSymmetryPct(lKneeRom, rKneeRom);

    const lHipRom =
      maxAngles.leftHipDeg != null && minAngles.leftHipDeg != null
        ? roundTo(maxAngles.leftHipDeg - minAngles.leftHipDeg, 1)
        : null;
    const rHipRom =
      maxAngles.rightHipDeg != null && minAngles.rightHipDeg != null
        ? roundTo(maxAngles.rightHipDeg - minAngles.rightHipDeg, 1)
        : null;
    const hipSym = bilateralSymmetryPct(lHipRom, rHipRom);
    const overallSym = meanOf([kneeSym, hipSym]);

    const avgArmElbow = meanOf([meanAngles.leftElbowDeg, meanAngles.rightElbowDeg]);
    const trunkLean = meanAngles.torsoInclinationDeg ?? null;

    // STRICT CALIBRATION RULE: Never compute running speed unless BOTH distance & external timing are provided
    const hasValidCalibration =
      typeof calibration.calibratedDistanceMeters === "number" &&
      calibration.calibratedDistanceMeters > 0 &&
      typeof calibration.externalTimingSec === "number" &&
      calibration.externalTimingSec > 0;

    const calibratedSpeedMps = hasValidCalibration
      ? roundTo(
          (calibration.calibratedDistanceMeters as number) /
            (calibration.externalTimingSec as number),
          2
        )
      : null;
    const calibratedSpeedKmh =
      calibratedSpeedMps !== null ? roundTo(calibratedSpeedMps * 3.6, 1) : null;

    rawMeasurements.calibratedSpeedMps = calibratedSpeedMps;

    summaryMetrics.stepFrequencySpm = stepData.cadenceSpm;
    summaryMetrics.strideCycleSec = stepData.strideCycleSec;
    summaryMetrics.runningSymmetryPct = overallSym;
    summaryMetrics.trunkLeanDeg = trunkLean;
    summaryMetrics.armElbowDeg = avgArmElbow;
    summaryMetrics.calibratedSpeedMps = calibratedSpeedMps;

    indicators.push(
      {
        key: "stepFrequencySpm",
        label: { en: "Step Frequency (Cadence)", ar: "تردد الخطوات", fr: "Cadence", es: "Cadencia" },
        value: stepData.cadenceSpm,
        unit: "spm",
        status: stepData.cadenceSpm === null ? "neutral" : stepData.cadenceSpm >= 155 ? "optimal" : "moderate",
      },
      {
        key: "strideCycleSec",
        label: { en: "Stride Cycle Duration", ar: "زمن دورة الخطوة", fr: "Cycle de foulée", es: "Ciclo de zancada" },
        value: stepData.strideCycleSec,
        unit: "s",
        status: "neutral",
      },
      {
        key: "runningSymmetryPct",
        label: { en: "L/R Stride Symmetry", ar: "تماثل الخطوة يمين/يسار", fr: "Symétrie foulée G/D", es: "Simetría zancada I/D" },
        value: overallSym,
        unit: "%",
        status: overallSym === null ? "neutral" : overallSym >= 90 ? "optimal" : overallSym >= 82 ? "moderate" : "attention",
      },
      {
        key: "trunkLeanDeg",
        label: { en: "Running Trunk Lean", ar: "ميل الجذع أثناء الجري", fr: "Inclinaison du buste", es: "Inclinación del torso" },
        value: trunkLean,
        unit: "°",
        status: trunkLean === null ? "neutral" : trunkLean >= 4 && trunkLean <= 18 ? "optimal" : "moderate",
      },
      {
        key: "armElbowDeg",
        label: { en: "Mean Arm Swing Elbow Angle", ar: "متوسط زاوية المرفق", fr: "Angle coude moyen", es: "Ángulo codo promedio" },
        value: avgArmElbow,
        unit: "°",
        status: avgArmElbow === null ? "neutral" : avgArmElbow >= 70 && avgArmElbow <= 115 ? "optimal" : "moderate",
      },
      {
        key: "calibratedSpeed",
        label: { en: "Validated Running Speed", ar: "سرعة الجري المعايرة", fr: "Vitesse validée", es: "Velocidad validada" },
        value: calibratedSpeedMps !== null ? `${calibratedSpeedMps} m/s (${calibratedSpeedKmh} km/h)` : null,
        unit: "",
        status: calibratedSpeedMps !== null ? "optimal" : "uncalibrated",
        note: calibratedSpeedMps === null
          ? {
              en: "Not calibrated — enter distance & external timing to calculate speed.",
              ar: "غير معايرة — أدخل المسافة والتوقيت الخارجي لحساب السرعة بدقة.",
              fr: "Non calibrée — saisissez distance et chrono externe.",
              es: "Sin calibrar — ingresa distancia y tiempo externo.",
            }
          : {
              en: `Validated from ${calibration.calibratedDistanceMeters} m in ${calibration.externalTimingSec} s.`,
              ar: `موثقة من مسافة ${calibration.calibratedDistanceMeters} م خلال ${calibration.externalTimingSec} ث.`,
              fr: `Validée sur ${calibration.calibratedDistanceMeters} m en ${calibration.externalTimingSec} s.`,
              es: `Validada en ${calibration.calibratedDistanceMeters} m en ${calibration.externalTimingSec} s.`,
            },
      }
    );

    if (!hasValidCalibration) {
      recommendations.push("Speed intentionally withheld: add calibrated lane distance (m) and external stopwatch/timing-gate time (s).");
    }
    if (overallSym !== null && overallSym < 88) {
      recommendations.push("Stride ROM asymmetry noted — cross-check with Single-Leg Squat and Mobility screening.");
    }
  }

  // ---- PHASE 7: FUNCTIONAL MOVEMENT ----
  else if (testId === "squat") {
    const series = pool
      .map((f) => ({
        t: f.timestampMs,
        deg: meanOf([f.angles.leftKneeDeg, f.angles.rightKneeDeg]),
      }))
      .filter((p): p is { t: number; deg: number } => p.deg !== null);

    const reps = countKneeReps(series, 118, 152);
    rawMeasurements.repCount = reps;
    const minKnee = series.length > 0 ? roundTo(Math.min(...series.map((s) => s.deg)), 1) : null;
    const kneeSym = bilateralSymmetryPct(minAngles.leftKneeDeg, minAngles.rightKneeDeg);
    const maxTorsoLean = maxAngles.torsoInclinationDeg ?? null;
    const maxValgus = meanOf([
      maxAngles.leftKneeValgusDeg != null ? Math.abs(maxAngles.leftKneeValgusDeg) : null,
      maxAngles.rightKneeValgusDeg != null ? Math.abs(maxAngles.rightKneeValgusDeg) : null,
    ]);

    summaryMetrics.repCount = reps;
    summaryMetrics.minKneeDeg = minKnee;
    summaryMetrics.kneeSymmetryPct = kneeSym;
    summaryMetrics.maxTorsoLeanDeg = maxTorsoLean;
    summaryMetrics.kneeAlignmentDeviationDeg = maxValgus;

    indicators.push(
      {
        key: "repCount",
        label: { en: "Completed Squats", ar: "التكرارات المكتملة", fr: "Squats complétés", es: "Sentadillas completadas" },
        value: reps,
        unit: "reps",
        status: reps > 0 ? "optimal" : "moderate",
      },
      {
        key: "minKneeDeg",
        label: { en: "Peak Squat Depth (Knee)", ar: "أقصى عمق (زاوية الركبة)", fr: "Profondeur max (genou)", es: "Profundidad máx (rodilla)" },
        value: minKnee,
        unit: "°",
        status: minKnee === null ? "neutral" : minKnee <= 95 ? "optimal" : minKnee <= 115 ? "moderate" : "attention",
      },
      {
        key: "kneeSymmetryPct",
        label: { en: "L/R Knee Symmetry", ar: "تماثل الركبتين", fr: "Symétrie genoux", es: "Simetría rodillas" },
        value: kneeSym,
        unit: "%",
        status: kneeSym === null ? "neutral" : kneeSym >= 93 ? "optimal" : kneeSym >= 86 ? "moderate" : "attention",
      },
      {
        key: "maxTorsoLeanDeg",
        label: { en: "Max Torso Inclination", ar: "أقصى ميل للجذع", fr: "Inclinaison max tronc", es: "Inclinación máx torso" },
        value: maxTorsoLean,
        unit: "°",
        status: maxTorsoLean === null ? "neutral" : maxTorsoLean <= 28 ? "optimal" : maxTorsoLean <= 40 ? "moderate" : "attention",
      }
    );

    if (minKnee !== null && minKnee > 110) {
      recommendations.push("Shallow squat depth recorded — review ankle dorsiflexion and hip mobility.");
    }
  } else if (testId === "single_leg_squat") {
    const side = config.sideEvaluated === "right" ? "right" : "left";
    const series = pool
      .map((f) => ({
        t: f.timestampMs,
        deg: side === "left" ? f.angles.leftKneeDeg : f.angles.rightKneeDeg,
      }))
      .filter((p): p is { t: number; deg: number } => p.deg !== null);

    const reps = countKneeReps(series, 128, 156);
    rawMeasurements.repCount = reps;
    const minKnee = series.length > 0 ? roundTo(Math.min(...series.map((s) => s.deg)), 1) : null;
    const maxPelvicDrop =
      pool.length > 0
        ? roundTo(
            Math.max(
              ...pool
                .map((f) => (f.angles.hipTiltDeg != null ? Math.abs(f.angles.hipTiltDeg) : 0))
            ),
            1
          )
        : null;
    const swayStd =
      stdDevOf(
        pool.map((f) => f.hipMidX).filter((v): v is number => v !== null)
      ) ?? 0;
    const stability = roundTo(Math.max(0, Math.min(100, 100 - swayStd * 1500)), 1);

    summaryMetrics.repCount = reps;
    summaryMetrics.minStanceKneeDeg = minKnee;
    summaryMetrics.maxPelvicDropDeg = maxPelvicDrop;
    summaryMetrics.stabilityIndex = stability;

    indicators.push(
      {
        key: "repCount",
        label: { en: `Completed Reps (${side})`, ar: `التكرارات (${side === "left" ? "يسار" : "يمين"})`, fr: `Répétitions (${side})`, es: `Repeticiones (${side})` },
        value: reps,
        unit: "reps",
        status: reps > 0 ? "optimal" : "moderate",
      },
      {
        key: "minStanceKneeDeg",
        label: { en: "Peak Stance Knee Flexion", ar: "عمق ثني ركبة الارتكاز", fr: "Flexion genou d'appui", es: "Flexión rodilla apoyo" },
        value: minKnee,
        unit: "°",
        status: minKnee === null ? "neutral" : minKnee <= 110 ? "optimal" : minKnee <= 130 ? "moderate" : "attention",
      },
      {
        key: "maxPelvicDropDeg",
        label: { en: "Max Pelvic Tilt / Drop", ar: "أقصى ميلان للحوض", fr: "Bascule max bassin", es: "Caída pélvica máx" },
        value: maxPelvicDrop,
        unit: "°",
        status: maxPelvicDrop === null ? "neutral" : maxPelvicDrop <= 5 ? "optimal" : maxPelvicDrop <= 9 ? "moderate" : "attention",
      },
      {
        key: "stabilityIndex",
        label: { en: "Lateral Control Index", ar: "مؤشر التحكم الجانبي", fr: "Contrôle latéral", es: "Control lateral" },
        value: stability,
        unit: "/100",
        status: stability >= 80 ? "optimal" : stability >= 65 ? "moderate" : "attention",
      }
    );

    if (maxPelvicDrop !== null && maxPelvicDrop > 8) {
      recommendations.push("Pelvic tilt exceeded 8° — test the opposite leg for side-to-side comparison.");
    }
  } else if (testId === "single_leg_balance") {
    const hipXs = pool.map((f) => f.hipMidX).filter((v): v is number => v !== null);
    const swayStd = stdDevOf(hipXs) ?? 0;
    const swayScore = roundTo(Math.max(0, Math.min(100, 100 - swayStd * 2200)), 1);
    const meanHipTilt =
      meanAngles.hipTiltDeg != null ? Math.abs(meanAngles.hipTiltDeg) : null;
    const meanShTilt =
      meanAngles.shoulderTiltDeg != null ? Math.abs(meanAngles.shoulderTiltDeg) : null;

    rawMeasurements.holdDurationSec = durationSec;
    rawMeasurements.swayIndex = roundTo(swayStd, 4);

    summaryMetrics.holdDurationSec = durationSec;
    summaryMetrics.stabilityPct = swayScore;
    summaryMetrics.meanPelvicTiltDeg = meanHipTilt;
    summaryMetrics.meanShoulderTiltDeg = meanShTilt;

    indicators.push(
      {
        key: "holdDurationSec",
        label: { en: "Tracked Hold Duration", ar: "مدة الثبات المسجلة", fr: "Durée de maintien", es: "Duración registrada" },
        value: durationSec,
        unit: "s",
        status: durationSec >= 15 ? "optimal" : durationSec >= 8 ? "moderate" : "attention",
      },
      {
        key: "stabilityPct",
        label: { en: "Sway Stability Score", ar: "ثبات التوازن الأفقي", fr: "Score de stabilité", es: "Estabilidad de balanceo" },
        value: swayScore,
        unit: "%",
        status: swayScore >= 85 ? "optimal" : swayScore >= 70 ? "moderate" : "attention",
      },
      {
        key: "meanPelvicTiltDeg",
        label: { en: "Mean Pelvic Tilt", ar: "متوسط ميل الحوض", fr: "Inclinaison bassin", es: "Inclinación pélvica" },
        value: meanHipTilt,
        unit: "°",
        status: meanHipTilt === null ? "neutral" : meanHipTilt <= 3.5 ? "optimal" : meanHipTilt <= 6.5 ? "moderate" : "attention",
      },
      {
        key: "meanShoulderTiltDeg",
        label: { en: "Mean Shoulder Tilt", ar: "متوسط ميل الكتفين", fr: "Inclinaison épaules", es: "Inclinación hombros" },
        value: meanShTilt,
        unit: "°",
        status: meanShTilt === null ? "neutral" : meanShTilt <= 3.5 ? "optimal" : meanShTilt <= 6.5 ? "moderate" : "attention",
      }
    );
  } else if (testId === "forward_lunge") {
    const series = pool
      .map((f) => ({
        t: f.timestampMs,
        deg:
          f.angles.leftKneeDeg != null && f.angles.rightKneeDeg != null
            ? Math.min(f.angles.leftKneeDeg, f.angles.rightKneeDeg)
            : f.angles.leftKneeDeg ?? f.angles.rightKneeDeg,
      }))
      .filter((p): p is { t: number; deg: number } => p.deg !== null);

    const reps = countKneeReps(series, 118, 152);
    rawMeasurements.repCount = reps;
    const minLeft = minAngles.leftKneeDeg ?? null;
    const minRight = minAngles.rightKneeDeg ?? null;
    const sym = bilateralSymmetryPct(minLeft, minRight);
    const torso = meanAngles.torsoInclinationDeg ?? null;

    summaryMetrics.repCount = reps;
    summaryMetrics.minLeftKneeDeg = minLeft;
    summaryMetrics.minRightKneeDeg = minRight;
    summaryMetrics.lungeSymmetryPct = sym;
    summaryMetrics.torsoInclinationDeg = torso;

    indicators.push(
      {
        key: "repCount",
        label: { en: "Completed Lunges", ar: "تكرارات الطعن", fr: "Fentes complétées", es: "Zancadas completadas" },
        value: reps,
        unit: "reps",
        status: reps > 0 ? "optimal" : "moderate",
      },
      {
        key: "minLeftKneeDeg",
        label: { en: "Min Left Knee Angle", ar: "أدنى زاوية للركبة اليسرى", fr: "Angle min genou G", es: "Ángulo mín rodilla I" },
        value: minLeft,
        unit: "°",
        status: minLeft === null ? "neutral" : minLeft <= 105 ? "optimal" : "moderate",
      },
      {
        key: "minRightKneeDeg",
        label: { en: "Min Right Knee Angle", ar: "أدنى زاوية للركبة اليمنى", fr: "Angle min genou D", es: "Ángulo mín rodilla D" },
        value: minRight,
        unit: "°",
        status: minRight === null ? "neutral" : minRight <= 105 ? "optimal" : "moderate",
      },
      {
        key: "torsoInclinationDeg",
        label: { en: "Mean Torso Upright Lean", ar: "متوسط ميل الجذع", fr: "Inclinaison tronc", es: "Inclinación torso" },
        value: torso,
        unit: "°",
        status: torso === null ? "neutral" : torso <= 15 ? "optimal" : torso <= 25 ? "moderate" : "attention",
      }
    );
  } else if (testId === "shoulder_ankle_mobility") {
    const maxLSh = maxAngles.leftShoulderDeg ?? null;
    const maxRSh = maxAngles.rightShoulderDeg ?? null;
    const shSym = bilateralSymmetryPct(maxLSh, maxRSh);
    const minLAnk = minAngles.leftAnkleDeg ?? null;
    const minRAnk = minAngles.rightAnkleDeg ?? null;
    const ankSym = bilateralSymmetryPct(minLAnk, minRAnk);

    summaryMetrics.maxLeftShoulderDeg = maxLSh;
    summaryMetrics.maxRightShoulderDeg = maxRSh;
    summaryMetrics.shoulderSymmetryPct = shSym;
    summaryMetrics.minLeftAnkleDeg = minLAnk;
    summaryMetrics.minRightAnkleDeg = minRAnk;
    summaryMetrics.ankleSymmetryPct = ankSym;

    indicators.push(
      {
        key: "maxLeftShoulderDeg",
        label: { en: "Left Shoulder Overhead Max", ar: "أقصى رفع للكتف الأيسر", fr: "Épaule G max", es: "Hombro I máx" },
        value: maxLSh,
        unit: "°",
        status: maxLSh === null ? "neutral" : maxLSh >= 155 ? "optimal" : maxLSh >= 130 ? "moderate" : "attention",
      },
      {
        key: "maxRightShoulderDeg",
        label: { en: "Right Shoulder Overhead Max", ar: "أقصى رفع للكتف الأيمن", fr: "Épaule D max", es: "Hombro D máx" },
        value: maxRSh,
        unit: "°",
        status: maxRSh === null ? "neutral" : maxRSh >= 155 ? "optimal" : maxRSh >= 130 ? "moderate" : "attention",
      },
      {
        key: "shoulderSymmetryPct",
        label: { en: "Shoulder ROM Symmetry", ar: "تماثل مرونة الكتفين", fr: "Symétrie épaules", es: "Simetría hombros" },
        value: shSym,
        unit: "%",
        status: shSym === null ? "neutral" : shSym >= 92 ? "optimal" : shSym >= 85 ? "moderate" : "attention",
      },
      {
        key: "minLeftAnkleDeg",
        label: { en: "Left Ankle Dorsiflexion", ar: "ثني الكاحل الأيسر", fr: "Cheville G min", es: "Tobillo I mín" },
        value: minLAnk,
        unit: "°",
        status: minLAnk === null ? "neutral" : minLAnk <= 82 ? "optimal" : minLAnk <= 96 ? "moderate" : "attention",
      },
      {
        key: "minRightAnkleDeg",
        label: { en: "Right Ankle Dorsiflexion", ar: "ثني الكاحل الأيمن", fr: "Cheville D min", es: "Tobillo D mín" },
        value: minRAnk,
        unit: "°",
        status: minRAnk === null ? "neutral" : minRAnk <= 82 ? "optimal" : minRAnk <= 96 ? "moderate" : "attention",
      },
      {
        key: "ankleSymmetryPct",
        label: { en: "Ankle Mobility Symmetry", ar: "تماثل مرونة الكاحلين", fr: "Symétrie chevilles", es: "Simetría tobillos" },
        value: ankSym,
        unit: "%",
        status: ankSym === null ? "neutral" : ankSym >= 92 ? "optimal" : ankSym >= 85 ? "moderate" : "attention",
      }
    );
  }

  return {
    durationSec,
    frameCount,
    validFrameCount,
    rawMeasurements,
    calculatedIndicators: indicators,
    summaryMetrics,
    landmarkConfidence: {
      mean: roundTo(meanConf, 3),
      min: minFrameConf,
      validFrameRatio: frameCount > 0 ? roundTo(validFrameCount / frameCount, 3) : 0,
      fullBodyVisibleRatio: frameCount > 0 ? roundTo(fullBodyCount / frameCount, 3) : 0,
    },
    recommendations,
    keyframeSamples: downsampleKeyframes(frames, 24),
  };
}
