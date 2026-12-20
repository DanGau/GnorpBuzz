import type { GameState, CellRole, UpgradeId } from './state';
import {
  cellAt,
  isCellBuyable,
  mustPlaceForager,
  cellCost,
  nextWorkerCost,
  totalWax,
  spendWax,
  currencyBalance,
  spendCurrency,
  UPGRADE_DEFS,
  getUpgradeTier,
  isUpgradeUnlocked,
  nextUpgradeCost,
  artifactForTier,
  TUNING,
} from './state';

export interface ActionResult {
  ok: boolean;
  reason?: string;
}

export function buyCell(state: GameState, q: number, r: number): ActionResult {
  const hive = state.hive;
  if (cellAt(hive, q, r)) return { ok: false, reason: 'Cell already unlocked' };
  if (!isCellBuyable(hive, q, r)) {
    return { ok: false, reason: 'Cell not adjacent to the comb' };
  }
  const cost = cellCost(q, r);
  if (totalWax(state) < cost) {
    return { ok: false, reason: `Need ${cost} wax` };
  }
  spendWax(state, cost);
  hive.cells.push({ q, r, role: null });
  return { ok: true };
}

export function assignCell(
  state: GameState,
  q: number,
  r: number,
  role: CellRole,
): ActionResult {
  const cell = cellAt(state.hive, q, r);
  if (!cell) return { ok: false, reason: 'Cell is locked' };
  if (cell.role !== null) return { ok: false, reason: 'Cell already has a worker' };
  if (mustPlaceForager(state) && role !== 'forager') {
    return { ok: false, reason: 'Your first worker must be a Forager' };
  }
  const cost = nextWorkerCost(state, role);
  if (cost > 0 && totalWax(state) < cost) {
    return { ok: false, reason: `Need ${cost} wax` };
  }
  if (cost > 0) spendWax(state, cost);
  cell.role = role;
  return { ok: true };
}

export function dismissArtifact(state: GameState): ActionResult {
  const pendingId = state.artifacts.pending;
  if (!pendingId) return { ok: false, reason: 'No pending artifact' };
  const spec = artifactForTier(state.digSite.tier);
  if (!spec || spec.id !== pendingId) {
    return { ok: false, reason: 'Artifact tier mismatch' };
  }

  state.artifacts.revealed.push(pendingId);
  state.artifacts.pending = null;
  state.journal.pending = false;
  state.journal.dismissedCount += 1;

  if (spec.tier >= 7) {
    state.digSite.state = 'sealed';
    state.ascent.phase = 'launching';
    state.ascent.timer = 0;
    return { ok: true };
  }

  const nextTier = spec.tier + 1;
  state.digSite.tier = nextTier;
  state.digSite.maxHp = spec.nextSiteMaxHp;
  state.digSite.hp = spec.nextSiteMaxHp;
  state.digSite.state = 'active';
  state.digSite.dropBudget = 0;
  state.digSite.pendingHits = [];
  return { ok: true };
}

export function dismissJournal(state: GameState): ActionResult {
  return dismissArtifact(state);
}

export function buyUpgrade(state: GameState, id: UpgradeId): ActionResult {
  const def = UPGRADE_DEFS[id];
  if (!def) return { ok: false, reason: `Unknown upgrade ${id}` };
  if (!isUpgradeUnlocked(state, id)) {
    return { ok: false, reason: `Already at max tier` };
  }
  const cost = nextUpgradeCost(state, id);
  if (cost <= 0) return { ok: false, reason: `Already at max tier` };
  if (currencyBalance(state, def.currency) < cost) {
    return { ok: false, reason: `Need ${cost} ${def.currency}` };
  }
  spendCurrency(state, def.currency, cost);
  state.upgrades[id] = getUpgradeTier(state, id) + 1;
  return { ok: true };
}

export function damageDigSite(state: GameState, amount: number): ActionResult {
  if (state.digSite.state !== 'active') {
    return { ok: false, reason: 'Dig site not active' };
  }
  state.digSite.hp = Math.max(0, state.digSite.hp - amount);
  return { ok: true };
}

export { TUNING };
