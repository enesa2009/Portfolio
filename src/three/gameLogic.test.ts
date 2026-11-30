import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkEntityOverlap,
  clampLane,
  computeComboMultiplier,
  computeSectorForScore,
  computeTrackSpeed,
  laneToWorldX,
  SECTOR_TARGET_SCORES,
} from './gameLogic';

test('lane helpers map and clamp lanes within [-1, 0, 1]', () => {
  assert.equal(clampLane(-4), -1);
  assert.equal(clampLane(0), 0);
  assert.equal(clampLane(5), 1);
  assert.equal(laneToWorldX(-1), -2.6);
  assert.equal(laneToWorldX(0), 0);
  assert.equal(laneToWorldX(1), 2.6);
});

test('computeTrackSpeed scales smoothly with time and sector without exceeding cap', () => {
  assert.equal(computeTrackSpeed(0, 1), 14);
  assert.ok(computeTrackSpeed(20, 2) > computeTrackSpeed(0, 1));
  assert.equal(computeTrackSpeed(500, 3), 34);
});

test('computeSectorForScore transitions cleanly across sectors', () => {
  assert.equal(computeSectorForScore(0), 1);
  assert.equal(computeSectorForScore(SECTOR_TARGET_SCORES[0]), 2);
  assert.equal(computeSectorForScore(SECTOR_TARGET_SCORES[1]), 3);
});

test('computeComboMultiplier ramps up cleanly with streak and caps at 5x', () => {
  assert.equal(computeComboMultiplier(0), 1);
  assert.equal(computeComboMultiplier(3), 2);
  assert.equal(computeComboMultiplier(6), 3);
  assert.equal(computeComboMultiplier(30), 5);
});

test('checkEntityOverlap detects close proximity and allows clean jump clearance', () => {
  assert.equal(checkEntityOverlap(0, 0, 0, 0.3, 0.2, 0.4), true);
  // Rover jumped above barrier height
  assert.equal(checkEntityOverlap(0, 1.5, 0, 0, 0.2, 0), false);
  // Different lane
  assert.equal(checkEntityOverlap(-2.6, 0, 0, 0, 0, 0), false);
});
