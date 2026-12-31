export interface StoryPanel {
  id: string;
  chapter: string;
  title: string;
  caption: string;
  detail: string;
  sceneKey:
    | 'tater-soil'
    | 'tater-rain'
    | 'tater-sprout'
    | 'tater-harvest'
    | 'vet-rescue'
    | 'vet-craft'
    | 'vet-meow'
    | 'vet-dogatron';
  accent: string;
}

export interface VetUpgradeHotspot {
  id: string;
  pet: 'meow' | 'dogatron';
  name: string;
  partLabel: string;
  description: string;
  warmthStat: string;
  soundKind: 'meow' | 'dogatron';
  cx: number;
  cy: number;
}

export interface ColoringPaletteItem {
  name: string;
  hex: string;
}

export interface ColoringRegion {
  id: string;
  label: string;
  hintHex: string;
  d: string;
}

export interface ColoringPageSpec {
  id: 'tatertown' | 'robovet' | 'duckycove';
  title: string;
  subtitle: string;
  regions: ColoringRegion[];
  // Extra non-fillable crisp linework details (eyes, smiles, spokes, grass strokes)
  lineDetailsSvg: string;
}

export const TATER_STORY_PANELS: StoryPanel[] = [
  {
    id: 'tater-1',
    chapter: 'Page 1',
    title: 'Tickle the Soil, Plant with Joy',
    caption:
      'Every sunrise in RoboTaterTown, the Potatobots roll out in tiny gardening overalls to measure soil warmth and moisture with gentle copper whiskers.',
    detail:
      'Instead of noisy machines, they hum soft morning rhythms that wake up sleepy earthworms and keep every row aerated and fluffy.',
    sceneKey: 'tater-soil',
    accent: '#c9935b',
  },
  {
    id: 'tater-2',
    chapter: 'Page 2',
    title: 'Great Lakes Rain-Sipping',
    caption:
      'Tall sunlit windmills pump crystal-clear rainwater gathered from Lake Michigan mist into winding bamboo drip-channels across every raised bed.',
    detail:
      'Not a single drop is wasted! Smart leaf-sensors whisper when a potato patch is thirsty and pause the sprinklers the moment the soil smiles.',
    sceneKey: 'tater-rain',
    accent: '#2c98b5',
  },
  {
    id: 'tater-3',
    chapter: 'Page 3',
    title: 'Sunbeam Balancing & Sprout Songs',
    caption:
      'Mirror-petals atop the glass greenhouse tilt slowly all afternoon, sharing warm golden sunlight evenly between shy baby tubers and tall leafy greens.',
    detail:
      'Farmer Tater-2 leads the daily Sunbeam Stretcher dance so every potato grows plump, golden, and bursting with goodness.',
    sceneKey: 'tater-sprout',
    accent: '#439457',
  },
  {
    id: 'tater-4',
    chapter: 'Page 4',
    title: 'The Great Golden Harvest Parade',
    caption:
      'When harvest day arrives, wooden crates brim with Russets, Yukon Golds, and sweet purple taters bound for every sanctuary town across Earth!',
    detail:
      'The Potatobots even save every stray peel for cozy compost blankets — turning yesterday’s scraps into tomorrow’s feasts.',
    sceneKey: 'tater-harvest',
    accent: '#e6a82e',
  },
];

export const VET_STORY_PANELS: StoryPanel[] = [
  {
    id: 'vet-1',
    chapter: 'Page 1',
    title: 'Listening for Friends in Need',
    caption:
      'Whenever an animal slips in the woods or gets tired near the Great Lakes shore, Dogatrons pick up the call with their curved radar ears and guide Dr. Bolt straight to the spot.',
    detail:
      'No creature is too tiny or too shy — the clinic motto sits right above the bright arched door: "Kind Paws, Open Hearts."',
    sceneKey: 'vet-rescue',
    accent: '#2f6ea8',
  },
  {
    id: 'vet-2',
    chapter: 'Page 2',
    title: 'Custom-Fit Robotic Extremities',
    caption:
      'Inside the sunlit RoboVet workshop, Dr. Bolt crafts feather-light paws, springy legs, and padded copper joints shaped carefully for each animal’s natural walk.',
    detail:
      'Every piece uses soft solar-charged bearings and rounded corners so injured critters heal comfortably and discover joyful new abilities.',
    sceneKey: 'vet-craft',
    accent: '#439457',
  },
  {
    id: 'vet-3',
    chapter: 'Page 3',
    title: 'Meet Meow Meow: Warmth & Calm',
    caption:
      'After getting a gleaming bionic hind leg and a soothing amber belly core, Meow Meow became RoboTown’s beloved personal heater and worry-melting purr champion.',
    detail:
      'Whenever a young robot feels nervous before a storm, Meow Meow curls up beside them and radiates gentle windowsill warmth.',
    sceneKey: 'vet-meow',
    accent: '#e07b42',
  },
  {
    id: 'vet-4',
    chapter: 'Page 4',
    title: 'The Loyal Dogatron Patrol',
    caption:
      'Inspired by the classic friendship between a boy and his dog, Dogatrons combine playful tail-wagging devotion with long-range sensory ears and rescue beacons.',
    detail:
      'They run across the meadow every afternoon, greeting travelers and alerting the clinic whenever another woodland pet needs a helping hand.',
    sceneKey: 'vet-dogatron',
    accent: '#2f6ea8',
  },
];

export const VET_UPGRADE_HOTSPOTS: VetUpgradeHotspot[] = [
  {
    id: 'meow-heater',
    pet: 'meow',
    name: 'Solar Belly Heater Core',
    partLabel: 'Meow Meow · Comfort',
    description:
      'Stores afternoon sunshine and glows with gentle amber warmth — soothing cold paws and relieving anxiety like a cozy blanket.',
    warmthStat: '38°C cozy purr',
    soundKind: 'meow',
    cx: 158,
    cy: 126,
  },
  {
    id: 'meow-paw',
    pet: 'meow',
    name: 'Feather-Light Bionic Leg',
    partLabel: 'Meow Meow · Mobility',
    description:
      'A padded copper-and-cream robotic hind leg that flexes softly on landings so Meow Meow can leap onto sunny garden benches again.',
    warmthStat: 'Soft-spring joint',
    soundKind: 'meow',
    cx: 112,
    cy: 158,
  },
  {
    id: 'meow-tail',
    pet: 'meow',
    name: 'Calm-Wave Tail Beacon',
    partLabel: 'Meow Meow · Serenity',
    description:
      'Emits a steady golden glow at dusk and swishes slowly to signal friends that it is story time and everything is safe.',
    warmthStat: 'Evening nightlight',
    soundKind: 'meow',
    cx: 70,
    cy: 108,
  },
  {
    id: 'dog-ears',
    pet: 'dogatron',
    name: 'Parabolic Sensory Ears',
    partLabel: 'Dogatron · Rescue',
    description:
      'Enhanced listening dishes that hear faint chirps, rustles, and whines across the prairie to locate injured animals quickly.',
    warmthStat: 'Wide-range listen',
    soundKind: 'dogatron',
    cx: 215,
    cy: 64,
  },
  {
    id: 'dog-paw',
    pet: 'dogatron',
    name: 'All-Terrain Rescue Paws',
    partLabel: 'Dogatron · Strength',
    description:
      'Grippy, waterproof robotic forelegs built for muddy riverbanks, snowy winters, and gentle carries back to the clinic.',
    warmthStat: 'Mud & snow ready',
    soundKind: 'dogatron',
    cx: 196,
    cy: 162,
  },
  {
    id: 'dog-tail',
    pet: 'dogatron',
    name: 'Emergency Signal Tail',
    partLabel: 'Dogatron · Beacon',
    description:
      'Wags at top speed when happy and sends out a friendly blue chime straight to Dr. Bolt when another pet needs care.',
    warmthStat: 'Instant alert',
    soundKind: 'dogatron',
    cx: 74,
    cy: 98,
  },
];

export const COLORING_PALETTE: ColoringPaletteItem[] = [
  { name: 'Sunny Yellow', hex: '#f4be2d' },
  { name: 'Tater Russet', hex: '#c98e54' },
  { name: 'Sprout Green', hex: '#52a35f' },
  { name: 'Meadow Sage', hex: '#88c47a' },
  { name: 'Sky Blue', hex: '#8fd0ef' },
  { name: 'Lake Teal', hex: '#2c98b5' },
  { name: 'Cobalt Bot', hex: '#2f6ea8' },
  { name: 'Warm Copper', hex: '#e07b42' },
  { name: 'Rosy Coral', hex: '#e86f7b' },
  { name: 'Cream Ivory', hex: '#f7f1e3' },
  { name: 'Barn Red', hex: '#c95647' },
  { name: 'Lilac Dusk', hex: '#9b8ec7' },
];

export const COLORING_PAGES: ColoringPageSpec[] = [
  {
    id: 'tatertown',
    title: 'Spudnik in RoboTaterTown',
    subtitle: 'Color the Potatobot, solar greenhouse, windmill, and golden potato rows!',
    regions: [
      {
        id: 'sky',
        label: 'Sky',
        hintHex: '#8fd0ef',
        d: 'M0,0 H640 V250 Q480,220 320,245 Q160,270 0,240 Z',
      },
      {
        id: 'sun',
        label: 'Sun',
        hintHex: '#f4be2d',
        d: 'M556,22 A36,36 0 1,0 556,94 A36,36 0 1,0 556,22 Z',
      },
      {
        id: 'cloud',
        label: 'Fluffy Cloud',
        hintHex: '#f7f1e3',
        d: 'M218,86 C218,52 268,46 286,66 C306,42 356,52 356,86 Z',
      },
      {
        id: 'hills',
        label: 'Back Hills',
        hintHex: '#88c47a',
        d: 'M0,240 Q160,200 320,235 Q490,205 640,235 V320 H0 Z',
      },
      {
        id: 'barn-roof',
        label: 'Barn Roof',
        hintHex: '#c95647',
        d: 'M36,188 L112,130 L188,188 Z',
      },
      {
        id: 'barn-wall',
        label: 'Barn Wall',
        hintHex: '#f7f1e3',
        d: 'M48,188 H176 V278 H48 Z',
      },
      {
        id: 'barn-door',
        label: 'Barn Door',
        hintHex: '#c98e54',
        d: 'M86,218 H138 V278 H86 Z',
      },
      {
        id: 'windmill-tower',
        label: 'Windmill Tower',
        hintHex: '#f7f1e3',
        d: 'M468,148 L488,148 L508,284 H448 Z',
      },
      {
        id: 'windmill-blade-1',
        label: 'Top Blade',
        hintHex: '#2f6ea8',
        d: 'M478,148 L466,86 L490,86 Z',
      },
      {
        id: 'windmill-blade-2',
        label: 'Right Blade',
        hintHex: '#2f6ea8',
        d: 'M478,148 L540,136 L540,160 Z',
      },
      {
        id: 'windmill-blade-3',
        label: 'Bottom Blade',
        hintHex: '#2f6ea8',
        d: 'M478,148 L490,210 L466,210 Z',
      },
      {
        id: 'windmill-blade-4',
        label: 'Left Blade',
        hintHex: '#2f6ea8',
        d: 'M478,148 L416,160 L416,136 Z',
      },
      {
        id: 'ground',
        label: 'Garden Soil',
        hintHex: '#88c47a',
        d: 'M0,278 H640 V420 H0 Z',
      },
      {
        id: 'row-left',
        label: 'Left Potato Bed',
        hintHex: '#c98e54',
        d: 'M24,318 Q105,295 190,322 L174,382 Q98,402 18,374 Z',
      },
      {
        id: 'row-right',
        label: 'Right Potato Bed',
        hintHex: '#c98e54',
        d: 'M442,324 Q530,300 618,322 L620,384 Q530,404 452,378 Z',
      },
      {
        id: 'sprout-l1',
        label: 'Sprout Leaf',
        hintHex: '#52a35f',
        d: 'M78,312 C56,282 88,266 96,306 C106,266 138,284 114,314 Z',
      },
      {
        id: 'sprout-r1',
        label: 'Sprout Leaf',
        hintHex: '#52a35f',
        d: 'M518,312 C496,282 528,266 536,306 C546,266 578,284 554,314 Z',
      },
      {
        id: 'bot-body',
        label: 'Potatobot Body',
        hintHex: '#c98e54',
        d: 'M252,226 C252,158 388,158 388,226 C388,296 368,332 320,332 C272,332 252,296 252,226 Z',
      },
      {
        id: 'bot-overalls',
        label: 'Bot Overalls',
        hintHex: '#2f6ea8',
        d: 'M258,256 Q320,276 382,256 C378,308 358,332 320,332 C282,332 262,308 258,256 Z',
      },
      {
        id: 'bot-visor',
        label: 'Bot Visor',
        hintHex: '#8fd0ef',
        d: 'M278,196 H362 A18,18 0 0,1 380,214 V222 A18,18 0 0,1 362,240 H278 A18,18 0 0,1 260,222 V214 A18,18 0 0,1 278,196 Z',
      },
      {
        id: 'bot-leaf-l',
        label: 'Head Sprout Left',
        hintHex: '#52a35f',
        d: 'M320,148 C294,110 264,122 276,144 C288,158 308,156 320,148 Z',
      },
      {
        id: 'bot-leaf-r',
        label: 'Head Sprout Right',
        hintHex: '#52a35f',
        d: 'M320,148 C346,110 376,122 364,144 C352,158 332,156 320,148 Z',
      },
      {
        id: 'bot-arm-l',
        label: 'Left Arm',
        hintHex: '#e07b42',
        d: 'M252,248 C222,252 212,276 226,290 C238,298 252,282 256,266 Z',
      },
      {
        id: 'bot-arm-r',
        label: 'Right Arm',
        hintHex: '#e07b42',
        d: 'M388,248 C418,252 428,276 414,290 C402,298 388,282 384,266 Z',
      },
      {
        id: 'bot-wheel-l',
        label: 'Left Wheel',
        hintHex: '#f4be2d',
        d: 'M266,348 A26,26 0 1,0 318,348 A26,26 0 1,0 266,348 Z',
      },
      {
        id: 'bot-wheel-r',
        label: 'Right Wheel',
        hintHex: '#f4be2d',
        d: 'M322,348 A26,26 0 1,0 374,348 A26,26 0 1,0 322,348 Z',
      },
      {
        id: 'tater-crate',
        label: 'Potato Basket',
        hintHex: '#e07b42',
        d: 'M186,320 H252 L242,374 H196 Z',
      },
      {
        id: 'spud-1',
        label: 'Golden Potato',
        hintHex: '#f4be2d',
        d: 'M198,314 C198,296 224,296 224,314 Z',
      },
      {
        id: 'spud-2',
        label: 'Golden Potato',
        hintHex: '#c98e54',
        d: 'M220,316 C220,298 244,298 244,316 Z',
      },
    ],
    lineDetailsSvg: `
      <line x1="320" y1="168" x2="320" y2="146" stroke="#1d312c" stroke-width="4" stroke-linecap="round"/>
      <circle cx="298" cy="218" r="6" fill="#1d312c"/>
      <circle cx="342" cy="218" r="6" fill="#1d312c"/>
      <path d="M306,228 Q320,238 334,228" fill="none" stroke="#1d312c" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="292" y="280" width="56" height="30" rx="8" fill="none" stroke="#1d312c" stroke-width="3"/>
      <circle cx="292" cy="348" r="9" fill="#faf6ee" stroke="#1d312c" stroke-width="3"/>
      <circle cx="348" cy="348" r="9" fill="#faf6ee" stroke="#1d312c" stroke-width="3"/>
      <circle cx="478" cy="148" r="10" fill="#faf6ee" stroke="#1d312c" stroke-width="3.5"/>
      <line x1="86" y1="218" x2="138" y2="278" stroke="#1d312c" stroke-width="2.5"/>
      <line x1="138" y1="218" x2="86" y2="278" stroke="#1d312c" stroke-width="2.5"/>
      <circle cx="112" cy="166" r="12" fill="none" stroke="#1d312c" stroke-width="3"/>
      <path d="M40,348 Q106,336 168,350 M468,352 Q530,338 594,352" fill="none" stroke="#1d312c" stroke-width="2.5" stroke-dasharray="6 6"/>
    `,
  },
  {
    id: 'robovet',
    title: 'Meow Meow & Dogatron',
    subtitle: 'Color our RoboPets outside the cozy RoboVet Clinic dome!',
    regions: [
      {
        id: 'sky',
        label: 'Sky',
        hintHex: '#8fd0ef',
        d: 'M0,0 H640 V260 H0 Z',
      },
      {
        id: 'meadow',
        label: 'Clinic Lawn',
        hintHex: '#88c47a',
        d: 'M0,260 H640 V420 H0 Z',
      },
      {
        id: 'clinic-dome',
        label: 'Clinic Dome',
        hintHex: '#f7f1e3',
        d: 'M170,220 A150,120 0 0,1 470,220 Z',
      },
      {
        id: 'clinic-base',
        label: 'Clinic Wall',
        hintHex: '#f7f1e3',
        d: 'M184,220 H456 V290 H184 Z',
      },
      {
        id: 'clinic-heart',
        label: 'Clinic Heart',
        hintHex: '#e86f7b',
        d: 'M320,174 C300,144 268,162 290,192 L320,214 L350,192 C372,162 340,144 320,174 Z',
      },
      {
        id: 'clinic-door',
        label: 'Clinic Door',
        hintHex: '#52a35f',
        d: 'M286,232 A34,34 0 0,1 354,232 V290 H286 Z',
      },
      {
        id: 'meow-body',
        label: 'Meow Meow Body',
        hintHex: '#f7f1e3',
        d: 'M102,276 C102,238 206,238 206,276 C206,330 184,358 154,358 C120,358 102,330 102,276 Z',
      },
      {
        id: 'meow-heater',
        label: 'Heater Belly Core',
        hintHex: '#e07b42',
        d: 'M134,296 A26,28 0 1,0 186,296 A26,28 0 1,0 134,296 Z',
      },
      {
        id: 'meow-head',
        label: 'Meow Meow Head',
        hintHex: '#f7f1e3',
        d: 'M116,204 C116,174 196,174 196,204 C196,238 180,256 156,256 C132,256 116,238 116,204 Z',
      },
      {
        id: 'meow-ear-l',
        label: 'Cat Ear Left',
        hintHex: '#e07b42',
        d: 'M118,194 L122,152 L148,178 Z',
      },
      {
        id: 'meow-ear-r',
        label: 'Cat Ear Right',
        hintHex: '#e07b42',
        d: 'M194,194 L190,152 L164,178 Z',
      },
      {
        id: 'meow-paw',
        label: 'Bionic Hind Leg',
        hintHex: '#2f6ea8',
        d: 'M86,314 H126 L122,366 H90 Z',
      },
      {
        id: 'meow-tail',
        label: 'Cat Tail',
        hintHex: '#f4be2d',
        d: 'M102,318 C54,316 40,264 68,242 C82,254 74,294 102,298 Z',
      },
      {
        id: 'dog-body',
        label: 'Dogatron Body',
        hintHex: '#c98e54',
        d: 'M394,264 H514 A36,36 0 0,1 550,300 V318 A28,28 0 0,1 522,346 H408 A36,36 0 0,1 372,310 V286 A22,22 0 0,1 394,264 Z',
      },
      {
        id: 'dog-head',
        label: 'Dogatron Head',
        hintHex: '#c98e54',
        d: 'M468,188 C468,158 552,158 552,188 C552,228 538,248 510,248 C482,248 468,228 468,188 Z',
      },
      {
        id: 'dog-ear-l',
        label: 'Radar Ear Left',
        hintHex: '#2f6ea8',
        d: 'M468,184 L434,142 L472,156 Z',
      },
      {
        id: 'dog-ear-r',
        label: 'Radar Ear Right',
        hintHex: '#2f6ea8',
        d: 'M552,184 L586,142 L548,156 Z',
      },
      {
        id: 'dog-paw-l',
        label: 'Rescue Foreleg',
        hintHex: '#f7f1e3',
        d: 'M424,332 H458 V380 H424 Z',
      },
      {
        id: 'dog-paw-r',
        label: 'Rescue Foreleg',
        hintHex: '#f7f1e3',
        d: 'M486,332 H520 V380 H486 Z',
      },
      {
        id: 'dog-tail',
        label: 'Beacon Tail',
        hintHex: '#f4be2d',
        d: 'M374,274 L334,218 L354,206 L392,262 Z',
      },
    ],
    lineDetailsSvg: `
      <circle cx="140" cy="208" r="5" fill="#1d312c"/>
      <circle cx="172" cy="208" r="5" fill="#1d312c"/>
      <path d="M150,220 L162,220 L156,227 Z" fill="#1d312c"/>
      <path d="M142,230 Q156,238 170,230" fill="none" stroke="#1d312c" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="100" y1="214" x2="128" y2="218" stroke="#1d312c" stroke-width="2.5"/>
      <line x1="100" y1="224" x2="128" y2="224" stroke="#1d312c" stroke-width="2.5"/>
      <line x1="184" y1="218" x2="212" y2="214" stroke="#1d312c" stroke-width="2.5"/>
      <line x1="184" y1="224" x2="212" y2="224" stroke="#1d312c" stroke-width="2.5"/>
      <circle cx="494" cy="196" r="5.5" fill="#1d312c"/>
      <circle cx="528" cy="196" r="5.5" fill="#1d312c"/>
      <ellipse cx="511" cy="212" rx="10" ry="7" fill="#1d312c"/>
      <path d="M494,226 Q511,238 528,226" fill="none" stroke="#1d312c" stroke-width="3" stroke-linecap="round"/>
      <circle cx="344" cy="206" r="9" fill="#f4be2d" stroke="#1d312c" stroke-width="3"/>
      <path d="M142,296 H178 M160,278 V314" stroke="#faf6ee" stroke-width="4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'duckycove',
    title: 'Great Lakes RoboDuckies',
    subtitle: 'Color Captain Quackers, the lighthouse, and the sparkling water!',
    regions: [
      {
        id: 'sky',
        label: 'Sky',
        hintHex: '#8fd0ef',
        d: 'M0,0 H640 V236 H0 Z',
      },
      {
        id: 'water',
        label: 'Lake Water',
        hintHex: '#2c98b5',
        d: 'M0,236 H640 V420 H0 Z',
      },
      {
        id: 'cloud',
        label: 'Cloud',
        hintHex: '#f7f1e3',
        d: 'M98,92 C98,58 148,54 162,74 C180,50 228,58 228,92 Z',
      },
      {
        id: 'lh-island',
        label: 'Rocky Point',
        hintHex: '#88c47a',
        d: 'M430,238 Q525,190 640,224 V268 H430 Z',
      },
      {
        id: 'lh-tower',
        label: 'Lighthouse Tower',
        hintHex: '#f7f1e3',
        d: 'M518,96 H564 L578,224 H504 Z',
      },
      {
        id: 'lh-stripe',
        label: 'Lighthouse Stripe',
        hintHex: '#c95647',
        d: 'M511,148 H571 L574,180 H508 Z',
      },
      {
        id: 'lh-roof',
        label: 'Lighthouse Roof',
        hintHex: '#c95647',
        d: 'M506,96 L541,54 L576,96 Z',
      },
      {
        id: 'duck-body',
        label: 'Ducky Body',
        hintHex: '#f4be2d',
        d: 'M154,284 C154,230 280,230 330,248 C362,260 390,228 408,242 C416,296 368,348 274,348 C190,348 154,322 154,284 Z',
      },
      {
        id: 'duck-head',
        label: 'Ducky Head',
        hintHex: '#f4be2d',
        d: 'M162,190 A64,62 0 1,0 290,190 A64,62 0 1,0 162,190 Z',
      },
      {
        id: 'duck-beak',
        label: 'Ducky Beak',
        hintHex: '#e07b42',
        d: 'M122,196 C122,178 168,178 168,196 C168,214 122,216 122,196 Z',
      },
      {
        id: 'duck-wing',
        label: 'Ducky Wing',
        hintHex: '#f7f1e3',
        d: 'M242,276 C242,250 326,248 342,286 C318,318 242,318 242,276 Z',
      },
      {
        id: 'duck-collar',
        label: 'Sensor Collar',
        hintHex: '#2f6ea8',
        d: 'M176,242 Q228,262 280,242 V262 Q228,282 176,262 Z',
      },
      {
        id: 'lily-1',
        label: 'Lily Pad',
        hintHex: '#52a35f',
        d: 'M74,358 A44,18 0 1,0 162,358 A44,18 0 1,0 74,358 Z',
      },
      {
        id: 'lily-flower',
        label: 'Water Flower',
        hintHex: '#e86f7b',
        d: 'M102,344 L118,318 L134,344 Z',
      },
      {
        id: 'small-duck',
        label: 'Little Ducky',
        hintHex: '#f4be2d',
        d: 'M438,324 C438,292 504,292 518,308 C528,318 538,306 544,316 C544,348 518,362 478,362 C448,362 438,346 438,324 Z',
      },
    ],
    lineDetailsSvg: `
      <circle cx="198" cy="182" r="8" fill="#1d312c"/>
      <circle cx="195" cy="179" r="2.5" fill="#faf6ee"/>
      <path d="M408,242 L434,230 L434,254 Z" fill="#2f6ea8" stroke="#1d312c" stroke-width="3"/>
      <path d="M42,300 Q96,286 144,302 M388,376 Q466,358 558,378 M208,382 Q290,368 370,384" fill="none" stroke="#1d312c" stroke-width="3" stroke-linecap="round"/>
      <rect x="526" y="76" width="30" height="20" fill="#f4be2d" stroke="#1d312c" stroke-width="3"/>
      <circle cx="468" cy="316" r="4" fill="#1d312c"/>
    `,
  },
];
