import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  Eye,
  EyeOff,
  Gamepad2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  checkEntityOverlap,
  clampLane,
  computeComboMultiplier,
  computeSectorForScore,
  computeTrackSpeed,
  LANE_WIDTH,
  laneToWorldX,
  SECTOR_TARGET_SCORES,
  type RoverLane,
} from '../three/gameLogic';
import {
  afterDraw,
  applyStudioEnvironment,
  createStudioRenderer,
  detectSoftwareWebGL,
} from '../three/glHelpers';
import {
  createDataNodeModel,
  createHazardBarrierModel,
  createRoverModel,
  type RoverFinish,
  type RoverRig,
} from '../three/roverModel';
import { soundSynth } from '../three/soundSynth';
import { createGridFloorTexture } from '../three/textures';

export type ExperienceMode = 'lab' | 'game';
type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';
type CameraPreset = 'hero' | 'top' | 'optics';

interface FullViewport3DExperienceProps {
  mode: ExperienceMode;
  onModeChange: (next: ExperienceMode) => void;
  onClose: () => void;
}

interface ActiveTrackEntity {
  kind: 'node' | 'hazard';
  lane: RoverLane;
  z: number;
  passed: boolean;
  group: THREE.Group;
  ringA?: THREE.Mesh;
  ringB?: THREE.Mesh;
  beamMat?: THREE.MeshStandardMaterial;
  dispose: () => void;
}

interface BurstParticle {
  active: boolean;
  life: number;
  maxLife: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  scale: number;
  color: THREE.Color;
}

const BEST_SCORE_STORAGE_KEY = 'enesa_rover_dash_best_v1';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  hero: { pos: [3.3, 2.0, 3.5], target: [0, 0.58, 0], label: 'Hero 3/4' },
  top: { pos: [0.01, 4.7, 0.7], target: [0, 0.4, 0], label: 'Top Schematic' },
  optics: { pos: [1.35, 1.38, -1.95], target: [0, 0.85, -0.32], label: 'Optics Close-up' },
};

const FINISH_SWATCHES: Array<{ id: RoverFinish; label: string; hex: string }> = [
  { id: 'rose', label: 'Rose', hex: '#C83762' },
  { id: 'titanium', label: 'Titanium', hex: '#D9D6D3' },
  { id: 'obsidian', label: 'Obsidian', hex: '#242329' },
];

// Reusable scratch objects (zero per-frame allocations)
const _scratchVec = new THREE.Vector3();
const _scratchCamPos = new THREE.Vector3();
const _scratchTarget = new THREE.Vector3();
const _scratchMat = new THREE.Matrix4();
const _scratchQuat = new THREE.Quaternion();
const _scratchScale = new THREE.Vector3();
const _scratchEuler = new THREE.Euler();

function readSavedBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeSavedBestScore(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(Math.floor(score)));
  } catch {
    // Ignore storage quota errors
  }
}

export function FullViewport3DExperience({
  mode,
  onModeChange,
  onClose,
}: FullViewport3DExperienceProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Lab UI states
  const [finish, setFinish] = useState<RoverFinish>('rose');
  const [explodePercent, setExplodePercent] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [controlsHidden, setControlsHidden] = useState(false);

  // Game UI states
  const [gamePhase, setGamePhase] = useState<GamePhase>('title');
  const [hudStats, setHudStats] = useState({
    score: 0,
    bestScore: readSavedBestScore(),
    shields: 3,
    combo: 0,
    multiplier: 1,
    sector: 1,
    nodesCollected: 0,
    peakCombo: 0,
  });
  const [muted, setMuted] = useState(() => soundSynth.isMuted());
  const [webglError, setWebglError] = useState(false);

  // Shared imperative refs synced into the single WebGL scene loop
  const modeRef = useRef<ExperienceMode>(mode);
  const finishRef = useRef<RoverFinish>(finish);
  const explodeTargetRef = useRef(0);
  const gamePhaseRef = useRef<GamePhase>('title');
  const presetTriggerRef = useRef<CameraPreset | null>(null);
  const startMissionRef = useRef<() => void>(() => {});
  const steerCommandRef = useRef<(delta: -1 | 1) => void>(() => {});
  const jumpCommandRef = useRef<() => void>(() => {});
  const requestRenderRef = useRef<() => void>(() => {});
  const roverRef = useRef<RoverRig | null>(null);

  modeRef.current = mode;
  finishRef.current = finish;
  explodeTargetRef.current = mode === 'lab' ? explodePercent / 100 : 0;
  gamePhaseRef.current = gamePhase;

  // Lock page scroll while full-viewport experience is mounted
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Reset game phase to title when switching into game mode
  useEffect(() => {
    if (mode === 'game') {
      setGamePhase('title');
      setExplodePercent(0);
    } else {
      presetTriggerRef.current = 'hero';
      setCameraPreset('hero');
      requestRenderRef.current();
    }
  }, [mode]);

  // Apply finish swatch live
  useEffect(() => {
    if (roverRef.current) {
      roverRef.current.setFinish(finish);
      requestRenderRef.current();
    }
  }, [finish]);

  // Trigger exploded view re-render in Lab mode
  useEffect(() => {
    requestRenderRef.current();
  }, [explodePercent]);

  const handleToggleMute = useCallback(() => {
    const next = !soundSynth.isMuted();
    soundSynth.setMuted(next);
    setMuted(next);
    if (!next) soundSynth.playClick();
  }, []);

  const handleSelectPreset = useCallback((preset: CameraPreset) => {
    soundSynth.playClick();
    setCameraPreset(preset);
    presetTriggerRef.current = preset;
    requestRenderRef.current();
  }, []);

  const handleStartOrRestartGame = useCallback(() => {
    soundSynth.playClick();
    startMissionRef.current();
  }, []);

  const handleResumeGame = useCallback(() => {
    soundSynth.playClick();
    setGamePhase('playing');
  }, []);

  const handleTogglePause = useCallback(() => {
    soundSynth.playClick();
    setGamePhase((prev) => {
      if (prev === 'playing') return 'paused';
      if (prev === 'paused') return 'playing';
      return prev;
    });
  }, []);

  // Keyboard bindings for Lab & Game
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (modeRef.current === 'game') {
          if (gamePhaseRef.current === 'playing') {
            e.preventDefault();
            setGamePhase('paused');
            return;
          }
          if (gamePhaseRef.current === 'paused') {
            e.preventDefault();
            setGamePhase('playing');
            return;
          }
        }
        e.preventDefault();
        onClose();
        return;
      }

      if (modeRef.current === 'lab') {
        if (e.key.toLowerCase() === 'h' && !e.repeat) {
          e.preventDefault();
          setControlsHidden((prev) => !prev);
        }
        return;
      }

      // Game mode controls
      if (gamePhaseRef.current === 'title') {
        if ((e.key === 'Enter' || e.code === 'Space') && !e.repeat) {
          e.preventDefault();
          startMissionRef.current();
        }
        return;
      }

      if (
        (gamePhaseRef.current === 'victory' || gamePhaseRef.current === 'gameover') &&
        (e.key === 'Enter' || e.code === 'Space') &&
        !e.repeat
      ) {
        e.preventDefault();
        startMissionRef.current();
        return;
      }

      if (gamePhaseRef.current === 'playing' && !e.repeat) {
        if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
          e.preventDefault();
          steerCommandRef.current(-1);
        } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
          e.preventDefault();
          steerCommandRef.current(1);
        } else if (
          e.code === 'Space' ||
          e.key === 'ArrowUp' ||
          e.key.toLowerCase() === 'w'
        ) {
          e.preventDefault();
          jumpCommandRef.current();
        } else if (e.key.toLowerCase() === 'p') {
          e.preventDefault();
          setGamePhase('paused');
        }
      } else if (gamePhaseRef.current === 'paused' && !e.repeat) {
        if (e.key.toLowerCase() === 'p') {
          e.preventDefault();
          setGamePhase('playing');
        }
      }
    };

    const handleBlurOrHide = () => {
      if (modeRef.current === 'game' && gamePhaseRef.current === 'playing') {
        setGamePhase('paused');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', handleBlurOrHide);
    document.addEventListener('visibilitychange', handleBlurOrHide);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', handleBlurOrHide);
      document.removeEventListener('visibilitychange', handleBlurOrHide);
    };
  }, [onClose]);

  // Master Three.js Scene & Simulation Setup (Single WebGLRenderer)
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = createStudioRenderer(isSoftwareGl);
    } catch {
      setWebglError(true);
      return;
    }

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('data-testid', 'full-3d-canvas');
    mount.innerHTML = '';
    mount.appendChild(canvas);

    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x16131a);
    scene.fog = new THREE.FogExp2(0x16131a, 0.019);

    const initialAspect = width / height;
    const camera = new THREE.PerspectiveCamera(
      initialAspect < 0.85 ? 60 : 44,
      initialAspect,
      0.1,
      140,
    );
    camera.position.set(3.3, 2.0, 3.5);

    const envTexture = applyStudioEnvironment(renderer, scene);

    // Three-point studio lighting + cool sky / dark plum bounce
    const hemiLight = new THREE.HemisphereLight(0xc2d5ff, 0x1c1522, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff2e6, 2.6);
    keyLight.position.set(6, 9, 6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 36;
      keyLight.shadow.camera.left = -14;
      keyLight.shadow.camera.right = 14;
      keyLight.shadow.camera.top = 14;
      keyLight.shadow.camera.bottom = -14;
      keyLight.shadow.bias = -0.0006;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf4a6bc, 1.35);
    rimLight.position.set(-6, 4, -8);
    scene.add(rimLight);

    // Ground circuit plane
    const floorTex = createGridFloorTexture(renderer);
    floorTex.repeat.set(20, 20);
    const floorGeo = new THREE.PlaneGeometry(160, 160);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.72,
      metalness: 0.24,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    // Illuminated 3-lane track guide rails (visible cleanly in game mode & framing)
    const trackGroup = new THREE.Group();
    const railGeo = new THREE.PlaneGeometry(0.08, 120);
    const railMat = new THREE.MeshBasicMaterial({
      color: 0xc83762,
      transparent: true,
      opacity: 0.42,
    });
    const dividerMat = new THREE.MeshBasicMaterial({
      color: 0xf4a6bc,
      transparent: true,
      opacity: 0.22,
    });
    for (const rx of [-LANE_WIDTH * 1.5, LANE_WIDTH * 1.5]) {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.rotation.x = -Math.PI / 2;
      rail.position.set(rx, 0.012, -45);
      trackGroup.add(rail);
    }
    for (const dx of [-LANE_WIDTH * 0.5, LANE_WIDTH * 0.5]) {
      const div = new THREE.Mesh(railGeo, dividerMat);
      div.rotation.x = -Math.PI / 2;
      div.position.set(dx, 0.01, -45);
      trackGroup.add(div);
    }
    scene.add(trackGroup);

    // Perimeter instanced crystalline pylons (28 instances, non-uniform scale & tint variation)
    const PYLON_COUNT = 28;
    const pylonGeo = new THREE.CylinderGeometry(0.28, 0.48, 3.6, 6);
    const pylonMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.32,
      metalness: 0.68,
    });
    const pylonMesh = new THREE.InstancedMesh(pylonGeo, pylonMat, PYLON_COUNT);
    const pylonData: Array<{
      x: number;
      z: number;
      scaleX: number;
      scaleY: number;
      scaleZ: number;
      rotY: number;
    }> = [];
    const baseColors = [
      new THREE.Color(0x282330),
      new THREE.Color(0x3a2634),
      new THREE.Color(0x6e2b45),
      new THREE.Color(0x221f28),
    ];

    for (let i = 0; i < PYLON_COUNT; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const idx = Math.floor(i / 2);
      const x = side * (6.2 + (idx % 3) * 1.8);
      const z = 14 - idx * 8.2;
      const scaleY = 0.78 + ((i * 37) % 100) / 160;
      const scaleXZ = 0.84 + ((i * 23) % 100) / 280;
      const rotY = (i * 0.7) % Math.PI;
      pylonData.push({ x, z, scaleX: scaleXZ, scaleY, scaleZ: scaleXZ, rotY });

      _scratchEuler.set(0, rotY, 0);
      _scratchQuat.setFromEuler(_scratchEuler);
      _scratchVec.set(x, (3.6 * scaleY) / 2, z);
      _scratchScale.set(scaleXZ, scaleY, scaleXZ);
      _scratchMat.compose(_scratchVec, _scratchQuat, _scratchScale);
      pylonMesh.setMatrixAt(i, _scratchMat);
      pylonMesh.setColorAt(i, baseColors[i % baseColors.length]);
    }
    pylonMesh.instanceMatrix.needsUpdate = true;
    if (pylonMesh.instanceColor) pylonMesh.instanceColor.needsUpdate = true;
    scene.add(pylonMesh);

    // Hero composite rover
    const rover = createRoverModel({
      renderer,
      isSoftwareGl,
      finish: finishRef.current,
      includeContactShadow: true,
    });
    scene.add(rover.group);
    roverRef.current = rover;

    // Pooled InstancedMesh Particle Burst System (96 pre-allocated particles)
    const PARTICLE_POOL_SIZE = 96;
    const particleGeo = new THREE.OctahedronGeometry(0.11, 0);
    const particleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const particleMesh = new THREE.InstancedMesh(
      particleGeo,
      particleMat,
      PARTICLE_POOL_SIZE,
    );
    particleMesh.frustumCulled = false;
    const particlePool: BurstParticle[] = Array.from(
      { length: PARTICLE_POOL_SIZE },
      () => ({
        active: false,
        life: 0,
        maxLife: 0.5,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        scale: 1,
        color: new THREE.Color(0xf4a6bc),
      }),
    );

    const syncParticleMatrices = () => {
      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        const p = particlePool[i];
        if (!p.active) {
          _scratchScale.set(0, 0, 0);
          _scratchMat.compose(_scratchVec.set(0, -50, 0), _scratchQuat.identity(), _scratchScale);
        } else {
          const s = p.scale * Math.max(0.01, 1 - p.life / p.maxLife);
          _scratchEuler.set(p.life * 6, p.life * 4, 0);
          _scratchQuat.setFromEuler(_scratchEuler);
          _scratchScale.set(s, s, s);
          _scratchMat.compose(p.pos, _scratchQuat, _scratchScale);
          particleMesh.setColorAt(i, p.color);
        }
        particleMesh.setMatrixAt(i, _scratchMat);
      }
      particleMesh.instanceMatrix.needsUpdate = true;
      if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;
    };
    syncParticleMatrices();
    scene.add(particleMesh);

    const spawnBurst = (
      originX: number,
      originY: number,
      originZ: number,
      hexColor: number,
      count = 16,
    ) => {
      let spawned = 0;
      for (let i = 0; i < PARTICLE_POOL_SIZE && spawned < count; i++) {
        const p = particlePool[i];
        if (!p.active) {
          p.active = true;
          p.life = 0;
          p.maxLife = 0.42 + Math.random() * 0.28;
          p.pos.set(originX, originY, originZ);
          const angle = (spawned / count) * Math.PI * 2 + Math.random() * 0.4;
          const speed = 2.6 + Math.random() * 4.2;
          p.vel.set(
            Math.cos(angle) * speed,
            2.2 + Math.random() * 3.8,
            Math.sin(angle) * speed,
          );
          p.scale = 0.8 + Math.random() * 0.7;
          p.color.setHex(hexColor);
          spawned++;
        }
      }
    };

    // OrbitControls for Lab Mode
    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0.58, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.2;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.update();

    // Mutable Game Simulation State
    const entities: ActiveTrackEntity[] = [];
    const clearEntities = () => {
      while (entities.length > 0) {
        const item = entities.pop();
        if (item) {
          scene.remove(item.group);
          item.dispose();
        }
      }
    };

    const sim = {
      currentExplode: 0,
      presetAnimating: false,
      presetCamGoal: new THREE.Vector3(3.3, 2.0, 3.5),
      presetTargetGoal: new THREE.Vector3(0, 0.58, 0),
      titleAngle: 0.4,
      lane: 0 as RoverLane,
      roverX: 0,
      roverY: 0,
      roverVy: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      squashY: 1,
      hitFlash: 0,
      hitstopTimer: 0,
      shakeAmount: 0,
      invulnTimer: 0,
      elapsed: 0,
      spawnTimer: 0.45,
      score: 0,
      bestScore: readSavedBestScore(),
      shields: 3,
      combo: 0,
      peakCombo: 0,
      nodesCollected: 0,
      sector: 1,
      hudSyncAccum: 0,
    };

    const pushHudStats = () => {
      setHudStats({
        score: Math.floor(sim.score),
        bestScore: Math.floor(sim.bestScore),
        shields: sim.shields,
        combo: sim.combo,
        multiplier: computeComboMultiplier(sim.combo),
        sector: sim.sector,
        nodesCollected: sim.nodesCollected,
        peakCombo: sim.peakCombo,
      });
    };

    const spawnTrackSlice = () => {
      const lanes: RoverLane[] = [-1, 0, 1];
      // Shuffle lanes deterministically-ish with Math.random
      for (let i = lanes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
      }

      // Always leave at least 1 lane completely open; spawn 1-2 hazards in higher sectors
      const hazardCount = sim.sector >= 2 && Math.random() > 0.48 ? 2 : 1;
      for (let i = 0; i < hazardCount; i++) {
        const lane = lanes[i];
        const hazard = createHazardBarrierModel();
        hazard.group.position.set(laneToWorldX(lane), 0, -76);
        scene.add(hazard.group);
        entities.push({
          kind: 'hazard',
          lane,
          z: -76,
          passed: false,
          group: hazard.group,
          beamMat: hazard.beamMat,
          dispose: hazard.dispose,
        });
      }

      // Place a Data Node in the safe lane (75% chance)
      if (Math.random() < 0.8) {
        const safeLane = lanes[hazardCount];
        const node = createDataNodeModel();
        node.group.position.set(laneToWorldX(safeLane), 0, -76);
        scene.add(node.group);
        entities.push({
          kind: 'node',
          lane: safeLane,
          z: -76,
          passed: false,
          group: node.group,
          ringA: node.ringA,
          ringB: node.ringB,
          dispose: node.dispose,
        });
      }
    };

    const startMission = () => {
      clearEntities();
      sim.lane = 0;
      sim.roverX = 0;
      sim.roverY = 0;
      sim.roverVy = 0;
      sim.coyoteTimer = 0.1;
      sim.jumpBufferTimer = 0;
      sim.squashY = 1;
      sim.hitFlash = 0;
      sim.hitstopTimer = 0;
      sim.shakeAmount = 0;
      sim.invulnTimer = 0;
      sim.elapsed = 0;
      sim.spawnTimer = 0.35;
      sim.score = 0;
      sim.shields = 3;
      sim.combo = 0;
      sim.peakCombo = 0;
      sim.nodesCollected = 0;
      sim.sector = 1;
      sim.hudSyncAccum = 0;

      rover.group.position.set(0, 0, 2);
      rover.group.rotation.set(0, 0, 0);
      rover.bodyPivot.rotation.set(0, 0, 0);
      rover.bodyPivot.scale.set(1, 1, 1);
      rover.setHitFlash(0);
      for (const p of rover.explodeParts) {
        p.object.position.copy(p.base);
      }

      // Seed 2 initial slices ahead so track feels alive immediately
      const introNode = createDataNodeModel();
      introNode.group.position.set(0, 0, -26);
      scene.add(introNode.group);
      entities.push({
        kind: 'node',
        lane: 0,
        z: -26,
        passed: false,
        group: introNode.group,
        ringA: introNode.ringA,
        ringB: introNode.ringB,
        dispose: introNode.dispose,
      });

      const introHazard = createHazardBarrierModel();
      introHazard.group.position.set(laneToWorldX(1), 0, -44);
      scene.add(introHazard.group);
      entities.push({
        kind: 'hazard',
        lane: 1,
        z: -44,
        passed: false,
        group: introHazard.group,
        beamMat: introHazard.beamMat,
        dispose: introHazard.dispose,
      });

      pushHudStats();
      setGamePhase('playing');
    };
    startMissionRef.current = startMission;

    steerCommandRef.current = (delta: -1 | 1) => {
      if (modeRef.current !== 'game' || gamePhaseRef.current !== 'playing') return;
      sim.lane = clampLane(sim.lane + delta);
    };

    jumpCommandRef.current = () => {
      if (modeRef.current !== 'game' || gamePhaseRef.current !== 'playing') return;
      sim.jumpBufferTimer = 0.14;
    };

    // Frame Loop + On-demand Lab Coalescing
    const rafIdRef = { current: 0 };
    const swScheduleRef = { current: 0 };
    let renderQueued = false;
    let isDrawing = false;
    let needsAnother = false;
    let lastTime = performance.now();

    const stepSimulation = (dt: number) => {
      const activeMode = modeRef.current;

      // Update pooled particles in every mode
      let particlesNeedSync = false;
      for (const p of particlePool) {
        if (!p.active) continue;
        particlesNeedSync = true;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
        } else {
          p.vel.y -= 11 * dt;
          p.pos.addScaledVector(p.vel, dt);
        }
      }
      if (particlesNeedSync) {
        syncParticleMatrices();
      }

      // Lab Mode Logic
      if (activeMode === 'lab') {
        clearEntities();
        trackGroup.visible = false;
        controls.enabled = true;

        rover.group.position.set(0, 0, 0);
        rover.group.rotation.set(0, -0.35, 0);
        rover.bodyPivot.rotation.set(0, 0, 0);
        rover.bodyPivot.scale.set(1, 1, 1);
        rover.setHitFlash(0);

        if (presetTriggerRef.current) {
          const preset = CAMERA_PRESETS[presetTriggerRef.current];
          sim.presetCamGoal.set(...preset.pos);
          sim.presetTargetGoal.set(...preset.target);
          sim.presetAnimating = true;
          presetTriggerRef.current = null;
        }

        const camDamp = isSoftwareGl ? 15 : 7;
        const explodeDamp = isSoftwareGl ? 18 : 9;

        if (sim.presetAnimating) {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            sim.presetCamGoal.x,
            camDamp,
            dt,
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            sim.presetCamGoal.y,
            camDamp,
            dt,
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            sim.presetCamGoal.z,
            camDamp,
            dt,
          );
          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            sim.presetTargetGoal.x,
            camDamp + 1,
            dt,
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            sim.presetTargetGoal.y,
            camDamp + 1,
            dt,
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            sim.presetTargetGoal.z,
            camDamp + 1,
            dt,
          );
          if (
            camera.position.distanceTo(sim.presetCamGoal) < 0.03 &&
            controls.target.distanceTo(sim.presetTargetGoal) < 0.03
          ) {
            camera.position.copy(sim.presetCamGoal);
            controls.target.copy(sim.presetTargetGoal);
            sim.presetAnimating = false;
          }
        }

        sim.currentExplode = THREE.MathUtils.damp(
          sim.currentExplode,
          explodeTargetRef.current,
          explodeDamp,
          dt,
        );
        if (Math.abs(sim.currentExplode - explodeTargetRef.current) < 0.005) {
          sim.currentExplode = explodeTargetRef.current;
        }
        for (const part of rover.explodeParts) {
          part.object.position
            .copy(part.base)
            .addScaledVector(part.offset, sim.currentExplode);
        }

        rover.coreMesh.rotation.y += dt * 0.9;
        controls.update();
        return;
      }

      // Game Mode Logic
      trackGroup.visible = true;
      controls.enabled = false;
      const phase = gamePhaseRef.current;

      if (phase === 'title') {
        clearEntities();
        sim.titleAngle += dt * 0.28;
        rover.group.position.set(0, 0, 2);
        rover.group.rotation.set(0, 0, 0);
        rover.bodyPivot.rotation.set(0, 0, 0);
        rover.bodyPivot.scale.set(1, 1, 1);
        rover.coreMesh.rotation.y += dt * 1.1;

        const camRadius = 5.4;
        _scratchCamPos.set(
          Math.sin(sim.titleAngle) * camRadius,
          2.45 + Math.sin(sim.titleAngle * 0.7) * 0.25,
          2 + Math.cos(sim.titleAngle) * camRadius,
        );
        camera.position.copy(_scratchCamPos);
        _scratchTarget.set(0, 0.72, 1.5);
        camera.lookAt(_scratchTarget);
        return;
      }

      // Paused, Victory, or Game Over: freeze gameplay motion, settle camera gently
      if (phase !== 'playing') {
        _scratchCamPos.set(sim.roverX * 0.55, 3.3, 8.2);
        camera.position.lerp(_scratchCamPos, 0.12);
        _scratchTarget.set(sim.roverX * 0.45, 0.85, -3.5);
        camera.lookAt(_scratchTarget);
        return;
      }

      // Hitstop freeze
      if (sim.hitstopTimer > 0) {
        sim.hitstopTimer = Math.max(0, sim.hitstopTimer - dt);
        sim.shakeAmount = Math.max(0, sim.shakeAmount - dt * 1.6);
        camera.position.set(
          sim.roverX * 0.52 + (Math.random() - 0.5) * sim.shakeAmount,
          3.2 + (Math.random() - 0.5) * sim.shakeAmount,
          8.1,
        );
        _scratchTarget.set(sim.roverX * 0.45, 0.85, -4);
        camera.lookAt(_scratchTarget);
        return;
      }

      // Active Playing Step
      sim.elapsed += dt;
      sim.invulnTimer = Math.max(0, sim.invulnTimer - dt);
      sim.hitFlash = Math.max(0, sim.hitFlash - dt * 4.5);
      sim.shakeAmount = Math.max(0, sim.shakeAmount - dt * 1.8);
      rover.setHitFlash(sim.hitFlash);

      const speed = computeTrackSpeed(sim.elapsed, sim.sector);
      floorTex.offset.y = (floorTex.offset.y - (speed * dt) / 10) % 1;

      // Scroll perimeter pylons continuously toward +Z for true forward velocity cue
      for (let i = 0; i < PYLON_COUNT; i++) {
        const py = pylonData[i];
        py.z += speed * dt;
        if (py.z > 22) {
          py.z -= 114;
        }
        _scratchEuler.set(0, py.rotY, 0);
        _scratchQuat.setFromEuler(_scratchEuler);
        _scratchVec.set(py.x, (3.6 * py.scaleY) / 2, py.z);
        _scratchScale.set(py.scaleX, py.scaleY, py.scaleZ);
        _scratchMat.compose(_scratchVec, _scratchQuat, _scratchScale);
        pylonMesh.setMatrixAt(i, _scratchMat);
      }
      pylonMesh.instanceMatrix.needsUpdate = true;

      // Lateral steering + roll lean
      const targetX = laneToWorldX(sim.lane);
      sim.roverX = THREE.MathUtils.damp(sim.roverX, targetX, 15, dt);
      const steerDelta = targetX - sim.roverX;
      rover.bodyPivot.rotation.z = THREE.MathUtils.damp(
        rover.bodyPivot.rotation.z,
        -steerDelta * 0.14,
        14,
        dt,
      );

      // Jump buffer + coyote time + gravity
      if (sim.roverY <= 0.001) {
        sim.coyoteTimer = 0.1;
      } else {
        sim.coyoteTimer = Math.max(0, sim.coyoteTimer - dt);
      }
      sim.jumpBufferTimer = Math.max(0, sim.jumpBufferTimer - dt);

      if (sim.jumpBufferTimer > 0 && sim.coyoteTimer > 0) {
        sim.roverVy = 11.4;
        sim.coyoteTimer = 0;
        sim.jumpBufferTimer = 0;
        sim.squashY = 1.18;
        soundSynth.playJump();
        spawnBurst(sim.roverX, 0.28, 2.5, 0xf4a6bc, 8);
      }

      const wasAirborne = sim.roverY > 0.01;
      sim.roverVy -= 30 * dt;
      sim.roverY += sim.roverVy * dt;
      if (sim.roverY <= 0) {
        if (wasAirborne && sim.roverVy < -4) {
          sim.squashY = 0.82;
        }
        sim.roverY = 0;
        sim.roverVy = 0;
      }

      sim.squashY = THREE.MathUtils.damp(sim.squashY, 1.0, 14, dt);
      const inverseXZ = 1 / Math.sqrt(sim.squashY);
      rover.bodyPivot.scale.set(inverseXZ, sim.squashY, inverseXZ);
      rover.group.position.set(sim.roverX, sim.roverY, 2);

      // Spin wheels & core
      for (const w of rover.wheels) {
        w.rotation.x -= speed * dt * 0.88;
      }
      rover.coreMesh.rotation.y += dt * (2.2 + sim.sector * 0.6);

      // Spawn new slices
      sim.spawnTimer -= dt;
      if (sim.spawnTimer <= 0) {
        spawnTrackSlice();
        const minGap = Math.max(0.55, 1.12 - sim.sector * 0.16);
        sim.spawnTimer = minGap + Math.random() * 0.25;
      }

      // Advance entities & test collisions
      for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities[i];
        ent.z += speed * dt;
        ent.group.position.z = ent.z;

        if (ent.kind === 'node') {
          if (ent.ringA) ent.ringA.rotation.z += dt * 2.4;
          if (ent.ringB) ent.ringB.rotation.x += dt * 2.1;
          ent.group.position.y = Math.sin(sim.elapsed * 4 + i) * 0.12;

          if (
            !ent.passed &&
            checkEntityOverlap(
              sim.roverX,
              sim.roverY + 0.5,
              2,
              ent.group.position.x,
              0.65,
              ent.z,
              1.05,
              1.15,
              1.1,
            )
          ) {
            ent.passed = true;
            sim.combo += 1;
            sim.peakCombo = Math.max(sim.peakCombo, sim.combo);
            sim.nodesCollected += 1;
            const mult = computeComboMultiplier(sim.combo);
            sim.score += 100 * mult;
            if (sim.combo % 6 === 0) {
              soundSynth.playOvercharge();
            } else {
              soundSynth.playPickup(sim.combo);
            }
            spawnBurst(ent.group.position.x, 0.7, ent.z, 0xf4a6bc, 16);
            scene.remove(ent.group);
            ent.dispose();
            entities.splice(i, 1);
            continue;
          }
        } else if (ent.kind === 'hazard') {
          // Hazard laser beam windup telegraph pulse
          if (ent.beamMat) {
            ent.beamMat.emissiveIntensity =
              1.55 + Math.sin(sim.elapsed * 16 + i) * 0.75;
          }

          if (
            !ent.passed &&
            sim.invulnTimer <= 0 &&
            sim.roverY < 0.88 &&
            checkEntityOverlap(
              sim.roverX,
              sim.roverY + 0.4,
              2,
              ent.group.position.x,
              0.5,
              ent.z,
              0.92,
              0.72,
              0.92,
            )
          ) {
            ent.passed = true;
            sim.shields -= 1;
            sim.combo = 0;
            sim.hitFlash = 1.0;
            sim.hitstopTimer = 0.045;
            sim.shakeAmount = 0.42;
            sim.invulnTimer = 0.85;
            soundSynth.playHit();
            spawnBurst(sim.roverX, 0.65, 2, 0xe11d48, 22);

            if (sim.shields <= 0) {
              if (sim.score > sim.bestScore) {
                sim.bestScore = Math.floor(sim.score);
                writeSavedBestScore(sim.bestScore);
              }
              pushHudStats();
              setGamePhase('gameover');
              return;
            }
          }
        }

        if (ent.z > 10) {
          scene.remove(ent.group);
          ent.dispose();
          entities.splice(i, 1);
        }
      }

      // Passive distance score + sector progression + victory check
      sim.score += speed * dt * 2.1;
      sim.sector = computeSectorForScore(sim.score);
      if (sim.score > sim.bestScore) {
        sim.bestScore = Math.floor(sim.score);
        writeSavedBestScore(sim.bestScore);
      }

      if (sim.score >= SECTOR_TARGET_SCORES[2]) {
        sim.score = SECTOR_TARGET_SCORES[2];
        sim.bestScore = Math.max(sim.bestScore, SECTOR_TARGET_SCORES[2]);
        writeSavedBestScore(sim.bestScore);
        soundSynth.playVictory();
        spawnBurst(sim.roverX, 1.1, 2, 0xfadce4, 30);
        pushHudStats();
        setGamePhase('victory');
        return;
      }

      // Chase camera with subtle speed lean, portrait lane framing & decay shake
      const shakeX = (Math.random() - 0.5) * sim.shakeAmount;
      const shakeY = (Math.random() - 0.5) * sim.shakeAmount;
      const chaseTrackFactor = camera.aspect < 0.85 ? 0.84 : 0.55;
      camera.position.set(
        THREE.MathUtils.damp(camera.position.x, sim.roverX * chaseTrackFactor, 8, dt) +
          shakeX,
        THREE.MathUtils.damp(camera.position.y, 3.15 + sim.roverY * 0.35, 8, dt) +
          shakeY,
        camera.aspect < 0.85 ? 8.8 : 8.1,
      );
      _scratchTarget.set(
        sim.roverX * (camera.aspect < 0.85 ? 0.72 : 0.42),
        0.85 + sim.roverY * 0.2,
        -4.5,
      );
      camera.lookAt(_scratchTarget);

      sim.hudSyncAccum += dt;
      if (sim.hudSyncAccum >= 0.08) {
        sim.hudSyncAccum = 0;
        pushHudStats();
      }
    };

    const needsLabAnimation = () =>
      modeRef.current === 'lab' &&
      (sim.presetAnimating ||
        Math.abs(sim.currentExplode - explodeTargetRef.current) > 0.002 ||
        particlePool.some((p) => p.active));

    const drawSoftwareFrame = () => {
      if (disposed) return;
      if (isDrawing) {
        needsAnother = true;
        return;
      }
      isDrawing = true;
      renderQueued = false;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      stepSimulation(dt);
      renderer.render(scene, camera);

      afterDraw(renderer, swScheduleRef, () => {
        isDrawing = false;
        if (disposed) return;
        if (modeRef.current === 'game' || needsLabAnimation() || needsAnother) {
          needsAnother = false;
          drawSoftwareFrame();
        }
      });
    };

    const tickHardware = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      stepSimulation(dt);
      renderer.render(scene, camera);
      rafIdRef.current = window.requestAnimationFrame(tickHardware);
    };

    const requestRender = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        if (!renderQueued && !isDrawing) {
          renderQueued = true;
          drawSoftwareFrame();
        } else {
          needsAnother = true;
        }
      }
    };
    requestRenderRef.current = requestRender;

    const handleControlChange = () => {
      if (isSoftwareGl && modeRef.current === 'lab') {
        requestRender();
      }
    };
    controls.addEventListener('change', handleControlChange);

    if (isSoftwareGl) {
      drawSoftwareFrame();
    } else {
      rafIdRef.current = window.requestAnimationFrame(tickHardware);
    }

    const handleResize = () => {
      if (disposed || !mount) return;
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = aspect < 0.85 ? 60 : 44;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    return () => {
      disposed = true;
      roverRef.current = null;
      requestRenderRef.current = () => {};
      window.cancelAnimationFrame(rafIdRef.current);
      window.clearTimeout(swScheduleRef.current);
      resizeObserver.disconnect();
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      clearEntities();
      rover.dispose();
      floorTex.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      railGeo.dispose();
      railMat.dispose();
      dividerMat.dispose();
      pylonGeo.dispose();
      pylonMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      envTexture.dispose();
      renderer.dispose();
      mount.innerHTML = '';
    };
  }, []);

  const sectorProgress = Math.min(
    100,
    Math.round((hudStats.score / SECTOR_TARGET_SCORES[2]) * 100),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        mode === 'lab'
          ? 'Build a Brain 3D Robotics Hardware Lab'
          : 'Rover Dash 3D Arcade Game'
      }
      className="fixed inset-0 z-50 h-screen w-screen overflow-hidden bg-[#16131A] text-white select-none"
    >
      {/* Isolated Empty WebGL Mount */}
      {webglError ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="font-display text-2xl font-bold">WebGL Context Unavailable</p>
          <p className="max-w-md text-sm text-[#D4C9C5]">
            Your browser could not initialize hardware or software WebGL for the 3D scene.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#C83762] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to Portfolio
          </button>
        </div>
      ) : (
        <div
          ref={mountRef}
          className={`h-full w-full ${mode === 'lab' ? 'cursor-grab active:cursor-grabbing' : ''}`}
        />
      )}

      {/* ==================== LAB MODE OVERLAY ==================== */}
      {mode === 'lab' && (
        <>
          {/* Minimal Top Bar */}
          <div className="pointer-events-none absolute top-4 right-4 left-4 flex items-center justify-between gap-3">
            <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-white/12 bg-[#16131A]/92 px-3.5 py-2">
              <Box className="h-4 w-4 text-[#F4A6BC]" aria-hidden="true" />
              <span className="font-display text-sm font-bold tracking-tight">
                Build a Brain · 3D Lab
              </span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundSynth.playClick();
                  onModeChange('game');
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#C83762] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#AD2951] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Play Rover Dash 3D</span>
              </button>

              <button
                type="button"
                onClick={() => setControlsHidden((prev) => !prev)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#16131A]/92 px-3 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-[#F4A6BC] hover:text-white"
              >
                {controlsHidden ? (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Show Controls (H)</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Hide Controls (H)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Back to Portfolio"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#16131A]/92 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#F4A6BC] hover:text-[#F4A6BC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Exit</span>
              </button>
            </div>
          </div>

          {/* Compact Collapsible Bottom Dock */}
          {!controlsHidden && (
            <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex justify-center">
              <div className="pointer-events-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-[#16131A]/94 px-4 py-3 shadow-2xl">
                {/* Camera Presets */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    View
                  </span>
                  {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => {
                    const active = cameraPreset === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleSelectPreset(key)}
                        aria-pressed={active}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#C83762] text-white'
                            : 'bg-white/8 text-[#D4D4D8] hover:bg-white/14'
                        }`}
                      >
                        {CAMERA_PRESETS[key].label}
                      </button>
                    );
                  })}
                </div>

                {/* Finish Swatches */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Finish
                  </span>
                  {FINISH_SWATCHES.map((swatch) => {
                    const active = finish === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => {
                          soundSynth.playClick();
                          setFinish(swatch.id);
                        }}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#F4A6BC] bg-white/12 text-white'
                            : 'border-white/10 bg-transparent text-[#D4D4D8] hover:border-white/25'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-3 w-3 rounded-full border border-white/25"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <span>{swatch.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Exploded Assembly Slider */}
                <label className="flex min-w-[175px] flex-1 items-center gap-3 sm:flex-initial">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA] whitespace-nowrap">
                    Explode
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={explodePercent}
                    aria-label="Exploded view assembly slider"
                    onChange={(e) => setExplodePercent(Number(e.target.value))}
                    className="h-1.5 w-full accent-[#C83762] cursor-pointer"
                  />
                  <span className="w-9 text-right text-xs font-semibold tabular-nums text-[#F4A6BC]">
                    {explodePercent}%
                  </span>
                </label>
              </div>
            </div>
          )}
        </>
      )}

      {/* ==================== GAME MODE: TITLE SCREEN ==================== */}
      {mode === 'game' && gamePhase === 'title' && (
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 sm:p-8">
          {/* Top Slim Bar */}
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-lg border border-white/12 bg-[#16131A]/90 px-3 py-1.5 text-xs font-semibold tracking-wider text-[#F4A6BC] uppercase">
              Autonomous Robotics Arcade
            </span>
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#16131A]/90 text-white hover:border-[#F4A6BC]"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundSynth.playClick();
                  onModeChange('lab');
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#16131A]/90 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#F4A6BC]"
              >
                <Box className="h-3.5 w-3.5 text-[#F4A6BC]" aria-hidden="true" />
                <span>3D Lab</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Back to Portfolio"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#16131A]/90 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#F4A6BC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Exit</span>
              </button>
            </div>
          </div>

          {/* Center-Bottom Title Lockup + Single Primary CTA */}
          <div className="mx-auto flex max-w-xl flex-col items-center text-center">
            <svg
              viewBox="0 0 460 110"
              className="h-auto w-full max-w-[400px]"
              aria-label="ROVER DASH 3D"
            >
              <defs>
                <linearGradient id="roverTitleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="65%" stopColor="#FADCE4" />
                  <stop offset="100%" stopColor="#C83762" />
                </linearGradient>
              </defs>
              <path
                d="M42 20 H148 L162 32 H418"
                fill="none"
                stroke="#C83762"
                strokeOpacity="0.65"
                strokeWidth="2"
              />
              <circle cx="42" cy="20" r="3.5" fill="#F4A6BC" />
              <text
                x="230"
                y="74"
                textAnchor="middle"
                fill="url(#roverTitleGrad)"
                fontFamily="system-ui, sans-serif"
                fontWeight="900"
                fontSize="44"
                letterSpacing="3"
              >
                ROVER DASH
              </text>
              <text
                x="230"
                y="98"
                textAnchor="middle"
                fill="#F4A6BC"
                fontFamily="system-ui, sans-serif"
                fontWeight="700"
                fontSize="13"
                letterSpacing="7"
              >
                SECTOR RUN · 3D
              </text>
            </svg>

            <div className="pointer-events-auto mt-4">
              <button
                type="button"
                onClick={handleStartOrRestartGame}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-2xl bg-[#C83762] px-7 py-3 text-base font-bold text-white shadow-[0_14px_34px_-8px_rgba(200,55,98,0.8)] transition-transform hover:scale-[1.03] hover:bg-[#AD2951] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Start Mission</span>
              </button>
            </div>

            <p className="mt-4 text-xs font-medium tracking-wide text-[#D4C9C5]">
              A / D or ← / → Steer · Space / W Boost Jump · P / Esc Pause
            </p>
          </div>
        </div>
      )}

      {/* ==================== GAME MODE: PLAYING HUD (>=85% UNOBSTRUCTED) ==================== */}
      {mode === 'game' && gamePhase === 'playing' && (
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 sm:p-6">
          {/* Top Perimeter HUD */}
          <div className="flex items-start justify-between gap-2 sm:gap-4">
            {/* Score & Sector Box */}
            <div className="rounded-xl border border-white/12 bg-[#16131A]/90 px-2.5 py-2 sm:rounded-2xl sm:px-4 sm:py-2.5">
              <div className="flex items-baseline gap-2.5 sm:gap-4">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-[#A1A1AA] sm:text-[10px]">
                    Score
                  </p>
                  <p
                    data-testid="game-hud-score"
                    className="font-display text-lg font-extrabold tabular-nums text-white sm:text-2xl"
                  >
                    {hudStats.score.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-[#A1A1AA] sm:text-[10px]">
                    Combo
                  </p>
                  <p className="font-display text-sm font-bold tabular-nums text-[#F4A6BC] sm:text-lg">
                    x{hudStats.multiplier}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-[#A1A1AA] sm:text-[10px]">
                    Sector
                  </p>
                  <p className="font-display text-sm font-bold tabular-nums text-white sm:text-lg">
                    {hudStats.sector}/3
                  </p>
                </div>
              </div>
              <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-white/10 sm:mt-2 sm:w-44">
                <div
                  className="h-full rounded-full bg-[#C83762] transition-all duration-150"
                  style={{ width: `${sectorProgress}%` }}
                />
              </div>
            </div>

            {/* Shields & Audio/Pause Controls */}
            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
              <div
                aria-label={`${hudStats.shields} shields remaining`}
                className="flex items-center gap-1 rounded-xl border border-white/12 bg-[#16131A]/90 px-2 py-1.5 sm:gap-1.5 sm:px-3 sm:py-2"
              >
                {[0, 1, 2].map((idx) => (
                  <Shield
                    key={idx}
                    className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
                      idx < hudStats.shields
                        ? 'fill-[#C83762] text-[#F4A6BC]'
                        : 'text-white/20'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/12 bg-[#16131A]/90 text-white hover:border-[#F4A6BC] sm:h-10 sm:w-10"
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={handleTogglePause}
                aria-label="Pause game"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/12 bg-[#16131A]/90 text-white hover:border-[#F4A6BC] sm:h-10 sm:w-10"
              >
                <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Touch Controls on Mobile Viewports */}
          <div className="pointer-events-auto flex items-center justify-between gap-3 md:hidden">
            <button
              type="button"
              aria-label="Steer Left"
              onClick={() => steerCommandRef.current(-1)}
              className="flex h-14 w-20 items-center justify-center rounded-2xl border border-white/15 bg-[#16131A]/90 text-white active:bg-[#C83762]"
            >
              <ArrowLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Boost Jump"
              onClick={() => jumpCommandRef.current()}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#C83762]/95 font-bold text-white active:bg-[#AD2951]"
            >
              <ArrowUp className="h-5 w-5" aria-hidden="true" />
              <span>JUMP</span>
            </button>
            <button
              type="button"
              aria-label="Steer Right"
              onClick={() => steerCommandRef.current(1)}
              className="flex h-14 w-20 items-center justify-center rounded-2xl border border-white/15 bg-[#16131A]/90 text-white active:bg-[#C83762]"
            >
              <ArrowRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* ==================== PAUSE / VICTORY / GAME OVER MODAL ==================== */}
      {mode === 'game' &&
        (gamePhase === 'paused' ||
          gamePhase === 'victory' ||
          gamePhase === 'gameover') && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#100E13]/75 p-4">
            <div className="w-full max-w-md rounded-3xl border border-white/12 bg-[#1B1820]/96 p-7 text-center shadow-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F4A6BC]">
                {gamePhase === 'paused'
                  ? 'Telemetry Paused'
                  : gamePhase === 'victory'
                    ? 'Sector 3 Complete'
                    : 'Shields Depleted'}
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-white">
                {gamePhase === 'paused'
                  ? 'Mission Paused'
                  : gamePhase === 'victory'
                    ? 'Mission Accomplished!'
                    : 'Run Ended'}
              </h2>

              <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-[#141218] p-4 text-left">
                <div>
                  <p className="text-[11px] font-medium text-[#A1A1AA]">Score</p>
                  <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-white">
                    {hudStats.score.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[#A1A1AA]">Best Run</p>
                  <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-[#F4A6BC]">
                    {hudStats.bestScore.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[#A1A1AA]">Nodes</p>
                  <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-white">
                    {hudStats.nodesCollected}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[#A1A1AA]">Peak Combo</p>
                  <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-white">
                    {hudStats.peakCombo}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                {gamePhase === 'paused' && (
                  <button
                    type="button"
                    onClick={handleResumeGame}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#C83762] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#AD2951]"
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>Resume Mission</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleStartOrRestartGame}
                  className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
                    gamePhase === 'paused'
                      ? 'border border-white/15 bg-white/8 text-white hover:border-[#F4A6BC]'
                      : 'bg-[#C83762] text-white hover:bg-[#AD2951]'
                  }`}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{gamePhase === 'paused' ? 'Restart Run' : 'Play Again'}</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundSynth.playClick();
                      onModeChange('lab');
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/6 px-3 py-2 text-xs font-semibold text-white hover:border-[#F4A6BC]"
                  >
                    <Box className="h-3.5 w-3.5 text-[#F4A6BC]" aria-hidden="true" />
                    <span>Inspect 3D Lab</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/6 px-3 py-2 text-xs font-semibold text-[#D4D4D8] hover:border-white/35 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Portfolio</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}
