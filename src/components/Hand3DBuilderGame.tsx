import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FilesetResolver, HandLandmarker, type NormalizedLandmark } from '@mediapipe/tasks-vision';
import {
  ArrowLeft,
  Boxes,
  Camera,
  CameraOff,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eraser,
  Hand,
  Layers,
  Plus,
  Pyramid,
  RotateCcw,
  Sparkles,
  Trophy,
  Undo2,
} from 'lucide-react';
import type { UserProgress } from '../types/curriculum';
import { launchConfetti } from '../utils/confetti';

// Pre-allocated scratch math helpers (zero allocations inside render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

type BlockShape = 'cube' | 'pyramid' | 'cylinder' | 'core';
type BuilderLevelId = 'pyramid' | 'tower' | 'arch' | 'robot' | 'sandbox';

interface BlueprintSlot {
  gx: number;
  gy: number;
  gz: number;
  shape: BlockShape;
  color: string;
}

interface PlacedBlock {
  uid: string;
  gx: number;
  gy: number;
  gz: number;
  shape: BlockShape;
  color: string;
  slotIndex?: number;
}

interface BuilderLevel {
  id: BuilderLevelId;
  missionId: string;
  title: string;
  lessonTag: string;
  desc: string;
  xp: number;
  slots: BlueprintSlot[];
}

const COLOR_PALETTE: { id: string; label: string; hex: string }[] = [
  { id: 'cyan', label: 'Циан', hex: '#06b6d4' },
  { id: 'violet', label: 'Күлгін', hex: '#8b5cf6' },
  { id: 'gold', label: 'Алтын', hex: '#f59e0b' },
  { id: 'emerald', label: 'Жасыл', hex: '#10b981' },
  { id: 'rose', label: 'Қызғылт', hex: '#ec4899' },
];

const SHAPE_OPTIONS: { id: BlockShape; label: string }[] = [
  { id: 'cube', label: 'Текше' },
  { id: 'pyramid', label: 'Пирамида' },
  { id: 'cylinder', label: 'Бағана' },
  { id: 'core', label: 'Ядро' },
];

function createPyramidSlots(): BlueprintSlot[] {
  const slots: BlueprintSlot[] = [];
  // Layer 0: 3x3 sandstone-gold base
  for (let x = -1; x <= 1; x++) {
    for (let z = -1; z <= 1; z++) {
      slots.push({ gx: x, gy: 0, gz: z, shape: 'cube', color: '#f59e0b' });
    }
  }
  // Layer 1: 2x2 stepped cyan/amber middle tier (using 4 quadrants offset cleanly on integer grid -> centered 2x2 via -1/0 or 0/1; keep integer grid: cross of 4 or 2x2 at (0..1, 0..1)? Wait: 5-block cross or offset!)
  // Better: 3x3 base (9), 4-pillar inner ring? Or let's make a symmetric 14-block stepped cross/pyramid on integer grid:
  //Wait: integer grid offsets: Layer 0 = 3x3 (-1..1), Layer 1 = cross of 5 blocks ((0,1,0), (-1,1,0), (1,1,0), (0,1,-1), (0,1,1)), Layer 2 = apex pyramid (0,2,0)!
  slots.push({ gx: -1, gy: 1, gz: 0, shape: 'cube', color: '#fbbf24' });
  slots.push({ gx: 1, gy: 1, gz: 0, shape: 'cube', color: '#fbbf24' });
  slots.push({ gx: 0, gy: 1, gz: -1, shape: 'cube', color: '#fbbf24' });
  slots.push({ gx: 0, gy: 1, gz: 1, shape: 'cube', color: '#fbbf24' });
  slots.push({ gx: 0, gy: 1, gz: 0, shape: 'core', color: '#06b6d4' });
  // Layer 2: Golden Capstone Pyramid
  slots.push({ gx: 0, gy: 2, gz: 0, shape: 'pyramid', color: '#f59e0b' });
  return slots;
}

const BUILDER_LEVELS: BuilderLevel[] = [
  {
    id: 'pyramid',
    missionId: 'b3d_pyramid',
    title: '3D Пирамида жинау',
    lessonTag: '12-сабақ · 3D модельдеу',
    desc: 'Қабаттар бойынша 15 блоктан тұратын 3D Пирамиданы толық құрастырыңыз.',
    xp: 25,
    slots: createPyramidSlots(),
  },
  {
    id: 'tower',
    missionId: 'b3d_tower',
    title: 'Бұлттық Сервер Мұнарасы',
    lessonTag: '6-сабақ · Бұлттық жүйелер',
    desc: 'Тірек табаны, ортаңғы сервер блоктары және кванттық ядросы бар мұнараны жинаңыз.',
    xp: 25,
    slots: [
      { gx: -1, gy: 0, gz: 0, shape: 'cube', color: '#3b82f6' },
      { gx: 1, gy: 0, gz: 0, shape: 'cube', color: '#3b82f6' },
      { gx: 0, gy: 0, gz: 0, shape: 'cylinder', color: '#06b6d4' },
      { gx: 0, gy: 0, gz: -1, shape: 'cube', color: '#3b82f6' },
      { gx: 0, gy: 0, gz: 1, shape: 'cube', color: '#3b82f6' },
      { gx: 0, gy: 1, gz: 0, shape: 'cylinder', color: '#8b5cf6' },
      { gx: 0, gy: 2, gz: 0, shape: 'cube', color: '#06b6d4' },
      { gx: 0, gy: 3, gz: 0, shape: 'core', color: '#10b981' },
      { gx: 0, gy: 4, gz: 0, shape: 'pyramid', color: '#f59e0b' },
    ],
  },
  {
    id: 'arch',
    missionId: 'b3d_arch',
    title: 'Кибер Арка (Қақпа)',
    lessonTag: '13-сабақ · Кеңістіктік дизайн',
    desc: 'Қос бағана мен үстіңгі арқалықты біріктіріп, VR портал қақпасын тұрғызыңыз.',
    xp: 25,
    slots: [
      { gx: -1, gy: 0, gz: 0, shape: 'cylinder', color: '#8b5cf6' },
      { gx: 1, gy: 0, gz: 0, shape: 'cylinder', color: '#8b5cf6' },
      { gx: -1, gy: 1, gz: 0, shape: 'cylinder', color: '#8b5cf6' },
      { gx: 1, gy: 1, gz: 0, shape: 'cylinder', color: '#8b5cf6' },
      { gx: -1, gy: 2, gz: 0, shape: 'cube', color: '#06b6d4' },
      { gx: 0, gy: 2, gz: 0, shape: 'core', color: '#ec4899' },
      { gx: 1, gy: 2, gz: 0, shape: 'cube', color: '#06b6d4' },
      { gx: 0, gy: 3, gz: 0, shape: 'pyramid', color: '#f59e0b' },
    ],
  },
  {
    id: 'robot',
    missionId: 'b3d_robot',
    title: 'AI Мини-Робот құрастыру',
    lessonTag: '3-сабақ · Жасанды интеллект',
    desc: 'Аяқ, корпус, қолдар, бас және антенна блоктарын қосып 3D робот жасаңыз.',
    xp: 25,
    slots: [
      { gx: -1, gy: 0, gz: 0, shape: 'cube', color: '#3b82f6' },
      { gx: 1, gy: 0, gz: 0, shape: 'cube', color: '#3b82f6' },
      { gx: -1, gy: 1, gz: 0, shape: 'cube', color: '#06b6d4' },
      { gx: 0, gy: 1, gz: 0, shape: 'core', color: '#10b981' },
      { gx: 1, gy: 1, gz: 0, shape: 'cube', color: '#06b6d4' },
      { gx: 0, gy: 2, gz: 0, shape: 'cube', color: '#8b5cf6' },
      { gx: 0, gy: 3, gz: 0, shape: 'pyramid', color: '#f59e0b' },
    ],
  },
  {
    id: 'sandbox',
    missionId: 'b3d_sandbox',
    title: 'Еркін 3D Модель құру',
    lessonTag: '14-сабақ · Еркін 3D студия',
    desc: 'Кез келген пішін мен түсті таңдап, сахнада кемінде 6 блоктан тұратын өз 3D моделіңізді жасаңыз.',
    xp: 25,
    slots: [],
  },
];

const CELL_SIZE = 1.05;
const BLOCK_HEIGHT = 0.86;
const GRID_HALF = 2; // -2..+2 => 5x5 grid

function gridKey(gx: number, gy: number, gz: number): string {
  return `${gx},${gy},${gz}`;
}

function gridToWorld(gx: number, gy: number, gz: number, out: THREE.Vector3): THREE.Vector3 {
  return out.set(gx * CELL_SIZE, gy * BLOCK_HEIGHT, gz * CELL_SIZE);
}

function detectSoftwareWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') as WebGL2RenderingContext | null;
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function dist2D(a: NormalizedLandmark, b: NormalizedLandmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function analyzeBuilderHand(landmarks: NormalizedLandmark[]): {
  cursorX: number;
  cursorZ: number;
  isPinching: boolean;
  isOpenPalm: boolean;
} {
  const wrist = landmarks[0];
  const indexTip = landmarks[8];
  const thumbTip = landmarks[4];
  const middleMcp = landmarks[9];

  // Mirrored X for natural selfie mirror control; Y maps depth Z on the build grid
  const nx = (0.5 - indexTip.x) * 2.3;
  const nz = (indexTip.y - 0.5) * 2.3;
  const cursorX = Math.max(-GRID_HALF, Math.min(GRID_HALF, Math.round(nx * GRID_HALF)));
  const cursorZ = Math.max(-GRID_HALF, Math.min(GRID_HALF, Math.round(nz * GRID_HALF)));

  const palmSpan = Math.max(0.08, dist2D(wrist, middleMcp));
  const pinchRatio = dist2D(thumbTip, indexTip) / palmSpan;
  const isPinching = pinchRatio < 0.42;

  // Check if at least 4 fingers are extended -> open palm turntable mode
  const pairs: [number, number][] = [
    [8, 6],
    [12, 10],
    [16, 14],
    [20, 18],
  ];
  let extended = 0;
  for (const [tip, pip] of pairs) {
    if (dist2D(wrist, landmarks[tip]) > dist2D(wrist, landmarks[pip]) * 1.12) {
      extended += 1;
    }
  }
  const isOpenPalm = extended >= 4 && !isPinching;

  return { cursorX, cursorZ, isPinching, isOpenPalm };
}

/** Build a rich multi-part procedural 3D block (bottom-center pivot at y = 0) */
function createCompositeBlockMesh(
  shape: BlockShape,
  hexColor: string,
  targetY: number,
  animateDrop: boolean
): THREE.Group {
  const grp = new THREE.Group();
  const baseColor = new THREE.Color(hexColor);
  const accentColor = baseColor.clone().lerp(new THREE.Color('#ffffff'), 0.45);
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.75,
    roughness: 0.3,
  });
  const bodyMat = new THREE.MeshStandardMaterial({
    color: baseColor,
    metalness: 0.25,
    roughness: 0.35,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: baseColor,
    emissiveIntensity: 0.35,
    metalness: 0.2,
    roughness: 0.25,
  });

  if (shape === 'cube') {
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.92), darkMetal);
    basePlinth.position.y = 0.07;
    grp.add(basePlinth);

    const core = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.58, 0.84), bodyMat);
    core.position.y = 0.43;
    grp.add(core);

    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.76), glowMat);
    topTrim.position.y = 0.79;
    grp.add(topTrim);
  } else if (shape === 'pyramid') {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.12, 0.94), darkMetal);
    plinth.position.y = 0.06;
    grp.add(plinth);

    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 0.36, 4), bodyMat);
    tier1.rotation.y = Math.PI / 4;
    tier1.position.y = 0.3;
    grp.add(tier1);

    const apex = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.42, 4), glowMat);
    apex.rotation.y = Math.PI / 4;
    apex.position.y = 0.69;
    grp.add(apex);
  } else if (shape === 'cylinder') {
    const baseCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.14, 20), darkMetal);
    baseCollar.position.y = 0.07;
    grp.add(baseCollar);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.6, 20), bodyMat);
    shaft.position.y = 0.44;
    grp.add(shaft);

    const capRing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 20), glowMat);
    capRing.position.y = 0.8;
    grp.add(capRing);
  } else {
    // Energy Core
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.46, 0.16, 16), darkMetal);
    pedestal.position.y = 0.08;
    grp.add(pedestal);

    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 1), glowMat);
    orb.position.y = 0.5;
    grp.add(orb);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 28), bodyMat);
    ring.rotation.x = Math.PI / 2.4;
    ring.position.y = 0.5;
    grp.add(ring);
  }

  grp.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  grp.userData.targetY = targetY;
  if (animateDrop) {
    grp.position.y = targetY + 1.35;
    grp.scale.setScalar(0.75);
  } else {
    grp.position.y = targetY;
  }

  return grp;
}

function createGhostSlotMesh(shape: BlockShape, hexColor: string): THREE.Group {
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(hexColor),
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });
  const wireMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(hexColor),
    transparent: true,
    opacity: 0.85,
  });

  let geo: THREE.BufferGeometry;
  let offsetY = 0.43;
  if (shape === 'pyramid') {
    geo = new THREE.ConeGeometry(0.56, 0.82, 4);
    offsetY = 0.41;
  } else if (shape === 'cylinder') {
    geo = new THREE.CylinderGeometry(0.38, 0.42, 0.82, 16);
    offsetY = 0.41;
  } else if (shape === 'core') {
    geo = new THREE.OctahedronGeometry(0.38, 0);
    offsetY = 0.44;
  } else {
    geo = new THREE.BoxGeometry(0.86, 0.82, 0.86);
  }

  const solid = new THREE.Mesh(geo, mat);
  solid.position.y = offsetY;
  if (shape === 'pyramid') solid.rotation.y = Math.PI / 4;
  grp.add(solid);

  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), wireMat);
  edges.position.copy(solid.position);
  edges.rotation.copy(solid.rotation);
  grp.add(edges);

  return grp;
}

interface Hand3DBuilderGameProps {
  progress: UserProgress;
  canAward: boolean;
  onAward: (key: string, xp: number) => void;
  onBack: () => void;
}

export function Hand3DBuilderGame({
  progress,
  canAward,
  onAward,
  onBack,
}: Hand3DBuilderGameProps) {
  const [levelId, setLevelId] = useState<BuilderLevelId>('pyramid');
  const [placedBlocks, setPlacedBlocks] = useState<PlacedBlock[]>([]);
  const [selectedShape, setSelectedShape] = useState<BlockShape>('cube');
  const [selectedColor, setSelectedColor] = useState<string>('#06b6d4');
  const [eraseMode, setEraseMode] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  // Camera & Hand tracking state
  const [cameraOn, setCameraOn] = useState<boolean>(false);
  const [cameraBusy, setCameraBusy] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [handStateLabel, setHandStateLabel] = useState<string>('Алақан көрсетіңіз');
  const [handPinchCount, setHandPinchCount] = useState<number>(0);

  const activeLevel = useMemo(
    () => BUILDER_LEVELS.find((lvl) => lvl.id === levelId) || BUILDER_LEVELS[0],
    [levelId]
  );

  // Three.js & MediaPipe refs
  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraActiveRef = useRef<boolean>(false);

  // Refs synced between React state and Three.js render loop
  const placedRef = useRef<PlacedBlock[]>(placedBlocks);
  const levelRef = useRef<BuilderLevel>(activeLevel);
  const shapeRef = useRef<BlockShape>(selectedShape);
  const colorRef = useRef<string>(selectedColor);
  const eraseRef = useRef<boolean>(eraseMode);
  const cursorGridRef = useRef<{ gx: number; gz: number; active: boolean }>({
    gx: 0,
    gz: 0,
    active: false,
  });
  const rebuildSceneFlagRef = useRef<boolean>(true);
  const lastPinchTriggerRef = useRef<number>(0);

  useEffect(() => {
    placedRef.current = placedBlocks;
    rebuildSceneFlagRef.current = true;
  }, [placedBlocks]);

  useEffect(() => {
    levelRef.current = activeLevel;
    rebuildSceneFlagRef.current = true;
  }, [activeLevel]);

  useEffect(() => {
    shapeRef.current = selectedShape;
  }, [selectedShape]);

  useEffect(() => {
    colorRef.current = selectedColor;
  }, [selectedColor]);

  useEffect(() => {
    eraseRef.current = eraseMode;
  }, [eraseMode]);

  // Helper: check completion & XP award
  const evaluateCompletion = useCallback(
    (blocks: PlacedBlock[], lvl: BuilderLevel) => {
      if (progress.ans[`-1:${lvl.missionId}`]) return;
      if (lvl.id === 'sandbox') {
        if (blocks.length >= 6) {
          launchConfetti();
          if (canAward) onAward(lvl.missionId, lvl.xp);
        }
        return;
      }
      if (blocks.length >= lvl.slots.length && lvl.slots.length > 0) {
        launchConfetti();
        if (canAward) onAward(lvl.missionId, lvl.xp);
      }
    },
    [canAward, onAward, progress.ans]
  );

  // Next unplaced slot in blueprint mode (lowest layer first)
  const nextBlueprintSlotIndex = useMemo(() => {
    if (activeLevel.id === 'sandbox') return -1;
    const occupied = new Set(placedBlocks.map((b) => gridKey(b.gx, b.gy, b.gz)));
    return activeLevel.slots.findIndex((s) => !occupied.has(gridKey(s.gx, s.gy, s.gz)));
  }, [activeLevel, placedBlocks]);

  // Place next blueprint block (used by Quick-Place button AND hand pinch in blueprint mode!)
  const placeNextBlueprintBlock = useCallback(() => {
    const lvl = levelRef.current;
    if (lvl.id === 'sandbox') return false;
    const occupied = new Set(placedRef.current.map((b) => gridKey(b.gx, b.gy, b.gz)));

    // Prefer slot at hand cursor (gx, gz) if that column still has an unplaced slot whose base is supported
    const cursor = cursorGridRef.current;
    let targetIdx = -1;
    if (cursor.active) {
      targetIdx = lvl.slots.findIndex((s) => {
        if (s.gx !== cursor.gx || s.gz !== cursor.gz) return false;
        if (occupied.has(gridKey(s.gx, s.gy, s.gz))) return false;
        return s.gy === 0 || occupied.has(gridKey(s.gx, s.gy - 1, s.gz));
      });
    }
    if (targetIdx < 0) {
      targetIdx = lvl.slots.findIndex((s) => {
        if (occupied.has(gridKey(s.gx, s.gy, s.gz))) return false;
        return s.gy === 0 || occupied.has(gridKey(s.gx, s.gy - 1, s.gz));
      });
    }
    if (targetIdx < 0) {
      targetIdx = lvl.slots.findIndex((s) => !occupied.has(gridKey(s.gx, s.gy, s.gz)));
    }
    if (targetIdx < 0) return false;

    const slot = lvl.slots[targetIdx];
    const nextList: PlacedBlock[] = [
      ...placedRef.current,
      {
        uid: `${lvl.id}-${targetIdx}-${Date.now()}`,
        gx: slot.gx,
        gy: slot.gy,
        gz: slot.gz,
        shape: slot.shape,
        color: slot.color,
        slotIndex: targetIdx,
      },
    ];
    setPlacedBlocks(nextList);
    evaluateCompletion(nextList, lvl);
    return true;
  }, [evaluateCompletion]);

  // Sandbox: drop a block at cursor column (gx, gz)
  const placeSandboxAtColumn = useCallback(
    (gx: number, gz: number) => {
      const clampedX = Math.max(-GRID_HALF, Math.min(GRID_HALF, gx));
      const clampedZ = Math.max(-GRID_HALF, Math.min(GRID_HALF, gz));
      const colBlocks = placedRef.current.filter(
        (b) => b.gx === clampedX && b.gz === clampedZ
      );
      const topY = colBlocks.reduce((acc, b) => Math.max(acc, b.gy + 1), 0);
      if (topY > 5) return false;
      const nextList: PlacedBlock[] = [
        ...placedRef.current,
        {
          uid: `sb-${Date.now()}-${Math.random()}`,
          gx: clampedX,
          gy: topY,
          gz: clampedZ,
          shape: shapeRef.current,
          color: colorRef.current,
        },
      ];
      setPlacedBlocks(nextList);
      evaluateCompletion(nextList, levelRef.current);
      return true;
    },
    [evaluateCompletion]
  );

  // Switch level cleanly
  const handleSelectLevel = (id: BuilderLevelId) => {
    setLevelId(id);
    setPlacedBlocks([]);
    setEraseMode(false);
  };

  const handleUndo = () => {
    setPlacedBlocks((prev) => prev.slice(0, -1));
  };

  const handleReset = () => {
    setPlacedBlocks([]);
  };

  // Three.js Scene setup & interaction loop
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSwGl = detectSoftwareWebGL();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSwGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSwGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(isSwGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    const w0 = Math.max(300, container.clientWidth);
    const h0 = Math.max(320, container.clientHeight);
    renderer.setSize(w0, h0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070d26);
    scene.fog = new THREE.FogExp2(0x070d26, 0.042);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(44, w0 / h0, 0.1, 80);
    camera.position.set(4.8, 5.1, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSwGl;
    controls.dampingFactor = 0.07;
    controls.target.set(0, 1.0, 0);
    controls.minDistance = 3.6;
    controls.maxDistance = 13;
    controls.maxPolarAngle = Math.PI * 0.47;

    // Warm Key + Cool Hemisphere Fill + Cyan Rim Light
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.45);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = !isSwGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);

    // Architectural Studio Plinth & 5x5 Build Grid (grounded at y = 0)
    const studioGroup = new THREE.Group();
    const plinthBase = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.6, 0.36, 36),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.45 })
    );
    plinthBase.position.y = -0.18;
    plinthBase.receiveShadow = true;
    studioGroup.add(plinthBase);

    const buildDeck = new THREE.Mesh(
      new THREE.BoxGeometry(CELL_SIZE * 5.2, 0.08, CELL_SIZE * 5.2),
      new THREE.MeshStandardMaterial({ color: 0x172554, metalness: 0.35, roughness: 0.55 })
    );
    buildDeck.position.y = -0.04;
    buildDeck.receiveShadow = true;
    studioGroup.add(buildDeck);

    const gridLines = new THREE.GridHelper(CELL_SIZE * 5, 5, 0x38bdf8, 0x1e40af);
    gridLines.position.y = 0.015;
    (gridLines.material as THREE.Material).polygonOffset = true;
    (gridLines.material as THREE.Material).polygonOffsetFactor = -1;
    studioGroup.add(gridLines);

    // Invisible ground raycast plane
    const groundHitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(CELL_SIZE * 5, CELL_SIZE * 5),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    groundHitPlane.rotation.x = -Math.PI / 2;
    groundHitPlane.position.y = 0;
    groundHitPlane.userData.isGround = true;
    studioGroup.add(groundHitPlane);
    scene.add(studioGroup);

    // Dynamic groups for placed blocks & ghost blueprint slots
    const blocksGroup = new THREE.Group();
    const ghostsGroup = new THREE.Group();
    scene.add(blocksGroup);
    scene.add(ghostsGroup);

    // 3D Hand Target Cursor Gizmo (3 parts: ring, wireframe cube, vertical beam)
    const cursorGizmo = new THREE.Group();
    const cursorBox = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.96, 0.86, 0.96)),
      new THREE.LineBasicMaterial({ color: 0x22d3ee })
    );
    cursorBox.position.y = 0.44;
    cursorGizmo.add(cursorBox);

    const cursorRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.44, 24),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
    );
    cursorRing.rotation.x = -Math.PI / 2;
    cursorRing.position.y = 0.025;
    cursorGizmo.add(cursorRing);

    const cursorBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 2.2, 8),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
    );
    cursorBeam.position.y = 1.6;
    cursorGizmo.add(cursorBeam);
    cursorGizmo.visible = false;
    scene.add(cursorGizmo);

    // Track mesh map to animate drop-in only on newly added blocks
    const meshByUid = new Map<string, THREE.Group>();

    const syncSceneObjects = () => {
      const blocks = placedRef.current;
      const lvl = levelRef.current;
      const currentUids = new Set(blocks.map((b) => b.uid));

      // Remove deleted blocks
      for (const [uid, grp] of meshByUid.entries()) {
        if (!currentUids.has(uid)) {
          blocksGroup.remove(grp);
          grp.traverse((o) => {
            if ((o as THREE.Mesh).isMesh) {
              const m = o as THREE.Mesh;
              m.geometry.dispose();
              (m.material as THREE.Material).dispose();
            }
          });
          meshByUid.delete(uid);
        }
      }

      // Add newly placed blocks
      for (const b of blocks) {
        if (!meshByUid.has(b.uid)) {
          const targetPos = gridToWorld(b.gx, b.gy, b.gz, _vecA);
          const meshGrp = createCompositeBlockMesh(b.shape, b.color, targetPos.y, true);
          meshGrp.position.x = targetPos.x;
          meshGrp.position.z = targetPos.z;
          meshGrp.userData.uid = b.uid;
          meshGrp.userData.gx = b.gx;
          meshGrp.userData.gy = b.gy;
          meshGrp.userData.gz = b.gz;
          blocksGroup.add(meshGrp);
          meshByUid.set(b.uid, meshGrp);
        }
      }

      // Rebuild Ghost Blueprint slots cleanly
      while (ghostsGroup.children.length > 0) {
        const ch = ghostsGroup.children[0];
        ghostsGroup.remove(ch);
        ch.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.geometry) m.geometry.dispose();
          if (m.material) (m.material as THREE.Material).dispose();
        });
      }

      if (lvl.id !== 'sandbox') {
        const occupied = new Set(blocks.map((b) => gridKey(b.gx, b.gy, b.gz)));
        lvl.slots.forEach((slot, sIdx) => {
          if (occupied.has(gridKey(slot.gx, slot.gy, slot.gz))) return;
          const isSupported =
            slot.gy === 0 || occupied.has(gridKey(slot.gx, slot.gy - 1, slot.gz));
          if (!isSupported) return; // Progressive layer-by-layer reveal!

          const ghost = createGhostSlotMesh(slot.shape, slot.color);
          gridToWorld(slot.gx, slot.gy, slot.gz, ghost.position);
          ghost.userData.slotIndex = sIdx;
          ghost.userData.slot = slot;
          ghostsGroup.add(ghost);
        });
      }
    };

    // Pointer click-to-place / click-to-erase (ignores orbit drags!)
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return; // Dragged camera

      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);

      const lvl = levelRef.current;

      if (lvl.id !== 'sandbox') {
        // Check ghost slots first
        const ghostHits = _raycaster.intersectObjects(ghostsGroup.children, true);
        if (ghostHits.length > 0) {
          let obj: THREE.Object3D | null = ghostHits[0].object;
          while (obj && obj.userData.slotIndex === undefined) {
            obj = obj.parent;
          }
          if (obj && obj.userData.slot) {
            const slot = obj.userData.slot as BlueprintSlot;
            const sIdx = obj.userData.slotIndex as number;
            const nextList: PlacedBlock[] = [
              ...placedRef.current,
              {
                uid: `${lvl.id}-${sIdx}-${Date.now()}`,
                gx: slot.gx,
                gy: slot.gy,
                gz: slot.gz,
                shape: slot.shape,
                color: slot.color,
                slotIndex: sIdx,
              },
            ];
            setPlacedBlocks(nextList);
            evaluateCompletion(nextList, lvl);
            return;
          }
        }
        return;
      }

      // Sandbox Mode: erase or stack
      if (eraseRef.current) {
        const blockHits = _raycaster.intersectObjects(blocksGroup.children, true);
        if (blockHits.length > 0) {
          let obj: THREE.Object3D | null = blockHits[0].object;
          while (obj && !obj.userData.uid) {
            obj = obj.parent;
          }
          if (obj && obj.userData.uid) {
            const targetUid = obj.userData.uid as string;
            setPlacedBlocks((prev) => prev.filter((b) => b.uid !== targetUid));
          }
        }
        return;
      }

      // Stack on existing block or place on ground grid
      const blockHits = _raycaster.intersectObjects(blocksGroup.children, true);
      if (blockHits.length > 0) {
        const hit = blockHits[0];
        let obj: THREE.Object3D | null = hit.object;
        while (obj && !obj.userData.uid) {
          obj = obj.parent;
        }
        if (obj && typeof obj.userData.gx === 'number') {
          const normal = hit.face ? hit.face.normal.clone() : new THREE.Vector3(0, 1, 0);
          normal.transformDirection(hit.object.matrixWorld);
          const nx = Math.round(normal.x);
          const ny = Math.round(normal.y);
          const nz = Math.round(normal.z);
          const gx = Math.max(-GRID_HALF, Math.min(GRID_HALF, (obj.userData.gx as number) + nx));
          const gy = Math.max(0, Math.min(5, (obj.userData.gy as number) + ny));
          const gz = Math.max(-GRID_HALF, Math.min(GRID_HALF, (obj.userData.gz as number) + nz));
          const exists = placedRef.current.some(
            (b) => b.gx === gx && b.gy === gy && b.gz === gz
          );
          if (!exists) {
            const nextList: PlacedBlock[] = [
              ...placedRef.current,
              {
                uid: `sb-${Date.now()}-${Math.random()}`,
                gx,
                gy,
                gz,
                shape: shapeRef.current,
                color: colorRef.current,
              },
            ];
            setPlacedBlocks(nextList);
            evaluateCompletion(nextList, lvl);
            return;
          }
        }
      }

      const groundHits = _raycaster.intersectObject(groundHitPlane, false);
      if (groundHits.length > 0) {
        const pt = groundHits[0].point;
        const gx = Math.max(-GRID_HALF, Math.min(GRID_HALF, Math.round(pt.x / CELL_SIZE)));
        const gz = Math.max(-GRID_HALF, Math.min(GRID_HALF, Math.round(pt.z / CELL_SIZE)));
        placeSandboxAtColumn(gx, gz);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const ro = new ResizeObserver(() => {
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      if (rebuildSceneFlagRef.current) {
        rebuildSceneFlagRef.current = false;
        syncSceneObjects();
      }

      // Smooth drop-in spring animation on blocks
      for (const grp of meshByUid.values()) {
        const targetY = (grp.userData.targetY as number) ?? 0;
        grp.position.y = THREE.MathUtils.damp(grp.position.y, targetY, 12, dt);
        const s = THREE.MathUtils.damp(grp.scale.x, 1, 14, dt);
        grp.scale.setScalar(s);
      }

      // Gentle breathe on ghost slots
      ghostsGroup.children.forEach((g, idx) => {
        const s = 1 + Math.sin(elapsed * 3.2 + idx * 0.7) * 0.025;
        g.scale.setScalar(s);
      });

      // Hand cursor target gizmo update
      const c = cursorGridRef.current;
      cursorGizmo.visible = c.active;
      if (c.active) {
        const colHeight = placedRef.current
          .filter((b) => b.gx === c.gx && b.gz === c.gz)
          .reduce((acc, b) => Math.max(acc, b.gy + 1), 0);
        gridToWorld(c.gx, colHeight, c.gz, _vecB);
        cursorGizmo.position.x = THREE.MathUtils.damp(cursorGizmo.position.x, _vecB.x, 15, dt);
        cursorGizmo.position.y = THREE.MathUtils.damp(cursorGizmo.position.y, _vecB.y, 15, dt);
        cursorGizmo.position.z = THREE.MathUtils.damp(cursorGizmo.position.z, _vecB.z, 15, dt);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSwGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSwGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      meshByUid.clear();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((mat) => mat.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [evaluateCompletion, placeSandboxAtColumn]);

  // Camera & MediaPipe Hand Tracking lifecycle
  const stopCamera = useCallback(() => {
    cameraActiveRef.current = false;
    cursorGridRef.current.active = false;
    setCameraOn(false);
    setHandStateLabel('Алақан көрсетіңіз');
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
        handLandmarkerRef.current = null;
      }
    };
  }, [stopCamera]);

  const startCamera = async () => {
    if (cameraBusy) return;
    setCameraError(null);
    setCameraBusy(true);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Браузер камераны қолдамайды. Сахнада блоктарды басып жинай беріңіз.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;

      if (!handLandmarkerRef.current) {
        const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        });
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      cameraActiveRef.current = true;
      setCameraOn(true);
      let lastVideoTime = -1;
      let wasPinching = false;

      const detectLoop = () => {
        if (!cameraActiveRef.current) return;
        const video = videoRef.current;
        const landmarker = handLandmarkerRef.current;
        const canvas = overlayCanvasRef.current;

        if (video && landmarker && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          const result = landmarker.detectForVideo(video, performance.now());

          if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              if (result.landmarks && result.landmarks.length > 0) {
                const lms = result.landmarks[0];
                ctx.fillStyle = '#22d3ee';
                for (const pt of lms) {
                  ctx.beginPath();
                  ctx.arc((1 - pt.x) * canvas.width, pt.y * canvas.height, 3, 0, Math.PI * 2);
                  ctx.fill();
                }

                const hand = analyzeBuilderHand(lms);
                cursorGridRef.current = {
                  gx: hand.cursorX,
                  gz: hand.cursorZ,
                  active: true,
                };

                if (hand.isPinching) {
                  setHandStateLabel(`Шымшу ✔ (${hand.cursorX}, ${hand.cursorZ})`);
                  const now = performance.now();
                  if (!wasPinching && now - lastPinchTriggerRef.current > 450) {
                    lastPinchTriggerRef.current = now;
                    setHandPinchCount((c) => c + 1);
                    if (levelRef.current.id === 'sandbox') {
                      placeSandboxAtColumn(hand.cursorX, hand.cursorZ);
                    } else {
                      placeNextBlueprintBlock();
                    }
                  }
                  wasPinching = true;
                } else {
                  wasPinching = false;
                  setHandStateLabel(
                    hand.isOpenPalm
                      ? `Алақан (${hand.cursorX}, ${hand.cursorZ})`
                      : `Сұқ саусақ (${hand.cursorX}, ${hand.cursorZ})`
                  );
                }
              } else {
                wasPinching = false;
                cursorGridRef.current.active = false;
                setHandStateLabel('Алақан көрсетіңіз');
              }
            }
          }
        }
        requestAnimationFrame(detectLoop);
      };

      requestAnimationFrame(detectLoop);
    } catch (err) {
      stopCamera();
      const msg =
        err instanceof Error
          ? err.message
          : 'Камераға рұқсат берілмеді. Сахнада блоктарды басып жинай беріңіз.';
      setCameraError(msg);
    } finally {
      setCameraBusy(false);
    }
  };

  const solvedMissions = BUILDER_LEVELS.filter((l) => !!progress.ans[`-1:${l.missionId}`]).length;
  const totalTargets = activeLevel.id === 'sandbox' ? 6 : activeLevel.slots.length;
  const isLevelComplete = placedBlocks.length >= totalTargets && totalTargets > 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3.5 py-2 rounded-full bg-white border border-blue-200 text-xs sm:text-sm font-bold text-[#0f1b4d] hover:bg-blue-50 inline-flex items-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ойындар</span>
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-extrabold text-[#0f1b4d] tracking-tight leading-snug">
              3D Пирамида &amp; Модель Құрастыру
            </h1>
            <p className="text-xs text-slate-600 tabular-nums">
              3, 6, 12–14 сабақтар · {solvedMissions} / {BUILDER_LEVELS.length} модель жиналды
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => (cameraOn ? stopCamera() : void startCamera())}
          disabled={cameraBusy}
          className={`w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm ${
            cameraOn
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-white border border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
          }`}
        >
          {cameraOn ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
          <span>
            {cameraBusy
              ? 'Камера қосылуда...'
              : cameraOn
                ? 'Қол бақылау қосулы'
                : 'Камерамен жинау (Шымшу)'}
          </span>
        </button>
      </div>

      {cameraError && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900 flex items-center justify-between gap-3">
          <span>{cameraError}</span>
          <button
            type="button"
            onClick={() => setCameraError(null)}
            className="font-bold text-amber-950 underline cursor-pointer shrink-0"
          >
            Жабу
          </button>
        </div>
      )}

      {/* Level Selector Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {BUILDER_LEVELS.map((lvl) => {
          const active = lvl.id === levelId;
          const done = !!progress.ans[`-1:${lvl.missionId}`];
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => handleSelectLevel(lvl.id)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
                active
                  ? 'aurora-cosmic-card text-white border-transparent shadow-md'
                  : done
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-white/95 text-[#0f1b4d] border-blue-100 hover:border-blue-300'
              }`}
            >
              {lvl.id === 'pyramid' ? (
                <Pyramid className="w-4 h-4 shrink-0" />
              ) : lvl.id === 'sandbox' ? (
                <Sparkles className="w-4 h-4 shrink-0" />
              ) : (
                <Boxes className="w-4 h-4 shrink-0" />
              )}
              <span>{lvl.title}</span>
              {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Main 3D Stage + Right Blueprint Progress Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left: Isolated Three.js Builder Viewport (NO backdrop-blur over WebGL) */}
        <div className="lg:col-span-8 relative rounded-[24px] sm:rounded-[28px] overflow-hidden border border-slate-700/70 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.65)] bg-[#070d26] flex flex-col">
          <div className="relative">
            <div ref={mountRef} className="w-full h-[350px] sm:h-[540px]" />

            {/* Top HUD */}
            <div className="pointer-events-none absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-start justify-between gap-2.5">
              <div className="bg-[#0b1332]/90 border border-cyan-400/30 rounded-xl sm:rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 text-white max-w-[240px] sm:max-w-sm">
                <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  {activeLevel.lessonTag}
                </div>
                <div className="text-xs sm:text-base font-extrabold mt-0.5 leading-tight flex items-center gap-2">
                  <span>{activeLevel.title}</span>
                  <span className="font-mono text-cyan-300 text-xs tabular-nums">
                    {placedBlocks.length}/{totalTargets}
                  </span>
                </div>
                <div className="hidden sm:block text-xs text-slate-300 mt-0.5">
                  {activeLevel.id === 'sandbox'
                    ? 'Платформаны немесе блок үстін басып өз 3D моделіңізді құрыңыз'
                    : 'Жарқыраған контурды басыңыз немесе камерада шымшу (🤏) қимылын жасаңыз'}
                </div>
              </div>

              {/* Camera PIP Preview */}
              <div
                className={`${cameraOn ? 'block' : 'hidden'} pointer-events-auto relative w-24 h-20 sm:w-36 sm:h-28 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-cyan-400/70 bg-black shadow-lg shrink-0`}
              >
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  className="w-full h-full object-cover -scale-x-100"
                />
                <canvas
                  ref={overlayCanvasRef}
                  width={144}
                  height={112}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                />
                <div className="absolute bottom-1 left-1 right-1 text-[9px] sm:text-[10px] font-bold text-center bg-black/75 text-cyan-200 rounded px-1 py-0.5 truncate">
                  {handStateLabel}
                </div>
              </div>
            </div>
          </div>

          {/* Collapsible Bottom Control Dock (solid/rgba surface, zero backdrop-blur) */}
          <div className="sm:absolute sm:bottom-4 sm:left-4 sm:right-4 bg-[#0b1332]/95 border-t sm:border border-white/15 sm:rounded-2xl p-3 text-white shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-cyan-200 min-w-0">
                <Hand className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {activeLevel.id === 'sandbox'
                    ? 'Пішін мен түс таңдап блок қойыңыз:'
                    : 'Құрастыру басқару панелі:'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDockCollapsed((v) => !v)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer shrink-0"
                aria-label="Панельді жинау"
              >
                {dockCollapsed ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {!dockCollapsed && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                {activeLevel.id === 'sandbox' ? (
                  <div className="flex flex-wrap items-center gap-2 w-full">
                    <div className="flex flex-wrap gap-1">
                      {SHAPE_OPTIONS.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setEraseMode(false);
                            setSelectedShape(s.id);
                          }}
                          className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                            !eraseMode && selectedShape === s.id
                              ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                              : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-white/10 border border-white/15">
                      {COLOR_PALETTE.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setEraseMode(false);
                            setSelectedColor(c.hex);
                          }}
                          aria-label={c.label}
                          title={c.label}
                          className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                            !eraseMode && selectedColor === c.hex
                              ? 'ring-2 ring-white scale-110'
                              : 'opacity-80 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setEraseMode((v) => !v)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer ${
                        eraseMode
                          ? 'bg-rose-500 text-white border-rose-300'
                          : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
                      }`}
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      <span>Өшіру</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={placeNextBlueprintBlock}
                    disabled={nextBlueprintSlotIndex < 0}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-45 shadow-md hover:brightness-110"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {isLevelComplete
                        ? 'Модель толық жиналды ✔'
                        : `Келесі блокты қою (${placedBlocks.length + 1}/${totalTargets})`}
                    </span>
                  </button>
                )}

                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={placedBlocks.length === 0}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>Артқа</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={placedBlocks.length === 0}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Тазалау</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Missions & Finger Gesture Instructions */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white/95 backdrop-blur-xl rounded-[26px] p-5 border border-white shadow-[0_18px_40px_-24px_rgba(37,99,235,0.28)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0f1b4d]">
                <Trophy className="w-4 h-4 text-violet-600" />
                <span>3D Құрастыру миссиялары</span>
              </div>
              <span className="text-xs font-bold text-slate-500 tabular-nums">
                {solvedMissions}/{BUILDER_LEVELS.length} · +25 XP
              </span>
            </div>

            <div className="space-y-2">
              {BUILDER_LEVELS.map((lvl) => {
                const done = !!progress.ans[`-1:${lvl.missionId}`];
                const isCur = lvl.id === levelId;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => handleSelectLevel(lvl.id)}
                    className={`w-full text-left rounded-2xl p-3 border transition-all cursor-pointer ${
                      done
                        ? 'bg-emerald-50/90 border-emerald-200'
                        : isCur
                          ? 'bg-blue-50/90 border-blue-300'
                          : 'bg-slate-50/90 border-slate-200/80 hover:border-blue-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-bold text-violet-700">{lvl.lessonTag}</div>
                        <div className="text-xs sm:text-sm font-extrabold text-[#0f1b4d]">
                          {lvl.title}
                        </div>
                      </div>
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="text-[11px] font-bold text-blue-700 shrink-0">
                          +{lvl.xp} XP
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{lvl.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-xl rounded-[24px] p-4 border border-white shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#0f1b4d]">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-blue-700" />
                Саусақпен басқару нұсқаулығы
              </span>
              {handPinchCount > 0 && (
                <span className="font-mono text-emerald-700 tabular-nums">
                  🤏 {handPinchCount} рет
                </span>
              )}
            </div>
            <ul className="text-xs text-slate-600 space-y-1">
              <li>• <b>☝️ Сұқ саусақ:</b> 5×5 торшадағы 3D курсорды жылжыту</li>
              <li>• <b>🤏 Шымшу (Бас бармақ + сұқ саусақ):</b> Блокты орнату</li>
              <li>• <b>📱 Телефон/Тінтуір:</b> Көрінетін контурды басыңыз немесе сүйреп бұрыңыз</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
