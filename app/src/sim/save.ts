import type { GameState } from './state';
import {
  createInitialState,
  syncPollenDotsToScalar,
  seedFlowerPositions,
  flowerLifespanForTier,
} from './state';

const STORAGE_KEY = 'gnorpbuzz.save.v11';
const LEGACY_KEYS = [
  'gnorpbuzz.save.v1',
  'gnorpbuzz.save.v2',
  'gnorpbuzz.save.v3',
  'gnorpbuzz.save.v4',
  'gnorpbuzz.save.v5',
  'gnorpbuzz.save.v6',
  'gnorpbuzz.save.v7',
  'gnorpbuzz.save.v8',
  'gnorpbuzz.save.v9',
  'gnorpbuzz.save.v10',
];

export function serialize(state: GameState): string {
  return JSON.stringify(state);
}

export function deserialize(blob: string): GameState {
  const parsed = JSON.parse(blob) as Partial<GameState> & { hives?: unknown };
  const base = createInitialState();

  if ('hives' in parsed || !parsed.hive || !Array.isArray(parsed.hive.cells)) {
    return base;
  }

  const merged = { ...base, ...parsed } as GameState;

  if (typeof merged.hive.honey !== 'number') merged.hive.honey = 0;
  if (typeof merged.hive.honeyCap !== 'number') merged.hive.honeyCap = base.hive.honeyCap;
  if (typeof merged.hive.pollen !== 'number') merged.hive.pollen = 0;
  if (typeof merged.hive.pollenCap !== 'number') merged.hive.pollenCap = base.hive.pollenCap;
  if (typeof merged.hive.wax !== 'number') merged.hive.wax = 0;
  if (typeof merged.hive.waxCap !== 'number') merged.hive.waxCap = base.hive.waxCap;
  if (typeof merged.hive.fertilizer !== 'number') merged.hive.fertilizer = 0;
  if (typeof merged.hive.fertilizerCap !== 'number')
    merged.hive.fertilizerCap = base.hive.fertilizerCap;

  if (!Array.isArray(merged.rockDrops)) merged.rockDrops = [];
  for (const d of merged.rockDrops) {
    d.claimedBy = null;
    if (typeof d.rotation !== 'number') d.rotation = 0;
    if (typeof d.spin !== 'number') d.spin = 0;
    d.liftT = undefined;
    d.liftFromX = undefined;
    d.liftFromY = undefined;
    d.liftToX = undefined;
    d.liftToY = undefined;
  }
  if (typeof merged.digSite.dropBudget !== 'number') merged.digSite.dropBudget = 0;
  if (!Array.isArray(merged.digSite.pendingHits)) merged.digSite.pendingHits = [];
  if (!Array.isArray(merged.digSite.recentStrikes)) merged.digSite.recentStrikes = [];

  if (!merged.flowers) merged.flowers = base.flowers;
  for (const f of merged.flowers) f.claimants = 0;
  const needSeed = merged.flowers.some(
    (f) => typeof f.x !== 'number' || typeof f.y !== 'number',
  );
  if (needSeed) seedFlowerPositions(merged.flowers);
  for (const f of merged.flowers) {
    if (typeof f.hue !== 'number') f.hue = Math.floor(Math.random() * 360);
    if (typeof f.tier !== 'number') f.tier = 1;
    if (typeof f.growthMs !== 'number') f.growthMs = 0;
    if (typeof f.lifespanMs !== 'number') f.lifespanMs = flowerLifespanForTier(f.tier);
  }
  if (!merged.digSite) merged.digSite = base.digSite;
  if (!merged.artifacts) merged.artifacts = { revealed: [], pending: null };
  if (!merged.journal)
    merged.journal = { entries: [], pending: false, dismissedCount: 0 };
  if (!merged.upgrades) merged.upgrades = {};
  if (!merged.ascent) merged.ascent = { phase: 'none', timer: 0 };

  syncPollenDotsToScalar(merged);

  return merged;
}

export function saveToStorage(state: GameState): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, serialize(state));
  } catch {
  }
}

export function loadFromStorage(): GameState | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    for (const k of LEGACY_KEYS) localStorage.removeItem(k);
    const blob = localStorage.getItem(STORAGE_KEY);
    if (!blob) return null;
    return deserialize(blob);
  } catch {
    return null;
  }
}

export function clearStorage(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    for (const k of LEGACY_KEYS) localStorage.removeItem(k);
  } catch {
  }
}
