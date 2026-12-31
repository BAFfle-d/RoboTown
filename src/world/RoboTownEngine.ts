import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildMemoryOrb,
  buildPlayerPip,
  buildResident,
  type AnimatedActor,
  type PlayerActor,
} from './builders/characterBuilder';
import { buildRoboTownEnvironment, type EnvHandles } from './builders/envBuilder';
import { soundFx } from './audio';
import { createProceduralTextures, type ProceduralTextures } from './textures';
import type {
  BotFamily,
  DistrictId,
  DuckyDockSpec,
  GameMode,
  HudSnapshot,
  TimeOfDay,
  ToastMessage,
  Vec2,
} from './types';
import {
  DISTRICTS,
  DUCKY_DOCKS,
  LIGHTING_PRESETS,
  MEMORIES,
  OBSTACLES,
  PLAYER_RADIUS,
  RESIDENTS,
  TRAIN_STATIONS,
} from './worldData';
import {
  clampToPlayableArea,
  duckyRoute,
  earnedTier,
  getCurrentDistrict,
  getJob,
  getNearestInteractable,
  groundHeightAt,
  isSanctuaryComplete,
  nextTrainStop,
  normalizeAngleDiff,
  pathLength,
  resolveObstacleCollision,
  samplePath,
  trainDestinationsFrom,
} from './worldLogic';

/** Panels the engine asks the React layer to open. */
export type PanelRequest =
  | { kind: 'train'; from: DistrictId; destinations: DistrictId[] }
  | { kind: 'ducky'; fromDock: string }
  | { kind: 'recruiter' };

const TRAIN_RIDE_SECONDS = 1.4;
const DUCKY_SPEED = 13;

interface ParticleState {
  active: boolean;
  life: number;
  maxLife: number;
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
  colorHex: number;
}

const MAX_PARTICLES = 64;
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _mat = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scaleVec = new THREE.Vector3();
const _color = new THREE.Color();

export class RoboTownEngine {
  private container: HTMLElement;
  private onHudUpdate: (snap: HudSnapshot) => void;
  private onOpenStoryTab?: (tab: 'tater-story' | 'vet-story') => void;
  private onOpenPanel?: (panel: PanelRequest) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: ProceduralTextures;
  private env!: EnvHandles;
  private isSoftwareGl = false;

  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;

  private pip!: PlayerActor;
  private residents: AnimatedActor[] = [];
  private memoryOrbs: Map<string, THREE.Group> = new Map();
  private extraDuckies: AnimatedActor[] = [];
  /** The RoboDucky currently waiting at each landing (keyed by dock id). */
  private dockDuckies = new Map<string, AnimatedActor>();

  private particleMesh!: THREE.InstancedMesh;
  private particles: ParticleState[] = [];
  private particleCursor = 0;

  private frameId = 0;
  private destroyed = false;
  private lastTime = 0;
  private elapsed = 0;
  private lastHudPush = 0;
  private toastCounter = 0;

  // Game & player state
  private mode: GameMode = 'title';
  private timeOfDay: TimeOfDay = 'morning';
  private playerX = 0;
  private playerZ = 14;
  private playerY = 0.2;
  private playerVy = 0;
  private playerYaw = Math.PI;
  private walkDist = 0;
  private grounded = true;
  private coyoteTimer = 0;
  private squashY = 1;

  // Camera orbit state
  private camYaw = 0;
  private camPitch = 0.34;
  private camDist = 13.5;
  private isDragging = false;
  private dragPointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;
  // Active canvas pointers (for two-finger pinch zoom on phones/tablets)
  private activePointers = new Map<number, { x: number; y: number }>();
  private pinchStartDist = 0;
  private pinchStartCamDist = 0;
  private camPosCur = new THREE.Vector3(0, 12, 32);
  private camLookCur = new THREE.Vector3(0, 3, -6);

  // Progress
  private greetedIds = new Set<string>();
  private collectedMemoryIds = new Set<string>();
  private activeToast: ToastMessage | null = null;
  private toastTimer = 0;

  // Job (set only by Cogsworth the robo-recruiter)
  private jobFamily: BotFamily = 'explorer';
  private jobTier: 1 | 2 | 3 = 1;

  // Travel
  private riding: 'none' | 'train' | 'ducky' = 'none';
  private trainTimer = 0;
  private trainDest: DistrictId = 'plaza';
  private trainFinalGoal: DistrictId = 'plaza';
  private trainMoved = false;
  private duckyPath: Vec2[] = [];
  private duckyS = 0;
  private duckyLen = 0;
  private duckyFrom: DuckyDockSpec | null = null;
  private duckyTo: DuckyDockSpec | null = null;
  private duckyActor: AnimatedActor | null = null;

  // Inputs
  private keys = new Set<string>();
  private pendingJump = false;
  // On-screen joystick input (-1..1). y < 0 means forward.
  private virtualMoveX = 0;
  private virtualMoveY = 0;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snap: HudSnapshot) => void,
    initialMode: GameMode = 'title',
    onOpenStoryTab?: (tab: 'tater-story' | 'vet-story') => void,
    onOpenPanel?: (panel: PanelRequest) => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.mode = initialMode;
    this.onOpenStoryTab = onOpenStoryTab;
    this.onOpenPanel = onOpenPanel;

    this.initScene();
    this.attachEvents();
    this.applyLighting(this.timeOfDay, true);
    this.pushHud(true);

    this.lastTime = performance.now();
    this.tick();
  }

  private detectSoftwareGl(): boolean {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private initScene() {
    this.isSoftwareGl = this.detectSoftwareGl();

    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xd6efe9, 0.0085);

    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.4, 340);

    // Mandatory studio environment map for PBR reflections (softened so colors stay rich)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.32;
    pmrem.dispose();

    // 3-point warm/cool lighting rig (1 shadow caster)
    this.hemiLight = new THREE.HemisphereLight(0x9cd6f7, 0x6a9d5e, 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff5dc, 2.1);
    this.sunLight.position.set(38, 52, 26);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 140;
    const d = 50;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0006;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(0xfff1cf, 0.5);
    this.rimLight.position.set(-34, 24, -32);
    this.scene.add(this.rimLight);

    // Procedural textures & environment
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.env = buildRoboTownEnvironment(this.scene, this.textures);

    // Player character Pip
    this.pip = buildPlayerPip(this.textures.shadowDisc);
    this.playerY = groundHeightAt(this.playerX, this.playerZ);
    this.pip.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.pip.root.rotation.y = this.playerYaw;
    this.scene.add(this.pip.root);

    // 8 Interactive Residents
    for (const spec of RESIDENTS) {
      const actor = buildResident(spec, this.textures.shadowDisc);
      actor.baseY = spec.isAquatic ? 0.06 : groundHeightAt(spec.pos.x, spec.pos.z);
      actor.root.position.y = actor.baseY;
      this.scene.add(actor.root);
      this.residents.push(actor);
    }

    // 2 extra ambient RoboDuckies gliding across Great Lakes cove
    for (let i = 0; i < 2; i++) {
      const duckSpec = {
        ...RESIDENTS.find((r) => r.id === 'quackers')!,
        id: `ambient-duck-${i}`,
        orbitRadius: 9.5 + i * 3.2,
        orbitSpeed: 0.24 + i * 0.08,
        pos: { x: 24 + i * 5, z: 42 - i * 4 },
      };
      const duck = buildResident(duckSpec, this.textures.shadowDisc);
      duck.haloRing!.visible = false;
      duck.root.scale.setScalar(0.68 + i * 0.14);
      duck.baseY = 0.04;
      this.scene.add(duck.root);
      this.extraDuckies.push(duck);
    }

    // One rideable RoboDucky waiting at every river landing
    const quackers = RESIDENTS.find((r) => r.id === 'quackers')!;
    for (const dock of DUCKY_DOCKS) {
      const duck = buildResident(
        { ...quackers, id: `ride-duck-${dock.id}`, isAquatic: false, orbitRadius: undefined, orbitSpeed: undefined, pos: dock.waterPos, facing: dock.facing },
        this.textures.shadowDisc,
      );
      if (duck.haloRing) duck.haloRing.visible = false;
      duck.spec = undefined; // ride duckies are not greetable residents
      duck.root.scale.setScalar(1.25);
      duck.baseY = 0.05;
      duck.root.position.set(dock.waterPos.x, duck.baseY, dock.waterPos.z);
      duck.root.rotation.y = dock.facing;
      this.scene.add(duck.root);
      this.dockDuckies.set(dock.id, duck);
    }

    // 8 Floating Memory Orbs
    for (const mem of MEMORIES) {
      const orb = buildMemoryOrb(mem);
      orb.position.y = groundHeightAt(mem.pos.x, mem.pos.z) + 1.5;
      this.scene.add(orb);
      this.memoryOrbs.set(mem.id, orb);
    }

    // Zero-GC pooled particle buffer
    const pGeo = new THREE.OctahedronGeometry(0.18, 0);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, MAX_PARTICLES);
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particleMesh.frustumCulled = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        life: 0,
        maxLife: 1,
        px: 0,
        py: -50,
        pz: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        scale: 0,
        colorHex: 0xf4be2d,
      });
      _mat.makeScale(0, 0, 0);
      this.particleMesh.setMatrixAt(i, _mat);
      this.particleMesh.setColorAt(i, _color.setHex(0xf4be2d));
    }
    this.scene.add(this.particleMesh);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Position initial title camera nicely overlooking the whole Beacon Spire & sanctuary
    this.camera.position.set(16, 15, 42);
    this.camera.lookAt(0, 6.5, -6);
  }

  private handleResize = () => {
    if (this.destroyed) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    const code = e.code;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }

    if (this.mode === 'playing') {
      if (!this.keys.has(code) && code === 'Space') {
        this.pendingJump = true;
      }
      if (!e.repeat && code === 'KeyF') {
        this.triggerInteract();
      }
    }
    this.keys.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handleBlur = () => {
    this.keys.clear();
    this.isDragging = false;
    this.dragPointerId = null;
    this.activePointers.clear();
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (this.mode !== 'playing') return;
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    soundFx.unlock();

    if (this.activePointers.size === 2) {
      // Second finger down: switch from camera drag to pinch zoom
      const [a, b] = Array.from(this.activePointers.values());
      this.pinchStartDist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      this.pinchStartCamDist = this.camDist;
      this.isDragging = false;
      this.dragPointerId = null;
      return;
    }

    if (this.activePointers.size === 1) {
      this.isDragging = true;
      this.dragPointerId = e.pointerId;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (this.mode !== 'playing') return;
    if (this.activePointers.has(e.pointerId)) {
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (this.activePointers.size === 2 && this.pinchStartDist > 0) {
      const [a, b] = Array.from(this.activePointers.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      this.camDist = THREE.MathUtils.clamp(this.pinchStartCamDist * (this.pinchStartDist / d), 7.5, 24);
      return;
    }

    if (!this.isDragging || e.pointerId !== this.dragPointerId) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    const touchBoost = e.pointerType === 'touch' ? 1.35 : 1;
    this.camYaw -= dx * 0.0065 * touchBoost;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0045 * touchBoost, 0.14, 0.92);
  };

  private handlePointerUp = (e: PointerEvent) => {
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size < 2) this.pinchStartDist = 0;
    if (e.pointerId === this.dragPointerId || this.activePointers.size === 0) {
      this.isDragging = false;
      this.dragPointerId = null;
    }
  };

  /** On-screen joystick for phones and tablets. x: -1 left .. 1 right, y: -1 forward .. 1 back. */
  public setVirtualMove(x: number, y: number) {
    const len = Math.hypot(x, y);
    const scale = len > 1 ? 1 / len : 1;
    this.virtualMoveX = x * scale;
    this.virtualMoveY = y * scale;
  }

  /** On-screen Hop button. */
  public triggerJump() {
    if (this.mode !== 'playing') return;
    soundFx.unlock();
    this.pendingJump = true;
  }

  private handleWheel = (e: WheelEvent) => {
    if (this.mode !== 'playing') return;
    this.camDist = THREE.MathUtils.clamp(this.camDist + e.deltaY * 0.012, 7.5, 24);
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
  };

  private attachEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('visibilitychange', this.handleBlur);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    // Stop the browser from scrolling or zooming the page when fingers drag the 3D view
    canvas.style.touchAction = 'none';
    canvas.addEventListener('wheel', this.handleWheel, { passive: true });
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
  }

  public setMode(nextMode: GameMode) {
    this.mode = nextMode;
    document.body.dataset.state = nextMode === 'victory' ? 'gameover' : nextMode;
    if (nextMode === 'playing') {
      this.keys.clear();
      this.virtualMoveX = 0;
      this.virtualMoveY = 0;
      soundFx.unlock();
    }
    this.pushHud(true);
  }

  public setTimeOfDay(tod: TimeOfDay) {
    this.timeOfDay = tod;
    this.applyLighting(tod, false);
    this.pushHud(true);
  }

  public toggleMute(): boolean {
    const next = !soundFx.isMuted();
    soundFx.setMuted(next);
    this.pushHud(true);
    return next;
  }

  /** Drop the player at a spot instantly and snap the camera behind them. */
  private placePlayer(x: number, z: number, facing: number, burst = true) {
    this.playerX = x;
    this.playerZ = z;
    this.playerY = groundHeightAt(this.playerX, this.playerZ);
    this.playerVy = 0;
    this.grounded = true;
    this.playerYaw = facing;
    this.camYaw = Math.atan2(Math.sin(facing + Math.PI), Math.cos(facing + Math.PI));
    this.camPitch = 0.32;
    this.pip.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.pip.root.rotation.y = this.playerYaw;

    // Snap camera immediately behind Pip so travel never clips through scenery
    const horizDist = Math.cos(this.camPitch) * this.camDist;
    const vertDist = Math.sin(this.camPitch) * this.camDist;
    const cx = this.playerX + Math.sin(this.camYaw) * horizDist;
    const cz = this.playerZ + Math.cos(this.camYaw) * horizDist;
    const cy = Math.max(groundHeightAt(cx, cz) + 2.2, this.playerY + 2.6 + vertDist);
    this.camPosCur.set(cx, cy, cz);
    this.camLookCur.set(this.playerX, this.playerY + 2.2, this.playerZ);
    this.camera.position.copy(this.camPosCur);
    this.camera.lookAt(this.camLookCur);

    if (burst) this.spawnBurst(this.playerX, this.playerY + 1.4, this.playerZ, 0x8fd0ef, 10);
    this.pushHud(true);
  }

  /** Instantly place the player at a district's spawn point (used for restart). */
  public teleportToDistrict(id: DistrictId) {
    const spec = DISTRICTS.find((d) => d.id === id);
    if (!spec) return;
    this.cancelRide();
    this.placePlayer(spec.spawnPos.x, spec.spawnPos.z, spec.spawnFacing);
  }

  /** The district whose train platform the player would leave from. */
  private currentTrainDistrict(): DistrictId {
    return getCurrentDistrict(this.playerX, this.playerZ);
  }

  /**
   * Quick-travel by train. The train only goes one hop at a time:
   * outer districts connect to Central RoboTown, and Central connects to all of them.
   * Asking for a district two hops away rides to Central first.
   */
  public travelTo(goal: DistrictId) {
    if (this.mode !== 'playing' || this.riding !== 'none') return;
    const from = this.currentTrainDistrict();
    if (from === goal) {
      // Already here: walk over to this district's platform
      const st = TRAIN_STATIONS.find((t) => t.district === goal);
      if (st) this.placePlayer(st.pos.x + Math.sin(st.facing) * 3, st.pos.z + Math.cos(st.facing) * 3, st.facing);
      return;
    }
    this.rideTrain(nextTrainStop(from, goal), goal);
  }

  /** Ride the train one hop to `dest`. `finalGoal` is where the player is ultimately headed. */
  public rideTrain(dest: DistrictId, finalGoal: DistrictId = dest) {
    if (this.mode !== 'playing' || this.riding !== 'none') return;
    const from = this.currentTrainDistrict();
    // Enforce one hop: anything farther goes via Central
    const stop = nextTrainStop(from, dest);
    this.riding = 'train';
    this.trainDest = stop;
    this.trainFinalGoal = finalGoal;
    this.trainTimer = TRAIN_RIDE_SECONDS;
    this.trainMoved = false;
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
    soundFx.playHop();
    this.pushHud(true);
  }

  private updateTrainRide(dt: number) {
    this.trainTimer -= dt;
    // Halfway through the ride the doors open at the new platform
    if (!this.trainMoved && this.trainTimer <= TRAIN_RIDE_SECONDS / 2) {
      this.trainMoved = true;
      const st = TRAIN_STATIONS.find((t) => t.district === this.trainDest);
      if (st) {
        this.placePlayer(st.pos.x + Math.sin(st.facing) * 3, st.pos.z + Math.cos(st.facing) * 3, st.facing);
      }
    }
    if (this.trainTimer <= 0) {
      this.riding = 'none';
      const here = DISTRICTS.find((d) => d.id === this.trainDest);
      const goal = DISTRICTS.find((d) => d.id === this.trainFinalGoal);
      const needsChange = this.trainFinalGoal !== this.trainDest;
      soundFx.playLand();
      this.showToast({
        title: `All off at ${here?.name ?? 'the platform'}`,
        body: needsChange
          ? `The train goes one stop at a time. Change trains here for ${goal?.shortName ?? 'your stop'}.`
          : (here?.description ?? ''),
        accent: here?.color ?? '#2f6ea8',
      });
    }
  }

  /** Board the RoboDucky at `fromDockId` and swim around the river to `toDockId`. */
  public rideDucky(fromDockId: string, toDockId: string) {
    if (this.mode !== 'playing' || this.riding !== 'none' || fromDockId === toDockId) return;
    const from = DUCKY_DOCKS.find((d) => d.id === fromDockId);
    const to = DUCKY_DOCKS.find((d) => d.id === toDockId);
    const duck = this.dockDuckies.get(fromDockId);
    if (!from || !to || !duck) return;
    this.duckyFrom = from;
    this.duckyTo = to;
    this.duckyActor = duck;
    this.duckyPath = duckyRoute(from, to);
    this.duckyLen = pathLength(this.duckyPath);
    this.duckyS = 0;
    this.riding = 'ducky';
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
    soundFx.playResidentGreeting('ducky');
    this.pushHud(true);
  }

  /** Skip to the end of whatever ride is running. */
  public finishRide() {
    if (this.riding === 'ducky') {
      this.duckyS = this.duckyLen;
    } else if (this.riding === 'train') {
      if (!this.trainMoved) this.trainTimer = TRAIN_RIDE_SECONDS / 2;
      else this.trainTimer = 0;
    }
  }

  private cancelRide() {
    if (this.riding === 'ducky' && this.duckyActor && this.duckyFrom) {
      // Send the ducky home to the landing it came from
      this.duckyActor.root.position.set(this.duckyFrom.waterPos.x, this.duckyActor.baseY, this.duckyFrom.waterPos.z);
      this.duckyActor.root.rotation.y = this.duckyFrom.facing;
    }
    this.riding = 'none';
    this.duckyActor = null;
  }

  private updateDuckyRide(dt: number) {
    const duck = this.duckyActor;
    if (!duck || !this.duckyTo || !this.duckyFrom) {
      this.riding = 'none';
      return;
    }
    this.duckyS += DUCKY_SPEED * dt;
    const p = samplePath(this.duckyPath, this.duckyS);
    const bob = Math.sin(this.elapsed * 3.2) * 0.08;
    duck.root.position.set(p.x, duck.baseY + bob, p.z);
    duck.root.rotation.y += normalizeAngleDiff(p.heading, duck.root.rotation.y) * (1 - Math.exp(-8 * dt));

    // Ride on the ducky's back
    this.playerX = p.x;
    this.playerZ = p.z;
    this.playerY = duck.baseY + 0.95 + bob;
    this.playerYaw = duck.root.rotation.y;
    this.pip.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.pip.root.rotation.y = this.playerYaw;
    // Keep the camera trailing behind the ducky
    this.camYaw += normalizeAngleDiff(this.playerYaw + Math.PI, this.camYaw) * (1 - Math.exp(-2.5 * dt));

    if (this.duckyS >= this.duckyLen || p.done) {
      const to = this.duckyTo;
      const from = this.duckyFrom;
      // The ducky you rode stays parked at the new landing so you can ride it again.
      // The ducky that was waiting there swims back to cover the landing you left.
      const waiting = this.dockDuckies.get(to.id);
      duck.root.position.set(to.waterPos.x, duck.baseY, to.waterPos.z);
      duck.root.rotation.y = to.facing;
      this.dockDuckies.set(to.id, duck);
      if (waiting && waiting !== duck) {
        waiting.root.position.set(from.waterPos.x, waiting.baseY, from.waterPos.z);
        waiting.root.rotation.y = from.facing;
        this.dockDuckies.set(from.id, waiting);
      }
      this.riding = 'none';
      this.duckyActor = null;
      const landFacing = Math.atan2(to.pos.x - to.waterPos.x, to.pos.z - to.waterPos.z);
      this.placePlayer(to.pos.x, to.pos.z, landFacing, true);
      soundFx.playLand();
      this.showToast({
        title: `Quack! Dropped off at ${to.name}`,
        body: 'Your RoboDucky will wait right here at the landing whenever you want another ride.',
        accent: '#f4be2d',
      });
    }
  }

  // --- Jobs: Cogsworth the robo-recruiter is the only one who changes your bot ---

  private stampCount(): number {
    return this.greetedIds.size + this.collectedMemoryIds.size;
  }

  /**
   * Take a job Cogsworth offered: the next tier in your family, or the same tier in another family.
   * Returns false if the job isn't on offer yet.
   */
  public chooseJob(family: BotFamily, tier: 1 | 2 | 3): boolean {
    const earned = earnedTier(this.stampCount());
    const isUpgrade = family === this.jobFamily && tier === this.jobTier + 1;
    const isSwitch = family !== this.jobFamily && tier === this.jobTier;
    if (tier > earned || !(isUpgrade || isSwitch)) return false;
    this.jobFamily = family;
    this.jobTier = tier;
    this.pip.setLook(family, tier);
    this.pip.happyTimer = 0.9;
    this.spawnBurst(this.playerX, this.playerY + 1.6, this.playerZ, 0xf4be2d, 18);
    soundFx.playMemoryCollect();
    const job = getJob(family, tier);
    this.showToast({
      title: isUpgrade ? `Upgraded! You're a ${job.botName}` : `New job: ${job.title}`,
      body: job.duty,
      accent: '#c98830',
    });
    return true;
  }

  public resetProgress() {
    this.greetedIds.clear();
    this.collectedMemoryIds.clear();
    this.jobFamily = 'explorer';
    this.jobTier = 1;
    this.pip.setLook('explorer', 1);
    this.memoryOrbs.forEach((orb) => {
      orb.visible = true;
    });
    this.residents.forEach((actor) => {
      if (actor.haloRing) actor.haloRing.visible = true;
    });
    this.activeToast = null;
    this.teleportToDistrict('plaza');
    this.setMode('playing');
  }

  public dismissToast() {
    this.activeToast = null;
    this.toastTimer = 0;
    this.pushHud(true);
  }

  public triggerInteract() {
    if (this.mode !== 'playing' || this.riding !== 'none') return;
    const near = getNearestInteractable(
      { x: this.playerX, z: this.playerZ },
      RESIDENTS,
      MEMORIES,
      this.collectedMemoryIds,
      this.greetedIds,
      TRAIN_STATIONS,
      DUCKY_DOCKS,
    );
    if (!near) return;

    if (near.kind === 'station') {
      const from = near.id as DistrictId;
      this.onOpenPanel?.({ kind: 'train', from, destinations: trainDestinationsFrom(from) });
      return;
    }

    if (near.kind === 'dock') {
      this.onOpenPanel?.({ kind: 'ducky', fromDock: near.id });
      return;
    }

    if (near.kind === 'memory') {
      const mem = MEMORIES.find((m) => m.id === near.id);
      if (!mem) return;
      this.collectedMemoryIds.add(mem.id);
      const orb = this.memoryOrbs.get(mem.id);
      if (orb) orb.visible = false;
      this.spawnBurst(mem.pos.x, groundHeightAt(mem.pos.x, mem.pos.z) + 1.5, mem.pos.z, 0xf4be2d, 16);
      soundFx.playMemoryCollect();
      this.pip.happyTimer = 0.65;
      this.showToast({
        title: `Memory Found · ${mem.title}`,
        body: mem.story,
        accent: '#d48c28',
      });
    } else {
      const res = RESIDENTS.find((r) => r.id === near.id);
      if (!res) return;
      const isNew = !this.greetedIds.has(res.id);
      this.greetedIds.add(res.id);
      const actor = this.residents.find((a) => a.spec?.id === res.id);
      if (actor) {
        actor.happyTimer = 0.9;
        if (actor.haloRing) actor.haloRing.visible = false;
        this.spawnBurst(actor.root.position.x, actor.root.position.y + 1.8, actor.root.position.z, 0xe86f7b, 14);
      }
      this.pip.happyTimer = 0.7;
      soundFx.playResidentGreeting(res.archetype);

      if (res.archetype === 'recruiter') {
        // Cogsworth always opens the job board; this is the only place bots get upgraded
        this.onOpenPanel?.({ kind: 'recruiter' });
      }

      const storyTab =
        res.district === 'tatertown'
          ? 'tater-story'
          : res.district === 'robovet'
            ? 'vet-story'
            : undefined;
      this.showToast({
        title: `${res.name} · ${res.role}${isNew ? ' (New Friend!)' : ''}`,
        body: res.greetingLine,
        accent: res.accentColor,
        storyTab,
        storyCtaLabel:
          storyTab === 'tater-story'
            ? 'Open TaterTown Story & Coloring'
            : storyTab === 'vet-story'
              ? 'Open RoboVet Care Chapter'
              : undefined,
      });
    }

    if (
      isSanctuaryComplete(
        this.greetedIds.size,
        this.collectedMemoryIds.size,
        RESIDENTS.length,
        MEMORIES.length,
      ) &&
      this.mode === 'playing'
    ) {
      soundFx.playVictoryFanfare();
      this.setMode('victory');
      return;
    }

    this.pushHud(true);
  }

  public openDistrictStory(tab: 'tater-story' | 'vet-story') {
    this.onOpenStoryTab?.(tab);
  }

  private showToast(msg: Omit<ToastMessage, 'id'>) {
    this.activeToast = { ...msg, id: ++this.toastCounter };
    this.toastTimer = 6.5;
    this.pushHud(true);
  }

  private applyLighting(tod: TimeOfDay, immediate: boolean) {
    const p = LIGHTING_PRESETS[tod];
    this.env.skyMat.uniforms.uTopColor.value.setHex(p.skyTop);
    this.env.skyMat.uniforms.uHorizonColor.value.setHex(p.skyHorizon);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.setHex(p.fogColor);
      this.scene.fog.density = p.fogDensity;
    }
    this.sunLight.color.setHex(p.sunColor);
    this.sunLight.intensity = p.sunIntensity;
    this.sunLight.position.set(p.sunPos[0], p.sunPos[1], p.sunPos[2]);
    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;
    this.rimLight.color.setHex(p.rimColor);
    this.rimLight.intensity = p.rimIntensity;
    this.renderer.toneMappingExposure = p.exposure;
    this.env.waterMat.color.setHex(p.waterShallow);
    for (const mat of this.env.lampMaterials) {
      mat.emissiveIntensity = p.lampGlow;
    }
    if (immediate) {
      this.scene.background = new THREE.Color(p.skyHorizon);
    }
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: number, count: number) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.4 + Math.random() * 2.6;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.65 + Math.random() * 0.45;
      p.px = x;
      p.py = y;
      p.pz = z;
      p.vx = Math.cos(ang) * spd;
      p.vy = 2.6 + Math.random() * 2.4;
      p.vz = Math.sin(ang) * spd;
      p.scale = 0.75 + Math.random() * 0.65;
      p.colorHex = colorHex;
      this.particleMesh.setColorAt(this.particleCursor === 0 ? MAX_PARTICLES - 1 : this.particleCursor - 1, _color.setHex(colorHex));
    }
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private updatePlayer(dt: number) {
    if (this.mode !== 'playing') {
      // Gentle idle animation on title/pause
      this.pip.body.position.y = Math.sin(this.elapsed * 2.2) * 0.05;
      if (this.pip.antenna) this.pip.antenna.rotation.z = Math.sin(this.elapsed * 2.6) * 0.14;
      return;
    }

    if (this.riding === 'train') {
      this.updateTrainRide(dt);
      this.pendingJump = false;
      return;
    }
    if (this.riding === 'ducky') {
      this.updateDuckyRide(dt);
      this.pendingJump = false;
      return;
    }

    // Read movement input
    let ix = 0;
    let iz = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;

    // Optional keyboard camera orbit (Q/E)
    if (this.keys.has('KeyQ')) this.camYaw += 1.65 * dt;
    if (this.keys.has('KeyE')) this.camYaw -= 1.65 * dt;

    // Blend in the on-screen joystick (analog: a light push walks, a full push runs)
    ix += this.virtualMoveX;
    iz += this.virtualMoveY;

    const inputLen = Math.hypot(ix, iz);
    if (inputLen > 0.08) {
      const strength = Math.min(1, inputLen);
      ix /= inputLen;
      iz /= inputLen;

      // Camera-relative planar axes
      const fwdX = -Math.sin(this.camYaw);
      const fwdZ = -Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);

      const moveX = rightX * ix - fwdX * iz;
      const moveZ = rightZ * ix - fwdZ * iz;
      const speed = 10.5 * strength;

      let nx = this.playerX + moveX * speed * dt;
      let nz = this.playerZ + moveZ * speed * dt;

      const collided = resolveObstacleCollision({ x: nx, z: nz }, PLAYER_RADIUS, OBSTACLES);
      const clamped = clampToPlayableArea(collided);
      const stepDist = Math.hypot(clamped.x - this.playerX, clamped.z - this.playerZ);

      this.playerX = clamped.x;
      this.playerZ = clamped.z;
      this.walkDist += stepDist;

      const targetYaw = Math.atan2(moveX, moveZ);
      this.playerYaw += normalizeAngleDiff(targetYaw, this.playerYaw) * (1 - Math.exp(-12 * dt));

      // Gait limb swing synced to travel distance
      const gait = Math.sin(this.walkDist * 2.6);
      if (this.pip.leftLeg) this.pip.leftLeg.rotation.x = gait * 0.55;
      if (this.pip.rightLeg) this.pip.rightLeg.rotation.x = -gait * 0.55;
      if (this.pip.leftArm) this.pip.leftArm.rotation.x = -gait * 0.45;
      if (this.pip.rightArm) this.pip.rightArm.rotation.x = gait * 0.45;
      this.pip.body.position.y = Math.abs(gait) * 0.14;
    } else {
      if (this.pip.leftLeg) this.pip.leftLeg.rotation.x *= 1 - Math.exp(-10 * dt);
      if (this.pip.rightLeg) this.pip.rightLeg.rotation.x *= 1 - Math.exp(-10 * dt);
      if (this.pip.leftArm) this.pip.leftArm.rotation.x *= 1 - Math.exp(-10 * dt);
      if (this.pip.rightArm) this.pip.rightArm.rotation.x *= 1 - Math.exp(-10 * dt);
      this.pip.body.position.y = Math.sin(this.elapsed * 2.4) * 0.04;
    }

    // Jump + coyote time
    const groundY = groundHeightAt(this.playerX, this.playerZ);
    if (this.grounded) {
      this.coyoteTimer = 0.12;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.pendingJump && this.coyoteTimer > 0) {
      this.playerVy = 8.4;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.squashY = 1.24;
      soundFx.playHop();
      this.spawnBurst(this.playerX, this.playerY + 0.15, this.playerZ, 0xfff5d6, 5);
    }
    this.pendingJump = false;

    if (!this.grounded) {
      this.playerVy -= 22 * dt;
      this.playerY += this.playerVy * dt;
      if (this.playerY <= groundY) {
        this.playerY = groundY;
        this.playerVy = 0;
        this.grounded = true;
        this.squashY = 0.78;
        soundFx.playLand();
      }
    } else {
      this.playerY = groundY;
    }

    this.squashY = THREE.MathUtils.damp(this.squashY, 1, 10, dt);
    const invXZ = 1 / Math.sqrt(Math.max(0.5, this.squashY));
    this.pip.body.scale.set(invXZ, this.squashY, invXZ);

    if (this.pip.happyTimer > 0) {
      this.pip.happyTimer = Math.max(0, this.pip.happyTimer - dt);
      if (this.pip.rightArm) {
        this.pip.rightArm.rotation.z = -2.2 + Math.sin(this.elapsed * 18) * 0.35;
      }
    } else if (this.pip.rightArm) {
      this.pip.rightArm.rotation.z = THREE.MathUtils.damp(this.pip.rightArm.rotation.z, 0, 8, dt);
    }

    if (this.pip.antenna) {
      this.pip.antenna.rotation.z = Math.sin(this.elapsed * 3.1 + this.walkDist * 0.8) * 0.18;
    }

    this.pip.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.pip.root.rotation.y = this.playerYaw;
  }

  private updateWorldMotion(dt: number) {
    // Animate water ripples gently
    this.textures.waterBump.offset.x += dt * 0.035;
    this.textures.waterBump.offset.y += dt * 0.022;

    // Windmill, lighthouse beam, solar petal ring
    this.env.windmillBlades.rotation.z -= dt * 0.85;
    this.env.lighthouseBeam.rotation.y += dt * 0.55;
    this.env.beaconPetalRing.rotation.y += dt * 0.28;

    // Drifting clouds
    for (let i = 0; i < this.env.clouds.length; i++) {
      const c = this.env.clouds[i];
      c.position.x += dt * (0.55 + (i % 3) * 0.2);
      if (c.position.x > 82) c.position.x = -82;
    }

    // Animate residents (bob, wave, tail wag, ducky orbit!)
    const updateActorList = (list: AnimatedActor[]) => {
      for (const a of list) {
        const t = this.elapsed + a.phase;
        if (a.spec?.isAquatic && a.spec.orbitRadius && a.spec.orbitSpeed) {
          const ang = t * a.spec.orbitSpeed;
          const cx = 23;
          const cz = 41;
          const nx = cx + Math.cos(ang) * a.spec.orbitRadius;
          const nz = cz + Math.sin(ang) * a.spec.orbitRadius * 0.82;
          a.root.position.x = nx;
          a.root.position.z = nz;
          a.root.position.y = a.baseY + Math.sin(t * 2.5) * 0.11;
          a.root.rotation.y = -ang + Math.PI / 2;
          // Update live spec pos for Captain Quackers greeting distance check
          if (a.spec.id === 'quackers') {
            a.spec.pos.x = nx;
            a.spec.pos.z = nz;
          }
          if (a.tail) a.tail.rotation.z += dt * 8;
        } else {
          const bounce = a.happyTimer > 0 ? Math.abs(Math.sin(this.elapsed * 12)) * 0.42 : Math.sin(t * 2.2) * 0.05;
          a.body.position.y = bounce;
          if (a.happyTimer > 0) a.happyTimer = Math.max(0, a.happyTimer - dt);
          if (a.antenna) a.antenna.rotation.z = Math.sin(t * 3.0) * 0.18;
          if (a.tail) {
            a.tail.rotation.z = Math.sin(t * (a.spec?.archetype === 'dogatron' ? 9.5 : 2.2)) * 0.35;
          }
          if (a.rightArm) {
            a.rightArm.rotation.z = -0.35 - (a.happyTimer > 0 ? 1.5 + Math.sin(this.elapsed * 14) * 0.3 : 0);
          }
        }
        if (a.haloRing && a.haloRing.visible) {
          const s = 1 + Math.sin(t * 3) * 0.08;
          a.haloRing.scale.set(s, s, 1);
        }
      }
    };
    updateActorList(this.residents);
    updateActorList(this.extraDuckies);

    // Waiting ride duckies bob gently at their landings
    let di = 0;
    this.dockDuckies.forEach((duck) => {
      di += 1;
      if (duck === this.duckyActor) return;
      duck.root.position.y = duck.baseY + Math.sin(this.elapsed * 2.2 + di) * 0.07;
    });

    // Animate memory orbs
    this.memoryOrbs.forEach((orb, id) => {
      if (!orb.visible) return;
      const mem = MEMORIES.find((m) => m.id === id);
      if (!mem) return;
      orb.position.y = groundHeightAt(mem.pos.x, mem.pos.z) + 1.5 + Math.sin(this.elapsed * 2.5 + mem.pos.x) * 0.25;
      orb.rotation.y += dt * 1.4;
    });

    // Update particles
    let dirty = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      dirty = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _mat.makeScale(0, 0, 0);
        this.particleMesh.setMatrixAt(i, _mat);
        continue;
      }
      p.vy -= 7.8 * dt;
      p.px += p.vx * dt;
      p.py += p.vy * dt;
      p.pz += p.vz * dt;
      const fade = 1 - p.life / p.maxLife;
      const sc = p.scale * fade;
      _vecA.set(p.px, p.py, p.pz);
      _scaleVec.setScalar(sc);
      _quat.setFromAxisAngle(_vecB.set(0, 1, 0), p.life * 6);
      _mat.compose(_vecA, _quat, _scaleVec);
      this.particleMesh.setMatrixAt(i, _mat);
    }
    if (dirty) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
    }

    // Toast timeout
    if (this.activeToast && this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.activeToast = null;
        this.pushHud(true);
      }
    }
  }

  private updateCamera(dt: number) {
    if (this.mode === 'title') {
      // Sweeping scenic flyover framing Beacon Spire, RoboTaterTown & Ducky Cove
      const ang = this.elapsed * 0.14;
      const desiredX = Math.sin(ang) * 38;
      const desiredZ = Math.cos(ang) * 38 + 6;
      const desiredY = 18 + Math.sin(ang * 2) * 2.0;
      _vecA.set(desiredX, desiredY, desiredZ);
      _vecB.set(0, 6.2, -7);
      this.camPosCur.lerp(_vecA, 1 - Math.exp(-3 * dt));
      this.camLookCur.lerp(_vecB, 1 - Math.exp(-3 * dt));
      this.camera.position.copy(this.camPosCur);
      this.camera.lookAt(this.camLookCur);
      return;
    }

    const horizDist = Math.cos(this.camPitch) * this.camDist;
    const vertDist = Math.sin(this.camPitch) * this.camDist;
    const targetX = this.playerX + Math.sin(this.camYaw) * horizDist;
    const targetZ = this.playerZ + Math.cos(this.camYaw) * horizDist;
    const targetY = Math.max(groundHeightAt(targetX, targetZ) + 1.8, this.playerY + 2.4 + vertDist);

    _vecA.set(targetX, targetY, targetZ);
    _vecB.set(this.playerX, this.playerY + 1.9, this.playerZ);

    const k = 1 - Math.exp(-8 * dt);
    this.camPosCur.lerp(_vecA, k);
    this.camLookCur.lerp(_vecB, k);
    this.camera.position.copy(this.camPosCur);
    this.camera.lookAt(this.camLookCur);
  }

  private pushHud(force = false) {
    const now = performance.now();
    if (!force && now - this.lastHudPush < 160) return;
    this.lastHudPush = now;

    const nearby =
      this.mode === 'playing' && this.riding === 'none'
        ? getNearestInteractable(
            { x: this.playerX, z: this.playerZ },
            RESIDENTS,
            MEMORIES,
            this.collectedMemoryIds,
            this.greetedIds,
            TRAIN_STATIONS,
            DUCKY_DOCKS,
          )
        : null;

    this.onHudUpdate({
      mode: this.mode,
      district: getCurrentDistrict(this.playerX, this.playerZ),
      playerX: this.playerX,
      playerZ: this.playerZ,
      playerYaw: this.playerYaw,
      greetedIds: Array.from(this.greetedIds),
      collectedMemoryIds: Array.from(this.collectedMemoryIds),
      timeOfDay: this.timeOfDay,
      muted: soundFx.isMuted(),
      nearby,
      toast: this.activeToast,
      isComplete: isSanctuaryComplete(
        this.greetedIds.size,
        this.collectedMemoryIds.size,
        RESIDENTS.length,
        MEMORIES.length,
      ),
      job: { family: this.jobFamily, tier: this.jobTier },
      riding: this.riding,
    });
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.destroyed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.destroyed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (this.mode !== 'paused') {
      this.elapsed += dt;
      this.updatePlayer(dt);
      this.updateWorldMotion(dt);
      this.updateCamera(dt);
      this.pushHud(false);
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.destroyed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    document.removeEventListener('visibilitychange', this.handleBlur);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    canvas.removeEventListener('wheel', this.handleWheel);
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.textures.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
