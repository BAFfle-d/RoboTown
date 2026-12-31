import type {
  BotFamily,
  DistrictSpec,
  DuckyDockSpec,
  JobSpec,
  LightingPreset,
  MemorySpec,
  ObstacleCollider,
  ResidentSpec,
  TimeOfDay,
  TrainStationSpec,
} from './types';

export const WORLD_RADIUS = 64;
export const PLAYER_RADIUS = 0.7;

export const DISTRICTS: DistrictSpec[] = [
  {
    id: 'plaza',
    name: 'RoboTown Central Plaza',
    shortName: 'Plaza',
    center: { x: 0, z: 0 },
    radius: 20,
    spawnPos: { x: 0, z: 14 },
    spawnFacing: Math.PI,
    color: '#2f6ea8',
    description:
      'The sunlit heart of post-human Chicago, anchored by the green Beacon Spire and the Be Friendly Arch.',
  },
  {
    id: 'tatertown',
    name: 'RoboTaterTown Hub',
    shortName: 'TaterTown',
    center: { x: -29, z: -12 },
    radius: 19,
    spawnPos: { x: -22.5, z: -3.5 },
    spawnFacing: Math.PI * 0.85,
    color: '#d48c28',
    description:
      'The joyful agricultural capital where clever Potatobots optimize golden potato harvests for the entire planet.',
    storyTab: 'tater-story',
  },
  {
    id: 'robovet',
    name: 'RoboVet Clinic & Park',
    shortName: 'RoboVet',
    center: { x: 28, z: -14 },
    radius: 19,
    spawnPos: { x: 22.5, z: -3.5 },
    spawnFacing: -Math.PI * 0.85,
    color: '#439457',
    description:
      'A cozy domed sanctuary fitting injured critters with gentle robotic extremities to become loyal RoboPets.',
    storyTab: 'vet-story',
  },
  {
    id: 'duckycove',
    name: 'RoboDucky Cove',
    shortName: 'Ducky Cove',
    center: { x: 16, z: 30 },
    radius: 21,
    spawnPos: { x: 13, z: 24 },
    spawnFacing: 0.42,
    color: '#f4be2d',
    description:
      'Along the sparkling Great Lakes shore, bright yellow RoboDuckies monitor Earth’s clean freshwater ripples.',
  },
];

export const RESIDENTS: ResidentSpec[] = [
  {
    id: 'sunny',
    name: 'Sunny Scout',
    role: 'Trail Greeter',
    district: 'plaza',
    archetype: 'scout',
    pos: { x: -4.5, z: 6.5 },
    facing: 0.4,
    primaryColor: '#faf4e6',
    accentColor: '#2f6ea8',
    greetingLine: 'Welcome to RoboTown! Our number one motto is simple: Be Friendly!',
    funFact: 'Sunny checks the prairie breeze each morning and waves at every passing butterfly.',
  },
  {
    id: 'cogsworth',
    name: 'Cogsworth',
    role: 'Robo-Recruiter',
    district: 'plaza',
    archetype: 'recruiter',
    pos: { x: 4.8, z: -5.5 },
    facing: -0.6,
    primaryColor: '#f0e7d5',
    accentColor: '#c98830',
    greetingLine: 'Every robot here has a job that helps the planet. Come see me any time to learn a new one or upgrade your bot!',
    funFact: 'Cogsworth knows every job a Friendly Robot can do, and which bot is built for it.',
  },
  {
    id: 'spudnik',
    name: 'Spudnik',
    role: 'Chief Potatobot',
    district: 'tatertown',
    archetype: 'potatobot',
    pos: { x: -24.5, z: -10.5 },
    facing: 1.0,
    primaryColor: '#c9935b',
    accentColor: '#4c9a55',
    greetingLine: 'Howdy, pal! By singing to the soil and measuring every raindrop, we grow potatoes for the whole planet!',
    funFact: 'Spudnik can tell a Yukon Gold from a Russet just by listening to its underground hum.',
  },
  {
    id: 'tater2',
    name: 'Farmer Tater-2',
    role: 'Compost & Sun Tuner',
    district: 'tatertown',
    archetype: 'potatobot',
    pos: { x: -33.5, z: -16.5 },
    facing: 0.5,
    primaryColor: '#b97e48',
    accentColor: '#e6a82e',
    greetingLine: 'Zero wasted peels here! Every leaf and shadow is recycled into happy potato sprouts.',
    funFact: 'Tater-2 invented the morning Sunbeam Stretcher dance to keep sprout stems extra bouncy.',
  },
  {
    id: 'meowmeow',
    name: 'Meow Meow',
    role: 'Warmth & Calm RoboPet',
    district: 'robovet',
    archetype: 'meow',
    pos: { x: 24.5, z: -9.5 },
    facing: -0.9,
    primaryColor: '#f4e6d2',
    accentColor: '#e07b42',
    greetingLine: 'Purrrr-whirr! My gentle copper belly heater warms chilly paws and melts away worries.',
    funFact: 'Meow Meow was fitted with a feather-light bionic paw and purrs in cozy solar-powered harmony.',
  },
  {
    id: 'dogatron',
    name: 'Dogatron Chief',
    role: 'Sensory Rescue Hound',
    district: 'robovet',
    pos: { x: 31.5, z: -10.8 },
    facing: -1.1,
    archetype: 'dogatron',
    primaryColor: '#d9b583',
    accentColor: '#2f6ea8',
    greetingLine: 'Arf-beep! My radar ears listen for critters who need help across the prairies and lake shore!',
    funFact: 'Dogatrons send cheerful emergency chimes whenever a squirrel or lost pup needs the RoboVet team.',
  },
  {
    id: 'drbolt',
    name: 'Dr. Bolt',
    role: 'Lead RoboVet',
    district: 'robovet',
    archetype: 'vetbot',
    pos: { x: 28.0, z: -18.5 },
    facing: 0,
    primaryColor: '#f7f3eb',
    accentColor: '#439457',
    greetingLine: 'Every injured creature leaves stronger, happier, and part of the Friendly Robot family!',
    funFact: 'Dr. Bolt crafts soft padded robotic limbs sized individually for cats, dogs, and even shy raccoons.',
  },
  {
    id: 'quackers',
    name: 'Captain Quackers',
    role: 'Great Lakes Monitor',
    district: 'duckycove',
    archetype: 'ducky',
    pos: { x: 18.5, z: 33.5 },
    facing: -0.4,
    primaryColor: '#f4be2d',
    accentColor: '#2c98b5',
    greetingLine: 'Quack-ping! Water clarity is sparkling today! We RoboDuckies guard every ripple of the Great Lakes.',
    funFact: 'Inspired by classic rubber duckies discovered in old lakeside harbors after humans sailed away.',
    isAquatic: true,
    orbitRadius: 6.5,
    orbitSpeed: 0.35,
  },
];

export const MEMORIES: MemorySpec[] = [
  {
    id: 'mem-motto',
    title: 'The Golden Motto',
    district: 'plaza',
    pos: { x: 0, z: 2.5 },
    yearNote: 'Planted on Sanctuary Day',
    story: 'Young dreamers wrote the very first line of robot code in crayon-bright letters: "Be Friendly, Care Deeply, Help Every Living Thing."',
  },
  {
    id: 'mem-chicago',
    title: 'Prairie Meets Skyline',
    district: 'plaza',
    pos: { x: -8.5, z: -7.5 },
    yearNote: 'Chicago Heritage Arch',
    story: 'Long ago, tall towers touched the clouds by Lake Michigan. The robots wrapped them in moss, gardens, and sunlit glass so birds could nest on every ledge.',
  },
  {
    id: 'mem-tater-origin',
    title: 'First Sprout of TaterTown',
    district: 'tatertown',
    pos: { x: -20.5, z: -15.5 },
    yearNote: 'RoboTaterTown Ledger',
    story: 'When helper bots tried to grow the very best potato, they accidentally invented curiosity, giggling, and the cheerful Potatobots!',
  },
  {
    id: 'mem-planet-harvest',
    title: 'The World Spud Express',
    district: 'tatertown',
    pos: { x: -35.5, z: -7.0 },
    yearNote: 'Harvest Parade Log',
    story: 'Using rainwater cisterns, soil-tickling sensors, and sun-tracking mirrors, RoboTaterTown grows enough cozy spuds to feed every corner of Earth.',
  },
  {
    id: 'mem-boy-dog',
    title: 'A Boy and His Dog',
    district: 'robovet',
    pos: { x: 20.5, z: -15.0 },
    yearNote: 'Friendship Charter',
    story: 'The robots learned loyalty from old stories of a kid and a trusty pup: devotion, warmth, gentle care, and always showing up for each other.',
  },
  {
    id: 'mem-meow-heater',
    title: 'The Cozy Purr Blueprint',
    district: 'robovet',
    pos: { x: 35.5, z: -16.5 },
    yearNote: 'Clinic Sketch #14',
    story: 'Meow Meow’s belly heater was tuned to the exact temperature of a sunny windowsill blanket — perfect for calming worried hearts.',
  },
  {
    id: 'mem-ducky-fleet',
    title: 'The Rubber Ducky Discovery',
    district: 'duckycove',
    pos: { x: 6.5, z: 25.0 },
    yearNote: 'Great Lakes Harbor Log',
    story: 'With few water robots left behind, explorers found crates of cheerful yellow rubber duckies by the shore and modeled a whole aquatic fleet after them!',
  },
  {
    id: 'mem-beacon-song',
    title: 'Lighthouse Lullaby',
    district: 'duckycove',
    pos: { x: 28.5, z: 21.5 },
    yearNote: 'Lake Beacon Keepers',
    story: 'Each dusk, the shoreline lighthouse sweeps a warm beam across the waves so migrating birds and RoboDuckies always know the way home.',
  },
];

// Circular collision footprints matching major buildings and tall props
export const OBSTACLES: ObstacleCollider[] = [
  { id: 'beacon-tower', x: 0, z: -11, radius: 5.2 },
  { id: 'fountain-pool', x: 0, z: -0.5, radius: 2.3 },
  { id: 'tater-barn', x: -33, z: -22, radius: 4.9 },
  { id: 'tater-greenhouse', x: -24, z: -22.5, radius: 4.2 },
  { id: 'tater-windmill', x: -39, z: -11, radius: 2.0 },
  { id: 'robovet-clinic', x: 29, z: -23, radius: 5.6 },
  { id: 'robovet-gazebo', x: 36, z: -8, radius: 2.8 },
  { id: 'lighthouse', x: 31, z: 20, radius: 2.6 },
];

// --- Train: one platform per district. Central RoboTown is the hub. ---
export const TRAIN_STATIONS: TrainStationSpec[] = [
  { district: 'plaza', name: 'Central Station', pos: { x: -8.5, z: 10.5 }, facing: Math.PI },
  { district: 'tatertown', name: 'TaterTown Stop', pos: { x: -17.5, z: -1.0 }, facing: Math.PI * 0.85 },
  { district: 'robovet', name: 'RoboVet Stop', pos: { x: 17.5, z: -0.5 }, facing: -Math.PI * 0.85 },
  { district: 'duckycove', name: 'Ducky Cove Stop', pos: { x: 4.5, z: 22.5 }, facing: 0.42 },
];

// --- RoboDucky river: the ring of water around the edge of RoboTown. ---
export const RIVER_INNER = 54;
export const RIVER_OUTER = 61;
export const RIVER_MID = (RIVER_INNER + RIVER_OUTER) / 2;

function dockAt(id: string, district: DuckyDockSpec['district'], name: string, angle: number): DuckyDockSpec {
  const bank = RIVER_INNER - 2.6;
  const water = RIVER_INNER + 1.2;
  return {
    id,
    district,
    name,
    pos: { x: Math.cos(angle) * bank, z: Math.sin(angle) * bank },
    waterPos: { x: Math.cos(angle) * water, z: Math.sin(angle) * water },
    facing: Math.atan2(-Math.cos(angle), -Math.sin(angle)),
  };
}

export const DUCKY_DOCKS: DuckyDockSpec[] = [
  // Home dock sits at the foot of the Cove pier, where the RoboDuckies live
  {
    id: 'dock-cove',
    district: 'duckycove',
    name: 'Ducky Cove Pier',
    pos: { x: 17.0, z: 24.6 },
    waterPos: { x: 15.5, z: 28.8 },
    facing: 0.3,
  },
  dockAt('dock-tater', 'tatertown', 'TaterTown Landing', Math.atan2(-12, -29) - 0.12),
  dockAt('dock-north', 'plaza', 'North Prairie Landing', -Math.PI / 2),
  dockAt('dock-vet', 'robovet', 'RoboVet Landing', Math.atan2(-14, 28) + 0.12),
];

// --- Jobs Cogsworth the robo-recruiter can offer ---
export const STAMPS_FOR_TIER: Record<1 | 2 | 3, number> = { 1: 0, 2: 5, 3: 10 };

export const BOT_FAMILIES: { id: BotFamily; label: string; color: string }[] = [
  { id: 'explorer', label: 'Explorer Bots', color: '#2f6ea8' },
  { id: 'farmer', label: 'Farm Bots', color: '#d48c28' },
  { id: 'medic', label: 'Care Bots', color: '#439457' },
  { id: 'lake', label: 'Water Bots', color: '#2c98b5' },
];

export const JOBS: JobSpec[] = [
  { family: 'explorer', tier: 1, title: 'Trail Scout', botName: 'Scout Bot', duty: 'Walk the trails and say hi to everyone you meet.', stampsNeeded: 0 },
  { family: 'explorer', tier: 2, title: 'Pathfinder', botName: 'Pathfinder Bot', duty: 'Map new trails and help lost critters find their way home.', stampsNeeded: 5 },
  { family: 'explorer', tier: 3, title: 'Sanctuary Ranger', botName: 'Ranger Bot', duty: 'Watch over every district and keep the whole sanctuary safe.', stampsNeeded: 10 },
  { family: 'farmer', tier: 1, title: 'Sprout Helper', botName: 'Sprout Bot', duty: 'Water the potato beds and count the new sprouts.', stampsNeeded: 0 },
  { family: 'farmer', tier: 2, title: 'Harvest Hand', botName: 'Harvest Bot', duty: 'Dig up ripe potatoes and load them for the animals.', stampsNeeded: 5 },
  { family: 'farmer', tier: 3, title: 'Field Planner', botName: 'Planner Bot', duty: 'Plan the fields so every animal on Earth gets fed.', stampsNeeded: 10 },
  { family: 'medic', tier: 1, title: 'Clinic Helper', botName: 'Helper Bot', duty: 'Bring blankets and snacks to critters at the RoboVet Clinic.', stampsNeeded: 0 },
  { family: 'medic', tier: 2, title: 'Paw Tech', botName: 'Paw Tech Bot', duty: 'Help fit gentle robot paws and tails on injured pets.', stampsNeeded: 5 },
  { family: 'medic', tier: 3, title: 'RoboVet', botName: 'RoboVet Bot', duty: 'Lead the clinic and welcome new RoboPets to the family.', stampsNeeded: 10 },
  { family: 'lake', tier: 1, title: 'Ripple Watcher', botName: 'Ripple Bot', duty: 'Check the water and wave to the RoboDuckies.', stampsNeeded: 0 },
  { family: 'lake', tier: 2, title: 'River Guide', botName: 'River Bot', duty: 'Help RoboDuckies carry friends around the river.', stampsNeeded: 5 },
  { family: 'lake', tier: 3, title: 'Lake Keeper', botName: 'Keeper Bot', duty: 'Keep the Great Lakes clean and sparkling for everyone.', stampsNeeded: 10 },
];

export const LIGHTING_PRESETS: Record<TimeOfDay, LightingPreset> = {
  morning: {
    id: 'morning',
    label: 'Morning',
    skyTop: 0x3b96d6,
    skyHorizon: 0xbde6f5,
    fogColor: 0xc2e6f0,
    fogDensity: 0.0046,
    sunColor: 0xfff0cc,
    sunIntensity: 1.45,
    sunPos: [38, 48, 28],
    hemiSky: 0x8fd0f5,
    hemiGround: 0x3f7337,
    hemiIntensity: 0.62,
    rimColor: 0xffebc2,
    rimIntensity: 0.35,
    exposure: 0.9,
    waterShallow: 0x1e8eb3,
    waterDeep: 0x125a7a,
    lampGlow: 0.3,
  },
  golden: {
    id: 'golden',
    label: 'Golden Hour',
    skyTop: 0x33609e,
    skyHorizon: 0xf7b97e,
    fogColor: 0xebbb8e,
    fogDensity: 0.0054,
    sunColor: 0xffba69,
    sunIntensity: 1.65,
    sunPos: [-48, 24, 20],
    hemiSky: 0xf2c18a,
    hemiGround: 0x3e4f30,
    hemiIntensity: 0.55,
    rimColor: 0xff984d,
    rimIntensity: 0.55,
    exposure: 0.92,
    waterShallow: 0x267e9e,
    waterDeep: 0x174463,
    lampGlow: 0.95,
  },
  dusk: {
    id: 'dusk',
    label: 'Firefly Dusk',
    skyTop: 0x16294a,
    skyHorizon: 0x415880,
    fogColor: 0x2e4263,
    fogDensity: 0.0072,
    sunColor: 0x9ab8ed,
    sunIntensity: 0.72,
    sunPos: [-28, 36, -24],
    hemiSky: 0x496599,
    hemiGround: 0x203329,
    hemiIntensity: 0.5,
    rimColor: 0xf4be5d,
    rimIntensity: 0.45,
    exposure: 0.95,
    waterShallow: 0x1c5c78,
    waterDeep: 0x0e2a40,
    lampGlow: 2.2,
  },
};
