import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Film,
  History,
  Info,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  Save,
  Square,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLanguage } from "../../../i18n";
import type { SportsScienceAthlete } from "../../../types/sportsScience";
import {
  getMotionProtocol,
  MOTION_TEST_PROTOCOLS,
  type CameraCalibrationConfig,
  type MotionApprovalStatus,
  type MotionAssessmentRecord,
  type MotionFrameSample,
  type MotionTestCategory,
  type MotionTestConfiguration,
  type MotionTestId,
  type OptionalVideoStorageMeta,
  type PoseDelegateType,
} from "../../../types/motionAnalysis";
import {
  attachStreamToVideo,
  mapCameraError,
  queryCameraPermission,
  startCameraStream,
  stopMediaStream,
  type CameraFacingMode,
  type CameraPermissionState,
} from "../services/cameraService";
import { PlayFitPoseEngine } from "../services/poseEngine";
import {
  expandCompactLandmarks,
  renderSkeletonOverlay,
} from "../utils/skeletonRenderer";
import {
  buildFrameSample,
  type AggregatedMotionResult,
} from "../analyzers/motionAnalyzers";
import {
  aggregateMotionOffThread,
  deleteMotionAssessment,
  exportMotionAssessmentJson,
  exportMotionFramesCsv,
  loadLocalMotionAssessments,
  saveMotionAssessment,
  subscribeMotionAssessments,
  updateMotionAssessmentStatus,
  uploadConsentedMotionVideo,
} from "../services/motionAssessmentStore";
import MotionReportView from "./MotionReportView";

interface Props {
  athletes: SportsScienceAthlete[];
  currentUserEmail?: string | null;
  canManage: boolean;
}

type LabViewMode = "live" | "recorded" | "history" | "report";

const CATEGORY_LABELS: Record<
  MotionTestCategory,
  { en: string; ar: string; fr: string; es: string }
> = {
  posture: { en: "Body Posture", ar: "قوام الجسم", fr: "Posture", es: "Postura" },
  vertical_jump: { en: "Vertical Jump", ar: "الوثب العمودي", fr: "Saut vertical", es: "Salto vertical" },
  running: { en: "Running Mechanics", ar: "ميكانيكا الجري", fr: "Course", es: "Carrera" },
  functional_movement: { en: "Functional Movement", ar: "الحركة الوظيفية", fr: "Fonctionnel", es: "Funcional" },
};

const PHASE_LABELS: Record<string, { en: string; ar: string; fr: string; es: string }> = {
  static_hold: { en: "Static Hold", ar: "ثبات القوام", fr: "Maintien statique", es: "Postura estática" },
  standing: { en: "Standing Ready", ar: "وضع الاستعداد", fr: "Debout prêt", es: "De pie listo" },
  countermovement: { en: "Countermovement", ar: "ثني للانطلاق", fr: "Contre-mouvement", es: "Contramovimiento" },
  countermovement_or_landing: { en: "Flexion / Absorption", ar: "ثني / امتصاص", fr: "Flexion / Réception", es: "Flexión / Absorción" },
  flight: { en: "Airborne Flight", ar: "طيران في الهواء", fr: "Phase de vol", es: "Fase de vuelo" },
  swing_drive: { en: "Swing / Drive", ar: "اندفاع الخطوة", fr: "Propulsion", es: "Impulso" },
  mid_stance: { en: "Mid-Stance", ar: "ارتكاز متوسط", fr: "Appui moyen", es: "Apoyo medio" },
  bottom_depth: { en: "Peak Depth", ar: "أقصى عمق", fr: "Profondeur max", es: "Profundidad máx" },
  transition: { en: "Transition", ar: "حركة انتقالية", fr: "Transition", es: "Transición" },
  lunge_bottom: { en: "Lunge Bottom", ar: "عمق الطعن", fr: "Bas de fente", es: "Base de zancada" },
  stepping: { en: "Stepping", ar: "خطوة", fr: "Pas", es: "Paso" },
  balance_hold: { en: "Balance Hold", ar: "ثبات التوازن", fr: "Maintien équilibre", es: "Equilibrio" },
  overhead_reach: { en: "Overhead Reach", ar: "رفع الذراعين", fr: "Extension bras", es: "Extensión brazos" },
  ankle_dorsiflexion: { en: "Ankle Dorsiflexion", ar: "ثني الكاحل", fr: "Flexion cheville", es: "Flexión tobillo" },
  neutral: { en: "Neutral", ar: "محايد", fr: "Neutre", es: "Neutro" },
  tracking: { en: "Tracking", ar: "قيد التتبع", fr: "Suivi", es: "Seguimiento" },
};

const REGION_LABELS: Record<string, { en: string; ar: string; fr: string; es: string }> = {
  head: { en: "Head", ar: "الرأس", fr: "Tête", es: "Cabeza" },
  shoulders: { en: "Shoulders", ar: "الكتفان", fr: "Épaules", es: "Hombros" },
  hips: { en: "Hips", ar: "الحوض", fr: "Hanches", es: "Cadera" },
  knees: { en: "Knees", ar: "الركبتان", fr: "Genoux", es: "Rodillas" },
  ankles: { en: "Ankles", ar: "الكاحلان", fr: "Chevilles", es: "Tobillos" },
};

function formatDurationClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export default function MotionAnalysisLab({
  athletes,
  currentUserEmail,
  canManage,
}: Props) {
  const { L, isRTL } = useLanguage();

  // Navigation & global selection
  const [viewMode, setViewMode] = useState<LabViewMode>("live");
  const [selectedAthleteId, setSelectedAthleteId] = useState<string>(
    athletes[0]?.id || ""
  );
  const [selectedTestId, setSelectedTestId] = useState<MotionTestId>("posture_front");
  const [sideEvaluated, setSideEvaluated] = useState<"bilateral" | "left" | "right">("left");

  // Calibration controls
  const [calibratedDistanceM, setCalibratedDistanceM] = useState<string>("");
  const [externalTimingSec, setExternalTimingSec] = useState<string>("");
  const [minConfidence, setMinConfidence] = useState<number>(0.48);
  const [showAnglesOverlay, setShowAnglesOverlay] = useState<boolean>(true);
  const [showGuidesOverlay, setShowGuidesOverlay] = useState<boolean>(true);
  const [evaluatorNotes, setEvaluatorNotes] = useState<string>("");

  // Shared Pose Engine ref
  const poseEngineRef = useRef<PlayFitPoseEngine | null>(null);
  const [engineStatus, setEngineStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [engineError, setEngineError] = useState<string | null>(null);
  const [activeDelegate, setActiveDelegate] = useState<PoseDelegateType>("GPU");
  const [modelSource, setModelSource] = useState<"local" | "remote_fallback">("local");

  // ---- LIVE CAMERA STATE ----
  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const liveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const liveStreamRef = useRef<MediaStream | null>(null);
  const liveRafRef = useRef<number | null>(null);
  const liveLastInferMsRef = useRef<number>(0);
  const livePausedRef = useRef<boolean>(false);
  const liveRecordingRef = useRef<boolean>(false);
  const liveRecordStartMsRef = useRef<number>(0);
  const liveRecordedFramesRef = useRef<MotionFrameSample[]>([]);
  const liveBaselineHipYRef = useRef<number | null>(null);
  const liveBaselineSamplesRef = useRef<number[]>([]);
  const liveFpsWindowRef = useRef<number[]>([]);

  const [facingMode, setFacingMode] = useState<CameraFacingMode>("environment");
  const [cameraPermission, setCameraPermission] = useState<CameraPermissionState>("unknown");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCameraStarting, setIsCameraStarting] = useState(false);
  const [isLivePaused, setIsLivePaused] = useState(false);
  const [isLiveRecording, setIsLiveRecording] = useState(false);
  const [cameraResolution, setCameraResolution] = useState({ width: 1280, height: 720 });
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [liveHud, setLiveHud] = useState<{
    fps: number;
    inferMs: number;
    confidence: number;
    fullBodyVisible: boolean;
    missingRegions: string[];
    phase: string;
    recordedCount: number;
    recordedSec: number;
    angles: MotionFrameSample["angles"] | null;
  }>({
    fps: 0,
    inferMs: 0,
    confidence: 0,
    fullBodyVisible: false,
    missingRegions: [],
    phase: "tracking",
    recordedCount: 0,
    recordedSec: 0,
    angles: null,
  });
  const [liveResult, setLiveResult] = useState<AggregatedMotionResult | null>(null);
  const [liveCapturedFrames, setLiveCapturedFrames] = useState<MotionFrameSample[]>([]);

  // ---- RECORDED VIDEO STATE ----
  const recVideoRef = useRef<HTMLVideoElement | null>(null);
  const recCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const recCancelRef = useRef<boolean>(false);
  const recPauseRef = useRef<boolean>(false);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoObjectUrl, setVideoObjectUrl] = useState<string | null>(null);
  const [videoMeta, setVideoMeta] = useState<{ duration: number; width: number; height: number }>({
    duration: 0,
    width: 1280,
    height: 720,
  });
  const [sampleFps, setSampleFps] = useState<number>(10);
  const [isAnalyzingVideo, setIsAnalyzingVideo] = useState(false);
  const [isVideoAnalysisPaused, setIsVideoAnalysisPaused] = useState(false);
  const [videoProgressPct, setVideoProgressPct] = useState(0);
  const [videoProgressLabel, setVideoProgressLabel] = useState("");
  const [videoError, setVideoError] = useState<string | null>(null);
  const [analyzedFrames, setAnalyzedFrames] = useState<MotionFrameSample[]>([]);
  const [selectedFrameIdx, setSelectedFrameIdx] = useState<number>(0);
  const [recordedResult, setRecordedResult] = useState<AggregatedMotionResult | null>(null);

  // Explicit consent-gated Firebase Storage video upload
  const [videoUploadConsent, setVideoUploadConsent] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgressPct, setUploadProgressPct] = useState(0);
  const [uploadedVideoMeta, setUploadedVideoMeta] = useState<OptionalVideoStorageMeta | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // ---- DATABASE / HISTORY STATE ----
  const [records, setRecords] = useState<MotionAssessmentRecord[]>(loadLocalMotionAssessments);
  const [dbSyncStatus, setDbSyncStatus] = useState<"saved" | "offline" | "error">("saved");
  const [historyFilterAthlete, setHistoryFilterAthlete] = useState<string>("all");
  const [historyFilterTest, setHistoryFilterTest] = useState<string>("all");
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const protocol = useMemo(() => getMotionProtocol(selectedTestId), [selectedTestId]);
  const selectedAthlete = useMemo(
    () => athletes.find((a) => a.id === selectedAthleteId) || athletes[0] || null,
    [athletes, selectedAthleteId]
  );

  // Ensure valid athlete selected when list changes
  useEffect(() => {
    if (!selectedAthleteId && athletes.length > 0) {
      setSelectedAthleteId(athletes[0].id);
    }
  }, [athletes, selectedAthleteId]);

  // Subscribe to Firestore motion assessments collection
  useEffect(() => {
    const unsub = subscribeMotionAssessments(
      (items) => setRecords(items),
      (status) => setDbSyncStatus(status)
    );
    return () => unsub();
  }, []);

  // Query camera permission state on mount
  useEffect(() => {
    queryCameraPermission().then(setCameraPermission).catch(() => {});
  }, []);

  // Lazy-init pose engine helper
  const ensurePoseEngine = useCallback(
    async (mode: "VIDEO" | "IMAGE") => {
      setEngineStatus("loading");
      setEngineError(null);
      try {
        if (!poseEngineRef.current) {
          poseEngineRef.current = new PlayFitPoseEngine();
        }
        const info = await poseEngineRef.current.init(mode, minConfidence);
        setActiveDelegate(info.delegate);
        setModelSource(info.modelSource);
        setEngineStatus("ready");
        return poseEngineRef.current;
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : L({
                en: "Failed to initialize MediaPipe Pose Landmarker.",
                ar: "تعذر تهيئة محرك تتبع الحركة (MediaPipe).",
                fr: "Échec d'initialisation de MediaPipe Pose.",
                es: "Error al inicializar MediaPipe Pose.",
              });
        setEngineError(msg);
        setEngineStatus("error");
        throw err;
      }
    },
    [L, minConfidence]
  );

  // Cleanup camera, RAF, engine, and object URLs on unmount
  const stopLiveCamera = useCallback(() => {
    if (liveRafRef.current !== null) {
      cancelAnimationFrame(liveRafRef.current);
      liveRafRef.current = null;
    }
    liveRecordingRef.current = false;
    livePausedRef.current = false;
    setIsLiveRecording(false);
    setIsLivePaused(false);
    stopMediaStream(liveStreamRef.current);
    liveStreamRef.current = null;
    if (liveVideoRef.current) {
      liveVideoRef.current.srcObject = null;
    }
    const ctx = liveCanvasRef.current?.getContext("2d");
    if (ctx && liveCanvasRef.current) {
      ctx.clearRect(0, 0, liveCanvasRef.current.width, liveCanvasRef.current.height);
    }
    setIsCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopLiveCamera();
      recCancelRef.current = true;
      poseEngineRef.current?.close();
      poseEngineRef.current = null;
    };
  }, [stopLiveCamera]);

  // Revoke previous object URL when replaced or unmounted
  useEffect(() => {
    return () => {
      if (videoObjectUrl) {
        URL.revokeObjectURL(videoObjectUrl);
      }
    };
  }, [videoObjectUrl]);

  // Stop live camera automatically if leaving Live tab
  useEffect(() => {
    if (viewMode !== "live" && isCameraActive) {
      stopLiveCamera();
    }
  }, [viewMode, isCameraActive, stopLiveCamera]);

  // Keep refs of live settings for smooth RAF loop without restarts
  const liveSettingsRef = useRef({
    testId: selectedTestId,
    minConfidence,
    showAnglesOverlay,
    showGuidesOverlay,
    facingMode,
    sideEvaluated,
  });
  useEffect(() => {
    liveSettingsRef.current = {
      testId: selectedTestId,
      minConfidence,
      showAnglesOverlay,
      showGuidesOverlay,
      facingMode,
      sideEvaluated,
    };
  }, [
    selectedTestId,
    minConfidence,
    showAnglesOverlay,
    showGuidesOverlay,
    facingMode,
    sideEvaluated,
  ]);

  // ---- PHASE 1 & 2: START LIVE CAMERA + ADAPTIVE RAF LOOP ----
  const handleStartCamera = async (overrideFacing?: CameraFacingMode) => {
    const targetFacing = overrideFacing || facingMode;
    setCameraError(null);
    setIsCameraStarting(true);
    setLiveResult(null);

    try {
      const started = await startCameraStream(targetFacing, liveStreamRef.current);
      liveStreamRef.current = started.stream;
      setFacingMode(started.facingMode);
      setCameraPermission("granted");

      const videoEl = liveVideoRef.current;
      if (!videoEl) {
        stopMediaStream(started.stream);
        return;
      }

      const dims = await attachStreamToVideo(videoEl, started.stream);
      setCameraResolution(dims);
      setIsCameraActive(true);
      setIsLivePaused(false);
      livePausedRef.current = false;

      const engine = await ensurePoseEngine("VIDEO");
      engine.resetTimestamp();
      liveLastInferMsRef.current = 0;
      liveFpsWindowRef.current = [];
      liveBaselineHipYRef.current = null;
      liveBaselineSamplesRef.current = [];

      const runLoop = (now: number) => {
        liveRafRef.current = requestAnimationFrame(runLoop);
        if (livePausedRef.current) return;
        const vid = liveVideoRef.current;
        const canvas = liveCanvasRef.current;
        if (!vid || !canvas || vid.readyState < 2 || vid.videoWidth === 0) return;

        const adaptiveInterval = engine.getAdaptiveIntervalMs(24);
        if (now - liveLastInferMsRef.current < adaptiveInterval) return;
        liveLastInferMsRef.current = now;

        if (canvas.width !== vid.videoWidth || canvas.height !== vid.videoHeight) {
          canvas.width = vid.videoWidth;
          canvas.height = vid.videoHeight;
        }
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const cfg = liveSettingsRef.current;
        const landmarks = engine.detectVideoFrame(vid, now);

        // Compute rolling FPS
        liveFpsWindowRef.current.push(now);
        while (
          liveFpsWindowRef.current.length > 0 &&
          now - liveFpsWindowRef.current[0] > 1000
        ) {
          liveFpsWindowRef.current.shift();
        }
        const fps = liveFpsWindowRef.current.length;

        if (!landmarks) {
          renderSkeletonOverlay(ctx, canvas.width, canvas.height, null, {
            mirror: cfg.facingMode === "user",
            fullBodyVisible: false,
          });
          setLiveHud((prev) => ({
            ...prev,
            fps,
            inferMs: engine.getEstimatedInferenceMs(),
            confidence: 0,
            fullBodyVisible: false,
          }));
          return;
        }

        const isRecording = liveRecordingRef.current;
        const relTs = isRecording ? now - liveRecordStartMsRef.current : now;
        const frameIdx = isRecording ? liveRecordedFramesRef.current.length : 0;

        // Calibrate baseline hip height during initial 1.2s of live recording (for jump test)
        const sample = buildFrameSample(
          frameIdx,
          relTs,
          landmarks,
          cfg.testId,
          cfg.minConfidence,
          liveBaselineHipYRef.current,
          cfg.sideEvaluated,
          isRecording && frameIdx % 2 === 0 // store compact landmarks on every 2nd recorded frame to keep memory low
        );

        if (
          isRecording &&
          sample.hipMidY !== null &&
          relTs <= 1200 &&
          liveBaselineSamplesRef.current.length < 25
        ) {
          liveBaselineSamplesRef.current.push(sample.hipMidY);
          const sorted = [...liveBaselineSamplesRef.current].sort((a, b) => a - b);
          liveBaselineHipYRef.current = sorted[Math.floor(sorted.length / 2)];
        }

        if (isRecording) {
          liveRecordedFramesRef.current.push(sample);
        }

        renderSkeletonOverlay(ctx, canvas.width, canvas.height, landmarks, {
          mirror: cfg.facingMode === "user",
          showAngles: cfg.showAnglesOverlay,
          showAlignmentGuides: cfg.showGuidesOverlay,
          testId: cfg.testId,
          angles: sample.angles,
          fullBodyVisible: sample.fullBodyVisible,
          minConfidence: cfg.minConfidence,
        });

        setLiveHud({
          fps,
          inferMs: engine.getEstimatedInferenceMs(),
          confidence: sample.confidence,
          fullBodyVisible: sample.fullBodyVisible,
          missingRegions: sample.missingRegions,
          phase: sample.phase,
          recordedCount: liveRecordedFramesRef.current.length,
          recordedSec: isRecording ? relTs / 1000 : 0,
          angles: sample.angles,
        });
      };

      if (liveRafRef.current !== null) cancelAnimationFrame(liveRafRef.current);
      liveRafRef.current = requestAnimationFrame(runLoop);
    } catch (err) {
      const detail = mapCameraError(err);
      if (detail.code === "PERMISSION_DENIED") {
        setCameraPermission("denied");
      }
      setCameraError(
        L({
          en: detail.messageEn,
          ar: detail.messageAr,
          fr: detail.messageFr,
          es: detail.messageEs,
        })
      );
      stopLiveCamera();
    } finally {
      setIsCameraStarting(false);
    }
  };

  const handleFlipCamera = () => {
    const next: CameraFacingMode =
      facingMode === "environment" ? "user" : "environment";
    setFacingMode(next);
    if (isCameraActive) {
      handleStartCamera(next);
    }
  };

  const handleToggleLivePause = () => {
    const next = !isLivePaused;
    livePausedRef.current = next;
    setIsLivePaused(next);
    if (liveVideoRef.current) {
      if (next) liveVideoRef.current.pause();
      else liveVideoRef.current.play().catch(() => {});
    }
  };

  const handleStartLiveRecording = () => {
    liveRecordedFramesRef.current = [];
    liveBaselineHipYRef.current = null;
    liveBaselineSamplesRef.current = [];
    liveRecordStartMsRef.current = performance.now();
    liveRecordingRef.current = true;
    setIsLiveRecording(true);
    setLiveResult(null);
    setLiveCapturedFrames([]);
    setSaveFeedback(null);
  };

  const buildCalibrationObj = useCallback(
    (source: "live_camera" | "recorded_video"): CameraCalibrationConfig => {
      const dist = Number(calibratedDistanceM);
      const extT = Number(externalTimingSec);
      const w = source === "live_camera" ? cameraResolution.width : videoMeta.width;
      const h = source === "live_camera" ? cameraResolution.height : videoMeta.height;
      return {
        facingMode: source === "live_camera" ? facingMode : "file",
        orientation: w >= h ? "landscape" : "portrait",
        resolutionWidth: w,
        resolutionHeight: h,
        viewAngle: protocol.recommendedView,
        calibratedDistanceMeters:
          calibratedDistanceM.trim() !== "" && Number.isFinite(dist) && dist > 0
            ? dist
            : null,
        externalTimingSec:
          externalTimingSec.trim() !== "" && Number.isFinite(extT) && extT > 0
            ? extT
            : null,
      };
    },
    [
      calibratedDistanceM,
      externalTimingSec,
      cameraResolution,
      videoMeta,
      facingMode,
      protocol.recommendedView,
    ]
  );

  const buildConfigObj = useCallback(
    (targetFps: number): MotionTestConfiguration => ({
      targetFps,
      minConfidence,
      sideEvaluated: protocol.supportsSideSelector ? sideEvaluated : "bilateral",
    }),
    [minConfidence, protocol.supportsSideSelector, sideEvaluated]
  );

  const handleStopLiveRecording = async () => {
    liveRecordingRef.current = false;
    setIsLiveRecording(false);
    const frames = [...liveRecordedFramesRef.current];
    setLiveCapturedFrames(frames);
    if (frames.length === 0) return;

    const aggregated = await aggregateMotionOffThread({
      testId: selectedTestId,
      frames,
      calibration: buildCalibrationObj("live_camera"),
      config: buildConfigObj(24),
    });
    setLiveResult(aggregated);
  };

  // ---- PHASE 3: RECORDED VIDEO SELECTION & FULL-VIDEO ANALYSIS ----
  const handleSelectVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setVideoError(
        L({
          en: "Please select a valid video file from your device or photo library.",
          ar: "يرجى اختيار ملف فيديو صالح من مكتبة الصور أو الجهاز.",
          fr: "Veuillez sélectionner un fichier vidéo valide.",
          es: "Selecciona un archivo de video válido.",
        })
      );
      return;
    }

    // Cancel any running analysis and revoke prior URL
    recCancelRef.current = true;
    setIsAnalyzingVideo(false);
    setIsVideoAnalysisPaused(false);
    setVideoError(null);
    setAnalyzedFrames([]);
    setRecordedResult(null);
    setSelectedFrameIdx(0);
    setVideoProgressPct(0);
    setVideoProgressLabel("");
    setUploadedVideoMeta(null);
    setVideoUploadConsent(false);
    setUploadError(null);
    setSaveFeedback(null);

    const url = URL.createObjectURL(file);
    setVideoFile(file);
    setVideoObjectUrl(url);
  };

  const seekVideoTo = (video: HTMLVideoElement, timeSec: number): Promise<void> =>
    new Promise((resolve) => {
      const clamped = Math.max(0, Math.min(video.duration || 0, timeSec));
      if (Math.abs(video.currentTime - clamped) < 0.008 && video.readyState >= 2) {
        resolve();
        return;
      }
      const timeout = window.setTimeout(() => {
        video.removeEventListener("seeked", onSeeked);
        resolve();
      }, 2000);
      const onSeeked = () => {
        window.clearTimeout(timeout);
        video.removeEventListener("seeked", onSeeked);
        resolve();
      };
      video.addEventListener("seeked", onSeeked);
      video.currentTime = clamped;
    });

  const handleAnalyzeRecordedVideo = async () => {
    const vid = recVideoRef.current;
    const canvas = recCanvasRef.current;
    if (!vid || !canvas || !videoObjectUrl) return;

    setVideoError(null);
    setRecordedResult(null);
    setAnalyzedFrames([]);
    setSaveFeedback(null);
    recCancelRef.current = false;
    recPauseRef.current = false;
    setIsAnalyzingVideo(true);
    setIsVideoAnalysisPaused(false);
    setVideoProgressPct(0);

    try {
      vid.pause();
      const duration = vid.duration || videoMeta.duration;
      if (!duration || !Number.isFinite(duration) || duration <= 0) {
        throw new Error(
          L({
            en: "Video duration could not be read. Wait for preview to load and retry.",
            ar: "تعذر قراءة مدة الفيديو. انتظر تحميل المعاينة ثم أعد المحاولة.",
            fr: "Impossible de lire la durée de la vidéo.",
            es: "No se pudo leer la duración del video.",
          })
        );
      }

      const engine = await ensurePoseEngine("IMAGE");

      // Cap total sampled frames for very long videos on iPad to prevent memory spikes
      const maxFramesCap = 900;
      const rawStep = 1 / Math.max(2, Math.min(24, sampleFps));
      const totalEstimated = Math.ceil(duration / rawStep);
      const stepSec = totalEstimated > maxFramesCap ? duration / maxFramesCap : rawStep;

      canvas.width = vid.videoWidth || 1280;
      canvas.height = vid.videoHeight || 720;
      const ctx = canvas.getContext("2d");

      // Downscaled offscreen canvas for fast iPad inference (max width 640px)
      const inferCanvas = document.createElement("canvas");
      const scale = Math.min(1, 640 / Math.max(1, canvas.width));
      inferCanvas.width = Math.max(160, Math.round(canvas.width * scale));
      inferCanvas.height = Math.max(120, Math.round(canvas.height * scale));
      const inferCtx = inferCanvas.getContext("2d");

      const collected: MotionFrameSample[] = [];
      let baselineHipY: number | null = null;
      const baselineVals: number[] = [];
      let tSec = 0;
      let idx = 0;

      while (tSec <= duration + 0.001) {
        if (recCancelRef.current) break;

        // Cooperative pause loop
        while (recPauseRef.current && !recCancelRef.current) {
          await new Promise((r) => window.setTimeout(r, 150));
        }
        if (recCancelRef.current) break;

        await seekVideoTo(vid, tSec);

        let landmarks = null;
        if (inferCtx) {
          inferCtx.drawImage(vid, 0, 0, inferCanvas.width, inferCanvas.height);
          landmarks = engine.detectImageSource(inferCanvas);
        } else {
          landmarks = engine.detectImageSource(vid);
        }

        const tsMs = Math.round(tSec * 1000);
        if (landmarks) {
          const sample = buildFrameSample(
            idx,
            tsMs,
            landmarks,
            selectedTestId,
            minConfidence,
            baselineHipY,
            sideEvaluated,
            true
          );
          if (tSec <= 1.2 && sample.hipMidY !== null && baselineVals.length < 20) {
            baselineVals.push(sample.hipMidY);
            const sorted = [...baselineVals].sort((a, b) => a - b);
            baselineHipY = sorted[Math.floor(sorted.length / 2)];
          }
          collected.push(sample);

          if (ctx) {
            renderSkeletonOverlay(ctx, canvas.width, canvas.height, landmarks, {
              mirror: false,
              showAngles: showAnglesOverlay,
              showAlignmentGuides: showGuidesOverlay,
              testId: selectedTestId,
              angles: sample.angles,
              fullBodyVisible: sample.fullBodyVisible,
              minConfidence,
            });
          }
        } else if (ctx) {
          renderSkeletonOverlay(ctx, canvas.width, canvas.height, null, {
            fullBodyVisible: false,
          });
        }

        const pct = Math.min(100, Math.round((tSec / duration) * 100));
        setVideoProgressPct(pct);
        setVideoProgressLabel(
          `${tSec.toFixed(1)}s / ${duration.toFixed(1)}s · ${collected.length} ${L({
            en: "poses",
            ar: "إطار مكتشف",
            fr: "poses",
            es: "poses",
          })}`
        );

        // Yield to UI paint loop to prevent freezing iPad Safari
        await new Promise((r) => window.setTimeout(r, 0));
        tSec += stepSec;
        idx += 1;
      }

      // Release offscreen canvas memory
      inferCanvas.width = 1;
      inferCanvas.height = 1;

      if (!recCancelRef.current) {
        setAnalyzedFrames(collected);
        setSelectedFrameIdx(0);
        setVideoProgressPct(100);
        if (collected.length > 0) {
          const agg = await aggregateMotionOffThread({
            testId: selectedTestId,
            frames: collected,
            calibration: buildCalibrationObj("recorded_video"),
            config: buildConfigObj(sampleFps),
          });
          setRecordedResult(agg);
          await seekVideoTo(vid, collected[0].timestampMs / 1000);
        } else {
          setVideoError(
            L({
              en: "No clear human pose was detected in this video. Ensure full body is visible and well lit.",
              ar: "لم يتم اكتشاف جسم اللاعب بوضوح في هذا الفيديو. تأكد من الإضاءة وظهور الجسم بالكامل.",
              fr: "Aucune posture détectée clairement dans cette vidéo.",
              es: "No se detectó una postura clara en este video.",
            })
          );
        }
      }
    } catch (err) {
      setVideoError(
        err instanceof Error
          ? err.message
          : L({
              en: "Video analysis error.",
              ar: "حدث خطأ أثناء تحليل الفيديو.",
              fr: "Erreur d'analyse vidéo.",
              es: "Error al analizar el video.",
            })
      );
    } finally {
      setIsAnalyzingVideo(false);
      setIsVideoAnalysisPaused(false);
    }
  };

  // Redraw skeleton when scrubbing analyzed frames manually
  const activeScrubFrame = analyzedFrames[selectedFrameIdx] || null;
  const handleScrubToFrame = useCallback(
    async (index: number) => {
      if (analyzedFrames.length === 0) return;
      const clamped = Math.max(0, Math.min(analyzedFrames.length - 1, index));
      setSelectedFrameIdx(clamped);
      const frame = analyzedFrames[clamped];
      const vid = recVideoRef.current;
      const canvas = recCanvasRef.current;
      if (vid && frame) {
        await seekVideoTo(vid, frame.timestampMs / 1000);
      }
      if (canvas && frame?.landmarks) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          renderSkeletonOverlay(
            ctx,
            canvas.width,
            canvas.height,
            expandCompactLandmarks(frame.landmarks),
            {
              mirror: false,
              showAngles: showAnglesOverlay,
              showAlignmentGuides: showGuidesOverlay,
              testId: selectedTestId,
              angles: frame.angles,
              fullBodyVisible: frame.fullBodyVisible,
              minConfidence,
            }
          );
        }
      }
    },
    [
      analyzedFrames,
      minConfidence,
      selectedTestId,
      showAnglesOverlay,
      showGuidesOverlay,
    ]
  );

  // Sync overlay while user plays back already-analyzed video normally
  const handleRecordedTimeUpdate = () => {
    if (isAnalyzingVideo || analyzedFrames.length === 0) return;
    const vid = recVideoRef.current;
    const canvas = recCanvasRef.current;
    if (!vid || !canvas) return;
    const curMs = vid.currentTime * 1000;
    // Find nearest analyzed frame
    let bestIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < analyzedFrames.length; i++) {
      const d = Math.abs(analyzedFrames[i].timestampMs - curMs);
      if (d < bestDiff) {
        bestDiff = d;
        bestIdx = i;
      }
    }
    setSelectedFrameIdx(bestIdx);
    const frame = analyzedFrames[bestIdx];
    const ctx = canvas.getContext("2d");
    if (ctx && frame?.landmarks) {
      renderSkeletonOverlay(
        ctx,
        canvas.width,
        canvas.height,
        expandCompactLandmarks(frame.landmarks),
        {
          mirror: false,
          showAngles: showAnglesOverlay,
          showAlignmentGuides: showGuidesOverlay,
          testId: selectedTestId,
          angles: frame.angles,
          fullBodyVisible: frame.fullBodyVisible,
          minConfidence,
        }
      );
    }
  };

  // Explicit consent-gated Firebase Storage upload
  const handleUploadConsentedVideo = async () => {
    if (!videoFile || !selectedAthlete || !videoUploadConsent) return;
    setIsUploadingVideo(true);
    setUploadProgressPct(0);
    setUploadError(null);
    try {
      const meta = await uploadConsentedMotionVideo({
        file: videoFile,
        athleteId: selectedAthlete.id,
        assessmentId: `mot-${Date.now()}`,
        consentGranted: videoUploadConsent,
        onProgress: setUploadProgressPct,
      });
      setUploadedVideoMeta(meta);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : L({
              en: "Could not upload video to Firebase Storage. Check Firebase Storage rules/connection.",
              ar: "تعذر رفع الفيديو إلى التخزين السحابي. تحقق من الاتصال وإعدادات الصلاحيات.",
              fr: "Échec du téléversement vidéo vers Firebase Storage.",
              es: "Error al subir el video a Firebase Storage.",
            })
      );
    } finally {
      setIsUploadingVideo(false);
    }
  };

  // Re-aggregate running speed immediately if coach updates calibration after capture
  const handleRecalculateWithCalibration = async (mode: "live" | "recorded") => {
    const frames = mode === "live" ? liveCapturedFrames : analyzedFrames;
    if (frames.length === 0) return;
    const agg = await aggregateMotionOffThread({
      testId: selectedTestId,
      frames,
      calibration: buildCalibrationObj(
        mode === "live" ? "live_camera" : "recorded_video"
      ),
      config: buildConfigObj(mode === "live" ? 24 : sampleFps),
    });
    if (mode === "live") setLiveResult(agg);
    else setRecordedResult(agg);
  };

  // Save motion assessment to Firestore + localStorage
  const handleSaveAssessmentRecord = async (source: "live_camera" | "recorded_video") => {
    const agg = source === "live_camera" ? liveResult : recordedResult;
    if (!agg || !selectedAthlete) return;
    setIsSavingRecord(true);
    setSaveFeedback(null);

    const now = new Date().toISOString();
    const record: MotionAssessmentRecord = {
      id: `mot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      athleteId: selectedAthlete.id,
      athleteName: selectedAthlete.fullName,
      athleteCode: selectedAthlete.athleteCode,
      sport: selectedAthlete.sport,
      testId: selectedTestId,
      testCategory: protocol.category,
      sourceMode: source,
      timestamp: now,
      durationSec: agg.durationSec,
      frameCount: agg.frameCount,
      validFrameCount: agg.validFrameCount,
      delegateUsed: activeDelegate,
      rawMeasurements: agg.rawMeasurements,
      calculatedIndicators: agg.calculatedIndicators,
      summaryMetrics: agg.summaryMetrics,
      landmarkConfidence: agg.landmarkConfidence,
      cameraCalibration: buildCalibrationObj(source),
      testConfiguration: buildConfigObj(source === "live_camera" ? 24 : sampleFps),
      evaluatorId: currentUserEmail || "playfit_coach",
      evaluatorName: L({
        en: "C. Ayman Ali Mahmoud",
        ar: "ك. أيمن علي محمود",
        fr: "C. Ayman Ali Mahmoud",
        es: "C. Ayman Ali Mahmoud",
      }),
      approvalStatus: "pending_review",
      observations: evaluatorNotes.trim(),
      recommendations: agg.recommendations,
      keyframeSamples: agg.keyframeSamples,
      optionalVideoStorage:
        source === "recorded_video" && uploadedVideoMeta ? uploadedVideoMeta : undefined,
      createdAt: now,
      updatedAt: now,
    };

    const res = await saveMotionAssessment(record);
    setRecords((prev) => [record, ...prev.filter((r) => r.id !== record.id)]);
    setIsSavingRecord(false);

    if (res.success) {
      setSaveFeedback(
        res.offline
          ? L({
              en: "Saved locally (offline cache mirror active).",
              ar: "تم الحفظ محلياً (وضع عدم الاتصال نشط).",
              fr: "Enregistré localement (hors ligne).",
              es: "Guardado localmente (sin conexión).",
            })
          : L({
              en: "Assessment saved to database.",
              ar: "تم حفظ التقييم في قاعدة البيانات بنجاح.",
              fr: "Évaluation enregistrée dans la base de données.",
              es: "Evaluación guardada en la base de datos.",
            })
      );
      setActiveReportId(record.id);
    } else {
      setSaveFeedback(res.error || "Save failed");
    }
  };

  // Filtered history list
  const filteredHistory = useMemo(() => {
    return records.filter((r) => {
      if (historyFilterAthlete !== "all" && r.athleteId !== historyFilterAthlete) return false;
      if (historyFilterTest !== "all" && r.testId !== historyFilterTest) return false;
      return true;
    });
  }, [records, historyFilterAthlete, historyFilterTest]);

  const activeReportRecord = useMemo(
    () => records.find((r) => r.id === activeReportId) || null,
    [records, activeReportId]
  );

  const previousComparableRecord = useMemo(() => {
    if (!activeReportRecord) return null;
    return (
      records.find(
        (r) =>
          r.id !== activeReportRecord.id &&
          r.athleteId === activeReportRecord.athleteId &&
          r.testId === activeReportRecord.testId &&
          r.timestamp < activeReportRecord.timestamp
      ) || null
    );
  }, [records, activeReportRecord]);

  const recordedChartData = useMemo(() => {
    if (analyzedFrames.length < 2) return [];
    const stride = Math.max(1, Math.floor(analyzedFrames.length / 60));
    return analyzedFrames
      .filter((_, i) => i % stride === 0)
      .map((f) => ({
        t: Number((f.timestampMs / 1000).toFixed(2)),
        leftKnee: f.angles.leftKneeDeg,
        rightKnee: f.angles.rightKneeDeg,
        torso: f.angles.torsoInclinationDeg,
      }));
  }, [analyzedFrames]);

  const renderPhaseLabel = (phase: string) =>
    PHASE_LABELS[phase] ? L(PHASE_LABELS[phase]) : phase;

  const renderIndicatorGrid = (result: AggregatedMotionResult, mode: "live" | "recorded") => (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-black text-slate-900">
            {L({ en: "Analysis Summary", ar: "ملخص نتائج التحليل", fr: "Synthèse de l'analyse", es: "Resumen del análisis" })}
          </h3>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            {result.durationSec}s · {result.frameCount}{" "}
            {L({ en: "frames", ar: "إطار", fr: "images", es: "cuadros" })} ·{" "}
            {L({ en: "Confidence", ar: "الثقة", fr: "Confiance", es: "Confianza" })}{" "}
            {Math.round(result.landmarkConfidence.mean * 100)}% · {activeDelegate}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "recorded" && analyzedFrames.length > 0 && (
            <button
              type="button"
              onClick={() =>
                exportMotionFramesCsv(
                  analyzedFrames,
                  selectedTestId,
                  selectedAthlete?.fullName || "athlete"
                )
              }
              className="px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer min-h-[42px]"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{L({ en: "Export CSV", ar: "تصدير CSV", fr: "CSV", es: "CSV" })}</span>
            </button>
          )}
          {canManage && selectedAthlete && (
            <button
              type="button"
              disabled={isSavingRecord}
              onClick={() =>
                handleSaveAssessmentRecord(
                  mode === "live" ? "live_camera" : "recorded_video"
                )
              }
              className="px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[42px]"
            >
              {isSavingRecord ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>
                {L({
                  en: "Save to Database",
                  ar: "حفظ في قاعدة البيانات",
                  fr: "Enregistrer en base",
                  es: "Guardar en base de datos",
                })}
              </span>
            </button>
          )}
          {activeReportId && saveFeedback && (
            <button
              type="button"
              onClick={() => setViewMode("report")}
              className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer min-h-[42px]"
            >
              <FileText className="w-4 h-4" />
              <span>{L({ en: "Open Report", ar: "عرض التقرير", fr: "Ouvrir rapport", es: "Abrir informe" })}</span>
            </button>
          )}
        </div>
      </div>

      {saveFeedback && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{saveFeedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {result.calculatedIndicators.map((ind) => (
          <div
            key={ind.key}
            className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-600 font-semibold">{L(ind.label)}</span>
              <span
                className={`text-[11px] font-bold shrink-0 ${
                  ind.status === "optimal"
                    ? "text-emerald-700"
                    : ind.status === "moderate"
                    ? "text-amber-700"
                    : ind.status === "attention"
                    ? "text-rose-700"
                    : "text-slate-500"
                }`}
              >
                {ind.status === "optimal"
                  ? L({ en: "● Optimal", ar: "● مثالي", fr: "● Optimal", es: "● Óptimo" })
                  : ind.status === "moderate"
                  ? L({ en: "▲ Moderate", ar: "▲ متوسط", fr: "▲ Modéré", es: "▲ Moderado" })
                  : ind.status === "attention"
                  ? L({ en: "✖ Attention", ar: "✖ متابعة", fr: "✖ Attention", es: "✖ Atención" })
                  : ind.status === "uncalibrated"
                  ? L({ en: "○ Uncalibrated", ar: "○ غير معاير", fr: "○ Non calibré", es: "○ Sin calibrar" })
                  : "—"}
              </span>
            </div>
            <div className="text-2xl font-mono tabular-nums font-bold text-slate-900">
              {ind.value !== null && ind.value !== undefined && ind.value !== ""
                ? ind.value
                : "—"}
              {ind.value !== null && ind.value !== undefined && ind.unit && (
                <span className="text-xs font-mono text-slate-400 ms-1">{ind.unit}</span>
              )}
            </div>
            {ind.note && (
              <p className="text-[11px] text-slate-500 leading-snug">{L(ind.note)}</p>
            )}
          </div>
        ))}
      </div>

      {/* Repeated jump trials summary */}
      {result.rawMeasurements.jumpTrials && result.rawMeasurements.jumpTrials.length > 0 && (
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-xs text-start">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2 px-3 text-start font-bold">#</th>
                <th className="py-2 px-3 text-start font-bold">{L({ en: "Flight", ar: "الطيران", fr: "Vol", es: "Vuelo" })}</th>
                <th className="py-2 px-3 text-start font-bold">{L({ en: "Est. Height", ar: "الارتفاع", fr: "Hauteur", es: "Altura" })}</th>
                <th className="py-2 px-3 text-start font-bold">{L({ en: "Landing Sym", ar: "تماثل الهبوط", fr: "Symétrie", es: "Simetría" })}</th>
                <th className="py-2 px-3 text-start font-bold">{L({ en: "Stability", ar: "الثبات", fr: "Stabilité", es: "Estabilidad" })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {result.rawMeasurements.jumpTrials.map((tr) => (
                <tr key={tr.trialNumber}>
                  <td className="py-1.5 px-3 font-bold">{tr.trialNumber}</td>
                  <td className="py-1.5 px-3">{tr.flightTimeMs} ms</td>
                  <td className="py-1.5 px-3 font-bold text-emerald-700">{tr.estimatedHeightCm} cm</td>
                  <td className="py-1.5 px-3">{tr.landingSymmetryPct ?? "—"}%</td>
                  <td className="py-1.5 px-3">{tr.landingStabilityIndex ?? "—"}/100</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Evaluator Observations input */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-700 block">
          {L({ en: "Evaluator Observations", ar: "ملاحظات المقيّم", fr: "Observations de l'évaluateur", es: "Observaciones del evaluador" })}
        </label>
        <textarea
          rows={2}
          maxLength={4000}
          value={evaluatorNotes}
          onChange={(e) => setEvaluatorNotes(e.target.value)}
          placeholder={L({
            en: "Add visual cues, athlete comfort notes, or test conditions...",
            ar: "أضف ملاحظاتك الميدانية أو ظروف الاختبار أو جاهزية اللاعب...",
            fr: "Ajoutez vos observations terrain...",
            es: "Añade observaciones de campo...",
          })}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
        />
      </div>
    </div>
  );

  // If viewing full report
  if (viewMode === "report" && activeReportRecord) {
    return (
      <MotionReportView
        record={activeReportRecord}
        previousRecord={previousComparableRecord}
        canManage={canManage}
        onBack={() => setViewMode("history")}
        onUpdateRecord={async (id, status, obs) => {
          await updateMotionAssessmentStatus(id, status, obs);
          setRecords((prev) =>
            prev.map((r) =>
              r.id === id
                ? { ...r, approvalStatus: status, observations: obs, updatedAt: new Date().toISOString() }
                : r
            )
          );
        }}
      />
    );
  }

  return (
    <div className="space-y-5" id="playfit-motion-analysis-lab">
      {/* Top Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              {L({
                en: "AI Motion Analysis Lab",
                ar: "مختبر تحليل الحركة الذكي",
                fr: "Laboratoire d'analyse de mouvement IA",
                es: "Laboratorio de análisis de movimiento IA",
              })}
            </h2>
            <p className="text-xs text-slate-500">
              {L({
                en: "33-point MediaPipe Pose Landmarker",
                ar: "تتبع 33 نقطة مفصلية عبر MediaPipe",
                fr: "Détection 33 points MediaPipe",
                es: "Detección de 33 puntos MediaPipe",
              })}{" "}
              ·{" "}
              {engineStatus === "ready"
                ? `${activeDelegate} (${modelSource === "local" ? L({ en: "Local model", ar: "نموذج محلي", fr: "Modèle local", es: "Modelo local" }) : "Cloud fallback"})`
                : L({ en: "iPad Safari 720p Ready", ar: "جاهز لآيباد سفاري 720p", fr: "Prêt iPad Safari 720p", es: "Listo iPad Safari 720p" })}{" "}
              ·{" "}
              {dbSyncStatus === "saved"
                ? L({ en: "DB Synced", ar: "متزامن", fr: "Synchronisé", es: "Sincronizado" })
                : L({ en: "Local Mirror", ar: "نسخة محلية", fr: "Miroir local", es: "Copia local" })}
            </p>
          </div>

          {/* Segmented Mode Tabs */}
          <div className="grid grid-cols-3 sm:flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-full md:w-auto">
            {(
              [
                { id: "live" as const, icon: Camera, label: L({ en: "Live Camera", ar: "الكاميرا المباشرة", fr: "Caméra live", es: "Cámara en vivo" }) },
                { id: "recorded" as const, icon: Film, label: L({ en: "Recorded Video", ar: "فيديو مسجل", fr: "Vidéo enregistrée", es: "Video grabado" }) },
                { id: "history" as const, icon: History, label: `${L({ en: "History", ar: "السجل", fr: "Historique", es: "Historial" })} (${records.length})` },
              ]
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`px-2.5 sm:px-3.5 py-2.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[44px] ${
                    viewMode === tab.id
                      ? "bg-emerald-800 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Athlete + Test Protocol Selectors (visible in Live & Recorded modes) */}
        {(viewMode === "live" || viewMode === "recorded") && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-slate-100">
            <div className="md:col-span-4">
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                {L({ en: "Athlete", ar: "اللاعب", fr: "Athlète", es: "Atleta" })}
              </label>
              <select
                value={selectedAthleteId}
                onChange={(e) => setSelectedAthleteId(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs font-bold bg-white min-h-[42px]"
              >
                {athletes.length === 0 ? (
                  <option value="">{L({ en: "No athletes yet", ar: "لا يوجد لاعبون", fr: "Aucun athlète", es: "Sin atletas" })}</option>
                ) : (
                  athletes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.fullName} — {a.athleteCode} ({a.sport})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="md:col-span-5">
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                {L({ en: "Assessment Protocol", ar: "بروتوكول الاختبار", fr: "Protocole de test", es: "Protocolo de prueba" })}
              </label>
              <select
                value={selectedTestId}
                onChange={(e) => {
                  setSelectedTestId(e.target.value as MotionTestId);
                  setLiveResult(null);
                  setRecordedResult(null);
                  setSaveFeedback(null);
                }}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs font-bold bg-white min-h-[42px]"
              >
                {(["posture", "vertical_jump", "running", "functional_movement"] as MotionTestCategory[]).map(
                  (cat) => (
                    <optgroup key={cat} label={L(CATEGORY_LABELS[cat])}>
                      {MOTION_TEST_PROTOCOLS.filter((p) => p.category === cat).map((p) => (
                        <option key={p.id} value={p.id}>
                          {L(p.title)}
                        </option>
                      ))}
                    </optgroup>
                  )
                )}
              </select>
            </div>

            <div className="md:col-span-3 flex items-end gap-2">
              {protocol.supportsSideSelector ? (
                <div className="w-full">
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {L({ en: "Evaluated Side", ar: "الجانب المختبر", fr: "Côté évalué", es: "Lado evaluado" })}
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setSideEvaluated("left")}
                      className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                        sideEvaluated === "left" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600"
                      }`}
                    >
                      {L({ en: "Left", ar: "يسار", fr: "Gauche", es: "Izq." })}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSideEvaluated("right")}
                      className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                        sideEvaluated === "right" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600"
                      }`}
                    >
                      {L({ en: "Right", ar: "يمين", fr: "Droit", es: "Der." })}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="w-full text-xs text-slate-500 py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl min-h-[42px] flex items-center justify-between">
                  <span>{L({ en: "Camera View", ar: "زاوية التصوير", fr: "Angle", es: "Vista" })}</span>
                  <strong className="text-slate-900">
                    {protocol.recommendedView === "front"
                      ? L({ en: "Front", ar: "أمامي", fr: "Face", es: "Frontal" })
                      : L({ en: "Side (90°)", ar: "جانبي (90°)", fr: "Profil (90°)", es: "Lateral (90°)" })}
                  </strong>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Engine error alert if any */}
      {engineError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{engineError}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 1: LIVE CAMERA ANALYSIS (PHASES 1 & 2)                           */}
      {/* ===================================================================== */}
      {viewMode === "live" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Control & Protocol Column (below camera on mobile/tablet portrait) */}
          <div className="lg:col-span-4 order-2 lg:order-1 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
              <h3 className="text-xs font-black text-slate-900">
                {L({ en: "Test Instructions & Setup", ar: "تعليمات وإعداد الاختبار", fr: "Instructions et mise en place", es: "Instrucciones y configuración" })}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong className="text-slate-900">
                  {L({ en: "Camera:", ar: "الكاميرا:", fr: "Caméra :", es: "Cámara:" })}{" "}
                </strong>
                {L(protocol.cameraPosition)}
              </p>
              <ul className="space-y-1.5 text-xs text-slate-600 list-disc ps-4">
                {protocol.instructions.map((ins, i) => (
                  <li key={i}>{L(ins)}</li>
                ))}
              </ul>
              <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                {L(protocol.disclaimer)}
              </p>
            </div>

            {/* Calibration & Overlay Settings */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
              <h3 className="text-xs font-black text-slate-900">
                {L({ en: "Overlay & Confidence Settings", ar: "إعدادات العرض والثقة", fr: "Paramètres d'affichage", es: "Configuración de visualización" })}
              </h3>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">
                    {L({ en: "Min Landmark Confidence", ar: "الحد الأدنى لثقة النقاط", fr: "Confiance min.", es: "Confianza mín." })}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-slate-900">
                    {Math.round(minConfidence * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={0.85}
                  step={0.01}
                  value={minConfidence}
                  onChange={(e) => setMinConfidence(Number(e.target.value))}
                  className="w-full accent-emerald-700"
                />
              </div>

              <div className="flex flex-col gap-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showAnglesOverlay}
                    onChange={(e) => setShowAnglesOverlay(e.target.checked)}
                    className="rounded accent-emerald-700"
                  />
                  <span className="font-medium text-slate-700">
                    {L({ en: "Show joint angle labels", ar: "إظهار زوايا المفاصل", fr: "Afficher les angles", es: "Mostrar ángulos articulares" })}
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showGuidesOverlay}
                    onChange={(e) => setShowGuidesOverlay(e.target.checked)}
                    className="rounded accent-emerald-700"
                  />
                  <span className="font-medium text-slate-700">
                    {L({ en: "Show posture alignment guides", ar: "إظهار خطوط استقامة القوام", fr: "Afficher les guides d'alignement", es: "Mostrar guías de alineación" })}
                  </span>
                </label>
              </div>

              {protocol.supportsDistanceCalibration && (
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-900">
                    {L({ en: "Running Speed Calibration", ar: "معايرة سرعة الجري (إلزامي للسرعة)", fr: "Calibration de vitesse", es: "Calibración de velocidad" })}
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-slate-600 block mb-1">
                        {L({ en: "Distance (m)", ar: "المسافة (م)", fr: "Distance (m)", es: "Distancia (m)" })}
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="1"
                        max="400"
                        value={calibratedDistanceM}
                        onChange={(e) => setCalibratedDistanceM(e.target.value)}
                        placeholder="e.g. 20"
                        className="w-full px-2.5 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-600 block mb-1">
                        {L({ en: "External Time (s)", ar: "الزمن الخارجي (ث)", fr: "Chrono (s)", es: "Tiempo (s)" })}
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.2"
                        max="300"
                        value={externalTimingSec}
                        onChange={(e) => setExternalTimingSec(e.target.value)}
                        placeholder="e.g. 3.12"
                        className="w-full px-2.5 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                      />
                    </div>
                  </div>
                  {liveCapturedFrames.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleRecalculateWithCalibration("live")}
                      className="w-full py-2 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-bold cursor-pointer"
                    >
                      {L({ en: "Apply Calibration to Result", ar: "تطبيق المعايرة على النتيجة", fr: "Appliquer calibration", es: "Aplicar calibración" })}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Live Joint Telemetry Panel */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <h3 className="font-black text-slate-900">
                  {L({ en: "Live Joint Angles", ar: "زوايا المفاصل المباشرة", fr: "Angles en direct", es: "Ángulos en vivo" })}
                </h3>
                <span className="font-mono tabular-nums text-slate-500">
                  {renderPhaseLabel(liveHud.phase)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                {[
                  { k: L({ en: "L Knee", ar: "ركبة يسرى", fr: "Genou G", es: "Rodilla I" }), v: liveHud.angles?.leftKneeDeg },
                  { k: L({ en: "R Knee", ar: "ركبة يمنى", fr: "Genou D", es: "Rodilla D" }), v: liveHud.angles?.rightKneeDeg },
                  { k: L({ en: "L Hip", ar: "حوض أيسر", fr: "Hanche G", es: "Cadera I" }), v: liveHud.angles?.leftHipDeg },
                  { k: L({ en: "R Hip", ar: "حوض أيمن", fr: "Hanche D", es: "Cadera D" }), v: liveHud.angles?.rightHipDeg },
                  { k: L({ en: "Torso Lean", ar: "ميل الجذع", fr: "Tronc", es: "Torso" }), v: liveHud.angles?.torsoInclinationDeg },
                  { k: L({ en: "Shoulder Tilt", ar: "ميل الكتفين", fr: "Épaules", es: "Hombros" }), v: liveHud.angles?.shoulderTiltDeg },
                  { k: L({ en: "Hip Tilt", ar: "ميل الحوض", fr: "Bassin", es: "Cadera" }), v: liveHud.angles?.hipTiltDeg },
                  { k: L({ en: "L/R Elbow", ar: "المرفق", fr: "Coude", es: "Codo" }), v: liveHud.angles?.leftElbowDeg ?? liveHud.angles?.rightElbowDeg },
                ].map((m) => (
                  <div key={m.k} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="font-sans text-[11px] text-slate-500">{m.k}</span>
                    <strong className="text-slate-900">{m.v != null ? `${m.v}°` : "—"}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Video Viewport Column (appears first on mobile & iPad portrait) */}
          <div className="lg:col-span-8 order-1 lg:order-2 space-y-4">
            <div className="bg-[#071410] border border-slate-800 rounded-2xl overflow-hidden">
              {/* Viewport top telemetry strip */}
              <div className="px-4 py-2.5 border-b border-emerald-950/90 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200 font-mono tabular-nums">
                <div className="flex items-center gap-3">
                  <span className={isCameraActive ? "text-emerald-400 font-bold" : "text-slate-400"}>
                    {isCameraActive
                      ? isLiveRecording
                        ? `● REC ${formatDurationClock(liveHud.recordedSec)}`
                        : isLivePaused
                        ? L({ en: "❚❚ Paused", ar: "❚❚ متوقف مؤقتاً", fr: "❚❚ Pause", es: "❚❚ Pausa" })
                        : L({ en: "● Live", ar: "● بث مباشر", fr: "● Direct", es: "● En vivo" })
                      : L({ en: "○ Camera Off", ar: "○ الكاميرا مغلقة", fr: "○ Caméra arrêtée", es: "○ Cámara apagada" })}
                  </span>
                  <span>
                    {cameraResolution.width}×{cameraResolution.height}
                  </span>
                  {isCameraActive && (
                    <>
                      <span>{liveHud.fps} fps</span>
                      <span>{liveHud.inferMs} ms</span>
                      <span>{activeDelegate}</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span>
                    {L({ en: "Conf:", ar: "الثقة:", fr: "Conf :", es: "Conf:" })}{" "}
                    <strong className={liveHud.confidence >= 0.65 ? "text-emerald-400" : "text-amber-300"}>
                      {Math.round(liveHud.confidence * 100)}%
                    </strong>
                  </span>
                  <span className={liveHud.fullBodyVisible ? "text-emerald-400" : "text-amber-300"}>
                    {liveHud.fullBodyVisible
                      ? L({ en: "Full Body OK", ar: "الجسم كامل ظاهر", fr: "Corps entier OK", es: "Cuerpo completo OK" })
                      : isCameraActive && liveHud.missingRegions.length > 0
                      ? `${L({ en: "Missing:", ar: "غير ظاهر:", fr: "Manquant :", es: "Falta:" })} ${liveHud.missingRegions
                          .map((r) => (REGION_LABELS[r] ? L(REGION_LABELS[r]) : r))
                          .join(", ")}`
                      : L({ en: "Step back", ar: "تراجع قليلاً", fr: "Reculez", es: "Aléjate" })}
                  </span>
                </div>
              </div>

              {/* Video + Canvas Stage */}
              <div className="relative w-full aspect-[4/3] sm:aspect-video max-h-[62dvh] bg-[#071410] flex items-center justify-center overflow-hidden">
                <video
                  ref={liveVideoRef}
                  playsInline
                  muted
                  autoPlay
                  className={`w-full h-full object-contain ${
                    facingMode === "user" ? "-scale-x-100" : ""
                  } ${isCameraActive ? "block" : "hidden"}`}
                />
                <canvas
                  ref={liveCanvasRef}
                  className={`absolute inset-0 w-full h-full object-contain pointer-events-none ${
                    isCameraActive ? "block" : "hidden"
                  }`}
                />

                {!isCameraActive && (
                  <div className="text-center p-8 space-y-4 max-w-md">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-950 border border-emerald-800 text-amber-300 flex items-center justify-center">
                      <Camera className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-white">
                        {L({
                          en: "Start Live 720p Pose Camera",
                          ar: "تشغيل الكاميرا المباشرة بدقة 720p",
                          fr: "Démarrer la caméra 720p",
                          es: "Iniciar cámara en vivo 720p",
                        })}
                      </p>
                      <p className="text-xs text-slate-400">
                        {L({
                          en: "Optimized for iPad Safari with rear/front switching, GPU acceleration, and automatic CPU fallback.",
                          ar: "مخصص للآيباد سفاري مع التبديل بين الكاميرا الأمامية والخلفية وتسريع GPU والبديل التلقائي CPU.",
                          fr: "Optimisé pour iPad Safari avec bascule avant/arrière et repli CPU automatique.",
                          es: "Optimizado para iPad Safari con cambio de cámara y respaldo automático CPU.",
                        })}
                      </p>
                      {cameraPermission === "denied" && (
                        <p className="text-xs text-rose-400 font-semibold pt-1">
                          {L({
                            en: "Permission currently denied in browser settings.",
                            ar: "صلاحية الكاميرا مرفوضة حالياً في إعدادات المتصفح.",
                            fr: "Autorisation caméra actuellement refusée.",
                            es: "Permiso de cámara actualmente denegado.",
                          })}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={isCameraStarting}
                      onClick={() => handleStartCamera()}
                      className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black inline-flex items-center gap-2 cursor-pointer min-h-[46px]"
                    >
                      {isCameraStarting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Camera className="w-4 h-4" />
                      )}
                      <span>
                        {isCameraStarting
                          ? L({ en: "Initializing camera & model...", ar: "جاري تشغيل الكاميرا والنموذج...", fr: "Initialisation...", es: "Inicializando..." })
                          : L({ en: "Enable Camera", ar: "تشغيل الكاميرا", fr: "Activer la caméra", es: "Activar cámara" })}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* Camera Error Strip */}
              {cameraError && (
                <div className="px-4 py-3 bg-rose-950/90 border-t border-rose-800 text-rose-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{cameraError}</span>
                </div>
              )}

              {/* Bottom Touch-Friendly Control Bar */}
              <div className="px-4 py-3 border-t border-emerald-950 flex flex-wrap items-center justify-between gap-2 bg-[#091a15]">
                <div className="flex flex-wrap items-center gap-2">
                  {!isCameraActive ? (
                    <button
                      type="button"
                      disabled={isCameraStarting}
                      onClick={() => handleStartCamera()}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                    >
                      <Camera className="w-4 h-4" />
                      <span>{L({ en: "Start Camera", ar: "تشغيل الكاميرا", fr: "Démarrer", es: "Iniciar" })}</span>
                    </button>
                  ) : (
                    <>
                      {!isLiveRecording ? (
                        <button
                          type="button"
                          onClick={handleStartLiveRecording}
                          className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                        >
                          <Play className="w-4 h-4 fill-slate-950" />
                          <span>{L({ en: "Start Capture", ar: "بدء تسجيل التحليل", fr: "Capturer", es: "Iniciar captura" })}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStopLiveRecording}
                          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                        >
                          <Square className="w-4 h-4 fill-white" />
                          <span>
                            {L({ en: "Finish & Analyze", ar: "إنهاء وتحليل", fr: "Terminer", es: "Finalizar" })} ({liveHud.recordedCount})
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleToggleLivePause}
                        className="px-3.5 py-2.5 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-slate-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                      >
                        {isLivePaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                        <span>
                          {isLivePaused
                            ? L({ en: "Resume", ar: "استئناف", fr: "Reprendre", es: "Reanudar" })
                            : L({ en: "Pause", ar: "إيقاف مؤقت", fr: "Pause", es: "Pausar" })}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleFlipCamera}
                        className="px-3.5 py-2.5 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-slate-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span>
                          {facingMode === "environment"
                            ? L({ en: "Rear Cam", ar: "كاميرا خلفية", fr: "Cam. arrière", es: "Cám. trasera" })
                            : L({ en: "Front Cam", ar: "كاميرا أمامية", fr: "Cam. avant", es: "Cám. frontal" })}
                        </span>
                      </button>
                    </>
                  )}
                </div>

                {isCameraActive && (
                  <button
                    type="button"
                    onClick={stopLiveCamera}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer min-h-[44px]"
                  >
                    {L({ en: "Stop Camera", ar: "إغلاق الكاميرا", fr: "Arrêter", es: "Detener" })}
                  </button>
                )}
              </div>
            </div>

            {liveResult && renderIndicatorGrid(liveResult, "live")}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 2: RECORDED VIDEO ANALYSIS (PHASE 3)                             */}
      {/* ===================================================================== */}
      {viewMode === "recorded" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Settings Column (below video stage on mobile/tablet portrait) */}
          <div className="lg:col-span-4 order-2 lg:order-1 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
              <h3 className="text-xs font-black text-slate-900">
                {L({ en: "1. Select Video (Local Only)", ar: "1. اختر فيديو من الجهاز / الصور", fr: "1. Choisir une vidéo locale", es: "1. Seleccionar video local" })}
              </h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {L({
                  en: "Videos are analyzed strictly on-device inside your browser and are NEVER automatically uploaded.",
                  ar: "يتم تحليل الفيديو محلياً على جهازك فقط ولا يتم رفعه تلقائياً أبداً.",
                  fr: "Analysée localement sur l'appareil — jamais téléversée automatiquement.",
                  es: "Se analiza localmente en el dispositivo — nunca se sube automáticamente.",
                })}
              </p>
              <label className="w-full py-3 px-4 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-900 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer min-h-[48px]">
                <Film className="w-4 h-4 text-emerald-700" />
                <span className="truncate">
                  {videoFile
                    ? videoFile.name
                    : L({
                        en: "Choose from iPad Photo Library / Files",
                        ar: "اختر من مكتبة صور الآيباد أو الملفات",
                        fr: "Photothèque iPad / Fichiers",
                        es: "Galería iPad / Archivos",
                      })}
                </span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleSelectVideoFile}
                  className="hidden"
                />
              </label>

              {videoFile && (
                <div className="text-[11px] text-slate-500 font-mono tabular-nums flex items-center justify-between">
                  <span>{(videoFile.size / (1024 * 1024)).toFixed(1)} MB</span>
                  <span>
                    {videoMeta.width}×{videoMeta.height} · {videoMeta.duration.toFixed(1)}s
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <label className="text-[11px] font-bold text-slate-700 block">
                  {L({ en: "Sampling Rate (Adaptive Cap)", ar: "معدل فحص الإطارات", fr: "Fréquence d'échantillonnage", es: "Tasa de muestreo" })}
                </label>
                <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                  {[6, 10, 15, 20].map((fps) => (
                    <button
                      key={fps}
                      type="button"
                      disabled={isAnalyzingVideo}
                      onClick={() => setSampleFps(fps)}
                      className={`py-1.5 rounded-md text-xs font-mono font-bold cursor-pointer ${
                        sampleFps === fps ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600"
                      }`}
                    >
                      {fps}fps
                    </button>
                  ))}
                </div>
              </div>

              {protocol.supportsDistanceCalibration && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <h4 className="text-xs font-bold text-slate-900">
                    {L({ en: "Running Speed Calibration", ar: "معايرة سرعة الجري", fr: "Calibration vitesse", es: "Calibración velocidad" })}
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      value={calibratedDistanceM}
                      onChange={(e) => setCalibratedDistanceM(e.target.value)}
                      placeholder={L({ en: "Dist (m)", ar: "المسافة (م)", fr: "Dist (m)", es: "Dist (m)" })}
                      className="px-2.5 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                    />
                    <input
                      type="number"
                      step="0.01"
                      min="0.2"
                      value={externalTimingSec}
                      onChange={(e) => setExternalTimingSec(e.target.value)}
                      placeholder={L({ en: "Time (s)", ar: "الزمن (ث)", fr: "Temps (s)", es: "Tiempo (s)" })}
                      className="px-2.5 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                  {analyzedFrames.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleRecalculateWithCalibration("recorded")}
                      className="w-full py-2 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-bold cursor-pointer"
                    >
                      {L({ en: "Recalculate with Calibration", ar: "إعادة الحساب بالمعايرة", fr: "Recalculer", es: "Recalcular" })}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Frame-by-frame measurements inspector */}
            {activeScrubFrame && (
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <h3 className="font-black text-slate-900">
                    {L({ en: "Frame Measurements", ar: "قياسات الإطار المحدد", fr: "Mesures de l'image", es: "Medidas del cuadro" })}
                  </h3>
                  <span className="font-mono tabular-nums text-emerald-700 font-bold">
                    {(activeScrubFrame.timestampMs / 1000).toFixed(2)}s
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {renderPhaseLabel(activeScrubFrame.phase)} ·{" "}
                  {L({ en: "Conf", ar: "الثقة", fr: "Conf", es: "Conf" })}{" "}
                  <span className="font-mono">{Math.round(activeScrubFrame.confidence * 100)}%</span>
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-xs font-mono tabular-nums">
                  {[
                    { k: L({ en: "L Knee", ar: "ركبة يسرى", fr: "Genou G", es: "Rodilla I" }), v: activeScrubFrame.angles.leftKneeDeg },
                    { k: L({ en: "R Knee", ar: "ركبة يمنى", fr: "Genou D", es: "Rodilla D" }), v: activeScrubFrame.angles.rightKneeDeg },
                    { k: L({ en: "L Hip", ar: "حوض أيسر", fr: "Hanche G", es: "Cadera I" }), v: activeScrubFrame.angles.leftHipDeg },
                    { k: L({ en: "R Hip", ar: "حوض أيمن", fr: "Hanche D", es: "Cadera D" }), v: activeScrubFrame.angles.rightHipDeg },
                    { k: L({ en: "L Shoulder", ar: "كتف أيسر", fr: "Épaule G", es: "Hombro I" }), v: activeScrubFrame.angles.leftShoulderDeg },
                    { k: L({ en: "R Shoulder", ar: "كتف أيمن", fr: "Épaule D", es: "Hombro D" }), v: activeScrubFrame.angles.rightShoulderDeg },
                    { k: L({ en: "L Ankle", ar: "كاحل أيسر", fr: "Cheville G", es: "Tobillo I" }), v: activeScrubFrame.angles.leftAnkleDeg },
                    { k: L({ en: "R Ankle", ar: "كاحل أيمن", fr: "Cheville D", es: "Tobillo D" }), v: activeScrubFrame.angles.rightAnkleDeg },
                    { k: L({ en: "Torso", ar: "ميل الجذع", fr: "Tronc", es: "Torso" }), v: activeScrubFrame.angles.torsoInclinationDeg },
                    { k: L({ en: "Hip Tilt", ar: "ميل الحوض", fr: "Bassin", es: "Cadera" }), v: activeScrubFrame.angles.hipTiltDeg },
                  ].map((item) => (
                    <div key={item.k} className="flex items-center justify-between px-2 py-1 rounded-md bg-slate-50 border border-slate-100">
                      <span className="font-sans text-[11px] text-slate-500">{item.k}</span>
                      <strong className="text-slate-900">{item.v != null ? `${item.v}°` : "—"}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Optional Explicit-Consent Firebase Storage Upload (Phase 8) */}
            {videoFile && recordedResult && canManage && (
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
                <h3 className="text-xs font-black text-slate-900">
                  {L({ en: "Optional Video Archive (Consent Required)", ar: "أرشفة الفيديو سحابياً (اختياري بموافقة)", fr: "Archivage vidéo optionnel", es: "Archivo de video opcional" })}
                </h3>
                <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={videoUploadConsent}
                    onChange={(e) => setVideoUploadConsent(e.target.checked)}
                    className="mt-0.5 rounded accent-emerald-700"
                  />
                  <span>
                    {L({
                      en: "I confirm athlete/guardian consent to store this video file in Firebase Storage.",
                      ar: "أؤكد الحصول على موافقة اللاعب / ولي الأمر لحفظ هذا الفيديو في التخزين السحابي.",
                      fr: "Je confirme le consentement pour stocker cette vidéo dans Firebase Storage.",
                      es: "Confirmo el consentimiento del atleta para guardar este video en Firebase Storage.",
                    })}
                  </span>
                </label>

                {uploadedVideoMeta ? (
                  <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    {L({ en: "Video archived and attached to save.", ar: "تم رفع الفيديو وإرفاقه بالتقييم.", fr: "Vidéo archivée.", es: "Video archivado." })}
                  </p>
                ) : (
                  <button
                    type="button"
                    disabled={!videoUploadConsent || isUploadingVideo}
                    onClick={handleUploadConsentedVideo}
                    className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 min-h-[42px] ${
                      videoUploadConsent && !isUploadingVideo
                        ? "bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                        : "bg-slate-200 text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    {isUploadingVideo ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{uploadProgressPct}%</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>{L({ en: "Upload Original Video", ar: "رفع الفيديو الأصلي", fr: "Téléverser la vidéo", es: "Subir video original" })}</span>
                      </>
                    )}
                  </button>
                )}
                {uploadError && (
                  <p className="text-[11px] text-rose-700">{uploadError}</p>
                )}
              </div>
            )}
          </div>

          {/* Right Video Stage & Results Column (appears first on mobile & iPad portrait) */}
          <div className="lg:col-span-8 order-1 lg:order-2 space-y-4">
            <div className="bg-[#071410] border border-slate-800 rounded-2xl overflow-hidden">
              <div className="relative w-full aspect-[4/3] sm:aspect-video max-h-[62dvh] bg-[#071410] flex items-center justify-center overflow-hidden">
                {videoObjectUrl ? (
                  <>
                    <video
                      ref={recVideoRef}
                      src={videoObjectUrl}
                      playsInline
                      controls={!isAnalyzingVideo}
                      onTimeUpdate={handleRecordedTimeUpdate}
                      onLoadedMetadata={(e) => {
                        const v = e.currentTarget;
                        setVideoMeta({
                          duration: v.duration || 0,
                          width: v.videoWidth || 1280,
                          height: v.videoHeight || 720,
                        });
                        if (recCanvasRef.current) {
                          recCanvasRef.current.width = v.videoWidth || 1280;
                          recCanvasRef.current.height = v.videoHeight || 720;
                        }
                      }}
                      className="w-full h-full object-contain"
                    />
                    <canvas
                      ref={recCanvasRef}
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                    />
                  </>
                ) : (
                  <div className="text-center p-8 space-y-2 text-slate-400">
                    <Film className="w-10 h-10 mx-auto text-emerald-700" />
                    <p className="text-xs font-semibold text-slate-300">
                      {L({
                        en: "Select a recorded video to preview and run full-body skeletal tracking.",
                        ar: "اختر فيديو مسجلاً لمعاينته وتشغيل التحليل الكامل للهيكل العظمي.",
                        fr: "Sélectionnez une vidéo pour lancer le suivi squelettique.",
                        es: "Selecciona un video grabado para iniciar el análisis esquelético.",
                      })}
                    </p>
                  </div>
                )}
              </div>

              {/* Analysis Progress Bar */}
              {isAnalyzingVideo && (
                <div className="px-4 py-3 bg-emerald-950/60 border-t border-emerald-900 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-200 font-mono tabular-nums">
                    <span>
                      {isVideoAnalysisPaused
                        ? L({ en: "Analysis Paused", ar: "التحليل متوقف مؤقتاً", fr: "Analyse en pause", es: "Análisis en pausa" })
                        : L({ en: "Analyzing video...", ar: "جاري تحليل الفيديو...", fr: "Analyse en cours...", es: "Analizando video..." })}
                    </span>
                    <span>
                      {videoProgressPct}% · {videoProgressLabel}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all duration-150"
                      style={{ width: `${videoProgressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Video Error */}
              {videoError && (
                <div className="px-4 py-2.5 bg-rose-950/90 border-t border-rose-800 text-rose-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{videoError}</span>
                </div>
              )}

              {/* Action Controls */}
              <div className="px-4 py-3 border-t border-emerald-950 flex flex-wrap items-center justify-between gap-2 bg-[#091a15]">
                <div className="flex flex-wrap items-center gap-2">
                  {!isAnalyzingVideo ? (
                    <button
                      type="button"
                      disabled={!videoObjectUrl}
                      onClick={handleAnalyzeRecordedVideo}
                      className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 min-h-[44px] ${
                        videoObjectUrl
                          ? "bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                          : "bg-slate-800 text-slate-500 cursor-not-allowed"
                      }`}
                    >
                      <Play className="w-4 h-4" />
                      <span>{L({ en: "Analyze Full Video", ar: "تحليل الفيديو بالكامل", fr: "Analyser toute la vidéo", es: "Analizar video completo" })}</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !isVideoAnalysisPaused;
                          recPauseRef.current = next;
                          setIsVideoAnalysisPaused(next);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                      >
                        {isVideoAnalysisPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                        <span>
                          {isVideoAnalysisPaused
                            ? L({ en: "Resume", ar: "استئناف", fr: "Reprendre", es: "Reanudar" })
                            : L({ en: "Pause", ar: "إيقاف مؤقت", fr: "Pause", es: "Pausar" })}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          recCancelRef.current = true;
                          recPauseRef.current = false;
                        }}
                        className="px-3.5 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer min-h-[44px]"
                      >
                        {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                      </button>
                    </>
                  )}
                </div>

                {/* Frame-by-frame scrubber when analyzed */}
                {analyzedFrames.length > 0 && !isAnalyzingVideo && (
                  <div className="flex items-center gap-2 flex-1 min-w-[220px] max-w-md">
                    <button
                      type="button"
                      onClick={() => handleScrubToFrame(selectedFrameIdx - 1)}
                      className="p-2 rounded-lg bg-emerald-950 text-slate-200 hover:bg-emerald-900 cursor-pointer"
                      aria-label="Previous frame"
                    >
                      <ChevronLeft className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={analyzedFrames.length - 1}
                      value={selectedFrameIdx}
                      onChange={(e) => handleScrubToFrame(Number(e.target.value))}
                      className="flex-1 accent-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() => handleScrubToFrame(selectedFrameIdx + 1)}
                      className="p-2 rounded-lg bg-emerald-950 text-slate-200 hover:bg-emerald-900 cursor-pointer"
                      aria-label="Next frame"
                    >
                      <ChevronRight className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
                    </button>
                    <span className="text-[11px] font-mono tabular-nums text-slate-300 w-16 text-end">
                      {selectedFrameIdx + 1}/{analyzedFrames.length}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Angle Progression Chart */}
            {recordedChartData.length >= 2 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
                <h3 className="text-xs font-black text-slate-900">
                  {L({ en: "Frame-by-Frame Angle Curve", ar: "منحنى الزوايا إطاراً بإطار", fr: "Courbe d'angles par image", es: "Curva de ángulos cuadro a cuadro" })}
                </h3>
                <div className="w-full h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={recordedChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="t" unit="s" tick={{ fontSize: 11 }} />
                      <YAxis unit="°" domain={[0, 185]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Line type="monotone" dataKey="leftKnee" name={L({ en: "L Knee", ar: "ركبة يسرى", fr: "Genou G", es: "Rodilla I" })} stroke="#059669" strokeWidth={2} dot={false} connectNulls />
                      <Line type="monotone" dataKey="rightKnee" name={L({ en: "R Knee", ar: "ركبة يمنى", fr: "Genou D", es: "Rodilla D" })} stroke="#eab308" strokeWidth={2} dot={false} connectNulls />
                      <Line type="monotone" dataKey="torso" name={L({ en: "Torso Lean", ar: "ميل الجذع", fr: "Tronc", es: "Torso" })} stroke="#475569" strokeWidth={1.5} dot={false} connectNulls />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {recordedResult && renderIndicatorGrid(recordedResult, "recorded")}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 3: ASSESSMENT DATABASE & HISTORY (PHASE 8)                       */}
      {/* ===================================================================== */}
      {viewMode === "history" && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900">
                {L({ en: "Saved Motion Assessments", ar: "سجل تقييمات الحركة المحفوظة", fr: "Évaluations enregistrées", es: "Evaluaciones guardadas" })}
              </h3>
              <p className="text-xs text-slate-500">
                {L({ en: "Stored in isolated Firestore collection with offline mirror", ar: "محفوظة في قاعدة البيانات مع نسخة احتياطية محلية", fr: "Collection Firestore isolée avec miroir local", es: "Colección Firestore aislada con copia local" })}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={historyFilterAthlete}
                onChange={(e) => setHistoryFilterAthlete(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold bg-white min-h-[40px]"
              >
                <option value="all">{L({ en: "All Athletes", ar: "جميع اللاعبين", fr: "Tous les athlètes", es: "Todos los atletas" })}</option>
                {athletes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.fullName}
                  </option>
                ))}
              </select>
              <select
                value={historyFilterTest}
                onChange={(e) => setHistoryFilterTest(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold bg-white min-h-[40px]"
              >
                <option value="all">{L({ en: "All Tests", ar: "جميع الاختبارات", fr: "Tous les tests", es: "Todas las pruebas" })}</option>
                {MOTION_TEST_PROTOCOLS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {L(p.shortTitle)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="py-12 text-center space-y-2 border border-dashed border-slate-200 rounded-xl">
              <p className="text-sm font-bold text-slate-700">
                {L({ en: "No motion assessments recorded yet.", ar: "لا توجد تقييمات حركة مسجلة بعد.", fr: "Aucune évaluation enregistrée.", es: "Aún no hay evaluaciones registradas." })}
              </p>
              <p className="text-xs text-slate-500">
                {L({ en: "Capture a live camera test or analyze a recorded video to create the first record.", ar: "ابدأ باختبار كاميرا مباشر أو تحليل فيديو مسجل لحفظ أول تقييم.", fr: "Lancez une capture live ou analysez une vidéo enregistrée.", es: "Inicia una captura en vivo o analiza un video grabado." })}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs text-start">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Athlete", ar: "اللاعب", fr: "Athlète", es: "Atleta" })}</th>
                    <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Test", ar: "الاختبار", fr: "Test", es: "Prueba" })}</th>
                    <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Date", ar: "التاريخ", fr: "Date", es: "Fecha" })}</th>
                    <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Source", ar: "المصدر", fr: "Source", es: "Origen" })}</th>
                    <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Confidence", ar: "الثقة", fr: "Confiance", es: "Confianza" })}</th>
                    <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Status", ar: "الحالة", fr: "Statut", es: "Estado" })}</th>
                    <th className="py-2.5 px-3 text-end font-bold">{L({ en: "Actions", ar: "إجراءات", fr: "Actions", es: "Acciones" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHistory.map((rec) => {
                    const proto = getMotionProtocol(rec.testId);
                    return (
                      <tr key={rec.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-bold text-slate-900">{rec.athleteName}</td>
                        <td className="py-2.5 px-3 text-slate-700">{L(proto.shortTitle)}</td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500">
                          {new Date(rec.timestamp).toLocaleDateString(isRTL ? "ar-EG" : "en-GB")}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">
                          {rec.sourceMode === "live_camera"
                            ? L({ en: "Live", ar: "مباشر", fr: "Live", es: "Vivo" })
                            : L({ en: "Video", ar: "فيديو", fr: "Vidéo", es: "Video" })}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums font-semibold">
                          {Math.round((rec.landmarkConfidence?.mean || 0) * 100)}%
                        </td>
                        <td className="py-2.5 px-3 font-bold">
                          <span
                            className={
                              rec.approvalStatus === "approved"
                                ? "text-emerald-700"
                                : rec.approvalStatus === "flagged"
                                ? "text-rose-700"
                                : "text-amber-700"
                            }
                          >
                            {rec.approvalStatus === "approved"
                              ? L({ en: "● Approved", ar: "● معتمد", fr: "● Approuvé", es: "● Aprobado" })
                              : rec.approvalStatus === "flagged"
                              ? L({ en: "✖ Flagged", ar: "✖ إعادة", fr: "✖ À refaire", es: "✖ Revisar" })
                              : rec.approvalStatus === "pending_review"
                              ? L({ en: "▲ Pending", ar: "▲ مراجعة", fr: "▲ En révision", es: "▲ Pendiente" })
                              : L({ en: "○ Draft", ar: "○ مسودة", fr: "○ Brouillon", es: "○ Borrador" })}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveReportId(rec.id);
                                setViewMode("report");
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{L({ en: "Report", ar: "تقرير", fr: "Rapport", es: "Informe" })}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => exportMotionAssessmentJson(rec)}
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                              title="Export JSON"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            {canManage && (
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(rec.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                                title={L({ en: "Delete", ar: "حذف", fr: "Supprimer", es: "Eliminar" })}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Non-diagnostic global notice */}
      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-[11px] text-slate-600">
        <Info className="w-4 h-4 text-slate-400 shrink-0" />
        <span>
          {L({
            en: "All pose angles, jump heights, and symmetry ratios are camera-based sports-science estimates and do not constitute medical diagnoses.",
            ar: "جميع زوايا المفاصل وارتفاعات الوثب ونسب التماثل هي تقديرات بصرية لعلوم الرياضة ولا تُعد تشخيصاً طبياً.",
            fr: "Toutes les mesures sont des estimations visuelles sportives et ne constituent pas un diagnostic médical.",
            es: "Todas las métricas son estimaciones visuales deportivas y no constituyen un diagnóstico médico.",
          })}
        </span>
      </div>

      {/* Inline Delete Confirmation Modal */}
      {pendingDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-900">
                {L({ en: "Delete Motion Assessment?", ar: "حذف تقييم الحركة؟", fr: "Supprimer l'évaluation ?", es: "¿Eliminar evaluación?" })}
              </h4>
              <button
                type="button"
                onClick={() => setPendingDeleteId(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              {L({
                en: "This will permanently remove the selected motion assessment record. Athlete profiles and other assessments are unaffected.",
                ar: "سيتم حذف هذا التقييم الحركي نهائياً دون التأثير على ملف اللاعب أو باقي التقييمات.",
                fr: "Cette action supprime définitivement cette évaluation uniquement.",
                es: "Esta acción eliminará permanentemente solo esta evaluación de movimiento.",
              })}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDeleteId(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = pendingDeleteId;
                  setPendingDeleteId(null);
                  await deleteMotionAssessment(id);
                  setRecords((prev) => prev.filter((r) => r.id !== id));
                  if (activeReportId === id) setActiveReportId(null);
                }}
                className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                {L({ en: "Delete", ar: "حذف", fr: "Supprimer", es: "Eliminar" })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
