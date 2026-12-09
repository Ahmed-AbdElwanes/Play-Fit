import React, { useState, useEffect, useMemo } from "react";
import {
  Activity,
  Check,
  ChevronDown,
  Dumbbell,
  Loader2,
  RotateCcw,
  Save,
  TrendingUp,
  Zap,
  Shield,
  Sparkles,
  Flame,
  AlertCircle,
  Target,
} from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BiometricAiAnalysis,
  BiometricMetricTriple,
  BiometricNodeRecord,
  EvolutionHorizonMonths,
  SportsScienceAssessment,
  SportsScienceAthlete,
} from "../../types/sportsScience";
import { EVOLUTION_HORIZONS } from "../../utils/athleteEvolutionMath";
import { useLanguage } from "../../i18n";
import AthleticHumanBody3D, {
  RegionPerformanceDatum,
  getRegionStatusFromScore,
} from "./AthleticHumanBody3D";
import { BODY_REGION_ORDER, BodyRegionId } from "./athleticAnatomyMesh";
import AthletePerformanceInfographic from "./AthletePerformanceInfographic";

export type BiometricNodeCategory = "muscle" | "joint";

export interface BiometricNodeSpec {
  id: string;
  category: BiometricNodeCategory;
  nameAr: string;
  nameEn: string;
  nameFr: string;
  nameEs: string;
  anatomyAr: string;
  anatomyEn: string;
  anatomyFr: string;
  anatomyEs: string;
  testFocusAr: string;
  testFocusEn: string;
  testFocusFr: string;
  testFocusEs: string;
  // Coordinates on 460x560 SVG wireframe
  x: number;
  y: number;
  mirrorX?: number;
  labelSide: "left" | "right";
  defaultCurrent: BiometricMetricTriple;
}

export const BIOMETRIC_NODES: BiometricNodeSpec[] = [
  {
    id: "cervical_neural",
    category: "joint",
    nameAr: "مفصل العنق والمحور العصبي",
    nameEn: "Cervical & Neural Axis",
    nameFr: "Axe Cervical & Neural",
    nameEs: "Eje Cervical y Neural",
    anatomyAr: "الفقرات العنقية C1–C7",
    anatomyEn: "Cervical Spine C1–C7",
    anatomyFr: "Rachis Cervical C1–C7",
    anatomyEs: "Columna Cervical C1–C7",
    testFocusAr: "سرعة المسح البصري ورد الفعل العصبي",
    testFocusEn: "Visual scanning & neural reaction speed",
    testFocusFr: "Balayage visuel & vitesse de réaction neurale",
    testFocusEs: "Escaneo visual y velocidad de reacción neural",
    x: 230,
    y: 78,
    labelSide: "left",
    defaultCurrent: { power: 72, agility: 81, endurance: 76, testNote: "Reaction 215ms" },
  },
  {
    id: "shoulder_glenohumeral",
    category: "joint",
    nameAr: "مفصل الكتف (الحقاني العضدي)",
    nameEn: "Shoulder Joint (Glenohumeral)",
    nameFr: "Articulation de l'Épaule",
    nameEs: "Articulación del Hombro",
    anatomyAr: "المفصل الكتفي ومدى الحركة",
    anatomyEn: "Glenohumeral Articulation",
    anatomyFr: "Articulation Gléno-humérale",
    anatomyEs: "Articulación Glenohumeral",
    testFocusAr: "ثبات الكتف تحت الالتحام والمدى الحركي",
    testFocusEn: "Overhead stability & rotational ROM",
    testFocusFr: "Stabilité scapulaire & amplitude rotative",
    testFocusEs: "Estabilidad superior y rango rotacional",
    x: 162,
    y: 126,
    mirrorX: 298,
    labelSide: "left",
    defaultCurrent: { power: 74, agility: 78, endurance: 75, testNote: "ROM 175°" },
  },
  {
    id: "deltoids_biceps",
    category: "muscle",
    nameAr: "العضلة الدالية والذراعين",
    nameEn: "Deltoids & Upper Arm",
    nameFr: "Deltoïdes & Bras",
    nameEs: "Deltoides y Brazo",
    anatomyAr: "الدالية • العضلة ذات الرأسين",
    anatomyEn: "Deltoid • Biceps Brachii",
    anatomyFr: "Deltoïde • Biceps Brachial",
    anatomyEs: "Deltoides • Bíceps Braquial",
    testFocusAr: "دفع الجزء العلوي والالتحامات الهوائية",
    testFocusEn: "Upper-body duel force & arm drive",
    testFocusFr: "Force de duel supérieur & impulsion des bras",
    testFocusEs: "Fuerza en duelos y empuje de brazos",
    x: 312,
    y: 168,
    mirrorX: 148,
    labelSide: "right",
    defaultCurrent: { power: 76, agility: 73, endurance: 78, testNote: "38 Push-ups" },
  },
  {
    id: "thoracic_pectorals",
    category: "muscle",
    nameAr: "عضلات الصدر والتنفس",
    nameEn: "Pectorals & Thoracic Cage",
    nameFr: "Pectoraux & Cage Thoracique",
    nameEs: "Pectorales y Caja Torácica",
    anatomyAr: "الصدرية الكبرى • الحجاب الحاجز",
    anatomyEn: "Pectoralis Major • Intercostals",
    anatomyFr: "Grand Pectoral • Intercostaux",
    anatomyEs: "Pectoral Mayor • Intercostales",
    testFocusAr: "السعة الهوائية والاستشفاء بين السبرنتات",
    testFocusEn: "VO2 recovery & repeated sprint ability",
    testFocusFr: "Récupération VO2 & sprints répétés",
    testFocusEs: "Recuperación VO2 y sprints repetidos",
    x: 256,
    y: 152,
    mirrorX: 204,
    labelSide: "right",
    defaultCurrent: { power: 75, agility: 71, endurance: 84, testNote: "Yo-Yo Lv 11.4" },
  },
  {
    id: "core_obliques",
    category: "muscle",
    nameAr: "عضلات الجذع والبطن",
    nameEn: "Core & Obliques",
    nameFr: "Gainage & Obliques",
    nameEs: "Core y Oblicuos",
    anatomyAr: "المستقيمة البطنية • المائلة",
    anatomyEn: "Rectus Abdominis • Obliques",
    anatomyFr: "Grand Droit • Obliques",
    anatomyEs: "Recto Abdominal • Oblicuos",
    testFocusAr: "نقل القوة وتوازن الدوران السريع",
    testFocusEn: "Rotational torque & kinetic transfer",
    testFocusFr: "Couple rotatif & transfert cinétique",
    testFocusEs: "Torque rotacional y transferencia cinética",
    x: 206,
    y: 222,
    mirrorX: 254,
    labelSide: "left",
    defaultCurrent: { power: 79, agility: 83, endurance: 81, testNote: "Plank 145s" },
  },
  {
    id: "hip_pelvic",
    category: "joint",
    nameAr: "مفصل الورك والحوض",
    nameEn: "Hip & Pelvic Joint",
    nameFr: "Articulation Hanche & Bassin",
    nameEs: "Articulación de Cadera y Pelvis",
    anatomyAr: "المفصل الحرقفي الفخذي",
    anatomyEn: "Acetabulofemoral Joint",
    anatomyFr: "Articulation Coxo-fémorale",
    anatomyEs: "Articulación Coxofemoral",
    testFocusAr: "انفجار الخطوة الأولى وتغيير الاتجاه",
    testFocusEn: "First-step burst & hip mobility",
    testFocusFr: "Démarrage explosif & mobilité de hanche",
    testFocusEs: "Arranque en primer paso y movilidad",
    x: 266,
    y: 268,
    mirrorX: 194,
    labelSide: "right",
    defaultCurrent: { power: 81, agility: 84, endurance: 77, testNote: "T-Test 9.45s" },
  },
  {
    id: "quadriceps_glutes",
    category: "muscle",
    nameAr: "عضلات الفخذ الرباعية",
    nameEn: "Quadriceps & Glutes",
    nameFr: "Quadriceps & Fessiers",
    nameEs: "Cuádriceps y Glúteos",
    anatomyAr: "العضلة الرباعية • المأبضية",
    anatomyEn: "Rectus Femoris • Vastus Lateralis",
    anatomyFr: "Droit Fémoral • Vaste Latéral",
    anatomyEs: "Recto Femoral • Vasto Lateral",
    testFocusAr: "الانفجار العضلي والوثب العمودي و30م",
    testFocusEn: "Vertical jump & 30m acceleration",
    testFocusFr: "Détente verticale & accélération 30m",
    testFocusEs: "Salto vertical y aceleración 30m",
    x: 196,
    y: 332,
    mirrorX: 264,
    labelSide: "left",
    defaultCurrent: { power: 83, agility: 79, endurance: 76, testNote: "Jump 56cm" },
  },
  {
    id: "knee_patellar",
    category: "joint",
    nameAr: "مفصل الركبة والرضفة",
    nameEn: "Knee & Patellar Joint",
    nameFr: "Genou & Articulation Patellaire",
    nameEs: "Rodilla y Articulación Rotuliana",
    anatomyAr: "المفصل الظنبوبي الفخذي • ACL",
    anatomyEn: "Tibiofemoral & Patellar Complex",
    anatomyFr: "Complexe Tibio-fémoral • LCA",
    anatomyEs: "Complejo Tibiofemoral • LCA",
    testFocusAr: "ثبات الهبوط والتوقف المفاجئ بدون انحراف",
    testFocusEn: "Deceleration stiffness & landing symmetry",
    testFocusFr: "Décélération & symétrie de réception",
    testFocusEs: "Desaceleración y simetría de aterrizaje",
    x: 262,
    y: 392,
    mirrorX: 198,
    labelSide: "right",
    defaultCurrent: { power: 78, agility: 85, endurance: 79, testNote: "Symmetry 96%" },
  },
  {
    id: "calves_gastrocnemius",
    category: "muscle",
    nameAr: "عضلات السمانة والساق",
    nameEn: "Calves (Gastrocnemius)",
    nameFr: "Mollets (Gastrocnémiens)",
    nameEs: "Gemelos (Gastrocnemio)",
    anatomyAr: "الساق الخلفية • النعلية",
    anatomyEn: "Gastrocnemius • Soleus",
    anatomyFr: "Gastrocnémien • Soléaire",
    anatomyEs: "Gastrocnemio • Sóleo",
    testFocusAr: "ارتداد الجري وتكرار القفزات السريعة",
    testFocusEn: "Reactive stiffness & sprint stride bounce",
    testFocusFr: "Raideur réactive & rebond de foulée",
    testFocusEs: "Rigidez reactiva y rebote de zancada",
    x: 192,
    y: 444,
    mirrorX: 268,
    labelSide: "left",
    defaultCurrent: { power: 80, agility: 84, endurance: 82, testNote: "RSI 2.35" },
  },
  {
    id: "ankle_achilles",
    category: "joint",
    nameAr: "مفصل الكاحل ووتر أخيل",
    nameEn: "Ankle & Achilles Tendon",
    nameFr: "Cheville & Tendon d'Achille",
    nameEs: "Tobillo y Tendón de Aquiles",
    anatomyAr: "المفصل الكاحلي • وتر العرقوب",
    anatomyEn: "Talocrural Joint • Achilles Complex",
    anatomyFr: "Articulation Talocrurale • Achille",
    anatomyEs: "Articulación Talocrural • Aquiles",
    testFocusAr: "الرشاقة في المساحات الضيقة والتحكم بالكرة",
    testFocusEn: "Cutting agility & footwork precision",
    testFocusFr: "Agilité d'appui & précision du pied",
    testFocusEs: "Agilidad de giro y precisión de pies",
    x: 266,
    y: 492,
    mirrorX: 194,
    labelSide: "right",
    defaultCurrent: { power: 77, agility: 88, endurance: 80, testNote: "Dorsiflexion 42°" },
  },
];

function clampMetric(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.round(Math.max(0, Math.min(100, val)));
}

function buildCurveFromCurrent(
  current: BiometricMetricTriple
): Record<EvolutionHorizonMonths, BiometricMetricTriple> {
  // Realistic progressive gains scaling toward 97 ceiling over 120 months
  const factors: Record<EvolutionHorizonMonths, number> = {
    6: 0.16,
    12: 0.30,
    18: 0.42,
    24: 0.54,
    36: 0.68,
    60: 0.84,
    120: 0.94,
  };

  const result = {} as Record<EvolutionHorizonMonths, BiometricMetricTriple>;
  for (const h of EVOLUTION_HORIZONS) {
    const f = factors[h];
    result[h] = {
      power: clampMetric(current.power + (97 - current.power) * f),
      agility: clampMetric(current.agility + (97 - current.agility) * f),
      endurance: clampMetric(current.endurance + (97 - current.endurance) * f),
    };
  }
  return result;
}

function buildDefaultNodeRecord(
  spec: BiometricNodeSpec,
  existing?: BiometricNodeRecord,
  assessment?: SportsScienceAssessment
): BiometricNodeRecord {
  if (existing) {
    return existing;
  }

  // Enrich slightly from latest assessment if available
  const pBonus = assessment ? Math.round((assessment.physicalScore - 22) * 0.8) : 0;
  const current: BiometricMetricTriple = {
    power: clampMetric(spec.defaultCurrent.power + pBonus),
    agility: clampMetric(spec.defaultCurrent.agility + pBonus),
    endurance: clampMetric(spec.defaultCurrent.endurance + pBonus),
    testNote: spec.defaultCurrent.testNote,
  };

  return {
    nodeId: spec.id,
    current,
    projected: buildCurveFromCurrent(current),
    updatedAt: new Date().toISOString(),
  };
}

interface Props {
  athletes: SportsScienceAthlete[];
  assessments: SportsScienceAssessment[];
  selectedAthleteId?: string;
  onSaveAthlete?: (athlete: SportsScienceAthlete) => Promise<void> | void;
  canManage?: boolean;
}

export default function AthleteBiometrics({
  athletes,
  assessments,
  selectedAthleteId: initialAthleteId,
  onSaveAthlete,
  canManage = true,
}: Props) {
  const { language, dir, t, L, formatNumber, formatDate } = useLanguage();

  const [activeAthleteId, setActiveAthleteId] = useState<string>(
    () => initialAthleteId || athletes[0]?.id || ""
  );

  useEffect(() => {
    if (initialAthleteId) {
      setActiveAthleteId(initialAthleteId);
    } else if (!activeAthleteId && athletes[0]?.id) {
      setActiveAthleteId(athletes[0].id);
    }
  }, [initialAthleteId, athletes, activeAthleteId]);

  const activeAthlete = useMemo(
    () => athletes.find((a) => a.id === activeAthleteId) || athletes[0],
    [athletes, activeAthleteId]
  );

  const athleteAssessments = useMemo(() => {
    if (!activeAthlete) return [];
    return assessments
      .filter((a) => a.athleteId === activeAthlete.id)
      .sort(
        (a, b) =>
          new Date(a.assessmentDate).getTime() - new Date(b.assessmentDate).getTime()
      );
  }, [assessments, activeAthlete]);

  const latestAssessment = useMemo(() => {
    if (athleteAssessments.length === 0) return undefined;
    return athleteAssessments[athleteAssessments.length - 1];
  }, [athleteAssessments]);

  // Local editable map of all 10 biometric nodes for the active athlete
  const [nodesState, setNodesState] = useState<Record<string, BiometricNodeRecord>>({});
  const [editedNodeIds, setEditedNodeIds] = useState<Record<string, boolean>>({});
  const [selectedNodeId, setSelectedNodeId] = useState<string>("quadriceps_glutes");
  const [selected3DRegion, setSelected3DRegion] = useState<BodyRegionId | null>("quadriceps");
  const [categoryFilter, setCategoryFilter] = useState<"all" | BiometricNodeCategory>("all");
  const [previewHorizon, setPreviewHorizon] = useState<0 | EvolutionHorizonMonths>(0);
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveDone, setSaveDone] = useState(false);

  // Gemini AI Analysis state
  const [aiAnalysis, setAiAnalysis] = useState<BiometricAiAnalysis | null>(
    () => activeAthlete?.biometricsAnalysis || null
  );
  const [coachFocus, setCoachFocus] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysisError, setAiAnalysisError] = useState<string | null>(null);

  // Sync nodesState & saved AI analysis whenever active athlete changes
  useEffect(() => {
    if (!activeAthlete) return;
    const saved = activeAthlete.biometricNodes || {};
    const built: Record<string, BiometricNodeRecord> = {};
    for (const spec of BIOMETRIC_NODES) {
      built[spec.id] = buildDefaultNodeRecord(spec, saved[spec.id], latestAssessment);
    }
    setNodesState(built);
    setEditedNodeIds({});
    setAiAnalysis(activeAthlete.biometricsAnalysis || null);
    setAiAnalysisError(null);
    setHasUnsaved(false);
    setSaveDone(false);
  }, [activeAthlete?.id, activeAthlete?.biometricNodes, activeAthlete?.biometricsAnalysis, latestAssessment?.id]);

  const activeSpec = useMemo(
    () => BIOMETRIC_NODES.find((n) => n.id === selectedNodeId) || BIOMETRIC_NODES[0],
    [selectedNodeId]
  );

  const activeNodeRecord = nodesState[activeSpec.id] || buildDefaultNodeRecord(activeSpec);

  const filteredSpecs = useMemo(() => {
    if (categoryFilter === "all") return BIOMETRIC_NODES;
    return BIOMETRIC_NODES.filter((n) => n.category === categoryFilter);
  }, [categoryFilter]);

  const updateCurrentMetric = (
    field: keyof BiometricMetricTriple,
    value: number | string
  ) => {
    setNodesState((prev) => {
      const currRec = prev[activeSpec.id] || buildDefaultNodeRecord(activeSpec);
      const nextCurrent: BiometricMetricTriple = {
        ...currRec.current,
        [field]: typeof value === "number" ? clampMetric(value) : value,
      };
      return {
        ...prev,
        [activeSpec.id]: {
          ...currRec,
          current: nextCurrent,
          updatedAt: new Date().toISOString(),
        },
      };
    });
    setEditedNodeIds((prev) => ({ ...prev, [activeSpec.id]: true }));
    setHasUnsaved(true);
    setSaveDone(false);
  };

  const updateProjectedMetric = (
    horizon: EvolutionHorizonMonths,
    field: "power" | "agility" | "endurance",
    value: number
  ) => {
    setNodesState((prev) => {
      const currRec = prev[activeSpec.id] || buildDefaultNodeRecord(activeSpec);
      const currHorizonVal = currRec.projected[horizon] || currRec.current;
      return {
        ...prev,
        [activeSpec.id]: {
          ...currRec,
          projected: {
            ...currRec.projected,
            [horizon]: {
              ...currHorizonVal,
              [field]: clampMetric(value),
            },
          },
          updatedAt: new Date().toISOString(),
        },
      };
    });
    setEditedNodeIds((prev) => ({ ...prev, [activeSpec.id]: true }));
    setHasUnsaved(true);
    setSaveDone(false);
  };

  const handleAutoCurve = () => {
    setNodesState((prev) => {
      const currRec = prev[activeSpec.id] || buildDefaultNodeRecord(activeSpec);
      return {
        ...prev,
        [activeSpec.id]: {
          ...currRec,
          projected: buildCurveFromCurrent(currRec.current),
          updatedAt: new Date().toISOString(),
        },
      };
    });
    setEditedNodeIds((prev) => ({ ...prev, [activeSpec.id]: true }));
    setHasUnsaved(true);
    setSaveDone(false);
  };

  const runAiBiometricAnalysis = async (customFocus?: string) => {
    if (!activeAthlete || isAnalyzing) return;
    setIsAnalyzing(true);
    setAiAnalysisError(null);

    try {
      const summaryBiometrics = BIOMETRIC_NODES.map((spec) => {
        const rec = nodesState[spec.id] || buildDefaultNodeRecord(spec);
        return {
          id: spec.id,
          name: L({ en: spec.nameEn, ar: spec.nameAr, fr: spec.nameFr, es: spec.nameEs }),
          category: spec.category,
          current: rec.current,
          projected: rec.projected,
        };
      });

      const response = await fetch("/api/biometric-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          athlete: activeAthlete,
          activeNode: {
            id: activeSpec.id,
            name: L({ en: activeSpec.nameEn, ar: activeSpec.nameAr, fr: activeSpec.nameFr, es: activeSpec.nameEs }),
            category: activeSpec.category,
            anatomy: L({ en: activeSpec.anatomyEn, ar: activeSpec.anatomyAr, fr: activeSpec.anatomyFr, es: activeSpec.anatomyEs }),
            current: activeNodeRecord.current,
            projected: activeNodeRecord.projected,
          },
          currentBiometrics: summaryBiometrics,
          historicalAssessments: athleteAssessments,
          coachFocus: (customFocus ?? coachFocus).trim(),
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || t("ssGeminiBiometricsError"));
      }

      const nextAnalysis: BiometricAiAnalysis = {
        executiveComparison: data.executiveComparison,
        historicalTrendSummary: data.historicalTrendSummary,
        motivationMessage: data.motivationMessage,
        improvementRoadmap: data.improvementRoadmap || [],
        priorityNodeId: data.priorityNodeId || activeSpec.id,
        generatedAt: data.generatedAt || new Date().toISOString(),
        language: data.language || language,
      };

      setAiAnalysis(nextAnalysis);
      setHasUnsaved(true);
      setSaveDone(false);
    } catch (err: any) {
      setAiAnalysisError(err?.message || t("ssGeminiCommError"));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!activeAthlete || !onSaveAthlete || isSaving) return;
    setIsSaving(true);
    try {
      await onSaveAthlete({
        ...activeAthlete,
        biometricNodes: nodesState,
        ...(aiAnalysis ? { biometricsAnalysis: aiAnalysis } : {}),
        updatedAt: new Date().toISOString(),
      });
      setHasUnsaved(false);
      setSaveDone(true);
      setTimeout(() => setSaveDone(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const [chartScope, setChartScope] = useState<"node" | "overall" | "assessment">("node");
  const [workspaceMode, setWorkspaceMode] = useState<"overview" | "matrix">("overview");

  const hasAnyStoredOrEditedData = useMemo(() => {
    if (latestAssessment) return true;
    if (activeAthlete?.biometricNodes && Object.keys(activeAthlete.biometricNodes).length > 0) {
      return true;
    }
    return Object.keys(editedNodeIds).length > 0;
  }, [latestAssessment, activeAthlete?.biometricNodes, editedNodeIds]);

  const previousAssessment = useMemo(() => {
    if (athleteAssessments.length < 2) return undefined;
    return athleteAssessments[athleteAssessments.length - 2];
  }, [athleteAssessments]);

  const isNodeAssessed = (nodeId: string): boolean => {
    return Boolean(
      activeAthlete?.biometricNodes?.[nodeId] ||
        latestAssessment ||
        editedNodeIds[nodeId]
    );
  };

  // Data mapping Current Performance Baseline against Projected Milestones (6, 12, 18, 24, 36, 60, 120 months)
  const chartData = useMemo(() => {
    const horizonFactors: Record<EvolutionHorizonMonths, number> = {
      6: 0.16,
      12: 0.30,
      18: 0.42,
      24: 0.54,
      36: 0.68,
      60: 0.84,
      120: 0.94,
    };

    if (chartScope === "assessment") {
      if (!latestAssessment) return [];
      const baseReadiness = clampMetric(latestAssessment.readinessScore);
      const basePhysical = clampMetric((latestAssessment.physicalScore / 30) * 100);
      const baseTechnical = clampMetric((latestAssessment.technicalScore / 30) * 100);
      const baseMental = clampMetric((latestAssessment.mentalScore / 20) * 100);

      return [
        {
          label: t("ssNowWord"),
          months: 0,
          currentBaseline: baseReadiness,
          projectedAvg: baseReadiness,
          power: basePhysical,
          agility: baseTechnical,
          endurance: baseMental,
          gain: 0,
        },
        ...EVOLUTION_HORIZONS.map((m) => {
          const f = horizonFactors[m];
          const p = clampMetric(basePhysical + (97 - basePhysical) * f);
          const a = clampMetric(baseTechnical + (97 - baseTechnical) * f);
          const e = clampMetric(baseMental + (97 - baseMental) * f);
          const projAvg = clampMetric(baseReadiness + (97 - baseReadiness) * f);
          return {
            label: `${m}m`,
            months: m,
            currentBaseline: baseReadiness,
            projectedAvg: projAvg,
            power: p,
            agility: a,
            endurance: e,
            gain: projAvg - baseReadiness,
          };
        }),
      ];
    }

    if (chartScope === "overall") {
      const assessedSpecs = BIOMETRIC_NODES.filter((s) => isNodeAssessed(s.id));
      if (assessedSpecs.length === 0) return [];

      const calcAvgFor = (horizon: 0 | EvolutionHorizonMonths) => {
        let pSum = 0;
        let aSum = 0;
        let eSum = 0;
        for (const s of assessedSpecs) {
          const rec = nodesState[s.id] || buildDefaultNodeRecord(s);
          const triple = horizon === 0 ? rec.current : rec.projected[horizon] || rec.current;
          pSum += triple.power;
          aSum += triple.agility;
          eSum += triple.endurance;
        }
        const n = assessedSpecs.length || 1;
        const power = Math.round(pSum / n);
        const agility = Math.round(aSum / n);
        const endurance = Math.round(eSum / n);
        const composite = Math.round((power + agility + endurance) / 3);
        return { power, agility, endurance, composite };
      };

      const base = calcAvgFor(0);
      return [
        {
          label: t("ssNowWord"),
          months: 0,
          currentBaseline: base.composite,
          projectedAvg: base.composite,
          power: base.power,
          agility: base.agility,
          endurance: base.endurance,
          gain: 0,
        },
        ...EVOLUTION_HORIZONS.map((m) => {
          const target = calcAvgFor(m);
          return {
            label: `${m}m`,
            months: m,
            currentBaseline: base.composite,
            projectedAvg: target.composite,
            power: target.power,
            agility: target.agility,
            endurance: target.endurance,
            gain: target.composite - base.composite,
          };
        }),
      ];
    }

    if (!isNodeAssessed(activeSpec.id)) return [];

    const rec = activeNodeRecord;
    const baseAvg = Math.round(
      (rec.current.power + rec.current.agility + rec.current.endurance) / 3
    );

    return [
      {
        label: t("ssNowWord"),
        months: 0,
        currentBaseline: baseAvg,
        projectedAvg: baseAvg,
        power: rec.current.power,
        agility: rec.current.agility,
        endurance: rec.current.endurance,
        gain: 0,
      },
      ...EVOLUTION_HORIZONS.map((m) => {
        const proj = rec.projected[m] || rec.current;
        const projAvg = Math.round((proj.power + proj.agility + proj.endurance) / 3);
        return {
          label: `${m}m`,
          months: m,
          currentBaseline: baseAvg,
          projectedAvg: projAvg,
          power: proj.power,
          agility: proj.agility,
          endurance: proj.endurance,
          gain: projAvg - baseAvg,
        };
      }),
    ];
  }, [
    activeNodeRecord,
    activeSpec.id,
    activeAthlete?.biometricNodes,
    chartScope,
    editedNodeIds,
    latestAssessment,
    nodesState,
    t,
  ]);

  // Helper to get real score displayed according to previewHorizon (or null if unassessed)
  const getNodeCompositeScore = (nodeId: string): number | null => {
    if (!isNodeAssessed(nodeId)) return null;
    const rec = nodesState[nodeId];
    if (!rec) return null;
    const triple =
      previewHorizon === 0 ? rec.current : rec.projected[previewHorizon] || rec.current;
    return Math.round((triple.power + triple.agility + triple.endurance) / 3);
  };

  const NODE_TO_REGION: Record<string, BodyRegionId> = {
    cervical_neural: "neck",
    shoulder_glenohumeral: "shoulders",
    deltoids_biceps: "arms",
    thoracic_pectorals: "chest",
    core_obliques: "core",
    hip_pelvic: "hips",
    quadriceps_glutes: "quadriceps",
    knee_patellar: "knees",
    calves_gastrocnemius: "calves",
    ankle_achilles: "ankles",
  };

  const REGION_TO_NODE: Partial<Record<BodyRegionId, string>> = {
    head: "cervical_neural",
    neck: "cervical_neural",
    shoulders: "shoulder_glenohumeral",
    arms: "deltoids_biceps",
    chest: "thoracic_pectorals",
    core: "core_obliques",
    hips: "hip_pelvic",
    quadriceps: "quadriceps_glutes",
    knees: "knee_patellar",
    calves: "calves_gastrocnemius",
    ankles: "ankle_achilles",
  };

  useEffect(() => {
    const mapped = NODE_TO_REGION[selectedNodeId];
    if (mapped) {
      setSelected3DRegion(mapped);
    }
  }, [selectedNodeId]);

  const regions3DData = useMemo(() => {
    const map = {} as Record<BodyRegionId, RegionPerformanceDatum>;
    const assessmentPhysicalDelta =
      latestAssessment && previousAssessment
        ? Math.round(
            ((latestAssessment.physicalScore - previousAssessment.physicalScore) / 30) * 100
          )
        : null;
    const assessmentMentalDelta =
      latestAssessment && previousAssessment
        ? Math.round(
            ((latestAssessment.mentalScore - previousAssessment.mentalScore) / 20) * 100
          )
        : null;

    for (const rId of BODY_REGION_ORDER) {
      // Cognitive Head region uses real Mental assessment score if stored
      if (rId === "head") {
        const mentalPct = latestAssessment
          ? Math.round((latestAssessment.mentalScore / 20) * 100)
          : getNodeCompositeScore("cervical_neural");
        map[rId] = {
          regionId: rId,
          score: mentalPct,
          percentage: mentalPct,
          status: getRegionStatusFromScore(mentalPct),
          delta: previewHorizon === 0 ? assessmentMentalDelta : null,
          subtitle: latestAssessment
            ? L({
                en: "Cognitive & Mental Assessment Score",
                ar: "تقييم الأداء الذهني واتخاذ القرار",
                fr: "Score d'évaluation cognitive et mentale",
                es: "Puntuación de evaluación cognitiva y mental",
              })
            : undefined,
          kind: "cognitive",
        };
        continue;
      }

      const nodeId = REGION_TO_NODE[rId];
      const spec = nodeId ? BIOMETRIC_NODES.find((n) => n.id === nodeId) : undefined;
      if (!nodeId || !spec || !isNodeAssessed(nodeId)) {
        map[rId] = {
          regionId: rId,
          score: null,
          percentage: null,
          status: "not_assessed",
          delta: null,
        };
        continue;
      }

      const rec = nodesState[nodeId];
      if (!rec) {
        map[rId] = {
          regionId: rId,
          score: null,
          percentage: null,
          status: "not_assessed",
          delta: null,
        };
        continue;
      }

      const baseAvg = Math.round(
        (rec.current.power + rec.current.agility + rec.current.endurance) / 3
      );
      const activeTriple =
        previewHorizon === 0 ? rec.current : rec.projected[previewHorizon] || rec.current;
      const activeAvg = Math.round(
        (activeTriple.power + activeTriple.agility + activeTriple.endurance) / 3
      );

      map[rId] = {
        regionId: rId,
        score: activeAvg,
        percentage: activeAvg,
        status: getRegionStatusFromScore(activeAvg),
        delta:
          previewHorizon > 0
            ? activeAvg - baseAvg
            : assessmentPhysicalDelta,
        subtitle: L({
          en: `${spec.anatomyEn} — ${spec.testFocusEn}`,
          ar: `${spec.anatomyAr} — ${spec.testFocusAr}`,
          fr: `${spec.anatomyFr} — ${spec.testFocusFr}`,
          es: `${spec.anatomyEs} — ${spec.testFocusEs}`,
        }),
        subMetrics: [
          { label: t("ssMetricPower"), value: activeTriple.power },
          { label: t("ssMetricAgility"), value: activeTriple.agility },
          { label: t("ssMetricEndurance"), value: activeTriple.endurance },
        ],
        kind: spec.category,
      };
    }

    return map;
  }, [
    activeAthlete?.biometricNodes,
    editedNodeIds,
    latestAssessment,
    previousAssessment,
    nodesState,
    previewHorizon,
    L,
    t,
  ]);

  const active3DFilter = useMemo(() => {
    if (categoryFilter === "all") return undefined;
    const set = new Set<BodyRegionId>();
    for (const spec of filteredSpecs) {
      const r = NODE_TO_REGION[spec.id];
      if (r) set.add(r);
    }
    return set;
  }, [categoryFilter, filteredSpecs]);

  const activeTriple =
    previewHorizon === 0
      ? activeNodeRecord.current
      : activeNodeRecord.projected[previewHorizon] || activeNodeRecord.current;

  const activeSpecName = L({
    en: activeSpec.nameEn,
    ar: activeSpec.nameAr,
    fr: activeSpec.nameFr,
    es: activeSpec.nameEs,
  });

  if (!activeAthlete) {
    return (
      <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center text-sm text-slate-500">
        {t("ssNoAthletesBiometrics")}
      </div>
    );
  }

  return (
    <div className="space-y-6" id="athlete-biometrics-view">
      {/* Top Bar: Athlete Selector & Persistence */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              {t("ssBiometricsTitle")}
            </h2>
            <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
              <span>{activeAthlete.fullName}</span>
              <span aria-hidden="true">·</span>
              <span>{activeAthlete.sport}</span>
              <span aria-hidden="true">·</span>
              <span>{activeAthlete.position}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{activeAthlete.athleteCode}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!initialAthleteId && athletes.length > 1 && (
              <div className="relative">
                <select
                  value={activeAthlete.id}
                  onChange={(e) => setActiveAthleteId(e.target.value)}
                  className="appearance-none bg-slate-50 border border-slate-200 rounded-xl ps-3.5 pe-8 py-2 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-hidden cursor-pointer"
                >
                  {athletes.map((ath) => (
                    <option key={ath.id} value={ath.id}>
                      {ath.fullName} ({ath.athleteCode})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute end-2.5 top-2.5" />
              </div>
            )}

            {/* Filter Muscle vs Joint Points */}
            <div className="flex items-center p-1 bg-slate-100 rounded-xl gap-1">
              {(
                [
                  { id: "all", key: "ssFilterAll10" },
                  { id: "muscle", key: "ssFilterMuscles5" },
                  { id: "joint", key: "ssFilterJoints5" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    categoryFilter === tab.id
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t(tab.key)}
                </button>
              ))}
            </div>

            {canManage && onSaveAthlete && (
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  saveDone
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                    : hasUnsaved
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
                    : "bg-slate-900 hover:bg-slate-800 text-white"
                }`}
              >
                {isSaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : saveDone ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>{saveDone ? t("ssSavedShort") : t("ssSaveBiometricsBtn")}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Focused Workspace Mode Switcher — eliminates duplicate stacked body visuals */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200/90 rounded-2xl p-2 shadow-2xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setWorkspaceMode("overview")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              workspaceMode === "overview"
                ? "bg-[#03190f] text-[#bef264] shadow-xs ring-1 ring-emerald-700/40"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            {L({
              en: "5-Category Performance Map",
              ar: "خريطة الأداء الشاملة (5 محاور)",
              fr: "Carte de performance (5 axes)",
              es: "Mapa de rendimiento (5 ejes)",
            })}
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceMode("matrix")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              workspaceMode === "matrix"
                ? "bg-[#064e3b] text-white shadow-xs ring-1 ring-[#bef264]/40"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            {L({
              en: "6–120m Projections & Trend Chart",
              ar: "مصفوفة التوقعات والمنحنى (6–120 شهراً)",
              fr: "Projections 6–120 mois & Courbe",
              es: "Proyecciones 6–120 meses y Gráfica",
            })}
          </button>
        </div>
        <span className="text-[11px] text-slate-500 px-2 hidden sm:inline">
          {workspaceMode === "overview"
            ? L({
                en: "Holistic view across Physical, Technical, Mental, Tactical & Recovery",
                ar: "عرض شامل لمحاور الأداء البدني والفني والذهني والتكتيكي والاستشفاء",
                fr: "Vue globale : Physique, Technique, Mental, Tactique & Récupération",
                es: "Vista integral: Físico, Técnico, Mental, Táctico y Recuperación",
              })
            : L({
                en: "Edit baseline nodes, compare milestones & inspect trend curves",
                ar: "تعديل القياسات الحالية ومقارنة الأهداف طويلة المدى ومنحنى التطور",
                fr: "Modifier les mesures et comparer les jalons d'évolution",
                es: "Editar mediciones y comparar hitos de evolución",
              })}
        </span>
      </div>

      {/* Mode 1: Redesigned Full-Body 5-Category Performance Assessment Infographic */}
      {workspaceMode === "overview" && (
        <AthletePerformanceInfographic
          athlete={activeAthlete}
          assessments={assessments}
          athletesList={athletes.length > 1 ? athletes : undefined}
          onSelectAthlete={(id) => setActiveAthleteId(id)}
        />
      )}

      {/* Mode 2: Main Split Workspace — Left Interactive 3D Stage / Right Metric Editor & 6–120m Trend Chart */}
      {workspaceMode === "matrix" && (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: 3D STAGE (PlayFit Forest Green Theme) */}
        <div className="xl:col-span-5 bg-[#03190f] border border-emerald-900/60 rounded-3xl p-5 text-white space-y-4 shadow-lg">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-emerald-800/40">
            <div>
              <h3 className="text-sm font-extrabold text-white">
                {t("ssAnatomicalWireframeTitle")}
              </h3>
              <p className="text-[11px] text-emerald-200/70">
                {t("ssAnatomicalWireframeSub")}
              </p>
            </div>
            <div className="text-end text-[11px] font-mono tabular-nums text-[#bef264] font-bold">
              {previewHorizon === 0
                ? t("ssViewCurrent")
                : t("ssViewHorizon", { m: previewHorizon })}
            </div>
          </div>

          {/* Horizon Wireframe Preview Switcher */}
          <div className="flex flex-wrap gap-1.5" dir="ltr">
            {([0, ...EVOLUTION_HORIZONS] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setPreviewHorizon(h)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                  previewHorizon === h
                    ? "bg-[#bef264] text-[#03190f]"
                    : "bg-[#062b1b] text-emerald-200/80 hover:text-white border border-emerald-800/50"
                }`}
              >
                {h === 0 ? t("ssNowWord") : `${h}m`}
              </button>
            ))}
          </div>

          {/* Interactive 3D Athletic Body Visualization */}
          <AthleticHumanBody3D
            regions={regions3DData}
            selectedRegion={selected3DRegion}
            onSelectRegion={(regionId) => {
              setSelected3DRegion(regionId);
              const mappedNode = REGION_TO_NODE[regionId];
              if (mappedNode) {
                setSelectedNodeId(mappedNode);
              }
            }}
            athleteName={activeAthlete.fullName}
            headerTitle={t("ssAnatomicalWireframeTitle")}
            headerSubtitle={t("ssAnatomicalWireframeSub")}
            compact
            activeRegionFilter={active3DFilter}
          />

          {/* Quick Node Index Buttons */}
          <div
            className="grid grid-cols-2 gap-1.5 pt-2 border-t border-white/10"
            dir={dir}
          >
            {filteredSpecs.map((spec) => {
              const isSelected = spec.id === activeSpec.id;
              const nodeScore = getNodeCompositeScore(spec.id);
              const status = getRegionStatusFromScore(nodeScore);
              const statusDotColor =
                status === "excellent"
                  ? "#10B981"
                  : status === "moderate"
                  ? "#FACC15"
                  : status === "weak"
                  ? "#EF4444"
                  : "#64748B";
              return (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => setSelectedNodeId(spec.id)}
                  className={`px-2.5 py-2 rounded-xl text-start text-[11px] font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-white/15 text-white border border-white/30"
                      : "bg-slate-900/60 text-slate-300 hover:bg-slate-800/80 border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: statusDotColor }}
                    />
                    <span className="truncate">
                      {L({ en: spec.nameEn, ar: spec.nameAr, fr: spec.nameFr, es: spec.nameEs })}
                    </span>
                  </span>
                  <span
                    className="font-mono text-[10px] shrink-0 tabular-nums"
                    style={{ color: nodeScore !== null ? statusDotColor : "#94A3B8" }}
                  >
                    {nodeScore !== null ? `${formatNumber(nodeScore)}%` : "—"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: PERFORMANCE INSPECTOR & MULTI-HORIZON INPUT MATRIX */}
        <div className="xl:col-span-7 space-y-6">
          {/* Selected Node Summary & Current Inputs */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-500 flex items-center gap-2">
                  <span>
                    {activeSpec.category === "joint"
                      ? t("ssArticulationJointLabel")
                      : t("ssMuscleGroupLabel")}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {L({
                      en: activeSpec.anatomyEn,
                      ar: activeSpec.anatomyAr,
                      fr: activeSpec.anatomyFr,
                      es: activeSpec.anatomyEs,
                    })}
                  </span>
                </div>
                <h3 className="text-xl font-black text-slate-900">{activeSpecName}</h3>
                <p className="text-xs text-slate-500">
                  {L({
                    en: activeSpec.testFocusEn,
                    ar: activeSpec.testFocusAr,
                    fr: activeSpec.testFocusFr,
                    es: activeSpec.testFocusEs,
                  })}
                </p>
              </div>

              {canManage && (
                <button
                  type="button"
                  onClick={handleAutoCurve}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t("ssAutoProjectCurveBtn")}</span>
                </button>
              )}
            </div>

            {/* 3 Core Metrics Summary Cards (Power, Agility, Endurance) + Current Input Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* POWER */}
              <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-2.5 tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{t("ssPowerWord")}</span>
                  </span>
                  <span className="text-lg font-black font-mono text-slate-900">
                    {activeTriple.power}%
                  </span>
                </div>
                {canManage && (
                  <label className="block text-[10px] font-bold text-slate-500">
                    {t("ssCurrentTestResultColon")}
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="range"
                        min={10}
                        max={100}
                        value={activeNodeRecord.current.power}
                        onChange={(e) =>
                          updateCurrentMetric("power", Number(e.target.value))
                        }
                        className="flex-1 accent-emerald-600"
                      />
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={activeNodeRecord.current.power}
                        onChange={(e) =>
                          updateCurrentMetric("power", Number(e.target.value))
                        }
                        className="w-14 px-2 py-1 border border-slate-200 rounded-lg bg-white font-mono font-bold text-xs text-center text-slate-900"
                      />
                    </div>
                  </label>
                )}
              </div>

              {/* AGILITY */}
              <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-2.5 tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-sky-600" />
                    <span>{t("ssAgilityWord")}</span>
                  </span>
                  <span className="text-lg font-black font-mono text-slate-900">
                    {activeTriple.agility}%
                  </span>
                </div>
                {canManage && (
                  <label className="block text-[10px] font-bold text-slate-500">
                    {t("ssCurrentTestResultColon")}
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="range"
                        min={10}
                        max={100}
                        value={activeNodeRecord.current.agility}
                        onChange={(e) =>
                          updateCurrentMetric("agility", Number(e.target.value))
                        }
                        className="flex-1 accent-sky-600"
                      />
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={activeNodeRecord.current.agility}
                        onChange={(e) =>
                          updateCurrentMetric("agility", Number(e.target.value))
                        }
                        className="w-14 px-2 py-1 border border-slate-200 rounded-lg bg-white font-mono font-bold text-xs text-center text-slate-900"
                      />
                    </div>
                  </label>
                )}
              </div>

              {/* ENDURANCE */}
              <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-2.5 tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-amber-600" />
                    <span>{t("ssEnduranceWord")}</span>
                  </span>
                  <span className="text-lg font-black font-mono text-slate-900">
                    {activeTriple.endurance}%
                  </span>
                </div>
                {canManage && (
                  <label className="block text-[10px] font-bold text-slate-500">
                    {t("ssCurrentTestResultColon")}
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="range"
                        min={10}
                        max={100}
                        value={activeNodeRecord.current.endurance}
                        onChange={(e) =>
                          updateCurrentMetric("endurance", Number(e.target.value))
                        }
                        className="flex-1 accent-amber-600"
                      />
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={activeNodeRecord.current.endurance}
                        onChange={(e) =>
                          updateCurrentMetric("endurance", Number(e.target.value))
                        }
                        className="w-14 px-2 py-1 border border-slate-200 rounded-lg bg-white font-mono font-bold text-xs text-center text-slate-900"
                      />
                    </div>
                  </label>
                )}
              </div>
            </div>

            {/* Optional Lab/Field Test Note */}
            {canManage ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <label className="text-xs font-bold text-slate-600 shrink-0">
                  {t("ssFieldTestNoteLabel")}
                </label>
                <input
                  type="text"
                  value={activeNodeRecord.current.testNote || ""}
                  onChange={(e) => updateCurrentMetric("testNote", e.target.value)}
                  placeholder={t("ssFieldTestNotePlaceholder")}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium bg-slate-50 focus:bg-white focus:border-emerald-500 focus:outline-hidden"
                />
              </div>
            ) : activeNodeRecord.current.testNote ? (
              <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-500">{t("ssFieldTestNoteLabel")}</span>
                <span className="font-medium text-slate-800">{activeNodeRecord.current.testNote}</span>
              </div>
            ) : null}
          </div>

          {/* Trend Visualization Chart: Current Performance vs Projected Milestones (6 → 120 Months) */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span>{t("ssTrendChartTitle")}</span>
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {chartScope === "assessment"
                    ? L({
                        en: "Direct current-to-milestone curve derived from stored athlete assessments (6–120 months)",
                        ar: "منحنى مقارنة التقييمات المحفوظة مع مستهدفات ٦ إلى ١٢٠ شهراً",
                        fr: "Courbe directe issue des évaluations enregistrées (6 à 120 mois)",
                        es: "Curva directa basada en evaluaciones guardadas (6 a 120 meses)",
                      })
                    : chartScope === "node"
                    ? t("ssScopeNodeDesc", { name: activeSpecName })
                    : t("ssScopeOverallDesc")}
                </p>
              </div>

              <div className="flex flex-wrap items-center p-1 bg-slate-100 rounded-xl gap-1 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setChartScope("node")}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    chartScope === "node"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t("ssSelectedNodeBtn")}
                </button>
                <button
                  type="button"
                  onClick={() => setChartScope("overall")}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    chartScope === "overall"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t("ssFullBodyAvgBtn")}
                </button>
                <button
                  type="button"
                  onClick={() => setChartScope("assessment")}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    chartScope === "assessment"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {L({
                    en: "Stored Assessment",
                    ar: "التقييم المحفوظ",
                    fr: "Évaluation stockée",
                    es: "Evaluación guardada",
                  })}
                </button>
              </div>
            </div>

            {/* Stored Assessment Data Context Banner */}
            {latestAssessment && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums">
                <div className="flex flex-wrap items-center gap-2 text-slate-700">
                  <span className="font-black text-emerald-700">
                    {L({
                      en: "Latest Stored Assessment",
                      ar: "آخر تقييم محفوظ",
                      fr: "Dernière évaluation",
                      es: "Última evaluación",
                    })}
                    :
                  </span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatDate(latestAssessment.assessmentDate)}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>
                    {L({ en: "Readiness", ar: "الجاهزية", fr: "Préparation", es: "Preparación" })}{" "}
                    <strong className="font-mono text-emerald-700">
                      {formatNumber(Math.round(latestAssessment.readinessScore))}%
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>
                    {L({ en: "Physical", ar: "بدني", fr: "Physique", es: "Físico" })}{" "}
                    <strong className="font-mono text-slate-900">
                      {formatNumber(latestAssessment.physicalScore)}/30
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>
                    {L({ en: "Technical", ar: "فني", fr: "Technique", es: "Técnico" })}{" "}
                    <strong className="font-mono text-slate-900">
                      {formatNumber(latestAssessment.technicalScore)}/30
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>
                    {L({ en: "Mental", ar: "ذهني", fr: "Mental", es: "Mental" })}{" "}
                    <strong className="font-mono text-slate-900">
                      {formatNumber(latestAssessment.mentalScore)}/20
                    </strong>
                  </span>
                </div>

                {previousAssessment && (
                  <span className="font-mono font-bold text-slate-600">
                    {L({ en: "vs Prev:", ar: "عن السابق:", fr: "vs Préc. :", es: "vs Ant.:" })}{" "}
                    <span
                      className={
                        latestAssessment.readinessScore >= previousAssessment.readinessScore
                          ? "text-emerald-600"
                          : "text-rose-600"
                      }
                    >
                      {latestAssessment.readinessScore - previousAssessment.readinessScore >= 0
                        ? `+${formatNumber(
                            Math.round(
                              latestAssessment.readinessScore - previousAssessment.readinessScore
                            )
                          )}%`
                        : `${formatNumber(
                            Math.round(
                              latestAssessment.readinessScore - previousAssessment.readinessScore
                            )
                          )}%`}
                    </span>
                  </span>
                )}
              </div>
            )}

            {chartData.length === 0 ? (
              <div className="py-10 px-4 text-center bg-slate-50/80 rounded-2xl border border-dashed border-slate-200 space-y-2">
                <TrendingUp className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-xs sm:text-sm font-bold text-slate-700">
                  {L({
                    en: "Not Assessed — No stored assessment or biometric records found for this view.",
                    ar: "غير مُقيّم — لا توجد نتائج تقييم أو قياسات حيوية محفوظة لهذا العرض بعد.",
                    fr: "Non évalué — Aucune donnée d'évaluation enregistrée pour cette vue.",
                    es: "No evaluado — No hay datos de evaluación guardados para esta vista.",
                  })}
                </p>
                {!hasAnyStoredOrEditedData && canManage && (
                  <p className="text-[11px] text-slate-500">
                    {L({
                      en: "Adjust the current test sliders above or record an assessment to plot the 6–120 month trajectory.",
                      ar: "عدّل مؤشرات الاختبار الحالي بالأعلى أو أضف تقييماً رسمياً لرسم منحنى التطور من ٦ إلى ١٢٠ شهراً.",
                      fr: "Ajustez les mesures actuelles ci-dessus ou enregistrez une évaluation pour tracer l'évolution.",
                      es: "Ajusta los valores actuales arriba o registra una evaluación para graficar la proyección.",
                    })}
                  </p>
                )}
              </div>
            ) : (
              <>
                {/* Clean Chart Legend */}
                <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <span className="w-4 border-t-2 border-dashed border-slate-500 inline-block" />
                    {t("ssCurrentBaselineLine")}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    {t("ssProjectedAvgLine")}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
                    {chartScope === "assessment"
                      ? L({ en: "Physical", ar: "البدني", fr: "Physique", es: "Físico" })
                      : t("ssPowerWord")}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
                    {chartScope === "assessment"
                      ? L({ en: "Technical", ar: "الفني", fr: "Technique", es: "Técnico" })
                      : t("ssAgilityWord")}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
                    {chartScope === "assessment"
                      ? L({ en: "Mental", ar: "الذهني", fr: "Mental", es: "Mental" })
                      : t("ssEnduranceWord")}
                  </span>
                </div>

                <div className="h-64 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                      <defs>
                        <linearGradient id="projectedMilestoneFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: "#475569", fontSize: 11, fontWeight: 700 }}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fill: "#64748b", fontSize: 11 }}
                        tickFormatter={(val) => `${val}%`}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "12px",
                          border: "1px solid #e2e8f0",
                          fontSize: "12px",
                          backgroundColor: "#ffffff",
                        }}
                        formatter={(value: unknown, name: unknown) => [
                          `${formatNumber(Number(value ?? 0))}%`,
                          String(name ?? ""),
                        ]}
                      />
                      {previewHorizon > 0 && (
                        <ReferenceLine
                          x={`${previewHorizon}m`}
                          stroke="#10b981"
                          strokeDasharray="4 4"
                          strokeWidth={1.5}
                        />
                      )}
                      <Area
                        type="monotone"
                        dataKey="projectedAvg"
                        name={t("ssProjectedAvgLine")}
                        stroke="#10b981"
                        strokeWidth={2.5}
                        fill="url(#projectedMilestoneFill)"
                        dot={{ r: 3.5, fill: "#10b981" }}
                        activeDot={{ r: 5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="currentBaseline"
                        name={t("ssCurrentBaselineLine")}
                        stroke="#64748b"
                        strokeWidth={2}
                        strokeDasharray="6 4"
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="power"
                        name={
                          chartScope === "assessment"
                            ? L({ en: "Physical", ar: "البدني", fr: "Physique", es: "Físico" })
                            : t("ssPowerWord")
                        }
                        stroke="#0d9488"
                        strokeWidth={1.8}
                        dot={{ r: 2.5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="agility"
                        name={
                          chartScope === "assessment"
                            ? L({ en: "Technical", ar: "الفني", fr: "Technique", es: "Técnico" })
                            : t("ssAgilityWord")
                        }
                        stroke="#0284c7"
                        strokeWidth={1.8}
                        dot={{ r: 2.5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="endurance"
                        name={
                          chartScope === "assessment"
                            ? L({ en: "Mental", ar: "الذهني", fr: "Mental", es: "Mental" })
                            : t("ssEnduranceWord")
                        }
                        stroke="#d97706"
                        strokeWidth={1.8}
                        dot={{ r: 2.5 }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>

                {/* Milestone Progression Strip vs Current Baseline */}
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 pt-2 border-t border-slate-100 tabular-nums">
                  {chartData.map((pt) => (
                    <button
                      key={pt.label}
                      type="button"
                      onClick={() =>
                        setPreviewHorizon((pt.months as 0 | EvolutionHorizonMonths) || 0)
                      }
                      className={`p-2 rounded-xl text-center transition-colors cursor-pointer border ${
                        previewHorizon === pt.months
                          ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                          : "bg-slate-50/70 border-slate-100 hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <span className="text-[10px] font-bold text-slate-500 block">
                        {pt.label}
                      </span>
                      <span className="text-xs font-black font-mono text-slate-900 block">
                        {formatNumber(pt.projectedAvg)}%
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold block ${
                          pt.gain > 0
                            ? "text-emerald-600"
                            : pt.gain < 0
                            ? "text-rose-600"
                            : "text-slate-400"
                        }`}
                      >
                        {pt.months === 0
                          ? t("ssBaseBadgeShort")
                          : pt.gain > 0
                          ? `+${formatNumber(pt.gain)}%`
                          : `${formatNumber(pt.gain)}%`}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Multi-Horizon Projected Test Results Table (6, 12, 18, 24, 36, 60, 120 Months) */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  <span>{t("ssProjectedMatrixTitle")}</span>
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {t("ssProjectedMatrixSub")}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-[11px]">
                    <th className="py-2.5 px-2 text-start font-bold">
                      {t("ssHorizonColumn")}
                    </th>
                    <th className="py-2.5 px-2 text-center font-bold text-emerald-700">
                      {t("ssPowerWord")}
                    </th>
                    <th className="py-2.5 px-2 text-center font-bold text-sky-700">
                      {t("ssAgilityWord")}
                    </th>
                    <th className="py-2.5 px-2 text-center font-bold text-amber-700">
                      {t("ssEnduranceWord")}
                    </th>
                    <th className="py-2.5 px-2 text-end font-bold">
                      {t("ssAvgColumn")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {EVOLUTION_HORIZONS.map((m) => {
                    const row = activeNodeRecord.projected[m] || activeNodeRecord.current;
                    const avg = Math.round(
                      (row.power + row.agility + row.endurance) / 3
                    );
                    const baseAvg = Math.round(
                      (activeNodeRecord.current.power +
                        activeNodeRecord.current.agility +
                        activeNodeRecord.current.endurance) /
                        3
                    );
                    const diff = avg - baseAvg;

                    return (
                      <tr
                        key={m}
                        className={`transition-colors ${
                          previewHorizon === m ? "bg-emerald-50/60" : "hover:bg-slate-50/70"
                        }`}
                      >
                        <td className="py-2.5 px-2 font-black text-slate-900 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setPreviewHorizon(m)}
                            className="hover:text-emerald-700 cursor-pointer text-start"
                          >
                            {`${formatNumber(m)} ${t("ssMonthsShortUnit")}${
                              m >= 24 ? ` (${t("ssYearsShortUnit", { yrs: formatNumber(m / 12) })})` : ""
                            }`}
                          </button>
                        </td>

                        <td className="py-2 px-2 text-center">
                          {canManage ? (
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={row.power}
                              onChange={(e) =>
                                updateProjectedMetric(m, "power", Number(e.target.value))
                              }
                              className="w-16 px-2 py-1 border border-slate-200 rounded-lg text-center font-mono font-bold text-slate-900 bg-white focus:border-emerald-500 focus:outline-hidden"
                            />
                          ) : (
                            <span className="font-mono font-bold text-slate-900">{row.power}%</span>
                          )}
                        </td>

                        <td className="py-2 px-2 text-center">
                          {canManage ? (
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={row.agility}
                              onChange={(e) =>
                                updateProjectedMetric(m, "agility", Number(e.target.value))
                              }
                              className="w-16 px-2 py-1 border border-slate-200 rounded-lg text-center font-mono font-bold text-slate-900 bg-white focus:border-sky-500 focus:outline-hidden"
                            />
                          ) : (
                            <span className="font-mono font-bold text-slate-900">{row.agility}%</span>
                          )}
                        </td>

                        <td className="py-2 px-2 text-center">
                          {canManage ? (
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={row.endurance}
                              onChange={(e) =>
                                updateProjectedMetric(m, "endurance", Number(e.target.value))
                              }
                              className="w-16 px-2 py-1 border border-slate-200 rounded-lg text-center font-mono font-bold text-slate-900 bg-white focus:border-amber-500 focus:outline-hidden"
                            />
                          ) : (
                            <span className="font-mono font-bold text-slate-900">{row.endurance}%</span>
                          )}
                        </td>

                        <td className="py-2.5 px-2 text-end font-mono whitespace-nowrap">
                          <span className="font-black text-slate-900">{avg}%</span>
                          {diff !== 0 && (
                            <span
                              className={`ms-1.5 text-[10px] font-bold ${
                                diff > 0 ? "text-emerald-600" : "text-rose-600"
                              }`}
                            >
                              {diff > 0 ? `+${diff}%` : `${diff}%`}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* AI PERFORMANCE COMPARISON, MOTIVATION & IMPROVEMENT ROADMAP (GEMINI API) */}
      {(canManage || aiAnalysis) && (
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <span>{t("ssGeminiRoadmapTitle")}</span>
            </h3>
            <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
              <span>
                {t("ssGeminiRoadmapStats", {
                  nodes: formatNumber(BIOMETRIC_NODES.length),
                  tests: formatNumber(athleteAssessments.length),
                })}
              </span>
            </p>
          </div>

          {canManage && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 lg:w-auto">
              <input
                type="text"
                value={coachFocus}
                onChange={(e) => setCoachFocus(e.target.value)}
                placeholder={t("ssOptionalCoachFocusPlaceholder")}
                className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium bg-slate-50 focus:bg-white focus:border-emerald-500 focus:outline-hidden sm:w-64"
              />
              <button
                type="button"
                onClick={() => runAiBiometricAnalysis()}
                disabled={isAnalyzing}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 shadow-xs"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t("ssAnalyzingBiometrics")}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>{t("ssAnalyzeRoadmapBtn")}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {aiAnalysisError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{aiAnalysisError}</span>
          </div>
        )}

        {!aiAnalysis && !isAnalyzing && canManage && (
          <div className="py-8 px-4 text-center bg-slate-50/70 rounded-2xl border border-slate-200/70 space-y-2">
            <Sparkles className="w-7 h-7 text-emerald-600 mx-auto" />
            <p className="text-xs sm:text-sm font-bold text-slate-800">
              {t("ssGeminiEmptyPrompt")}
            </p>
            <p className="text-[11px] text-slate-500">
              {t("ssActiveFocusNodePrefix", { name: activeSpecName })}
            </p>
          </div>
        )}

        {aiAnalysis && (
          <div className="space-y-5">
            {/* Comparison + Motivation Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Executive & Historical Comparison */}
              <div className="lg:col-span-7 bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 space-y-4">
                <div className="space-y-1.5">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    <span>{t("ssExecComparisonTitle")}</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {aiAnalysis.executiveComparison}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 space-y-1.5">
                  <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-sky-600" />
                    <span>{t("ssHistoricalTrendTitle")}</span>
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {aiAnalysis.historicalTrendSummary}
                  </p>
                </div>
              </div>

              {/* Direct Athlete Motivation Brief */}
              <div className="lg:col-span-5 bg-gradient-to-br from-[#071324] to-[#0B2545] text-white rounded-2xl p-5 border border-slate-800 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-black">
                    <Flame className="w-4 h-4" />
                    <span>{t("ssMotivationBriefTitle")}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-100 leading-relaxed whitespace-pre-line">
                    {aiAnalysis.motivationMessage}
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 text-[10px] font-mono text-slate-400 flex items-center justify-between">
                  <span>
                    {t("ssGeneratedColon")} {formatDate(aiAnalysis.generatedAt)}
                  </span>
                  {canManage && onSaveAthlete && (
                    <span className="text-emerald-400 font-bold">
                      {hasUnsaved ? t("ssClickSavePersist") : t("ssSavedOnProfile")}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 4-Phase Improvement Roadmap */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-emerald-600" />
                <span>{t("ssMultiHorizonRoadmapTitle")}</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {aiAnalysis.improvementRoadmap.map((phase, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-mono font-black text-emerald-700 block">
                        {phase.horizonLabel}
                      </span>
                      <h5 className="text-xs sm:text-sm font-black text-slate-900">
                        {phase.focusArea}
                      </h5>
                      <ul className="space-y-1 text-[11px] text-slate-600 list-disc list-inside pt-1">
                        {(phase.targetDrills || []).map((drill, dIdx) => (
                          <li key={dIdx}>{drill}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="pt-2.5 border-t border-slate-100 text-[11px] font-bold text-slate-800">
                      <span className="text-slate-400 font-normal block text-[10px]">
                        {t("ssTargetBenchmarkColon")}
                      </span>
                      {phase.expectedBenchmark}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
