import React, { useMemo, useState } from "react";
import {
  Activity,
  Brain,
  Compass,
  Dumbbell,
  HeartPulse,
  Plus,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import type {
  SportsScienceAssessment,
  SportsScienceAthlete,
} from "../../types/sportsScience";
import { useLanguage } from "../../i18n";
import silhouetteImg from "../../assets/images/athletic_silhouette_3d_1796650428144.jpg";

export type PerformanceCategoryId =
  | "physical"
  | "technical"
  | "mental"
  | "tactical"
  | "nutrition_recovery";

interface SubMetricRow {
  label: { en: string; ar: string; fr: string; es: string };
  valueText: string | null;
  sourceUnit?: string;
}

interface PerformanceCategorySpec {
  id: PerformanceCategoryId;
  side: "left" | "right";
  slotIndex: number;
  icon: React.ComponentType<{ className?: string }>;
  title: { en: string; ar: string; fr: string; es: string };
  descriptors: { en: string; ar: string; fr: string; es: string };
  scorePct: number | null;
  previousPct: number | null;
  rawScoreText: string | null;
  subMetrics: SubMetricRow[];
  // Connection line anchor coordinates on 1200x620 viewBox
  // Emerge from an ambient circular perimeter halo around the central figure (NOT anatomical body-part scoring)
  linePath: string;
  haloNode: { x: number; y: number };
  cardNode: { x: number; y: number };
}

interface Props {
  athlete: SportsScienceAthlete;
  assessments: SportsScienceAssessment[];
  onRecordAssessment?: () => void;
  /** Optional athlete switcher when displayed inside multi-athlete views like AssessmentsView */
  athletesList?: SportsScienceAthlete[];
  onSelectAthlete?: (athleteId: string) => void;
  /** Compact mode slightly tightens vertical padding */
  compact?: boolean;
}

function clampPct(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function deriveCategoryPercentages(asm: SportsScienceAssessment | null) {
  if (!asm) {
    return {
      physical: null,
      technical: null,
      mental: null,
      tactical: null,
      nutrition_recovery: null,
      overall: null,
      readiness: null,
    };
  }

  const physical =
    typeof asm.physicalScore === "number" && Number.isFinite(asm.physicalScore)
      ? clampPct((asm.physicalScore / 30) * 100)
      : null;

  // Technical execution derived strictly from stored technical metrics if available, otherwise pillar score
  const tech = asm.pillarMetrics?.technical;
  const techParts: number[] = [];
  if (typeof tech?.ballControl === "number" && Number.isFinite(tech.ballControl)) {
    techParts.push(tech.ballControl * 10);
  }
  if (
    typeof tech?.passingAccuracyPct === "number" &&
    Number.isFinite(tech.passingAccuracyPct)
  ) {
    techParts.push(tech.passingAccuracyPct);
  }
  if (
    typeof tech?.firstTouchSkill === "number" &&
    Number.isFinite(tech.firstTouchSkill)
  ) {
    techParts.push(tech.firstTouchSkill * 10);
  }
  const technical =
    techParts.length > 0
      ? clampPct(techParts.reduce((s, x) => s + x, 0) / techParts.length)
      : typeof asm.technicalScore === "number" && Number.isFinite(asm.technicalScore)
      ? clampPct((asm.technicalScore / 30) * 100)
      : null;

  const mental =
    typeof asm.mentalScore === "number" && Number.isFinite(asm.mentalScore)
      ? clampPct((asm.mentalScore / 20) * 100)
      : null;

  // Tactical derived strictly from stored tacticalDiscipline & decisionMakingSpeed (never fabricated)
  const tactParts: number[] = [];
  if (
    typeof tech?.tacticalDiscipline === "number" &&
    Number.isFinite(tech.tacticalDiscipline)
  ) {
    tactParts.push(tech.tacticalDiscipline * 10);
  }
  if (
    typeof tech?.decisionMakingSpeed === "number" &&
    Number.isFinite(tech.decisionMakingSpeed)
  ) {
    tactParts.push(tech.decisionMakingSpeed * 10);
  }
  const tactical =
    tactParts.length > 0
      ? clampPct(tactParts.reduce((s, x) => s + x, 0) / tactParts.length)
      : null;

  const nutrition_recovery =
    typeof asm.nutritionRecoveryScore === "number" &&
    Number.isFinite(asm.nutritionRecoveryScore)
      ? clampPct((asm.nutritionRecoveryScore / 20) * 100)
      : null;

  const overall =
    typeof asm.totalScore === "number" && Number.isFinite(asm.totalScore)
      ? clampPct(asm.totalScore)
      : null;

  const readiness =
    typeof asm.readinessScore === "number" && Number.isFinite(asm.readinessScore)
      ? clampPct(asm.readinessScore)
      : null;

  return {
    physical,
    technical,
    mental,
    tactical,
    nutrition_recovery,
    overall,
    readiness,
  };
}

function getRingStrokeColor(pct: number | null): string {
  if (pct === null) return "rgba(148, 163, 184, 0.28)";
  if (pct >= 80) return "#bef264"; // Bright lime-yellow (PlayFit high performance)
  if (pct >= 62) return "#facc15"; // Vivid yellow (moderate)
  return "#fb7185"; // Soft rose (needs attention)
}

interface CircularRingProps {
  pct: number | null;
  size?: number;
  strokeWidth?: number;
  isHighlighted?: boolean;
  label?: string;
}

function CircularProgressRing({
  pct,
  size = 64,
  strokeWidth = 4.5,
  isHighlighted = false,
  label,
}: CircularRingProps) {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset =
    pct !== null ? circumference * (1 - Math.max(0, Math.min(100, pct)) / 100) : circumference;
  const color = getRingStrokeColor(pct);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={isHighlighted ? strokeWidth + 0.8 : strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1)",
            filter:
              pct !== null && isHighlighted
                ? `drop-shadow(0 0 6px ${color})`
                : pct !== null
                ? `drop-shadow(0 0 3px rgba(190, 242, 100, 0.45))`
                : "none",
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span
          className={`font-mono tabular-nums font-bold ${
            size >= 76 ? "text-xl" : "text-sm"
          } ${pct !== null ? "text-white" : "text-emerald-200/45"}`}
        >
          {pct !== null ? `${pct}%` : "—"}
        </span>
        {label && (
          <span className="text-[9px] text-emerald-200/70 font-medium mt-0.5">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

export default function AthletePerformanceInfographic({
  athlete,
  assessments,
  onRecordAssessment,
  athletesList,
  onSelectAthlete,
  compact = false,
}: Props) {
  const { L, isRTL, formatNumber } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<PerformanceCategoryId>("physical");
  const [hoveredCategory, setHoveredCategory] = useState<PerformanceCategoryId | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const sortedAssessments = useMemo(() => {
    return assessments
      .filter((a) => a.athleteId === athlete.id)
      .sort(
        (a, b) =>
          new Date(b.assessmentDate || b.createdAt).getTime() -
          new Date(a.assessmentDate || a.createdAt).getTime()
      );
  }, [assessments, athlete.id]);

  const latest = sortedAssessments[0] || null;
  const previous = sortedAssessments[1] || null;

  const curPcts = useMemo(() => deriveCategoryPercentages(latest), [latest]);
  const prevPcts = useMemo(() => deriveCategoryPercentages(previous), [previous]);

  const categories = useMemo<PerformanceCategorySpec[]>(() => {
    const p = latest?.pillarMetrics?.physical;
    const t = latest?.pillarMetrics?.technical;
    const m = latest?.pillarMetrics?.mental;
    const n = latest?.pillarMetrics?.nutritionRecovery;

    return [
      {
        id: "physical",
        side: "left",
        slotIndex: 0,
        icon: Dumbbell,
        title: {
          en: "PHYSICAL PERFORMANCE",
          ar: "الأداء البدني",
          fr: "PERFORMANCE PHYSIQUE",
          es: "RENDIMIENTO FÍSICO",
        },
        descriptors: {
          en: "Speed · Strength · Endurance · Agility · Flexibility · Balance",
          ar: "السرعة · القوة · التحمل · الرشاقة · المرونة · التوازن",
          fr: "Vitesse · Force · Endurance · Agilité · Souplesse · Équilibre",
          es: "Velocidad · Fuerza · Resistencia · Agilidad · Flexibilidad · Equilibrio",
        },
        scorePct: curPcts.physical,
        previousPct: prevPcts.physical,
        rawScoreText:
          latest != null ? `${formatNumber(latest.physicalScore)} / 30` : null,
        // Emerges from upper-left ambient perimeter halo (not anatomical)
        haloNode: { x: 512, y: 170 },
        cardNode: { x: 372, y: 108 },
        linePath: "M 512 170 L 444 108 L 372 108",
        subMetrics: [
          {
            label: { en: "Speed (30m Sprint)", ar: "السرعة (عدو 30م)", fr: "Vitesse (Sprint 30m)", es: "Velocidad (Sprint 30m)" },
            valueText: p?.sprint30mSec != null ? `${p.sprint30mSec} s` : null,
          },
          {
            label: { en: "Strength / Power (CMJ)", ar: "القوة الانفجارية (الوثب)", fr: "Puissance (Saut CMJ)", es: "Potencia (Salto CMJ)" },
            valueText: p?.verticalJumpCm != null ? `${p.verticalJumpCm} cm` : null,
          },
          {
            label: { en: "Upper Strength (Push-ups)", ar: "قوة الجزء العلوي (ضغط)", fr: "Force (Pompes)", es: "Fuerza (Flexiones)" },
            valueText: p?.endurancePushups != null ? `${p.endurancePushups} reps` : null,
          },
          {
            label: { en: "Endurance (Beep Test)", ar: "التحمل (اختبار البيب)", fr: "Endurance (Test Beep)", es: "Resistencia (Test Beep)" },
            valueText: p?.beepTestLevel != null ? `Lv ${p.beepTestLevel}` : null,
          },
          {
            label: { en: "Agility (T-Test)", ar: "الرشاقة (T-Test)", fr: "Agilité (T-Test)", es: "Agilidad (T-Test)" },
            valueText: p?.agilityTTestSec != null ? `${p.agilityTTestSec} s` : null,
          },
          {
            label: { en: "Flexibility", ar: "المرونة", fr: "Souplesse", es: "Flexibilidad" },
            valueText: p?.flexibilityCm != null ? `${p.flexibilityCm} cm` : null,
          },
        ],
      },
      {
        id: "technical",
        side: "left",
        slotIndex: 1,
        icon: Zap,
        title: {
          en: "TECHNICAL PERFORMANCE",
          ar: "الأداء الفني",
          fr: "PERFORMANCE TECHNIQUE",
          es: "RENDIMIENTO TÉCNICO",
        },
        descriptors: {
          en: "Sport-specific skills · Accuracy · Control · Execution · Coordination",
          ar: "مهارات اللعبة · الدقة · التحكم · التنفيذ · التوافق الحركي",
          fr: "Compétences · Précision · Contrôle · Exécution · Coordination",
          es: "Habilidades · Precisión · Control · Ejecución · Coordinación",
        },
        scorePct: curPcts.technical,
        previousPct: prevPcts.technical,
        rawScoreText:
          latest != null ? `${formatNumber(latest.technicalScore)} / 30` : null,
        haloNode: { x: 486, y: 310 },
        cardNode: { x: 372, y: 310 },
        linePath: "M 486 310 L 372 310",
        subMetrics: [
          {
            label: { en: "Control", ar: "التحكم والكنترول", fr: "Contrôle", es: "Control" },
            valueText: t?.ballControl != null ? `${t.ballControl} / 10` : null,
          },
          {
            label: { en: "Accuracy (Passing)", ar: "الدقة (التمرير)", fr: "Précision (Passe)", es: "Precisión (Pase)" },
            valueText: t?.passingAccuracyPct != null ? `${t.passingAccuracyPct}%` : null,
          },
          {
            label: { en: "Sport-Specific Skill (First Touch)", ar: "المهارة الخاصة (اللمسة الأولى)", fr: "Première touche", es: "Primer toque" },
            valueText: t?.firstTouchSkill != null ? `${t.firstTouchSkill} / 10` : null,
          },
          {
            label: { en: "Overall Technical Pillar", ar: "درجة القسم الفني", fr: "Score technique", es: "Puntuación técnica" },
            valueText: latest != null ? `${latest.technicalScore} / 30` : null,
          },
        ],
      },
      {
        id: "tactical",
        side: "left",
        slotIndex: 2,
        icon: Compass,
        title: {
          en: "TACTICAL PERFORMANCE",
          ar: "الأداء التكتيكي",
          fr: "PERFORMANCE TACTIQUE",
          es: "RENDIMIENTO TÁCTICO",
        },
        descriptors: {
          en: "Game Awareness · Positioning · Tactical Understanding · Game Reading",
          ar: "الوعي باللعب · التمركز · الفهم التكتيكي · قراءة المباراة",
          fr: "Vision de jeu · Placement · Compréhension · Lecture du jeu",
          es: "Conciencia de juego · Posicionamiento · Comprensión · Lectura",
        },
        scorePct: curPcts.tactical,
        previousPct: prevPcts.tactical,
        rawScoreText:
          t?.tacticalDiscipline != null ? `${t.tacticalDiscipline} / 10` : null,
        haloNode: { x: 512, y: 450 },
        cardNode: { x: 372, y: 512 },
        linePath: "M 512 450 L 444 512 L 372 512",
        subMetrics: [
          {
            label: { en: "Positioning & Tactical Discipline", ar: "التمركز والالتزام التكتيكي", fr: "Discipline tactique", es: "Disciplina táctica" },
            valueText: t?.tacticalDiscipline != null ? `${t.tacticalDiscipline} / 10` : null,
          },
          {
            label: { en: "Game Reading & Speed of Play", ar: "قراءة اللعب وسرعة الاستجابة", fr: "Lecture et vitesse de décision", es: "Lectura y velocidad" },
            valueText: t?.decisionMakingSpeed != null ? `${t.decisionMakingSpeed} / 10` : null,
          },
          {
            label: { en: "Tactical Communication", ar: "التواصل التكتيكي", fr: "Communication tactique", es: "Comunicación táctica" },
            valueText: m?.leadershipCommunication != null ? `${m.leadershipCommunication} / 10` : null,
          },
        ],
      },
      {
        id: "mental",
        side: "right",
        slotIndex: 0,
        icon: Brain,
        title: {
          en: "MENTAL PERFORMANCE",
          ar: "الأداء الذهني",
          fr: "PERFORMANCE MENTALE",
          es: "RENDIMIENTO MENTAL",
        },
        descriptors: {
          en: "Focus · Confidence · Discipline · Decision Making · Emotional Control",
          ar: "التركيز · الثقة · الانضباط · اتخاذ القرار · التحكم الانفعالي",
          fr: "Concentration · Confiance · Discipline · Décision · Sang-froid",
          es: "Enfoque · Confianza · Disciplina · Decisión · Control emocional",
        },
        scorePct: curPcts.mental,
        previousPct: prevPcts.mental,
        rawScoreText:
          latest != null ? `${formatNumber(latest.mentalScore)} / 20` : null,
        haloNode: { x: 688, y: 205 },
        cardNode: { x: 828, y: 185 },
        linePath: "M 688 205 L 756 185 L 828 185",
        subMetrics: [
          {
            label: { en: "Focus Under Pressure", ar: "التركيز تحت الضغط", fr: "Concentration sous pression", es: "Enfoque bajo presión" },
            valueText: m?.focusUnderPressure != null ? `${m.focusUnderPressure} / 10` : null,
          },
          {
            label: { en: "Resilience & Emotional Control", ar: "الصلابة والتحكم الانفعالي", fr: "Résilience et sang-froid", es: "Resiliencia y control" },
            valueText: m?.resilience != null ? `${m.resilience} / 10` : null,
          },
          {
            label: { en: "Decision Making", ar: "اتخاذ القرار", fr: "Prise de décision", es: "Toma de decisiones" },
            valueText: t?.decisionMakingSpeed != null ? `${t.decisionMakingSpeed} / 10` : null,
          },
          {
            label: { en: "Leadership & Discipline", ar: "القيادة والانضباط", fr: "Leadership et discipline", es: "Liderazgo y disciplina" },
            valueText: m?.leadershipCommunication != null ? `${m.leadershipCommunication} / 10` : null,
          },
          {
            label: { en: "Competitive Confidence", ar: "الثقة التنافسية", fr: "Confiance compétitive", es: "Confianza competitiva" },
            valueText: m?.competitiveMindset != null ? `${m.competitiveMindset} / 10` : null,
          },
        ],
      },
      {
        id: "nutrition_recovery",
        side: "right",
        slotIndex: 1,
        icon: HeartPulse,
        title: {
          en: "NUTRITION & RECOVERY",
          ar: "التغذية والاستشفاء",
          fr: "NUTRITION & RÉCUPÉRATION",
          es: "NUTRICIÓN Y RECUPERACIÓN",
        },
        descriptors: {
          en: "Nutrition · Hydration · Sleep · Recovery · Readiness",
          ar: "التغذية · الترطيب · النوم · الاستشفاء · الجاهزية",
          fr: "Nutrition · Hydratation · Sommeil · Récupération · Préparation",
          es: "Nutrición · Hidratación · Sueño · Recuperación · Preparación",
        },
        scorePct: curPcts.nutrition_recovery,
        previousPct: prevPcts.nutrition_recovery,
        rawScoreText:
          latest != null
            ? `${formatNumber(latest.nutritionRecoveryScore)} / 20`
            : null,
        haloNode: { x: 688, y: 415 },
        cardNode: { x: 828, y: 435 },
        linePath: "M 688 415 L 756 435 L 828 435",
        subMetrics: [
          {
            label: { en: "Sleep Average", ar: "متوسط النوم", fr: "Sommeil moyen", es: "Sueño promedio" },
            valueText: n?.sleepHoursAvg != null ? `${n.sleepHoursAvg} h` : null,
          },
          {
            label: { en: "Hydration", ar: "الترطيب", fr: "Hydratation", es: "Hidratación" },
            valueText: n?.hydrationScore != null ? `${n.hydrationScore} / 10` : null,
          },
          {
            label: { en: "Recovery Adherence", ar: "الالتزام بالاستشفاء", fr: "Routine récupération", es: "Adherencia recuperación" },
            valueText: n?.recoveryAdherence != null ? `${n.recoveryAdherence} / 10` : null,
          },
          {
            label: { en: "Nutrition Quality", ar: "جودة التغذية", fr: "Qualité nutritionnelle", es: "Calidad nutricional" },
            valueText: n?.nutritionDietQuality != null ? `${n.nutritionDietQuality} / 10` : null,
          },
          {
            label: { en: "Overall Readiness", ar: "مؤشر الجاهزية العام", fr: "Indice de préparation", es: "Índice de preparación" },
            valueText: latest?.readinessScore != null ? `${latest.readinessScore}%` : null,
          },
        ],
      },
    ];
  }, [latest, curPcts, prevPcts, formatNumber]);

  const leftCards = categories.filter((c) => c.side === "left");
  const rightCards = categories.filter((c) => c.side === "right");
  const focusedId = hoveredCategory || activeCategory;
  const selectedSpec =
    categories.find((c) => c.id === activeCategory) || categories[0];

  const renderDelta = (cur: number | null, prev: number | null) => {
    if (cur === null || prev === null) return null;
    const diff = cur - prev;
    if (diff === 0) {
      return (
        <span className="text-[11px] font-mono tabular-nums text-emerald-200/60">
          0%
        </span>
      );
    }
    return (
      <span
        className={`inline-flex items-center gap-0.5 text-[11px] font-mono tabular-nums font-bold ${
          diff > 0 ? "text-lime-300" : "text-rose-300"
        }`}
      >
        {diff > 0 ? (
          <TrendingUp className="w-3 h-3" />
        ) : (
          <TrendingDown className="w-3 h-3" />
        )}
        {diff > 0 ? `+${diff}%` : `${diff}%`}
      </span>
    );
  };

  const renderCategoryCard = (cat: PerformanceCategorySpec) => {
    const Icon = cat.icon;
    const isActive = activeCategory === cat.id;
    const isFocused = focusedId === cat.id;

    return (
      <button
        key={cat.id}
        type="button"
        dir={isRTL ? "rtl" : "ltr"}
        onClick={() => setActiveCategory(cat.id)}
        onMouseEnter={() => setHoveredCategory(cat.id)}
        onMouseLeave={() => setHoveredCategory(null)}
        className={`w-full text-start rounded-2xl p-4 transition-all duration-200 cursor-pointer border backdrop-blur-xs flex items-center gap-3.5 ${
          isActive
            ? "bg-[#083320]/95 border-lime-300/80 shadow-[0_0_24px_rgba(190,242,100,0.14)]"
            : isFocused
            ? "bg-[#072b1b]/90 border-lime-300/50"
            : "bg-[#052216]/85 border-emerald-800/75 hover:border-emerald-600/80"
        }`}
      >
        <CircularProgressRing
          pct={cat.scorePct}
          size={62}
          strokeWidth={4.5}
          isHighlighted={isFocused}
        />

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-extrabold tracking-wide text-white flex items-center gap-1.5 truncate">
              <Icon
                className={`w-3.5 h-3.5 shrink-0 ${
                  isFocused ? "text-lime-300" : "text-emerald-400"
                }`}
              />
              <span className="truncate">{L(cat.title)}</span>
            </span>
            {renderDelta(cat.scorePct, cat.previousPct)}
          </div>

          <p className="text-[11px] text-emerald-100/65 leading-snug line-clamp-2">
            {L(cat.descriptors)}
          </p>

          <div className="flex items-center justify-between gap-2 pt-0.5 text-[10px] font-mono tabular-nums text-emerald-200/60">
            <span>
              {cat.scorePct !== null
                ? cat.rawScoreText || `${cat.scorePct}%`
                : L({
                    en: "Not Assessed",
                    ar: "غير مُقيَّم",
                    fr: "Non évalué",
                    es: "Sin evaluar",
                  })}
            </span>
            <span className={isActive ? "text-lime-300 font-sans font-bold" : "font-sans"}>
              {isActive
                ? L({ en: "Active", ar: "محدد", fr: "Actif", es: "Activo" })
                : L({ en: "Details", ar: "التفاصيل", fr: "Détails", es: "Detalles" })}
            </span>
          </div>
        </div>
      </button>
    );
  };

  const notAssessedText = L({
    en: "Not Assessed",
    ar: "غير مُقيَّم",
    fr: "Non évalué",
    es: "Sin evaluar",
  });

  return (
    <section
      className={`relative overflow-hidden rounded-3xl bg-[#03190f] border border-emerald-900/80 text-white ${
        compact ? "p-4 sm:p-6" : "p-5 sm:p-8"
      }`}
      style={{
        backgroundImage:
          "radial-gradient(ellipse 52% 62% at 50% 48%, rgba(16, 185, 129, 0.16) 0%, rgba(5, 46, 29, 0.25) 45%, rgba(3, 25, 15, 1) 78%)",
      }}
      aria-label={L({
        en: "PLAY FIT Athlete Performance Assessment Infographic",
        ar: "مخطط تقييم الأداء الرياضي الشامل للاعب",
        fr: "Infographie d'évaluation de performance PLAY FIT",
        es: "Infografía de evaluación de rendimiento PLAY FIT",
      })}
    >
      {/* Top Header Strip */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-emerald-800/50 pb-5">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 text-xs text-lime-300 font-bold tracking-wide">
            <Activity className="w-3.5 h-3.5 shrink-0" />
            <span>
              PLAY FIT ·{" "}
              {L({
                en: "Athlete Performance Assessment",
                ar: "تقييم الأداء الرياضي الشامل",
                fr: "Évaluation de Performance Athlétique",
                es: "Evaluación de Rendimiento Atlético",
              })}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight text-balance">
              {athlete.fullName}
            </h2>
            {athletesList && athletesList.length > 1 && onSelectAthlete && (
              <select
                value={athlete.id}
                onChange={(e) => onSelectAthlete(e.target.value)}
                aria-label={L({
                  en: "Select Athlete",
                  ar: "اختر اللاعب",
                  fr: "Choisir un athlète",
                  es: "Seleccionar atleta",
                })}
                className="px-3 py-1.5 rounded-lg bg-[#062618] border border-emerald-700/80 text-xs font-bold text-white focus:border-lime-300 focus:outline-hidden cursor-pointer"
              >
                {athletesList.map((a) => (
                  <option key={a.id} value={a.id} className="bg-[#03190f] text-white">
                    {a.fullName} ({a.athleteCode})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-emerald-100/70">
            <span className="font-mono tabular-nums text-emerald-200/90">
              {athlete.athleteCode}
            </span>
            <span aria-hidden="true">·</span>
            <span>{athlete.sport}</span>
            {athlete.position && (
              <>
                <span aria-hidden="true">·</span>
                <span>{athlete.position}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {latest
                ? `${L({
                    en: "Assessed",
                    ar: "آخر تقييم",
                    fr: "Évalué le",
                    es: "Evaluado",
                  })} ${latest.assessmentDate}`
                : L({
                    en: "No stored assessment yet",
                    ar: "لا يوجد تقييم مسجل بعد",
                    fr: "Aucune évaluation enregistrée",
                    es: "Sin evaluación registrada",
                  })}
            </span>
          </div>
        </div>

        {/* Overall Index & Readiness Gauges */}
        <div className="flex items-center gap-5 shrink-0 self-start md:self-center">
          <div className="flex items-center gap-3">
            <CircularProgressRing
              pct={curPcts.overall}
              size={68}
              strokeWidth={5}
              isHighlighted={curPcts.overall !== null}
            />
            <div className="text-xs leading-tight">
              <span className="text-emerald-200/70 block text-[11px]">
                {L({
                  en: "Overall Index",
                  ar: "المؤشر العام",
                  fr: "Indice global",
                  es: "Índice global",
                })}
              </span>
              <strong className="font-mono tabular-nums text-white text-sm">
                {latest ? `${formatNumber(latest.totalScore)} / 100` : "—"}
              </strong>
              <div className="mt-0.5">
                {renderDelta(curPcts.overall, prevPcts.overall)}
              </div>
            </div>
          </div>

          <div className="h-10 w-px bg-emerald-800/70 hidden sm:block" />

          <div className="hidden sm:flex items-center gap-3">
            <CircularProgressRing
              pct={curPcts.readiness}
              size={68}
              strokeWidth={5}
            />
            <div className="text-xs leading-tight">
              <span className="text-emerald-200/70 block text-[11px]">
                {L({
                  en: "Readiness",
                  ar: "الجاهزية",
                  fr: "Préparation",
                  es: "Preparación",
                })}
              </span>
              <strong className="font-mono tabular-nums text-lime-300 text-sm">
                {curPcts.readiness !== null ? `${curPcts.readiness}%` : "—"}
              </strong>
              <div className="mt-0.5">
                {renderDelta(curPcts.readiness, prevPcts.readiness)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DESKTOP & LANDSCAPE TABLET INFOGRAPHIC STAGE (dir="ltr" preserves exact SVG line geometry; card internals use active RTL/LTR) */}
      <div className="hidden lg:block relative my-4" dir="ltr">
        {/* Glowing SVG Connection Lines Layer */}
        <svg
          viewBox="0 0 1200 620"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
          aria-hidden="true"
        >
          <defs>
            <filter id="pfLineGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle central ambient calibration rings (NOT anatomical labels) */}
          <ellipse
            cx="600"
            cy="310"
            rx="126"
            ry="230"
            fill="none"
            stroke="rgba(16, 185, 129, 0.18)"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
          <ellipse
            cx="600"
            cy="310"
            rx="102"
            ry="196"
            fill="none"
            stroke="rgba(190, 242, 100, 0.14)"
            strokeWidth="1"
          />

          {/* 5 Data Connection Lines radiating from the ambient athlete halo */}
          {categories.map((cat) => {
            const isFocused = focusedId === cat.id;
            const hasScore = cat.scorePct !== null;
            const strokeColor = isFocused
              ? "#d9f99d"
              : hasScore
              ? "rgba(190, 242, 100, 0.52)"
              : "rgba(148, 163, 184, 0.3)";

            return (
              <g key={cat.id}>
                {/* Subtle soft glow underlay */}
                <path
                  d={cat.linePath}
                  fill="none"
                  stroke={isFocused ? "rgba(190, 242, 100, 0.45)" : "rgba(190, 242, 100, 0.12)"}
                  strokeWidth={isFocused ? 4.5 : 2.2}
                  filter="url(#pfLineGlow)"
                />
                {/* Crisp precision connector line */}
                <path
                  d={cat.linePath}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isFocused ? 2 : 1.25}
                  strokeDasharray={hasScore ? undefined : "5 5"}
                  style={{ transition: "stroke 200ms ease, stroke-width 200ms ease" }}
                />
                {/* Ambient Halo Origin Node */}
                <circle
                  cx={cat.haloNode.x}
                  cy={cat.haloNode.y}
                  r={isFocused ? 8 : 5.5}
                  fill="rgba(190, 242, 100, 0.18)"
                />
                <circle
                  cx={cat.haloNode.x}
                  cy={cat.haloNode.y}
                  r={isFocused ? 4 : 2.8}
                  fill={isFocused ? "#d9f99d" : hasScore ? "#bef264" : "#64748b"}
                  filter="url(#pfLineGlow)"
                />
                {/* Card Terminal Node */}
                <circle
                  cx={cat.cardNode.x}
                  cy={cat.cardNode.y}
                  r={isFocused ? 4 : 2.6}
                  fill={isFocused ? "#d9f99d" : hasScore ? "#bef264" : "#64748b"}
                />
              </g>
            );
          })}
        </svg>

        {/* 3-Column Balanced Grid matching 1200x620 SVG viewBox */}
        <div className="relative z-20 grid grid-cols-[31%_38%_31%] items-center min-h-[590px]">
          {/* LEFT COLUMN: 3 Performance Categories */}
          <div className="flex flex-col justify-between h-[540px] py-2">
            {leftCards.map((cat) => renderCategoryCard(cat))}
          </div>

          {/* CENTER COLUMN: Full-Body 3D Athletic Human Silhouette */}
          <div className="relative flex flex-col items-center justify-center h-[590px] px-4 select-none">
            <div className="relative w-full max-w-[360px] h-[540px] flex items-center justify-center">
              {!imgFailed ? (
                <img
                  src={silhouetteImg}
                  alt={L({
                    en: "Full-body athletic human silhouette",
                    ar: "مجسم رياضي كامل للاعب",
                    fr: "Silhouette athlétique corps entier",
                    es: "Silueta atlética de cuerpo completo",
                  })}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-contain pointer-events-none"
                  style={{
                    WebkitMaskImage:
                      "radial-gradient(ellipse 68% 88% at 50% 50%, #000 62%, transparent 100%)",
                    maskImage:
                      "radial-gradient(ellipse 68% 88% at 50% 50%, #000 62%, transparent 100%)",
                    filter: "contrast(1.06) brightness(1.04)",
                  }}
                />
              ) : (
                <svg
                  viewBox="0 0 200 440"
                  className="h-[460px] w-auto text-emerald-400/50"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <circle cx="100" cy="48" r="24" />
                  <path d="M62 96c0-10 12-16 38-16s38 6 38 16l18 118c1 8-8 12-14 6l-18-56-4 82 14 152c1 8-12 10-16 2l-18-108-18 108c-4 8-17 6-16-2l14-152-4-82-18 56c-6 6-15 2-14-6z" />
                </svg>
              )}

              {/* Subtle ground ellipse */}
              <div
                className="absolute bottom-3 left-1/2 -translate-x-1/2 w-48 h-4 rounded-full pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse at center, rgba(190, 242, 100, 0.25) 0%, rgba(16, 185, 129, 0.08) 55%, transparent 75%)",
                }}
              />
            </div>

            <p className="text-[11px] font-medium text-emerald-200/60 tracking-wide text-center -mt-2">
              {L({
                en: "Holistic Athlete Performance Model",
                ar: "نموذج الأداء الرياضي الشامل للاعب",
                fr: "Modèle global de performance athlétique",
                es: "Modelo integral de rendimiento atlético",
              })}
            </p>
          </div>

          {/* RIGHT COLUMN: 2 Performance Categories vertically centered for balanced composition */}
          <div className="flex flex-col justify-around h-[470px] py-4">
            {rightCards.map((cat) => renderCategoryCard(cat))}
          </div>
        </div>
      </div>

      {/* MOBILE & PORTRAIT TABLET RESPONSIVE LAYOUT */}
      <div className="lg:hidden relative z-10 my-5 space-y-5">
        <div className="relative flex flex-col items-center justify-center">
          <div className="relative w-64 sm:w-72 h-80 sm:h-96 flex items-center justify-center">
            {!imgFailed ? (
              <img
                src={silhouetteImg}
                alt={L({
                  en: "Full-body athletic human silhouette",
                  ar: "مجسم رياضي كامل للاعب",
                  fr: "Silhouette athlétique corps entier",
                  es: "Silueta atlética de cuerpo completo",
                })}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-contain pointer-events-none"
                style={{
                  WebkitMaskImage:
                    "radial-gradient(ellipse 68% 88% at 50% 50%, #000 62%, transparent 100%)",
                  maskImage:
                    "radial-gradient(ellipse 68% 88% at 50% 50%, #000 62%, transparent 100%)",
                }}
              />
            ) : null}
          </div>

          {/* Vertical glowing connector leading down to the 5 categories */}
          <div className="flex flex-col items-center -mt-2" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-lime-300 shadow-[0_0_8px_#bef264]" />
            <span className="w-px h-6 bg-gradient-to-b from-lime-300/80 to-emerald-700/40" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {categories.map((cat) => renderCategoryCard(cat))}
        </div>
      </div>

      {/* ACTIVE CATEGORY DETAILED METRICS STRIP (100% Real Stored Data) */}
      <div className="relative z-10 mt-2 pt-5 border-t border-emerald-800/55 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <selectedSpec.icon className="w-4 h-4 text-lime-300 shrink-0" />
            <h3 className="text-sm font-black text-white tracking-wide">
              {L(selectedSpec.title)}
            </h3>
            <span className="text-xs font-mono tabular-nums text-lime-300 font-bold">
              {selectedSpec.scorePct !== null
                ? `${selectedSpec.scorePct}%`
                : notAssessedText}
            </span>
            {renderDelta(selectedSpec.scorePct, selectedSpec.previousPct)}
          </div>

          <div className="text-[11px] text-emerald-200/65 flex items-center gap-2 flex-wrap">
            {latest ? (
              <>
                <span>
                  {L({
                    en: "Evaluator:",
                    ar: "المقيّم:",
                    fr: "Évaluateur :",
                    es: "Evaluador:",
                  })}{" "}
                  {latest.evaluatorName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {sortedAssessments.length}{" "}
                  {L({
                    en: sortedAssessments.length === 1 ? "assessment" : "assessments",
                    ar: "تقييم محفوظ",
                    fr: "évaluation(s)",
                    es: "evaluación(es)",
                  })}
                </span>
              </>
            ) : onRecordAssessment ? (
              <button
                type="button"
                onClick={onRecordAssessment}
                className="px-3.5 py-2 rounded-xl bg-lime-300 hover:bg-lime-200 text-[#03190f] font-black text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  {L({
                    en: "Record First Assessment",
                    ar: "تسجيل أول تقييم",
                    fr: "Enregistrer une évaluation",
                    es: "Registrar primera evaluación",
                  })}
                </span>
              </button>
            ) : (
              <span>
                {L({
                  en: "Real assessment data will appear once recorded.",
                  ar: "ستظهر النسب الحقيقية فور تسجيل أول تقييم للاعب.",
                  fr: "Les données réelles apparaîtront après évaluation.",
                  es: "Los datos reales aparecerán al registrar una evaluación.",
                })}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {selectedSpec.subMetrics.map((sub, i) => (
            <div
              key={`${selectedSpec.id}-sub-${i}`}
              className="px-3.5 py-3 rounded-xl bg-[#062618]/75 border border-emerald-800/60 space-y-1"
            >
              <span className="text-[11px] text-emerald-100/70 block leading-snug">
                {L(sub.label)}
              </span>
              <strong
                className={`block font-mono tabular-nums text-base ${
                  sub.valueText ? "text-white" : "text-emerald-200/35 text-xs font-sans font-medium"
                }`}
              >
                {sub.valueText || notAssessedText}
              </strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
