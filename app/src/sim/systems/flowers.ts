import type { GameState } from '../state';
import {
  TUNING,
  flowerYieldForTier,
  nearestEmptyMeadowTile,
  plantFlowerAt,
} from '../state';

export function flowerSystem(state: GameState, dtMs: number): void {
  for (let i = state.flowers.length - 1; i >= 0; i--) {
    const f = state.flowers[i];
    if (f.growthMs > 0) {
      f.growthMs -= dtMs;
      if (f.growthMs < 0) f.growthMs = 0;
      continue;
    }
    if (f.yieldRemaining === 0 && f.regrowTimerMs > 0) {
      f.regrowTimerMs -= dtMs;
      if (f.regrowTimerMs <= 0) {
        f.regrowTimerMs = 0;
        f.yieldRemaining = flowerYieldForTier(f.tier, state);
      }
    }
    f.lifespanMs -= dtMs;
    if (f.lifespanMs <= 0) {
      state.flowers.splice(i, 1);
    }
  }

  if (state.flowers.length < TUNING.NATURAL_FLOWER_BASELINE) {
    const chance = dtMs / TUNING.NATURAL_FLOWER_AVG_INTERVAL_MS;
    if (Math.random() < chance) {
      const tile = nearestEmptyMeadowTile(state, Math.random() * 1280, 700);
      if (tile) plantFlowerAt(state, tile.x, tile.y, 1);
    }
  }
}
