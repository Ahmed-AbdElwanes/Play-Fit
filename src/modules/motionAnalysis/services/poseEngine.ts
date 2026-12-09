/**
 * PLAY FIT – MediaPipe Tasks Vision Pose Landmarker Engine
 * Uses locally hosted WASM (/mediapipe/wasm) & model (/mediapipe/models/pose_landmarker_lite.task)
 * with GPU acceleration and automatic CPU fallback.
 */

import {
  FilesetResolver,
  PoseLandmarker,
  type PoseLandmarkerResult,
} from "@mediapipe/tasks-vision";
import type { PoseDelegateType, PoseLandmarkPoint } from "../../../types/motionAnalysis";

const LOCAL_WASM_ROOT = "/mediapipe/wasm";
const LOCAL_MODEL_PATH = "/mediapipe/models/pose_landmarker_lite.task";
const FALLBACK_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

export type PoseRunningMode = "VIDEO" | "IMAGE";

export interface PoseEngineInfo {
  delegate: PoseDelegateType;
  runningMode: PoseRunningMode;
  modelSource: "local" | "remote_fallback";
}

export class PlayFitPoseEngine {
  private landmarker: PoseLandmarker | null = null;
  private runningMode: PoseRunningMode = "VIDEO";
  private delegate: PoseDelegateType = "GPU";
  private modelSource: "local" | "remote_fallback" = "local";
  private lastVideoTimestampMs = -1;

  // Adaptive frame processing metrics
  private avgInferenceMs = 28;

  async init(
    mode: PoseRunningMode = "VIDEO",
    minConfidence = 0.5
  ): Promise<PoseEngineInfo> {
    if (this.landmarker) {
      if (this.runningMode !== mode) {
        await this.landmarker.setOptions({ runningMode: mode });
        this.runningMode = mode;
        this.lastVideoTimestampMs = -1;
      }
      return this.getInfo();
    }

    const vision = await FilesetResolver.forVisionTasks(LOCAL_WASM_ROOT);

    // Check if local model file exists before instantiating
    let modelAssetPath = LOCAL_MODEL_PATH;
    this.modelSource = "local";
    try {
      const headRes = await fetch(LOCAL_MODEL_PATH, { method: "HEAD" });
      if (!headRes.ok) {
        modelAssetPath = FALLBACK_MODEL_URL;
        this.modelSource = "remote_fallback";
      }
    } catch {
      modelAssetPath = FALLBACK_MODEL_URL;
      this.modelSource = "remote_fallback";
    }

    const createWithDelegate = async (delegate: PoseDelegateType) =>
      PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath,
          delegate,
        },
        runningMode: mode,
        numPoses: 1,
        minPoseDetectionConfidence: minConfidence,
        minPosePresenceConfidence: minConfidence,
        minTrackingConfidence: minConfidence,
        outputSegmentationMasks: false,
      });

    // Attempt GPU first, fall back to CPU automatically (essential for older iPads / WebGL contexts)
    try {
      this.landmarker = await createWithDelegate("GPU");
      this.delegate = "GPU";
    } catch (gpuErr) {
      console.warn(
        "[PlayFitPoseEngine] GPU delegate unavailable, falling back to CPU:",
        gpuErr
      );
      this.landmarker = await createWithDelegate("CPU");
      this.delegate = "CPU";
    }

    this.runningMode = mode;
    this.lastVideoTimestampMs = -1;
    return this.getInfo();
  }

  getInfo(): PoseEngineInfo {
    return {
      delegate: this.delegate,
      runningMode: this.runningMode,
      modelSource: this.modelSource,
    };
  }

  /**
   * Returns recommended ms delay between processed frames based on recent inference time,
   * preventing UI thread starvation on iPad Safari.
   */
  getAdaptiveIntervalMs(targetFps = 24): number {
    const targetInterval = Math.round(1000 / Math.max(6, Math.min(30, targetFps)));
    // Keep at least 1.5x average inference time so browser paint stays responsive
    const safeInterval = Math.round(this.avgInferenceMs * 1.55);
    return Math.max(targetInterval, Math.min(180, safeInterval));
  }

  getEstimatedInferenceMs(): number {
    return Math.round(this.avgInferenceMs);
  }

  /**
   * Detects 33 pose landmarks on a live or sequential video frame.
   * Ensures strictly monotonically increasing timestamp required by MediaPipe VIDEO mode.
   */
  detectVideoFrame(
    video: HTMLVideoElement,
    timestampMs: number
  ): PoseLandmarkPoint[] | null {
    if (!this.landmarker || this.runningMode !== "VIDEO") return null;
    if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }

    const safeTs =
      timestampMs <= this.lastVideoTimestampMs
        ? this.lastVideoTimestampMs + 1
        : Math.round(timestampMs);
    this.lastVideoTimestampMs = safeTs;

    const t0 = performance.now();
    let result: PoseLandmarkerResult;
    try {
      result = this.landmarker.detectForVideo(video, safeTs);
    } catch (err) {
      console.warn("[PlayFitPoseEngine] Frame detect skipped:", err);
      return null;
    }
    const elapsed = performance.now() - t0;
    this.avgInferenceMs = this.avgInferenceMs * 0.8 + elapsed * 0.2;

    return this.extractPrimaryPose(result);
  }

  /**
   * Detects 33 pose landmarks on a seeked video frame or offscreen canvas (IMAGE mode).
   */
  detectImageSource(
    source: HTMLVideoElement | HTMLCanvasElement
  ): PoseLandmarkPoint[] | null {
    if (!this.landmarker || this.runningMode !== "IMAGE") return null;
    const t0 = performance.now();
    let result: PoseLandmarkerResult;
    try {
      result = this.landmarker.detect(source);
    } catch (err) {
      console.warn("[PlayFitPoseEngine] Image detect skipped:", err);
      return null;
    }
    const elapsed = performance.now() - t0;
    this.avgInferenceMs = this.avgInferenceMs * 0.8 + elapsed * 0.2;

    return this.extractPrimaryPose(result);
  }

  private extractPrimaryPose(
    result: PoseLandmarkerResult
  ): PoseLandmarkPoint[] | null {
    const first = result.landmarks?.[0];
    if (!first || first.length < 33) return null;
    return first.map((pt) => ({
      x: pt.x,
      y: pt.y,
      z: pt.z ?? 0,
      visibility: typeof pt.visibility === "number" ? pt.visibility : 0.8,
    }));
  }

  resetTimestamp() {
    this.lastVideoTimestampMs = -1;
  }

  close() {
    if (this.landmarker) {
      try {
        this.landmarker.close();
      } catch {
        // ignore close failure
      }
      this.landmarker = null;
    }
    this.lastVideoTimestampMs = -1;
  }
}
