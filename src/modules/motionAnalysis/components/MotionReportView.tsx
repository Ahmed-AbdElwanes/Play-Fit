import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Flag,
  Info,
  Printer,
  Save,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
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
import {
  getMotionProtocol,
  type JointAnglesSnapshot,
  type MotionApprovalStatus,
  type MotionAssessmentRecord,
} from "../../../types/motionAnalysis";
import {
  expandCompactLandmarks,
  renderSkeletonOverlay,
} from "../utils/skeletonRenderer";
import { exportMotionAssessmentJson } from "../services/motionAssessmentStore";

interface Props {
  record: MotionAssessmentRecord;
  previousRecord?: MotionAssessmentRecord | null;
  canManage: boolean;
  onBack: () => void;
  onUpdateRecord: (
    id: string,
    status: MotionApprovalStatus,
    observations: string
  ) => Promise<void>;
}

const ANGLE_TABLE_ROWS: Array<{
  key: keyof JointAnglesSnapshot;
  label: { en: string; ar: string; fr: string; es: string };
  unit: string;
}> = [
  { key: "leftKneeDeg", label: { en: "Left Knee", ar: "الركبة اليسرى", fr: "Genou gauche", es: "Rodilla izquierda" }, unit: "°" },
  { key: "rightKneeDeg", label: { en: "Right Knee", ar: "الركبة اليمنى", fr: "Genou droit", es: "Rodilla derecha" }, unit: "°" },
  { key: "leftHipDeg", label: { en: "Left Hip", ar: "الحوض الأيسر", fr: "Hanche gauche", es: "Cadera izquierda" }, unit: "°" },
  { key: "rightHipDeg", label: { en: "Right Hip", ar: "الحوض الأيمن", fr: "Hanche droite", es: "Cadera derecha" }, unit: "°" },
  { key: "leftShoulderDeg", label: { en: "Left Shoulder", ar: "الكتف الأيسر", fr: "Épaule gauche", es: "Hombro izquierdo" }, unit: "°" },
  { key: "rightShoulderDeg", label: { en: "Right Shoulder", ar: "الكتف الأيمن", fr: "Épaule droite", es: "Hombro derecho" }, unit: "°" },
  { key: "leftElbowDeg", label: { en: "Left Elbow", ar: "المرفق الأيسر", fr: "Coude gauche", es: "Codo izquierdo" }, unit: "°" },
  { key: "rightElbowDeg", label: { en: "Right Elbow", ar: "المرفق الأيمن", fr: "Coude droit", es: "Codo derecho" }, unit: "°" },
  { key: "leftAnkleDeg", label: { en: "Left Ankle", ar: "الكاحل الأيسر", fr: "Cheville gauche", es: "Tobillo izquierdo" }, unit: "°" },
  { key: "rightAnkleDeg", label: { en: "Right Ankle", ar: "الكاحل الأيمن", fr: "Cheville droite", es: "Tobillo derecho" }, unit: "°" },
  { key: "torsoInclinationDeg", label: { en: "Torso Inclination", ar: "ميل الجذع", fr: "Inclinaison tronc", es: "Inclinación torso" }, unit: "°" },
  { key: "shoulderTiltDeg", label: { en: "Shoulder Tilt", ar: "ميل الكتفين", fr: "Bascule épaules", es: "Inclinación hombros" }, unit: "°" },
  { key: "hipTiltDeg", label: { en: "Hip / Pelvic Tilt", ar: "ميل الحوض", fr: "Bascule bassin", es: "Inclinación cadera" }, unit: "°" },
];

export default function MotionReportView({
  record,
  previousRecord,
  canManage,
  onBack,
  onUpdateRecord,
}: Props) {
  const { L, isRTL } = useLanguage();
  const protocol = getMotionProtocol(record.testId);

  const [approvalStatus, setApprovalStatus] = useState<MotionApprovalStatus>(
    record.approvalStatus
  );
  const [observations, setObservations] = useState(record.observations || "");
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [keyframeIdx, setKeyframeIdx] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setApprovalStatus(record.approvalStatus);
    setObservations(record.observations || "");
    setKeyframeIdx(0);
  }, [record.id, record.approvalStatus, record.observations]);

  const keyframes = record.keyframeSamples || [];
  const activeKeyframe = keyframes[keyframeIdx] || keyframes[0] || null;

  // Render saved 33-point skeleton snapshot on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#071410";
    ctx.fillRect(0, 0, w, h);

    // Subtle scientific coordinate grid
    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
    ctx.lineWidth = 1;
    for (let gx = 40; gx < w; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 40; gy < h; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }
    ctx.restore();

    if (activeKeyframe?.landmarks && activeKeyframe.landmarks.length === 33) {
      renderSkeletonOverlay(
        ctx,
        w,
        h,
        expandCompactLandmarks(activeKeyframe.landmarks),
        {
          mirror: false,
          showAngles: true,
          showAlignmentGuides: true,
          testId: record.testId,
          angles: activeKeyframe.angles,
          fullBodyVisible: activeKeyframe.fullBodyVisible,
          minConfidence: record.testConfiguration?.minConfidence ?? 0.45,
        }
      );
    }
  }, [activeKeyframe, record.testId, record.testConfiguration]);

  const chartData = useMemo(() => {
    return keyframes.map((kf) => ({
      timeSec: Number((kf.timestampMs / 1000).toFixed(2)),
      leftKnee: kf.angles.leftKneeDeg,
      rightKnee: kf.angles.rightKneeDeg,
      leftHip: kf.angles.leftHipDeg,
      torso: kf.angles.torsoInclinationDeg,
    }));
  }, [keyframes]);

  const statusText = (s: MotionApprovalStatus) => {
    if (s === "approved") return L({ en: "Approved", ar: "معتمد", fr: "Approuvé", es: "Aprobado" });
    if (s === "pending_review") return L({ en: "Pending Review", ar: "قيد المراجعة", fr: "En révision", es: "En revisión" });
    if (s === "flagged") return L({ en: "Flagged for Retest", ar: "يتطلب إعادة اختبار", fr: "À refaire", es: "Revisar / Repetir" });
    return L({ en: "Draft", ar: "مسودة", fr: "Brouillon", es: "Borrador" });
  };

  const indicatorTone = (
    status: "optimal" | "moderate" | "attention" | "uncalibrated" | "neutral"
  ) => {
    switch (status) {
      case "optimal":
        return {
          text: "text-emerald-700",
          label: L({ en: "● Optimal", ar: "● مثالي", fr: "● Optimal", es: "● Óptimo" }),
        };
      case "moderate":
        return {
          text: "text-amber-700",
          label: L({ en: "▲ Moderate", ar: "▲ متوسط", fr: "▲ Modéré", es: "▲ Moderado" }),
        };
      case "attention":
        return {
          text: "text-rose-700",
          label: L({ en: "✖ Attention", ar: "✖ يحتاج متابعة", fr: "✖ Attention", es: "✖ Atención" }),
        };
      case "uncalibrated":
        return {
          text: "text-slate-600",
          label: L({ en: "○ Uncalibrated", ar: "○ غير معاير", fr: "○ Non calibré", es: "○ Sin calibrar" }),
        };
      default:
        return {
          text: "text-slate-600",
          label: L({ en: "— Recorded", ar: "— مسجل", fr: "— Enregistré", es: "— Registrado" }),
        };
    }
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    setSavedNotice(false);
    try {
      await onUpdateRecord(record.id, approvalStatus, observations);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setIsSaving(false);
    }
  };

  const formattedDate = new Date(record.timestamp).toLocaleString(
    isRTL ? "ar-EG" : "en-GB",
    {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  return (
    <div className="space-y-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 print:border-0 print:p-0">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 print:hidden">
        <button
          type="button"
          onClick={onBack}
          className="px-3.5 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer min-h-[42px]"
        >
          <ArrowLeft className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
          <span>{L({ en: "Back to History", ar: "العودة للسجل", fr: "Retour à l'historique", es: "Volver al historial" })}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportMotionAssessmentJson(record)}
            className="px-3.5 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <Download className="w-4 h-4" />
            <span>{L({ en: "Export JSON", ar: "تصدير JSON", fr: "Exporter JSON", es: "Exportar JSON" })}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <Printer className="w-4 h-4" />
            <span>{L({ en: "Print / PDF Report", ar: "طباعة / حفظ PDF", fr: "Imprimer / PDF", es: "Imprimir / PDF" })}</span>
          </button>
        </div>
      </div>

      {/* Report Title & Athlete Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-emerald-800 tracking-wide">
            PLAY FIT · {L({ en: "AI Motion Analysis Report", ar: "تقرير تحليل الحركة الذكي", fr: "Rapport d'analyse de mouvement", es: "Informe de análisis de movimiento" })}
          </p>
          <h2 className="text-2xl font-black text-slate-900 text-balance">
            {L(protocol.title)}
          </h2>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="font-bold text-slate-800">{record.athleteName}</span>
            {record.athleteCode && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{record.athleteCode}</span>
              </>
            )}
            {record.sport && (
              <>
                <span aria-hidden="true">·</span>
                <span>{record.sport}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formattedDate}</span>
          </div>
        </div>

        <div className="text-xs text-slate-600 space-y-1 md:text-end font-mono tabular-nums">
          <div>
            <span className="font-sans text-slate-400">
              {L({ en: "Status:", ar: "الحالة:", fr: "Statut :", es: "Estado:" })}{" "}
            </span>
            <strong
              className={`font-sans ${
                record.approvalStatus === "approved"
                  ? "text-emerald-700"
                  : record.approvalStatus === "flagged"
                  ? "text-rose-700"
                  : "text-amber-700"
              }`}
            >
              {statusText(record.approvalStatus)}
            </strong>
          </div>
          <div>
            {record.sourceMode === "live_camera"
              ? L({ en: "Live Camera", ar: "كاميرا مباشرة", fr: "Caméra live", es: "Cámara en vivo" })
              : L({ en: "Recorded Video", ar: "فيديو مسجل", fr: "Vidéo enregistrée", es: "Video grabado" })}{" "}
            · {record.cameraCalibration.resolutionWidth}×{record.cameraCalibration.resolutionHeight} · {record.delegateUsed}
          </div>
          <div>
            {record.evaluatorName} · {record.durationSec}s · {record.frameCount}{" "}
            {L({ en: "frames", ar: "إطار", fr: "images", es: "cuadros" })}
          </div>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-black text-slate-900">
          {L({ en: "Performance & Biomechanical Indicators", ar: "مؤشرات الأداء والميكانيكا الحيوية", fr: "Indicateurs de performance", es: "Indicadores de rendimiento" })}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {record.calculatedIndicators.map((ind) => {
            const tone = indicatorTone(ind.status);
            return (
              <div
                key={ind.key}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600">
                    {L(ind.label)}
                  </span>
                  <span className={`text-[11px] font-bold shrink-0 ${tone.text}`}>
                    {tone.label}
                  </span>
                </div>
                <div className="text-2xl font-mono tabular-nums font-bold text-slate-900">
                  {ind.value !== null && ind.value !== undefined && ind.value !== ""
                    ? ind.value
                    : "—"}
                  {ind.value !== null && ind.value !== undefined && ind.unit && (
                    <span className="text-xs font-mono text-slate-400 ms-1.5">
                      {ind.unit}
                    </span>
                  )}
                </div>
                {ind.note && (
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {L(ind.note)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Skeleton Keyframe Visualization & Measurement Confidence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 flex flex-col border border-slate-200 rounded-xl overflow-hidden bg-[#071410]">
          <div className="px-4 py-2.5 border-b border-emerald-950 flex items-center justify-between text-xs text-slate-200">
            <span className="font-bold">
              {L({ en: "Body Movement Keyframe", ar: "الإطار الحركي والهيكل العظمي", fr: "Image clé du mouvement", es: "Cuadro clave de movimiento" })}
            </span>
            <span className="font-mono tabular-nums text-amber-300">
              {activeKeyframe ? `${(activeKeyframe.timestampMs / 1000).toFixed(2)}s` : "—"}
            </span>
          </div>
          <div className="flex-1 flex items-center justify-center p-2">
            <canvas
              ref={canvasRef}
              width={420}
              height={320}
              className="w-full h-auto max-h-[300px] object-contain rounded-lg"
            />
          </div>
          {keyframes.length > 1 && (
            <div className="px-3 py-2.5 border-t border-emerald-950 flex items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setKeyframeIdx((i) => Math.max(0, i - 1))}
                className="p-1.5 rounded-md bg-emerald-950 text-slate-200 hover:bg-emerald-900 cursor-pointer"
                aria-label="Previous keyframe"
              >
                <ChevronLeft className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
              </button>
              <input
                type="range"
                min={0}
                max={keyframes.length - 1}
                value={keyframeIdx}
                onChange={(e) => setKeyframeIdx(Number(e.target.value))}
                className="flex-1 accent-amber-400"
              />
              <button
                type="button"
                onClick={() => setKeyframeIdx((i) => Math.min(keyframes.length - 1, i + 1))}
                className="p-1.5 rounded-md bg-emerald-950 text-slate-200 hover:bg-emerald-900 cursor-pointer"
                aria-label="Next keyframe"
              >
                <ChevronRight className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
              </button>
              <span className="text-[11px] font-mono tabular-nums text-slate-300 w-12 text-end">
                {keyframeIdx + 1}/{keyframes.length}
              </span>
            </div>
          )}
        </div>

        {/* Time-series angle chart */}
        <div className="lg:col-span-7 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3">
          <div>
            <h3 className="text-sm font-black text-slate-900">
              {L({ en: "Joint Angle Progression", ar: "تطور زوايا المفاصل عبر الزمن", fr: "Évolution des angles articulaires", es: "Progresión de ángulos articulares" })}
            </h3>
            <p className="text-xs text-slate-500">
              {L({ en: "Sampled angles (°) across captured keyframes", ar: "الزوايا المقاسة بالدرجات (°) خلال الإطارات المسجلة", fr: "Angles mesurés (°) sur les images clés", es: "Ángulos medidos (°) en cuadros clave" })}
            </p>
          </div>
          {chartData.length >= 2 ? (
            <div className="w-full h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="timeSec" unit="s" tick={{ fontSize: 11 }} />
                  <YAxis unit="°" tick={{ fontSize: 11 }} domain={[0, 185]} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="leftKnee" name={L({ en: "L Knee", ar: "ركبة يسرى", fr: "Genou G", es: "Rodilla I" })} stroke="#059669" strokeWidth={2} dot={false} connectNulls />
                  <Line type="monotone" dataKey="rightKnee" name={L({ en: "R Knee", ar: "ركبة يمنى", fr: "Genou D", es: "Rodilla D" })} stroke="#eab308" strokeWidth={2} dot={false} connectNulls />
                  <Line type="monotone" dataKey="leftHip" name={L({ en: "L Hip", ar: "حوض أيسر", fr: "Hanche G", es: "Cadera I" })} stroke="#0284c7" strokeWidth={1.8} strokeDasharray="4 4" dot={false} connectNulls />
                  <Line type="monotone" dataKey="torso" name={L({ en: "Torso Lean", ar: "ميل الجذع", fr: "Tronc", es: "Torso" })} stroke="#64748b" strokeWidth={1.5} dot={false} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-xs text-slate-400">
              {L({ en: "Not enough keyframes to render time-series graph.", ar: "لا توجد إطارات كافية لرسم المنحنى الزمني.", fr: "Images clés insuffisantes.", es: "Cuadros clave insuficientes." })}
            </div>
          )}

          {/* Confidence strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">
                {L({ en: "Mean Confidence", ar: "متوسط الثقة", fr: "Confiance moy.", es: "Confianza media" })}
              </span>
              <span className="font-mono tabular-nums font-bold text-slate-900">
                {Math.round(record.landmarkConfidence.mean * 100)}%
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">
                {L({ en: "Min Confidence", ar: "أدنى ثقة", fr: "Confiance min.", es: "Confianza mín." })}
              </span>
              <span className="font-mono tabular-nums font-bold text-slate-900">
                {Math.round(record.landmarkConfidence.min * 100)}%
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">
                {L({ en: "Valid Frames", ar: "الإطارات الصالحة", fr: "Images valides", es: "Cuadros válidos" })}
              </span>
              <span className="font-mono tabular-nums font-bold text-slate-900">
                {Math.round(record.landmarkConfidence.validFrameRatio * 100)}%
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">
                {L({ en: "Full-Body Visible", ar: "ظهور الجسم كاملاً", fr: "Corps entier", es: "Cuerpo completo" })}
              </span>
              <span className="font-mono tabular-nums font-bold text-slate-900">
                {Math.round(record.landmarkConfidence.fullBodyVisibleRatio * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Repeated Jump Trials Table (Phase 5) */}
      {record.rawMeasurements.jumpTrials && record.rawMeasurements.jumpTrials.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-sm font-black text-slate-900">
            {L({ en: "Individual Jump Trials", ar: "تفاصيل محاولات الوثب المتكررة", fr: "Essais de saut individuels", es: "Intentos de salto individuales" })}
          </h3>
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs text-start">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3 text-start font-bold">#</th>
                  <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Flight Time", ar: "زمن الطيران", fr: "Temps de vol", es: "Tiempo vuelo" })}</th>
                  <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Est. Height", ar: "الارتفاع المقدر", fr: "Hauteur est.", es: "Altura est." })}</th>
                  <th className="py-2.5 px-3 text-start font-bold">{L({ en: "CMJ Knee", ar: "ركبة الإقلاع", fr: "Genou CMJ", es: "Rodilla CMJ" })}</th>
                  <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Landing L / R", ar: "هبوط ي / ر", fr: "Réception G/D", es: "Aterrizaje I/D" })}</th>
                  <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Symmetry", ar: "التماثل", fr: "Symétrie", es: "Simetría" })}</th>
                  <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Stability", ar: "الثبات", fr: "Stabilité", es: "Estabilidad" })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {record.rawMeasurements.jumpTrials.map((tr) => (
                  <tr key={tr.trialNumber} className="hover:bg-slate-50/70">
                    <td className="py-2 px-3 font-bold text-slate-900">{tr.trialNumber}</td>
                    <td className="py-2 px-3">{tr.flightTimeMs} ms</td>
                    <td className="py-2 px-3 font-bold text-emerald-700">{tr.estimatedHeightCm} cm</td>
                    <td className="py-2 px-3">{tr.countermovementKneeDeg ?? "—"}°</td>
                    <td className="py-2 px-3">
                      {tr.landingLeftKneeDeg ?? "—"}° / {tr.landingRightKneeDeg ?? "—"}°
                    </td>
                    <td className="py-2 px-3">{tr.landingSymmetryPct ?? "—"}%</td>
                    <td className="py-2 px-3">{tr.landingStabilityIndex ?? "—"}/100</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Previous Assessment Comparison */}
      {previousRecord && (
        <div className="space-y-2.5">
          <h3 className="text-sm font-black text-slate-900">
            {L({ en: "Comparison vs. Previous Assessment", ar: "المقارنة مع التقييم السابق", fr: "Comparaison avec l'évaluation précédente", es: "Comparación con evaluación anterior" })}
            <span className="font-mono text-xs font-normal text-slate-400 ms-2">
              ({new Date(previousRecord.timestamp).toLocaleDateString(isRTL ? "ar-EG" : "en-GB")})
            </span>
          </h3>
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs text-start">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Indicator", ar: "المؤشر", fr: "Indicateur", es: "Indicador" })}</th>
                  <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Previous", ar: "السابق", fr: "Précédent", es: "Anterior" })}</th>
                  <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Current", ar: "الحالي", fr: "Actuel", es: "Actual" })}</th>
                  <th className="py-2.5 px-3 text-start font-bold">{L({ en: "Change (Δ)", ar: "التغير (Δ)", fr: "Écart (Δ)", es: "Cambio (Δ)" })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {record.calculatedIndicators.map((ind) => {
                  const prevVal = previousRecord.summaryMetrics?.[ind.key];
                  const curVal = record.summaryMetrics?.[ind.key];
                  const hasDelta =
                    typeof prevVal === "number" &&
                    typeof curVal === "number" &&
                    Number.isFinite(prevVal) &&
                    Number.isFinite(curVal);
                  const delta = hasDelta ? Number((curVal - prevVal).toFixed(2)) : null;
                  return (
                    <tr key={ind.key}>
                      <td className="py-2 px-3 font-medium text-slate-800">{L(ind.label)}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-slate-500">
                        {prevVal != null ? `${prevVal} ${ind.unit}` : "—"}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums font-bold text-slate-900">
                        {curVal != null ? `${curVal} ${ind.unit}` : ind.value ?? "—"}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums font-bold">
                        {delta !== null ? (
                          <span className={delta > 0 ? "text-emerald-700" : delta < 0 ? "text-amber-700" : "text-slate-500"}>
                            {delta > 0 ? `+${delta}` : delta} {ind.unit}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Joint Angles Table */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-black text-slate-900">
          {L({ en: "Joint-Angle Summary (Mean / Min / Max)", ar: "ملخص زوايا المفاصل (متوسط / أدنى / أقصى)", fr: "Synthèse des angles articulaires", es: "Resumen de ángulos articulares" })}
        </h3>
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-xs text-start">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2 px-3 text-start font-bold">{L({ en: "Joint / Segment", ar: "المفصل / المحور", fr: "Articulation", es: "Articulación" })}</th>
                <th className="py-2 px-3 text-start font-bold">{L({ en: "Mean", ar: "المتوسط", fr: "Moy.", es: "Media" })}</th>
                <th className="py-2 px-3 text-start font-bold">{L({ en: "Min", ar: "الأدنى", fr: "Min", es: "Mín" })}</th>
                <th className="py-2 px-3 text-start font-bold">{L({ en: "Max", ar: "الأقصى", fr: "Max", es: "Máx" })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ANGLE_TABLE_ROWS.map((row) => {
                const meanV = record.rawMeasurements.meanAngles?.[row.key];
                const minV = record.rawMeasurements.minAngles?.[row.key];
                const maxV = record.rawMeasurements.maxAngles?.[row.key];
                if (meanV == null && minV == null && maxV == null) return null;
                return (
                  <tr key={row.key}>
                    <td className="py-2 px-3 text-slate-800 font-medium">{L(row.label)}</td>
                    <td className="py-2 px-3 font-mono tabular-nums font-bold text-slate-900">
                      {meanV != null ? `${meanV}${row.unit}` : "—"}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-600">
                      {minV != null ? `${minV}${row.unit}` : "—"}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-600">
                      {maxV != null ? `${maxV}${row.unit}` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations & Optional Stored Video Link */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <h4 className="text-xs font-black text-slate-900">
            {L({ en: "Recommendations for Further Assessment", ar: "توصيات للمتابعة والتقييم الإضافي", fr: "Recommandations de suivi", es: "Recomendaciones de seguimiento" })}
          </h4>
          {record.recommendations.length > 0 ? (
            <ul className="space-y-1.5 text-xs text-slate-700 list-disc ps-4">
              {record.recommendations.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">
              {L({ en: "No follow-up flags recorded for this trial.", ar: "لا توجد ملاحظات إضافية تستدعي إعادة الفحص.", fr: "Aucun point de suivi signalé.", es: "Sin alertas adicionales registradas." })}
            </p>
          )}
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <h4 className="text-xs font-black text-slate-900">
            {L({ en: "Evaluator Observations & Approval", ar: "ملاحظات المقيّم وحالة الاعتماد", fr: "Observations et validation", es: "Observaciones y aprobación" })}
          </h4>
          {canManage ? (
            <div className="space-y-2.5 print:hidden">
              <textarea
                rows={3}
                maxLength={4000}
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder={L({ en: "Add coaching observations...", ar: "أضف ملاحظات المدرب...", fr: "Ajouter des observations...", es: "Añadir observaciones..." })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <select
                  value={approvalStatus}
                  onChange={(e) => setApprovalStatus(e.target.value as MotionApprovalStatus)}
                  className="px-3 py-2 text-xs font-bold border border-slate-300 rounded-lg bg-white min-h-[40px]"
                >
                  <option value="draft">{statusText("draft")}</option>
                  <option value="pending_review">{statusText("pending_review")}</option>
                  <option value="approved">{statusText("approved")}</option>
                  <option value="flagged">{statusText("flagged")}</option>
                </select>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSaveChanges}
                  className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[40px]"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>
                    {savedNotice
                      ? L({ en: "Saved", ar: "تم الحفظ", fr: "Enregistré", es: "Guardado" })
                      : L({ en: "Save Review", ar: "حفظ المراجعة", fr: "Enregistrer", es: "Guardar" })}
                  </span>
                </button>
              </div>
            </div>
          ) : null}
          <p className={`text-xs text-slate-700 whitespace-pre-line ${canManage ? "hidden print:block" : ""}`}>
            {observations || L({ en: "No evaluator notes recorded.", ar: "لا توجد ملاحظات مسجلة.", fr: "Aucune observation.", es: "Sin observaciones." })}
          </p>

          {record.optionalVideoStorage?.consentGranted && record.optionalVideoStorage.downloadUrl && (
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {L({ en: "Consented video archived", ar: "الفيديو محفوظ بموافقة صريحة", fr: "Vidéo archivée avec accord", es: "Video archivado con permiso" })}
              </span>
              <a
                href={record.optionalVideoStorage.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-800 underline font-bold flex items-center gap-1"
              >
                <span>{L({ en: "Open", ar: "فتح", fr: "Ouvrir", es: "Abrir" })}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Non-diagnostic scientific disclaimer */}
      <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {L(protocol.disclaimer)}{" "}
          {L({
            en: "PLAY FIT Motion Analysis provides sports-science visual estimates and never issues medical diagnoses.",
            ar: "يوفر نظام PLAY FIT تقديرات بصرية لعلوم الرياضة فقط ولا يقدم أي تشخيص طبي أو علاجي.",
            fr: "PLAY FIT fournit des estimations visuelles sportives uniquement, jamais de diagnostic médical.",
            es: "PLAY FIT ofrece estimaciones visuales deportivas y nunca emite diagnósticos médicos.",
          })}
        </p>
      </div>
    </div>
  );
}
