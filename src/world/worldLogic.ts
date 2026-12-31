import type {
  BotFamily,
  DistrictId,
  DuckyDockSpec,
  InteractableHint,
  JobSpec,
  MemorySpec,
  ObstacleCollider,
  ResidentSpec,
  TrainStationSpec,
  Vec2,
} from './types';
import {
  DISTRICTS,
  JOBS,
  RIVER_INNER,
  RIVER_MID,
  RIVER_OUTER,
  STAMPS_FOR_TIER,
  WORLD_RADIUS,
} from './worldData';

/**
 * Returns the gentle elevation of RoboTown terrain at (x, z).
 * Central Plaza stays flat for crisp architecture, shoreline slopes gently
 * into Lake Michigan in the south-east quadrant.
 */
export function groundHeightAt(x: number, z: number): number {
  const distCenter = Math.hypot(x, z);
  const lakeSigned = lakeSignedDistance(x, z);

  // Underwater / sandy shore slope
  if (lakeSigned < 0) {
    return Math.max(-1.6, lakeSigned * 0.22);
  }
  if (lakeSigned < 4.5) {
    return (lakeSigned / 4.5) * 0.18;
  }

  // Gentle rolling prairie hills toward outer rim (keep plaza & hubs flat)
  let h = 0.18;
  if (distCenter > 18) {
    const t = Math.min(1, (distCenter - 18) / 28);
    h += Math.sin(x * 0.085) * Math.cos(z * 0.08) * 0.9 * t;
    h += Math.max(0, (distCenter - 46) * 0.12);
  }

  // Flatten slightly around TaterTown beds and RoboVet lawn
  const taterD = Math.hypot(x + 29, z + 12);
  if (taterD < 14) {
    const blend = Math.max(0, Math.min(1, (14 - taterD) / 6));
    h = h * (1 - blend) + 0.24 * blend;
  }
  const vetD = Math.hypot(x - 28, z + 14);
  if (vetD < 14) {
    const blend = Math.max(0, Math.min(1, (14 - vetD) / 6));
    h = h * (1 - blend) + 0.22 * blend;
  }

  // Carve the RoboDucky river ring around the edge of town
  const riverDepth = riverInsideDistance(x, z);
  if (riverDepth > -2.2) {
    const bed = -1.25;
    if (riverDepth >= 0.8) {
      h = bed;
    } else {
      const t = (riverDepth + 2.2) / 3.0; // 0 at top of bank, 1 at river bed
      h = h * (1 - t) + bed * t;
    }
  }

  return h;
}

/**
 * Positive inside the river ring (how far in from the nearest bank), negative on land.
 */
export function riverInsideDistance(x: number, z: number): number {
  const d = Math.hypot(x, z);
  return Math.min(d - RIVER_INNER, RIVER_OUTER - d);
}

export function isRiverWater(x: number, z: number): boolean {
  return riverInsideDistance(x, z) > 0.6;
}

/**
 * Positive on dry land, negative inside the Great Lakes cove.
 * Shoreline curves gracefully across the south-east corner.
 */
export function lakeSignedDistance(x: number, z: number): number {
  const coveCenterX = 24;
  const coveCenterZ = 48;
  const coveRadius = 21 + Math.sin((x - 10) * 0.14) * 2.5;
  const dCove = Math.hypot(x - coveCenterX, z - coveCenterZ) - coveRadius;
  // Also curve outer shore beyond south-east edge
  return dCove;
}

export function isLakeWater(x: number, z: number): boolean {
  return lakeSignedDistance(x, z) < -0.6 || isRiverWater(x, z);
}

export function clampToPlayableArea(pos: Vec2, maxRadius = WORLD_RADIUS - 12): Vec2 {
  const out = { x: pos.x, z: pos.z };
  const dist = Math.hypot(out.x, out.z);
  if (dist > maxRadius && dist > 0) {
    const scale = maxRadius / dist;
    out.x *= scale;
    out.z *= scale;
  }

  // Keep player on the sandy shore / boardwalk rather than walking deep into lake
  const waterDist = lakeSignedDistance(out.x, out.z);
  if (waterDist < 0.35) {
    const dx = out.x - 24;
    const dz = out.z - 48;
    const len = Math.hypot(dx, dz) || 1;
    const push = 0.35 - waterDist;
    out.x += (dx / len) * push;
    out.z += (dz / len) * push;
  }

  return out;
}

export function resolveObstacleCollision(
  pos: Vec2,
  playerRadius: number,
  obstacles: ObstacleCollider[],
): Vec2 {
  let x = pos.x;
  let z = pos.z;

  for (const obs of obstacles) {
    const dx = x - obs.x;
    const dz = z - obs.z;
    const minDist = obs.radius + playerRadius;
    const dSq = dx * dx + dz * dz;
    if (dSq < minDist * minDist) {
      const d = Math.sqrt(dSq) || 0.001;
      x = obs.x + (dx / d) * minDist;
      z = obs.z + (dz / d) * minDist;
    }
  }

  return { x, z };
}

export function getCurrentDistrict(x: number, z: number): DistrictId {
  let best: DistrictId = 'plaza';
  let bestScore = Infinity;

  for (const d of DISTRICTS) {
    const dist = Math.hypot(x - d.center.x, z - d.center.z);
    if (dist <= d.radius && dist < bestScore) {
      bestScore = dist;
      best = d.id;
    }
  }
  return best;
}

export function getNearestInteractable(
  playerPos: Vec2,
  residents: ResidentSpec[],
  memories: MemorySpec[],
  collectedMemoryIds: Set<string>,
  greetedIds: Set<string>,
  stations: TrainStationSpec[] = [],
  docks: DuckyDockSpec[] = [],
): InteractableHint | null {
  let best: InteractableHint | null = null;

  for (const st of stations) {
    const dist = Math.hypot(playerPos.x - st.pos.x, playerPos.z - st.pos.z);
    if (dist <= 3.0 && (!best || dist < best.distance)) {
      best = {
        kind: 'station',
        id: st.district,
        title: st.name,
        actionLabel: `Board the train at ${st.name}`,
        distance: dist,
      };
    }
  }

  for (const dock of docks) {
    const dist = Math.hypot(playerPos.x - dock.pos.x, playerPos.z - dock.pos.z);
    if (dist <= 3.4 && (!best || dist < best.distance)) {
      best = {
        kind: 'dock',
        id: dock.id,
        title: dock.name,
        actionLabel: 'Ride a RoboDucky',
        distance: dist,
      };
    }
  }

  for (const mem of memories) {
    if (collectedMemoryIds.has(mem.id)) continue;
    const dist = Math.hypot(playerPos.x - mem.pos.x, playerPos.z - mem.pos.z);
    if (dist <= 3.8 && (!best || dist < best.distance)) {
      best = {
        kind: 'memory',
        id: mem.id,
        title: mem.title,
        actionLabel: `Collect "${mem.title}"`,
        distance: dist,
      };
    }
  }

  for (const res of residents) {
    // Allow slightly wider greet radius for aquatic Captain Quackers on the pier
    const maxDist = res.isAquatic ? 11.5 : 4.6;
    const dist = Math.hypot(playerPos.x - res.pos.x, playerPos.z - res.pos.z);
    if (dist <= maxDist && (!best || dist < best.distance)) {
      const already = greetedIds.has(res.id);
      const storyTab =
        res.district === 'tatertown'
          ? 'tater-story'
          : res.district === 'robovet'
            ? 'vet-story'
            : undefined;
      best = {
        kind: 'resident',
        id: res.id,
        title: res.name,
        actionLabel: already ? `Wave to ${res.name}` : `Say Hi to ${res.name}`,
        distance: dist,
        storyTab,
      };
    }
  }

  return best;
}

export function worldToMapCoord(
  x: number,
  z: number,
  mapSize = 140,
  worldSpan = 52,
): { mx: number; my: number } {
  const mx = mapSize / 2 + (x / worldSpan) * (mapSize / 2 - 10);
  const my = mapSize / 2 + (z / worldSpan) * (mapSize / 2 - 10);
  return {
    mx: Math.max(8, Math.min(mapSize - 8, mx)),
    my: Math.max(8, Math.min(mapSize - 8, my)),
  };
}

export function calculateProgress(
  greetedCount: number,
  memoryCount: number,
  totalResidents: number,
  totalMemories: number,
): number {
  const total = totalResidents + totalMemories;
  if (total <= 0) return 0;
  return Math.min(100, Math.round(((greetedCount + memoryCount) / total) * 100));
}

export function isSanctuaryComplete(
  greetedCount: number,
  memoryCount: number,
  totalResidents: number,
  totalMemories: number,
): boolean {
  return greetedCount >= totalResidents && memoryCount >= totalMemories;
}

export function normalizeAngleDiff(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

// ---------------------------------------------------------------------------
// Train: one hop at a time. Central RoboTown is the hub.
// ---------------------------------------------------------------------------

/** Where the train can take you from a district in a single hop. */
export function trainDestinationsFrom(from: DistrictId): DistrictId[] {
  if (from === 'plaza') {
    return DISTRICTS.filter((d) => d.id !== 'plaza').map((d) => d.id);
  }
  return ['plaza'];
}

export function canTrainHop(from: DistrictId, to: DistrictId): boolean {
  return from !== to && trainDestinationsFrom(from).includes(to);
}

/**
 * The stop the train actually goes to when you ask for `to`.
 * If it is more than one hop away you ride to Central RoboTown first.
 */
export function nextTrainStop(from: DistrictId, to: DistrictId): DistrictId {
  if (from === to) return to;
  return canTrainHop(from, to) ? to : 'plaza';
}

// ---------------------------------------------------------------------------
// RoboDucky river rides
// ---------------------------------------------------------------------------

function wrapAngle(a: number): number {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Water path a RoboDucky swims from one dock to another:
 * out to the middle of the river, around the ring the short way, then in to the far dock.
 */
export function duckyRoute(from: DuckyDockSpec, to: DuckyDockSpec, stepRadians = 0.08): Vec2[] {
  const pts: Vec2[] = [{ ...from.waterPos }];
  const a0 = Math.atan2(from.waterPos.z, from.waterPos.x);
  const a1 = Math.atan2(to.waterPos.z, to.waterPos.x);
  const sweep = wrapAngle(a1 - a0);
  const steps = Math.max(2, Math.ceil(Math.abs(sweep) / stepRadians));
  for (let i = 0; i <= steps; i++) {
    const a = a0 + (sweep * i) / steps;
    pts.push({ x: Math.cos(a) * RIVER_MID, z: Math.sin(a) * RIVER_MID });
  }
  pts.push({ ...to.waterPos });
  return pts;
}

export function pathLength(pts: Vec2[]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
  }
  return len;
}

/** Point and heading at distance `s` along a polyline. */
export function samplePath(pts: Vec2[], s: number): { x: number; z: number; heading: number; done: boolean } {
  let remaining = Math.max(0, s);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const seg = Math.hypot(b.x - a.x, b.z - a.z);
    if (remaining <= seg || i === pts.length - 1) {
      const t = seg > 0 ? Math.min(1, remaining / seg) : 1;
      return {
        x: a.x + (b.x - a.x) * t,
        z: a.z + (b.z - a.z) * t,
        heading: Math.atan2(b.x - a.x, b.z - a.z),
        done: i === pts.length - 1 && remaining >= seg,
      };
    }
    remaining -= seg;
  }
  const last = pts[pts.length - 1];
  return { x: last.x, z: last.z, heading: 0, done: true };
}

// ---------------------------------------------------------------------------
// Jobs and bot upgrades (offered only by Cogsworth, the robo-recruiter)
// ---------------------------------------------------------------------------

export function getJob(family: BotFamily, tier: 1 | 2 | 3): JobSpec {
  return JOBS.find((j) => j.family === family && j.tier === tier) ?? JOBS[0];
}

/** Highest tier a player's stamps (friends greeted + memories found) have earned. */
export function earnedTier(stamps: number): 1 | 2 | 3 {
  if (stamps >= STAMPS_FOR_TIER[3]) return 3;
  if (stamps >= STAMPS_FOR_TIER[2]) return 2;
  return 1;
}

export interface RecruiterOffer {
  current: JobSpec;
  /** Next job up in the same family, if the player has earned it. */
  upgrade: JobSpec | null;
  /** Next job up in the same family that is still locked, with stamps still needed. */
  locked: { job: JobSpec; stampsToGo: number } | null;
  /** Other bot families the player can switch to, at their current tier. */
  switches: JobSpec[];
}

export function recruiterOffer(family: BotFamily, tier: 1 | 2 | 3, stamps: number): RecruiterOffer {
  const current = getJob(family, tier);
  const earned = earnedTier(stamps);
  let upgrade: JobSpec | null = null;
  let locked: RecruiterOffer['locked'] = null;
  if (tier < 3) {
    const next = getJob(family, (tier + 1) as 2 | 3);
    if (earned > tier) {
      upgrade = next;
    } else {
      locked = { job: next, stampsToGo: Math.max(0, next.stampsNeeded - stamps) };
    }
  }
  const switches = JOBS.filter((j) => j.family !== family && j.tier === tier);
  return { current, upgrade, locked, switches };
}
