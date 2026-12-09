/**
 * PLAY FIT – Dedicated Motion Assessments Persistence & Optional Consent-Gated Video Storage
 * Collection: playfit_motion_assessments
 * - Preserves all existing collections and never modifies/migrates existing athlete records.
 * - Uses bounded query limit(100), quota exhaustion guard, and localStorage mirror.
 * - Never auto-uploads videos; Firebase Storage upload requires explicit evaluator consent.
 */

import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from "firebase/storage";
import { app, auth, db } from "../../../firebase";
import {
  isFirestoreQuotaExhausted,
  markFirestoreQuotaExhausted,
} from "../../../services/firestoreSync";
import { recordPlayFitAuditLog } from "../../../services/sportsScienceFirestore";
import type {
  CameraCalibrationConfig,
  MotionApprovalStatus,
  MotionAssessmentRecord,
  MotionFrameSample,
  MotionTestConfiguration,
  MotionTestId,
  OptionalVideoStorageMeta,
} from "../../../types/motionAnalysis";
import {
  aggregateMotionSession,
  type AggregatedMotionResult,
} from "../analyzers/motionAnalyzers";

export const MOTION_ASSESSMENTS_COLLECTION = "playfit_motion_assessments";
const LOCAL_STORAGE_KEY = "playfit_motion_assessments_v1";
const MAX_LOCAL_RECORDS = 80;
const MAX_KEYFRAMES_STORED = 24;
const MAX_VIDEO_UPLOAD_BYTES = 120 * 1024 * 1024; // 120 MB safety cap

export function loadLocalMotionAssessments(): MotionAssessmentRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalMotionAssessments(records: MotionAssessmentRecord[]): void {
  try {
    localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify(records.slice(0, MAX_LOCAL_RECORDS))
    );
  } catch (err) {
    console.warn("[motionAssessmentStore] localStorage cache notice:", err);
  }
}

function sanitizeRecordForFirestore(
  record: MotionAssessmentRecord
): MotionAssessmentRecord {
  return {
    ...record,
    observations: (record.observations || "").slice(0, 4000),
    recommendations: (record.recommendations || []).slice(0, 12).map((r) => r.slice(0, 400)),
    // Keep document compact (< 100 KB, well under Firestore 1 MB limit)
    keyframeSamples: (record.keyframeSamples || []).slice(0, MAX_KEYFRAMES_STORED),
    updatedAt: new Date().toISOString(),
  };
}

export function subscribeMotionAssessments(
  onUpdate: (records: MotionAssessmentRecord[]) => void,
  onStatus?: (status: "saved" | "offline" | "error") => void
): () => void {
  try {
    const q = query(collection(db, MOTION_ASSESSMENTS_COLLECTION), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<MotionAssessmentRecord, "id">) }))
          .sort((a, b) => (b.timestamp || "").localeCompare(a.timestamp || ""));
        saveLocalMotionAssessments(items);
        onUpdate(items);
        onStatus?.("saved");
      },
      (err) => {
        if (err?.code === "resource-exhausted" || err?.message?.includes("Quota")) {
          markFirestoreQuotaExhausted();
        }
        onStatus?.(!navigator.onLine ? "offline" : "error");
      }
    );
    return unsub;
  } catch {
    onStatus?.("offline");
    return () => {};
  }
}

export async function saveMotionAssessment(
  record: MotionAssessmentRecord
): Promise<{ success: boolean; offline?: boolean; error?: string }> {
  const clean = sanitizeRecordForFirestore(record);

  // Always update local resilience cache immediately
  const existing = loadLocalMotionAssessments();
  const merged = existing.some((r) => r.id === clean.id)
    ? existing.map((r) => (r.id === clean.id ? clean : r))
    : [clean, ...existing];
  saveLocalMotionAssessments(merged);

  if (isFirestoreQuotaExhausted()) {
    return { success: true, offline: true };
  }

  try {
    const docRef = doc(db, MOTION_ASSESSMENTS_COLLECTION, clean.id);
    await setDoc(
      docRef,
      {
        ...clean,
        updatedAtServer: serverTimestamp(),
        updatedBy: auth.currentUser?.email || clean.evaluatorId || "playfit_coach",
      },
      { merge: true }
    );
    recordPlayFitAuditLog(
      "SAVE_MOTION_ASSESSMENT",
      "motion_assessment",
      clean.id,
      `${clean.athleteName} — ${clean.testId} (${clean.sourceMode})`
    );
    return { success: true };
  } catch (err: unknown) {
    const e = err as { code?: string; message?: string };
    if (e?.code === "resource-exhausted" || e?.message?.includes("Quota")) {
      markFirestoreQuotaExhausted();
      return { success: true, offline: true };
    }
    if (!navigator.onLine || e?.message?.includes("offline")) {
      return { success: true, offline: true };
    }
    return { success: false, error: e?.message || "Failed to save motion assessment" };
  }
}

export async function updateMotionAssessmentStatus(
  id: string,
  approvalStatus: MotionApprovalStatus,
  observations?: string
): Promise<{ success: boolean; offline?: boolean; error?: string }> {
  const now = new Date().toISOString();
  const updatedLocal = loadLocalMotionAssessments().map((r) =>
    r.id === id
      ? {
          ...r,
          approvalStatus,
          observations: observations !== undefined ? observations.slice(0, 4000) : r.observations,
          updatedAt: now,
        }
      : r
  );
  saveLocalMotionAssessments(updatedLocal);

  if (isFirestoreQuotaExhausted()) return { success: true, offline: true };

  try {
    const patch: Record<string, unknown> = {
      approvalStatus,
      updatedAt: now,
      updatedAtServer: serverTimestamp(),
    };
    if (observations !== undefined) {
      patch.observations = observations.slice(0, 4000);
    }
    await updateDoc(doc(db, MOTION_ASSESSMENTS_COLLECTION, id), patch);
    return { success: true };
  } catch (err: unknown) {
    const e = err as { code?: string; message?: string };
    if (e?.code === "resource-exhausted" || e?.message?.includes("Quota")) {
      markFirestoreQuotaExhausted();
      return { success: true, offline: true };
    }
    return { success: false, error: e?.message || "Update failed" };
  }
}

export async function deleteMotionAssessment(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const filtered = loadLocalMotionAssessments().filter((r) => r.id !== id);
  saveLocalMotionAssessments(filtered);

  if (isFirestoreQuotaExhausted()) return { success: true };

  try {
    await deleteDoc(doc(db, MOTION_ASSESSMENTS_COLLECTION, id));
    recordPlayFitAuditLog("DELETE_MOTION_ASSESSMENT", "motion_assessment", id);
    return { success: true };
  } catch (err: unknown) {
    const e = err as { code?: string; message?: string };
    if (e?.code === "resource-exhausted" || e?.message?.includes("Quota")) {
      markFirestoreQuotaExhausted();
      return { success: true };
    }
    return { success: false, error: e?.message || "Delete failed" };
  }
}

/**
 * Explicitly consent-gated video upload to Firebase Storage.
 * Never called automatically during video analysis.
 */
export async function uploadConsentedMotionVideo(params: {
  file: File;
  athleteId: string;
  assessmentId: string;
  consentGranted: boolean;
  onProgress?: (pct: number) => void;
}): Promise<OptionalVideoStorageMeta> {
  const { file, athleteId, assessmentId, consentGranted, onProgress } = params;
  if (!consentGranted) {
    throw new Error("Explicit evaluator & athlete video storage consent is required.");
  }
  if (!file.type.startsWith("video/")) {
    throw new Error("Only video files can be uploaded.");
  }
  if (file.size > MAX_VIDEO_UPLOAD_BYTES) {
    throw new Error("Video exceeds 120 MB upload limit.");
  }

  const safeAthlete = athleteId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64);
  const safeAsm = assessmentId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64);
  const ext = (file.name.split(".").pop() || "mp4").replace(/[^a-zA-Z0-9]/g, "").slice(0, 8);
  const storagePath = `playfit_motion_videos/${safeAthlete}/${safeAsm}.${ext}`;

  const storage = getStorage(app);
  const storageRef = ref(storage, storagePath);

  await new Promise<void>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
      customMetadata: {
        athleteId: safeAthlete,
        assessmentId: safeAsm,
        consentGranted: "true",
      },
    });
    task.on(
      "state_changed",
      (snap) => {
        if (snap.totalBytes > 0) {
          onProgress?.(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => reject(err),
      () => resolve()
    );
  });

  const downloadUrl = await getDownloadURL(storageRef);
  const now = new Date().toISOString();

  return {
    consentGranted: true,
    consentTimestamp: now,
    fileName: file.name.slice(0, 120),
    fileSizeBytes: file.size,
    storagePath,
    downloadUrl,
    uploadedAt: now,
  };
}

/**
 * Runs frame aggregation in a Web Worker when supported, with automatic synchronous fallback.
 */
export async function aggregateMotionOffThread(params: {
  testId: MotionTestId;
  frames: MotionFrameSample[];
  calibration: CameraCalibrationConfig;
  config: MotionTestConfiguration;
}): Promise<AggregatedMotionResult> {
  if (typeof Worker === "undefined" || params.frames.length < 40) {
    return aggregateMotionSession(params);
  }

  return new Promise<AggregatedMotionResult>((resolve) => {
    let worker: Worker | null = null;
    const timeout = window.setTimeout(() => {
      try {
        worker?.terminate();
      } catch {
        // ignore
      }
      resolve(aggregateMotionSession(params));
    }, 8000);

    try {
      worker = new Worker(
        new URL("../analyzers/aggregationWorker.ts", import.meta.url),
        { type: "module" }
      );
      const requestId = `req-${Date.now()}`;
      worker.onmessage = (event) => {
        window.clearTimeout(timeout);
        worker?.terminate();
        if (event.data?.ok && event.data?.result) {
          resolve(event.data.result as AggregatedMotionResult);
        } else {
          resolve(aggregateMotionSession(params));
        }
      };
      worker.onerror = () => {
        window.clearTimeout(timeout);
        worker?.terminate();
        resolve(aggregateMotionSession(params));
      };
      worker.postMessage({ requestId, ...params });
    } catch {
      window.clearTimeout(timeout);
      try {
        worker?.terminate();
      } catch {
        // ignore
      }
      resolve(aggregateMotionSession(params));
    }
  });
}

export function exportMotionAssessmentJson(record: MotionAssessmentRecord): void {
  const blob = new Blob([JSON.stringify(record, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `playfit_motion_${record.testId}_${record.id}.json`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function exportMotionFramesCsv(
  frames: MotionFrameSample[],
  testId: MotionTestId,
  athleteName: string
): void {
  const headers = [
    "frameIndex",
    "timestampMs",
    "phase",
    "confidence",
    "fullBodyVisible",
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
  ];
  const rows = frames.map((f) => [
    f.frameIndex,
    f.timestampMs,
    f.phase,
    f.confidence,
    f.fullBodyVisible ? "1" : "0",
    f.angles.leftKneeDeg ?? "",
    f.angles.rightKneeDeg ?? "",
    f.angles.leftHipDeg ?? "",
    f.angles.rightHipDeg ?? "",
    f.angles.leftShoulderDeg ?? "",
    f.angles.rightShoulderDeg ?? "",
    f.angles.leftElbowDeg ?? "",
    f.angles.rightElbowDeg ?? "",
    f.angles.leftAnkleDeg ?? "",
    f.angles.rightAnkleDeg ?? "",
    f.angles.torsoInclinationDeg ?? "",
    f.angles.shoulderTiltDeg ?? "",
    f.angles.hipTiltDeg ?? "",
  ]);
  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const safeName = athleteName.replace(/[^a-zA-Z0-9\u0600-\u06FF_-]/g, "_").slice(0, 32);
  a.download = `playfit_frames_${safeName}_${testId}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
