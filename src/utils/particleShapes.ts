import * as THREE from 'three';

export type GestureId = 0 | 1 | 2 | 3 | 4 | 5;
export type StudioModelId = 'robot' | 'processor' | 'vr_orb';

export interface GestureShapeMeta {
  id: GestureId;
  fingerLabel: string;
  title: string;
  lessonRef: string;
  desc: string;
  primaryHex: string;
  secondaryHex: string;
}

export const GESTURE_SHAPES: GestureShapeMeta[] = [
  {
    id: 0,
    fingerLabel: '0 · Жұдырық',
    title: 'Энергия ядросы',
    lessonRef: '28-сабақ · Жүйелік ядро',
    desc: 'Тығыздалған сфера мен магниттік сақина',
    primaryHex: '#38bdf8',
    secondaryHex: '#6366f1',
  },
  {
    id: 1,
    fingerLabel: '1 · Бір саусақ',
    title: 'AI Робот бейнесі',
    lessonRef: '3-сабақ · Жасанды интеллект',
    desc: 'Мыңдаған бөлшектен құралған 3D робот силуэті',
    primaryHex: '#22d3ee',
    secondaryHex: '#a855f7',
  },
  {
    id: 2,
    fingerLabel: '2 · Екі саусақ',
    title: 'Кванттық Атом',
    lessonRef: '2-сабақ · Цифрлық жүйелер',
    desc: 'Үш орбиталы электрондық бұлт және ядро',
    primaryHex: '#60a5fa',
    secondaryHex: '#34d399',
  },
  {
    id: 3,
    fingerLabel: '3 · Үш саусақ',
    title: '3D Пирамида',
    lessonRef: '12-сабақ · 3D модельдеу',
    desc: 'Кеңістіктік пирамида мен көпжақты кристалл',
    primaryHex: '#f59e0b',
    secondaryHex: '#ec4899',
  },
  {
    id: 4,
    fingerLabel: '4 · Төрт саусақ',
    title: 'Кибер Куб матрицасы',
    lessonRef: '6-сабақ · Бұлттық кластер',
    desc: 'Түйіндер торшасы мен ішкі куб деректер блогы',
    primaryHex: '#a78bfa',
    secondaryHex: '#38bdf8',
  },
  {
    id: 5,
    fingerLabel: '5 · Ашық алақан',
    title: 'Галактика спиралі',
    lessonRef: '14-сабақ · VR және AR әлемі',
    desc: 'Төрт тармақты жұлдызды спираль ағыны',
    primaryHex: '#f472b6',
    secondaryHex: '#22d3ee',
  },
];

export const PARTICLE_COUNT = 3600;

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sampleBox(
  rand: () => number,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  d: number
): [number, number, number] {
  return [
    cx + (rand() - 0.5) * w,
    cy + (rand() - 0.5) * h,
    cz + (rand() - 0.5) * d,
  ];
}

function sampleCylinder(
  rand: () => number,
  cx: number,
  cy: number,
  cz: number,
  r: number,
  h: number
): [number, number, number] {
  const angle = rand() * Math.PI * 2;
  const rad = Math.sqrt(rand()) * r;
  return [
    cx + Math.cos(angle) * rad,
    cy + (rand() - 0.5) * h,
    cz + Math.sin(angle) * rad,
  ];
}

export function buildParticleTargets(
  gesture: GestureId,
  count: number = PARTICLE_COUNT
): Float32Array {
  const out = new Float32Array(count * 3);
  const rand = seededRand(1009 + gesture * 7919);

  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    let z = 0;
    const t = i / count;

    if (gesture === 0) {
      // Fist (0): Dense Fibonacci Sphere Core + Equatorial Magnet Ring
      if (i < count * 0.78) {
        const subCount = Math.floor(count * 0.78);
        const phi = Math.acos(1 - (2 * (i + 0.5)) / subCount);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = 1.25 + (rand() - 0.5) * 0.14;
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.cos(phi);
        z = r * Math.sin(phi) * Math.sin(theta);
      } else {
        const a = rand() * Math.PI * 2;
        const r = 2.05 + (rand() - 0.5) * 0.18;
        x = Math.cos(a) * r;
        y = (rand() - 0.5) * 0.12;
        z = Math.sin(a) * r;
      }
    } else if (gesture === 1) {
      // 1 Finger: Humanoid 3D Robot Silhouette
      const rRoll = rand();
      if (rRoll < 0.16) {
        // Head box
        [x, y, z] = sampleBox(rand, 0, 1.55, 0, 1.05, 0.85, 0.85);
      } else if (rRoll < 0.21) {
        // Glowing visor band & antenna
        if (rand() < 0.72) {
          [x, y, z] = sampleBox(rand, 0, 1.58, 0.45, 0.82, 0.22, 0.14);
        } else {
          [x, y, z] = sampleCylinder(rand, 0, 2.22, 0, 0.08, 0.52);
        }
      } else if (rRoll < 0.55) {
        // Torso
        [x, y, z] = sampleBox(rand, 0, 0.32, 0, 1.45, 1.42, 0.92);
      } else if (rRoll < 0.75) {
        // Left & Right Arms (angled slightly outward)
        const side = rand() < 0.5 ? -1 : 1;
        const hPos = rand();
        x = side * (1.05 + hPos * 0.35) + (rand() - 0.5) * 0.32;
        y = 0.85 - hPos * 1.15 + (rand() - 0.5) * 0.24;
        z = (rand() - 0.5) * 0.36;
      } else {
        // Left & Right Legs
        const side = rand() < 0.5 ? -1 : 1;
        [x, y, z] = sampleBox(rand, side * 0.44, -1.15, 0, 0.48, 1.35, 0.54);
      }
    } else if (gesture === 2) {
      // 2 Fingers: Orbital Atom with 3 tilted rings + nucleus
      if (i < count * 0.24) {
        const u = rand() * Math.PI * 2;
        const v = Math.acos(2 * rand() - 1);
        const r = Math.cbrt(rand()) * 0.58;
        x = r * Math.sin(v) * Math.cos(u);
        y = r * Math.cos(v);
        z = r * Math.sin(v) * Math.sin(u);
      } else {
        const ringIdx = i % 3;
        const a = rand() * Math.PI * 2;
        const rad = 2.18 + (rand() - 0.5) * 0.16;
        const rx = Math.cos(a) * rad;
        const ry = (rand() - 0.5) * 0.12;
        const rz = Math.sin(a) * rad;
        const tilt = (ringIdx * Math.PI) / 3;
        const tiltX = Math.PI / 4;
        // Rotate around X then Z
        const y1 = ry * Math.cos(tiltX) - rz * Math.sin(tiltX);
        const z1 = ry * Math.sin(tiltX) + rz * Math.cos(tiltX);
        x = rx * Math.cos(tilt) - y1 * Math.sin(tilt);
        y = rx * Math.sin(tilt) + y1 * Math.cos(tilt);
        z = z1;
      }
    } else if (gesture === 3) {
      // 3 Fingers: 3D Pyramid + hovering apex crystal
      if (i < count * 0.84) {
        const side = i % 5; // 4 triangular faces + square base
        const r1 = rand();
        const r2 = rand();
        const apexY = 1.85;
        const baseY = -1.35;
        const half = 1.85;
        if (side === 4) {
          x = (r1 * 2 - 1) * half;
          y = baseY + (rand() - 0.5) * 0.08;
          z = (r2 * 2 - 1) * half;
        } else {
          // Point inside triangle face
          const u = Math.sqrt(r1);
          const v = r2;
          const corners: [number, number][] = [
            [-half, -half],
            [half, -half],
            [half, half],
            [-half, half],
          ];
          const cA = corners[side];
          const cB = corners[(side + 1) % 4];
          const bx = cA[0] * (1 - v) + cB[0] * v;
          const bz = cA[1] * (1 - v) + cB[1] * v;
          x = bx * u + (rand() - 0.5) * 0.06;
          y = apexY * (1 - u) + baseY * u + (rand() - 0.5) * 0.06;
          z = bz * u + (rand() - 0.5) * 0.06;
        }
      } else {
        // Orbiting halo ring around apex
        const a = rand() * Math.PI * 2;
        const rad = 0.85 + (rand() - 0.5) * 0.14;
        x = Math.cos(a) * rad;
        y = 2.15 + (rand() - 0.5) * 0.12;
        z = Math.sin(a) * rad;
      }
    } else if (gesture === 4) {
      // 4 Fingers: Cyber Matrix Cube Lattice
      const grid = 6;
      if (i < count * 0.72) {
        // Lattice points with jitter
        const idx = i % (grid * grid * grid);
        const gx = idx % grid;
        const gy = Math.floor(idx / grid) % grid;
        const gz = Math.floor(idx / (grid * grid)) % grid;
        const span = 2.8;
        x = ((gx / (grid - 1)) - 0.5) * span + (rand() - 0.5) * 0.08;
        y = ((gy / (grid - 1)) - 0.5) * span + (rand() - 0.5) * 0.08;
        z = ((gz / (grid - 1)) - 0.5) * span + (rand() - 0.5) * 0.08;
      } else {
        // Dense outer frame edges
        const edge = i % 12;
        const p = (rand() - 0.5) * 3.1;
        const s = 1.55;
        const signs = [
          [-s, -s],
          [s, -s],
          [s, s],
          [-s, s],
        ];
        if (edge < 4) {
          x = p;
          y = signs[edge][0];
          z = signs[edge][1];
        } else if (edge < 8) {
          y = p;
          x = signs[edge - 4][0];
          z = signs[edge - 4][1];
        } else {
          z = p;
          x = signs[edge - 8][0];
          y = signs[edge - 8][1];
        }
      }
    } else {
      // 5 Fingers (Open Palm): 4-Arm Cosmic Galaxy Spiral
      const arms = 4;
      const arm = i % arms;
      const radius = Math.pow(t, 0.65) * 3.1 + rand() * 0.25;
      const spinAngle = radius * 1.45;
      const branchAngle = ((arm * Math.PI * 2) / arms) + spinAngle;
      const spread = (1 - radius / 3.5) * 0.55 + 0.12;
      x = Math.cos(branchAngle) * radius + (rand() - 0.5) * spread;
      y = (rand() - 0.5) * (0.28 + (1 - radius / 3.4) * 0.65);
      z = Math.sin(branchAngle) * radius + (rand() - 0.5) * spread;
    }

    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }

  return out;
}

export function buildParticleColors(
  gesture: GestureId,
  count: number = PARTICLE_COUNT
): Float32Array {
  const meta = GESTURE_SHAPES[gesture];
  const c1 = new THREE.Color(meta.primaryHex);
  const c2 = new THREE.Color(meta.secondaryHex);
  const out = new Float32Array(count * 3);
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const mix = (Math.sin(i * 0.13) + 1) * 0.5;
    tmp.copy(c1).lerp(c2, mix);
    out[i * 3] = tmp.r;
    out[i * 3 + 1] = tmp.g;
    out[i * 3 + 2] = tmp.b;
  }
  return out;
}

function registerPart(
  group: THREE.Group,
  mesh: THREE.Object3D,
  explodeScale: number = 1.0
) {
  const basePos = mesh.position.clone();
  const dir = basePos.lengthSq() > 0.001
    ? basePos.clone().normalize()
    : new THREE.Vector3(0, 1, 0);
  mesh.userData.basePos = basePos;
  mesh.userData.explodeDir = dir.multiplyScalar(explodeScale);
  group.add(mesh);
}

export function createComposite3DModel(modelId: StudioModelId): THREE.Group {
  const root = new THREE.Group();

  const metalBody = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.72,
    roughness: 0.28,
  });
  const cobaltMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    metalness: 0.58,
    roughness: 0.32,
  });
  const darkAlloy = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.65,
    roughness: 0.38,
  });
  const cyanGlow = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x0891b2,
    emissiveIntensity: 1.4,
    metalness: 0.3,
    roughness: 0.26,
  });
  const violetGlow = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x7e22ce,
    emissiveIntensity: 1.1,
    metalness: 0.35,
    roughness: 0.28,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.85,
    roughness: 0.25,
  });

  if (modelId === 'robot') {
    // 11-part articulated AI Robot
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.72), cobaltMat);
    torso.position.set(0, 0.15, 0);
    registerPart(root, torso, 0.35);

    const chestRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 16, 36), metalBody);
    chestRing.position.set(0, 0.24, 0.39);
    registerPart(root, chestRing, 0.9);

    const chestCore = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 24), cyanGlow);
    chestCore.position.set(0, 0.24, 0.42);
    registerPart(root, chestCore, 1.25);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.64, 0.68), metalBody);
    head.position.set(0, 1.18, 0);
    registerPart(root, head, 1.05);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.2, 0.12), cyanGlow);
    visor.position.set(0, 1.2, 0.34);
    registerPart(root, visor, 1.45);

    const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.35, 12), darkAlloy);
    antennaStem.position.set(0, 1.66, 0);
    registerPart(root, antennaStem, 1.35);

    const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), violetGlow);
    antennaTip.position.set(0, 1.88, 0);
    registerPart(root, antennaTip, 1.6);

    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.72, 8, 16), metalBody);
    leftArm.position.set(-0.84, 0.14, 0);
    leftArm.rotation.z = 0.18;
    registerPart(root, leftArm, 1.15);

    const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.72, 8, 16), metalBody);
    rightArm.position.set(0.84, 0.14, 0);
    rightArm.rotation.z = -0.18;
    registerPart(root, rightArm, 1.15);

    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.75, 16), darkAlloy);
    leftLeg.position.set(-0.34, -0.84, 0);
    registerPart(root, leftLeg, 1.0);

    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.75, 16), darkAlloy);
    rightLeg.position.set(0.34, -0.84, 0);
    registerPart(root, rightLeg, 1.0);
  } else if (modelId === 'processor') {
    // 10-part Quantum / Cloud Processor Chip
    const substrate = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.2, 2.1), darkAlloy);
    substrate.position.set(0, -0.15, 0);
    registerPart(root, substrate, 0.65);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.18, 1.65), metalBody);
    frame.position.set(0, 0.08, 0);
    registerPart(root, frame, 0.9);

    const neuralCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), cyanGlow);
    neuralCore.position.set(0, 0.56, 0);
    registerPart(root, neuralCore, 1.45);

    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.06, 16, 48), cobaltMat);
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.set(0, 0.45, 0);
    registerPart(root, haloRing, 1.2);

    const capPositions: [number, number][] = [
      [-0.75, -0.75],
      [0.75, -0.75],
      [0.75, 0.75],
      [-0.75, 0.75],
    ];
    capPositions.forEach(([px, pz]) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.34, 16), goldMat);
      cap.position.set(px, 0.22, pz);
      registerPart(root, cap, 1.35);
    });

    const topShield = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.62, 6), violetGlow);
    topShield.rotation.x = -Math.PI / 2;
    topShield.position.set(0, 0.96, 0);
    registerPart(root, topShield, 1.55);
  } else {
    // 9-part VR/AR Spatial Gyroscope Sphere
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), cyanGlow);
    core.position.set(0, 0, 0);
    registerPart(root, core, 0.2);

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.055, 16, 48), cobaltMat);
    ring1.rotation.set(Math.PI / 4, 0, 0);
    registerPart(root, ring1, 0.85);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.05, 16, 48), metalBody);
    ring2.rotation.set(-Math.PI / 4, Math.PI / 3, 0);
    registerPart(root, ring2, 1.1);

    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.045, 16, 48), violetGlow);
    ring3.rotation.set(Math.PI / 2, Math.PI / 6, 0);
    registerPart(root, ring3, 1.35);

    const nodes: [number, number, number][] = [
      [1.2, 0.65, 0],
      [-1.2, -0.65, 0],
      [0, 0.85, 1.05],
      [0, -0.85, -1.05],
    ];
    nodes.forEach(([nx, ny, nz]) => {
      const sat = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), goldMat);
      sat.position.set(nx, ny, nz);
      registerPart(root, sat, 1.5);
    });
  }

  return root;
}
