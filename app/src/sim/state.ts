import { WORLD } from '../world/layout';

export type Currency = 'wax' | 'fertilizer';

export type UpgradeRole = 'forager' | 'cantor' | 'wax-worker' | 'fertilizer';

export type UpgradeId =
  | 'forager-swift-wings'
  | 'forager-quick-forage'
  | 'cantor-quicker-cantrip'
  | 'cantor-twin-spark'
  | 'cantor-mana-sip'
  | 'waxworker-swift-haul'
  | 'waxworker-rich-combs'
  | 'waxworker-deep-coffers'
  | 'fertilizer-rich-soil'
  | 'fertilizer-long-bloom'
  | 'fertilizer-quick-sprout';

export interface UpgradeDef {
  id: UpgradeId;
  role: UpgradeRole;
  name: string;
  blurb: string;
  maxTier: number;
  baseCost: number;
  costGrowth: number;
  currency: Currency;
}

export const UPGRADE_DEFS: Record<UpgradeId, UpgradeDef> = {
  'forager-swift-wings': {
    id: 'forager-swift-wings',
    role: 'forager',
    name: 'Swift Wings',
    blurb: '+15% flight speed',
    maxTier: 5,
    baseCost: 4,
    costGrowth: 1.6,
    currency: 'wax',
  },
  'forager-quick-forage': {
    id: 'forager-quick-forage',
    role: 'forager',
    name: 'Quick Forage',
    blurb: '−20% harvest time',
    maxTier: 3,
    baseCost: 5,
    costGrowth: 1.7,
    currency: 'wax',
  },
  'cantor-quicker-cantrip': {
    id: 'cantor-quicker-cantrip',
    role: 'cantor',
    name: 'Quicker Cantrip',
    blurb: '−20% time between sparks',
    maxTier: 5,
    baseCost: 4,
    costGrowth: 1.6,
    currency: 'wax',
  },
  'cantor-twin-spark': {
    id: 'cantor-twin-spark',
    role: 'cantor',
    name: 'Twin Spark',
    blurb: '+25% spark damage',
    maxTier: 3,
    baseCost: 6,
    costGrowth: 1.7,
    currency: 'wax',
  },
  'cantor-mana-sip': {
    id: 'cantor-mana-sip',
    role: 'cantor',
    name: 'Mana Sip',
    blurb: 'Cantrips refund 1 mana every 4 casts',
    maxTier: 3,
    baseCost: 10,
    costGrowth: 1.9,
    currency: 'wax',
  },
  'waxworker-swift-haul': {
    id: 'waxworker-swift-haul',
    role: 'wax-worker',
    name: 'Swift Haul',
    blurb: '+12% wax-worker move speed',
    maxTier: 5,
    baseCost: 4,
    costGrowth: 1.6,
    currency: 'wax',
  },
  'waxworker-rich-combs': {
    id: 'waxworker-rich-combs',
    role: 'wax-worker',
    name: 'Rich Combs',
    blurb: '+1 wax per delivery',
    maxTier: 3,
    baseCost: 7,
    costGrowth: 1.8,
    currency: 'wax',
  },
  'waxworker-deep-coffers': {
    id: 'waxworker-deep-coffers',
    role: 'wax-worker',
    name: 'Deep Coffers',
    blurb: '+15 wax storage',
    maxTier: 3,
    baseCost: 6,
    costGrowth: 1.7,
    currency: 'wax',
  },
  'fertilizer-rich-soil': {
    id: 'fertilizer-rich-soil',
    role: 'fertilizer',
    name: 'Rich Soil',
    blurb: '+25% pollen yield per flower',
    maxTier: 4,
    baseCost: 8,
    costGrowth: 1.7,
    currency: 'fertilizer',
  },
  'fertilizer-long-bloom': {
    id: 'fertilizer-long-bloom',
    role: 'fertilizer',
    name: 'Long Bloom',
    blurb: '+30% flower lifespan',
    maxTier: 4,
    baseCost: 6,
    costGrowth: 1.6,
    currency: 'fertilizer',
  },
  'fertilizer-quick-sprout': {
    id: 'fertilizer-quick-sprout',
    role: 'fertilizer',
    name: 'Quick Sprout',
    blurb: '−20% sapling growth time',
    maxTier: 3,
    baseCost: 10,
    costGrowth: 1.8,
    currency: 'fertilizer',
  },
};

export type CellRole =
  | 'forager'
  | 'honey-worker'
  | 'wax-worker'
  | 'cantor';

export interface HiveCell {
  q: number;
  r: number;
  role: CellRole | null;
}

export interface PollenDot {
  id: string;
  x: number;
  y: number;
}

export interface HiveData {
  id: string;
  pollen: number;
  pollenCap: number;
  pollenDots: PollenDot[];
  wax: number;
  waxCap: number;
  honey: number;
  honeyCap: number;
  fertilizer: number;
  fertilizerCap: number;
  cells: HiveCell[];
}

export type FlowerKind = 'pollen';

export interface FlowerData {
  id: string;
  kind: FlowerKind;
  x: number;
  y: number;
  hue: number;
  tier: 1 | 2 | 3;
  yieldRemaining: number;
  regrowTimerMs: number;
  growthMs: number;
  lifespanMs: number;
  claimants: number;
}

export interface JournalEntry {
  id: string;
  tier: number;
  text: string;
}

export interface ArtifactSpec {
  id: string;
  tier: number;
  reverentName: string;
  realName: string;
  journalText: string;
  nextSiteMaxHp: number;
}

export const ARTIFACTS: ArtifactSpec[] = [
  {
    id: 'first-relic',
    tier: 1,
    reverentName: 'The First Relic',
    realName: 'a plastic bottle cap',
    journalText:
      "Smooth and perfectly round, marked with sacred runes (P · E · P · S · I). It hummed when struck. We hummed back.",
    nextSiteMaxHp: 120,
  },
  {
    id: 'crystalline-cylinder',
    tier: 2,
    reverentName: 'The Crystalline Cylinder',
    realName: 'an empty soda can',
    journalText:
      "A vessel of immense pressure once. The brown elixir is long gone but the cylinder remembers. It still fizzes a little when shaken.",
    nextSiteMaxHp: 320,
  },
  {
    id: 'singing-pebble',
    tier: 3,
    reverentName: 'The Singing Pebble',
    realName: 'an AirPod',
    journalText:
      "It WHISPERED. To me. By name. I wept openly. The colony is concerned but I am at peace. We are not alone.",
    nextSiteMaxHp: 820,
  },
  {
    id: 'sacred-brick',
    tier: 4,
    reverentName: 'The Sacred Brick',
    realName: 'a Lego 2x4',
    journalText:
      "Geometric perfection. Eight studs, arrayed in two rows of four. Surely the gods themselves laid this brick. We have begun to worship it.",
    nextSiteMaxHp: 2200,
  },
  {
    id: 'eternal-duckling',
    tier: 5,
    reverentName: 'The Eternal Duckling',
    realName: 'a rubber duck',
    journalText:
      "It does not decay. It does not feed. It only smiles. The smile has not faded in the days we have studied it. We are beginning to find it unsettling.",
    nextSiteMaxHp: 5800,
  },
  {
    id: 'window-of-visions',
    tier: 6,
    reverentName: 'The Window of Visions',
    realName: 'a cracked iPhone screen',
    journalText:
      "Through the glass, I saw myself, reversed. The reversed-me waved. I did not wave first. I am quite certain I did not wave first.",
    nextSiteMaxHp: 14000,
  },
  {
    id: 'sky-tether',
    tier: 7,
    reverentName: 'The Sky Tether',
    realName: "a child's half-deflated mylar balloon",
    journalText:
      "It still tries to rise. Even half-empty, it strains upward. We will tie ourselves to it. It wants to fly. We want to fly. The flower waits.",
    nextSiteMaxHp: 0,
  },
];

export function artifactForTier(tier: number): ArtifactSpec | null {
  return ARTIFACTS.find((a) => a.tier === tier) ?? null;
}

export type DigSiteState = 'active' | 'revealing' | 'sealed';

export interface DigSiteData {
  id: string;
  tier: number;
  hp: number;
  maxHp: number;
  state: DigSiteState;
  dropBudget: number;
  pendingHits: PendingHit[];
  recentStrikes: { x: number; y: number }[];
}

export interface PendingHit {
  damage: number;
  strikeX: number;
  strikeY: number;
  settleBaseY: number;
  etaMs: number;
}

export type RockDropKind = 'seed' | 'fertilizer';

export interface RockDrop {
  id: string;
  kind: RockDropKind;
  tier: 1 | 2 | 3;
  x: number;
  y: number;
  vx: number;
  vy: number;
  settleX: number;
  settleY: number;
  settled: boolean;
  claimedBy: string | null;
  spawnedAtMs: number;
  rotation: number;
  spin: number;
  tintJitter?: number;
  liftT?: number;
  liftFromX?: number;
  liftFromY?: number;
  liftToX?: number;
  liftToY?: number;
}

export type AscentPhase = 'none' | 'launching' | 'ascending' | 'arrived';

export interface AscentData {
  phase: AscentPhase;
  timer: number;
}

export interface GameState {
  tick: number;
  elapsedMs: number;
  hive: HiveData;
  flowers: FlowerData[];
  digSite: DigSiteData;
  artifacts: {
    revealed: string[];
    pending: string | null;
  };
  journal: { entries: JournalEntry[]; pending: boolean; dismissedCount: number };
  upgrades: Partial<Record<UpgradeId, number>>;
  ascent: AscentData;
  rockDrops: RockDrop[];
}

export const TUNING = {
  BEE_BASE_COST: 2,
  BEE_COST_GROWTH: 1.3,

  CELL_BASE_COST: 6,
  CELL_COST_GROWTH: 1.5,
  MAX_COMB_RADIUS: 4,

  SYNERGY_FORAGER_SPEED: 0.08,
  SYNERGY_CANTOR_DAMAGE: 0.12,

  DIG_SITE_TIER_1_HP: 40,

  HONEY_CAP: 10,
  POLLEN_CAP: 20,
  WAX_CAP: 40,
  FERTILIZER_CAP: 100,

  ROCK_DROP_CAP: 250,
  DROP_RATE_PER_DAMAGE: 1.0,
  DROP_FOSSIL_HONEY_CHANCE: 0.03,
  DROP_FERTILIZER_CHANCE: 0.22,
  SEED_TIER_2_THRESHOLD: 0.85,
  SEED_TIER_3_THRESHOLD: 0.98,
  ROCK_PILE_CORNER_X: 1240,
  ROCK_PILE_FLOOR_Y: 710,
  ROCK_PILE_RIGHT_WALL: 1272,
  ROCK_PILE_LEFT_WALL: 820,
  ROCK_DROP_RADIUS: 6,
  ROCK_DROP_GRAVITY: 1100,
  ROCK_DROP_RESTITUTION: 0.32,
  ROCK_DROP_FRICTION: 0.92,
  ROCK_DROP_AIR_DRAG: 0.25,
  ROCK_DROP_LINEAR_DAMPING: 0.6,
  ROCK_DROP_BOUNCE_FLOOR_VY: 40,
  ROCK_DROP_VEL_THRESHOLD: 35,
  ROCK_DROP_POS_SLOP: 0.5,
  ROCK_DROP_POS_CORRECTION: 0.3,
  ROCK_DROP_POS_ITERATIONS: 12,
  ROCK_DROP_SUBSTEPS: 2,
  ROCK_DROP_SETTLE_VEL: 12,
  ROCK_DROP_WAKE_VEL: 90,
  ROCK_DROP_SETTLED_MASS_RATIO: 22,
  ROCK_DROP_IMPACT_THRESHOLD: 160,
  ROCK_DROP_IMPACT_STRENGTH: 0.42,
  ROCK_DROP_IMPACT_RADIUS: 30,
  CANTOR_MANA_COST: 1,

  CANTOR_BASE_DAMAGE: 0.35,
  CANTOR_CAST_INTERVAL_MS: 2400,
  CANTOR_PROJECTILE_SPEED: 460,
  CANTOR_HOVER_OFFSET_Y: -55,

  SPELL_IDLE_RETRY_MS: 2800,

  WORKER_DEPOSIT_MS: 400,
  WORKER_IDLE_RETRY_MS: 600,
  WAX_RECIPE_POLLEN: 3,
  WAX_KNEAD_MS: 1500,
  ASCENT_LAUNCH_MS: 1200,
  ASCENT_FLIGHT_MS: 5000,

  FLOWER_YIELD: 5,
  FLOWER_REGROW_MS: 60_000,
  SAPLING_GROWTH_MS: 14_000,
  FLOWER_YIELD_TIER_2: 8,
  FLOWER_YIELD_TIER_3: 15,
  FLOWER_LIFESPAN_TIER_1: 60_000,
  FLOWER_LIFESPAN_TIER_2: 120_000,
  FLOWER_LIFESPAN_TIER_3: 240_000,
  NATURAL_FLOWER_BASELINE: 4,
  NATURAL_FLOWER_AVG_INTERVAL_MS: 22_000,

  BEE_SPEED: 90,
  HARVEST_DURATION_MS: 3000,
  IDLE_WANDER_DURATION_MS: 2000,
} as const;

const FLOWER_COUNT = 12;

let flowerIdSeq = 100;
function nextFlowerId(): string {
  flowerIdSeq += 1;
  return `flower-${flowerIdSeq}`;
}

export function seedFlowerPositions(flowers: FlowerData[]): void {
  for (let i = 0; i < flowers.length; i++) {
    const slot = WORLD.MEADOW_FLOWERS[i % WORLD.MEADOW_FLOWERS.length];
    flowers[i].x = slot.x;
    flowers[i].y = slot.y;
  }
}

const OCCUPIED_DISTANCE = 28;
export function nearestEmptyMeadowTile(
  state: GameState,
  fromX: number,
  fromY: number,
): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null;
  let bestDist = Infinity;
  for (const tile of WORLD.MEADOW_TILES) {
    let occupied = false;
    for (const f of state.flowers) {
      const dx = f.x - tile.x;
      const dy = f.y - tile.y;
      if (dx * dx + dy * dy < OCCUPIED_DISTANCE * OCCUPIED_DISTANCE) {
        occupied = true;
        break;
      }
    }
    if (occupied) continue;
    const d = Math.hypot(tile.x - fromX, tile.y - fromY);
    if (d < bestDist) {
      bestDist = d;
      best = tile;
    }
  }
  return best;
}

export function plantFlowerAt(
  state: GameState,
  x: number,
  y: number,
  tier: 1 | 2 | 3,
): FlowerData {
  const flower: FlowerData = {
    id: nextFlowerId(),
    kind: 'pollen',
    x,
    y,
    hue: Math.floor(Math.random() * 360),
    tier,
    yieldRemaining: flowerYieldForTier(tier, state),
    regrowTimerMs: 0,
    growthMs: saplingGrowthMs(state),
    lifespanMs: flowerLifespanForTier(tier, state),
    claimants: 0,
  };
  state.flowers.push(flower);
  return flower;
}

export function flowerYieldForTier(tier: 1 | 2 | 3, state?: GameState): number {
  const base =
    tier === 3 ? TUNING.FLOWER_YIELD_TIER_3 :
    tier === 2 ? TUNING.FLOWER_YIELD_TIER_2 :
    TUNING.FLOWER_YIELD;
  if (!state) return base;
  const richSoil = getUpgradeTier(state, 'fertilizer-rich-soil');
  return Math.round(base * Math.pow(1.25, richSoil));
}

export function flowerLifespanForTier(tier: 1 | 2 | 3, state?: GameState): number {
  const base =
    tier === 3 ? TUNING.FLOWER_LIFESPAN_TIER_3 :
    tier === 2 ? TUNING.FLOWER_LIFESPAN_TIER_2 :
    TUNING.FLOWER_LIFESPAN_TIER_1;
  if (!state) return base;
  const longBloom = getUpgradeTier(state, 'fertilizer-long-bloom');
  return Math.round(base * Math.pow(1.3, longBloom));
}

export function saplingGrowthMs(state: GameState): number {
  const quick = getUpgradeTier(state, 'fertilizer-quick-sprout');
  return TUNING.SAPLING_GROWTH_MS * Math.pow(0.8, quick);
}

export function isFlowerGrown(f: FlowerData): boolean {
  return f.growthMs <= 0;
}

export function removeRockDrop(state: GameState, id: string): void {
  const i = state.rockDrops.findIndex((d) => d.id === id);
  if (i < 0) return;
  const removed = state.rockDrops[i];
  state.rockDrops.splice(i, 1);
  const r = TUNING.ROCK_DROP_RADIUS;
  const hRange = r * 2.2;
  const vRange = r * 2.4;
  for (const d of state.rockDrops) {
    if (!d.settled) continue;
    const dx = d.x - removed.x;
    if (dx > hRange || dx < -hRange) continue;
    const dy = d.y - removed.y;
    if (dy > 0 || dy < -vRange) continue;
    d.settled = false;
  }
}

export function nearestUnclaimedDrop(
  state: GameState,
  fromX: number,
  fromY: number,
): { drop: RockDrop; dist: number } | null {
  let best: RockDrop | null = null;
  let bestDist = Infinity;
  for (const d of state.rockDrops) {
    if (!d.settled || d.claimedBy) continue;
    const dist = Math.hypot(d.x - fromX, d.y - fromY);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best ? { drop: best, dist: bestDist } : null;
}

const STARTING_CELLS: ReadonlyArray<{ q: number; r: number }> = [
  { q: 0, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
  { q: 1, r: 0 },
];

export function createInitialState(): GameState {
  const flowers: FlowerData[] = [];
  for (let i = 0; i < FLOWER_COUNT; i++) {
    flowers.push({
      id: `flower-${i}`,
      kind: 'pollen',
      x: 0,
      y: 0,
      hue: i * 47,
      tier: 1,
      yieldRemaining: TUNING.FLOWER_YIELD,
      regrowTimerMs: 0,
      growthMs: 0,
      lifespanMs: TUNING.FLOWER_LIFESPAN_TIER_1,
      claimants: 0,
    });
  }
  seedFlowerPositions(flowers);
  const cells: HiveCell[] = STARTING_CELLS.map((c) => ({
    q: c.q,
    r: c.r,
    role: null,
  }));
  return {
    tick: 0,
    elapsedMs: 0,
    hive: {
      id: 'hive',
      pollen: 0,
      pollenCap: TUNING.POLLEN_CAP,
      pollenDots: [],
      wax: 0,
      waxCap: TUNING.WAX_CAP,
      honey: 0,
      honeyCap: TUNING.HONEY_CAP,
      fertilizer: 0,
      fertilizerCap: TUNING.FERTILIZER_CAP,
      cells,
    },
    flowers,
    digSite: {
      id: 'dig-site',
      tier: 1,
      hp: TUNING.DIG_SITE_TIER_1_HP,
      maxHp: TUNING.DIG_SITE_TIER_1_HP,
      state: 'active',
      dropBudget: 0,
      pendingHits: [],
      recentStrikes: [],
    },
    artifacts: { revealed: [], pending: null },
    journal: { entries: [], pending: false, dismissedCount: 0 },
    upgrades: {},
    ascent: { phase: 'none', timer: 0 },
    rockDrops: [],
  };
}

export function getUpgradeTier(state: GameState, id: UpgradeId): number {
  return state.upgrades[id] ?? 0;
}

export function isUpgradeUnlocked(state: GameState, id: UpgradeId): boolean {
  const def = UPGRADE_DEFS[id];
  return getUpgradeTier(state, id) < def.maxTier;
}

export function nextUpgradeCost(state: GameState, id: UpgradeId): number {
  const def = UPGRADE_DEFS[id];
  const tier = getUpgradeTier(state, id);
  if (tier >= def.maxTier) return 0;
  return Math.ceil(def.baseCost * Math.pow(def.costGrowth, tier));
}

export function upgradesForRole(role: UpgradeRole): UpgradeDef[] {
  return Object.values(UPGRADE_DEFS).filter((u) => u.role === role);
}

export interface UpgradeEffectSummary {
  currentLabel: string;
  nextLabel: string | null;
  perTierBlurb: string;
}

export function describeUpgradeEffect(
  state: GameState,
  id: UpgradeId,
): UpgradeEffectSummary {
  const def = UPGRADE_DEFS[id];
  const tier = getUpgradeTier(state, id);
  const maxed = tier >= def.maxTier;
  const nextTier = maxed ? tier : tier + 1;

  const fmtMul = (m: number): string =>
    `${m.toFixed(2)}× (+${Math.round((m - 1) * 100)}%)`;
  const fmtRed = (m: number): string =>
    `${Math.round(m * 100)}% of base (−${Math.round((1 - m) * 100)}%)`;

  let currentLabel: string;
  let nextLabel: string | null;

  switch (id) {
    case 'forager-swift-wings': {
      const cur = Math.pow(1.15, tier);
      const nxt = Math.pow(1.15, nextTier);
      currentLabel = `Flight speed ${fmtMul(cur)}`;
      nextLabel = maxed ? null : `→ ${fmtMul(nxt)}`;
      break;
    }
    case 'forager-quick-forage': {
      const cur = Math.pow(0.8, tier);
      const nxt = Math.pow(0.8, nextTier);
      currentLabel = `Harvest time ${fmtRed(cur)}`;
      nextLabel = maxed ? null : `→ ${fmtRed(nxt)}`;
      break;
    }
    case 'cantor-quicker-cantrip': {
      const cur = Math.pow(0.8, tier);
      const nxt = Math.pow(0.8, nextTier);
      currentLabel = `Cast interval ${fmtRed(cur)}`;
      nextLabel = maxed ? null : `→ ${fmtRed(nxt)}`;
      break;
    }
    case 'cantor-twin-spark': {
      const cur = Math.pow(1.25, tier);
      const nxt = Math.pow(1.25, nextTier);
      currentLabel = `Spark damage ${fmtMul(cur)}`;
      nextLabel = maxed ? null : `→ ${fmtMul(nxt)}`;
      break;
    }
    case 'cantor-mana-sip': {
      const everyAt = (t: number): string =>
        t <= 0 ? 'No refund' : `1 mana every ${Math.max(4, 7 - t)} casts`;
      currentLabel = everyAt(tier);
      nextLabel = maxed ? null : `→ ${everyAt(nextTier)}`;
      break;
    }
    case 'waxworker-swift-haul': {
      const cur = Math.pow(1.12, tier);
      const nxt = Math.pow(1.12, nextTier);
      currentLabel = `Move speed ${fmtMul(cur)}`;
      nextLabel = maxed ? null : `→ ${fmtMul(nxt)}`;
      break;
    }
    case 'waxworker-rich-combs': {
      const cur = 1 + tier;
      const nxt = 1 + nextTier;
      currentLabel = `${cur} wax per delivery`;
      nextLabel = maxed ? null : `→ ${nxt} wax per delivery`;
      break;
    }
    case 'waxworker-deep-coffers': {
      const cur = 15 * tier;
      const nxt = 15 * nextTier;
      currentLabel = `+${cur} wax storage`;
      nextLabel = maxed ? null : `→ +${nxt} wax storage`;
      break;
    }
    case 'fertilizer-rich-soil': {
      const cur = Math.pow(1.25, tier);
      const nxt = Math.pow(1.25, nextTier);
      currentLabel = `Pollen yield ${fmtMul(cur)}`;
      nextLabel = maxed ? null : `→ ${fmtMul(nxt)}`;
      break;
    }
    case 'fertilizer-long-bloom': {
      const cur = Math.pow(1.3, tier);
      const nxt = Math.pow(1.3, nextTier);
      currentLabel = `Flower lifespan ${fmtMul(cur)}`;
      nextLabel = maxed ? null : `→ ${fmtMul(nxt)}`;
      break;
    }
    case 'fertilizer-quick-sprout': {
      const cur = Math.pow(0.8, tier);
      const nxt = Math.pow(0.8, nextTier);
      currentLabel = `Sapling growth ${fmtRed(cur)}`;
      nextLabel = maxed ? null : `→ ${fmtRed(nxt)}`;
      break;
    }
  }
  return { currentLabel, nextLabel, perTierBlurb: def.blurb };
}

export function currencyBalance(state: GameState, c: Currency): number {
  return c === 'wax' ? totalWax(state) : totalFertilizer(state);
}

export function spendCurrency(state: GameState, c: Currency, amount: number): boolean {
  return c === 'wax' ? spendWax(state, amount) : spendFertilizer(state, amount);
}

export const HEX_DIRS: ReadonlyArray<{ q: number; r: number }> = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
];

export function hexNeighbors(q: number, r: number): { q: number; r: number }[] {
  return HEX_DIRS.map((d) => ({ q: q + d.q, r: r + d.r }));
}

export function hexDistance(q: number, r: number): number {
  return (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
}

export function cellAt(hive: HiveData, q: number, r: number): HiveCell | undefined {
  return hive.cells.find((c) => c.q === q && c.r === r);
}

export function isWorkerCell(cell: HiveCell): boolean {
  return cell.role !== null;
}

export function countRole(state: GameState, role: CellRole): number {
  return state.hive.cells.filter((c) => c.role === role).length;
}

export function totalBees(state: GameState): number {
  return state.hive.cells.filter(isWorkerCell).length;
}

export function totalPollen(state: GameState): number {
  return state.hive.pollen;
}

export function pollenCap(state: GameState): number {
  return state.hive.pollenCap;
}

export function totalWax(state: GameState): number {
  return state.hive.wax;
}

export function waxCap(state: GameState): number {
  return state.hive.waxCap + 15 * getUpgradeTier(state, 'waxworker-deep-coffers');
}

export function waxPerDelivery(state: GameState): number {
  return 1 + getUpgradeTier(state, 'waxworker-rich-combs');
}

export function totalHoney(state: GameState): number {
  return state.hive.honey;
}

export function honeyCap(state: GameState): number {
  return state.hive.honeyCap;
}

export function totalFertilizer(state: GameState): number {
  return state.hive.fertilizer;
}

export function fertilizerCap(state: GameState): number {
  return state.hive.fertilizerCap;
}

const POLLEN_SLOT_COLS = 6;
const POLLEN_SLOT_COL_W = 3.6;
const POLLEN_SLOT_ROW_H = 2.9;
const POLLEN_SLOT_BOTTOM_Y = 13;
export function pollenSlotPos(index: number): { x: number; y: number } {
  const row = Math.floor(index / POLLEN_SLOT_COLS);
  const col = index % POLLEN_SLOT_COLS;
  const stagger = row % 2 === 0 ? 0 : POLLEN_SLOT_COL_W / 2;
  const x =
    -POLLEN_SLOT_COL_W * (POLLEN_SLOT_COLS - 1) * 0.5 +
    col * POLLEN_SLOT_COL_W +
    stagger;
  const y = POLLEN_SLOT_BOTTOM_Y - row * POLLEN_SLOT_ROW_H;
  return { x, y };
}

let pollenDotCounter = 0;
function nextPollenDotId(): string {
  pollenDotCounter += 1;
  return `pd-${pollenDotCounter}`;
}

export function addPollen(state: GameState, amount: number): number {
  const space = Math.max(0, state.hive.pollenCap - state.hive.pollen);
  const added = Math.min(space, Math.max(0, amount));
  for (let i = 0; i < added; i++) {
    const slot = pollenSlotPos(state.hive.pollenDots.length);
    state.hive.pollenDots.push({ id: nextPollenDotId(), x: slot.x, y: slot.y });
  }
  state.hive.pollen += added;
  return added;
}

export function takePollen(state: GameState, amount: number): boolean {
  if (state.hive.pollen < amount) return false;
  state.hive.pollen -= amount;
  state.hive.pollenDots.length = Math.max(
    0,
    state.hive.pollenDots.length - amount,
  );
  return true;
}

export function syncPollenDotsToScalar(state: GameState): void {
  if (!state.hive.pollenDots) state.hive.pollenDots = [];
  const dots = state.hive.pollenDots;
  while (dots.length < state.hive.pollen) {
    const slot = pollenSlotPos(dots.length);
    dots.push({ id: nextPollenDotId(), x: slot.x, y: slot.y });
  }
  if (dots.length > state.hive.pollen) {
    dots.length = state.hive.pollen;
  }
}

export function addHoney(state: GameState, amount: number): number {
  const space = Math.max(0, state.hive.honeyCap - state.hive.honey);
  const added = Math.min(space, Math.max(0, amount));
  state.hive.honey += added;
  return added;
}

export function addWax(state: GameState, amount: number): number {
  const space = Math.max(0, waxCap(state) - state.hive.wax);
  const added = Math.min(space, Math.max(0, amount));
  state.hive.wax += added;
  return added;
}

export function addFertilizer(state: GameState, amount: number): number {
  const space = Math.max(0, state.hive.fertilizerCap - state.hive.fertilizer);
  const added = Math.min(space, Math.max(0, amount));
  state.hive.fertilizer += added;
  return added;
}

export function spendFertilizer(state: GameState, amount: number): boolean {
  if (state.hive.fertilizer < amount) return false;
  state.hive.fertilizer -= amount;
  return true;
}

export function spendHoney(state: GameState, amount: number): boolean {
  if (state.hive.honey < amount) return false;
  state.hive.honey -= amount;
  return true;
}

export function spendWax(state: GameState, amount: number): boolean {
  if (state.hive.wax < amount) return false;
  state.hive.wax -= amount;
  return true;
}

export function manaCostFor(role: CellRole): number {
  if (role === 'cantor') return TUNING.CANTOR_MANA_COST;
  return 0;
}

export function cellSynergy(hive: HiveData, q: number, r: number): number {
  const cell = cellAt(hive, q, r);
  if (!cell || !isWorkerCell(cell)) return 0;
  let count = 0;
  for (const n of hexNeighbors(q, r)) {
    const neighbor = cellAt(hive, n.q, n.r);
    if (neighbor && neighbor.role === cell.role) count += 1;
  }
  return count;
}

export function buyableCells(hive: HiveData): { q: number; r: number }[] {
  const result: { q: number; r: number }[] = [];
  const seen = new Set<string>();
  for (const cell of hive.cells) {
    for (const n of hexNeighbors(cell.q, cell.r)) {
      const key = `${n.q},${n.r}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (cellAt(hive, n.q, n.r)) continue;
      if (hexDistance(n.q, n.r) > TUNING.MAX_COMB_RADIUS) continue;
      result.push(n);
    }
  }
  return result;
}

export function isCellBuyable(hive: HiveData, q: number, r: number): boolean {
  if (cellAt(hive, q, r)) return false;
  return buyableCells(hive).some((c) => c.q === q && c.r === r);
}

export function cellCost(q: number, r: number): number {
  const dist = Math.max(1, hexDistance(q, r));
  return Math.ceil(TUNING.CELL_BASE_COST * Math.pow(TUNING.CELL_COST_GROWTH, dist - 1));
}

export function mustPlaceForager(state: GameState): boolean {
  return totalBees(state) === 0;
}

export function nextWorkerCost(state: GameState, role: CellRole): number {
  const n = countRole(state, role);
  if (n === 0) {
    if (role === 'forager' || role === 'wax-worker') return 0;
    return TUNING.BEE_BASE_COST;
  }
  return Math.ceil(TUNING.BEE_BASE_COST * Math.pow(TUNING.BEE_COST_GROWTH, n - 1));
}

export function pollenAvailable(state: GameState): boolean {
  return state.hive.pollen > 0;
}

export function pollenSiloHasRoom(state: GameState): boolean {
  return state.hive.pollen < state.hive.pollenCap;
}

export function digSiteHpPct(state: GameState): number {
  if (state.digSite.maxHp <= 0) return 0;
  return Math.max(0, state.digSite.hp / state.digSite.maxHp);
}

export function pendingArtifact(state: GameState): ArtifactSpec | null {
  if (!state.artifacts.pending) return null;
  return ARTIFACTS.find((a) => a.id === state.artifacts.pending) ?? null;
}

let rockDropCounter = 0;
function nextRockDropId(): string {
  rockDropCounter += 1;
  return `rd-${rockDropCounter}`;
}

function jitterTint(): number {
  const m = () => Math.max(0, Math.min(255, Math.round(255 * (0.95 + Math.random() * 0.1))));
  return (m() << 16) | (m() << 8) | m();
}

export function rockDropPileFull(state: GameState): boolean {
  return state.rockDrops.length >= TUNING.ROCK_DROP_CAP;
}

export function digSiteAcceptingDamage(state: GameState): boolean {
  return state.digSite.state === 'active' && !rockDropPileFull(state);
}

export function spawnRockDrop(
  state: GameState,
  originX: number,
  originY: number,
  _settleBaseY: number,
): RockDrop | null {
  const roll = Math.random();
  if (roll < TUNING.DROP_FOSSIL_HONEY_CHANCE) {
    state.hive.honey = state.hive.honeyCap;
    return null;
  }
  if (rockDropPileFull(state)) return null;

  let kind: RockDropKind;
  let tier: 1 | 2 | 3 = 1;
  if (roll < TUNING.DROP_FOSSIL_HONEY_CHANCE + TUNING.DROP_FERTILIZER_CHANCE) {
    kind = 'fertilizer';
  } else {
    kind = 'seed';
    const t = Math.random();
    tier = t < TUNING.SEED_TIER_2_THRESHOLD ? 1 : t < TUNING.SEED_TIER_3_THRESHOLD ? 2 : 3;
  }

  const cornerBias = Math.sign(TUNING.ROCK_PILE_CORNER_X - originX) || 1;
  const sideways = Math.random() < 0.18;
  const dir = sideways ? (Math.random() < 0.7 ? cornerBias : -cornerBias) : 0;
  const angle = (3 + Math.random() * 9) * (Math.PI / 180);
  const speed = 220 + Math.random() * 60;
  const vx = Math.sin(angle) * speed * dir + (Math.random() - 0.5) * 18;
  const vy = -Math.cos(angle) * speed;
  const settleX = TUNING.ROCK_PILE_CORNER_X;
  const settleY = TUNING.ROCK_PILE_FLOOR_Y;

  const drop: RockDrop = {
    id: nextRockDropId(),
    kind,
    tier,
    x: originX,
    y: originY,
    vx,
    vy,
    settleX,
    settleY,
    settled: false,
    claimedBy: null,
    spawnedAtMs: state.elapsedMs,
    rotation: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 18,
    tintJitter: jitterTint(),
  };
  state.rockDrops.push(drop);
  return drop;
}

export function applyDropBudget(
  state: GameState,
  rockX: number,
  rockY: number,
  settleBaseY: number,
): number {
  let spawned = 0;
  while (state.digSite.dropBudget >= 1) {
    state.digSite.dropBudget -= 1;
    const burst = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < burst; i++) {
      if (rockDropPileFull(state)) return spawned;
      spawnRockDrop(state, rockX, rockY, settleBaseY);
      spawned += 1;
    }
  }
  return spawned;
}

export function queuePendingHit(
  state: GameState,
  damage: number,
  originX: number,
  originY: number,
  strikeX: number,
  strikeY: number,
  settleBaseY: number,
): void {
  const dx = strikeX - originX;
  const dy = strikeY - originY;
  const dist = Math.hypot(dx, dy);
  const etaMs = (dist / TUNING.CANTOR_PROJECTILE_SPEED) * 1000;
  state.digSite.pendingHits.push({
    damage,
    strikeX,
    strikeY,
    settleBaseY,
    etaMs,
  });
}

export function tickPendingHits(state: GameState, dtMs: number): void {
  const pending = state.digSite.pendingHits;
  if (pending.length === 0) return;
  let write = 0;
  for (let read = 0; read < pending.length; read++) {
    const hit = pending[read];
    hit.etaMs -= dtMs;
    if (hit.etaMs > 0) {
      if (write !== read) pending[write] = hit;
      write += 1;
      continue;
    }
    if (state.digSite.state === 'active') {
      state.digSite.hp = Math.max(0, state.digSite.hp - hit.damage);
      state.digSite.dropBudget += hit.damage * TUNING.DROP_RATE_PER_DAMAGE;
      applyDropBudget(state, hit.strikeX, hit.strikeY, hit.settleBaseY);
      state.digSite.recentStrikes.push({ x: hit.strikeX, y: hit.strikeY });
    }
  }
  pending.length = write;
}

export function cantorDamagePerSpark(state: GameState): number {
  const twin = getUpgradeTier(state, 'cantor-twin-spark');
  return TUNING.CANTOR_BASE_DAMAGE * Math.pow(1.25, twin);
}

export function cantorCastIntervalMs(state: GameState): number {
  const quicker = getUpgradeTier(state, 'cantor-quicker-cantrip');
  return TUNING.CANTOR_CAST_INTERVAL_MS * Math.pow(0.8, quicker);
}

export function cantorRefundEveryNCasts(state: GameState): number {
  const sip = getUpgradeTier(state, 'cantor-mana-sip');
  if (sip <= 0) return 0;
  return Math.max(4, 7 - sip);
}
