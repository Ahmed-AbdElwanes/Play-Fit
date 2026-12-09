import * as THREE from "three";

export type BodyRegionId =
  | "head"
  | "neck"
  | "shoulders"
  | "chest"
  | "upper_back"
  | "core"
  | "lower_back"
  | "arms"
  | "elbows"
  | "wrists"
  | "hips"
  | "quadriceps"
  | "hamstrings"
  | "knees"
  | "calves"
  | "ankles"
  | "feet";

export type RegionScoreStatus = "excellent" | "moderate" | "weak" | "not_assessed";

export interface BodyRegionMeta {
  id: BodyRegionId;
  sidePreference: "front" | "back" | "both";
  lane: "left" | "right";
  anchor: [number, number, number];
  backAnchor?: [number, number, number];
  label: { en: string; ar: string; fr: string; es: string };
  anatomy: { en: string; ar: string; fr: string; es: string };
}

export const BODY_REGION_ORDER: BodyRegionId[] = [
  "head",
  "neck",
  "shoulders",
  "chest",
  "upper_back",
  "core",
  "lower_back",
  "arms",
  "elbows",
  "wrists",
  "hips",
  "quadriceps",
  "hamstrings",
  "knees",
  "calves",
  "ankles",
  "feet",
];

export const BODY_REGION_META: Record<BodyRegionId, BodyRegionMeta> = {
  head: {
    id: "head",
    sidePreference: "both",
    lane: "left",
    anchor: [0, 1.67, 0.085],
    backAnchor: [0, 1.67, -0.09],
    label: {
      en: "Head / Cognitive",
      ar: "الرأس / الأداء الذهني",
      fr: "Tête / Cognitif",
      es: "Cabeza / Cognitivo",
    },
    anatomy: {
      en: "Cranial Focus & Reaction Processing",
      ar: "التركيز الذهني وسرعة اتخاذ القرار",
      fr: "Focus cognitif & prise de décision",
      es: "Enfoque cognitivo y toma de decisiones",
    },
  },
  neck: {
    id: "neck",
    sidePreference: "both",
    lane: "right",
    anchor: [0, 1.49, 0.055],
    backAnchor: [0, 1.49, -0.055],
    label: {
      en: "Neck",
      ar: "الرقبة",
      fr: "Cou",
      es: "Cuello",
    },
    anatomy: {
      en: "Cervical Spine & Sternocleidomastoid",
      ar: "الفقرات العنقية والعضلة القصية",
      fr: "Rachis cervical & trapèze supérieur",
      es: "Columna cervical y estabilización",
    },
  },
  shoulders: {
    id: "shoulders",
    sidePreference: "both",
    lane: "left",
    anchor: [-0.215, 1.40, 0.02],
    backAnchor: [0.215, 1.40, -0.03],
    label: {
      en: "Shoulders",
      ar: "الأكتاف",
      fr: "Épaules",
      es: "Hombros",
    },
    anatomy: {
      en: "Deltoid Complex & Rotator Cuff",
      ar: "العضلة الدالية ومفصل الكتف",
      fr: "Deltoïdes & coiffe des rotateurs",
      es: "Deltoides y manguito rotador",
    },
  },
  chest: {
    id: "chest",
    sidePreference: "front",
    lane: "right",
    anchor: [0.085, 1.31, 0.125],
    label: {
      en: "Chest",
      ar: "الصدر",
      fr: "Poitrine",
      es: "Pecho",
    },
    anatomy: {
      en: "Pectoralis Major & Thoracic Drive",
      ar: "العضلات الصدرية وكفاءة التنفس",
      fr: "Grand pectoral & capacité thoracique",
      es: "Pectoral mayor y capacidad torácica",
    },
  },
  upper_back: {
    id: "upper_back",
    sidePreference: "back",
    lane: "left",
    anchor: [0.09, 1.32, -0.11],
    backAnchor: [-0.095, 1.32, -0.11],
    label: {
      en: "Upper Back",
      ar: "أعلى الظهر",
      fr: "Haut du dos",
      es: "Espalda alta",
    },
    anatomy: {
      en: "Trapezius, Rhomboids & Scapular Control",
      ar: "شبه المنحرفة ولوح الكتف",
      fr: "Trapèzes, rhomboïdes & omoplates",
      es: "Trapecios, romboides y escápula",
    },
  },
  core: {
    id: "core",
    sidePreference: "front",
    lane: "left",
    anchor: [-0.065, 1.11, 0.115],
    label: {
      en: "Core / Abdominals",
      ar: "الجذع / عضلات البطن",
      fr: "Sangle abdominale",
      es: "Core / Abdominales",
    },
    anatomy: {
      en: "Rectus Abdominis & Oblique Transfer",
      ar: "عضلات البطن والمائلة والثبات المحوري",
      fr: "Grand droit, obliques & gainage",
      es: "Recto abdominal y oblicuos",
    },
  },
  lower_back: {
    id: "lower_back",
    sidePreference: "back",
    lane: "right",
    anchor: [0.065, 1.10, -0.098],
    backAnchor: [0.065, 1.10, -0.098],
    label: {
      en: "Lower Back",
      ar: "أسفل الظهر",
      fr: "Bas du dos",
      es: "Espalda baja",
    },
    anatomy: {
      en: "Lumbar Erector Spinae & Posterior Chain",
      ar: "الفقرات القطنية وناصبات العمود الفقري",
      fr: "Lombaires & érecteurs du rachis",
      es: "Zona lumbar y erectores espinales",
    },
  },
  arms: {
    id: "arms",
    sidePreference: "both",
    lane: "right",
    anchor: [0.245, 1.24, 0.015],
    backAnchor: [-0.245, 1.24, -0.02],
    label: {
      en: "Arms",
      ar: "الذراعان",
      fr: "Bras",
      es: "Brazos",
    },
    anatomy: {
      en: "Biceps, Triceps & Forearm Drive",
      ar: "العضلة ذات الرأسين والساعدان",
      fr: "Biceps, triceps & avant-bras",
      es: "Bíceps, tríceps y antebrazos",
    },
  },
  elbows: {
    id: "elbows",
    sidePreference: "both",
    lane: "left",
    anchor: [-0.265, 1.09, 0.01],
    backAnchor: [0.265, 1.09, -0.02],
    label: {
      en: "Elbows",
      ar: "المرفقان",
      fr: "Coudes",
      es: "Codos",
    },
    anatomy: {
      en: "Humero-Ulnar Joint Stability",
      ar: "ثبات مفصل المرفق والالتحام",
      fr: "Stabilité articulaire du coude",
      es: "Estabilidad articular del codo",
    },
  },
  wrists: {
    id: "wrists",
    sidePreference: "both",
    lane: "right",
    anchor: [0.30, 0.90, 0.02],
    backAnchor: [-0.30, 0.90, -0.01],
    label: {
      en: "Wrists",
      ar: "المعصمان",
      fr: "Poignets",
      es: "Muñecas",
    },
    anatomy: {
      en: "Carpal Control & Grip Alignment",
      ar: "مفصل الرسغ وتحكم القبضة",
      fr: "Contrôle carpien & poignet",
      es: "Control carpiano y muñeca",
    },
  },
  hips: {
    id: "hips",
    sidePreference: "both",
    lane: "left",
    anchor: [-0.145, 0.93, 0.075],
    backAnchor: [0.135, 0.92, -0.105],
    label: {
      en: "Hips",
      ar: "الوركان والحوض",
      fr: "Hanches",
      es: "Caderas",
    },
    anatomy: {
      en: "Pelvic Torque, Flexors & Glute Complex",
      ar: "الحوض وثنيات الورك والألوية",
      fr: "Bassin, fléchisseurs & fessiers",
      es: "Pelvis, flexores y glúteos",
    },
  },
  quadriceps: {
    id: "quadriceps",
    sidePreference: "front",
    lane: "right",
    anchor: [0.11, 0.69, 0.09],
    label: {
      en: "Thighs / Quadriceps",
      ar: "الفخذان / الرباعية",
      fr: "Cuisses / Quadriceps",
      es: "Muslos / Cuádriceps",
    },
    anatomy: {
      en: "Rectus Femoris & Vastus Lateralis",
      ar: "العضلة الرباعية الأمامية للدفع والانفجار",
      fr: "Droit fémoral & vaste externe",
      es: "Recto femoral y vasto lateral",
    },
  },
  hamstrings: {
    id: "hamstrings",
    sidePreference: "back",
    lane: "left",
    anchor: [-0.108, 0.68, -0.088],
    backAnchor: [-0.108, 0.68, -0.088],
    label: {
      en: "Hamstrings",
      ar: "أوتار الفخذ الخلفية",
      fr: "Ischio-jambiers",
      es: "Isquiotibiales",
    },
    anatomy: {
      en: "Biceps Femoris & Eccentric Sprint Brake",
      ar: "العضلة الخلفية للفخذ والكبح السريع",
      fr: "Biceps fémoral & freinage sprint",
      es: "Bíceps femoral y freno excéntrico",
    },
  },
  knees: {
    id: "knees",
    sidePreference: "both",
    lane: "left",
    anchor: [-0.10, 0.485, 0.068],
    backAnchor: [0.10, 0.485, -0.055],
    label: {
      en: "Knees",
      ar: "الركبتان",
      fr: "Genoux",
      es: "Rodillas",
    },
    anatomy: {
      en: "Patellar Tracking & Deceleration Load",
      ar: "الرضفة وامتصاص الصدمات وتغيير الاتجاه",
      fr: "Rotule & absorption de décélération",
      es: "Rótula y control de desaceleración",
    },
  },
  calves: {
    id: "calves",
    sidePreference: "both",
    lane: "right",
    anchor: [0.105, 0.295, -0.065],
    backAnchor: [-0.105, 0.295, -0.072],
    label: {
      en: "Calves",
      ar: "الساق الخلفية (السمانة)",
      fr: "Mollets",
      es: "Pantorrillas",
    },
    anatomy: {
      en: "Gastrocnemius & Soleus Elastic Stiffness",
      ar: "العضلة التوأمية والنعلية والارتداد",
      fr: "Gastrocnémien & soléaire réactif",
      es: "Gastrocnemio y sóleo reactivo",
    },
  },
  ankles: {
    id: "ankles",
    sidePreference: "both",
    lane: "left",
    anchor: [-0.098, 0.095, 0.042],
    backAnchor: [0.098, 0.095, -0.055],
    label: {
      en: "Ankles",
      ar: "الكاحلان",
      fr: "Chevilles",
      es: "Tobillos",
    },
    anatomy: {
      en: "Talocrural Dorsiflexion & Achilles Complex",
      ar: "مفصل الكاحل ووتر أخيل",
      fr: "Dorsiflexion & tendon d'Achille",
      es: "Dorsiflexión y tendón de Aquiles",
    },
  },
  feet: {
    id: "feet",
    sidePreference: "both",
    lane: "right",
    anchor: [0.105, 0.032, 0.125],
    backAnchor: [-0.102, 0.035, -0.052],
    label: {
      en: "Feet",
      ar: "القدمان",
      fr: "Pieds",
      es: "Pies",
    },
    anatomy: {
      en: "Plantar Arch, Toe-Off & Ground Contact",
      ar: "قوس القدم ونقطة الارتكاز الأرضية",
      fr: "Voûte plantaire & poussée au sol",
      es: "Arco plantar e impulso al suelo",
    },
  },
};

export interface CrossSectionSlice {
  y: number;
  rx: number;
  rzFront: number;
  rzBack: number;
  offsetX?: number;
  offsetZ?: number;
  superPow?: number;
  /** Optional lateral muscle pinch or pectoral/deltoid shaping */
  flare?: (angle: number) => number;
}

/**
 * Generates a smooth, anatomically contoured lofted BufferGeometry from cross-sectional slices.
 * Supports asymmetric anterior (zFront) vs posterior (zBack) anatomical depth and clean UV/normals.
 */
function createLoftedGeometry(
  slices: CrossSectionSlice[],
  radialSegments = 28,
  capBottom = true,
  capTop = true
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const ringCount = slices.length;
  const cols = radialSegments + 1;

  for (let i = 0; i < ringCount; i++) {
    const s = slices[i];
    const p = s.superPow ?? 2.0;
    const v = i / Math.max(1, ringCount - 1);
    const ox = s.offsetX ?? 0;
    const oz = s.offsetZ ?? 0;

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Superellipse shaping for natural organic musculature rather than pure cylinder
      const sgnX = Math.sign(cosT);
      const sgnZ = Math.sign(sinT);
      const mod = s.flare ? s.flare(theta) : 1.0;

      const xBase = sgnX * Math.pow(Math.abs(cosT), 2 / p) * s.rx * mod;
      const rz = sinT >= 0 ? s.rzFront : s.rzBack;
      const zBase = sgnZ * Math.pow(Math.abs(sinT), 2 / p) * rz * mod;

      positions.push(ox + xBase, s.y, oz + zBase);
      uvs.push(u, v);
    }
  }

  for (let i = 0; i < ringCount - 1; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * cols + j;
      const b = (i + 1) * cols + j;
      const c = (i + 1) * cols + (j + 1);
      const d = i * cols + (j + 1);

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  if (capBottom && slices.length > 0) {
    const s0 = slices[0];
    const centerIdx = positions.length / 3;
    positions.push(s0.offsetX ?? 0, s0.y, s0.offsetZ ?? 0);
    uvs.push(0.5, 0);
    for (let j = 0; j < radialSegments; j++) {
      indices.push(centerIdx, j + 1, j);
    }
  }

  if (capTop && slices.length > 0) {
    const sTop = slices[slices.length - 1];
    const centerIdx = positions.length / 3;
    const topStart = (ringCount - 1) * cols;
    positions.push(sTop.offsetX ?? 0, sTop.y, sTop.offsetZ ?? 0);
    uvs.push(0.5, 1);
    for (let j = 0; j < radialSegments; j++) {
      indices.push(centerIdx, topStart + j, topStart + j + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an anterior (front half: z >= 0) or posterior (back half: z <= 0) anatomical shell
 * so front muscle groups (chest, core, quadriceps) and back muscle groups (upper_back, lower_back,
 * hamstrings) sit seamlessly on the physique and highlight independently without overlap.
 */
function createHalfShellLoft(
  slices: CrossSectionSlice[],
  half: "front" | "back",
  arcSegments = 16,
  radialInset = 1.008
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const ringCount = slices.length;
  const cols = arcSegments + 1;
  const startAngle = half === "front" ? 0.04 : Math.PI + 0.04;
  const endAngle = half === "front" ? Math.PI - 0.04 : Math.PI * 2 - 0.04;

  for (let i = 0; i < ringCount; i++) {
    const s = slices[i];
    const p = s.superPow ?? 2.0;
    const v = i / Math.max(1, ringCount - 1);
    const ox = s.offsetX ?? 0;
    const oz = s.offsetZ ?? 0;

    for (let j = 0; j <= arcSegments; j++) {
      const u = j / arcSegments;
      const theta = startAngle + (endAngle - startAngle) * u;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const sgnX = Math.sign(cosT);
      const sgnZ = Math.sign(sinT);
      const mod = (s.flare ? s.flare(theta) : 1.0) * radialInset;

      const xBase = sgnX * Math.pow(Math.abs(cosT), 2 / p) * s.rx * mod;
      const rz = sinT >= 0 ? s.rzFront : s.rzBack;
      const zBase = sgnZ * Math.pow(Math.abs(sinT), 2 / p) * rz * mod;

      positions.push(ox + xBase, s.y, oz + zBase);
      uvs.push(u, v);
    }
  }

  for (let i = 0; i < ringCount - 1; i++) {
    for (let j = 0; j < arcSegments; j++) {
      const a = i * cols + j;
      const b = (i + 1) * cols + j;
      const c = (i + 1) * cols + (j + 1);
      const d = i * cols + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface AthleticHumanModelHandle {
  root: THREE.Group;
  regionMaterials: Record<BodyRegionId, THREE.MeshPhysicalMaterial>;
  regionMeshes: Record<BodyRegionId, THREE.Mesh[]>;
  interactiveMeshes: THREE.Mesh[];
  setRegionVisualState: (
    regionId: BodyRegionId,
    status: RegionScoreStatus,
    isSelected: boolean,
    isHovered: boolean
  ) => void;
  dispose: () => void;
}

const STATUS_STYLE: Record<
  RegionScoreStatus,
  { color: number; emissive: number; baseEmissiveIntensity: number; metalness: number; roughness: number }
> = {
  excellent: {
    color: 0x15803d,
    emissive: 0x10b981,
    baseEmissiveIntensity: 0.24,
    metalness: 0.16,
    roughness: 0.42,
  },
  moderate: {
    color: 0xca8a04,
    emissive: 0xfacc15,
    baseEmissiveIntensity: 0.26,
    metalness: 0.18,
    roughness: 0.42,
  },
  weak: {
    color: 0xb91c1c,
    emissive: 0xef4444,
    baseEmissiveIntensity: 0.28,
    metalness: 0.14,
    roughness: 0.44,
  },
  not_assessed: {
    color: 0x334155,
    emissive: 0x475569,
    baseEmissiveIntensity: 0.05,
    metalness: 0.22,
    roughness: 0.52,
  },
};

export function createAthleticHumanModel(): AthleticHumanModelHandle {
  const root = new THREE.Group();
  root.name = "playfit_athletic_human_root";

  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];

  const regionMaterials = {} as Record<BodyRegionId, THREE.MeshPhysicalMaterial>;
  const regionMeshes = {} as Record<BodyRegionId, THREE.Mesh[]>;
  const interactiveMeshes: THREE.Mesh[] = [];

  for (const regionId of BODY_REGION_ORDER) {
    const mat = new THREE.MeshPhysicalMaterial({
      color: STATUS_STYLE.not_assessed.color,
      emissive: STATUS_STYLE.not_assessed.emissive,
      emissiveIntensity: STATUS_STYLE.not_assessed.baseEmissiveIntensity,
      roughness: 0.48,
      metalness: 0.18,
      clearcoat: 0.22,
      clearcoatRoughness: 0.45,
      side: THREE.DoubleSide,
    });
    regionMaterials[regionId] = mat;
    regionMeshes[regionId] = [];
    materialsToDispose.push(mat);
  }

  // Subtle dark slate inner structural core (visible in fine anatomical seams, non-clickable)
  const coreChassisMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.65,
    metalness: 0.35,
  });
  materialsToDispose.push(coreChassisMat);

  // Precision joint accent trim rings
  const trimRingMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    emissive: 0x064e3b,
    emissiveIntensity: 0.15,
    roughness: 0.4,
    metalness: 0.55,
  });
  materialsToDispose.push(trimRingMat);

  const registerMesh = (
    regionId: BodyRegionId,
    geo: THREE.BufferGeometry,
    pos?: [number, number, number],
    rot?: [number, number, number],
    scale?: [number, number, number]
  ) => {
    geometriesToDispose.push(geo);
    const mesh = new THREE.Mesh(geo, regionMaterials[regionId]);
    mesh.userData.regionId = regionId;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (pos) mesh.position.set(...pos);
    if (rot) mesh.rotation.set(...rot);
    if (scale) mesh.scale.set(...scale);
    root.add(mesh);
    regionMeshes[regionId].push(mesh);
    interactiveMeshes.push(mesh);
    return mesh;
  };

  const registerCore = (geo: THREE.BufferGeometry, pos?: [number, number, number]) => {
    geometriesToDispose.push(geo);
    const m = new THREE.Mesh(geo, coreChassisMat);
    m.castShadow = true;
    m.receiveShadow = true;
    if (pos) m.position.set(...pos);
    root.add(m);
    return m;
  };

  // 1. HEAD / CRANIUM (y = 1.545 .. 1.785) — athletic human skull & jawline proportions
  const headGeo = createLoftedGeometry(
    [
      { y: 1.545, rx: 0.044, rzFront: 0.062, rzBack: 0.048, offsetZ: 0.012, superPow: 2.1 },
      { y: 1.575, rx: 0.062, rzFront: 0.088, rzBack: 0.068, offsetZ: 0.014, superPow: 2.2 },
      { y: 1.615, rx: 0.072, rzFront: 0.095, rzBack: 0.086, offsetZ: 0.008, superPow: 2.3 },
      { y: 1.66, rx: 0.078, rzFront: 0.098, rzBack: 0.096, offsetZ: 0.004, superPow: 2.35 },
      { y: 1.71, rx: 0.078, rzFront: 0.092, rzBack: 0.098, offsetZ: 0.0, superPow: 2.2 },
      { y: 1.755, rx: 0.062, rzFront: 0.072, rzBack: 0.078, offsetZ: -0.004, superPow: 2.0 },
      { y: 1.785, rx: 0.025, rzFront: 0.032, rzBack: 0.035, offsetZ: -0.004, superPow: 2.0 },
    ],
    28
  );
  registerMesh("head", headGeo);

  // Subtle nasal/brow sculpted ridge for immediate front-vs-back orientation readability
  const noseGeo = new THREE.CapsuleGeometry(0.011, 0.032, 6, 10);
  registerMesh("head", noseGeo, [0, 1.635, 0.096], [-0.18, 0, 0]);

  // Subtle cranial/occipital visor band on head for scientific telemetry styling
  const headbandGeo = new THREE.TorusGeometry(0.082, 0.0035, 8, 36);
  geometriesToDispose.push(headbandGeo);
  const headband = new THREE.Mesh(headbandGeo, trimRingMat);
  headband.position.set(0, 1.69, 0.002);
  headband.rotation.x = Math.PI / 2 - 0.08;
  headband.scale.set(0.95, 1.12, 1);
  root.add(headband);

  // 2. NECK (y = 1.44 .. 1.56)
  const neckGeo = createLoftedGeometry(
    [
      { y: 1.435, rx: 0.088, rzFront: 0.068, rzBack: 0.066, offsetZ: -0.005, superPow: 2.2 },
      { y: 1.475, rx: 0.061, rzFront: 0.056, rzBack: 0.058, offsetZ: 0.0, superPow: 2.1 },
      { y: 1.515, rx: 0.054, rzFront: 0.054, rzBack: 0.054, offsetZ: 0.004, superPow: 2.0 },
      { y: 1.56, rx: 0.051, rzFront: 0.052, rzBack: 0.052, offsetZ: 0.006, superPow: 2.0 },
    ],
    24
  );
  registerMesh("neck", neckGeo);

  // 3. INNER TORSO CHASSIS (y = 0.995 .. 1.445) + SPLIT ANTERIOR & POSTERIOR MUSCLE SHELLS
  const torsoSlices: CrossSectionSlice[] = [
    { y: 0.995, rx: 0.146, rzFront: 0.095, rzBack: 0.088, offsetZ: 0.0, superPow: 2.4 },
    { y: 1.07, rx: 0.141, rzFront: 0.102, rzBack: 0.084, offsetZ: 0.006, superPow: 2.5 },
    { y: 1.145, rx: 0.151, rzFront: 0.108, rzBack: 0.092, offsetZ: 0.005, superPow: 2.45 },
    {
      y: 1.225,
      rx: 0.168,
      rzFront: 0.116,
      rzBack: 0.104,
      offsetZ: 0.002,
      superPow: 2.45,
      flare: (th) => (Math.sin(th) > 0.2 ? 1.0 + 0.04 * Math.sin(2 * th) ** 2 : 1.0),
    },
    {
      y: 1.31,
      rx: 0.186,
      rzFront: 0.128,
      rzBack: 0.114,
      offsetZ: 0.0,
      superPow: 2.5,
      flare: (th) => 1.0 + 0.03 * Math.abs(Math.sin(th)),
    },
    {
      y: 1.385,
      rx: 0.194,
      rzFront: 0.118,
      rzBack: 0.11,
      offsetZ: -0.004,
      superPow: 2.5,
    },
    {
      y: 1.445,
      rx: 0.155,
      rzFront: 0.082,
      rzBack: 0.086,
      offsetZ: -0.006,
      superPow: 2.2,
    },
  ];
  registerCore(createLoftedGeometry(torsoSlices, 30));

  // Upper Torso slices (Chest / Upper Back: y = 1.215 .. 1.445)
  const upperTorsoSlices = torsoSlices.slice(3);
  // Lower Torso slices (Core / Lower Back: y = 0.995 .. 1.225)
  const lowerTorsoSlices = torsoSlices.slice(0, 4);

  // 4. CHEST (Anterior Upper Torso + Sculpted Pectoral Relief)
  registerMesh("chest", createHalfShellLoft(upperTorsoSlices, "front", 18, 1.015));
  for (const side of [-1, 1]) {
    const pecGeo = createLoftedGeometry(
      [
        { y: 1.245, rx: 0.072, rzFront: 0.026, rzBack: 0.014, offsetX: side * 0.078, offsetZ: 0.108, superPow: 2.5 },
        { y: 1.315, rx: 0.078, rzFront: 0.032, rzBack: 0.014, offsetX: side * 0.082, offsetZ: 0.112, superPow: 2.6 },
        { y: 1.375, rx: 0.068, rzFront: 0.024, rzBack: 0.012, offsetX: side * 0.076, offsetZ: 0.102, superPow: 2.4 },
        { y: 1.41, rx: 0.044, rzFront: 0.014, rzBack: 0.01, offsetX: side * 0.064, offsetZ: 0.088, superPow: 2.2 },
      ],
      18
    );
    registerMesh("chest", pecGeo);
  }

  // 5. UPPER BACK (Posterior Upper Torso + Trapezius / Scapular Relief)
  registerMesh("upper_back", createHalfShellLoft(upperTorsoSlices, "back", 18, 1.016));
  for (const side of [-1, 1]) {
    const scapGeo = createLoftedGeometry(
      [
        { y: 1.225, rx: 0.07, rzFront: 0.014, rzBack: 0.024, offsetX: side * 0.072, offsetZ: -0.095, superPow: 2.4 },
        { y: 1.32, rx: 0.076, rzFront: 0.014, rzBack: 0.03, offsetX: side * 0.078, offsetZ: -0.102, superPow: 2.5 },
        { y: 1.395, rx: 0.062, rzFront: 0.012, rzBack: 0.024, offsetX: side * 0.066, offsetZ: -0.094, superPow: 2.3 },
        { y: 1.445, rx: 0.042, rzFront: 0.01, rzBack: 0.016, offsetX: side * 0.044, offsetZ: -0.072, superPow: 2.1 },
      ],
      18
    );
    registerMesh("upper_back", scapGeo);
  }

  // 6. CORE / ABDOMINALS (Anterior Lower Torso + Rectus Abdominis / Obliques)
  registerMesh("core", createHalfShellLoft(lowerTorsoSlices, "front", 18, 1.015));
  for (const rowY of [1.045, 1.105, 1.165]) {
    for (const side of [-1, 1]) {
      const abGeo = new THREE.SphereGeometry(0.036, 14, 12);
      registerMesh("core", abGeo, [side * 0.038, rowY, 0.096], [0, 0, 0], [1.05, 0.72, 0.55]);
    }
  }

  // 7. LOWER BACK (Posterior Lower Torso + Erector Spinae Columns)
  registerMesh("lower_back", createHalfShellLoft(lowerTorsoSlices, "back", 18, 1.016));
  for (const side of [-1, 1]) {
    const erectorGeo = createLoftedGeometry(
      [
        { y: 1.005, rx: 0.036, rzFront: 0.012, rzBack: 0.024, offsetX: side * 0.042, offsetZ: -0.078, superPow: 2.2 },
        { y: 1.11, rx: 0.038, rzFront: 0.012, rzBack: 0.026, offsetX: side * 0.044, offsetZ: -0.074, superPow: 2.2 },
        { y: 1.21, rx: 0.036, rzFront: 0.012, rzBack: 0.022, offsetX: side * 0.044, offsetZ: -0.086, superPow: 2.2 },
      ],
      14
    );
    registerMesh("lower_back", erectorGeo);
  }

  // 8. HIPS / PELVIC & GLUTEAL COMPLEX (y = 0.855 .. 1.00)
  const hipsGeo = createLoftedGeometry(
    [
      { y: 0.855, rx: 0.162, rzFront: 0.092, rzBack: 0.105, offsetZ: -0.008, superPow: 2.3 },
      { y: 0.905, rx: 0.168, rzFront: 0.098, rzBack: 0.118, offsetZ: -0.008, superPow: 2.4 },
      { y: 0.955, rx: 0.162, rzFront: 0.098, rzBack: 0.112, offsetZ: -0.005, superPow: 2.4 },
      { y: 1.00, rx: 0.148, rzFront: 0.096, rzBack: 0.09, offsetZ: 0.0, superPow: 2.4 },
    ],
    28
  );
  registerMesh("hips", hipsGeo);

  // 9. BILATERAL SHOULDERS, ARMS, ELBOWS, WRISTS & HANDS
  for (const side of [-1, 1]) {
    // Deltoid shoulder cap
    const shoulderGeo = createLoftedGeometry(
      [
        { y: 1.335, rx: 0.049, rzFront: 0.052, rzBack: 0.052, offsetX: side * 0.218, offsetZ: -0.004, superPow: 2.1 },
        { y: 1.39, rx: 0.058, rzFront: 0.06, rzBack: 0.06, offsetX: side * 0.214, offsetZ: -0.004, superPow: 2.2 },
        { y: 1.435, rx: 0.052, rzFront: 0.052, rzBack: 0.052, offsetX: side * 0.194, offsetZ: -0.004, superPow: 2.1 },
        { y: 1.458, rx: 0.032, rzFront: 0.034, rzBack: 0.034, offsetX: side * 0.168, offsetZ: -0.005, superPow: 2.0 },
      ],
      20
    );
    registerMesh("shoulders", shoulderGeo);

    // Upper Arm (Biceps & Triceps: y = 1.125 .. 1.345)
    const upperArmGeo = createLoftedGeometry(
      [
        { y: 1.125, rx: 0.038, rzFront: 0.04, rzBack: 0.042, offsetX: side * 0.256, offsetZ: -0.006, superPow: 2.1 },
        { y: 1.23, rx: 0.047, rzFront: 0.052, rzBack: 0.05, offsetX: side * 0.242, offsetZ: -0.004, superPow: 2.2 },
        { y: 1.345, rx: 0.048, rzFront: 0.051, rzBack: 0.051, offsetX: side * 0.22, offsetZ: -0.004, superPow: 2.1 },
      ],
      20
    );
    registerMesh("arms", upperArmGeo);

    // Elbow Joint Collar (y = 1.072 .. 1.128)
    const elbowGeo = createLoftedGeometry(
      [
        { y: 1.072, rx: 0.037, rzFront: 0.038, rzBack: 0.04, offsetX: side * 0.264, offsetZ: -0.004, superPow: 2.1 },
        { y: 1.10, rx: 0.04, rzFront: 0.041, rzBack: 0.044, offsetX: side * 0.26, offsetZ: -0.005, superPow: 2.1 },
        { y: 1.128, rx: 0.038, rzFront: 0.04, rzBack: 0.042, offsetX: side * 0.256, offsetZ: -0.006, superPow: 2.1 },
      ],
      18
    );
    registerMesh("elbows", elbowGeo);

    // Forearm (part of Arms: y = 0.915 .. 1.075)
    const forearmGeo = createLoftedGeometry(
      [
        { y: 0.915, rx: 0.026, rzFront: 0.028, rzBack: 0.028, offsetX: side * 0.295, offsetZ: 0.012, superPow: 2.1 },
        { y: 1.005, rx: 0.037, rzFront: 0.039, rzBack: 0.038, offsetX: side * 0.278, offsetZ: 0.004, superPow: 2.2 },
        { y: 1.075, rx: 0.039, rzFront: 0.04, rzBack: 0.041, offsetX: side * 0.265, offsetZ: -0.004, superPow: 2.1 },
      ],
      18
    );
    registerMesh("arms", forearmGeo);

    // Wrist & Sculpted Athletic Hand (y = 0.80 .. 0.92)
    const wristGeo = createLoftedGeometry(
      [
        { y: 0.875, rx: 0.024, rzFront: 0.028, rzBack: 0.026, offsetX: side * 0.303, offsetZ: 0.018, superPow: 2.2 },
        { y: 0.918, rx: 0.026, rzFront: 0.028, rzBack: 0.028, offsetX: side * 0.296, offsetZ: 0.013, superPow: 2.1 },
      ],
      16
    );
    registerMesh("wrists", wristGeo);

    const handGeo = createLoftedGeometry(
      [
        { y: 0.785, rx: 0.014, rzFront: 0.026, rzBack: 0.022, offsetX: side * 0.312, offsetZ: 0.026, superPow: 2.4 },
        { y: 0.835, rx: 0.021, rzFront: 0.038, rzBack: 0.032, offsetX: side * 0.307, offsetZ: 0.022, superPow: 2.5 },
        { y: 0.878, rx: 0.022, rzFront: 0.03, rzBack: 0.028, offsetX: side * 0.303, offsetZ: 0.018, superPow: 2.3 },
      ],
      16
    );
    registerMesh("wrists", handGeo);
  }

  // 10. BILATERAL LOWER BODY: THIGHS (QUADRICEPS / HAMSTRINGS), KNEES, CALVES, ANKLES, FEET
  for (const side of [-1, 1]) {
    const hipX = side * 0.105;
    const kneeX = side * 0.098;
    const ankleX = side * 0.096;

    // Thigh core slices (y = 0.52 .. 0.875)
    const thighSlices: CrossSectionSlice[] = [
      { y: 0.515, rx: 0.056, rzFront: 0.06, rzBack: 0.058, offsetX: kneeX, offsetZ: 0.002, superPow: 2.2 },
      { y: 0.615, rx: 0.069, rzFront: 0.075, rzBack: 0.072, offsetX: side * 0.10, offsetZ: 0.004, superPow: 2.3 },
      { y: 0.73, rx: 0.082, rzFront: 0.088, rzBack: 0.088, offsetX: side * 0.103, offsetZ: 0.002, superPow: 2.35 },
      { y: 0.875, rx: 0.088, rzFront: 0.088, rzBack: 0.096, offsetX: hipX, offsetZ: -0.006, superPow: 2.35 },
    ];
    registerCore(createLoftedGeometry(thighSlices, 24));

    // Anterior Thigh -> Quadriceps
    registerMesh("quadriceps", createHalfShellLoft(thighSlices, "front", 16, 1.018));

    // Posterior Thigh -> Hamstrings
    registerMesh("hamstrings", createHalfShellLoft(thighSlices, "back", 16, 1.018));

    // Knee Joint Complex (y = 0.455 .. 0.52)
    const kneeGeo = createLoftedGeometry(
      [
        { y: 0.452, rx: 0.053, rzFront: 0.056, rzBack: 0.054, offsetX: kneeX, offsetZ: 0.002, superPow: 2.2 },
        { y: 0.486, rx: 0.055, rzFront: 0.064, rzBack: 0.054, offsetX: kneeX, offsetZ: 0.006, superPow: 2.3 },
        { y: 0.518, rx: 0.056, rzFront: 0.06, rzBack: 0.058, offsetX: kneeX, offsetZ: 0.002, superPow: 2.2 },
      ],
      20
    );
    registerMesh("knees", kneeGeo);

    // Lower Leg / Calves (Gastrocnemius & Soleus curve: y = 0.132 .. 0.456)
    const calfGeo = createLoftedGeometry(
      [
        { y: 0.132, rx: 0.036, rzFront: 0.042, rzBack: 0.042, offsetX: ankleX, offsetZ: -0.004, superPow: 2.1 },
        { y: 0.23, rx: 0.045, rzFront: 0.048, rzBack: 0.062, offsetX: ankleX, offsetZ: -0.008, superPow: 2.2 },
        { y: 0.335, rx: 0.056, rzFront: 0.054, rzBack: 0.072, offsetX: side * 0.097, offsetZ: -0.006, superPow: 2.3 },
        { y: 0.456, rx: 0.053, rzFront: 0.055, rzBack: 0.054, offsetX: kneeX, offsetZ: 0.002, superPow: 2.2 },
      ],
      22
    );
    registerMesh("calves", calfGeo);

    // Ankle & Achilles Tendon Complex (y = 0.062 .. 0.135)
    const ankleGeo = createLoftedGeometry(
      [
        { y: 0.062, rx: 0.037, rzFront: 0.044, rzBack: 0.044, offsetX: ankleX, offsetZ: 0.0, superPow: 2.2 },
        { y: 0.098, rx: 0.035, rzFront: 0.042, rzBack: 0.043, offsetX: ankleX, offsetZ: -0.003, superPow: 2.1 },
        { y: 0.135, rx: 0.036, rzFront: 0.042, rzBack: 0.042, offsetX: ankleX, offsetZ: -0.004, superPow: 2.1 },
      ],
      18
    );
    registerMesh("ankles", ankleGeo);

    // Sculpted Athletic Foot grounded firmly at y = 0.000
    const footGeo = createLoftedGeometry(
      [
        { y: 0.00, rx: 0.047, rzFront: 0.142, rzBack: 0.058, offsetX: side * 0.102, offsetZ: 0.042, superPow: 2.8 },
        { y: 0.025, rx: 0.045, rzFront: 0.135, rzBack: 0.056, offsetX: side * 0.101, offsetZ: 0.038, superPow: 2.7 },
        { y: 0.048, rx: 0.041, rzFront: 0.095, rzBack: 0.052, offsetX: side * 0.099, offsetZ: 0.022, superPow: 2.4 },
        { y: 0.065, rx: 0.037, rzFront: 0.05, rzBack: 0.046, offsetX: ankleX, offsetZ: 0.004, superPow: 2.2 },
      ],
      20
    );
    registerMesh("feet", footGeo);
  }

  const setRegionVisualState = (
    regionId: BodyRegionId,
    status: RegionScoreStatus,
    isSelected: boolean,
    isHovered: boolean
  ) => {
    const mat = regionMaterials[regionId];
    if (!mat) return;
    const style = STATUS_STYLE[status];

    mat.color.setHex(style.color);
    mat.emissive.setHex(style.emissive);
    mat.metalness = style.metalness;
    mat.roughness = style.roughness;

    let intensity = style.baseEmissiveIntensity;
    if (isSelected) {
      intensity = status === "not_assessed" ? 0.34 : 0.62;
    } else if (isHovered) {
      intensity = status === "not_assessed" ? 0.22 : 0.45;
    }
    mat.emissiveIntensity = intensity;
  };

  const dispose = () => {
    for (const g of geometriesToDispose) {
      g.dispose();
    }
    for (const m of materialsToDispose) {
      m.dispose();
    }
  };

  return {
    root,
    regionMaterials,
    regionMeshes,
    interactiveMeshes,
    setRegionVisualState,
    dispose,
  };
}
