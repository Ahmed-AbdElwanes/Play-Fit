import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Eye, EyeOff, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useLanguage } from "../../i18n";
import {
  BODY_REGION_META,
  BODY_REGION_ORDER,
  BodyRegionId,
  RegionScoreStatus,
  createAthleticHumanModel,
} from "./athleticAnatomyMesh";

export interface RegionPerformanceDatum {
  regionId: BodyRegionId;
  score: number | null;
  percentage: number | null;
  status: RegionScoreStatus;
  delta?: number | null;
  subtitle?: string;
  subMetrics?: Array<{ label: string; value: number }>;
  kind?: "muscle" | "joint" | "cognitive";
}

export function getRegionStatusFromScore(score: number | null | undefined): RegionScoreStatus {
  if (score === null || score === undefined || !Number.isFinite(score)) {
    return "not_assessed";
  }
  if (score >= 80) return "excellent";
  if (score >= 60) return "moderate";
  return "weak";
}

interface ProjectedIndicator {
  regionId: BodyRegionId;
  anchorX: number;
  anchorY: number;
  labelX: number;
  labelY: number;
  lane: "left" | "right";
  depthVisible: boolean;
}

interface Props {
  regions: Record<BodyRegionId, RegionPerformanceDatum>;
  selectedRegion: BodyRegionId | null;
  onSelectRegion: (regionId: BodyRegionId) => void;
  athleteName?: string;
  headerTitle?: string;
  headerSubtitle?: string;
  compact?: boolean;
  /** Optional dim/hide non-matching regions when user toggles a filter (e.g. muscles vs joints) */
  activeRegionFilter?: Set<BodyRegionId>;
  /** Optional extra bottom-left/right summary badge slot */
  headerBadge?: React.ReactNode;
}

const STATUS_HEX: Record<RegionScoreStatus, string> = {
  excellent: "#10B981",
  moderate: "#FACC15",
  weak: "#EF4444",
  not_assessed: "#64748B",
};

const STATUS_GLYPH: Record<RegionScoreStatus, string> = {
  excellent: "●",
  moderate: "▲",
  weak: "!",
  not_assessed: "○",
};

function shortestAngleDelta(current: number, target: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function createRadialContactTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(2, 12, 9, 0.72)");
    grad.addColorStop(0.55, "rgba(2, 16, 12, 0.32)");
    grad.addColorStop(1, "rgba(2, 16, 12, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function AthleticHumanBody3D({
  regions,
  selectedRegion,
  onSelectRegion,
  athleteName,
  headerTitle,
  headerSubtitle,
  compact = false,
  activeRegionFilter,
  headerBadge,
}: Props) {
  const { language, dir, formatNumber, L } = useLanguage();

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [viewMode, setViewMode] = useState<"front" | "back">("front");
  const [liveFacing, setLiveFacing] = useState<"front" | "back">("front");
  const [hoveredRegion, setHoveredRegion] = useState<BodyRegionId | null>(null);
  const [showCallouts, setShowCallouts] = useState<boolean>(true);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: compact ? 440 : 720,
    height: compact ? 520 : 580,
  });
  const [projectedItems, setProjectedItems] = useState<ProjectedIndicator[]>([]);

  // Latest props in refs for Three.js RAF & event handlers without re-creating scene
  const regionsRef = useRef(regions);
  regionsRef.current = regions;
  const selectedRef = useRef(selectedRegion);
  selectedRef.current = selectedRegion;
  const hoveredRef = useRef(hoveredRegion);
  hoveredRef.current = hoveredRegion;
  const onSelectRef = useRef(onSelectRegion);
  onSelectRef.current = onSelectRegion;
  const activeFilterRef = useRef(activeRegionFilter);
  activeFilterRef.current = activeRegionFilter;
  const liveFacingRef = useRef<"front" | "back">("front");

  // Camera control & dirty-render bridge refs
  const cameraActionRef = useRef<{
    goToView: (face: "front" | "back") => void;
    zoomStep: (factor: number) => void;
    resetView: () => void;
    syncVisuals: () => void;
  } | null>(null);

  const labels = useMemo(
    () => ({
      frontView: L({ en: "Front View", ar: "الواجهة الأمامية", fr: "Vue de face", es: "Vista frontal" }),
      backView: L({ en: "Back View", ar: "الواجهة الخلفية", fr: "Vue de dos", es: "Vista posterior" }),
      reset: L({ en: "Reset", ar: "إعادة ضبط", fr: "Réinitialiser", es: "Restablecer" }),
      zoomIn: L({ en: "Zoom in", ar: "تكبير", fr: "Zoomer", es: "Acercar" }),
      zoomOut: L({ en: "Zoom out", ar: "تصغير", fr: "Dézoomer", es: "Alejar" }),
      indicatorsOn: L({ en: "Labels", ar: "المؤشرات", fr: "Repères", es: "Indicadores" }),
      notAssessed: L({ en: "Not Assessed", ar: "غير مُقيّم", fr: "Non évalué", es: "No evaluado" }),
      excellent: L({ en: "Excellent", ar: "ممتاز", fr: "Excellent", es: "Excelente" }),
      moderate: L({ en: "Moderate", ar: "متوسط", fr: "Modéré", es: "Moderado" }),
      weak: L({ en: "Needs Attention", ar: "يحتاج تحسين", fr: "À renforcer", es: "Requiere atención" }),
      scoreLabel: L({ en: "Performance Score", ar: "درجة الأداء", fr: "Score de performance", es: "Puntuación" }),
      vsPrevious: L({ en: "vs Previous", ar: "مقارنة بالسابق", fr: "vs Précédent", es: "vs Anterior" }),
      dragHint: L({
        en: "Drag to rotate 360° · Scroll to zoom · Click muscle or joint",
        ar: "اسحب للتدوير ٣٦٠° · مرّر للتكبير · اضغط على أي منطقة للتفاصيل",
        fr: "Glisser pour pivoter 360° · Molette pour zoomer · Cliquer une zone",
        es: "Arrastra para rotar 360° · Rueda para zoom · Haz clic en una zona",
      }),
      regionIndexTitle: L({
        en: "Anatomical Performance Regions (17)",
        ar: "المناطق التشريحية للأداء (١٧ منطقة)",
        fr: "Régions anatomiques de performance (17)",
        es: "Regiones anatómicas de rendimiento (17)",
      }),
      statusLegend: L({
        en: "Scoring Scale",
        ar: "مقياس التقييم",
        fr: "Échelle d'évaluation",
        es: "Escala de rendimiento",
      }),
    }),
    [L]
  );

  const getStatusText = (status: RegionScoreStatus) => {
    switch (status) {
      case "excellent":
        return labels.excellent;
      case "moderate":
        return labels.moderate;
      case "weak":
        return labels.weak;
      default:
        return labels.notAssessed;
    }
  };

  // Update mesh materials immediately when React state (regions, selected, hover, filter) changes
  useEffect(() => {
    cameraActionRef.current?.syncVisuals();
  }, [regions, selectedRegion, hoveredRegion, activeRegionFilter]);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    const viewportEl = viewportRef.current;
    if (!mountEl || !viewportEl) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;

    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2", { powerPreference: "high-performance" }) ||
        testCanvas.getContext("webgl", { powerPreference: "high-performance" });
      if (!gl) {
        setWebglUnavailable(true);
        return;
      }

      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      const rendererName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
      const isSoftwareGl = /SwiftShader|llvmpipe|Software|Mesa/i.test(rendererName);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = !isSoftwareGl;
      if (!isSoftwareGl) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));

      const initialW = Math.max(280, viewportEl.clientWidth);
      const initialH = Math.max(360, viewportEl.clientHeight);
      renderer.setSize(initialW, initialH);
      setStageSize({ width: initialW, height: initialH });

      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      renderer.domElement.style.outline = "none";
      mountEl.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x041d15, 0.048);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      scene.environmentIntensity = 0.85;
      roomEnv.dispose();
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(34, initialW / initialH, 0.1, 30);
      const targetPos = new THREE.Vector3(0, 0.90, 0);
      const defaultDist = compact ? 3.25 : 2.98;
      const defaultPhi = 1.47;
      camera.position.set(0, 0.90 + defaultDist * Math.cos(defaultPhi), defaultDist * Math.sin(defaultPhi));

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(targetPos);
      controls.enableDamping = true;
      controls.dampingFactor = 0.075;
      controls.enablePan = false;
      controls.minDistance = 1.65;
      controls.maxDistance = 4.8;
      controls.minPolarAngle = 0.42;
      controls.maxPolarAngle = Math.PI * 0.56;
      controls.rotateSpeed = 0.72;
      controls.zoomSpeed = 0.85;
      controls.update();

      // PlayFit Studio Three-Point Lighting (Neutral Warm Key + Cool Emerald Fill + Bright Yellow Rim Accent)
      const keyLight = new THREE.DirectionalLight(0xfff8eb, 2.3);
      keyLight.position.set(2.4, 3.6, 2.8);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 10;
        keyLight.shadow.camera.left = -1.2;
        keyLight.shadow.camera.right = 1.2;
        keyLight.shadow.camera.top = 2.1;
        keyLight.shadow.camera.bottom = -0.3;
        keyLight.shadow.bias = -0.0005;
      }
      scene.add(keyLight);

      const fillLight = new THREE.HemisphereLight(0xa7f3d0, 0x041d15, 0.95);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xfacc15, 1.05);
      rimLight.position.set(-2.5, 2.2, -2.4);
      scene.add(rimLight);

      const backFillLight = new THREE.DirectionalLight(0xdbeafe, 0.75);
      backFillLight.position.set(0.6, 1.8, -2.6);
      scene.add(backFillLight);

      // Grounded Calibration Plinth at y = 0
      const plinthGroup = new THREE.Group();
      const shadowTex = createRadialContactTexture();
      const shadowGeo = new THREE.PlaneGeometry(1.5, 1.5);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      });
      const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0.002;
      plinthGroup.add(shadowPlane);

      const discGeo = new THREE.CylinderGeometry(0.46, 0.49, 0.018, 48);
      const discMat = new THREE.MeshStandardMaterial({
        color: 0x06281e,
        roughness: 0.45,
        metalness: 0.55,
      });
      const discMesh = new THREE.Mesh(discGeo, discMat);
      discMesh.position.y = -0.01;
      discMesh.receiveShadow = true;
      plinthGroup.add(discMesh);

      const outerRingGeo = new THREE.RingGeometry(0.47, 0.485, 64);
      const outerRingMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      });
      const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
      outerRing.rotation.x = -Math.PI / 2;
      outerRing.position.y = 0.001;
      plinthGroup.add(outerRing);

      const innerRingGeo = new THREE.RingGeometry(0.32, 0.326, 64);
      const innerRingMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      });
      const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.0015;
      plinthGroup.add(innerRing);

      scene.add(plinthGroup);

      // Build Athletic Human Model
      const human = createAthleticHumanModel();
      scene.add(human.root);

      const syncVisuals = () => {
        const currRegions = regionsRef.current;
        const currSelected = selectedRef.current;
        const currHovered = hoveredRef.current;
        const currFilter = activeFilterRef.current;

        for (const rId of BODY_REGION_ORDER) {
          const datum = currRegions[rId];
          const inFilter = !currFilter || currFilter.has(rId);
          const effectiveStatus: RegionScoreStatus = inFilter
            ? datum?.status ?? "not_assessed"
            : "not_assessed";
          human.setRegionVisualState(
            rId,
            effectiveStatus,
            currSelected === rId,
            currHovered === rId
          );
        }
        needsRender = true;
      };

      // Smooth damped camera transition state
      const transition = {
        active: false,
        targetAzimuth: 0,
        targetPhi: defaultPhi,
        targetDist: defaultDist,
      };
      const spherical = new THREE.Spherical();
      const offsetVec = new THREE.Vector3();
      const tmpVec = new THREE.Vector3();
      let needsRender = true;
      let lastProjectionTime = 0;

      const projectIndicators = (force = false) => {
        const now = performance.now();
        if (!force && now - lastProjectionTime < 28) return;
        lastProjectionTime = now;

        const width = viewportEl.clientWidth;
        const height = viewportEl.clientHeight;
        if (width <= 0 || height <= 0) return;

        // Determine facing from camera azimuth
        offsetVec.copy(camera.position).sub(controls.target);
        spherical.setFromVector3(offsetVec);
        const absAzimuth = Math.abs(spherical.theta);
        const face: "front" | "back" = absAzimuth > Math.PI * 0.5 ? "back" : "front";
        if (liveFacingRef.current !== face) {
          liveFacingRef.current = face;
          setLiveFacing(face);
          setViewMode(face);
        }

        const currFilter = activeFilterRef.current;
        const itemsRaw: ProjectedIndicator[] = [];

        for (const regionId of BODY_REGION_ORDER) {
          const meta = BODY_REGION_META[regionId];
          if (meta.sidePreference !== "both" && meta.sidePreference !== face) {
            continue;
          }
          if (currFilter && !currFilter.has(regionId)) {
            continue;
          }
          const worldArr =
            face === "back" && meta.backAnchor ? meta.backAnchor : meta.anchor;
          tmpVec.set(worldArr[0], worldArr[1], worldArr[2]);
          tmpVec.project(camera);

          const px = (tmpVec.x * 0.5 + 0.5) * width;
          const py = (-tmpVec.y * 0.5 + 0.5) * height;
          const depthVisible = tmpVec.z >= -1 && tmpVec.z <= 1;

          // Keep physical anatomical left/right alignment consistent regardless of front/back rotation
          const resolvedLane: "left" | "right" = px <= width * 0.5 ? "left" : "right";

          itemsRaw.push({
            regionId,
            anchorX: px,
            anchorY: py,
            labelX: resolvedLane === "left" ? 12 : width - 12,
            labelY: py,
            lane: resolvedLane,
            depthVisible,
          });
        }

        // Collision-free vertical relaxation per lane
        const topPad = compact ? 66 : 72;
        const bottomPad = height - (compact ? 26 : 32);
        const minGap = compact ? 30 : 34;

        for (const lane of ["left", "right"] as const) {
          const laneItems = itemsRaw
            .filter((it) => it.lane === lane)
            .sort((a, b) => a.anchorY - b.anchorY);

          if (laneItems.length === 0) continue;

          // If more items than can fit comfortably with minGap, adapt gap slightly
          const avail = Math.max(120, bottomPad - topPad);
          const adaptiveGap = Math.min(
            minGap,
            Math.max(22, Math.floor(avail / Math.max(1, laneItems.length)))
          );

          laneItems[0].labelY = Math.max(topPad, Math.min(bottomPad, laneItems[0].anchorY));
          for (let i = 1; i < laneItems.length; i++) {
            laneItems[i].labelY = Math.max(
              laneItems[i].anchorY,
              laneItems[i - 1].labelY + adaptiveGap
            );
          }

          const lastIdx = laneItems.length - 1;
          if (laneItems[lastIdx].labelY > bottomPad) {
            laneItems[lastIdx].labelY = bottomPad;
            for (let i = lastIdx - 1; i >= 0; i--) {
              laneItems[i].labelY = Math.min(
                laneItems[i].labelY,
                laneItems[i + 1].labelY - adaptiveGap
              );
            }
          }
        }

        setProjectedItems(itemsRaw);
      };

      const handleControlsStart = () => {
        transition.active = false;
      };
      const handleControlsChange = () => {
        needsRender = true;
      };

      controls.addEventListener("start", handleControlsStart);
      controls.addEventListener("change", handleControlsChange);

      cameraActionRef.current = {
        goToView: (face: "front" | "back") => {
          transition.targetAzimuth = face === "front" ? 0 : Math.PI;
          transition.targetPhi = defaultPhi;
          offsetVec.copy(camera.position).sub(controls.target);
          spherical.setFromVector3(offsetVec);
          transition.targetDist = THREE.MathUtils.clamp(
            spherical.radius,
            controls.minDistance,
            controls.maxDistance
          );
          transition.active = true;
          needsRender = true;
        },
        zoomStep: (factor: number) => {
          offsetVec.copy(camera.position).sub(controls.target);
          spherical.setFromVector3(offsetVec);
          transition.targetAzimuth = spherical.theta;
          transition.targetPhi = spherical.phi;
          transition.targetDist = THREE.MathUtils.clamp(
            spherical.radius * factor,
            controls.minDistance,
            controls.maxDistance
          );
          transition.active = true;
          needsRender = true;
        },
        resetView: () => {
          transition.targetAzimuth = 0;
          transition.targetPhi = defaultPhi;
          transition.targetDist = defaultDist;
          transition.active = true;
          needsRender = true;
        },
        syncVisuals,
      };

      // Pointer Raycasting (throttled hover + clean click)
      const raycaster = new THREE.Raycaster();
      const pointerNdc = new THREE.Vector2();
      let lastHoverCheck = 0;
      let pointerDownPos: { x: number; y: number } | null = null;

      const pickRegionAtEvent = (clientX: number, clientY: number): BodyRegionId | null => {
        const rect = renderer?.domElement.getBoundingClientRect();
        if (!rect || rect.width === 0 || rect.height === 0) return null;
        pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(human.interactiveMeshes, false);
        if (hits.length > 0) {
          const rId = hits[0].object.userData.regionId as BodyRegionId | undefined;
          return rId || null;
        }
        return null;
      };

      const onPointerMove = (e: PointerEvent) => {
        const now = performance.now();
        if (now - lastHoverCheck < 32) return;
        lastHoverCheck = now;

        const hit = pickRegionAtEvent(e.clientX, e.clientY);
        if (hit !== hoveredRef.current) {
          hoveredRef.current = hit;
          setHoveredRegion(hit);
          if (renderer) {
            renderer.domElement.style.cursor = hit ? "pointer" : "grab";
          }
          syncVisuals();
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };
        if (renderer && !hoveredRef.current) {
          renderer.domElement.style.cursor = "grabbing";
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        if (renderer) {
          renderer.domElement.style.cursor = hoveredRef.current ? "pointer" : "grab";
        }
        if (!pointerDownPos) return;
        const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        pointerDownPos = null;
        if (dist <= 6) {
          const hit = pickRegionAtEvent(e.clientX, e.clientY);
          if (hit) {
            onSelectRef.current(hit);
          }
        }
      };

      const onPointerLeave = () => {
        if (hoveredRef.current !== null) {
          hoveredRef.current = null;
          setHoveredRegion(null);
          syncVisuals();
        }
      };

      const domEl = renderer.domElement;
      domEl.style.cursor = "grab";
      domEl.addEventListener("pointermove", onPointerMove);
      domEl.addEventListener("pointerdown", onPointerDown);
      domEl.addEventListener("pointerup", onPointerUp);
      domEl.addEventListener("pointerleave", onPointerLeave);

      const onContextLost = (e: Event) => {
        e.preventDefault();
        setWebglUnavailable(true);
      };
      const onContextRestored = () => {
        setWebglUnavailable(false);
        needsRender = true;
      };
      domEl.addEventListener("webglcontextlost", onContextLost);
      domEl.addEventListener("webglcontextrestored", onContextRestored);

      // ResizeObserver for crisp responsive camera & projection
      const resizeObserver = new ResizeObserver((entries) => {
        if (!renderer || disposed) return;
        for (const entry of entries) {
          const w = Math.max(260, Math.floor(entry.contentRect.width));
          const h = Math.max(360, Math.floor(entry.contentRect.height));
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          setStageSize({ width: w, height: h });
          needsRender = true;
          projectIndicators(true);
        }
      });
      resizeObserver.observe(viewportEl);

      // Initial material sync & projection
      syncVisuals();
      projectIndicators(true);

      let prevTime = performance.now();
      const animate = () => {
        if (disposed || !renderer) return;
        rafId = requestAnimationFrame(animate);

        const now = performance.now();
        const dt = Math.min(0.05, (now - prevTime) / 1000);
        prevTime = now;

        if (transition.active) {
          offsetVec.copy(camera.position).sub(controls.target);
          spherical.setFromVector3(offsetVec);

          const dTheta = shortestAngleDelta(spherical.theta, transition.targetAzimuth);
          const nextTheta =
            spherical.theta + (1 - Math.exp(-8.5 * dt)) * dTheta;
          const nextPhi = THREE.MathUtils.damp(spherical.phi, transition.targetPhi, 8.5, dt);
          const nextRadius = THREE.MathUtils.damp(
            spherical.radius,
            transition.targetDist,
            8.5,
            dt
          );

          spherical.theta = nextTheta;
          spherical.phi = nextPhi;
          spherical.radius = nextRadius;
          offsetVec.setFromSpherical(spherical);
          camera.position.copy(controls.target).add(offsetVec);
          camera.lookAt(controls.target);

          if (
            Math.abs(dTheta) < 0.004 &&
            Math.abs(transition.targetPhi - nextPhi) < 0.004 &&
            Math.abs(transition.targetDist - nextRadius) < 0.004
          ) {
            transition.active = false;
          }
          needsRender = true;
        }

        const controlsMoved = controls.update();
        if (controlsMoved) {
          needsRender = true;
        }

        if (needsRender) {
          renderer.render(scene, camera);
          projectIndicators(false);
          needsRender = false;
        }
      };

      rafId = requestAnimationFrame(animate);

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        controls.removeEventListener("start", handleControlsStart);
        controls.removeEventListener("change", handleControlsChange);
        controls.dispose();

        domEl.removeEventListener("pointermove", onPointerMove);
        domEl.removeEventListener("pointerdown", onPointerDown);
        domEl.removeEventListener("pointerup", onPointerUp);
        domEl.removeEventListener("pointerleave", onPointerLeave);
        domEl.removeEventListener("webglcontextlost", onContextLost);
        domEl.removeEventListener("webglcontextrestored", onContextRestored);

        human.dispose();
        shadowGeo.dispose();
        shadowMat.dispose();
        shadowTex.dispose();
        discGeo.dispose();
        discMat.dispose();
        outerRingGeo.dispose();
        outerRingMat.dispose();
        innerRingGeo.dispose();
        innerRingMat.dispose();
        envTarget.dispose();

        renderer?.dispose();
        if (domEl.parentNode === mountEl) {
          mountEl.removeChild(domEl);
        }
        cameraActionRef.current = null;
      };
    } catch {
      setWebglUnavailable(true);
      if (renderer) {
        renderer.dispose();
      }
      return undefined;
    }
  }, [compact]);

  const handleViewToggle = (face: "front" | "back") => {
    setViewMode(face);
    cameraActionRef.current?.goToView(face);
  };

  const inspectRegionId: BodyRegionId =
    hoveredRegion || selectedRegion || "chest";
  const inspectDatum = regions[inspectRegionId];
  const inspectMeta = BODY_REGION_META[inspectRegionId];
  const inspectColor = STATUS_HEX[inspectDatum?.status ?? "not_assessed"];
  const showOverlayLines = showCallouts && stageSize.width >= 380;

  return (
    <div
      className="rounded-3xl overflow-hidden border border-emerald-950/80 bg-[#041d15] text-white"
      dir={dir}
    >
      {/* Top Bar */}
      <div className="px-4 sm:px-6 py-4 border-b border-emerald-400/15 bg-[#05241b] flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-black text-white truncate">
              {headerTitle ||
                L({
                  en: "3D Athletic Performance Analysis",
                  ar: "تحليل الأداء الرياضي ثلاثي الأبعاد",
                  fr: "Analyse athlétique 3D de performance",
                  es: "Análisis atlético 3D de rendimiento",
                })}
            </h3>
            {athleteName && (
              <span className="text-xs font-mono font-bold text-yellow-300 truncate">
                · {athleteName}
              </span>
            )}
          </div>
          {headerSubtitle && (
            <p className="text-[11px] text-slate-300 mt-0.5 truncate">{headerSubtitle}</p>
          )}
        </div>

        {/* Camera & Front/Back View Switcher */}
        <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
          {headerBadge}
          <div className="inline-flex rounded-xl bg-[#031510] p-1 border border-emerald-400/20">
            <button
              type="button"
              onClick={() => handleViewToggle("front")}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                viewMode === "front"
                  ? "bg-yellow-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {labels.frontView}
            </button>
            <button
              type="button"
              onClick={() => handleViewToggle("back")}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                viewMode === "back"
                  ? "bg-yellow-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {labels.backView}
            </button>
          </div>

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => cameraActionRef.current?.zoomStep(0.84)}
              title={labels.zoomIn}
              aria-label={labels.zoomIn}
              className="p-1.5 rounded-lg bg-[#031510] border border-emerald-400/20 text-slate-200 hover:text-yellow-300 hover:border-yellow-400/40 transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => cameraActionRef.current?.zoomStep(1.18)}
              title={labels.zoomOut}
              aria-label={labels.zoomOut}
              className="p-1.5 rounded-lg bg-[#031510] border border-emerald-400/20 text-slate-200 hover:text-yellow-300 hover:border-yellow-400/40 transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("front");
                cameraActionRef.current?.resetView();
              }}
              title={labels.reset}
              aria-label={labels.reset}
              className="p-1.5 rounded-lg bg-[#031510] border border-emerald-400/20 text-slate-200 hover:text-yellow-300 hover:border-yellow-400/40 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowCallouts((prev) => !prev)}
              title={labels.indicatorsOn}
              aria-label={labels.indicatorsOn}
              className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                showCallouts
                  ? "bg-emerald-900/70 border-emerald-400/40 text-emerald-100"
                  : "bg-[#031510] border-emerald-400/20 text-slate-400"
              }`}
            >
              {showCallouts ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{labels.indicatorsOn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 3D Viewport Stage (Strict LTR inside canvas stage for accurate geometry projection) */}
      <div
        ref={viewportRef}
        dir="ltr"
        className={`relative w-full overflow-hidden select-none ${
          compact ? "h-[480px] sm:h-[540px]" : "h-[520px] sm:h-[600px]"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(6, 78, 59, 0.42) 0%, rgba(4, 29, 21, 0.96) 66%, #031510 100%)",
        }}
      >
        {/* Subtle calibration grid behind WebGL canvas */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="playfit-3d-grid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="rgba(16, 185, 129, 0.14)"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#playfit-3d-grid)" />
        </svg>

        {/* WebGL Canvas Mount */}
        {!webglUnavailable ? (
          <div ref={canvasMountRef} className="absolute inset-0" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3">
            <p className="text-sm font-bold text-slate-200">
              {L({
                en: "Interactive 3D view requires WebGL acceleration. Use the region selector below to inspect all 17 anatomical metrics.",
                ar: "العرض ثلاثي الأبعاد يتطلب دعم WebGL. استخدم قائمة المناطق أدناه لاستعراض جميع القياسات التشريحية.",
                fr: "La vue 3D nécessite WebGL. Utilisez le sélecteur de régions ci-dessous.",
                es: "La vista 3D requiere aceleración WebGL. Usa el selector inferior para ver las 17 regiones.",
              })}
            </p>
          </div>
        )}

        {/* Top-Left Scoring Legend & Live Orientation */}
        <div
          className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2"
          dir={dir}
        >
          <div className="bg-[#031510]/90 border border-emerald-400/20 rounded-xl px-3 py-1.5 flex flex-wrap items-center gap-3 text-[11px] font-bold">
            <span className="text-emerald-300 uppercase tracking-wider text-[10px]">
              {liveFacing === "front" ? labels.frontView : labels.backView}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-emerald-400">● {labels.excellent} (80%+)</span>
            <span className="text-yellow-400">▲ {labels.moderate} (60–79%)</span>
            <span className="text-rose-400">! {labels.weak} (&lt;60%)</span>
            <span className="text-slate-400">○ {labels.notAssessed}</span>
          </div>
        </div>

        {/* 2D Projected Leader Lines & Compact Performance Indicators */}
        {!webglUnavailable && showOverlayLines && (
          <>
            <svg
              className="pointer-events-none absolute inset-0 w-full h-full"
              viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
              aria-hidden="true"
            >
              {projectedItems.map((item) => {
                if (!item.depthVisible) return null;
                const datum = regions[item.regionId];
                const status = datum?.status ?? "not_assessed";
                const color = STATUS_HEX[status];
                const isActive =
                  selectedRegion === item.regionId || hoveredRegion === item.regionId;
                const cardEdgeX =
                  item.lane === "left"
                    ? Math.min(item.anchorX - 10, compact ? 128 : 162)
                    : Math.max(item.anchorX + 10, stageSize.width - (compact ? 128 : 162));
                const elbowX =
                  item.lane === "left"
                    ? cardEdgeX + 16
                    : cardEdgeX - 16;

                return (
                  <g key={item.regionId}>
                    <polyline
                      points={`${item.anchorX.toFixed(1)},${item.anchorY.toFixed(1)} ${elbowX.toFixed(1)},${item.labelY.toFixed(1)} ${cardEdgeX.toFixed(1)},${item.labelY.toFixed(1)}`}
                      fill="none"
                      stroke={color}
                      strokeOpacity={isActive ? 0.95 : status === "not_assessed" ? 0.28 : 0.55}
                      strokeWidth={isActive ? 1.8 : 1.0}
                      strokeDasharray={status === "not_assessed" && !isActive ? "3 3" : undefined}
                    />
                    <circle
                      cx={item.anchorX}
                      cy={item.anchorY}
                      r={isActive ? 4.5 : 3}
                      fill="#031510"
                      stroke={color}
                      strokeWidth={isActive ? 2 : 1.5}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Compact Interactive Callout Tags */}
            <div className="pointer-events-none absolute inset-0">
              {projectedItems.map((item) => {
                if (!item.depthVisible) return null;
                const meta = BODY_REGION_META[item.regionId];
                const datum = regions[item.regionId];
                const status = datum?.status ?? "not_assessed";
                const color = STATUS_HEX[status];
                const isSelected = selectedRegion === item.regionId;
                const isHovered = hoveredRegion === item.regionId;
                const isActive = isSelected || isHovered;
                const hasScore = datum?.percentage !== null && datum?.percentage !== undefined;

                return (
                  <button
                    key={item.regionId}
                    type="button"
                    onClick={() => onSelectRegion(item.regionId)}
                    onMouseEnter={() => setHoveredRegion(item.regionId)}
                    onMouseLeave={() => setHoveredRegion((prev) => (prev === item.regionId ? null : prev))}
                    dir={dir}
                    style={{
                      top: `${Math.round(item.labelY)}px`,
                      left: item.lane === "left" ? "10px" : undefined,
                      right: item.lane === "right" ? "10px" : undefined,
                      transform: "translateY(-50%)",
                      borderColor: isActive ? color : "rgba(255,255,255,0.14)",
                    }}
                    className={`pointer-events-auto absolute flex items-center justify-between gap-1.5 rounded-lg border px-2 py-1 text-start transition-colors cursor-pointer ${
                      compact ? "w-[122px]" : "w-[154px]"
                    } ${
                      isSelected
                        ? "bg-[#063628] text-white shadow-md"
                        : "bg-[#031510]/92 text-slate-100 hover:bg-[#062b20]"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="text-[10px] leading-none shrink-0"
                        style={{ color }}
                        aria-hidden="true"
                      >
                        {STATUS_GLYPH[status]}
                      </span>
                      <span className="text-[10px] font-bold truncate">
                        {meta.label[language] || meta.label.en}
                      </span>
                    </span>
                    <span
                      className="text-[10px] font-mono font-black tabular-nums shrink-0"
                      style={{ color: hasScore ? color : "#94A3B8" }}
                    >
                      {hasScore
                        ? `${formatNumber(datum.percentage as number)}%`
                        : "—"}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Bottom Drag / Interaction Hint */}
        <div className="pointer-events-none absolute bottom-2.5 inset-x-3 flex justify-center">
          <span className="text-[10px] font-medium text-slate-300/90 bg-[#031510]/85 border border-emerald-400/15 rounded-lg px-3 py-1">
            {labels.dragHint}
          </span>
        </div>
      </div>

      {/* Selected / Hovered Region Performance Inspector Strip */}
      <div className="p-4 sm:p-5 bg-[#05241b] border-t border-emerald-400/15 space-y-4">
        <div className="rounded-2xl bg-[#031510] border border-emerald-400/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-xs font-black"
                style={{ color: inspectColor }}
              >
                {STATUS_GLYPH[inspectDatum?.status ?? "not_assessed"]}{" "}
                {getStatusText(inspectDatum?.status ?? "not_assessed")}
              </span>
              <span className="text-slate-600">·</span>
              <h4 className="text-sm sm:text-base font-black text-white">
                {inspectMeta.label[language] || inspectMeta.label.en}
              </h4>
            </div>
            <p className="text-xs text-slate-300">
              {inspectDatum?.subtitle ||
                inspectMeta.anatomy[language] ||
                inspectMeta.anatomy.en}
            </p>
            {inspectDatum?.subMetrics && inspectDatum.subMetrics.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono tabular-nums text-slate-200">
                {inspectDatum.subMetrics.map((sm) => (
                  <span key={sm.label}>
                    <span className="text-slate-400">{sm.label}:</span>{" "}
                    <strong className="text-white">{formatNumber(sm.value)}%</strong>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-5 shrink-0 tabular-nums">
            {inspectDatum?.delta !== null &&
              inspectDatum?.delta !== undefined &&
              inspectDatum.delta !== 0 && (
                <div className="text-end">
                  <span className="text-[10px] text-slate-400 block">
                    {labels.vsPrevious}
                  </span>
                  <span
                    className={`text-sm font-mono font-black ${
                      inspectDatum.delta > 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {inspectDatum.delta > 0
                      ? `+${formatNumber(inspectDatum.delta)}%`
                      : `${formatNumber(inspectDatum.delta)}%`}
                  </span>
                </div>
              )}

            <div className="text-end">
              <span className="text-[10px] text-slate-400 block">
                {labels.scoreLabel}
              </span>
              {inspectDatum?.percentage !== null &&
              inspectDatum?.percentage !== undefined ? (
                <span
                  className="text-2xl font-mono font-black leading-none"
                  style={{ color: inspectColor }}
                >
                  {formatNumber(inspectDatum.percentage)}%
                </span>
              ) : (
                <span className="text-sm font-bold text-slate-400">
                  {labels.notAssessed}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* All 17 Anatomical Regions Quick Selector Index */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold">
            <span>{labels.regionIndexTitle}</span>
            <span>{labels.statusLegend}</span>
          </div>
          <div
            className={`grid gap-1.5 ${
              compact
                ? "grid-cols-2 sm:grid-cols-3"
                : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
            }`}
          >
            {BODY_REGION_ORDER.map((rId) => {
              const meta = BODY_REGION_META[rId];
              const datum = regions[rId];
              const status = datum?.status ?? "not_assessed";
              const color = STATUS_HEX[status];
              const isSelected = selectedRegion === rId;
              const isDimmed = activeRegionFilter && !activeRegionFilter.has(rId);
              const hasScore =
                datum?.percentage !== null && datum?.percentage !== undefined;

              return (
                <button
                  key={rId}
                  type="button"
                  onClick={() => {
                    onSelectRegion(rId);
                    if (meta.sidePreference === "back" && viewMode !== "back") {
                      handleViewToggle("back");
                    } else if (meta.sidePreference === "front" && viewMode !== "front") {
                      handleViewToggle("front");
                    }
                  }}
                  className={`px-2.5 py-2 rounded-xl border text-start flex items-center justify-between gap-1.5 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-emerald-900/80 border-yellow-400 text-white"
                      : "bg-[#031510] border-emerald-400/15 text-slate-200 hover:border-emerald-400/40"
                  } ${isDimmed ? "opacity-45" : ""}`}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="text-[10px] shrink-0"
                      style={{ color }}
                      aria-hidden="true"
                    >
                      {STATUS_GLYPH[status]}
                    </span>
                    <span className="text-[11px] font-bold truncate">
                      {meta.label[language] || meta.label.en}
                    </span>
                  </span>
                  <span
                    className="text-[10px] font-mono font-black tabular-nums shrink-0"
                    style={{ color: hasScore ? color : "#94A3B8" }}
                  >
                    {hasScore ? `${formatNumber(datum.percentage as number)}%` : "—"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
