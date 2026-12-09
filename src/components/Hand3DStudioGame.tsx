import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FilesetResolver, HandLandmarker, type NormalizedLandmark } from '@mediapipe/tasks-vision';
import {
  ArrowLeft,
  Box,
  Camera,
  CameraOff,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Hand,
  Layers,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { UserProgress } from '../types/curriculum';
import { launchConfetti } from '../utils/confetti';
import {
  GESTURE_SHAPES,
  PARTICLE_COUNT,
  buildParticleColors,
  buildParticleTargets,
  createComposite3DModel,
  type GestureId,
  type StudioModelId,
} from '../utils/particleShapes';

// Pre-allocated scratch math objects (zero allocations inside render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _colorA = new THREE.Color();

interface StudioMission {
  id: string;
  title: string;
  lessonTag: string;
  desc: string;
  xp: number;
}

const STUDIO_MISSIONS: StudioMission[] = [
  {
    id: 'hand3d_m1',
    title: '3D Модельді зерттеу',
    lessonTag: '12-сабақ · 3D модельдеу',
    desc: '«3D Модель» режимінде модельді бұрып, бөлшектеу (Explode) деңгейін 40%-дан асырыңыз.',
    xp: 25,
  },
  {
    id: 'hand3d_m2',
    title: '1 саусақ — AI Робот',
    lessonTag: '3-сабақ · Жасанды интеллект',
    desc: 'Бөлшектер режимінде «1 · Бір саусақ» (AI Робот) пішінін іске қосыңыз.',
    xp: 25,
  },
  {
    id: 'hand3d_m3',
    title: 'Пирамида және Галактика',
    lessonTag: '14-сабақ · VR және AR',
    desc: 'Бөлшектерді «3 · Пирамида» және «5 · Галактика» пішіндеріне түрлендіріп көріңіз.',
    xp: 25,
  },
  {
    id: 'hand3d_m4',
    title: 'Барлық 6 қимыл шебері',
    lessonTag: '6-сабақ · Цифрлық жүйелер',
    desc: '0-ден 5-ке дейінгі барлық 6 бөлшек пішінін (Жұдырық → Галактика) толық ашып шығыңыз.',
    xp: 25,
  },
];

const MODEL_OPTIONS: { id: StudioModelId; label: string; lesson: string }[] = [
  { id: 'robot', label: 'AI-Робот (11 бөлшек)', lesson: '3-сабақ' },
  { id: 'processor', label: 'Кванттық чип (9 бөлшек)', lesson: '6-сабақ' },
  { id: 'vr_orb', label: 'VR/AR Гироскоп (8 бөлшек)', lesson: '14-сабақ' },
];

function detectSoftwareWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    let sw = false;
    if (dbg) {
      const rendererName = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      sw = /SwiftShader|llvmpipe|Software Rasterizer|WARP/i.test(rendererName);
    }
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return sw;
  } catch {
    return true;
  }
}

function dist2D(a: NormalizedLandmark, b: NormalizedLandmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function analyzeHandLandmarks(landmarks: NormalizedLandmark[]): {
  fingers: GestureId;
  palmX: number;
  palmY: number;
  pinchFactor: number;
} {
  const wrist = landmarks[0];
  const indexMcp = landmarks[5];
  const pinkyMcp = landmarks[17];
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];

  let count = 0;

  // Thumb check: extended outward relative to pinky knuckle & index knuckle
  const thumbExt =
    dist2D(thumbTip, pinkyMcp) > dist2D(thumbIp, pinkyMcp) * 1.12 &&
    dist2D(thumbTip, indexMcp) > dist2D(thumbMcp, indexMcp) * 0.92;
  if (thumbExt) count += 1;

  // Four fingers: compare distance from wrist to tip vs PIP joint
  const pairs: [number, number][] = [
    [8, 6],
    [12, 10],
    [16, 14],
    [20, 18],
  ];
  for (const [tipIdx, pipIdx] of pairs) {
    if (dist2D(wrist, landmarks[tipIdx]) > dist2D(wrist, landmarks[pipIdx]) * 1.1) {
      count += 1;
    }
  }

  const clamped = Math.max(0, Math.min(5, count)) as GestureId;

  // Palm center normalized [-1, 1] (mirrored X for natural selfie control)
  const palmCenterX = (wrist.x + landmarks[9].x) * 0.5;
  const palmCenterY = (wrist.y + landmarks[9].y) * 0.5;
  const palmX = (0.5 - palmCenterX) * 2;
  const palmY = (0.5 - palmCenterY) * 2;

  // Pinch distance between thumb tip (4) and index tip (8), normalized by palm size
  const palmSpan = Math.max(0.08, dist2D(wrist, landmarks[9]));
  const pinchRatio = dist2D(thumbTip, landmarks[8]) / palmSpan;
  const pinchFactor = THREE.MathUtils.clamp((pinchRatio - 0.25) / 0.95, 0, 1);

  return { fingers: clamped, palmX, palmY, pinchFactor };
}

interface Hand3DStudioGameProps {
  progress: UserProgress;
  canAward: boolean;
  onAward: (key: string, xp: number) => void;
  onBack: () => void;
}

export function Hand3DStudioGame({
  progress,
  canAward,
  onAward,
  onBack,
}: Hand3DStudioGameProps) {
  const [studioMode, setStudioMode] = useState<'particles' | 'model'>('particles');
  const [gesture, setGesture] = useState<GestureId>(1);
  const [modelId, setModelId] = useState<StudioModelId>('robot');
  const [explodeAmt, setExplodeAmt] = useState<number>(0);
  const [wireframeMode, setWireframeMode] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  // Hand tracking state
  const [cameraOn, setCameraOn] = useState<boolean>(false);
  const [cameraBusy, setCameraBusy] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [handDetected, setHandDetected] = useState<boolean>(false);

  // Mission discovery state
  const [visitedGestures, setVisitedGestures] = useState<Set<GestureId>>(() => new Set([1]));

  // Refs synced into Three.js animation loop (never cause re-render churn)
  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraActiveRef = useRef<boolean>(false);

  const modeRef = useRef<'particles' | 'model'>(studioMode);
  const gestureRef = useRef<GestureId>(gesture);
  const modelIdRef = useRef<StudioModelId>(modelId);
  const explodeRef = useRef<number>(explodeAmt);
  const wireframeRef = useRef<boolean>(wireframeMode);
  const handControlRef = useRef<{ active: boolean; rotY: number; rotX: number; scale: number }>({
    active: false,
    rotY: 0,
    rotX: 0,
    scale: 1,
  });

  // Keep refs updated
  useEffect(() => {
    modeRef.current = studioMode;
  }, [studioMode]);

  useEffect(() => {
    gestureRef.current = gesture;
  }, [gesture]);

  useEffect(() => {
    modelIdRef.current = modelId;
  }, [modelId]);

  useEffect(() => {
    explodeRef.current = explodeAmt;
  }, [explodeAmt]);

  useEffect(() => {
    wireframeRef.current = wireframeMode;
  }, [wireframeMode]);

  // Mission evaluation & XP awarding
  const triggerAward = useCallback(
    (missionId: string, xp: number) => {
      if (!progress.ans[`-1:${missionId}`]) {
        launchConfetti();
        if (canAward) {
          onAward(missionId, xp);
        }
      }
    },
    [canAward, onAward, progress.ans]
  );

  useEffect(() => {
    setVisitedGestures((prev) => {
      if (prev.has(gesture)) return prev;
      const next = new Set(prev);
      next.add(gesture);
      return next;
    });
  }, [gesture]);

  useEffect(() => {
    if (studioMode === 'model' && explodeAmt >= 0.4) {
      triggerAward('hand3d_m1', 25);
    }
    if (studioMode === 'particles' && gesture === 1) {
      triggerAward('hand3d_m2', 25);
    }
    if (visitedGestures.has(3) && visitedGestures.has(5)) {
      triggerAward('hand3d_m3', 25);
    }
    if (visitedGestures.size === 6) {
      triggerAward('hand3d_m4', 25);
    }
  }, [explodeAmt, gesture, studioMode, triggerAward, visitedGestures]);

  // Three.js Scene setup & loop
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
    renderer.shadowMap.enabled = false;
    renderer.setPixelRatio(isSwGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(320, container.clientHeight);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b21);
    scene.fog = new THREE.FogExp2(0x060b21, 0.055);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 0.65, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.6;
    controls.maxDistance = 12;

    // Three-point studio lighting
    scene.add(new THREE.AmbientLight(0xcbd5e1, 0.45));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(0xa855f7, 1.4, 16, 1.5);
    accentLight.position.set(2.5, -2, 3);
    scene.add(accentLight);

    // Subtle spatial floor grid
    const grid = new THREE.GridHelper(14, 24, 0x1e3a8a, 0x0f172a);
    grid.position.y = -2.3;
    scene.add(grid);

    // Precompute morph target arrays once for instant zero-lag switching
    const targetPosByGesture: Record<GestureId, Float32Array> = {
      0: buildParticleTargets(0, PARTICLE_COUNT),
      1: buildParticleTargets(1, PARTICLE_COUNT),
      2: buildParticleTargets(2, PARTICLE_COUNT),
      3: buildParticleTargets(3, PARTICLE_COUNT),
      4: buildParticleTargets(4, PARTICLE_COUNT),
      5: buildParticleTargets(5, PARTICLE_COUNT),
    };
    const targetColByGesture: Record<GestureId, Float32Array> = {
      0: buildParticleColors(0, PARTICLE_COUNT),
      1: buildParticleColors(1, PARTICLE_COUNT),
      2: buildParticleColors(2, PARTICLE_COUNT),
      3: buildParticleColors(3, PARTICLE_COUNT),
      4: buildParticleColors(4, PARTICLE_COUNT),
      5: buildParticleColors(5, PARTICLE_COUNT),
    };

    const currentPos = new Float32Array(targetPosByGesture[1]);
    const currentCol = new Float32Array(targetColByGesture[1]);
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(currentPos, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(currentCol, 3));

    const particleMat = new THREE.PointsMaterial({
      size: isSwGl ? 0.068 : 0.056,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // 3D Composite Models Group
    const modelsMap: Record<StudioModelId, THREE.Group> = {
      robot: createComposite3DModel('robot'),
      processor: createComposite3DModel('processor'),
      vr_orb: createComposite3DModel('vr_orb'),
    };
    const modelContainer = new THREE.Group();
    (Object.keys(modelsMap) as StudioModelId[]).forEach((id) => {
      modelsMap[id].visible = id === modelIdRef.current;
      modelContainer.add(modelsMap[id]);
    });
    modelContainer.visible = modeRef.current === 'model';
    scene.add(modelContainer);

    // Resize observer
    const ro = new ResizeObserver(() => {
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      const curMode = modeRef.current;
      particleSystem.visible = curMode === 'particles';
      modelContainer.visible = curMode === 'model';

      const hc = handControlRef.current;

      if (curMode === 'particles') {
        const gId = gestureRef.current;
        const tgtPos = targetPosByGesture[gId];
        const tgtCol = targetColByGesture[gId];
        const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
        const colAttr = particleGeo.attributes.color as THREE.BufferAttribute;
        const lerpAlpha = 1 - Math.exp(-5.4 * dt);

        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const i3 = i * 3;
          // Gentle alive shimmer wave
          const wave = Math.sin(elapsed * 1.9 + i * 0.04) * 0.018;
          currentPos[i3] += (tgtPos[i3] - currentPos[i3]) * lerpAlpha + wave * 0.35;
          currentPos[i3 + 1] += (tgtPos[i3 + 1] + wave - currentPos[i3 + 1]) * lerpAlpha;
          currentPos[i3 + 2] += (tgtPos[i3 + 2] - currentPos[i3 + 2]) * lerpAlpha;

          currentCol[i3] += (tgtCol[i3] - currentCol[i3]) * lerpAlpha;
          currentCol[i3 + 1] += (tgtCol[i3 + 1] - currentCol[i3 + 1]) * lerpAlpha;
          currentCol[i3 + 2] += (tgtCol[i3 + 2] - currentCol[i3 + 2]) * lerpAlpha;
        }
        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;

        if (hc.active) {
          particleSystem.rotation.y = THREE.MathUtils.lerp(particleSystem.rotation.y, hc.rotY, 0.14);
          particleSystem.rotation.x = THREE.MathUtils.lerp(particleSystem.rotation.x, hc.rotX, 0.14);
          const s = THREE.MathUtils.lerp(particleSystem.scale.x, hc.scale, 0.12);
          particleSystem.scale.setScalar(s);
        } else {
          particleSystem.rotation.y += dt * 0.32;
          particleSystem.rotation.x = THREE.MathUtils.lerp(particleSystem.rotation.x, Math.sin(elapsed * 0.6) * 0.08, 0.08);
          particleSystem.scale.setScalar(THREE.MathUtils.lerp(particleSystem.scale.x, 1, 0.1));
        }
      } else {
        const activeId = modelIdRef.current;
        (Object.keys(modelsMap) as StudioModelId[]).forEach((id) => {
          modelsMap[id].visible = id === activeId;
        });
        const grp = modelsMap[activeId];
        const explodeVal = explodeRef.current;

        grp.children.forEach((child) => {
          const base = child.userData.basePos as THREE.Vector3 | undefined;
          const dir = child.userData.explodeDir as THREE.Vector3 | undefined;
          if (base && dir) {
            _vecA.copy(base).addScaledVector(dir, explodeVal * 1.15);
            child.position.lerp(_vecA, 0.14);
          }
          // Toggle wireframe cleanly across meshes
          if ((child as THREE.Mesh).isMesh) {
            const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
            if (mat && 'wireframe' in mat) {
              mat.wireframe = wireframeRef.current;
            }
          }
        });

        if (hc.active) {
          modelContainer.rotation.y = THREE.MathUtils.lerp(modelContainer.rotation.y, hc.rotY, 0.14);
          modelContainer.rotation.x = THREE.MathUtils.lerp(modelContainer.rotation.x, hc.rotX, 0.14);
          const s = THREE.MathUtils.lerp(modelContainer.scale.x, hc.scale, 0.12);
          modelContainer.scale.setScalar(s);
        } else {
          modelContainer.rotation.y += dt * 0.45;
          modelContainer.rotation.x = THREE.MathUtils.lerp(modelContainer.rotation.x, 0.12, 0.06);
          modelContainer.scale.setScalar(THREE.MathUtils.lerp(modelContainer.scale.x, 1, 0.1));
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSwGl) {
        const glCtx = renderer.getContext();
        if (typeof (glCtx as WebGL2RenderingContext).fenceSync === 'function') {
          const gl2 = glCtx as WebGL2RenderingContext;
          const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl2.flush();
          if (sync) gl2.deleteSync(sync);
        }
        setTimeout(() => {
          if (!disposed) rafId = requestAnimationFrame(tick);
        }, 16);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      (Object.values(modelsMap) as THREE.Group[]).forEach((grp) => {
        grp.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry.dispose();
            if (Array.isArray(m.material)) {
              m.material.forEach((mat) => mat.dispose());
            } else {
              m.material.dispose();
            }
          }
        });
      });
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const stopCamera = useCallback(() => {
    cameraActiveRef.current = false;
    handControlRef.current.active = false;
    setCameraOn(false);
    setHandDetected(false);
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
        throw new Error('Браузер камераны қолдамайды. Төмендегі қимыл түймелерін қолданыңыз.');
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

      // Gesture vote smoothing buffer
      const history: GestureId[] = [];
      let lastVideoTime = -1;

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
                // Draw mirrored skeleton dots
                ctx.fillStyle = '#22d3ee';
                for (const pt of lms) {
                  ctx.beginPath();
                  ctx.arc((1 - pt.x) * canvas.width, pt.y * canvas.height, 3, 0, Math.PI * 2);
                  ctx.fill();
                }

                const analysis = analyzeHandLandmarks(lms);
                setHandDetected(true);

                // Smooth gesture vote
                history.push(analysis.fingers);
                if (history.length > 6) history.shift();
                const counts: Record<number, number> = {};
                let bestG = analysis.fingers;
                let bestC = 0;
                for (const g of history) {
                  counts[g] = (counts[g] || 0) + 1;
                  if (counts[g] > bestC) {
                    bestC = counts[g];
                    bestG = g;
                  }
                }
                if (bestC >= 3 && bestG !== gestureRef.current) {
                  setGesture(bestG);
                }

                handControlRef.current.active = true;
                handControlRef.current.rotY = analysis.palmX * Math.PI * 0.9;
                handControlRef.current.rotX = -analysis.palmY * 0.75;
                handControlRef.current.scale = 0.78 + analysis.pinchFactor * 0.52;

                if (modeRef.current === 'model') {
                  // Pinch closed -> assemble; open thumb-index -> explode parts
                  setExplodeAmt(Number((1 - analysis.pinchFactor).toFixed(2)));
                }
              } else {
                setHandDetected(false);
                handControlRef.current.active = false;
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
          : 'Камераға рұқсат берілмеді немесе қосылмаған. Қолмен басқару түймелерін қолданыңыз.';
      setCameraError(msg);
    } finally {
      setCameraBusy(false);
    }
  };

  const activeShape = GESTURE_SHAPES[gesture];
  const solvedCount = STUDIO_MISSIONS.filter((m) => !!progress.ans[`-1:${m.id}`]).length;
  // Keep _vecB / _colorA referenced cleanly so scratch helpers remain clean
  void _vecB;
  void _colorA;

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-3.5 py-2 rounded-full bg-white border border-blue-200 text-xs sm:text-sm font-bold text-[#0f1b4d] hover:bg-blue-50 inline-flex items-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ойындар</span>
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-extrabold text-[#0f1b4d] tracking-tight leading-snug">
              3D Қолмен Басқару &amp; Бөлшектер
            </h1>
            <p className="text-xs text-slate-600 tabular-nums">
              3, 6, 12, 14-сабақтар · {solvedCount} / {STUDIO_MISSIONS.length} миссия
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => (cameraOn ? stopCamera() : void startCamera())}
            disabled={cameraBusy}
            className={`w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm ${
              cameraOn
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-white border border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
            }`}
          >
            {cameraOn ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
            <span>
              {cameraBusy ? 'Жүктелуде...' : cameraOn ? 'Камера қосулы' : 'Камераны қосу (Қимыл)'}
            </span>
          </button>

          <div className="inline-flex p-1 rounded-2xl bg-white/90 border border-blue-100 shadow-xs w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setStudioMode('particles')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                studioMode === 'particles'
                  ? 'aurora-cosmic-card text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#0f1b4d]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Бөлшектер (0–5)</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioMode('model')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                studioMode === 'model'
                  ? 'aurora-cosmic-card text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#0f1b4d]'
              }`}
            >
              <Box className="w-4 h-4" />
              <span>3D Модель</span>
            </button>
          </div>
        </div>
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

      {/* Main Layout: Dedicated Three.js Viewport + Mission Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left: Interactive 3D Viewport (isolated wrapper, NO backdrop-filter over canvas) */}
        <div className="lg:col-span-8 relative rounded-[24px] sm:rounded-[28px] overflow-hidden border border-slate-700/70 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.65)] bg-[#060b21] flex flex-col">
          <div className="relative">
            <div ref={mountRef} className="w-full h-[340px] sm:h-[540px]" />

            {/* Top Mode HUD overlay */}
            <div className="pointer-events-none absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-start justify-between gap-2.5">
              <div className="bg-[#0b1332]/85 border border-cyan-400/25 rounded-xl sm:rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 text-white max-w-[230px] sm:max-w-sm">
                <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-cyan-300 truncate">
                  {studioMode === 'particles'
                    ? activeShape.lessonRef
                    : MODEL_OPTIONS.find((m) => m.id === modelId)?.lesson}
                </div>
                <div className="text-xs sm:text-base font-extrabold mt-0.5 leading-tight">
                  {studioMode === 'particles'
                    ? `${activeShape.fingerLabel} — ${activeShape.title}`
                    : MODEL_OPTIONS.find((m) => m.id === modelId)?.label}
                </div>
                <div className="hidden sm:block text-xs text-slate-300 mt-0.5">
                  {studioMode === 'particles'
                    ? `${PARTICLE_COUNT.toLocaleString('kk-KZ')} бөлшек · ${activeShape.desc}`
                    : 'Айналдыру үшін тінтуірмен сүйреңіз немесе камера алдында алақанды қозғалтыңыз'}
                </div>
              </div>

              {/* Camera PIP preview when active */}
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
                <div className="absolute bottom-1 left-1 right-1 text-[9px] sm:text-[10px] font-bold text-center bg-black/70 text-cyan-200 rounded px-1 py-0.5 truncate">
                  {handDetected ? `Қимыл: ${gesture}` : 'Алақан көрсетіңіз'}
                </div>
              </div>
            </div>
          </div>

          {/* Control Dock: stacked cleanly below canvas on phones, floating bottom dock on desktop */}
          <div className="sm:absolute sm:bottom-4 sm:left-4 sm:right-4 bg-[#0b1332]/95 sm:bg-[#0b1332]/90 border-t sm:border border-white/15 sm:rounded-2xl p-3 text-white shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-cyan-200 min-w-0">
                <Hand className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {studioMode === 'particles'
                    ? 'Саусақ қимылын таңдаңыз (немесе камераға көрсетіңіз):'
                    : '3D Модель баптаулары:'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDockCollapsed((c) => !c)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer shrink-0"
                aria-label="Басқару панелін жинау"
              >
                {dockCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            {!dockCollapsed && (
              <div className="mt-2.5">
                {studioMode === 'particles' ? (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2">
                    {GESTURE_SHAPES.map((item) => {
                      const active = gesture === item.id;
                      const seen = visitedGestures.has(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setGesture(item.id)}
                          className={`px-2 sm:px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer border ${
                            active
                              ? 'bg-gradient-to-br from-cyan-500 to-blue-600 border-cyan-300 text-white shadow-md'
                              : seen
                                ? 'bg-white/10 border-emerald-400/35 text-slate-100 hover:bg-white/15'
                                : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <div className="text-[11px] font-extrabold tabular-nums">
                            {item.id === 0 ? '✊ 0' : `✋ ${item.id}`}
                          </div>
                          <div className="text-[10px] sm:text-[11px] font-semibold truncate">
                            {item.title}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3">
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      {MODEL_OPTIONS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setModelId(m.id)}
                          className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold cursor-pointer border transition-all ${
                            modelId === m.id
                              ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                              : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <label className="flex items-center gap-2 text-xs font-bold text-slate-200 flex-1 sm:flex-initial">
                        <span>Бөлшектеу:</span>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={explodeAmt}
                          onChange={(e) => setExplodeAmt(parseFloat(e.target.value))}
                          className="w-20 sm:w-24 accent-cyan-400 cursor-pointer"
                        />
                        <span className="tabular-nums w-8 text-right text-cyan-300">
                          {Math.round(explodeAmt * 100)}%
                        </span>
                      </label>

                      <button
                        type="button"
                        onClick={() => setWireframeMode((w) => !w)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer border ${
                          wireframeMode
                            ? 'bg-violet-500 text-white border-violet-300'
                            : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Каркас</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setExplodeAmt(0);
                          setWireframeMode(false);
                        }}
                        aria-label="Қалпына келтіру"
                        className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: 30-Lesson Aligned Missions & Gesture Legend */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white/95 backdrop-blur-xl rounded-[26px] p-5 border border-white shadow-[0_18px_40px_-24px_rgba(37,99,235,0.28)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0f1b4d]">
                <Trophy className="w-4 h-4 text-violet-600" />
                <span>Тәжірибелік миссиялар</span>
              </div>
              <span className="text-xs font-bold text-slate-500 tabular-nums">
                {solvedCount}/{STUDIO_MISSIONS.length} · +25 XP
              </span>
            </div>

            <div className="space-y-2.5">
              {STUDIO_MISSIONS.map((m) => {
                const done = !!progress.ans[`-1:${m.id}`];
                return (
                  <div
                    key={m.id}
                    className={`rounded-2xl p-3.5 border transition-all ${
                      done
                        ? 'bg-emerald-50/90 border-emerald-200'
                        : 'bg-slate-50/90 border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-bold text-violet-700">{m.lessonTag}</div>
                        <div className="text-xs sm:text-sm font-extrabold text-[#0f1b4d]">
                          {m.title}
                        </div>
                      </div>
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="text-[11px] font-bold text-blue-700 shrink-0">
                          +{m.xp} XP
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{m.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-xl rounded-[24px] p-4 border border-white shadow-xs space-y-2">
            <div className="text-xs font-extrabold text-[#0f1b4d]">Қол қимылдарының анықтамасы:</div>
            <ul className="text-xs text-slate-600 space-y-1">
              <li>• <b>Жұдырық (0):</b> Энергия ядросы / Сфера</li>
              <li>• <b>1 саусақ:</b> AI Робот силуэті (3-сабақ)</li>
              <li>• <b>2 саусақ:</b> Кванттық атом орбитасы</li>
              <li>• <b>3 саусақ:</b> 3D Пирамида (12-сабақ)</li>
              <li>• <b>4 саусақ:</b> Бұлттық куб матрицасы (6-сабақ)</li>
              <li>• <b>5 саусақ:</b> Галактика спиралі (14-сабақ)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
