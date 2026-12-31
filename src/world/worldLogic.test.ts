import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateProgress,
  clampToPlayableArea,
  getCurrentDistrict,
  getNearestInteractable,
  groundHeightAt,
  isLakeWater,
  isSanctuaryComplete,
  lakeSignedDistance,
  normalizeAngleDiff,
  resolveObstacleCollision,
  worldToMapCoord,
} from './worldLogic';
import { MEMORIES, OBSTACLES, RESIDENTS } from './worldData';

test('groundHeightAt keeps Central Plaza flat and dips into Lake Michigan cove', () => {
  const plazaH = groundHeightAt(0, 6);
  const lakeH = groundHeightAt(24, 48);
  assert.ok(plazaH > 0, `Expected positive plaza height, got ${plazaH}`);
  assert.ok(lakeH < 0, `Expected negative lake bed height, got ${lakeH}`);
});

test('isLakeWater distinguishes dry land from Great Lakes cove', () => {
  assert.equal(isLakeWater(0, 0), false);
  assert.equal(isLakeWater(-29, -12), false);
  assert.equal(isLakeWater(24, 48), true);
  assert.ok(lakeSignedDistance(24, 48) < -5);
});

test('clampToPlayableArea keeps player out of deep water and within island rim', () => {
  const clampedRim = clampToPlayableArea({ x: 100, z: 0 });
  assert.ok(Math.hypot(clampedRim.x, clampedRim.z) <= 52.1);

  const clampedLake = clampToPlayableArea({ x: 24, z: 48 });
  assert.equal(isLakeWater(clampedLake.x, clampedLake.z), false);
});

test('resolveObstacleCollision pushes player cleanly outside the Beacon Spire', () => {
  const pushed = resolveObstacleCollision({ x: 0, z: -11.5 }, 0.7, OBSTACLES);
  const distFromTower = Math.hypot(pushed.x - 0, pushed.z - -11);
  assert.ok(distFromTower >= 5.89, `Expected >= 5.9, got ${distFromTower}`);
});

test('getCurrentDistrict maps each hub accurately', () => {
  assert.equal(getCurrentDistrict(0, 10), 'plaza');
  assert.equal(getCurrentDistrict(-28, -12), 'tatertown');
  assert.equal(getCurrentDistrict(28, -14), 'robovet');
  assert.equal(getCurrentDistrict(14, 28), 'duckycove');
});

test('getNearestInteractable prioritizes close uncollected memory and links story tabs', () => {
  const nearMem = getNearestInteractable(
    { x: 0, z: 3.0 },
    RESIDENTS,
    MEMORIES,
    new Set(),
    new Set(),
  );
  assert.equal(nearMem?.kind, 'memory');
  assert.equal(nearMem?.id, 'mem-motto');

  const nearSpudnik = getNearestInteractable(
    { x: -24, z: -9 },
    RESIDENTS,
    MEMORIES,
    new Set(['mem-tater-origin']),
    new Set(),
  );
  assert.equal(nearSpudnik?.kind, 'resident');
  assert.equal(nearSpudnik?.id, 'spudnik');
  assert.equal(nearSpudnik?.storyTab, 'tater-story');

  const nearMeow = getNearestInteractable(
    { x: 24.5, z: -8 },
    RESIDENTS,
    MEMORIES,
    new Set(),
    new Set(),
  );
  assert.equal(nearMeow?.id, 'meowmeow');
  assert.equal(nearMeow?.storyTab, 'vet-story');
});

test('worldToMapCoord stays safely inside SVG minimap bounds', () => {
  const center = worldToMapCoord(0, 0, 140);
  assert.equal(center.mx, 70);
  assert.equal(center.my, 70);

  const far = worldToMapCoord(999, -999, 140);
  assert.ok(far.mx >= 8 && far.mx <= 132);
  assert.ok(far.my >= 8 && far.my <= 132);
});

test('calculateProgress and isSanctuaryComplete match expected totals', () => {
  assert.equal(calculateProgress(0, 0, 8, 8), 0);
  assert.equal(calculateProgress(4, 4, 8, 8), 50);
  assert.equal(isSanctuaryComplete(7, 8, 8, 8), false);
  assert.equal(isSanctuaryComplete(8, 8, 8, 8), true);
});

test('normalizeAngleDiff always stays in [-PI, PI]', () => {
  const diff = normalizeAngleDiff(-Math.PI * 1.9, Math.PI * 0.2);
  assert.ok(diff >= -Math.PI && diff <= Math.PI);
});

// --- Travel and jobs ---
import {
  canTrainHop,
  duckyRoute,
  earnedTier,
  getNearestInteractable as nearestWithTravel,
  isRiverWater,
  nextTrainStop,
  recruiterOffer,
  samplePath,
  pathLength,
  trainDestinationsFrom,
} from './worldLogic';
import { DUCKY_DOCKS, TRAIN_STATIONS, WORLD_RADIUS } from './worldData';

test('train runs one hop at a time with Central RoboTown as the hub', () => {
  assert.deepEqual(trainDestinationsFrom('plaza').sort(), ['duckycove', 'robovet', 'tatertown']);
  assert.deepEqual(trainDestinationsFrom('robovet'), ['plaza']);
  assert.equal(canTrainHop('robovet', 'tatertown'), false);
  assert.equal(canTrainHop('robovet', 'plaza'), true);
  assert.equal(nextTrainStop('robovet', 'tatertown'), 'plaza');
  assert.equal(nextTrainStop('plaza', 'tatertown'), 'tatertown');
});

test('every train platform sits inside its own district and on dry, walkable land', () => {
  for (const st of TRAIN_STATIONS) {
    assert.equal(getCurrentDistrict(st.pos.x, st.pos.z), st.district, st.name);
    assert.equal(isLakeWater(st.pos.x, st.pos.z), false, st.name);
    const c = clampToPlayableArea(st.pos);
    assert.ok(Math.hypot(c.x - st.pos.x, c.z - st.pos.z) < 0.01, `${st.name} is outside the walkable area`);
  }
});

test('ducky landings are on walkable land with their ducky waiting in water', () => {
  for (const d of DUCKY_DOCKS) {
    const c = clampToPlayableArea(d.pos);
    assert.ok(Math.hypot(c.x - d.pos.x, c.z - d.pos.z) < 0.01, `${d.name} bank is not walkable`);
    assert.equal(isLakeWater(d.waterPos.x, d.waterPos.z), true, `${d.name} ducky is not in water`);
  }
});

test('river ring sits outside the walkable area and the whole route stays in water', () => {
  assert.equal(isRiverWater(57.5, 0), true);
  assert.equal(isRiverWater(-29, -12), false);
  assert.ok(WORLD_RADIUS - 12 < 54);
  for (const from of DUCKY_DOCKS) {
    for (const to of DUCKY_DOCKS) {
      if (from.id === to.id) continue;
      const route = duckyRoute(from, to);
      const len = pathLength(route);
      for (let s = 0; s <= len; s += 1.5) {
        const p = samplePath(route, s);
        assert.equal(isLakeWater(p.x, p.z), true, `${from.id} -> ${to.id} leaves the water at ${p.x.toFixed(1)},${p.z.toFixed(1)}`);
      }
      const end = samplePath(route, len + 1);
      assert.ok(end.done);
      assert.ok(Math.hypot(end.x - to.waterPos.x, end.z - to.waterPos.z) < 0.01);
    }
  }
});

test('stations and landings show up as interactables', () => {
  const st = TRAIN_STATIONS[0];
  const hint = nearestWithTravel(st.pos, [], [], new Set(), new Set(), TRAIN_STATIONS, DUCKY_DOCKS);
  assert.equal(hint?.kind, 'station');
  const dock = DUCKY_DOCKS[1];
  const dh = nearestWithTravel(dock.pos, [], [], new Set(), new Set(), TRAIN_STATIONS, DUCKY_DOCKS);
  assert.equal(dh?.kind, 'dock');
  assert.equal(dh?.id, dock.id);
});

test('Cogsworth offers upgrades only once stamps are earned, and switches at the same level', () => {
  assert.equal(earnedTier(0), 1);
  assert.equal(earnedTier(5), 2);
  assert.equal(earnedTier(10), 3);

  const fresh = recruiterOffer('explorer', 1, 2);
  assert.equal(fresh.upgrade, null);
  assert.equal(fresh.locked?.stampsToGo, 3);
  assert.equal(fresh.switches.length, 3);
  assert.ok(fresh.switches.every((j) => j.tier === 1 && j.family !== 'explorer'));

  const ready = recruiterOffer('farmer', 1, 6);
  assert.equal(ready.upgrade?.family, 'farmer');
  assert.equal(ready.upgrade?.tier, 2);

  const top = recruiterOffer('medic', 3, 15);
  assert.equal(top.upgrade, null);
  assert.equal(top.locked, null);
});
