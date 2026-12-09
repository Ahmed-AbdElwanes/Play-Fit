/// <reference lib="webworker" />
/**
 * PLAY FIT – Web Worker for Off-Main-Thread Motion Frame Aggregation
 * Prevents UI stalls when summarizing long recorded video sessions on iPad Safari.
 */

import type {
  CameraCalibrationConfig,
  MotionFrameSample,
  MotionTestConfiguration,
  MotionTestId,
} from "../../../types/motionAnalysis";
import { aggregateMotionSession } from "./motionAnalyzers";

interface WorkerRequest {
  requestId: string;
  testId: MotionTestId;
  frames: MotionFrameSample[];
  calibration: CameraCalibrationConfig;
  config: MotionTestConfiguration;
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { requestId, testId, frames, calibration, config } = event.data;
  try {
    const result = aggregateMotionSession({
      testId,
      frames,
      calibration,
      config,
    });
    self.postMessage({ requestId, ok: true, result });
  } catch (err) {
    self.postMessage({
      requestId,
      ok: false,
      error: err instanceof Error ? err.message : "Worker aggregation failed",
    });
  }
};
