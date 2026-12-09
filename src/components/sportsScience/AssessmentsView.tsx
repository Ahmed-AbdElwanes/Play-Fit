import React, { useState, useMemo } from "react";
import { 
  Award, 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  CheckCircle2, 
  FileText, 
  Activity, 
  TrendingUp, 
  Zap, 
  HeartPulse, 
  Dumbbell, 
  Brain, 
  Trash2, 
  Eye, 
  X,
  Share2,
  Sparkles,
  Loader2,
  AlertCircle,
  PenLine,
  SlidersHorizontal,
  ArrowRight,
  RotateCcw,
  GitCompareArrows,
  Printer,
  Target,
  Wind,
  Gauge,
  ArrowUpRight,
  ArrowDownRight,
  Copy
} from "lucide-react";
import { 
  SportsScienceAthlete, 
  SportsScienceAssessment 
} from "../../types/sportsScience";
import { useLanguage } from "../../i18n";
import AthletePerformanceInfographic from "./AthletePerformanceInfographic";
import {
  buildAssessmentInsights,
  calculateScientificAssessment,
  computeMetricDelta,
  getPerformanceTier,
} from "../../services/sportsScienceScoring";
import {
  AssessmentCompareModal,
  AssessmentReportModal,
} from "./AssessmentAnalyticsModals";

interface Props {
  assessments: SportsScienceAssessment[];
  athletes: SportsScienceAthlete[];
  onSaveAssessment: (assessment: SportsScienceAssessment) => void;
  onDeleteAssessment: (id: string) => void;
  canManage: boolean;
  selectedAthleteForAssessment?: SportsScienceAthlete | null;
  onClearSelectedAthlete?: () => void;
}

interface ParsedDetectedItem {
  pillar: "physical" | "technical" | "mental" | "nutrition";
  label: string;
  valueText: string;
}

interface ParsedAssessmentApiResponse {
  physical?: {
    sprint30mSec?: number | null;
    verticalJumpCm?: number | null;
    beepTestLevel?: number | null;
    agilityTTestSec?: number | null;
    flexibilityCm?: number | null;
    endurancePushups?: number | null;
  };
  technical?: {
    ballControl?: number | null;
    passingAccuracyPct?: number | null;
    decisionMakingSpeed?: number | null;
    tacticalDiscipline?: number | null;
  };
  mental?: {
    focusUnderPressure?: number | null;
    resilience?: number | null;
    leadershipCommunication?: number | null;
  };
  nutritionRecovery?: {
    sleepHoursAvg?: number | null;
    hydrationScore?: number | null;
    recoveryAdherence?: number | null;
  };
  sectionNotes?: {
    physical?: string[];
    technical?: string[];
    mental?: string[];
    nutritionRecovery?: string[];
  };
  detectedItems?: ParsedDetectedItem[];
  summaryNote?: string;
}

interface ParsedPreviewState {
  sectionNotes: {
    physical: string[];
    technical: string[];
    mental: string[];
    nutritionRecovery: string[];
  };
  detectedItems: ParsedDetectedItem[];
  summaryNote: string;
  updatedFieldKeys: string[];
  updatedPillars: Record<"physical" | "technical" | "mental" | "nutrition", number>;
}

export default function AssessmentsView({
  assessments,
  athletes,
  onSaveAssessment,
  onDeleteAssessment,
  canManage,
  selectedAthleteForAssessment,
  onClearSelectedAthlete
}: Props) {
  const { t, L, language, formatNumber } = useLanguage();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterAthlete, setFilterAthlete] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [entryMode, setEntryMode] = useState<"structured" | "manual_text">("structured");
  const [activeTabPillar, setActiveTabPillar] = useState<"physical" | "technical" | "mental" | "nutrition">("physical");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showInfographic, setShowInfographic] = useState(true);
  const [editingAssessmentId, setEditingAssessmentId] = useState<string | null>(null);
  const [reportModalAsm, setReportModalAsm] = useState<SportsScienceAssessment | null>(null);
  const [compareState, setCompareState] = useState<{
    current: SportsScienceAssessment;
    baseline: SportsScienceAssessment;
  } | null>(null);

  // Manual Written Field Test Entry + AI Auto-Sort State
  const [rawFieldReport, setRawFieldReport] = useState("");
  const [isParsingReport, setIsParsingReport] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<ParsedPreviewState | null>(null);

  // Form State for New Assessment
  const [targetAthleteId, setTargetAthleteId] = useState(selectedAthleteForAssessment?.id || athletes[0]?.id || "");
  const [evaluatorName, setEvaluatorName] = useState("ك. أيمن علي محمود");
  const [evaluatorRole, setEvaluatorRole] = useState("Head of Sports Science & Performance");
  const [assessmentDate, setAssessmentDate] = useState(new Date().toISOString().slice(0, 10));

  // Pillar 1: Physical (Max 30)
  const [physSprint30m, setPhysSprint30m] = useState<number>(4.05);
  const [physBeepLevel, setPhysBeepLevel] = useState<number>(13.0);
  const [physJumpCm, setPhysJumpCm] = useState<number>(48.0);
  const [physAgilitySec, setPhysAgilitySec] = useState<number>(9.5);
  const [physFlexCm, setPhysFlexCm] = useState<number>(8.0);
  const [physPushups, setPhysPushups] = useState<number>(40);

  // Pillar 2: Technical (Max 30)
  const [techBallControl, setTechBallControl] = useState<number>(9.0);
  const [techPassingAcc, setTechPassingAcc] = useState<number>(90);
  const [techDecisionSpeed, setTechDecisionSpeed] = useState<number>(8.5);
  const [techTacticalDisc, setTechTacticalDisc] = useState<number>(8.5);

  // Pillar 3: Mental (Max 20)
  const [mentalFocus, setMentalFocus] = useState<number>(8.5);
  const [mentalResilience, setMentalResilience] = useState<number>(8.5);
  const [mentalLeadership, setMentalLeadership] = useState<number>(8.0);

  // Pillar 4: Nutrition & Recovery (Max 20)
  const [nutriSleep, setNutriSleep] = useState<number>(8.2);
  const [nutriHydration, setNutriHydration] = useState<number>(9.0);
  const [nutriRecoveryAdh, setNutriRecoveryAdh] = useState<number>(8.5);

  const [assessmentNotes, setAssessmentNotes] = useState("");

  // Handle selected athlete passed in from another view
  React.useEffect(() => {
    if (selectedAthleteForAssessment) {
      setTargetAthleteId(selectedAthleteForAssessment.id);
      setIsModalOpen(true);
    }
  }, [selectedAthleteForAssessment]);

  const selectedAthleteObjForCalc = useMemo(
    () => athletes.find((a) => a.id === targetAthleteId) || athletes[0] || null,
    [athletes, targetAthleteId]
  );

  // Continuous, Age- & Sex-Calibrated Scientific Scoring Engine
  const calculatedScores = useMemo(
    () =>
      calculateScientificAssessment(
        {
          sprint30mSec: physSprint30m,
          jumpCm: physJumpCm,
          beepLevel: physBeepLevel,
          agilityTTestSec: physAgilitySec,
          flexibilityCm: physFlexCm,
          pushups: physPushups,
          ballControl: techBallControl,
          passingAccuracyPct: techPassingAcc,
          decisionSpeed: techDecisionSpeed,
          tacticalDiscipline: techTacticalDisc,
          focusUnderPressure: mentalFocus,
          resilience: mentalResilience,
          leadership: mentalLeadership,
          sleepHoursAvg: nutriSleep,
          hydrationScore: nutriHydration,
          recoveryAdherence: nutriRecoveryAdh,
        },
        selectedAthleteObjForCalc
      ),
    [
      physSprint30m,
      physBeepLevel,
      physJumpCm,
      physAgilitySec,
      physFlexCm,
      physPushups,
      techBallControl,
      techPassingAcc,
      techDecisionSpeed,
      techTacticalDisc,
      mentalFocus,
      mentalResilience,
      mentalLeadership,
      nutriSleep,
      nutriHydration,
      nutriRecoveryAdh,
      selectedAthleteObjForCalc,
    ]
  );

  // Map each athlete's assessments chronologically (newest first) for deltas & comparison
  const assessmentsByAthlete = useMemo(() => {
    const map = new Map<string, SportsScienceAssessment[]>();
    for (const asm of assessments) {
      const list = map.get(asm.athleteId) || [];
      list.push(asm);
      map.set(asm.athleteId, list);
    }
    for (const [key, list] of map.entries()) {
      list.sort((a, b) => (b.assessmentDate || "").localeCompare(a.assessmentDate || ""));
      map.set(key, list);
    }
    return map;
  }, [assessments]);

  const athletesById = useMemo(() => {
    const map = new Map<string, SportsScienceAthlete>();
    for (const a of athletes) map.set(a.id, a);
    return map;
  }, [athletes]);

  const loadAssessmentIntoForm = (asm: SportsScienceAssessment, isEdit: boolean) => {
    setEditingAssessmentId(isEdit ? asm.id : null);
    setTargetAthleteId(asm.athleteId);
    setEvaluatorName(asm.evaluatorName || "ك. أيمن علي محمود");
    setEvaluatorRole(asm.evaluatorRole || "Head of Sports Science & Performance");
    setAssessmentDate(isEdit ? asm.assessmentDate : new Date().toISOString().slice(0, 10));
    const p = asm.pillarMetrics?.physical || {};
    const tech = asm.pillarMetrics?.technical || {};
    const m = asm.pillarMetrics?.mental || {};
    const n = asm.pillarMetrics?.nutritionRecovery || {};
    if (typeof p.sprint30mSec === "number") setPhysSprint30m(p.sprint30mSec);
    if (typeof p.beepTestLevel === "number") setPhysBeepLevel(p.beepTestLevel);
    if (typeof p.verticalJumpCm === "number") setPhysJumpCm(p.verticalJumpCm);
    if (typeof p.agilityTTestSec === "number") setPhysAgilitySec(p.agilityTTestSec);
    if (typeof p.flexibilityCm === "number") setPhysFlexCm(p.flexibilityCm);
    if (typeof p.endurancePushups === "number") setPhysPushups(p.endurancePushups);
    if (typeof tech.ballControl === "number") setTechBallControl(tech.ballControl);
    if (typeof tech.passingAccuracyPct === "number") setTechPassingAcc(tech.passingAccuracyPct);
    if (typeof tech.decisionMakingSpeed === "number") setTechDecisionSpeed(tech.decisionMakingSpeed);
    if (typeof tech.tacticalDiscipline === "number") setTechTacticalDisc(tech.tacticalDiscipline);
    if (typeof m.focusUnderPressure === "number") setMentalFocus(m.focusUnderPressure);
    if (typeof m.resilience === "number") setMentalResilience(m.resilience);
    if (typeof m.leadershipCommunication === "number") setMentalLeadership(m.leadershipCommunication);
    if (typeof n.sleepHoursAvg === "number") setNutriSleep(n.sleepHoursAvg);
    if (typeof n.hydrationScore === "number") setNutriHydration(n.hydrationScore);
    if (typeof n.recoveryAdherence === "number") setNutriRecoveryAdh(n.recoveryAdherence);
    setAssessmentNotes(isEdit ? asm.notes || "" : "");
  };

  // Filtered assessments
  const filtered = useMemo(() => {
    return assessments.filter(a => {
      const matchesSearch = 
        a.athleteName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.evaluatorName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesAthlete = filterAthlete === "all" || a.athleteId === filterAthlete;
      return matchesSearch && matchesAthlete;
    });
  }, [assessments, searchTerm, filterAthlete]);

  const handleCreateAssessmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const athlete = athletes.find(a => a.id === targetAthleteId) || athletes[0];
    if (!athlete) return;

    const existingAsm = editingAssessmentId
      ? assessments.find((a) => a.id === editingAssessmentId)
      : undefined;

    const newAssessment: SportsScienceAssessment = {
      id: existingAsm ? existingAsm.id : `asm-${Date.now()}`,
      athleteId: athlete.id,
      athleteName: athlete.fullName,
      assessmentDate,
      evaluatorId: existingAsm?.evaluatorId || "coach-ayman",
      evaluatorName,
      evaluatorRole,
      physicalScore: calculatedScores.physical,
      technicalScore: calculatedScores.technical,
      mentalScore: calculatedScores.mental,
      nutritionRecoveryScore: calculatedScores.nutrition,
      totalScore: calculatedScores.total,
      readinessScore: calculatedScores.readinessPct,
      readinessLevel: calculatedScores.level,
      pillarMetrics: {
        physical: {
          sprint30mSec: physSprint30m,
          beepTestLevel: physBeepLevel,
          verticalJumpCm: physJumpCm,
          agilityTTestSec: physAgilitySec,
          flexibilityCm: physFlexCm,
          endurancePushups: physPushups,
          vo2MaxEstimate: calculatedScores.vo2Max ?? undefined,
        },
        technical: {
          ballControl: techBallControl,
          passingAccuracyPct: techPassingAcc,
          decisionMakingSpeed: techDecisionSpeed,
          tacticalDiscipline: techTacticalDisc
        },
        mental: {
          focusUnderPressure: mentalFocus,
          resilience: mentalResilience,
          leadershipCommunication: mentalLeadership
        },
        nutritionRecovery: {
          sleepHoursAvg: nutriSleep,
          hydrationScore: nutriHydration,
          recoveryAdherence: nutriRecoveryAdh
        }
      },
      notes: assessmentNotes || t("ssDefaultEvaluatorNote"),
      status: "verified",
      isPublishedToProfile: true,
      createdAt: existingAsm?.createdAt || new Date().toISOString()
    };

    onSaveAssessment(newAssessment);
    setIsModalOpen(false);
    setEditingAssessmentId(null);
    setRawFieldReport("");
    setParsedPreview(null);
    setParseError(null);
    setAssessmentNotes("");
    if (onClearSelectedAthlete) onClearSelectedAthlete();
  };

  const sampleFieldReport = useMemo(
    () =>
      L({
        en: "Field test notes:\n- 30m sprint: 3.98 sec, vertical jump CMJ 52 cm, Beep test level 13.4, T-test agility 9.35 sec, sit-and-reach flexibility 11 cm, push-ups 44 reps.\n- Strong first touch and ball control (9.2/10), passing accuracy around 91%, fast decision making (8.8/10), tactical positioning 8.6/10.\n- Very calm under pressing (9/10), bounces back fast after mistakes (8.7/10), communicates clearly with defenders (8.4/10).\n- Sleeps about 8.5 hours/night, hydration discipline 9/10, recovery stretching routine 8.5/10.\n- Extra note: Slight hamstring tightness after final sprint; recommend extra mobility warm-up.",
        ar: "نتائج اختبارات الملعب اليوم:\n- سبرنت 30 متر: 3.98 ثانية، الوثب العمودي 52 سم، اختبار البيب مستوى 13.4، رشاقة T-test 9.35 ثانية، مرونة 11 سم، ضغط 44 عدة.\n- كنترول واستلام الكرة ممتاز 9.2 من 10، دقة التمرير 91%، سرعة اتخاذ القرار 8.8، الالتزام التكتيكي 8.6.\n- تركيز عالي تحت الضغط 9 من 10، مرونة ذهنية وتجاوز الأخطاء بسرعة 8.7، تواصل وقيادة داخل الملعب 8.4.\n- متوسط النوم 8.5 ساعة يومياً، شرب المياه والترطيب 9 من 10، الالتزام بالاستشفاء والإطالات 8.5.\n- ملاحظة إضافية: شد بسيط في الخلفية بعد آخر سبرنت، يُنصح بزيادة إطالات الإحماء.",
        fr: "Notes des tests sur le terrain :\n- Sprint 30m : 3.98 s, saut vertical CMJ 52 cm, test Beep palier 13.4, agilité T-test 9.35 s, souplesse 11 cm, pompes 44.\n- Contrôle de balle 9.2/10, précision de passe 91%, prise de décision 8.8/10, discipline tactique 8.6/10.\n- Concentration sous pression 9/10, résilience 8.7/10, leadership 8.4/10.\n- Sommeil moyen 8.5 h, hydratation 9/10, récupération 8.5/10.\n- Remarque : Légère tension aux ischio-jambiers après le dernier sprint.",
        es: "Notas de pruebas en campo:\n- Sprint 30m: 3.98 s, salto vertical CMJ 52 cm, test Beep nivel 13.4, agilidad T-test 9.35 s, flexibilidad 11 cm, flexiones 44.\n- Control de balón 9.2/10, precisión de pase 91%, toma de decisiones 8.8/10, disciplina táctica 8.6/10.\n- Concentración bajo presión 9/10, resiliencia 8.7/10, liderazgo 8.4/10.\n- Sueño promedio 8.5 h, hidratación 9/10, recuperación 8.5/10.\n- Nota extra: Leve tensión en isquiotibiales tras el último sprint."
      }),
    [L]
  );

  const handleAnalyzeWrittenReport = async () => {
    const trimmed = rawFieldReport.trim();
    if (trimmed.length < 5) {
      setParseError(
        L({
          en: "Please write or paste the player's field test results before analyzing.",
          ar: "يرجى كتابة أو لصق نتائج اختبارات اللاعب أولاً قبل التحليل.",
          fr: "Veuillez saisir ou coller les résultats des tests avant d'analyser.",
          es: "Escribe o pega los resultados de las pruebas antes de analizar."
        })
      );
      return;
    }

    setIsParsingReport(true);
    setParseError(null);

    try {
      const selectedAthleteObj = athletes.find(a => a.id === targetAthleteId) || athletes[0];
      const response = await fetch("/api/parse-assessment-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: trimmed,
          language,
          athlete: selectedAthleteObj
            ? {
                fullName: selectedAthleteObj.fullName,
                sport: selectedAthleteObj.sport,
                position: selectedAthleteObj.position,
                ageGroup: selectedAthleteObj.ageGroup
              }
            : undefined
        })
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          typeof payload?.error === "string" && payload.error
            ? payload.error
            : L({
                en: "Could not analyze the written report. Please try again.",
                ar: "تعذر تحليل التقرير الكتابي حالياً. يرجى المحاولة مرة أخرى.",
                fr: "Impossible d'analyser le rapport écrit. Veuillez réessayer.",
                es: "No se pudo analizar el informe escrito. Inténtalo de nuevo."
              })
        );
      }

      const data = payload as ParsedAssessmentApiResponse;
      const updatedFieldKeys: string[] = [];
      const updatedPillars: Record<"physical" | "technical" | "mental" | "nutrition", number> = {
        physical: 0,
        technical: 0,
        mental: 0,
        nutrition: 0
      };

      const applyNum = (
        val: number | null | undefined,
        setter: (n: number) => void,
        key: string,
        pillar: "physical" | "technical" | "mental" | "nutrition"
      ) => {
        if (typeof val === "number" && Number.isFinite(val)) {
          setter(val);
          updatedFieldKeys.push(key);
          updatedPillars[pillar] += 1;
        }
      };

      // Physical
      applyNum(data.physical?.sprint30mSec, setPhysSprint30m, "sprint30mSec", "physical");
      applyNum(data.physical?.verticalJumpCm, setPhysJumpCm, "verticalJumpCm", "physical");
      applyNum(data.physical?.beepTestLevel, setPhysBeepLevel, "beepTestLevel", "physical");
      applyNum(data.physical?.agilityTTestSec, setPhysAgilitySec, "agilityTTestSec", "physical");
      applyNum(data.physical?.flexibilityCm, setPhysFlexCm, "flexibilityCm", "physical");
      applyNum(data.physical?.endurancePushups, setPhysPushups, "endurancePushups", "physical");

      // Technical
      applyNum(data.technical?.ballControl, setTechBallControl, "ballControl", "technical");
      applyNum(data.technical?.passingAccuracyPct, setTechPassingAcc, "passingAccuracyPct", "technical");
      applyNum(data.technical?.decisionMakingSpeed, setTechDecisionSpeed, "decisionMakingSpeed", "technical");
      applyNum(data.technical?.tacticalDiscipline, setTechTacticalDisc, "tacticalDiscipline", "technical");

      // Mental
      applyNum(data.mental?.focusUnderPressure, setMentalFocus, "focusUnderPressure", "mental");
      applyNum(data.mental?.resilience, setMentalResilience, "resilience", "mental");
      applyNum(data.mental?.leadershipCommunication, setMentalLeadership, "leadershipCommunication", "mental");

      // Nutrition & Recovery
      applyNum(data.nutritionRecovery?.sleepHoursAvg, setNutriSleep, "sleepHoursAvg", "nutrition");
      applyNum(data.nutritionRecovery?.hydrationScore, setNutriHydration, "hydrationScore", "nutrition");
      applyNum(data.nutritionRecovery?.recoveryAdherence, setNutriRecoveryAdh, "recoveryAdherence", "nutrition");

      const sectionNotes = {
        physical: Array.isArray(data.sectionNotes?.physical) ? data.sectionNotes.physical.filter(Boolean) : [],
        technical: Array.isArray(data.sectionNotes?.technical) ? data.sectionNotes.technical.filter(Boolean) : [],
        mental: Array.isArray(data.sectionNotes?.mental) ? data.sectionNotes.mental.filter(Boolean) : [],
        nutritionRecovery: Array.isArray(data.sectionNotes?.nutritionRecovery)
          ? data.sectionNotes.nutritionRecovery.filter(Boolean)
          : []
      };

      const detectedItems = Array.isArray(data.detectedItems) ? data.detectedItems : [];
      const summaryNote = typeof data.summaryNote === "string" ? data.summaryNote.trim() : "";

      // Compose clean categorized evaluator notes from sorted observations
      const noteLines: string[] = [];
      if (summaryNote) noteLines.push(summaryNote);
      if (sectionNotes.physical.length > 0) {
        noteLines.push(`${t("ssPhysicalColumn")}: ${sectionNotes.physical.join(" • ")}`);
      }
      if (sectionNotes.technical.length > 0) {
        noteLines.push(`${t("ssTechnicalColumn")}: ${sectionNotes.technical.join(" • ")}`);
      }
      if (sectionNotes.mental.length > 0) {
        noteLines.push(`${t("ssMentalColumn")}: ${sectionNotes.mental.join(" • ")}`);
      }
      if (sectionNotes.nutritionRecovery.length > 0) {
        noteLines.push(`${t("ssNutritionColumn")}: ${sectionNotes.nutritionRecovery.join(" • ")}`);
      }
      if (noteLines.length > 0) {
        setAssessmentNotes(noteLines.join("\n"));
      }

      setParsedPreview({
        sectionNotes,
        detectedItems,
        summaryNote,
        updatedFieldKeys,
        updatedPillars
      });

      if (
        updatedFieldKeys.length === 0 &&
        detectedItems.length === 0 &&
        noteLines.length === 0
      ) {
        setParseError(
          L({
            en: "No clear assessment metrics were detected in the text. Try adding specific test names or scores.",
            ar: "لم يتم التعرف على قياسات واضحة في النص. جرّب إضافة أسماء الاختبارات والأرقام بشكل أوضح.",
            fr: "Aucune mesure claire n'a été détectée. Essayez d'ajouter des tests ou scores précis.",
            es: "No se detectaron métricas claras. Intenta incluir nombres de pruebas o valores específicos."
          })
        );
      }
    } catch (err) {
      setParseError(
        err instanceof Error
          ? err.message
          : L({
              en: "Unexpected error while analyzing the text.",
              ar: "حدث خطأ غير متوقع أثناء تحليل النص.",
              fr: "Erreur inattendue lors de l'analyse du texte.",
              es: "Error inesperado al analizar el texto."
            })
      );
    } finally {
      setIsParsingReport(false);
    }
  };

  return (
    <div className="space-y-6" id="assessments-view">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">
                {t("ssFourPillarAssessmentsTitle")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("ssFourPillarAssessmentsSub")}
              </p>
            </div>
          </div>

          {canManage && (
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  if (athletes.length > 0 && !targetAthleteId) {
                    setTargetAthleteId(athletes[0].id);
                  }
                  setEditingAssessmentId(null);
                  setEntryMode("manual_text");
                  setParseError(null);
                  setIsModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#03190f] hover:bg-[#064e3b] text-[#bef264] font-bold text-xs transition-all flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {L({
                    en: "Smart Written Entry",
                    ar: "إدخال كتابي ذكي",
                    fr: "Saisie écrite IA",
                    es: "Ingreso escrito IA"
                  })}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (athletes.length > 0 && !targetAthleteId) {
                    setTargetAthleteId(athletes[0].id);
                  }
                  setEditingAssessmentId(null);
                  setEntryMode("structured");
                  setIsModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t("ssNewAssessmentBtn")}</span>
              </button>
            </div>
          )}
        </div>

        {/* Search & Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t("ssSearchAssessmentPlaceholder")}
              className="w-full ps-9 pe-3 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:border-emerald-500 focus:outline-hidden bg-slate-50/50"
            />
          </div>

          <div>
            <select
              value={filterAthlete}
              onChange={(e) => setFilterAthlete(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white focus:border-emerald-500 focus:outline-hidden text-slate-700"
            >
              <option value="all">{t("ssAllAthletes")}</option>
              {athletes.map(a => (
                <option key={a.id} value={a.id}>{a.fullName} ({a.athleteCode})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Live 5-Category Athletic Performance Infographic for Active Athlete (Collapsible) */}
      {(() => {
        const spotlightAthlete =
          (filterAthlete !== "all"
            ? athletes.find((a) => a.id === filterAthlete)
            : athletes.find((a) => a.id === targetAthleteId)) || athletes[0];
        if (!spotlightAthlete) return null;
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => setShowInfographic((prev) => !prev)}
                className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1 rounded-lg transition-colors cursor-pointer"
              >
                {showInfographic
                  ? L({
                      en: "Hide Performance Map",
                      ar: "إخفاء لوحة الأداء البصرية",
                      fr: "Masquer la carte de performance",
                      es: "Ocultar mapa de rendimiento",
                    })
                  : L({
                      en: "Show Performance Map",
                      ar: "إظهار لوحة الأداء البصرية",
                      fr: "Afficher la carte de performance",
                      es: "Mostrar mapa de rendimiento",
                    })}
              </button>
            </div>
            {showInfographic && (
              <AthletePerformanceInfographic
                athlete={spotlightAthlete}
                assessments={assessments}
                athletesList={athletes}
                onSelectAthlete={(id) => {
                  setFilterAthlete(id);
                  setTargetAthleteId(id);
                }}
                onRecordAssessment={
                  canManage
                    ? () => {
                        setTargetAthleteId(spotlightAthlete.id);
                        setEntryMode("structured");
                        setIsModalOpen(true);
                      }
                    : undefined
                }
                compact
              />
            )}
          </div>
        );
      })()}

      {/* Assessments List Table / Cards */}
      <div className="space-y-4">
        {filtered.map((asm) => {
          const athObj = athletesById.get(asm.athleteId);
          const athHistory = assessmentsByAthlete.get(asm.athleteId) || [];
          const idxInHistory = athHistory.findIndex((x) => x.id === asm.id);
          const prevAsm = idxInHistory >= 0 ? athHistory[idxInHistory + 1] : undefined;
          const totalDelta = prevAsm
            ? computeMetricDelta(asm.totalScore, prevAsm.totalScore, false, 1)
            : null;
          const insights = buildAssessmentInsights(asm, athObj);
          const tier = getPerformanceTier(asm.totalScore);

          return (
          <div
            key={asm.id}
            className="bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-6 shadow-xs hover:shadow-md transition-all space-y-4"
          >
            {/* Header row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-13 h-13 rounded-2xl bg-[#03190f] text-white flex flex-col items-center justify-center font-mono font-extrabold shrink-0 border border-emerald-800/60">
                  <span className="text-base text-[#bef264] leading-none">{asm.readinessScore}%</span>
                  <span className="text-[9px] text-emerald-200/70 font-sans mt-0.5">{t("ssReadyShort")}</span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-base text-slate-900">{asm.athleteName}</h3>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${tier.badgeClass}`}>
                      {L(tier.label)}
                    </span>
                    {totalDelta && !totalDelta.neutral && (
                      <span
                        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${
                          totalDelta.improved
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {totalDelta.improved ? (
                          <ArrowUpRight className="w-3 h-3" />
                        ) : (
                          <ArrowDownRight className="w-3 h-3" />
                        )}
                        {totalDelta.text} pts
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      {asm.assessmentDate}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5" />
                      {asm.evaluatorName} ({asm.evaluatorRole})
                    </span>
                    <span>•</span>
                    <span className="font-mono text-[11px] text-emerald-700 font-semibold">
                      {insights.ageKey}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-auto flex-wrap">
                <div className="text-end me-2">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">{t("ssTotalScoreLabel")}</span>
                  <span className="text-xl font-extrabold text-slate-900 font-mono tabular-nums">
                    {formatNumber(asm.totalScore)} <span className="text-xs text-slate-400">/ 100</span>
                  </span>
                </div>

                {/* Printable Report Button */}
                <button
                  type="button"
                  onClick={() => setReportModalAsm(asm)}
                  className="p-2 text-slate-500 hover:text-[#064e3b] rounded-xl hover:bg-emerald-50 border border-transparent hover:border-emerald-200 cursor-pointer"
                  title={L({ en: "Official Report / Print PDF", ar: "تقرير رسمي / طباعة PDF", fr: "Rapport / PDF", es: "Informe / PDF" })}
                >
                  <Printer className="w-4 h-4" />
                </button>

                {/* Compare Button (when athlete has 2+ tests) */}
                {athHistory.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      const other = prevAsm || athHistory.find((x) => x.id !== asm.id);
                      if (other) setCompareState({ current: asm, baseline: other });
                    }}
                    className="p-2 text-slate-500 hover:text-[#064e3b] rounded-xl hover:bg-emerald-50 border border-transparent hover:border-emerald-200 cursor-pointer"
                    title={L({ en: "Compare vs Previous Test", ar: "مقارنة مع اختبار آخر", fr: "Comparer les tests", es: "Comparar pruebas" })}
                  >
                    <GitCompareArrows className="w-4 h-4" />
                  </button>
                )}

                {/* Edit Assessment Button */}
                {canManage && (
                  <button
                    type="button"
                    onClick={() => {
                      loadAssessmentIntoForm(asm, true);
                      setEntryMode("structured");
                      setIsModalOpen(true);
                    }}
                    className="p-2 text-slate-500 hover:text-[#064e3b] rounded-xl hover:bg-emerald-50 border border-transparent hover:border-emerald-200 cursor-pointer"
                    title={L({ en: "Edit Assessment", ar: "تعديل التقييم", fr: "Modifier", es: "Editar" })}
                  >
                    <PenLine className="w-4 h-4" />
                  </button>
                )}

                {canManage && (
                  confirmDeleteId === asm.id ? (
                    <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-xl px-2 py-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteAssessment(asm.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        {L({ en: "Confirm", ar: "تأكيد", fr: "Confirmer", es: "Confirmar" })}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-0.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 text-[11px] font-semibold border border-slate-200 cursor-pointer"
                      >
                        {L({ en: "Cancel", ar: "إلغاء", fr: "Annuler", es: "Cancelar" })}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(asm.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 cursor-pointer"
                      title={t("delete")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Derived Physiological Telemetry Strip */}
            {(insights.vo2Max || insights.peakPower || insights.sprintVelocity) && (
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums bg-slate-50/90 border border-slate-200/70 rounded-2xl px-3.5 py-2">
                {insights.vo2Max && (
                  <span className="inline-flex items-center gap-1.5 text-slate-700 pe-3 border-e border-slate-200">
                    <Wind className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-sans text-slate-500">VO2max:</span>
                    <strong className="text-slate-900">{insights.vo2Max}</strong>
                    <span className="text-slate-400">ml/kg</span>
                  </span>
                )}
                {insights.peakPower && (
                  <span className="inline-flex items-center gap-1.5 text-slate-700 pe-3 border-e border-slate-200">
                    <Zap className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-sans text-slate-500">
                      {L({ en: "Peak Power:", ar: "القدرة القصوى:", fr: "Puissance :", es: "Potencia:" })}
                    </span>
                    <strong className="text-slate-900">{formatNumber(insights.peakPower.watts)} W</strong>
                    <span className="text-emerald-700 font-semibold">({insights.peakPower.relativeWkg} W/kg)</span>
                  </span>
                )}
                {insights.sprintVelocity && (
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <Gauge className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-sans text-slate-500">
                      {L({ en: "30m Avg Speed:", ar: "متوسط السرعة:", fr: "Vitesse moy. :", es: "Vel. prom.:" })}
                    </span>
                    <strong className="text-slate-900">{insights.sprintVelocity.kmh} km/h</strong>
                  </span>
                )}
              </div>
            )}

            {/* 4 Pillars Breakdown Display */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Physical */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                  <span className="flex items-center gap-1.5">
                    <Dumbbell className="w-4 h-4 text-emerald-600" />
                    <span>{t("ssPhysicalColumn")}</span>
                  </span>
                  <span className="font-mono text-emerald-700">{asm.physicalScore} / 30</span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-0.5 pt-1 tabular-nums">
                  <p>{L({ en: "30m Sprint:", ar: "عدو 30م:", fr: "Sprint 30m :", es: "Sprint 30m:" })} <strong className="font-mono">{asm.pillarMetrics.physical.sprint30mSec || "-"}s</strong></p>
                  <p>{L({ en: "Beep Test:", ar: "اختبار Beep:", fr: "Test Beep :", es: "Test Beep:" })} <strong className="font-mono">{asm.pillarMetrics.physical.beepTestLevel || "-"}</strong></p>
                  <p>{L({ en: "Vertical CMJ:", ar: "الوثب العمودي:", fr: "Saut CMJ :", es: "Salto CMJ:" })} <strong className="font-mono">{asm.pillarMetrics.physical.verticalJumpCm || "-"}cm</strong></p>
                </div>
              </div>

              {/* Technical */}
              <div className="p-3.5 rounded-2xl bg-teal-50/60 border border-teal-200/80 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-teal-950">
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-teal-600" />
                    <span>{t("ssTechnicalColumn")}</span>
                  </span>
                  <span className="font-mono text-teal-800">{asm.technicalScore} / 30</span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-0.5 pt-1 tabular-nums">
                  <p>{t("ssBallControlShort")} <strong className="font-mono">{asm.pillarMetrics.technical.ballControl || "-"}/10</strong></p>
                  <p>{t("ssPassingAccShort")} <strong className="font-mono">{asm.pillarMetrics.technical.passingAccuracyPct || "-"}%</strong></p>
                  <p>{t("ssDecisionShort")} <strong className="font-mono">{asm.pillarMetrics.technical.decisionMakingSpeed || "-"}/10</strong></p>
                </div>
              </div>

              {/* Mental */}
              <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                  <span className="flex items-center gap-1.5">
                    <Brain className="w-4 h-4 text-amber-600" />
                    <span>{t("ssMentalColumn")}</span>
                  </span>
                  <span className="font-mono text-amber-700">{asm.mentalScore} / 20</span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-0.5 pt-1 tabular-nums">
                  <p>{t("ssFocusShort")} <strong className="font-mono">{asm.pillarMetrics.mental.focusUnderPressure || "-"}/10</strong></p>
                  <p>{t("ssResilienceShort")} <strong className="font-mono">{asm.pillarMetrics.mental.resilience || "-"}/10</strong></p>
                  <p>{t("ssLeadershipShort")} <strong className="font-mono">{asm.pillarMetrics.mental.leadershipCommunication || "-"}/10</strong></p>
                </div>
              </div>

              {/* Nutrition & Recovery */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                  <span className="flex items-center gap-1.5">
                    <HeartPulse className="w-4 h-4 text-emerald-600" />
                    <span>{t("ssNutritionColumn")}</span>
                  </span>
                  <span className="font-mono text-slate-700">{asm.nutritionRecoveryScore} / 20</span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-0.5 pt-1 tabular-nums">
                  <p>{t("ssSleepAvgShort")} <strong className="font-mono">{asm.pillarMetrics.nutritionRecovery.sleepHoursAvg || "-"}h</strong></p>
                  <p>{t("ssHydrationShort")} <strong className="font-mono">{asm.pillarMetrics.nutritionRecovery.hydrationScore || "-"}/10</strong></p>
                  <p>{t("ssAdherenceShort")} <strong className="font-mono">{asm.pillarMetrics.nutritionRecovery.recoveryAdherence || "-"}/10</strong></p>
                </div>
              </div>
            </div>

            {/* Automated Actionable Strengths & Priority Focus */}
            {(insights.strengths.length > 0 || insights.priorities.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                <div className="p-3 rounded-2xl bg-emerald-50/40 border border-emerald-200/60 space-y-1">
                  <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    {L({ en: "Key Strengths", ar: "أبرز نقاط القوة", fr: "Points forts", es: "Fortalezas clave" })}
                  </span>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {insights.strengths.map((s) => (
                      <span
                        key={s.key}
                        className="px-2 py-0.5 rounded-lg bg-white border border-emerald-200 text-emerald-900 font-semibold"
                      >
                        {L(s.label)} <strong className="font-mono text-emerald-700">{s.valueText}</strong>
                      </span>
                    ))}
                  </div>
                </div>

                {insights.priorities.length > 0 && (
                  <div className="p-3 rounded-2xl bg-amber-50/45 border border-amber-200/70 space-y-1">
                    <span className="font-bold text-amber-950 flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-amber-600" />
                      {L({
                        en: "Top Development Priority",
                        ar: "أولوية التطوير المقترحة",
                        fr: "Priorité d'entraînement",
                        es: "Prioridad de mejora",
                      })}
                    </span>
                    <p className="text-slate-700 leading-relaxed">
                      <strong className="text-amber-950">{L(insights.priorities[0].label)}</strong>{" "}
                      <span className="font-mono text-amber-800">
                        ({insights.priorities[0].valueText} → {insights.priorities[0].targetText})
                      </span>
                      : {L(insights.priorities[0].drill)}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Evaluator Notes */}
            {asm.notes && (
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100 whitespace-pre-line leading-relaxed">
                {asm.notes}
              </p>
            )}
          </div>
          );
        })}
      </div>

      {/* New Assessment Interactive Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90dvh] overflow-y-auto overscroll-contain p-4 sm:p-8 space-y-5 border border-slate-200 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#03190f] to-[#064e3b] text-[#bef264] flex items-center justify-center font-bold border border-emerald-700/40">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {editingAssessmentId
                      ? L({
                          en: "Edit Athlete Assessment",
                          ar: "تعديل تقييم اللاعب",
                          fr: "Modifier l'évaluation",
                          es: "Editar evaluación",
                        })
                      : t("ssRecordAssessmentTitle")}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {L({
                      en: `Age-calibrated continuous scoring (${calculatedScores.ageKey} benchmark)`,
                      ar: `تقييم علمي مستمر معاير للفئة العمرية (معيار ${calculatedScores.ageKey})`,
                      fr: `Notation continue calibrée par âge (${calculatedScores.ageKey})`,
                      es: `Puntuación continua calibrada por edad (${calculatedScores.ageKey})`,
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!editingAssessmentId &&
                  targetAthleteId &&
                  (assessmentsByAthlete.get(targetAthleteId)?.length || 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const last = assessmentsByAthlete.get(targetAthleteId)?.[0];
                        if (last) loadAssessmentIntoForm(last, false);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>
                        {L({
                          en: "Copy Last Test",
                          ar: "نسخ آخر اختبار",
                          fr: "Copier dernier test",
                          es: "Copiar última prueba",
                        })}
                      </span>
                    </button>
                  )}
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingAssessmentId(null);
                  }}
                  className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateAssessmentSubmit} className="space-y-5">
              {/* Target Athlete & Date Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {t("ssTargetAthleteLabel")}
                  </label>
                  {athletes.length === 0 ? (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
                      ⚠️ {t("ssNoAthletesWarning")}
                    </div>
                  ) : (
                    <select
                      value={targetAthleteId}
                      onChange={(e) => setTargetAthleteId(e.target.value)}
                      required
                      className="w-full px-3 py-2 border rounded-xl text-xs font-bold bg-white text-slate-800"
                    >
                      {athletes.map(a => (
                        <option key={a.id} value={a.id}>{a.fullName} — {a.athleteCode} ({a.sport})</option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {t("ssAssessmentDateLabel")}
                  </label>
                  <input
                    type="date"
                    required
                    value={assessmentDate}
                    onChange={(e) => setAssessmentDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-mono font-bold"
                  />
                </div>
              </div>

              {/* Real-time Pillar Score & Physiology Preview Box (PlayFit Dark Forest Green) */}
              <div className="bg-gradient-to-r from-[#03190f] via-[#062b1b] to-[#03190f] border border-emerald-800/60 text-white rounded-2xl p-4 space-y-3 text-xs font-mono tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4 flex-wrap">
                    <div>
                      <span className="text-emerald-200/70 text-[10px] block">{t("ssPhysShort30")}</span>
                      <span className="text-[#bef264] font-bold">{calculatedScores.physical}</span>
                    </div>
                    <div>
                      <span className="text-emerald-200/70 text-[10px] block">{t("ssTechShort30")}</span>
                      <span className="text-emerald-300 font-bold">{calculatedScores.technical}</span>
                    </div>
                    <div>
                      <span className="text-emerald-200/70 text-[10px] block">{t("ssMentalShort20")}</span>
                      <span className="text-amber-300 font-bold">{calculatedScores.mental}</span>
                    </div>
                    <div>
                      <span className="text-emerald-200/70 text-[10px] block">{t("ssNutriShort20")}</span>
                      <span className="text-teal-300 font-bold">{calculatedScores.nutrition}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-end">
                      <span className="text-emerald-200/70 text-[10px] block">{t("ssTotalScoreLabel")}:</span>
                      <span className="text-xl font-extrabold text-white">{calculatedScores.total} / 100</span>
                    </div>
                    <div className="text-end border-e border-emerald-800 pe-3 ms-1">
                      <span className="text-emerald-200/70 text-[10px] block">{t("ssReadinessColon")}</span>
                      <span className="text-xl font-extrabold text-[#bef264]">{calculatedScores.readinessPct}%</span>
                    </div>
                  </div>
                </div>

                {/* Live Physiological Readouts */}
                <div className="pt-2.5 border-t border-emerald-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-100/85">
                  <div className="flex flex-wrap items-center gap-3">
                    {calculatedScores.vo2Max && (
                      <span>VO2max: <strong className="text-[#bef264]">{calculatedScores.vo2Max}</strong> ml/kg</span>
                    )}
                    {calculatedScores.peakPower && (
                      <span>
                        CMJ: <strong className="text-[#bef264]">{formatNumber(calculatedScores.peakPower.watts)}W</strong>{" "}
                        ({calculatedScores.peakPower.relativeWkg} W/kg)
                      </span>
                    )}
                    {calculatedScores.sprintVelocity && (
                      <span>30m: <strong className="text-white">{calculatedScores.sprintVelocity.kmh} km/h</strong></span>
                    )}
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-900/70 border border-emerald-700/50 text-[10px] text-emerald-200">
                    {L({ en: "Standard:", ar: "المعيار:", fr: "Norme :", es: "Norma:" })} {calculatedScores.ageKey}
                  </span>
                </div>
              </div>

              {/* Entry Mode Switcher: Structured Pillars vs. Manual Written AI Auto-Sort */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setEntryMode("manual_text")}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    entryMode === "manual_text"
                      ? "bg-slate-900 text-amber-300 shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                  }`}
                >
                  <PenLine className="w-3.5 h-3.5" />
                  <span>
                    {L({
                      en: "Written Field Notes (AI Auto-Sort)",
                      ar: "إدخال كتابي يدوي (تحليل وتوزيع ذكي)",
                      fr: "Notes de terrain (Tri auto IA)",
                      es: "Notas escritas (Clasificación IA)"
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setEntryMode("structured")}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    entryMode === "structured"
                      ? "bg-white text-emerald-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>
                    {L({
                      en: "Structured Fields (4 Pillars)",
                      ar: "إدخال رقمي مباشر (4 أقسام)",
                      fr: "Champs structurés (4 piliers)",
                      es: "Campos estructurados (4 pilares)"
                    })}
                  </span>
                  {parsedPreview && parsedPreview.updatedFieldKeys.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-mono">
                      +{parsedPreview.updatedFieldKeys.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Manual Written Field Report Panel */}
              {entryMode === "manual_text" && (
                <div className="space-y-4 bg-gradient-to-br from-slate-50 to-emerald-50/40 p-4 sm:p-5 rounded-2xl border border-slate-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-emerald-600" />
                        <span>
                          {L({
                            en: "Write or paste on-field test results",
                            ar: "اكتب أو الصق نتائج اختبارات الملعب بحرية",
                            fr: "Écrivez ou collez les résultats du terrain",
                            es: "Escribe o pega los resultados de campo"
                          })}
                        </span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {L({
                          en: "The system analyzes your text and places every score and observation into Physical, Technical, Mental, or Recovery automatically — without inventing missing numbers.",
                          ar: "يحلل السيستم النص تلقائياً ويضع كل رقم وملاحظة في قسمه الصحيح (بدني، فني، ذهني، تغذية واستشفاء) دون اختراع أي أرقام غير مكتوبة.",
                          fr: "Le système analyse votre texte et classe chaque mesure et remarque dans le bon pilier, sans inventer de chiffres manquants.",
                          es: "El sistema analiza tu texto y ubica cada métrica y observación en su sección correspondiente, sin inventar datos faltantes."
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setRawFieldReport(sampleFieldReport);
                          setParseError(null);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 text-[11px] font-bold text-slate-700 cursor-pointer transition-colors"
                      >
                        {L({
                          en: "Insert Example",
                          ar: "إدراج مثال",
                          fr: "Exemple",
                          es: "Insertar ejemplo"
                        })}
                      </button>
                      {rawFieldReport && (
                        <button
                          type="button"
                          onClick={() => {
                            setRawFieldReport("");
                            setParsedPreview(null);
                            setParseError(null);
                          }}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 cursor-pointer transition-colors"
                          title={L({ en: "Clear", ar: "مسح", fr: "Effacer", es: "Limpiar" })}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <textarea
                      rows={6}
                      maxLength={8000}
                      value={rawFieldReport}
                      onChange={(e) => setRawFieldReport(e.target.value)}
                      placeholder={L({
                        en: "Example: 30m sprint 4.02s, vertical jump 51cm, passing accuracy 89%, ball control 8.5/10, strong focus under pressure 9/10, sleeps 8 hours, slight ankle fatigue...",
                        ar: "مثال: سبرنت 30 متر 4.02 ثانية، وثب عمودي 51 سم، دقة التمرير 89%، كنترول 8.5/10، تركيز عالي تحت الضغط 9/10، نوم 8 ساعات، إجهاد بسيط في الكاحل...",
                        fr: "Ex : Sprint 30m 4.02s, saut vertical 51cm, passes 89%, contrôle 8.5/10, concentration 9/10, sommeil 8h...",
                        es: "Ej: Sprint 30m 4.02s, salto vertical 51cm, pases 89%, control 8.5/10, concentración 9/10, sueño 8h..."
                      })}
                      className="w-full px-3.5 py-3 border border-slate-300 focus:border-emerald-500 focus:outline-hidden rounded-xl text-xs bg-white leading-relaxed"
                    />
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>
                        {L({
                          en: "Supports Arabic, English, French & Spanish",
                          ar: "يدعم الكتابة بالعربية أو الإنجليزية أو الفرنسية أو الإسبانية",
                          fr: "Prend en charge AR, EN, FR et ES",
                          es: "Soporta AR, EN, FR y ES"
                        })}
                      </span>
                      <span className="font-mono">{rawFieldReport.length} / 8000</span>
                    </div>
                  </div>

                  {parseError && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{parseError}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={isParsingReport || rawFieldReport.trim().length < 5}
                      onClick={handleAnalyzeWrittenReport}
                      className={`px-4 py-2.5 rounded-xl font-black text-xs flex items-center gap-2 transition-all shadow-xs ${
                        isParsingReport || rawFieldReport.trim().length < 5
                          ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                          : "bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                      }`}
                    >
                      {isParsingReport ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>
                            {L({
                              en: "Analyzing & sorting...",
                              ar: "جاري التحليل والتوزيع على الأقسام...",
                              fr: "Analyse et tri en cours...",
                              es: "Analizando y clasificando..."
                            })}
                          </span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>
                            {L({
                              en: "Analyze & Sort into Sections",
                              ar: "تحليل وتوزيع تلقائي على الأقسام",
                              fr: "Analyser et trier par section",
                              es: "Analizar y distribuir por sección"
                            })}
                          </span>
                        </>
                      )}
                    </button>

                    {parsedPreview && (
                      <button
                        type="button"
                        onClick={() => setEntryMode("structured")}
                        className="px-3.5 py-2 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <span>
                          {L({
                            en: "Review & Fine-Tune Fields",
                            ar: "مراجعة وتعديل الأرقام في الأقسام",
                            fr: "Vérifier et ajuster les champs",
                            es: "Revisar y ajustar campos"
                          })}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </button>
                    )}
                  </div>

                  {/* Sorted 4-Pillar AI Extraction Preview */}
                  {parsedPreview && (
                    <div className="space-y-3 pt-2 border-t border-slate-200/80">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-black text-emerald-800 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          {L({
                            en: `Auto-filled ${parsedPreview.updatedFieldKeys.length} metric(s) into the 4 sections`,
                            ar: `تم استخراج وتعبئة ${parsedPreview.updatedFieldKeys.length} مقياس تلقائياً داخل الأقسام الأربعة`,
                            fr: `${parsedPreview.updatedFieldKeys.length} mesure(s) classée(s) automatiquement`,
                            es: `Se completaron ${parsedPreview.updatedFieldKeys.length} métrica(s) automáticamente`
                          })}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {L({
                            en: "Unmentioned fields kept their previous values.",
                            ar: "الحقول غير المذكورة احتفظت بقيمها السابقة دون تعديل.",
                            fr: "Les champs non mentionnés conservent leur valeur.",
                            es: "Los campos no mencionados mantienen su valor previo."
                          })}
                        </span>
                      </div>

                      {parsedPreview.summaryNote && (
                        <p className="text-[11px] text-slate-700 bg-white px-3 py-2 rounded-xl border border-slate-200">
                          {parsedPreview.summaryNote}
                        </p>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(
                          [
                            {
                              id: "physical" as const,
                              label: t("ssPhysicalColumn"),
                              icon: Dumbbell,
                              boxClass: "bg-emerald-50/80 border-emerald-200",
                              titleClass: "text-emerald-900",
                              iconClass: "text-emerald-600",
                              notes: parsedPreview.sectionNotes.physical
                            },
                            {
                              id: "technical" as const,
                              label: t("ssTechnicalColumn"),
                              icon: Zap,
                              boxClass: "bg-blue-50/80 border-blue-200",
                              titleClass: "text-blue-900",
                              iconClass: "text-blue-600",
                              notes: parsedPreview.sectionNotes.technical
                            },
                            {
                              id: "mental" as const,
                              label: t("ssMentalColumn"),
                              icon: Brain,
                              boxClass: "bg-amber-50/80 border-amber-200",
                              titleClass: "text-amber-900",
                              iconClass: "text-amber-600",
                              notes: parsedPreview.sectionNotes.mental
                            },
                            {
                              id: "nutrition" as const,
                              label: t("ssNutritionColumn"),
                              icon: HeartPulse,
                              boxClass: "bg-purple-50/80 border-purple-200",
                              titleClass: "text-purple-900",
                              iconClass: "text-purple-600",
                              notes: parsedPreview.sectionNotes.nutritionRecovery
                            }
                          ]
                        ).map(sec => {
                          const Icon = sec.icon;
                          const items = parsedPreview.detectedItems.filter(i => i.pillar === sec.id);
                          const hasContent = items.length > 0 || sec.notes.length > 0;
                          return (
                            <div
                              key={sec.id}
                              className={`p-3 rounded-xl border space-y-1.5 ${sec.boxClass}`}
                            >
                              <div className="flex items-center justify-between">
                                <span className={`text-[11px] font-black flex items-center gap-1.5 ${sec.titleClass}`}>
                                  <Icon className={`w-3.5 h-3.5 ${sec.iconClass}`} />
                                  {sec.label}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveTabPillar(sec.id);
                                    setEntryMode("structured");
                                  }}
                                  className="text-[10px] font-bold underline text-slate-600 hover:text-slate-900 cursor-pointer"
                                >
                                  {L({ en: "Edit", ar: "تعديل", fr: "Modifier", es: "Editar" })}
                                </button>
                              </div>
                              {hasContent ? (
                                <ul className="space-y-1 text-[11px] text-slate-700">
                                  {items.map((item, idx) => (
                                    <li key={`${sec.id}-i-${idx}`} className="flex items-center justify-between gap-2 bg-white/75 px-2 py-1 rounded-lg">
                                      <span className="truncate">{item.label}</span>
                                      <strong className="font-mono text-slate-900 shrink-0">{item.valueText}</strong>
                                    </li>
                                  ))}
                                  {sec.notes.map((note, idx) => (
                                    <li key={`${sec.id}-n-${idx}`} className="text-[10px] text-slate-600 leading-snug ps-1">
                                      • {note}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-[10px] text-slate-400 italic">
                                  {L({
                                    en: "No items mentioned for this section",
                                    ar: "لم تُذكر نتائج لهذا القسم في النص",
                                    fr: "Aucun élément mentionné",
                                    es: "Sin datos mencionados en esta sección"
                                  })}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Pillar Selector Tabs (shown in structured mode) */}
              {entryMode === "structured" && (
              <div className="flex rounded-xl bg-slate-100 p-1 gap-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setActiveTabPillar("physical")}
                  className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    activeTabPillar === "physical" ? "bg-white text-emerald-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>{t("ssTabPhys")}</span>
                  {parsedPreview && parsedPreview.updatedPillars.physical > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTabPillar("technical")}
                  className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    activeTabPillar === "technical" ? "bg-white text-blue-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>{t("ssTabTech")}</span>
                  {parsedPreview && parsedPreview.updatedPillars.technical > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTabPillar("mental")}
                  className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    activeTabPillar === "mental" ? "bg-white text-amber-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>{t("ssTabMental")}</span>
                  {parsedPreview && parsedPreview.updatedPillars.mental > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTabPillar("nutrition")}
                  className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    activeTabPillar === "nutrition" ? "bg-white text-purple-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>{t("ssTabRecovery")}</span>
                  {parsedPreview && parsedPreview.updatedPillars.nutrition > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  )}
                </button>
              </div>
              )}

              {/* Tab 1: Physical */}
              {entryMode === "structured" && activeTabPillar === "physical" && (
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssSprint30mInput")}
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={physSprint30m}
                        onChange={(e) => setPhysSprint30m(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssVerticalJumpCmInput")}
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={physJumpCm}
                        onChange={(e) => setPhysJumpCm(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssBeepTestLevelInput")}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={physBeepLevel}
                        onChange={(e) => setPhysBeepLevel(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssAgilityTTestInput")}
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={physAgilitySec}
                        onChange={(e) => setPhysAgilitySec(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssFlexibilityInput")}
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={physFlexCm}
                        onChange={(e) => setPhysFlexCm(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssEndurancePushupsInput")}
                      </label>
                      <input
                        type="number"
                        value={physPushups}
                        onChange={(e) => setPhysPushups(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Technical */}
              {entryMode === "structured" && activeTabPillar === "technical" && (
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssBallControlInput")}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="10"
                        value={techBallControl}
                        onChange={(e) => setTechBallControl(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssPassingAccInput")}
                      </label>
                      <input
                        type="number"
                        min="10"
                        max="100"
                        value={techPassingAcc}
                        onChange={(e) => setTechPassingAcc(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssDecisionSpeedInput")}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="10"
                        value={techDecisionSpeed}
                        onChange={(e) => setTechDecisionSpeed(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssTacticalDiscInput")}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="10"
                        value={techTacticalDisc}
                        onChange={(e) => setTechTacticalDisc(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Mental */}
              {entryMode === "structured" && activeTabPillar === "mental" && (
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssFocusUnderPressureInput")}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="10"
                        value={mentalFocus}
                        onChange={(e) => setMentalFocus(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssResilienceInput")}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="10"
                        value={mentalResilience}
                        onChange={(e) => setMentalResilience(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssLeadershipInput")}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="10"
                        value={mentalLeadership}
                        onChange={(e) => setMentalLeadership(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 4: Nutrition & Recovery */}
              {entryMode === "structured" && activeTabPillar === "nutrition" && (
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssSleepHoursInput")}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="4"
                        max="12"
                        value={nutriSleep}
                        onChange={(e) => setNutriSleep(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssHydrationAdhInput")}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="10"
                        value={nutriHydration}
                        onChange={(e) => setNutriHydration(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        {t("ssRecoveryRoutineInput")}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="10"
                        value={nutriRecoveryAdh}
                        onChange={(e) => setNutriRecoveryAdh(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border rounded-xl text-xs font-mono font-bold bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Evaluator Notes */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {t("ssEvaluatorNotesLabel")}
                </label>
                <textarea
                  rows={2}
                  value={assessmentNotes}
                  onChange={(e) => setAssessmentNotes(e.target.value)}
                  placeholder={t("ssEvaluatorNotesPlaceholder")}
                  className="w-full px-3 py-2 border rounded-xl text-xs"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-3 sm:py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer min-h-[44px]"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={athletes.length === 0}
                  className={`w-full sm:w-auto px-5 py-3 sm:py-2 rounded-xl font-black text-xs transition-all shadow-xs min-h-[44px] ${
                    athletes.length === 0
                      ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                      : "bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                  }`}
                >
                  {t("ssSaveVerifyAssessmentBtn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Side-by-Side Assessment Comparison Modal */}
      {compareState && (
        <AssessmentCompareModal
          current={compareState.current}
          baseline={compareState.baseline}
          athlete={athletesById.get(compareState.current.athleteId)}
          allAthleteAssessments={assessmentsByAthlete.get(compareState.current.athleteId) || []}
          onChangeBaseline={(newBase) =>
            setCompareState((prev) => (prev ? { ...prev, baseline: newBase } : null))
          }
          onClose={() => setCompareState(null)}
        />
      )}

      {/* Official Branded Printable Assessment Report Modal */}
      {reportModalAsm && (() => {
        const hist = assessmentsByAthlete.get(reportModalAsm.athleteId) || [];
        const i = hist.findIndex((x) => x.id === reportModalAsm.id);
        const prev = i >= 0 ? hist[i + 1] : undefined;
        return (
          <AssessmentReportModal
            assessment={reportModalAsm}
            previousAssessment={prev}
            athlete={athletesById.get(reportModalAsm.athleteId)}
            onClose={() => setReportModalAsm(null)}
          />
        );
      })()}
    </div>
  );
}
