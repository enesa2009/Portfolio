export type RoverLane = -1 | 0 | 1;

export const LANE_WIDTH = 2.6;
export const SECTOR_TARGET_SCORES = [1200, 2600, 4200] as const;

export function laneToWorldX(lane: RoverLane): number {
  return lane * LANE_WIDTH;
}

export function clampLane(lane: number): RoverLane {
  if (lane <= -1) return -1;
  if (lane >= 1) return 1;
  return 0;
}

export function computeTrackSpeed(elapsedSeconds: number, sector: number): number {
  const base = 14 + (sector - 1) * 3.5;
  return Number(Math.min(34, base + elapsedSeconds * 0.24).toFixed(2));
}

export function computeSectorForScore(score: number): number {
  if (score >= SECTOR_TARGET_SCORES[1]) return 3;
  if (score >= SECTOR_TARGET_SCORES[0]) return 2;
  return 1;
}

export function computeComboMultiplier(combo: number): number {
  return 1 + Math.min(4, Math.floor(Math.max(0, combo) / 3));
}

export function checkEntityOverlap(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  halfWidth = 0.95,
  halfHeight = 1.0,
  halfDepth = 1.05,
): boolean {
  return (
    Math.abs(ax - bx) <= halfWidth &&
    Math.abs(ay - by) <= halfHeight &&
    Math.abs(az - bz) <= halfDepth
  );
}
