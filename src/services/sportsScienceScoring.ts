import {
  SportsScienceAssessment,
  SportsScienceAthlete,
} from "../types/sportsScience";

export type LocalizedText = {
  en: string;
  ar: string;
  fr: string;
  es: string;
};

export type BenchmarkAgeKey = "U10" | "U12" | "U14" | "U16" | "U18" | "Senior";

export interface AgeGroupBenchmarks {
  ageKey: BenchmarkAgeKey;
  /** Lower is better (seconds) */
  sprint30m: { elite: number; floor: number; median: number };
  /** Higher is better (cm) */
  jumpCm: { elite: number; floor: number; median: number };
  /** Higher is better (shuttle level) */
  beepLevel: { elite: number; floor: number; median: number };
  /** Lower is better (seconds) */
  agilityTTest: { elite: number; floor: number; median: number };
  /** Higher is better (cm reach) */
  flexibilityCm: { elite: number; floor: number; median: number };
  /** Higher is better (reps) */
  pushups: { elite: number; floor: number; median: number };
  /** Optimal sleep range target (hours) */
  optimalSleepHours: number;
}

const MALE_BENCHMARKS: Record<BenchmarkAgeKey, AgeGroupBenchmarks> = {
  U10: {
    ageKey: "U10",
    sprint30m: { elite: 5.05, floor: 6.45, median: 5.65 },
    jumpCm: { elite: 32, floor: 16, median: 24 },
    beepLevel: { elite: 7.5, floor: 3.0, median: 5.2 },
    agilityTTest: { elite: 11.4, floor: 14.2, median: 12.6 },
    flexibilityCm: { elite: 10, floor: -2, median: 5 },
    pushups: { elite: 22, floor: 5, median: 13 },
    optimalSleepHours: 9.5,
  },
  U12: {
    ageKey: "U12",
    sprint30m: { elite: 4.75, floor: 6.05, median: 5.3 },
    jumpCm: { elite: 37, floor: 20, median: 28 },
    beepLevel: { elite: 9.0, floor: 4.0, median: 6.5 },
    agilityTTest: { elite: 10.8, floor: 13.4, median: 11.9 },
    flexibilityCm: { elite: 10, floor: -2, median: 5 },
    pushups: { elite: 26, floor: 7, median: 16 },
    optimalSleepHours: 9.0,
  },
  U14: {
    ageKey: "U14",
    sprint30m: { elite: 4.4, floor: 5.6, median: 4.9 },
    jumpCm: { elite: 43, floor: 24, median: 34 },
    beepLevel: { elite: 10.6, floor: 5.2, median: 8.0 },
    agilityTTest: { elite: 10.2, floor: 12.6, median: 11.2 },
    flexibilityCm: { elite: 11, floor: -2, median: 6 },
    pushups: { elite: 32, floor: 10, median: 21 },
    optimalSleepHours: 8.75,
  },
  U16: {
    ageKey: "U16",
    sprint30m: { elite: 4.15, floor: 5.2, median: 4.6 },
    jumpCm: { elite: 48, floor: 28, median: 39 },
    beepLevel: { elite: 12.0, floor: 6.5, median: 9.5 },
    agilityTTest: { elite: 9.7, floor: 11.9, median: 10.6 },
    flexibilityCm: { elite: 12, floor: -2, median: 6 },
    pushups: { elite: 38, floor: 12, median: 26 },
    optimalSleepHours: 8.5,
  },
  U18: {
    ageKey: "U18",
    sprint30m: { elite: 4.0, floor: 4.95, median: 4.4 },
    jumpCm: { elite: 52, floor: 31, median: 43 },
    beepLevel: { elite: 13.0, floor: 7.5, median: 10.6 },
    agilityTTest: { elite: 9.4, floor: 11.4, median: 10.2 },
    flexibilityCm: { elite: 12, floor: -2, median: 7 },
    pushups: { elite: 42, floor: 15, median: 30 },
    optimalSleepHours: 8.25,
  },
  Senior: {
    ageKey: "Senior",
    sprint30m: { elite: 3.9, floor: 4.8, median: 4.28 },
    jumpCm: { elite: 55, floor: 33, median: 45 },
    beepLevel: { elite: 13.6, floor: 8.0, median: 11.2 },
    agilityTTest: { elite: 9.15, floor: 11.1, median: 9.95 },
    flexibilityCm: { elite: 12, floor: -2, median: 7 },
    pushups: { elite: 45, floor: 16, median: 32 },
    optimalSleepHours: 8.0,
  },
};

export function resolveAgeGroupKey(ageGroup?: string, age?: number): BenchmarkAgeKey {
  const norm = (ageGroup || "").toUpperCase().replace(/\s+/g, "");
  if (norm.includes("U10") || norm.includes("U9") || norm.includes("U8")) return "U10";
  if (norm.includes("U12") || norm.includes("U11")) return "U12";
  if (norm.includes("U14") || norm.includes("U13")) return "U14";
  if (norm.includes("U16") || norm.includes("U15")) return "U16";
  if (norm.includes("U18") || norm.includes("U17") || norm.includes("U19")) return "U18";
  if (norm.includes("SENIOR") || norm.includes("PRO") || norm.includes("U21") || norm.includes("U23")) {
    return "Senior";
  }
  if (typeof age === "number" && Number.isFinite(age)) {
    if (age <= 10) return "U10";
    if (age <= 12) return "U12";
    if (age <= 14) return "U14";
    if (age <= 16) return "U16";
    if (age <= 18) return "U18";
  }
  return "Senior";
}

/**
 * Returns age- and sex-calibrated sports science reference standards.
 * Female post-pubertal adjustments follow published youth/pro football & athletics norms.
 */
export function getCalibratedBenchmarks(
  athlete?: Pick<SportsScienceAthlete, "ageGroup" | "age" | "gender"> | null
): AgeGroupBenchmarks {
  const key = resolveAgeGroupKey(athlete?.ageGroup, athlete?.age);
  const base = MALE_BENCHMARKS[key];
  if (athlete?.gender !== "female" || key === "U10" || key === "U12") {
    return base;
  }

  return {
    ageKey: base.ageKey,
    sprint30m: {
      elite: Number((base.sprint30m.elite * 1.08).toFixed(2)),
      floor: Number((base.sprint30m.floor * 1.09).toFixed(2)),
      median: Number((base.sprint30m.median * 1.08).toFixed(2)),
    },
    jumpCm: {
      elite: Math.round(base.jumpCm.elite * 0.82),
      floor: Math.round(base.jumpCm.floor * 0.8),
      median: Math.round(base.jumpCm.median * 0.81),
    },
    beepLevel: {
      elite: Number((base.beepLevel.elite * 0.84).toFixed(1)),
      floor: Number((base.beepLevel.floor * 0.82).toFixed(1)),
      median: Number((base.beepLevel.median * 0.83).toFixed(1)),
    },
    agilityTTest: {
      elite: Number((base.agilityTTest.elite * 1.07).toFixed(2)),
      floor: Number((base.agilityTTest.floor * 1.08).toFixed(2)),
      median: Number((base.agilityTTest.median * 1.07).toFixed(2)),
    },
    flexibilityCm: {
      elite: base.flexibilityCm.elite + 2,
      floor: base.flexibilityCm.floor,
      median: base.flexibilityCm.median + 2,
    },
    pushups: {
      elite: Math.round(base.pushups.elite * 0.75),
      floor: Math.round(base.pushups.floor * 0.7),
      median: Math.round(base.pushups.median * 0.72),
    },
    optimalSleepHours: base.optimalSleepHours,
  };
}

/** Continuous normalized interpolation [0..1] */
function scoreHigherBetter(value: number, floor: number, elite: number): number {
  if (!Number.isFinite(value)) return 0;
  if (elite <= floor) return 0.5;
  return Math.max(0, Math.min(1, (value - floor) / (elite - floor)));
}

function scoreLowerBetter(value: number, elite: number, floor: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (floor <= elite) return 0.5;
  return Math.max(0, Math.min(1, (floor - value) / (floor - elite)));
}

/**
 * Validated Léger & Lambert (1988) 20m Shuttle Run VO2max estimate (ml/kg/min).
 * Final stage speed (km/h) = 8.0 + 0.5 * level.
 */
export function estimateVo2Max(beepLevel?: number, age?: number): number | null {
  if (typeof beepLevel !== "number" || !Number.isFinite(beepLevel) || beepLevel <= 0) {
    return null;
  }
  const speedKmh = 8.0 + 0.5 * Math.max(1, beepLevel);
  const clampedAge = typeof age === "number" && Number.isFinite(age) ? Math.max(8, Math.min(45, age)) : 18;
  const raw =
    clampedAge <= 18
      ? 31.025 + 3.238 * speedKmh - 3.248 * clampedAge + 0.1536 * speedKmh * clampedAge
      : 6.592 * speedKmh - 32.678;
  return Number(Math.max(24, Math.min(82, raw)).toFixed(1));
}

/**
 * Validated Sayers (1999) Countermovement Jump Peak Power equation (Watts).
 * Peak Power (W) = 60.7 * jump(cm) + 45.3 * bodyMass(kg) - 2055
 */
export function estimatePeakPower(
  jumpCm?: number,
  weightKg?: number
): { watts: number; relativeWkg: number } | null {
  if (
    typeof jumpCm !== "number" ||
    !Number.isFinite(jumpCm) ||
    jumpCm <= 0 ||
    typeof weightKg !== "number" ||
    !Number.isFinite(weightKg) ||
    weightKg <= 0
  ) {
    return null;
  }
  const watts = Math.max(400, Math.round(60.7 * jumpCm + 45.3 * weightKg - 2055));
  const relativeWkg = Number((watts / weightKg).toFixed(1));
  return { watts, relativeWkg };
}

export function estimateSprintVelocity(
  sprint30mSec?: number
): { ms: number; kmh: number } | null {
  if (typeof sprint30mSec !== "number" || !Number.isFinite(sprint30mSec) || sprint30mSec <= 0) {
    return null;
  }
  const ms = Number((30 / sprint30mSec).toFixed(2));
  const kmh = Number((ms * 3.6).toFixed(1));
  return { ms, kmh };
}

export type PerformanceTier = "elite" | "advanced" | "competitive" | "developing" | "priority";

export function getPerformanceTier(pct: number): {
  tier: PerformanceTier;
  label: LocalizedText;
  badgeClass: string;
} {
  if (pct >= 88) {
    return {
      tier: "elite",
      label: { en: "Elite", ar: "نخبوي", fr: "Élite", es: "Élite" },
      badgeClass: "bg-[#03190f] text-[#bef264] border-emerald-700/60",
    };
  }
  if (pct >= 76) {
    return {
      tier: "advanced",
      label: { en: "Advanced", ar: "متقدم", fr: "Avancé", es: "Avanzado" },
      badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    };
  }
  if (pct >= 64) {
    return {
      tier: "competitive",
      label: { en: "Competitive", ar: "تنافسي", fr: "Compétitif", es: "Competitivo" },
      badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    };
  }
  if (pct >= 50) {
    return {
      tier: "developing",
      label: { en: "Developing", ar: "قيد التطوير", fr: "En progression", es: "En desarrollo" },
      badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }
  return {
    tier: "priority",
    label: { en: "Priority Focus", ar: "أولوية تدريب", fr: "Prioritaire", es: "Prioritario" },
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
  };
}

export interface ScientificScoreInput {
  sprint30mSec: number;
  jumpCm: number;
  beepLevel: number;
  agilityTTestSec: number;
  flexibilityCm: number;
  pushups: number;
  ballControl: number;
  passingAccuracyPct: number;
  firstTouchSkill?: number;
  decisionSpeed: number;
  tacticalDiscipline: number;
  focusUnderPressure: number;
  resilience: number;
  leadership: number;
  competitiveMindset?: number;
  sleepHoursAvg: number;
  hydrationScore: number;
  recoveryAdherence: number;
  dietQuality?: number;
}

export interface ScientificScoreResult {
  ageKey: BenchmarkAgeKey;
  benchmarks: AgeGroupBenchmarks;
  physical: number; // max 30
  technical: number; // max 30
  mental: number; // max 20
  nutrition: number; // max 20
  total: number; // max 100
  readinessPct: number; // 0..100
  level: "optimal" | "ready" | "needs_recovery" | "high_fatigue";
  vo2Max: number | null;
  peakPower: { watts: number; relativeWkg: number } | null;
  sprintVelocity: { ms: number; kmh: number } | null;
  subScoresPct: {
    sprint30m: number;
    jumpCm: number;
    beepLevel: number;
    agilityTTest: number;
    flexibilityCm: number;
    pushups: number;
    sleep: number;
  };
}

/**
 * Continuous, age-calibrated sports science scoring engine.
 * Eliminates coarse stair-step cutoffs so every real field improvement reflects accurately.
 */
export function calculateScientificAssessment(
  input: ScientificScoreInput,
  athlete?: Pick<SportsScienceAthlete, "ageGroup" | "age" | "gender" | "weightKg"> | null
): ScientificScoreResult {
  const benchmarks = getCalibratedBenchmarks(athlete);

  // 1. Physical Pillar (Max 30 pts — 6 tests × 5.0 pts each, continuous interpolation)
  const sprintNorm = scoreLowerBetter(input.sprint30mSec, benchmarks.sprint30m.elite, benchmarks.sprint30m.floor);
  const jumpNorm = scoreHigherBetter(input.jumpCm, benchmarks.jumpCm.floor, benchmarks.jumpCm.elite);
  const beepNorm = scoreHigherBetter(input.beepLevel, benchmarks.beepLevel.floor, benchmarks.beepLevel.elite);
  const agilityNorm = scoreLowerBetter(
    input.agilityTTestSec,
    benchmarks.agilityTTest.elite,
    benchmarks.agilityTTest.floor
  );
  const flexNorm = scoreHigherBetter(
    input.flexibilityCm,
    benchmarks.flexibilityCm.floor,
    benchmarks.flexibilityCm.elite
  );
  const pushupNorm = scoreHigherBetter(input.pushups, benchmarks.pushups.floor, benchmarks.pushups.elite);

  const physical = Number(
    Math.min(
      30,
      (sprintNorm + jumpNorm + beepNorm + agilityNorm + flexNorm + pushupNorm) * 5
    ).toFixed(1)
  );

  // 2. Technical & Tactical Pillar (Max 30 pts)
  const hasFirstTouch = typeof input.firstTouchSkill === "number" && Number.isFinite(input.firstTouchSkill);
  const technicalRaw = hasFirstTouch
    ? (input.ballControl / 10) * 6.5 +
      (Math.max(0, Math.min(100, input.passingAccuracyPct)) / 100) * 6.5 +
      ((input.firstTouchSkill as number) / 10) * 5.0 +
      (input.decisionSpeed / 10) * 6.0 +
      (input.tacticalDiscipline / 10) * 6.0
    : (input.ballControl / 10) * 8.0 +
      (Math.max(0, Math.min(100, input.passingAccuracyPct)) / 100) * 8.0 +
      (input.decisionSpeed / 10) * 7.0 +
      (input.tacticalDiscipline / 10) * 7.0;
  const technical = Number(Math.max(0, Math.min(30, technicalRaw)).toFixed(1));

  // 3. Mental Pillar (Max 20 pts)
  const hasMindset = typeof input.competitiveMindset === "number" && Number.isFinite(input.competitiveMindset);
  const mentalRaw = hasMindset
    ? (input.focusUnderPressure / 10) * 5.5 +
      (input.resilience / 10) * 5.5 +
      (input.leadership / 10) * 4.5 +
      ((input.competitiveMindset as number) / 10) * 4.5
    : (input.focusUnderPressure / 10) * 7.0 +
      (input.resilience / 10) * 7.0 +
      (input.leadership / 10) * 6.0;
  const mental = Number(Math.max(0, Math.min(20, mentalRaw)).toFixed(1));

  // 4. Nutrition & Recovery Pillar (Max 20 pts)
  // Continuous sleep curve peaking at optimalSleepHours (gentle penalty for severe undersleep < 5.5h)
  const sleepNorm = scoreHigherBetter(input.sleepHoursAvg, 4.8, benchmarks.optimalSleepHours);
  const hasDiet = typeof input.dietQuality === "number" && Number.isFinite(input.dietQuality);
  const nutritionRaw = hasDiet
    ? sleepNorm * 5.5 +
      (input.hydrationScore / 10) * 5.0 +
      (input.recoveryAdherence / 10) * 4.75 +
      ((input.dietQuality as number) / 10) * 4.75
    : sleepNorm * 7.0 +
      (input.hydrationScore / 10) * 7.0 +
      (input.recoveryAdherence / 10) * 6.0;
  const nutrition = Number(Math.max(0, Math.min(20, nutritionRaw)).toFixed(1));

  const total = Number((physical + technical + mental + nutrition).toFixed(1));

  // Weighted Readiness Index: Physical 35% + Technical 25% + Mental 20% + Recovery 20%
  const readinessPct = Math.round(
    (physical / 30) * 35 +
      (technical / 30) * 25 +
      (mental / 20) * 20 +
      (nutrition / 20) * 20
  );

  let level: "optimal" | "ready" | "needs_recovery" | "high_fatigue" = "ready";
  if (readinessPct >= 85) level = "optimal";
  else if (readinessPct >= 72) level = "ready";
  else if (readinessPct >= 60) level = "needs_recovery";
  else level = "high_fatigue";

  return {
    ageKey: benchmarks.ageKey,
    benchmarks,
    physical,
    technical,
    mental,
    nutrition,
    total,
    readinessPct,
    level,
    vo2Max: estimateVo2Max(input.beepLevel, athlete?.age),
    peakPower: estimatePeakPower(input.jumpCm, athlete?.weightKg),
    sprintVelocity: estimateSprintVelocity(input.sprint30mSec),
    subScoresPct: {
      sprint30m: Math.round(sprintNorm * 100),
      jumpCm: Math.round(jumpNorm * 100),
      beepLevel: Math.round(beepNorm * 100),
      agilityTTest: Math.round(agilityNorm * 100),
      flexibilityCm: Math.round(flexNorm * 100),
      pushups: Math.round(pushupNorm * 100),
      sleep: Math.round(sleepNorm * 100),
    },
  };
}

export interface MetricInsight {
  key: string;
  label: LocalizedText;
  valueText: string;
  targetText: string;
  pct: number;
  pillar: "physical" | "technical" | "mental" | "nutrition";
  drill: LocalizedText;
}

/**
 * Generates automatic strengths & priority focus diagnostics strictly from stored metrics.
 */
export function buildAssessmentInsights(
  assessment: SportsScienceAssessment,
  athlete?: Pick<SportsScienceAthlete, "ageGroup" | "age" | "gender" | "weightKg"> | null
): {
  ageKey: BenchmarkAgeKey;
  strengths: MetricInsight[];
  priorities: MetricInsight[];
  allMetrics: MetricInsight[];
  vo2Max: number | null;
  peakPower: { watts: number; relativeWkg: number } | null;
  sprintVelocity: { ms: number; kmh: number } | null;
} {
  const b = getCalibratedBenchmarks(athlete);
  const p = assessment.pillarMetrics?.physical || {};
  const t = assessment.pillarMetrics?.technical || {};
  const m = assessment.pillarMetrics?.mental || {};
  const n = assessment.pillarMetrics?.nutritionRecovery || {};

  const items: MetricInsight[] = [];

  if (typeof p.sprint30mSec === "number" && p.sprint30mSec > 0) {
    items.push({
      key: "sprint30m",
      pillar: "physical",
      label: { en: "30m Acceleration", ar: "تسارع وسرعة 30م", fr: "Sprint 30m", es: "Sprint 30m" },
      valueText: `${p.sprint30mSec}s`,
      targetText: `≤ ${b.sprint30m.elite}s`,
      pct: Math.round(scoreLowerBetter(p.sprint30mSec, b.sprint30m.elite, b.sprint30m.floor) * 100),
      drill: {
        en: "2×/wk resisted 10–20m starts, wall-drive mechanics & flying 15m sprints (full 3m rest).",
        ar: "مرتان أسبوعياً: انطلاقات مقاومة 10–20م + ميكانيكا الدفع + عدو طائر 15م براحة كاملة 3 دقائق.",
        fr: "2×/sem : départs résistés 10–20m et sprints lancés 15m (repos complet 3 min).",
        es: "2×/sem: salidas resistidas 10–20m y sprints lanzados 15m (descanso 3 min).",
      },
    });
  }

  if (typeof p.verticalJumpCm === "number" && p.verticalJumpCm > 0) {
    items.push({
      key: "jumpCm",
      pillar: "physical",
      label: { en: "Explosive Power (CMJ)", ar: "القوة الانفجارية (CMJ)", fr: "Puissance (CMJ)", es: "Potencia (CMJ)" },
      valueText: `${p.verticalJumpCm} cm`,
      targetText: `≥ ${b.jumpCm.elite} cm`,
      pct: Math.round(scoreHigherBetter(p.verticalJumpCm, b.jumpCm.floor, b.jumpCm.elite) * 100),
      drill: {
        en: "Low-volume plyometrics: 4×5 box jumps, drop jumps & trap-bar jump squats.",
        ar: "بليومتريك منخفض الحجم: 4×5 قفز صندوق + قفز ارتدادي + سكوات انفجاري خفيف.",
        fr: "Pliométrie : 4×5 box jumps, sauts réactifs et squat jumps.",
        es: "Pliometría: 4×5 saltos al cajón, drop jumps y sentadillas con salto.",
      },
    });
  }

  if (typeof p.beepTestLevel === "number" && p.beepTestLevel > 0) {
    items.push({
      key: "beepLevel",
      pillar: "physical",
      label: { en: "Aerobic Capacity", ar: "التحمل الهوائي (Beep)", fr: "Endurance aérobie", es: "Capacidad aeróbica" },
      valueText: `Lv ${p.beepTestLevel}`,
      targetText: `≥ ${b.beepLevel.elite}`,
      pct: Math.round(scoreHigherBetter(p.beepTestLevel, b.beepLevel.floor, b.beepLevel.elite) * 100),
      drill: {
        en: "High-intensity intervals: 15s:15s shuttle runs at 105% MAS + Zone 2 recovery runs.",
        ar: "تدريب فتري عالي الشدة: جري مكوكي 15ث عمل / 15ث راحة + جري استشفائي منخفض الشدة.",
        fr: "Intermittent 15s/15s à 105% VMA + footing zone 2.",
        es: "Intervalos 15s/15s al 105% VAM + trote regenerativo zona 2.",
      },
    });
  }

  if (typeof p.agilityTTestSec === "number" && p.agilityTTestSec > 0) {
    items.push({
      key: "agility",
      pillar: "physical",
      label: { en: "Agility & COD", ar: "الرشاقة وتغيير الاتجاه", fr: "Agilité & COD", es: "Agilidad y COD" },
      valueText: `${p.agilityTTestSec}s`,
      targetText: `≤ ${b.agilityTTest.elite}s`,
      pct: Math.round(scoreLowerBetter(p.agilityTTestSec, b.agilityTTest.elite, b.agilityTTest.floor) * 100),
      drill: {
        en: "Eccentric braking drills, 5-0-5 deceleration turns & reactive mirror shuffles.",
        ar: "تمارين الكبح والتباطؤ، التفاف 5-0-5، وتحركات جانبية تفاعلية بإشارة المدرب.",
        fr: "Freinage excentrique, changements 5-0-5 et déplacements latéraux réactifs.",
        es: "Frenado excéntrico, giros 5-0-5 y desplazamientos laterales reactivos.",
      },
    });
  }

  if (typeof p.flexibilityCm === "number") {
    items.push({
      key: "flexibility",
      pillar: "physical",
      label: { en: "Posterior Mobility", ar: "المرونة الحركية", fr: "Mobilité", es: "Movilidad" },
      valueText: `${p.flexibilityCm} cm`,
      targetText: `≥ ${b.flexibilityCm.elite} cm`,
      pct: Math.round(scoreHigherBetter(p.flexibilityCm, b.flexibilityCm.floor, b.flexibilityCm.elite) * 100),
      drill: {
        en: "10-min daily hamstring/hip-flexor PNF stretching & eccentric Romanian deadlifts.",
        ar: "10 دقائق يومياً إطالات PNF للخلفية والورك مع تقوية لا مركزية لعضلات الفخذ الخلفية.",
        fr: "10 min/jour d'étirements PNF ischio-jambiers/hanches.",
        es: "10 min/día de estiramientos PNF de isquiotibiales y cadera.",
      },
    });
  }

  if (typeof p.endurancePushups === "number" && p.endurancePushups > 0) {
    items.push({
      key: "pushups",
      pillar: "physical",
      label: { en: "Upper-Body Endurance", ar: "تحمل الجزء العلوي", fr: "Force haut du corps", es: "Resistencia tren superior" },
      valueText: `${p.endurancePushups}`,
      targetText: `≥ ${b.pushups.elite}`,
      pct: Math.round(scoreHigherBetter(p.endurancePushups, b.pushups.floor, b.pushups.elite) * 100),
      drill: {
        en: "Tempo push-ups (3-1-1), inverted rows & anti-rotation core planks 3×/wk.",
        ar: "تمرين ضغط بإيقاع بطيء (3-1-1) + سحب أفقي + بلانك ثبات للجذع 3 مرات أسبوعياً.",
        fr: "Pompes tempo (3-1-1), rowing inversé et gainage 3×/sem.",
        es: "Flexiones con tempo (3-1-1), remo invertido y planchas 3×/sem.",
      },
    });
  }

  if (typeof t.ballControl === "number") {
    items.push({
      key: "ballControl",
      pillar: "technical",
      label: { en: "Ball Control", ar: "التحكم بالكرة", fr: "Contrôle de balle", es: "Control de balón" },
      valueText: `${t.ballControl}/10`,
      targetText: "≥ 9.0/10",
      pct: Math.round(t.ballControl * 10),
      drill: {
        en: "Directional first-touch rondos & high-tempo tight-space dribbling gates.",
        ar: "مربعات روندو بلمسة أولى موجّهة ومراوغة عالية الإيقاع في مساحات ضيقة.",
        fr: "Rondos avec contrôle orienté et conduite en espace réduit.",
        es: "Rondos con control orientado y conducción en espacio reducido.",
      },
    });
  }

  if (typeof t.passingAccuracyPct === "number") {
    items.push({
      key: "passing",
      pillar: "technical",
      label: { en: "Passing Accuracy", ar: "دقة التمرير", fr: "Précision de passe", es: "Precisión de pase" },
      valueText: `${t.passingAccuracyPct}%`,
      targetText: "≥ 90%",
      pct: Math.round(Math.max(0, Math.min(100, t.passingAccuracyPct))),
      drill: {
        en: "Two-foot wall passing circuits + diagonal switch passes under 2-touch limit.",
        ar: "دوائر تمرير بالقدمين (قوية وضعيفة) + تمريرات قطرية تحت قيد لمستين.",
        fr: "Circuits de passes deux pieds et renversements en 2 touches.",
        es: "Circuitos de pase con ambos pies y cambios de orientación a 2 toques.",
      },
    });
  }

  if (typeof t.tacticalDiscipline === "number") {
    items.push({
      key: "tactical",
      pillar: "technical",
      label: { en: "Tactical Discipline", ar: "الالتزام التكتيكي", fr: "Discipline tactique", es: "Disciplina táctica" },
      valueText: `${t.tacticalDiscipline}/10`,
      targetText: "≥ 8.8/10",
      pct: Math.round(t.tacticalDiscipline * 10),
      drill: {
        en: "Small-sided positional games (6v6+2) with video review of defensive compactness.",
        ar: "مباريات مصغّرة موضعية (6×6) مع مراجعة فيديو للتمركز والتقارب الدفاعي.",
        fr: "Jeux de position 6c6 + revue vidéo du placement.",
        es: "Juegos de posición 6v6 + análisis de video de posicionamiento.",
      },
    });
  }

  if (typeof m.focusUnderPressure === "number") {
    items.push({
      key: "focus",
      pillar: "mental",
      label: { en: "Focus Under Pressure", ar: "التركيز تحت الضغط", fr: "Concentration", es: "Concentración" },
      valueText: `${m.focusUnderPressure}/10`,
      targetText: "≥ 8.8/10",
      pct: Math.round(m.focusUnderPressure * 10),
      drill: {
        en: "Pre-scan shoulder-check cues before receiving + 2-min box breathing reset routine.",
        ar: "تدريب المسح البصري قبل الاستلام + روتين تنفس 4-4-4-4 لاستعادة الهدوء.",
        fr: "Prise d'information avant réception + respiration carrée.",
        es: "Escaneo visual previo al pase + rutina de respiración táctica.",
      },
    });
  }

  if (typeof n.sleepHoursAvg === "number" && n.sleepHoursAvg > 0) {
    items.push({
      key: "sleep",
      pillar: "nutrition",
      label: { en: "Sleep Recovery", ar: "جودة وساعات النوم", fr: "Sommeil", es: "Sueño y recuperación" },
      valueText: `${n.sleepHoursAvg}h`,
      targetText: `≥ ${b.optimalSleepHours}h`,
      pct: Math.round(scoreHigherBetter(n.sleepHoursAvg, 4.8, b.optimalSleepHours) * 100),
      drill: {
        en: `Target ${b.optimalSleepHours}h consistent bedtime, zero screens 45m prior & cool dark room.`,
        ar: `استهدف ${b.optimalSleepHours} ساعة نوم منتظمة مع إبعاد الشاشات قبل النوم بـ 45 دقيقة.`,
        fr: `Viser ${b.optimalSleepHours}h de sommeil régulier sans écran 45 min avant.`,
        es: `Apuntar a ${b.optimalSleepHours}h de sueño constante sin pantallas 45 min antes.`,
      },
    });
  }

  const sortedDesc = [...items].sort((a, z) => z.pct - a.pct);
  const sortedAsc = [...items].sort((a, z) => a.pct - z.pct);

  return {
    ageKey: b.ageKey,
    strengths: sortedDesc.slice(0, 2),
    priorities: sortedAsc.filter((x) => x.pct < 92).slice(0, 2),
    allMetrics: items,
    vo2Max:
      typeof p.vo2MaxEstimate === "number" && Number.isFinite(p.vo2MaxEstimate)
        ? p.vo2MaxEstimate
        : estimateVo2Max(p.beepTestLevel, athlete?.age),
    peakPower: estimatePeakPower(p.verticalJumpCm, athlete?.weightKg),
    sprintVelocity: estimateSprintVelocity(p.sprint30mSec),
  };
}

/**
 * Formats a clean numeric delta between two tests.
 * When `lowerIsBetter` is true (e.g., 30m sprint, agility T-test), negative raw diff = improvement.
 */
export function computeMetricDelta(
  current?: number,
  previous?: number,
  lowerIsBetter = false,
  decimals = 1
): { diff: number; text: string; improved: boolean; neutral: boolean } | null {
  if (
    typeof current !== "number" ||
    typeof previous !== "number" ||
    !Number.isFinite(current) ||
    !Number.isFinite(previous)
  ) {
    return null;
  }
  const diff = Number((current - previous).toFixed(decimals));
  if (diff === 0) {
    return { diff: 0, text: "0", improved: false, neutral: true };
  }
  const improved = lowerIsBetter ? diff < 0 : diff > 0;
  const text = `${diff > 0 ? "+" : ""}${diff}`;
  return { diff, text, improved, neutral: false };
}
