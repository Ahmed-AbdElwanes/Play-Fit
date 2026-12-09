import React, { useState, useEffect, useMemo } from "react";
import {
  Activity,
  Brain,
  Check,
  Dumbbell,
  Flame,
  Loader2,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Target,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import {
  AthleteEvolutionProfile,
  BaselineTestInputs,
  EvolutionChatMessage,
  EvolutionHorizonMonths,
  EvolutionHorizonProjection,
  SportsScienceAssessment,
  SportsScienceAthlete,
  TrainingPrescription,
} from "../../types/sportsScience";
import {
  BODY_ZONE_META,
  BodyZoneKey,
  EVOLUTION_HORIZONS,
  calculateBaselineMetrics,
  calculateBaselineZones,
  extractDefaultBaselineTests,
  getBodyZoneLabel,
} from "../../utils/athleteEvolutionMath";
import AthleteBodyDiagram from "./AthleteBodyDiagram";
import { useLanguage } from "../../i18n";

interface Props {
  athlete: SportsScienceAthlete;
  latestAssessment?: SportsScienceAssessment;
  canManage?: boolean;
  onSaveAthlete?: (updatedAthlete: SportsScienceAthlete) => Promise<void> | void;
}

const TIMELINE_STOPS: Array<0 | EvolutionHorizonMonths> = [
  0,
  ...EVOLUTION_HORIZONS,
];

export default function AthleteEvolutionTwin({
  athlete,
  latestAssessment,
  canManage = false,
  onSaveAthlete,
}: Props) {
  const { language, t, L, formatNumber } = useLanguage();

  // Initialize from athlete's saved evolutionProfile or extract from latest assessment
  const savedProfile = athlete.evolutionProfile;

  const [baselineTests, setBaselineTests] = useState<BaselineTestInputs>(() =>
    savedProfile?.baselineTests
      ? savedProfile.baselineTests
      : extractDefaultBaselineTests(athlete, latestAssessment)
  );
  const [projections, setProjections] = useState<EvolutionHorizonProjection[]>(
    () => savedProfile?.projections || []
  );
  const [workPlan, setWorkPlan] = useState<TrainingPrescription[]>(
    () => savedProfile?.workPlan || []
  );
  const [motivationNote, setMotivationNote] = useState<string>(
    () => savedProfile?.motivationNote || ""
  );
  const [chatHistory, setChatHistory] = useState<EvolutionChatMessage[]>(
    () => savedProfile?.chatHistory || []
  );

  // Sync state if user switches to a different athlete
  useEffect(() => {
    const sp = athlete.evolutionProfile;
    setBaselineTests(
      sp?.baselineTests
        ? sp.baselineTests
        : extractDefaultBaselineTests(athlete, latestAssessment)
    );
    setProjections(sp?.projections || []);
    setWorkPlan(sp?.workPlan || []);
    setMotivationNote(sp?.motivationNote || "");
    setChatHistory(sp?.chatHistory || []);
    setSelectedHorizon(sp?.projections?.length ? 6 : 0);
    setHasUnsavedChanges(false);
  }, [athlete.id]);

  // UI Interactive States
  const [selectedHorizon, setSelectedHorizon] = useState<0 | EvolutionHorizonMonths>(
    () => (savedProfile?.projections?.length ? 6 : 0)
  );
  const [selectedZone, setSelectedZone] = useState<BodyZoneKey | null>("explosiveLegs");
  const [studioTab, setStudioTab] = useState<"baseline" | "chat">(
    savedProfile?.projections?.length ? "chat" : "baseline"
  );
  const [isPlayingTimeline, setIsPlayingTimeline] = useState(false);

  // AI Chat States
  const [chatInput, setChatInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Save States
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Live Baseline Calculations
  const baselineZones = useMemo(
    () => calculateBaselineZones(baselineTests),
    [baselineTests]
  );
  const baselineMetrics = useMemo(
    () => calculateBaselineMetrics(baselineTests, baselineZones),
    [baselineTests, baselineZones]
  );

  // Active Horizon Projection
  const activeProjection = useMemo(() => {
    if (selectedHorizon === 0) return null;
    return projections.find((p) => p.months === selectedHorizon) || null;
  }, [projections, selectedHorizon]);

  const activeMetrics = activeProjection ? activeProjection.metrics : baselineMetrics;

  // Auto-play evolution animation across horizons
  useEffect(() => {
    if (!isPlayingTimeline || projections.length === 0) return;

    const timer = setInterval(() => {
      setSelectedHorizon((prev) => {
        const idx = TIMELINE_STOPS.indexOf(prev);
        const nextIdx = (idx + 1) % TIMELINE_STOPS.length;
        if (nextIdx === 0 && idx === TIMELINE_STOPS.length - 1) {
          setIsPlayingTimeline(false);
        }
        return TIMELINE_STOPS[nextIdx];
      });
    }, 1600);

    return () => clearInterval(timer);
  }, [isPlayingTimeline, projections.length]);

  const handleTestChange = (key: keyof BaselineTestInputs, value: number) => {
    setBaselineTests((prev) => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
    setSaveSuccess(false);
  };

  const handleResetFromAssessment = () => {
    setBaselineTests(extractDefaultBaselineTests(athlete, latestAssessment));
    setHasUnsavedChanges(true);
    setSaveSuccess(false);
  };

  const handleSendCoachingPlan = async (customPrompt?: string) => {
    const planText = (customPrompt ?? chatInput).trim();
    if (!planText || isGenerating) return;

    setAiError(null);
    setIsGenerating(true);

    const coachMsg: EvolutionChatMessage = {
      id: `msg-${Date.now()}-coach`,
      role: "coach",
      text: planText,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...chatHistory, coachMsg];
    setChatHistory(nextHistory);
    if (!customPrompt) setChatInput("");

    try {
      const response = await fetch("/api/athlete-evolution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          athlete,
          baselineTests,
          baselineZones,
          coachingPlan: planText,
          chatHistory: nextHistory,
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || t("ssAiEvoFailedError"));
      }

      const aiMsg: EvolutionChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: "ai",
        text: data.coachReply,
        timestamp: new Date().toISOString(),
      };

      setProjections(data.projections || []);
      setWorkPlan(data.workPlan || []);
      setMotivationNote(data.motivationNote || "");
      setChatHistory([...nextHistory, aiMsg]);
      setSelectedHorizon(6);
      setHasUnsavedChanges(true);
      setSaveSuccess(false);
    } catch (err: any) {
      setAiError(err?.message || t("ssAiEvoFailedError"));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToProfile = async () => {
    if (!onSaveAthlete || isSaving) return;
    setIsSaving(true);
    try {
      const evolutionProfile: AthleteEvolutionProfile = {
        baselineTests,
        baselineZones,
        projections,
        workPlan,
        motivationNote,
        chatHistory,
        lastUpdated: new Date().toISOString(),
      };

      await onSaveAthlete({
        ...athlete,
        evolutionProfile,
        updatedAt: new Date().toISOString(),
      });

      setHasUnsavedChanges(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const strategyPresets = [
    L({
      en: "Explosive speed & plyometric program 3x/week paired with pre-match cognitive composure drills",
      ar: "برنامج تطوير السرعة الانفجارية (بليومترك + مقاومة خفيفة) 3 مرات أسبوعياً مع تدريبات تركيز ذهني قبل المنافسات",
      fr: "Programme vitesse explosive & pliométrie 3x/semaine avec exercices de sang-froid cognitif",
      es: "Programa de velocidad explosiva y pliometría 3x/semana con ejercicios cognitivos previos",
    }),
    L({
      en: "Aerobic HIIT conditioning & high-pressure ball mastery and passing accuracy plan",
      ar: "خطة رفع التحمل القلبي (HIIT + Yo-Yo) مع تحسين دقة التمرير والتحكم بالكرة تحت ضغط الخصم",
      fr: "Plan cardio HIIT & Yo-Yo combiné à la maîtrise de balle et précision de passes sous pression",
      es: "Plan de resistencia HIIT + Yo-Yo con control de balón y precisión de pase bajo presión",
    }),
    L({
      en: "Full-body athletic strength, core stability, and injury-prevention LTAD roadmap",
      ar: "برنامج بناء القوة العضلية الشاملة وتوازن الجذع للوقاية من الإصابات وزيادة الجاهزية الاحترافية",
      fr: "Programme complet de force athlétique, gainage et prévention des blessures",
      es: "Hoja de ruta de fuerza integral, estabilidad del core y prevención de lesiones",
    }),
  ];

  const zoneMetaMap = useMemo(() => {
    const map: Record<string, (typeof BODY_ZONE_META)[number]> = {};
    BODY_ZONE_META.forEach((z) => {
      map[z.key] = z;
    });
    return map;
  }, []);

  const formatHorizonLabel = (m: 0 | EvolutionHorizonMonths) => {
    if (m === 0) {
      return L({
        en: "Baseline (Now)",
        ar: "الحالي (الأساس)",
        fr: "Base (Maintenant)",
        es: "Base (Ahora)",
      });
    }
    if (m < 12) return `${formatNumber(m)} ${t("ssMonthsShortUnit")}`;
    if (m === 12) {
      return L({
        en: "12 Mo (1 Yr)",
        ar: "12 شهر (سنة)",
        fr: "12 Mois (1 An)",
        es: "12 Meses (1 Año)",
      });
    }
    if (m === 18) return `${formatNumber(18)} ${t("ssMonthsShortUnit")}`;
    const yrs = m / 12;
    return `${formatNumber(m)} ${t("ssMonthsShortUnit")} (${t("ssYearsShortUnit", { yrs: formatNumber(yrs) })})`;
  };

  return (
    <div className="space-y-6" id="athlete-evolution-twin">
      {/* Top Action & Timeline Bar */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <span>{t("ssEvoEngineTitle")}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">{t("ssEvoEngineSub")}</p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {projections.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (!isPlayingTimeline && selectedHorizon === 120) {
                    setSelectedHorizon(0);
                  }
                  setIsPlayingTimeline((v) => !v);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                  isPlayingTimeline
                    ? "bg-amber-50 text-amber-800 border-amber-300"
                    : "bg-slate-900 text-white border-slate-900 hover:bg-slate-800"
                }`}
              >
                {isPlayingTimeline ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>{t("ssPauseTimeline")}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>{t("ssPlayEvolution")}</span>
                  </>
                )}
              </button>
            )}

            {canManage && onSaveAthlete && (
              <button
                type="button"
                onClick={handleSaveToProfile}
                disabled={isSaving}
                className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  saveSuccess
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                    : hasUnsavedChanges
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-800"
                }`}
              >
                {isSaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : saveSuccess ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>{saveSuccess ? t("ssSavedToProfile") : t("ssSaveToProfile")}</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive 8-Stop Horizon Scrubber */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
            <span>{t("ssSelectHorizonLabel")}</span>
            {projections.length === 0 && (
              <span className="text-amber-700">{t("ssUnlockHorizonsHint")}</span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {TIMELINE_STOPS.map((stop) => {
              const isBaseline = stop === 0;
              const hasData = isBaseline || projections.some((p) => p.months === stop);
              const isSelected = selectedHorizon === stop;

              return (
                <button
                  key={stop}
                  type="button"
                  disabled={!hasData}
                  onClick={() => {
                    setIsPlayingTimeline(false);
                    setSelectedHorizon(stop);
                  }}
                  className={`px-2.5 py-2.5 rounded-xl text-xs font-bold border transition-all text-center tabular-nums ${
                    isSelected
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                      : hasData
                      ? "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200 cursor-pointer"
                      : "bg-slate-50/50 text-slate-300 border-slate-100 cursor-not-allowed"
                  }`}
                >
                  <span className="block font-black">
                    {isBaseline ? t("ssNowWord") : formatNumber(stop)}
                  </span>
                  <span className="text-[10px] opacity-85 font-medium block">
                    {isBaseline
                      ? t("ssBaselineSmall")
                      : stop >= 24
                      ? t("ssYearsShortUnit", { yrs: formatNumber(stop / 12) })
                      : t("ssMonthsShortUnit")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Segmented Anatomical Body Visualization */}
      <AthleteBodyDiagram
        baselineZones={baselineZones}
        projectedZones={activeProjection ? activeProjection.zones : null}
        selectedHorizonMonths={selectedHorizon}
        selectedZone={selectedZone}
        onSelectZone={setSelectedZone}
        athleteName={athlete.fullName}
      />

      {/* Horizon Milestone Banner (When viewing a future horizon) */}
      {activeProjection && (
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-black text-emerald-800 uppercase tracking-wider">
              {formatHorizonLabel(activeProjection.months)} — {activeProjection.phaseTitle}
            </span>
            <p className="text-xs sm:text-sm font-bold text-slate-900">
              {activeProjection.keyMilestone}
            </p>
          </div>
          <div className="text-end shrink-0 tabular-nums">
            <span className="text-[10px] text-emerald-700 font-bold block">
              {t("ssProjectedReadinessLabel")}
            </span>
            <span className="text-2xl font-black font-mono text-emerald-700">
              {activeProjection.metrics.overallReadiness}%
            </span>
          </div>
        </div>
      )}

      {/* 6 Performance KPI Comparison Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          {
            label: t("ssKpi30mSprint"),
            base: `${baselineMetrics.sprint30mSec.toFixed(2)}s`,
            curr: `${activeMetrics.sprint30mSec.toFixed(2)}s`,
            delta: Number(
              (activeMetrics.sprint30mSec - baselineMetrics.sprint30mSec).toFixed(2)
            ),
            lowerIsBetter: true,
            suffix: "s",
          },
          {
            label: t("ssKpiVerticalJump"),
            base: `${baselineMetrics.verticalJumpCm}cm`,
            curr: `${activeMetrics.verticalJumpCm}cm`,
            delta: Math.round(
              activeMetrics.verticalJumpCm - baselineMetrics.verticalJumpCm
            ),
            lowerIsBetter: false,
            suffix: "cm",
          },
          {
            label: t("ssKpiPassingAcc"),
            base: `${baselineMetrics.passingAccuracyPct}%`,
            curr: `${activeMetrics.passingAccuracyPct}%`,
            delta: Math.round(
              activeMetrics.passingAccuracyPct - baselineMetrics.passingAccuracyPct
            ),
            lowerIsBetter: false,
            suffix: "%",
          },
          {
            label: t("ssKpiBeepYoYo"),
            base: `${baselineMetrics.beepTestLevel}`,
            curr: `${activeMetrics.beepTestLevel.toFixed(1)}`,
            delta: Number(
              (activeMetrics.beepTestLevel - baselineMetrics.beepTestLevel).toFixed(1)
            ),
            lowerIsBetter: false,
            suffix: "",
          },
          {
            label: t("ssKpiMentalFocus"),
            base: `${baselineMetrics.focusScore}/10`,
            curr: `${activeMetrics.focusScore.toFixed(1)}/10`,
            delta: Number(
              (activeMetrics.focusScore - baselineMetrics.focusScore).toFixed(1)
            ),
            lowerIsBetter: false,
            suffix: "",
          },
          {
            label: t("ssKpiOverallReadiness"),
            base: `${baselineMetrics.overallReadiness}%`,
            curr: `${activeMetrics.overallReadiness}%`,
            delta: Math.round(
              activeMetrics.overallReadiness - baselineMetrics.overallReadiness
            ),
            lowerIsBetter: false,
            suffix: "%",
          },
        ].map((kpi) => {
          const isImproved = kpi.lowerIsBetter ? kpi.delta < 0 : kpi.delta > 0;
          const showDelta = activeProjection !== null && kpi.delta !== 0;

          return (
            <div
              key={kpi.label}
              className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-1 tabular-nums"
            >
              <span className="text-[11px] font-bold text-slate-500 block">
                {kpi.label}
              </span>
              <div className="flex items-baseline justify-between gap-1">
                <span className="text-lg font-black font-mono text-slate-900">
                  {kpi.curr}
                </span>
                {showDelta && (
                  <span
                    className={`text-[11px] font-mono font-bold ${
                      isImproved ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {kpi.delta > 0 ? `+${kpi.delta}` : kpi.delta}
                    {kpi.suffix}
                  </span>
                )}
              </div>
              {activeProjection && (
                <span className="text-[10px] font-mono text-slate-400 block">
                  {L({
                    en: `Base: ${kpi.base}`,
                    ar: `الأساس: ${kpi.base}`,
                    fr: `Base : ${kpi.base}`,
                    es: `Base: ${kpi.base}`,
                  })}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Interactive Coach Studio (Baseline Tests vs AI Coaching Chat) — Coaches & Admins Only */}
      {canManage ? (
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
        {/* Clean 2-Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50/70 p-2 gap-2">
          <button
            type="button"
            onClick={() => setStudioTab("baseline")}
            className={`flex-1 py-2.5 px-4 rounded-2xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              studioTab === "baseline"
                ? "bg-white text-slate-900 shadow-xs border border-slate-200"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Dumbbell className="w-4 h-4 text-emerald-600" />
            <span>{t("ssStudioTabBaseline")}</span>
          </button>

          <button
            type="button"
            onClick={() => setStudioTab("chat")}
            className={`flex-1 py-2.5 px-4 rounded-2xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              studioTab === "chat"
                ? "bg-white text-slate-900 shadow-xs border border-slate-200"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <MessageSquare className="w-4 h-4 text-emerald-600" />
            <span>{t("ssStudioTabAiChat")}</span>
          </button>
        </div>

        {/* TAB 1: BASELINE TEST INPUTS */}
        {studioTab === "baseline" && (
          <div className="p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  {t("ssInitialTestResultsTitle")}
                </h3>
                <p className="text-xs text-slate-500">
                  {t("ssInitialTestResultsSub")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetFromAssessment}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t("ssSyncLatestAssessmentBtn")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStudioTab("chat")}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t("ssNextAiChatBtn")}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Physical Tests Column */}
              <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-4">
                <h4 className="text-xs font-black text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2.5">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  <span>{t("ssPhysicalMetricsHeading")}</span>
                </h4>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>{t("ssSprint30mInput")}</span>
                      <span className="font-mono text-emerald-700">
                        {baselineTests.sprint30mSec}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min={3.5}
                      max={5.5}
                      step={0.01}
                      value={baselineTests.sprint30mSec}
                      onChange={(e) =>
                        handleTestChange("sprint30mSec", Number(e.target.value))
                      }
                      className="w-full accent-emerald-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>{L({ en: "Vertical Jump (cm)", ar: "الوثب العمودي (سم)", fr: "Saut Vertical (cm)", es: "Salto Vertical (cm)" })}</span>
                      <span className="font-mono text-emerald-700">
                        {baselineTests.verticalJumpCm} cm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={25}
                      max={80}
                      step={1}
                      value={baselineTests.verticalJumpCm}
                      onChange={(e) =>
                        handleTestChange("verticalJumpCm", Number(e.target.value))
                      }
                      className="w-full accent-emerald-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>
                        {L({ en: "Yo-Yo / Beep Level", ar: "تحمل Yo-Yo / Beep Test", fr: "Niveau Yo-Yo / Beep", es: "Nivel Yo-Yo / Beep" })}
                      </span>
                      <span className="font-mono text-emerald-700">
                        {baselineTests.beepTestLevel}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={15}
                      step={0.1}
                      value={baselineTests.beepTestLevel}
                      onChange={(e) =>
                        handleTestChange("beepTestLevel", Number(e.target.value))
                      }
                      className="w-full accent-emerald-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>
                        {L({ en: "T-Test Agility (sec)", ar: "رشاقة T-Test (ثانية)", fr: "Agilité T-Test (sec)", es: "Agilidad T-Test (seg)" })}
                      </span>
                      <span className="font-mono text-emerald-700">
                        {baselineTests.agilityTTestSec}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min={8.2}
                      max={12.5}
                      step={0.05}
                      value={baselineTests.agilityTTestSec}
                      onChange={(e) =>
                        handleTestChange("agilityTTestSec", Number(e.target.value))
                      }
                      className="w-full accent-emerald-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        {t("ssPushupsRepsLabel")}
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={80}
                        value={baselineTests.upperBodyPushups}
                        onChange={(e) =>
                          handleTestChange("upperBodyPushups", Number(e.target.value))
                        }
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        {t("ssSleepAvgHrsLabel")}
                      </label>
                      <input
                        type="number"
                        min={4}
                        max={11}
                        step={0.1}
                        value={baselineTests.sleepHoursAvg}
                        onChange={(e) =>
                          handleTestChange("sleepHoursAvg", Number(e.target.value))
                        }
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-white font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Technical Tests Column */}
              <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-4">
                <h4 className="text-xs font-black text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2.5">
                  <Target className="w-4 h-4 text-sky-600" />
                  <span>{t("ssTechnicalMetricsHeading")}</span>
                </h4>

                <div className="space-y-4 text-xs">
                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>{L({ en: "Ball Control (1-10)", ar: "التحكم بالكرة (1-10)", fr: "Contrôle de Balle (1-10)", es: "Control de Balón (1-10)" })}</span>
                      <span className="font-mono text-sky-700">
                        {baselineTests.ballControl}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={0.1}
                      value={baselineTests.ballControl}
                      onChange={(e) =>
                        handleTestChange("ballControl", Number(e.target.value))
                      }
                      className="w-full accent-sky-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>{t("ssPassingAccInput")}</span>
                      <span className="font-mono text-sky-700">
                        {baselineTests.passingAccuracyPct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={40}
                      max={99}
                      step={1}
                      value={baselineTests.passingAccuracyPct}
                      onChange={(e) =>
                        handleTestChange("passingAccuracyPct", Number(e.target.value))
                      }
                      className="w-full accent-sky-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>{t("ssTacticalDiscInput")}</span>
                      <span className="font-mono text-sky-700">
                        {baselineTests.tacticalDiscipline}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={0.1}
                      value={baselineTests.tacticalDiscipline}
                      onChange={(e) =>
                        handleTestChange("tacticalDiscipline", Number(e.target.value))
                      }
                      className="w-full accent-sky-600"
                    />
                  </div>
                </div>
              </div>

              {/* Mental Tests Column */}
              <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-4">
                <h4 className="text-xs font-black text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2.5">
                  <Brain className="w-4 h-4 text-amber-600" />
                  <span>{t("ssMentalMetricsHeading")}</span>
                </h4>

                <div className="space-y-4 text-xs">
                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>{t("ssFocusUnderPressureInput")}</span>
                      <span className="font-mono text-amber-700">
                        {baselineTests.focusUnderPressure}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={0.1}
                      value={baselineTests.focusUnderPressure}
                      onChange={(e) =>
                        handleTestChange("focusUnderPressure", Number(e.target.value))
                      }
                      className="w-full accent-amber-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>
                        {L({ en: "Decision Speed (1-10)", ar: "سرعة اتخاذ القرار (1-10)", fr: "Vitesse de Décision (1-10)", es: "Velocidad de Decisión (1-10)" })}
                      </span>
                      <span className="font-mono text-amber-700">
                        {baselineTests.decisionSpeed}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={0.1}
                      value={baselineTests.decisionSpeed}
                      onChange={(e) =>
                        handleTestChange("decisionSpeed", Number(e.target.value))
                      }
                      className="w-full accent-amber-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>
                        {L({ en: "Mental Resilience (1-10)", ar: "الصلابة الذهنية (1-10)", fr: "Résilience Mentale (1-10)", es: "Resiliencia Mental (1-10)" })}
                      </span>
                      <span className="font-mono text-amber-700">
                        {baselineTests.mentalResilience}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={0.1}
                      value={baselineTests.mentalResilience}
                      onChange={(e) =>
                        handleTestChange("mentalResilience", Number(e.target.value))
                      }
                      className="w-full accent-amber-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AI COACHING CHAT & ACTION PLAN */}
        {studioTab === "chat" && (
          <div className="p-5 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Chat Thread & Prompt Composer */}
              <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900">
                      {t("ssAiCoachingChatHeading")}
                    </h3>
                    <span className="text-[11px] font-bold text-slate-400">
                      {t("ssSevenHorizonsLabel")}
                    </span>
                  </div>

                  {/* Quick Strategy Starters */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-500 block">
                      {t("ssQuickStartMethodologies")}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {strategyPresets.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSendCoachingPlan(preset)}
                          disabled={isGenerating}
                          className="text-start text-[11px] font-semibold px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-900 transition-all cursor-pointer disabled:opacity-50"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Error Banner */}
                  {aiError && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                      <span>{aiError}</span>
                    </div>
                  )}

                  {/* Chat Messages Feed */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 max-h-[340px] overflow-y-auto">
                    {chatHistory.length === 0 ? (
                      <div className="text-center py-8 space-y-2">
                        <Sparkles className="w-7 h-7 text-emerald-500 mx-auto" />
                        <p className="text-xs font-bold text-slate-700">
                          {t("ssEmptyAiChatTitle")}
                        </p>
                        <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                          {t("ssEmptyAiChatDesc")}
                        </p>
                      </div>
                    ) : (
                      chatHistory.map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                            msg.role === "coach"
                              ? "bg-slate-900 text-white ms-6"
                              : "bg-white border border-slate-200 text-slate-800 me-6"
                          }`}
                        >
                          <span
                            className={`text-[10px] font-black block mb-1 ${
                              msg.role === "coach" ? "text-emerald-400" : "text-emerald-700"
                            }`}
                          >
                            {msg.role === "coach"
                              ? t("ssCoachPlanAuthor")
                              : t("ssAiScientistAuthor")}
                          </span>
                          <p className="whitespace-pre-line">{msg.text}</p>
                        </div>
                      ))
                    )}

                    {isGenerating && (
                      <div className="p-3.5 rounded-2xl bg-white border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 me-6">
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                        <span>{t("ssComputingProjections")}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Chat Input Composer */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendCoachingPlan();
                  }}
                  className="flex items-end gap-2"
                >
                  <textarea
                    rows={2}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={t("ssChatInputPlaceholder")}
                    className="flex-1 px-3.5 py-2.5 border border-slate-200 rounded-2xl text-xs font-medium focus:border-emerald-500 focus:outline-hidden resize-none bg-white"
                  />
                  <button
                    type="submit"
                    disabled={isGenerating || !chatInput.trim()}
                    className="px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                  >
                    {isGenerating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span>{t("ssProjectBtn")}</span>
                  </button>
                </form>
              </div>

              {/* Actionable Weekly Training Plan & Motivation Brief */}
              <div className="lg:col-span-5 space-y-4">
                {/* Athlete Motivation Brief */}
                <div className="bg-gradient-to-br from-[#071324] to-[#0B2545] text-white rounded-2xl p-4 sm:p-5 space-y-2 border border-slate-800">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-black">
                    <Flame className="w-4 h-4" />
                    <span>{t("ssMotivationBriefTitle")}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                    {motivationNote || t("ssMotivationEmptyFallback")}
                  </p>
                </div>

                {/* Actionable Work Plan Drills */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      <span>{t("ssActionableWorkPlanTitle")}</span>
                    </h4>
                  </div>

                  {workPlan.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">
                      {t("ssWorkPlanEmpty")}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {workPlan.map((item, idx) => {
                        const zoneMeta = zoneMetaMap[item.targetZone];
                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              if (zoneMeta) setSelectedZone(zoneMeta.key);
                            }}
                            className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5 cursor-pointer hover:border-emerald-300 transition-all"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-black text-slate-900">
                                {item.drillTitle}
                              </span>
                              <span className="text-[10px] font-mono font-bold text-slate-500 shrink-0">
                                {item.frequency}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span
                                className="font-bold flex items-center gap-1.5"
                                style={{ color: zoneMeta?.color || "#059669" }}
                              >
                                <span
                                  className="w-2 h-2 rounded-full"
                                  style={{
                                    backgroundColor: zoneMeta?.color || "#059669",
                                  }}
                                />
                                {zoneMeta
                                  ? getBodyZoneLabel(zoneMeta, language)
                                  : item.targetZone}
                              </span>
                              <span className="text-slate-600 font-medium text-end">
                                {item.expectedImpact}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      ) : (motivationNote || workPlan.length > 0) ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-5">
          {motivationNote && (
            <div className={`${workPlan.length > 0 ? "lg:col-span-5" : "lg:col-span-12"} bg-gradient-to-br from-[#071324] to-[#0B2545] text-white rounded-2xl p-4 sm:p-5 space-y-2 border border-slate-800`}>
              <div className="flex items-center gap-2 text-amber-400 text-xs font-black">
                <Flame className="w-4 h-4" />
                <span>{t("ssMotivationBriefTitle")}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                {motivationNote}
              </p>
            </div>
          )}
          {workPlan.length > 0 && (
            <div className={`${motivationNote ? "lg:col-span-7" : "lg:col-span-12"} bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3`}>
              <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>{t("ssActionableWorkPlanTitle")}</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {workPlan.map((item, idx) => {
                  const zoneMeta = zoneMetaMap[item.targetZone];
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        if (zoneMeta) setSelectedZone(zoneMeta.key);
                      }}
                      className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5 cursor-pointer hover:border-emerald-300 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-black text-slate-900">
                          {item.drillTitle}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-slate-500 shrink-0">
                          {item.frequency}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span
                          className="font-bold flex items-center gap-1.5"
                          style={{ color: zoneMeta?.color || "#059669" }}
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{
                              backgroundColor: zoneMeta?.color || "#059669",
                            }}
                          />
                          {zoneMeta
                            ? getBodyZoneLabel(zoneMeta, language)
                            : item.targetZone}
                        </span>
                        <span className="text-slate-600 font-medium text-end">
                          {item.expectedImpact}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
