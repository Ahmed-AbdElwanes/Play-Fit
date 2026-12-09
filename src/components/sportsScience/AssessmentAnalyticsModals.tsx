import React from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Flame,
  Gauge,
  GitCompareArrows,
  Minus,
  Printer,
  Target,
  Wind,
  X,
  Zap,
} from "lucide-react";
import type {
  SportsScienceAssessment,
  SportsScienceAthlete,
} from "../../types/sportsScience";
import { useLanguage } from "../../i18n";
import {
  buildAssessmentInsights,
  computeMetricDelta,
  getPerformanceTier,
} from "../../services/sportsScienceScoring";

interface CompareModalProps {
  current: SportsScienceAssessment;
  baseline: SportsScienceAssessment;
  athlete?: SportsScienceAthlete;
  allAthleteAssessments: SportsScienceAssessment[];
  onChangeBaseline: (asm: SportsScienceAssessment) => void;
  onClose: () => void;
}

export function AssessmentCompareModal({
  current,
  baseline,
  athlete,
  allAthleteAssessments,
  onChangeBaseline,
  onClose,
}: CompareModalProps) {
  const { L, formatNumber } = useLanguage();

  const curInsights = buildAssessmentInsights(current, athlete);
  const baseInsights = buildAssessmentInsights(baseline, athlete);

  const rows: Array<{
    label: string;
    baseVal: string;
    curVal: string;
    delta: ReturnType<typeof computeMetricDelta>;
    unit?: string;
  }> = [
    {
      label: L({ en: "Total Score", ar: "المجموع الكلي", fr: "Score total", es: "Puntaje total" }),
      baseVal: `${baseline.totalScore}/100`,
      curVal: `${current.totalScore}/100`,
      delta: computeMetricDelta(current.totalScore, baseline.totalScore, false, 1),
      unit: "pts",
    },
    {
      label: L({ en: "Readiness Index", ar: "مؤشر الجاهزية", fr: "Indice de préparation", es: "Índice de preparación" }),
      baseVal: `${baseline.readinessScore}%`,
      curVal: `${current.readinessScore}%`,
      delta: computeMetricDelta(current.readinessScore, baseline.readinessScore, false, 0),
      unit: "%",
    },
    {
      label: L({ en: "Physical Pillar", ar: "المحور البدني", fr: "Pilier physique", es: "Pilar físico" }),
      baseVal: `${baseline.physicalScore}/30`,
      curVal: `${current.physicalScore}/30`,
      delta: computeMetricDelta(current.physicalScore, baseline.physicalScore, false, 1),
    },
    {
      label: L({ en: "Technical & Tactical", ar: "المحور الفني والتكتيكي", fr: "Technique & Tactique", es: "Técnico y Táctico" }),
      baseVal: `${baseline.technicalScore}/30`,
      curVal: `${current.technicalScore}/30`,
      delta: computeMetricDelta(current.technicalScore, baseline.technicalScore, false, 1),
    },
    {
      label: L({ en: "Mental Pillar", ar: "المحور الذهني", fr: "Pilier mental", es: "Pilar mental" }),
      baseVal: `${baseline.mentalScore}/20`,
      curVal: `${current.mentalScore}/20`,
      delta: computeMetricDelta(current.mentalScore, baseline.mentalScore, false, 1),
    },
    {
      label: L({ en: "Nutrition & Recovery", ar: "التغذية والاستشفاء", fr: "Nutrition & Récup.", es: "Nutrición y Recup." }),
      baseVal: `${baseline.nutritionRecoveryScore}/20`,
      curVal: `${current.nutritionRecoveryScore}/20`,
      delta: computeMetricDelta(current.nutritionRecoveryScore, baseline.nutritionRecoveryScore, false, 1),
    },
    {
      label: L({ en: "30m Linear Sprint", ar: "عدو 30 متر", fr: "Sprint 30m", es: "Sprint 30m" }),
      baseVal: baseline.pillarMetrics.physical.sprint30mSec ? `${baseline.pillarMetrics.physical.sprint30mSec}s` : "—",
      curVal: current.pillarMetrics.physical.sprint30mSec ? `${current.pillarMetrics.physical.sprint30mSec}s` : "—",
      delta: computeMetricDelta(
        current.pillarMetrics.physical.sprint30mSec,
        baseline.pillarMetrics.physical.sprint30mSec,
        true,
        2
      ),
      unit: "s",
    },
    {
      label: L({ en: "Vertical Jump (CMJ)", ar: "الوثب العمودي (CMJ)", fr: "Saut vertical (CMJ)", es: "Salto vertical (CMJ)" }),
      baseVal: baseline.pillarMetrics.physical.verticalJumpCm ? `${baseline.pillarMetrics.physical.verticalJumpCm} cm` : "—",
      curVal: current.pillarMetrics.physical.verticalJumpCm ? `${current.pillarMetrics.physical.verticalJumpCm} cm` : "—",
      delta: computeMetricDelta(
        current.pillarMetrics.physical.verticalJumpCm,
        baseline.pillarMetrics.physical.verticalJumpCm,
        false,
        1
      ),
      unit: "cm",
    },
    {
      label: L({ en: "Beep Test Level", ar: "اختبار Beep الهوائي", fr: "Palier Beep Test", es: "Nivel Beep Test" }),
      baseVal: baseline.pillarMetrics.physical.beepTestLevel ? `${baseline.pillarMetrics.physical.beepTestLevel}` : "—",
      curVal: current.pillarMetrics.physical.beepTestLevel ? `${current.pillarMetrics.physical.beepTestLevel}` : "—",
      delta: computeMetricDelta(
        current.pillarMetrics.physical.beepTestLevel,
        baseline.pillarMetrics.physical.beepTestLevel,
        false,
        1
      ),
    },
    {
      label: L({ en: "Est. VO2max", ar: "VO2max التقديري", fr: "VO2max estimée", es: "VO2max estimado" }),
      baseVal: baseInsights.vo2Max ? `${baseInsights.vo2Max}` : "—",
      curVal: curInsights.vo2Max ? `${curInsights.vo2Max}` : "—",
      delta: computeMetricDelta(curInsights.vo2Max ?? undefined, baseInsights.vo2Max ?? undefined, false, 1),
      unit: "ml/kg",
    },
    {
      label: L({ en: "Agility T-Test", ar: "رشاقة T-Test", fr: "Agilité T-Test", es: "Agilidad T-Test" }),
      baseVal: baseline.pillarMetrics.physical.agilityTTestSec ? `${baseline.pillarMetrics.physical.agilityTTestSec}s` : "—",
      curVal: current.pillarMetrics.physical.agilityTTestSec ? `${current.pillarMetrics.physical.agilityTTestSec}s` : "—",
      delta: computeMetricDelta(
        current.pillarMetrics.physical.agilityTTestSec,
        baseline.pillarMetrics.physical.agilityTTestSec,
        true,
        2
      ),
      unit: "s",
    },
    {
      label: L({ en: "Passing Accuracy", ar: "دقة التمرير", fr: "Précision de passe", es: "Precisión de pase" }),
      baseVal: baseline.pillarMetrics.technical.passingAccuracyPct ? `${baseline.pillarMetrics.technical.passingAccuracyPct}%` : "—",
      curVal: current.pillarMetrics.technical.passingAccuracyPct ? `${current.pillarMetrics.technical.passingAccuracyPct}%` : "—",
      delta: computeMetricDelta(
        current.pillarMetrics.technical.passingAccuracyPct,
        baseline.pillarMetrics.technical.passingAccuracyPct,
        false,
        0
      ),
      unit: "%",
    },
    {
      label: L({ en: "Sleep Average", ar: "متوسط النوم", fr: "Sommeil moyen", es: "Promedio de sueño" }),
      baseVal: baseline.pillarMetrics.nutritionRecovery.sleepHoursAvg ? `${baseline.pillarMetrics.nutritionRecovery.sleepHoursAvg}h` : "—",
      curVal: current.pillarMetrics.nutritionRecovery.sleepHoursAvg ? `${current.pillarMetrics.nutritionRecovery.sleepHoursAvg}h` : "—",
      delta: computeMetricDelta(
        current.pillarMetrics.nutritionRecovery.sleepHoursAvg,
        baseline.pillarMetrics.nutritionRecovery.sleepHoursAvg,
        false,
        1
      ),
      unit: "h",
    },
  ];

  const totalDelta = computeMetricDelta(current.totalScore, baseline.totalScore, false, 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#03190f]/75 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#03190f] via-[#064e3b] to-[#03190f] text-white p-5 sm:p-6 rounded-t-3xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#bef264]/15 border border-[#bef264]/35 text-[#bef264] flex items-center justify-center">
              <GitCompareArrows className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold">
                {L({
                  en: "Side-by-Side Test Comparison",
                  ar: "مقارنة دقيقة بين اختبارين",
                  fr: "Comparaison détaillée des tests",
                  es: "Comparación detallada de pruebas",
                })}
              </h3>
              <p className="text-xs text-emerald-200/80">
                {current.athleteName} • {baseline.assessmentDate} → {current.assessmentDate}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Baseline Picker + Summary Delta */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-slate-600">
                {L({ en: "Compare against:", ar: "مقارنة مع اختبار:", fr: "Comparer avec :", es: "Comparar con:" })}
              </span>
              <select
                value={baseline.id}
                onChange={(e) => {
                  const found = allAthleteAssessments.find((a) => a.id === e.target.value);
                  if (found) onChangeBaseline(found);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono font-bold text-slate-800"
              >
                {allAthleteAssessments
                  .filter((a) => a.id !== current.id)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.assessmentDate} ({formatNumber(a.totalScore)}/100)
                    </option>
                  ))}
              </select>
            </div>

            {totalDelta && (
              <div
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-1.5 border ${
                  totalDelta.neutral
                    ? "bg-slate-100 text-slate-600 border-slate-200"
                    : totalDelta.improved
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                {totalDelta.neutral ? (
                  <Minus className="w-3.5 h-3.5" />
                ) : totalDelta.improved ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                )}
                <span>
                  {totalDelta.text} pts{" "}
                  {L({ en: "overall", ar: "إجمالاً", fr: "au total", es: "en total" })}
                </span>
              </div>
            )}
          </div>

          {/* Comparison Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-xs border-collapse tabular-nums">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px]">
                  <th className="py-3 px-4 text-start font-bold">
                    {L({ en: "Metric", ar: "المؤشر / الاختبار", fr: "Indicateur", es: "Métrica" })}
                  </th>
                  <th className="py-3 px-3 text-center font-mono font-bold">
                    {baseline.assessmentDate}
                  </th>
                  <th className="py-3 px-3 text-center font-mono font-bold text-emerald-900">
                    {current.assessmentDate}
                  </th>
                  <th className="py-3 px-4 text-end font-bold">
                    {L({ en: "Change", ar: "الفارق", fr: "Écart", es: "Cambio" })}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r, idx) => (
                  <tr key={idx} className={idx < 2 ? "bg-emerald-50/35 font-bold" : "hover:bg-slate-50/70"}>
                    <td className="py-2.5 px-4 text-slate-800 font-semibold">{r.label}</td>
                    <td className="py-2.5 px-3 text-center font-mono text-slate-500">{r.baseVal}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-900">{r.curVal}</td>
                    <td className="py-2.5 px-4 text-end font-mono">
                      {!r.delta ? (
                        <span className="text-slate-300">—</span>
                      ) : r.delta.neutral ? (
                        <span className="text-slate-400">0</span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md font-bold ${
                            r.delta.improved
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {r.delta.text}
                          {r.unit ? ` ${r.unit}` : ""}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-slate-400">
            {L({
              en: "* For timed tests (30m Sprint & T-Test Agility), a negative delta (faster time) is shown in green as an improvement.",
              ar: "* في الاختبارات الزمنية (عدو 30م ورشاقة T-Test)، يُعرض الفارق السالب (زمن أسرع) باللون الأخضر كتحسن في الأداء.",
              fr: "* Pour les tests chronométrés, un écart négatif (plus rapide) indique une amélioration.",
              es: "* En pruebas cronometradas, un valor negativo (más rápido) indica mejora.",
            })}
          </p>
        </div>
      </div>
    </div>
  );
}

interface ReportModalProps {
  assessment: SportsScienceAssessment;
  previousAssessment?: SportsScienceAssessment;
  athlete?: SportsScienceAthlete;
  onClose: () => void;
}

export function AssessmentReportModal({
  assessment,
  previousAssessment,
  athlete,
  onClose,
}: ReportModalProps) {
  const { L, formatNumber } = useLanguage();
  const insights = buildAssessmentInsights(assessment, athlete);
  const tier = getPerformanceTier(assessment.totalScore);
  const totalDelta = previousAssessment
    ? computeMetricDelta(assessment.totalScore, previousAssessment.totalScore, false, 1)
    : null;

  const pillars = [
    {
      label: L({ en: "Physical Performance", ar: "الأداء البدني", fr: "Performance physique", es: "Rendimiento físico" }),
      score: assessment.physicalScore,
      max: 30,
      pct: Math.round((assessment.physicalScore / 30) * 100),
      bar: "bg-emerald-600",
    },
    {
      label: L({ en: "Technical & Tactical", ar: "الأداء الفني والتكتيكي", fr: "Technique & Tactique", es: "Técnico y Táctico" }),
      score: assessment.technicalScore,
      max: 30,
      pct: Math.round((assessment.technicalScore / 30) * 100),
      bar: "bg-[#064e3b]",
    },
    {
      label: L({ en: "Mental Performance", ar: "الأداء الذهني", fr: "Performance mentale", es: "Rendimiento mental" }),
      score: assessment.mentalScore,
      max: 20,
      pct: Math.round((assessment.mentalScore / 20) * 100),
      bar: "bg-amber-500",
    },
    {
      label: L({ en: "Nutrition & Recovery", ar: "التغذية والاستشفاء", fr: "Nutrition & Récupération", es: "Nutrición y Recuperación" }),
      score: assessment.nutritionRecoveryScore,
      max: 20,
      pct: Math.round((assessment.nutritionRecoveryScore / 20) * 100),
      bar: "bg-teal-600",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#03190f]/80 backdrop-blur-xs print:static print:bg-white print:p-0">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 shadow-2xl print:shadow-none print:border-none print:max-h-none">
        {/* Top Action Strip (hidden on print) */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-slate-50 rounded-t-3xl no-print">
          <span className="text-xs font-bold text-slate-600">
            {L({
              en: "Official Athlete Assessment Report",
              ar: "تقرير التقييم الرياضي الرسمي",
              fr: "Rapport officiel d'évaluation",
              es: "Informe oficial de evaluación",
            })}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl bg-[#03190f] hover:bg-[#064e3b] text-[#bef264] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{L({ en: "Print / Save PDF", ar: "طباعة / حفظ PDF", fr: "Imprimer / PDF", es: "Imprimir / PDF" })}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Branded Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* PlayFit Dark Forest Banner */}
          <div className="bg-gradient-to-r from-[#03190f] via-[#064e3b] to-[#03190f] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#bef264]" />
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#bef264] font-bold">
                  PLAY FIT • SPORTS SCIENCE LAB
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold">{assessment.athleteName}</h2>
              <p className="text-xs text-emerald-100/80">
                {athlete
                  ? `${athlete.athleteCode} • ${athlete.sport} • ${athlete.position} • ${athlete.ageGroup} (${insights.ageKey})`
                  : assessment.assessmentDate}
              </p>
              <p className="text-[11px] text-emerald-200/70 font-mono">
                {assessment.assessmentDate} • {assessment.evaluatorName} ({assessment.evaluatorRole})
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-3 text-center">
                <span className="text-[10px] uppercase tracking-wider text-emerald-200 block">
                  {L({ en: "Total", ar: "الإجمالي", fr: "Total", es: "Total" })}
                </span>
                <span className="text-2xl font-mono font-extrabold text-white">
                  {formatNumber(assessment.totalScore)}
                </span>
                <span className="text-[10px] text-emerald-200/80 block font-mono">/ 100</span>
              </div>
              <div className="bg-[#bef264]/15 border border-[#bef264]/40 rounded-2xl px-4 py-3 text-center">
                <span className="text-[10px] uppercase tracking-wider text-[#bef264] block">
                  {L({ en: "Readiness", ar: "الجاهزية", fr: "Préparation", es: "Preparación" })}
                </span>
                <span className="text-2xl font-mono font-extrabold text-[#bef264]">
                  {formatNumber(assessment.readinessScore)}%
                </span>
                <span className="text-[10px] text-white/90 block font-semibold">
                  {L(tier.label)}
                </span>
              </div>
            </div>
          </div>

          {/* Derived Physiological Indicators */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70">
              <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                <Wind className="w-3.5 h-3.5 text-emerald-600" />
                VO2max (Est.)
              </span>
              <span className="text-lg font-mono font-extrabold text-slate-900 block mt-1">
                {insights.vo2Max ? `${insights.vo2Max}` : "—"}
              </span>
              <span className="text-[10px] text-slate-400">ml/kg/min</span>
            </div>
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70">
              <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-emerald-600" />
                {L({ en: "Peak Power", ar: "القدرة القصوى", fr: "Puissance max", es: "Potencia pico" })}
              </span>
              <span className="text-lg font-mono font-extrabold text-slate-900 block mt-1">
                {insights.peakPower ? `${formatNumber(insights.peakPower.watts)} W` : "—"}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {insights.peakPower ? `${insights.peakPower.relativeWkg} W/kg` : "Sayers CMJ"}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70">
              <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                <Gauge className="w-3.5 h-3.5 text-emerald-600" />
                {L({ en: "30m Avg Speed", ar: "متوسط سرعة 30م", fr: "Vitesse moy.", es: "Velocidad prom." })}
              </span>
              <span className="text-lg font-mono font-extrabold text-slate-900 block mt-1">
                {insights.sprintVelocity ? `${insights.sprintVelocity.kmh} km/h` : "—"}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {insights.sprintVelocity ? `${insights.sprintVelocity.ms} m/s` : "—"}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70">
              <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-emerald-600" />
                {L({ en: "vs Previous", ar: "عن التقييم السابق", fr: "vs Précédent", es: "vs Anterior" })}
              </span>
              <span
                className={`text-lg font-mono font-extrabold block mt-1 ${
                  !totalDelta || totalDelta.neutral
                    ? "text-slate-600"
                    : totalDelta.improved
                    ? "text-emerald-700"
                    : "text-rose-600"
                }`}
              >
                {totalDelta ? `${totalDelta.text} pts` : L({ en: "Baseline", ar: "تقييم أول", fr: "Initial", es: "Base" })}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {previousAssessment ? previousAssessment.assessmentDate : insights.ageKey}
              </span>
            </div>
          </div>

          {/* 4 Pillar Score Bars */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              {L({
                en: "Pillar Breakdown (Age-Calibrated)",
                ar: "توزيع الدرجات على المحاور (معاير للفئة العمرية)",
                fr: "Répartition par pilier (calibrée par âge)",
                es: "Desglose por pilar (calibrado por edad)",
              })}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pillars.map((pl, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{pl.label}</span>
                    <span className="font-mono font-extrabold text-slate-900">
                      {pl.score}/{pl.max} <span className="text-slate-400">({pl.pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${pl.bar}`} style={{ width: `${Math.min(100, pl.pct)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Automated Strengths & Priority Development Plan */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
              <h4 className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{L({ en: "Top Strengths", ar: "أبرز نقاط القوة", fr: "Points forts", es: "Fortalezas" })}</span>
              </h4>
              {insights.strengths.map((st) => (
                <div key={st.key} className="bg-white/90 rounded-xl p-2.5 border border-emerald-200/60 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{L(st.label)}</span>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {st.valueText} ({L({ en: "target", ar: "المستهدف", fr: "cible", es: "meta" })} {st.targetText})
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-mono font-bold text-[11px]">
                    {st.pct}%
                  </span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5">
              <h4 className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-amber-600" />
                <span>
                  {L({
                    en: "Priority Training Focus",
                    ar: "أولويات التطوير والتدريب",
                    fr: "Axes prioritaires",
                    es: "Prioridades de entrenamiento",
                  })}
                </span>
              </h4>
              {insights.priorities.length === 0 ? (
                <p className="text-xs text-amber-900">
                  {L({
                    en: "All assessed indicators are currently at elite age-group levels.",
                    ar: "جميع المؤشرات المقاسة حالياً عند المستوى النخبوي للفئة العمرية.",
                    fr: "Tous les indicateurs atteignent le niveau élite.",
                    es: "Todos los indicadores están en nivel élite.",
                  })}
                </p>
              ) : (
                insights.priorities.map((pr) => (
                  <div key={pr.key} className="bg-white/90 rounded-xl p-2.5 border border-amber-200/70 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{L(pr.label)}</span>
                      <span className="font-mono font-bold text-amber-800 text-[11px]">
                        {pr.valueText} → {pr.targetText}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{L(pr.drill)}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Evaluator Notes */}
          {assessment.notes && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                {L({ en: "Coach Notes", ar: "ملاحظات المدرب", fr: "Notes du coach", es: "Notas del entrenador" })}
              </span>
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{assessment.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
