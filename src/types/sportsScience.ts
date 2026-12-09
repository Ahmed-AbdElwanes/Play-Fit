/**
 * PLAY FIT SPORTS SCIENCE & ATHLETE DEVELOPMENT PLATFORM
 * Dedicated Isolated Types & Data Contracts
 */

export type SportsScienceRole = "super_admin" | "coach" | "staff" | "athlete";

export interface BaselineTestInputs {
  // Physical
  sprint30mSec: number;
  verticalJumpCm: number;
  beepTestLevel: number;
  agilityTTestSec: number;
  upperBodyPushups: number;
  sleepHoursAvg: number;
  // Technical
  ballControl: number;        // 1-10
  passingAccuracyPct: number; // 0-100
  tacticalDiscipline: number; // 1-10
  // Mental
  focusUnderPressure: number; // 1-10
  decisionSpeed: number;      // 1-10
  mentalResilience: number;   // 1-10
}

export interface BodyZoneScores {
  mental: number;            // 0-100 (Head & Cognitive)
  cardioRecovery: number;    // 0-100 (Chest: Heart/Lungs & Recovery)
  upperStrength: number;     // 0-100 (Shoulders & Arms)
  coreAgility: number;       // 0-100 (Core, Balance & Agility)
  explosiveLegs: number;     // 0-100 (Thighs/Quads: Sprint & Jump)
  technicalFootwork: number; // 0-100 (Lower Legs/Feet: Ball Control & Precision)
}

export interface HorizonMetrics {
  sprint30mSec: number;
  verticalJumpCm: number;
  passingAccuracyPct: number;
  beepTestLevel: number;
  focusScore: number;        // 0-10
  overallReadiness: number;  // 0-100
}

export type EvolutionHorizonMonths = 6 | 12 | 18 | 24 | 36 | 60 | 120;

export interface EvolutionHorizonProjection {
  months: EvolutionHorizonMonths;
  phaseTitle: string;
  keyMilestone: string;
  zones: BodyZoneScores;
  metrics: HorizonMetrics;
}

export interface TrainingPrescription {
  drillTitle: string;
  targetZone: keyof BodyZoneScores;
  frequency: string;
  expectedImpact: string;
}

export interface EvolutionChatMessage {
  id: string;
  role: "coach" | "ai";
  text: string;
  timestamp: string;
}

export interface AthleteEvolutionProfile {
  baselineTests: BaselineTestInputs;
  baselineZones: BodyZoneScores;
  projections: EvolutionHorizonProjection[];
  workPlan: TrainingPrescription[];
  motivationNote?: string;
  chatHistory: EvolutionChatMessage[];
  lastUpdated: string;
}

export interface BiometricMetricTriple {
  power: number;     // 0-100
  agility: number;   // 0-100
  endurance: number; // 0-100
  testNote?: string;
}

export interface BiometricNodeRecord {
  nodeId: string;
  current: BiometricMetricTriple;
  projected: Record<EvolutionHorizonMonths, BiometricMetricTriple>;
  updatedAt: string;
}

export interface BiometricAiRoadmapPhase {
  horizonLabel: string;
  focusArea: string;
  targetDrills: string[];
  expectedBenchmark: string;
}

export interface BiometricAiAnalysis {
  executiveComparison: string;
  historicalTrendSummary: string;
  motivationMessage: string;
  improvementRoadmap: BiometricAiRoadmapPhase[];
  priorityNodeId?: string;
  generatedAt: string;
  language: string;
}

export interface SportsScienceAthlete {
  id: string;
  athleteCode: string; // e.g. PF-ATH-1001
  fullName: string;
  fullNameEn?: string;
  dateOfBirth: string; // YYYY-MM-DD
  age: number;
  gender: "male" | "female";
  nationality: string;
  location: string;
  currentClub: string;
  sport: string; // e.g. Football, Basketball, Swimming, Tennis, Athletics, Padel
  position: string;
  preferredFoot: "right" | "left" | "both";
  heightCm: number;
  weightKg: number;
  ageGroup: string; // e.g. U14, U16, U18, Senior
  photoUrl: string;
  // SENSITIVE FIELD - RESTRICTED: Never exposed on public profile
  bloodGroup?: string;
  socialLinks: {
    instagram?: string;
    youtube?: string;
    tiktok?: string;
    facebook?: string;
    x?: string;
    website?: string;
  };
  highlightVideoUrl?: string;
  matchArchive: Array<{
    id: string;
    opponent: string;
    matchDate: string;
    videoUrl: string;
    notes?: string;
  }>;
  // Public Showcase visibility toggle
  isPublic: boolean;
  publicSummary?: string;
  status: "active" | "injured" | "recovery" | "inactive";
  evolutionProfile?: AthleteEvolutionProfile;
  biometricNodes?: Record<string, BiometricNodeRecord>;
  biometricsAnalysis?: BiometricAiAnalysis;
  createdAt: string;
  updatedAt: string;
}

export interface SportsScienceAssessment {
  id: string;
  athleteId: string;
  athleteName: string;
  assessmentDate: string;
  evaluatorId: string;
  evaluatorName: string;
  evaluatorRole: string;
  
  // 4 Assessment Pillars (Total 100 points)
  physicalScore: number;         // Max 30 points
  technicalScore: number;        // Max 30 points
  mentalScore: number;           // Max 20 points
  nutritionRecoveryScore: number;// Max 20 points
  totalScore: number;            // Max 100 points
  
  // Documented Scientific Readiness Index (0 - 100%)
  // Formula: (physical * 0.35) + (technical * 0.25) + (mental * 0.20) + (nutrition * 0.20) normalized
  readinessScore: number;
  readinessLevel: "optimal" | "ready" | "needs_recovery" | "high_fatigue";

  // Granular Sub-Metrics
  pillarMetrics: {
    physical: {
      sprint30mSec?: number;
      beepTestLevel?: number;
      verticalJumpCm?: number;
      agilityTTestSec?: number;
      flexibilityCm?: number;
      endurancePushups?: number;
      vo2MaxEstimate?: number;
    };
    technical: {
      ballControl?: number;        // 1-10
      passingAccuracyPct?: number;  // %
      decisionMakingSpeed?: number; // 1-10
      tacticalDiscipline?: number;  // 1-10
      firstTouchSkill?: number;     // 1-10
    };
    mental: {
      focusUnderPressure?: number;  // 1-10
      resilience?: number;          // 1-10
      leadershipCommunication?: number; // 1-10
      competitiveMindset?: number;  // 1-10
    };
    nutritionRecovery: {
      sleepHoursAvg?: number;       // hours
      hydrationScore?: number;      // 1-10
      recoveryAdherence?: number;   // 1-10
      nutritionDietQuality?: number;// 1-10
    };
  };

  notes?: string;
  status: "draft" | "completed" | "verified";
  isPublishedToProfile: boolean;
  createdAt: string;
}

export interface SportsScienceGoal {
  id: string;
  athleteId: string;
  title: string;
  category: "physical" | "technical" | "mental" | "nutrition_recovery";
  baselineValue: number;
  targetValue: number;
  currentValue: number;
  unit: string; // e.g. sec, cm, kg, %
  startDate: string;
  targetDate: string;
  progressPct: number; // 0 - 100%
  status: "in_progress" | "achieved" | "delayed" | "paused";
  evaluatorComments?: string;
  microCycleWeek?: number;
}

export interface SportsScienceTestTemplate {
  id: string;
  name: string;
  nameAr: string;
  category: "physical" | "technical" | "mental" | "nutrition_recovery";
  unit: string;
  instructions: string;
  instructionsAr: string;
  scoringRules: string;
  scoringRulesAr: string;
  targetSports: string[];
  ageGroups: string[];
  referenceStandardInfo?: string;
  isStandard: boolean;
}

export interface VideoObservation {
  id: string;
  timestampSeconds: number;
  timestampLabel: string; // e.g. "01:24"
  category: "technical" | "biomechanical_symmetry" | "tactical" | "corrective_drill";
  note: string;
  // Explicitly labeled visual estimate (NOT medical/objective laboratory sensor)
  jointAngleEstDeg?: number;
  drillRecommendation?: string;
}

export interface SportsScienceVideoAnalysis {
  id: string;
  athleteId: string;
  athleteName: string;
  title: string;
  videoUrl: string;
  analysisDate: string;
  observations: VideoObservation[];
  symmetryNotes: string;
  correctiveDrillsSummary: string;
  evaluatorName: string;
  createdAt: string;
}

export interface SportsScienceEndorsement {
  id: string;
  athleteId: string;
  authorName: string;
  authorRole: string; // e.g. Coach, Scout, Physical Trainer
  organization: string;
  comment: string;
  rating: number; // 1-5
  isApproved: boolean;
  createdAt: string;
}

export interface SportsScienceAuditLog {
  id: string;
  action: string;
  performedBy: string;
  entityType: string;
  entityId: string;
  timestamp: string;
  details?: string;
}

export interface SportsScienceSettings {
  id: string;
  primaryAdminEmail: string;
  platformTitleAr: string;
  platformTitleEn: string;
  allowPublicShowcase: boolean;
  defaultAssessmentPillars: {
    physicalMax: number;
    technicalMax: number;
    mentalMax: number;
    nutritionRecoveryMax: number;
  };
  contactHotlines: {
    directorFinance: string;
    customerService: string[];
    sales: string[];
    nutrition: string[];
  };
}
