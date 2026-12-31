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
