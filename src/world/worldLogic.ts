import type {
  DistrictId,
  InteractableHint,
  MemorySpec,
  ObstacleCollider,
  ResidentSpec,
  Vec2,
} from './types';
import { DISTRICTS, WORLD_RADIUS } from './worldData';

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

  return h;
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
  return lakeSignedDistance(x, z) < -0.6;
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
): InteractableHint | null {
  let best: InteractableHint | null = null;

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
