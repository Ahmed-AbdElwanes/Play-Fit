/**
 * PLAY FIT – AI Motion Analysis System
 * Isolated Type Contracts & Test Protocol Definitions
 */

export type MotionTestCategory =
  | "posture"
  | "vertical_jump"
  | "running"
  | "functional_movement";

export type MotionTestId =
  | "posture_front"
  | "posture_side"
  | "vertical_jump"
  | "running_mechanics"
  | "squat"
  | "single_leg_squat"
  | "single_leg_balance"
  | "forward_lunge"
  | "shoulder_ankle_mobility";

export type MotionSourceMode = "live_camera" | "recorded_video";

export type MotionApprovalStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "flagged";

export type PoseDelegateType = "GPU" | "CPU";

export interface LocalizedText {
  en: string;
  ar: string;
  fr: string;
  es: string;
}

export interface PoseLandmarkPoint {
  x: number;
  y: number;
  z: number;
  visibility: number;
}

export interface JointAnglesSnapshot {
  leftKneeDeg: number | null;
  rightKneeDeg: number | null;
  leftHipDeg: number | null;
  rightHipDeg: number | null;
  leftShoulderDeg: number | null;
  rightShoulderDeg: number | null;
  leftElbowDeg: number | null;
  rightElbowDeg: number | null;
  leftAnkleDeg: number | null;
  rightAnkleDeg: number | null;
  torsoInclinationDeg: number | null;
  shoulderTiltDeg: number | null;
  hipTiltDeg: number | null;
  headTiltDeg: number | null;
  headForwardShiftRatio: number | null;
  leftKneeValgusDeg: number | null;
  rightKneeValgusDeg: number | null;
}

export interface MotionFrameSample {
  frameIndex: number;
  timestampMs: number;
  confidence: number; // 0 - 1
  fullBodyVisible: boolean;
  missingRegions: string[];
  phase: string;
  angles: JointAnglesSnapshot;
  hipMidY: number | null;
  hipMidX: number | null;
  ankleMidY: number | null;
  leftAnkleY: number | null;
  rightAnkleY: number | null;
  // Compact 33-point normalized snapshot for scrubbing & report visualization
  landmarks?: Array<[number, number, number]>; // [x, y, visibility] rounded to 3 decimals
}

export interface JumpTrialResult {
  trialNumber: number;
  takeoffMs: number;
  landingMs: number;
  flightTimeMs: number;
  estimatedHeightCm: number;
  countermovementKneeDeg: number | null;
  landingLeftKneeDeg: number | null;
  landingRightKneeDeg: number | null;
  landingHipDeg: number | null;
  landingSymmetryPct: number | null;
  landingStabilityIndex: number | null; // 0-100 higher is steadier
  confidence: number;
}

export interface MotionIndicatorItem {
  key: string;
  label: LocalizedText;
  value: number | string | null;
  unit: string;
  status: "optimal" | "moderate" | "attention" | "uncalibrated" | "neutral";
  note?: LocalizedText;
}

export interface CameraCalibrationConfig {
  facingMode: "environment" | "user" | "file";
  orientation: "landscape" | "portrait";
  resolutionWidth: number;
  resolutionHeight: number;
  viewAngle: "front" | "side" | "diagonal";
  calibratedDistanceMeters?: number | null;
  externalTimingSec?: number | null;
  referenceHeightCm?: number | null;
}

export interface MotionTestConfiguration {
  targetFps: number;
  minConfidence: number;
  sideEvaluated?: "bilateral" | "left" | "right";
  repTarget?: number;
}

export interface OptionalVideoStorageMeta {
  consentGranted: boolean;
  consentTimestamp?: string;
  fileName?: string;
  fileSizeBytes?: number;
  storagePath?: string;
  downloadUrl?: string;
  uploadedAt?: string;
}

export interface MotionAssessmentRecord {
  id: string;
  athleteId: string;
  athleteName: string;
  athleteCode?: string;
  sport?: string;
  testId: MotionTestId;
  testCategory: MotionTestCategory;
  sourceMode: MotionSourceMode;
  timestamp: string; // ISO
  durationSec: number;
  frameCount: number;
  validFrameCount: number;
  delegateUsed: PoseDelegateType;
  rawMeasurements: {
    meanAngles: Partial<Record<keyof JointAnglesSnapshot, number | null>>;
    minAngles: Partial<Record<keyof JointAnglesSnapshot, number | null>>;
    maxAngles: Partial<Record<keyof JointAnglesSnapshot, number | null>>;
    jumpTrials?: JumpTrialResult[];
    repCount?: number;
    holdDurationSec?: number;
    stepCount?: number;
    strideCycles?: number;
    swayIndex?: number | null;
    calibratedSpeedMps?: number | null;
  };
  calculatedIndicators: MotionIndicatorItem[];
  summaryMetrics: Record<string, number | null>;
  landmarkConfidence: {
    mean: number; // 0-1
    min: number; // 0-1
    validFrameRatio: number; // 0-1
    fullBodyVisibleRatio: number; // 0-1
  };
  cameraCalibration: CameraCalibrationConfig;
  testConfiguration: MotionTestConfiguration;
  evaluatorId: string;
  evaluatorName: string;
  approvalStatus: MotionApprovalStatus;
  observations: string;
  recommendations: string[];
  // Bounded compact keyframes (max 24) for report skeleton rendering & angle chart
  keyframeSamples: MotionFrameSample[];
  optionalVideoStorage?: OptionalVideoStorageMeta;
  createdAt: string;
  updatedAt: string;
}

export interface MotionTestProtocol {
  id: MotionTestId;
  category: MotionTestCategory;
  recommendedView: "front" | "side";
  supportsSideSelector?: boolean;
  supportsDistanceCalibration?: boolean;
  title: LocalizedText;
  shortTitle: LocalizedText;
  cameraPosition: LocalizedText;
  instructions: LocalizedText[];
  trackedMetrics: LocalizedText[];
  disclaimer: LocalizedText;
}

export const MOTION_TEST_PROTOCOLS: MotionTestProtocol[] = [
  {
    id: "posture_front",
    category: "posture",
    recommendedView: "front",
    title: {
      en: "Body Posture – Front View",
      ar: "قوام الجسم – المنظر الأمامي",
      fr: "Posture corporelle – Vue de face",
      es: "Postura corporal – Vista frontal",
    },
    shortTitle: {
      en: "Posture (Front)",
      ar: "القوام (أمامي)",
      fr: "Posture (Face)",
      es: "Postura (Frontal)",
    },
    cameraPosition: {
      en: "Place iPad horizontally or vertically at hip height, 2.5–3.5 m directly in front of the athlete.",
      ar: "ضع الآيباد على مستوى الحوض على بُعد 2.5 إلى 3.5 متر مباشرة أمام اللاعب.",
      fr: "Placez l'iPad à hauteur des hanches, à 2,5–3,5 m directement face à l'athlète.",
      es: "Coloca el iPad a la altura de la cadera, a 2,5–3,5 m directamente frente al atleta.",
    },
    instructions: [
      {
        en: "Stand naturally with feet shoulder-width apart and arms relaxed at sides.",
        ar: "يقف اللاعب بشكل طبيعي والقدمان بعرض الكتفين والذراعان مسترخيتان بجانب الجسم.",
        fr: "Tenez-vous naturellement, pieds écartés largeur d'épaules, bras relâchés.",
        es: "De pie de forma natural, pies al ancho de los hombros y brazos relajados.",
      },
      {
        en: "Look straight ahead at a fixed point for 5–8 seconds while full body remains visible.",
        ar: "النظر للأمام مباشرة على نقطة ثابتة لمدة 5–8 ثوانٍ مع ظهور الجسم بالكامل داخل الإطار.",
        fr: "Regardez droit devant pendant 5 à 8 secondes, corps entier visible.",
        es: "Mira al frente a un punto fijo durante 5–8 segundos con el cuerpo completo visible.",
      },
    ],
    trackedMetrics: [
      { en: "Shoulder alignment", ar: "استقامة الكتفين", fr: "Alignement épaules", es: "Alineación hombros" },
      { en: "Hip alignment", ar: "استقامة الحوض", fr: "Alignement hanches", es: "Alineación cadera" },
      { en: "Knee & ankle alignment", ar: "استقامة الركبتين والكاحلين", fr: "Genoux et chevilles", es: "Rodillas y tobillos" },
      { en: "Left/right symmetry", ar: "التماثل يمين/يسار", fr: "Symétrie G/D", es: "Simetría I/D" },
    ],
    disclaimer: {
      en: "Observational alignment screening only — not a medical or orthopedic diagnosis.",
      ar: "فحص بصري لمؤشرات استقامة القوام فقط — ولا يُعد تشخيصاً طبياً أو علاجياً.",
      fr: "Dépistage visuel uniquement — ne constitue pas un diagnostic médical.",
      es: "Evaluación visual de alineación únicamente — no constituye un diagnóstico médico.",
    },
  },
  {
    id: "posture_side",
    category: "posture",
    recommendedView: "side",
    title: {
      en: "Body Posture – Side View",
      ar: "قوام الجسم – المنظر الجانبي",
      fr: "Posture corporelle – Vue latérale",
      es: "Postura corporal – Vista lateral",
    },
    shortTitle: {
      en: "Posture (Side)",
      ar: "القوام (جانبي)",
      fr: "Posture (Profil)",
      es: "Postura (Lateral)",
    },
    cameraPosition: {
      en: "Place iPad at hip height, 2.5–3.5 m perpendicular (90°) to the athlete's side.",
      ar: "ضع الآيباد على مستوى الحوض على بُعد 2.5 إلى 3.5 متر بزاوية عمودية 90° من جانب اللاعب.",
      fr: "Placez l'iPad à hauteur des hanches, à 2,5–3,5 m à 90° sur le côté.",
      es: "Coloca el iPad a la altura de la cadera, a 2,5–3,5 m a 90° de perfil.",
    },
    instructions: [
      {
        en: "Stand sideways in a relaxed upright stance with ear, shoulder, hip, knee, and ankle visible.",
        ar: "يقف اللاعب بالجانب بوضعية طبيعية مستقيمة مع وضوح الأذن والكتف والحوض والركبة والكاحل.",
        fr: "Tenez-vous de profil naturellement avec oreille, épaule, hanche, genou et cheville visibles.",
        es: "De perfil en postura relajada con oído, hombro, cadera, rodilla y tobillo visibles.",
      },
      {
        en: "Hold steady for 5–8 seconds without locking knees rigidly.",
        ar: "الثبات لمدة 5–8 ثوانٍ دون شد مفرط في الركبتين.",
        fr: "Maintenez la position 5 à 8 secondes sans bloquer les genoux.",
        es: "Mantén la postura 5–8 segundos sin bloquear las rodillas.",
      },
    ],
    trackedMetrics: [
      { en: "Head forward position", ar: "تقدم الرأس للأمام", fr: "Position de la tête", es: "Posición de cabeza" },
      { en: "Torso inclination", ar: "ميل الجذع", fr: "Inclinaison du tronc", es: "Inclinación del torso" },
      { en: "Knee & hip sagittal angles", ar: "زوايا الركبة والحوض الجانبية", fr: "Angles genou/hanche", es: "Ángulos rodilla/cadera" },
    ],
    disclaimer: {
      en: "Observational posture screening only — not a medical diagnosis.",
      ar: "فحص بصري للقوام فقط — ولا يُعد تشخيصاً طبياً.",
      fr: "Observation posturale uniquement — aucun diagnostic médical.",
      es: "Observación postural únicamente — sin diagnóstico médico.",
    },
  },
  {
    id: "vertical_jump",
    category: "vertical_jump",
    recommendedView: "front",
    title: {
      en: "Vertical Jump (CMJ / Repeated)",
      ar: "الوثب العمودي (فردي ومتكرر)",
      fr: "Saut vertical (CMJ / Répété)",
      es: "Salto vertical (CMJ / Repetido)",
    },
    shortTitle: {
      en: "Vertical Jump",
      ar: "الوثب العمودي",
      fr: "Saut vertical",
      es: "Salto vertical",
    },
    cameraPosition: {
      en: "Keep iPad steady on a tripod 3–4 m away in front view with extra headroom above the athlete.",
      ar: "ثبّت الآيباد على حامل على بُعد 3–4 أمتار أمام اللاعب مع ترك مساحة كافية أعلى الرأس للوثب.",
      fr: "Fixez l'iPad sur trépied à 3–4 m de face avec suffisamment d'espace au-dessus de la tête.",
      es: "Mantén el iPad estable en trípode a 3–4 m de frente con espacio libre sobre la cabeza.",
    },
    instructions: [
      {
        en: "Stand tall and still for 1.5 seconds first so baseline hip height is calibrated.",
        ar: "يقف اللاعب ثابتاً لمدة 1.5 ثانية أولاً لمعايرة ارتفاع الحوض الأساسي.",
        fr: "Restez immobile 1,5 seconde pour calibrer la hauteur de référence des hanches.",
        es: "Permanece quieto 1,5 segundos primero para calibrar la altura base de cadera.",
      },
      {
        en: "Perform 1 to 5 maximal jumps, landing softly and stabilizing briefly between repetitions.",
        ar: "أداء من 1 إلى 5 وثبات قصوى مع هبوط ناعم وثبات بسيط بين كل وثبة وأخرى.",
        fr: "Effectuez 1 à 5 sauts maximaux en atterrissant en douceur entre chaque répétition.",
        es: "Realiza de 1 a 5 saltos máximos, aterrizando suavemente entre repeticiones.",
      },
    ],
    trackedMetrics: [
      { en: "Flight time & est. height (cm)", ar: "زمن الطيران والارتفاع المقدر (سم)", fr: "Temps de vol et hauteur", es: "Tiempo de vuelo y altura" },
      { en: "Best & average jump", ar: "أفضل وثبة والمتوسط", fr: "Meilleur et moyenne", es: "Mejor y promedio" },
      { en: "Landing symmetry & stability", ar: "تماثل وثبات الهبوط", fr: "Symétrie d'atterrissage", es: "Simetría de aterrizaje" },
      { en: "Takeoff/landing knee & hip angles", ar: "زوايا الركبة والحوض", fr: "Angles genou/hanche", es: "Ángulos rodilla/cadera" },
    ],
    disclaimer: {
      en: "Jump height is estimated from camera flight time (h = g·t²/8); frame rate affects precision.",
      ar: "يُقدَّر ارتفاع الوثب من زمن الطيران بالكاميرا (h = g·t²/8)؛ تتأثر الدقة بمعدل الإطارات.",
      fr: "Hauteur estimée via le temps de vol (h = g·t²/8) ; dépendante du taux d'images.",
      es: "Altura estimada por tiempo de vuelo (h = g·t²/8); depende de los FPS del video.",
    },
  },
  {
    id: "running_mechanics",
    category: "running",
    recommendedView: "side",
    supportsDistanceCalibration: true,
    title: {
      en: "Running Mechanics",
      ar: "ميكانيكا الجري",
      fr: "Mécanique de course",
      es: "Mecánica de carrera",
    },
    shortTitle: {
      en: "Running",
      ar: "الجري",
      fr: "Course",
      es: "Carrera",
    },
    cameraPosition: {
      en: "Place iPad 4–6 m to the side perpendicular to the running lane or treadmill.",
      ar: "ضع الآيباد على بُعد 4–6 أمتار بزاوية جانبية عمودية على مسار الجري أو جهاز المشي.",
      fr: "Placez l'iPad à 4–6 m sur le côté, perpendiculaire à la piste ou au tapis.",
      es: "Coloca el iPad a 4–6 m de lado, perpendicular al carril de carrera o cinta.",
    },
    instructions: [
      {
        en: "Keep the camera stationary while the athlete runs through the capture zone.",
        ar: "حافظ على ثبات الكاميرا أثناء جري اللاعب داخل منطقة التصوير.",
        fr: "Gardez la caméra fixe pendant le passage de l'athlète.",
        es: "Mantén la cámara fija mientras el atleta corre por la zona de captura.",
      },
      {
        en: "For speed calculations, enter BOTH calibrated distance (m) and external stopwatch/gate time (s).",
        ar: "لحساب السرعة، يجب إدخال المسافة المعايرة (متر) وزمن التوقيت الخارجي (ثانية) معاً.",
        fr: "Pour la vitesse, saisissez la distance calibrée (m) ET le chrono externe (s).",
        es: "Para velocidad, ingresa distancia calibrada (m) Y tiempo externo (s).",
      },
    ],
    trackedMetrics: [
      { en: "Step frequency (spm)", ar: "تردد الخطوات (خطوة/دقيقة)", fr: "Cadence (pas/min)", es: "Cadencia (pasos/min)" },
      { en: "Stride cycle duration (s)", ar: "زمن دورة الخطوة (ث)", fr: "Cycle de foulée (s)", es: "Ciclo de zancada (s)" },
      { en: "L/R knee & hip symmetry", ar: "تماثل الركبة والحوض", fr: "Symétrie G/D", es: "Simetría I/D" },
      { en: "Arm swing & trunk lean", ar: "حركة الذراعين وميل الجذع", fr: "Bras et posture", es: "Brazos y postura" },
    ],
    disclaimer: {
      en: "Running speed is NOT computed unless both calibrated distance and external timing are verified.",
      ar: "لا يتم احتساب سرعة الجري إلا عند إدخال مسافة معايرة وزمن توقيت خارجي موثق.",
      fr: "La vitesse n'est affichée que si distance calibrée et chrono externe sont fournis.",
      es: "La velocidad solo se calcula cuando distancia calibrada y tiempo externo están verificados.",
    },
  },
  {
    id: "squat",
    category: "functional_movement",
    recommendedView: "front",
    title: {
      en: "Bilateral Squat",
      ar: "السكوات الثنائي (Squat)",
      fr: "Squat bilatéral",
      es: "Sentadilla bilateral",
    },
    shortTitle: {
      en: "Squat",
      ar: "سكوات",
      fr: "Squat",
      es: "Sentadilla",
    },
    cameraPosition: {
      en: "Place iPad at hip height 2.5–3.5 m away (front view for symmetry/valgus, side for depth/lean).",
      ar: "ضع الآيباد على مستوى الحوض على بُعد 2.5–3.5 متر (أمامي للتماثل، جانبي للعمق وميل الجذع).",
      fr: "Placez l'iPad à hauteur des hanches à 2,5–3,5 m (face pour symétrie, profil pour profondeur).",
      es: "Coloca el iPad a altura de cadera a 2,5–3,5 m (frontal para simetría, lateral para profundidad).",
    },
    instructions: [
      {
        en: "Feet shoulder-width apart, arms extended forward or overhead. Perform 5 controlled reps.",
        ar: "القدمان بعرض الكتفين، الذراعان للأمام. أداء 5 تكرارات بتحكم كامل.",
        fr: "Pieds largeur d'épaules, bras tendus devant. Effectuez 5 répétitions contrôlées.",
        es: "Pies al ancho de hombros, brazos al frente. Realiza 5 repeticiones controladas.",
      },
    ],
    trackedMetrics: [
      { en: "Repetition count & depth (°)", ar: "عدد التكرارات والعمق (°)", fr: "Répétitions et profondeur", es: "Repeticiones y profundidad" },
      { en: "Knee valgus / alignment", ar: "استقامة الركبتين", fr: "Alignement des genoux", es: "Alineación de rodillas" },
      { en: "L/R symmetry & torso lean", ar: "التماثل وميل الجذع", fr: "Symétrie et buste", es: "Simetría e inclinación" },
    ],
    disclaimer: {
      en: "Movement quality indicator only — not a clinical diagnosis.",
      ar: "مؤشر لجودة الحركة فقط — وليس تشخيصاً سريرياً.",
      fr: "Indicateur de qualité gestuelle uniquement.",
      es: "Indicador de calidad de movimiento únicamente.",
    },
  },
  {
    id: "single_leg_squat",
    category: "functional_movement",
    recommendedView: "front",
    supportsSideSelector: true,
    title: {
      en: "Single-Leg Squat",
      ar: "سكوات على قدم واحدة",
      fr: "Squat unipodal",
      es: "Sentadilla a una pierna",
    },
    shortTitle: {
      en: "Single-Leg Squat",
      ar: "سكوات فردي",
      fr: "Squat 1 jambe",
      es: "Sentadilla 1P",
    },
    cameraPosition: {
      en: "Place iPad directly in front at hip height, 2.5–3 m away. Select working leg.",
      ar: "ضع الآيباد مباشرة أمام اللاعب على مستوى الحوض (2.5–3م) واختر القدم المختبرة.",
      fr: "Placez l'iPad de face à hauteur des hanches (2,5–3 m). Sélectionnez la jambe d'appui.",
      es: "Coloca el iPad de frente a altura de cadera (2,5–3 m). Selecciona la pierna evaluada.",
    },
    instructions: [
      {
        en: "Balance on the selected leg, hands on hips, lower smoothly and return upright for 3–5 reps.",
        ar: "الاتزان على القدم المختارة واليدان على الحوض، النزول بتحكم والعودة لـ 3–5 تكرارات.",
        fr: "En équilibre sur la jambe choisie, mains sur les hanches, effectuez 3 à 5 flexions.",
        es: "En equilibrio sobre la pierna elegida, manos en cadera, realiza 3–5 repeticiones.",
      },
    ],
    trackedMetrics: [
      { en: "Stance knee flexion depth", ar: "عمق ثني ركبة الارتكاز", fr: "Profondeur genou d'appui", es: "Profundidad de rodilla" },
      { en: "Pelvic drop tilt (°)", ar: "ميلان الحوض الجانبي (°)", fr: "Bascule du bassin (°)", es: "Caída pélvica (°)" },
      { en: "Knee alignment stability", ar: "ثبات استقامة الركبة", fr: "Stabilité du genou", es: "Estabilidad de rodilla" },
    ],
    disclaimer: {
      en: "Observational single-leg control screening — not a medical diagnosis.",
      ar: "فحص بصري للتحكم الأحادي فقط — وليس تشخيصاً طبياً.",
      fr: "Dépistage du contrôle unipodal uniquement.",
      es: "Evaluación visual de control unipodal únicamente.",
    },
  },
  {
    id: "single_leg_balance",
    category: "functional_movement",
    recommendedView: "front",
    supportsSideSelector: true,
    title: {
      en: "Single-Leg Balance",
      ar: "التوازن على قدم واحدة",
      fr: "Équilibre unipodal",
      es: "Equilibrio a una pierna",
    },
    shortTitle: {
      en: "Balance (1-Leg)",
      ar: "توازن فردي",
      fr: "Équilibre 1P",
      es: "Equilibrio 1P",
    },
    cameraPosition: {
      en: "Place iPad directly in front at hip height, 2.5–3 m away.",
      ar: "ضع الآيباد مباشرة أمام اللاعب على مستوى الحوض على بُعد 2.5–3 أمتار.",
      fr: "Placez l'iPad de face à hauteur des hanches à 2,5–3 m.",
      es: "Coloca el iPad de frente a altura de cadera a 2,5–3 m.",
    },
    instructions: [
      {
        en: "Lift the non-stance foot off the ground, hands on hips, hold steady for 15–30 seconds.",
        ar: "رفع القدم الأخرى عن الأرض مع اليدين على الحوض والثبات لمدة 15–30 ثانية.",
        fr: "Levez le pied libre, mains sur les hanches, maintenez 15 à 30 secondes.",
        es: "Eleva el pie libre, manos en cadera, mantén estable 15–30 segundos.",
      },
    ],
    trackedMetrics: [
      { en: "Hold duration (s)", ar: "مدة الثبات (ثانية)", fr: "Durée de maintien (s)", es: "Duración (s)" },
      { en: "Horizontal sway stability (%)", ar: "ثبات التأرجح الأفقي (%)", fr: "Stabilité latérale (%)", es: "Estabilidad lateral (%)" },
      { en: "Pelvic & shoulder level (°)", ar: "توازن الحوض والكتفين (°)", fr: "Niveau bassin/épaules", es: "Nivel cadera/hombros" },
    ],
    disclaimer: {
      en: "Visual balance tracking only — not a vestibular or medical evaluation.",
      ar: "تتبع بصري للتوازن فقط — وليس فحصاً طبياً.",
      fr: "Suivi visuel de l'équilibre uniquement.",
      es: "Seguimiento visual de equilibrio únicamente.",
    },
  },
  {
    id: "forward_lunge",
    category: "functional_movement",
    recommendedView: "side",
    supportsSideSelector: true,
    title: {
      en: "Forward Lunge",
      ar: "الطعن الأمامي (Forward Lunge)",
      fr: "Fente avant",
      es: "Zancada frontal (Lunge)",
    },
    shortTitle: {
      en: "Forward Lunge",
      ar: "طعن أمامي",
      fr: "Fente avant",
      es: "Zancada",
    },
    cameraPosition: {
      en: "Place iPad 3 m to the side perpendicular to the athlete's lunge path.",
      ar: "ضع الآيباد على بُعد 3 أمتار من الجانب بزاوية عمودية على اتجاه الطعن.",
      fr: "Placez l'iPad à 3 m sur le côté, perpendiculaire à l'axe de fente.",
      es: "Coloca el iPad a 3 m de lado, perpendicular a la línea de zancada.",
    },
    instructions: [
      {
        en: "Step forward smoothly into a lunge until front knee approaches ~90°, torso upright, then return.",
        ar: "خطوة للأمام بتحكم حتى تقترب الركبة الأمامية من 90° مع استقامة الجذع ثم العودة.",
        fr: "Faites un pas en avant contrôlé jusqu'à ~90° au genou avant, buste droit, puis revenez.",
        es: "Da un paso adelante hasta ~90° en la rodilla frontal, torso erguido, y regresa.",
      },
    ],
    trackedMetrics: [
      { en: "Repetition count", ar: "عدد التكرارات", fr: "Répétitions", es: "Repeticiones" },
      { en: "Front & back knee angles (°)", ar: "زاوية الركبة الأمامية والخلفية (°)", fr: "Angles genoux avant/arrière", es: "Ángulos rodillas (°)" },
      { en: "Torso upright inclination (°)", ar: "استقامة الجذع (°)", fr: "Inclinaison du tronc", es: "Inclinación del torso" },
    ],
    disclaimer: {
      en: "Functional movement indicator only — not a medical assessment.",
      ar: "مؤشر للحركة الوظيفية فقط — وليس تقييماً طبياً.",
      fr: "Indicateur fonctionnel uniquement.",
      es: "Indicador funcional únicamente.",
    },
  },
  {
    id: "shoulder_ankle_mobility",
    category: "functional_movement",
    recommendedView: "side",
    title: {
      en: "Mobility Screen (Shoulder & Ankle)",
      ar: "اختبار المرونة الحركية (الكتف والكاحل)",
      fr: "Test de mobilité (Épaule & Cheville)",
      es: "Movilidad (Hombro y Tobillo)",
    },
    shortTitle: {
      en: "Mobility Screen",
      ar: "المرونة الحركية",
      fr: "Mobilité",
      es: "Movilidad",
    },
    cameraPosition: {
      en: "Place iPad 2.5–3.5 m to the side (or front for bilateral overhead symmetry).",
      ar: "ضع الآيباد على بُعد 2.5–3.5 متر من الجانب (أو أمامياً لقياس تماثل رفع الذراعين).",
      fr: "Placez l'iPad à 2,5–3,5 m de profil (ou de face pour la symétrie des bras).",
      es: "Coloca el iPad a 2,5–3,5 m de perfil (o de frente para simetría de hombros).",
    },
    instructions: [
      {
        en: "Raise both arms overhead to comfortable maximum, then perform a slow knee-to-toe ankle bend with heels flat.",
        ar: "رفع الذراعين لأعلى مدى مريح، ثم ثني الركبة للأمام لقياس مرونة الكاحل مع ثبات الكعبين على الأرض.",
        fr: "Levez les deux bras au-dessus de la tête, puis fléchissez les chevilles talons au sol.",
        es: "Eleva ambos brazos al máximo cómodo y luego flexiona tobillos manteniendo talones apoyados.",
      },
    ],
    trackedMetrics: [
      { en: "Max overhead shoulder angle (°)", ar: "أقصى زاوية لرفع الكتف (°)", fr: "Amplitude épaule (°)", es: "Rango de hombro (°)" },
      { en: "Min ankle dorsiflexion angle (°)", ar: "زاوية ثني الكاحل (°)", fr: "Dorsiflexion cheville (°)", es: "Dorsiflexión tobillo (°)" },
      { en: "L/R mobility symmetry (%)", ar: "تماثل المرونة يمين/يسار (%)", fr: "Symétrie mobilité (%)", es: "Simetría movilidad (%)" },
    ],
    disclaimer: {
      en: "Camera-based ROM estimate only — use a goniometer for clinical precision.",
      ar: "تقدير بصري للمدى الحركي فقط — استخدم الجونيوميتر للقياس الطبي الدقيق.",
      fr: "Estimation visuelle d'amplitude uniquement.",
      es: "Estimación visual de rango de movimiento únicamente.",
    },
  },
];

export function getMotionProtocol(testId: MotionTestId): MotionTestProtocol {
  return (
    MOTION_TEST_PROTOCOLS.find((p) => p.id === testId) || MOTION_TEST_PROTOCOLS[0]
  );
}
