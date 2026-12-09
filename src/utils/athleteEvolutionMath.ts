import {
  BaselineTestInputs,
  BodyZoneScores,
  EvolutionHorizonMonths,
  HorizonMetrics,
  SportsScienceAssessment,
  SportsScienceAthlete,
} from "../types/sportsScience";

export const EVOLUTION_HORIZONS: EvolutionHorizonMonths[] = [
  6, 12, 18, 24, 36, 60, 120,
];

export type BodyZoneKey = keyof BodyZoneScores;

export interface BodyZoneMeta {
  key: BodyZoneKey;
  labelAr: string;
  labelEn: string;
  labelFr: string;
  labelEs: string;
  subAr: string;
  subEn: string;
  subFr: string;
  subEs: string;
  color: string;
  glowColor: string;
  side: "left" | "right";
  // Anchor coordinates on the 420x520 SVG anatomical stage
  anchorX: number;
  anchorY: number;
  // Target card connection coordinates
  elbowX: number;
  elbowY: number;
  targetX: number;
  targetY: number;
}

export const BODY_ZONE_META: BodyZoneMeta[] = [
  {
    key: "mental",
    labelAr: "القدرات الذهنية والتركيز",
    labelEn: "Mental & Cognitive",
    labelFr: "Mental & Cognitif",
    labelEs: "Mental y Cognitivo",
    subAr: "سرعة القرار • الثبات تحت الضغط",
    subEn: "Decision Speed • Composure",
    subFr: "Vitesse de Décision • Sang-froid",
    subEs: "Velocidad de Decisión • Temple",
    color: "#f59e0b",
    glowColor: "rgba(245, 158, 11, 0.45)",
    side: "left",
    anchorX: 210,
    anchorY: 56,
    elbowX: 132,
    elbowY: 56,
    targetX: 88,
    targetY: 56,
  },
  {
    key: "cardioRecovery",
    labelAr: "التحمل القلبي والاستشفاء",
    labelEn: "Cardio & Recovery",
    labelFr: "Cardio & Récupération",
    labelEs: "Cardio y Recuperación",
    subAr: "القلب والرئتين • مستوى Yo-Yo",
    subEn: "Aerobic Engine • Sleep Recovery",
    subFr: "Capacité Aérobie • Récupération",
    subEs: "Motor Aeróbico • Recuperación",
    color: "#10b981",
    glowColor: "rgba(16, 185, 129, 0.45)",
    side: "right",
    anchorX: 224,
    anchorY: 136,
    elbowX: 288,
    elbowY: 96,
    targetX: 332,
    targetY: 96,
  },
  {
    key: "upperStrength",
    labelAr: "القوة العضلية للجزء العلوي",
    labelEn: "Upper Body Power",
    labelFr: "Puissance Haut du Corps",
    labelEs: "Potencia Tren Superior",
    subAr: "الأكتاف والذراعين • الالتحامات",
    subEn: "Shoulders & Arms • Duels",
    subFr: "Épaules & Bras • Duels",
    subEs: "Hombros y Brazos • Duelos",
    color: "#38bdf8",
    glowColor: "rgba(56, 189, 248, 0.45)",
    side: "left",
    anchorX: 158,
    anchorY: 148,
    elbowX: 120,
    elbowY: 186,
    targetX: 88,
    targetY: 186,
  },
  {
    key: "coreAgility",
    labelAr: "ثبات الجذع والرشاقة",
    labelEn: "Core Stability & Agility",
    labelFr: "Gainage & Agilité",
    labelEs: "Estabilidad Core y Agilidad",
    subAr: "تغيير الاتجاه • التوازن الحركي",
    subEn: "T-Test Agility • Kinetic Balance",
    subFr: "Agilité T-Test • Équilibre Cinétique",
    subEs: "Agilidad T-Test • Equilibrio Cinético",
    color: "#2dd4bf",
    glowColor: "rgba(45, 212, 191, 0.45)",
    side: "right",
    anchorX: 214,
    anchorY: 218,
    elbowX: 286,
    elbowY: 232,
    targetX: 332,
    targetY: 232,
  },
  {
    key: "explosiveLegs",
    labelAr: "الانفجار العضلي والسرعة",
    labelEn: "Explosive Legs & Sprint",
    labelFr: "Explosivité Jambes & Sprint",
    labelEs: "Piernas Explosivas y Sprint",
    subAr: "سرعة 30م • الوثب العمودي",
    subEn: "30m Sprint • Vertical Jump",
    subFr: "Sprint 30m • Détente Verticale",
    subEs: "Sprint 30m • Salto Vertical",
    color: "#a78bfa",
    glowColor: "rgba(167, 139, 250, 0.45)",
    side: "left",
    anchorX: 184,
    anchorY: 318,
    elbowX: 124,
    elbowY: 334,
    targetX: 88,
    targetY: 334,
  },
  {
    key: "technicalFootwork",
    labelAr: "المهارة الفنية والتحكم",
    labelEn: "Technical Footwork",
    labelFr: "Maîtrise Technique & Appuis",
    labelEs: "Técnica y Juego de Pies",
    subAr: "دقة التمرير • التحكم والانضباط",
    subEn: "Ball Mastery • Passing Accuracy",
    subFr: "Contrôle Balle • Précision Passes",
    subEs: "Control de Balón • Precisión Pases",
    color: "#fb7185",
    glowColor: "rgba(251, 113, 133, 0.45)",
    side: "right",
    anchorX: 232,
    anchorY: 430,
    elbowX: 286,
    elbowY: 404,
    targetX: 332,
    targetY: 404,
  },
];

export function getBodyZoneLabel(
  meta: BodyZoneMeta,
  lang: "en" | "ar" | "fr" | "es"
): string {
  if (lang === "ar") return meta.labelAr;
  if (lang === "fr") return meta.labelFr;
  if (lang === "es") return meta.labelEs;
  return meta.labelEn;
}

export function getBodyZoneSub(
  meta: BodyZoneMeta,
  lang: "en" | "ar" | "fr" | "es"
): string {
  if (lang === "ar") return meta.subAr;
  if (lang === "fr") return meta.subFr;
  if (lang === "es") return meta.subEs;
  return meta.subEn;
}

function clampScore(val: number, min = 10, max = 99): number {
  if (!Number.isFinite(val)) return min;
  return Math.round(Math.max(min, Math.min(max, val)));
}

export function extractDefaultBaselineTests(
  athlete: SportsScienceAthlete,
  latestAssessment?: SportsScienceAssessment
): BaselineTestInputs {
  const p = latestAssessment?.pillarMetrics?.physical;
  const t = latestAssessment?.pillarMetrics?.technical;
  const m = latestAssessment?.pillarMetrics?.mental;
  const n = latestAssessment?.pillarMetrics?.nutritionRecovery;

  const isYounger = athlete.age > 0 && athlete.age < 16;

  return {
    sprint30mSec: p?.sprint30mSec ?? (isYounger ? 4.45 : 4.18),
    verticalJumpCm: p?.verticalJumpCm ?? (isYounger ? 46 : 54),
    beepTestLevel: p?.beepTestLevel ?? (isYounger ? 9.5 : 11.2),
    agilityTTestSec: p?.agilityTTestSec ?? (isYounger ? 10.2 : 9.55),
    upperBodyPushups: p?.endurancePushups ?? (isYounger ? 28 : 38),
    sleepHoursAvg: n?.sleepHoursAvg ?? 7.8,
    ballControl: t?.ballControl ?? 7.6,
    passingAccuracyPct: t?.passingAccuracyPct ?? 81,
    tacticalDiscipline: t?.tacticalDiscipline ?? 7.5,
    focusUnderPressure: m?.focusUnderPressure ?? 7.4,
    decisionSpeed: t?.decisionMakingSpeed ?? 7.5,
    mentalResilience: m?.resilience ?? 7.6,
  };
}

export function calculateBaselineZones(tests: BaselineTestInputs): BodyZoneScores {
  // Mental: average of focus, decision speed, resilience (1-10 scale -> 0-100)
  const mentalRaw =
    ((tests.focusUnderPressure * 0.36 +
      tests.decisionSpeed * 0.34 +
      tests.mentalResilience * 0.30) /
      10) *
    100;

  // Cardio & Recovery: beepTestLevel (max ~15) + sleep quality (optimal ~8.5h)
  const beepPct = Math.min(100, (tests.beepTestLevel / 14.5) * 100);
  const sleepPct = Math.min(100, (tests.sleepHoursAvg / 8.5) * 100);
  const cardioRaw = beepPct * 0.72 + sleepPct * 0.28;

  // Upper Strength: pushups (55 reps = ~95 score)
  const upperRaw = (tests.upperBodyPushups / 56) * 100;

  // Core & Agility: T-test agility (8.4s = elite ~98, 12.0s = ~45) + tactical discipline
  const agilityNorm = ((12.2 - tests.agilityTTestSec) / (12.2 - 8.3)) * 100;
  const coreRaw = agilityNorm * 0.7 + (tests.tacticalDiscipline / 10) * 100 * 0.3;

  // Explosive Legs: 30m sprint (3.65s = elite ~98, 5.2s = ~45) + vertical jump (72cm = ~98)
  const sprintNorm = ((5.25 - tests.sprint30mSec) / (5.25 - 3.65)) * 100;
  const jumpNorm = (tests.verticalJumpCm / 72) * 100;
  const legsRaw = sprintNorm * 0.55 + jumpNorm * 0.45;

  // Technical Footwork: ball control, passing accuracy %, tactical discipline
  const footworkRaw =
    (tests.ballControl / 10) * 100 * 0.4 +
    tests.passingAccuracyPct * 0.4 +
    (tests.tacticalDiscipline / 10) * 100 * 0.2;

  return {
    mental: clampScore(mentalRaw, 20, 99),
    cardioRecovery: clampScore(cardioRaw, 20, 99),
    upperStrength: clampScore(upperRaw, 20, 99),
    coreAgility: clampScore(coreRaw, 20, 99),
    explosiveLegs: clampScore(legsRaw, 20, 99),
    technicalFootwork: clampScore(footworkRaw, 20, 99),
  };
}

export function calculateBaselineMetrics(
  tests: BaselineTestInputs,
  zones: BodyZoneScores
): HorizonMetrics {
  const focusScore = Number(
    (
      (tests.focusUnderPressure +
        tests.decisionSpeed +
        tests.mentalResilience) /
      3
    ).toFixed(1)
  );
  const overallReadiness = Math.round(
    (zones.mental +
      zones.cardioRecovery +
      zones.upperStrength +
      zones.coreAgility +
      zones.explosiveLegs +
      zones.technicalFootwork) /
      6
  );

  return {
    sprint30mSec: Number(tests.sprint30mSec.toFixed(2)),
    verticalJumpCm: Math.round(tests.verticalJumpCm),
    passingAccuracyPct: Math.round(tests.passingAccuracyPct),
    beepTestLevel: Number(tests.beepTestLevel.toFixed(1)),
    focusScore,
    overallReadiness,
  };
}
