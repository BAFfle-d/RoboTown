export type DistrictId = 'plaza' | 'tatertown' | 'robovet' | 'duckycove';

export type TimeOfDay = 'morning' | 'golden' | 'dusk';

export type GameMode = 'title' | 'playing' | 'paused' | 'victory';

export type BookTab = 'journal' | 'tater-story' | 'coloring' | 'vet-story';

export type ResidentArchetype =
  | 'scout'
  | 'recruiter'
  | 'potatobot'
  | 'meow'
  | 'dogatron'
  | 'vetbot'
  | 'ducky';

export interface Vec2 {
  x: number;
  z: number;
}

export interface DistrictSpec {
  id: DistrictId;
  name: string;
  shortName: string;
  center: Vec2;
  radius: number;
  spawnPos: Vec2;
  spawnFacing: number;
  color: string;
  description: string;
  storyTab?: BookTab;
}

export interface ResidentSpec {
  id: string;
  name: string;
  role: string;
  district: DistrictId;
  archetype: ResidentArchetype;
  pos: Vec2;
  facing: number;
  primaryColor: string;
  accentColor: string;
  greetingLine: string;
  funFact: string;
  isAquatic?: boolean;
  orbitRadius?: number;
  orbitSpeed?: number;
}

export interface MemorySpec {
  id: string;
  title: string;
  district: DistrictId;
  pos: Vec2;
  yearNote: string;
  story: string;
}

export interface ObstacleCollider {
  id: string;
  x: number;
  z: number;
  radius: number;
}

export interface LightingPreset {
  id: TimeOfDay;
  label: string;
  skyTop: number;
  skyHorizon: number;
  fogColor: number;
  fogDensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  exposure: number;
  waterShallow: number;
  waterDeep: number;
  lampGlow: number;
}

/** Bot families the robo-recruiter can sign you up for. */
export type BotFamily = 'explorer' | 'farmer' | 'medic' | 'lake';

export interface JobSpec {
  family: BotFamily;
  tier: 1 | 2 | 3;
  title: string;
  botName: string;
  duty: string;
  /** Friend + memory stamps needed before Cogsworth can offer this tier. */
  stampsNeeded: number;
}

export interface TrainStationSpec {
  district: DistrictId;
  name: string;
  pos: Vec2;
  facing: number;
}

export interface DuckyDockSpec {
  id: string;
  district: DistrictId;
  name: string;
  /** Spot on the bank where you board and get dropped off. */
  pos: Vec2;
  /** Spot in the water just off the dock where the RoboDucky waits. */
  waterPos: Vec2;
  facing: number;
}

export interface InteractableHint {
  kind: 'resident' | 'memory' | 'landmark' | 'station' | 'dock';
  id: string;
  title: string;
  actionLabel: string;
  distance: number;
  storyTab?: BookTab;
}

export interface ToastMessage {
  id: number;
  title: string;
  body: string;
  accent: string;
  storyTab?: BookTab;
  storyCtaLabel?: string;
}

export interface HudSnapshot {
  mode: GameMode;
  district: DistrictId;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  greetedIds: string[];
  collectedMemoryIds: string[];
  timeOfDay: TimeOfDay;
  muted: boolean;
  nearby: InteractableHint | null;
  toast: ToastMessage | null;
  isComplete: boolean;
  job: { family: BotFamily; tier: 1 | 2 | 3 };
  riding: 'none' | 'train' | 'ducky';
}
