import type { GameState, RockDrop } from '../sim/state';
import {
  TUNING,
  getUpgradeTier,
  cantorDamagePerSpark,
  cantorCastIntervalMs,
  cantorRefundEveryNCasts,
  cellSynergy,
  addPollen,
  takePollen,
  pollenSiloHasRoom,
  addHoney,
  addWax,
  addFertilizer,
  waxCap,
  fertilizerCap,
  waxPerDelivery,
  spendHoney,
  manaCostFor,
  digSiteAcceptingDamage,
  queuePendingHit,
  nearestEmptyMeadowTile,
  plantFlowerAt,
  removeRockDrop,
} from '../sim/state';
import type { World } from './World';
import { WORLD } from './layout';

export const PARK_ANCHORS = {
  forager: { x: WORLD.POLLEN_SILO.x + 4, y: WORLD.POLLEN_SILO.y - 36 },
  'honey-worker': { x: WORLD.HONEY_JAR.x - 18, y: WORLD.HONEY_JAR.y - 38 },
  'wax-worker': { x: WORLD.WAX_BLOCK.x, y: WORLD.WAX_BLOCK.y - 76 },
  cantor: { x: WORLD.HIVE.x, y: WORLD.HIVE.y - 80 },
} as const;

type ParkRole = keyof typeof PARK_ANCHORS;

const PARK_ZONES: Record<
  ParkRole,
  { centerX: number; centerY: number; spreadX: number; spreadY: number }
> = {
  forager: {
    centerX: PARK_ANCHORS.forager.x,
    centerY: PARK_ANCHORS.forager.y,
    spreadX: 40,
    spreadY: 12,
  },
  'honey-worker': {
    centerX: PARK_ANCHORS['honey-worker'].x,
    centerY: PARK_ANCHORS['honey-worker'].y,
    spreadX: 18,
    spreadY: 10,
  },
  'wax-worker': {
    centerX: PARK_ANCHORS['wax-worker'].x,
    centerY: PARK_ANCHORS['wax-worker'].y,
    spreadX: 22,
    spreadY: 10,
  },
  cantor: {
    centerX: PARK_ANCHORS.cantor.x,
    centerY: PARK_ANCHORS.cantor.y + 20,
    spreadX: 36,
    spreadY: 14,
  },
};

interface BeeStats {
  speedMul: number;
  harvestMul: number;
}

function statsFor(role: BeeRole, state: GameState, synergy: number): BeeStats {
  const base: BeeStats = { speedMul: 1, harvestMul: 1 };
  if (role === 'forager') {
    base.speedMul =
      Math.pow(1.15, getUpgradeTier(state, 'forager-swift-wings')) *
      (1 + TUNING.SYNERGY_FORAGER_SPEED * synergy);
    base.harvestMul = Math.pow(0.8, getUpgradeTier(state, 'forager-quick-forage'));
  } else if (role === 'wax-worker') {
    base.speedMul = Math.pow(1.12, getUpgradeTier(state, 'waxworker-swift-haul'));
  }
  return base;
}

export type BeeRole =
  | 'forager'
  | 'honey-worker'
  | 'wax-worker'
  | 'cantor';

export type BeeState =
  | 'idle'
  | 'idle-swarm'
  | 'flying-to-flower'
  | 'harvesting'
  | 'flying-home-with-pollen'
  | 'flying-to-drop'
  | 'lifting-drop'
  | 'flying-to-plant'
  | 'flying-to-fertilizer-bin'
  | 'worker-flying-out'
  | 'worker-flying-home'
  | 'worker-depositing'
  | 'cantor-rising'
  | 'cantor-hovering'
  | 'cantor-casting';

export type BeeCarrying = 'none' | 'pollen' | 'seed' | 'fertilizer';

const ARRIVE_THRESHOLD = 4;
const IDLE_WANDER_RADIUS = 30;
export const TIP_DURATION_MS = 700;
const LIFT_DURATION_MS = 150;
const CARRY_FLASH_DURATION_MS = 220;

let beeIdSeq = 1;

export class Bee {
  id: string;
  role: BeeRole;
  cellQ: number;
  cellR: number;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  targetX: number;
  targetY: number;
  state: BeeState;
  carrying: BeeCarrying;
  carryAmount: number;
  workTimer: number;
  targetFlowerId: string | null;
  flapPhase: number;
  idleWaitMs: number;
  seed: number;
  shakeUntilMs: number;
  trailCooldownMs: number;
  windupRemainingMs: number;
  flightStartX: number;
  flightStartY: number;
  flightAgeMs: number;
  idleAccumulatedMs: number;
  consecutiveIdleResets: number;
  tipPhaseMs: number;
  nextTipScheduledAtMs: number;
  castTimerMs: number;
  castCount: number;
  hoverX: number;
  hoverY: number;
  claimedDropId: string | null;
  carrySeedTier: 1 | 2 | 3;
  plantTargetX: number;
  plantTargetY: number;
  liftElapsedMs: number;
  carryFlashMs: number;
  parkX: number;
  parkY: number;

  constructor(
    role: BeeRole,
    homeX: number,
    homeY: number,
    cellQ: number,
    cellR: number,
  ) {
    this.id = `bee-${beeIdSeq++}`;
    this.role = role;
    this.cellQ = cellQ;
    this.cellR = cellR;
    this.homeX = homeX;
    this.homeY = homeY;
    const zone = PARK_ZONES[role];
    this.parkX = zone.centerX + (Math.random() - 0.5) * zone.spreadX;
    this.parkY = zone.centerY + (Math.random() - 0.5) * zone.spreadY;
    this.x = this.parkX;
    this.y = this.parkY;
    this.prevX = this.x;
    this.prevY = this.y;
    this.targetX = this.parkX;
    this.targetY = this.parkY;
    this.state = 'idle';
    this.carrying = 'none';
    this.carryAmount = 0;
    this.workTimer = 0;
    this.targetFlowerId = null;
    this.flapPhase = Math.random() * Math.PI * 2;
    this.idleWaitMs = 0;
    this.seed = Math.random() * 2 - 1;
    this.shakeUntilMs = 0;
    this.trailCooldownMs = 0;
    this.windupRemainingMs = 0;
    this.flightStartX = this.x;
    this.flightStartY = this.y;
    this.flightAgeMs = 0;
    this.idleAccumulatedMs = 0;
    this.consecutiveIdleResets = 0;
    this.tipPhaseMs = 0;
    this.nextTipScheduledAtMs = 4000 + Math.random() * 3000;
    this.castTimerMs = 0;
    this.castCount = 0;
    this.claimedDropId = null;
    this.carrySeedTier = 1;
    this.plantTargetX = 0;
    this.plantTargetY = 0;
    this.liftElapsedMs = 0;
    this.carryFlashMs = 0;
    this.hoverX = this.parkX;
    this.hoverY = this.parkY - 10;
  }

  private flyToward(dtMs: number, state?: GameState): boolean {
    this.prevX = this.x;
    this.prevY = this.y;
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist < ARRIVE_THRESHOLD && this.windupRemainingMs <= 0) return true;

    if (this.windupRemainingMs > 0) {
      this.windupRemainingMs -= dtMs;
      if (dist > 0) {
        const back = -45 * (dtMs / 1000);
        this.x += (dx / dist) * back;
        this.y += (dy / dist) * back;
      }
      return false;
    }

    this.flightAgeMs += dtMs;

    const speedMul = state ? this.stats(state).speedMul : 1;
    let baseSpeed = TUNING.BEE_SPEED * (1 + this.seed * 0.15) * speedMul;

    const accelFrac = Math.min(1, this.flightAgeMs / 200);
    const accelEase = accelFrac * (2 - accelFrac);
    const decelDist = 70;
    const easeFloor = 0.18;
    const decelFrac = Math.min(1, dist / decelDist);
    const decelEase = decelFrac * (2 - decelFrac);
    const easeMul = Math.max(easeFloor, Math.min(accelEase, decelEase));

    const move = baseSpeed * easeMul * (dtMs / 1000);
    if (move >= dist) {
      this.x = this.targetX;
      this.y = this.targetY;
      return true;
    }
    this.x += (dx / dist) * move;
    this.y += (dy / dist) * move;
    return false;
  }

  private pulseShake(state: GameState, durationMs = 120): void {
    this.shakeUntilMs = state.elapsedMs + durationMs;
  }

  private setFlightTarget(x: number, y: number, windupMs = 90): void {
    this.targetX = x;
    this.targetY = y;
    this.windupRemainingMs = windupMs;
    this.flightStartX = this.x;
    this.flightStartY = this.y;
    this.flightAgeMs = 0;
  }

  private homePos(_world: World): { x: number; y: number } {
    return { x: this.parkX, y: this.parkY };
  }

  private stats(state: GameState): BeeStats {
    const synergy = cellSynergy(state.hive, this.cellQ, this.cellR);
    return statsFor(this.role, state, synergy);
  }

  update(dtMs: number, state: GameState, world: World): void {
    this.flapPhase += (dtMs / 1000) * 30;
    if (this.carryFlashMs > 0) {
      this.carryFlashMs = Math.max(0, this.carryFlashMs - dtMs);
    }

    if (this.state === 'idle') {
      this.idleAccumulatedMs += dtMs;
    } else {
      this.idleAccumulatedMs = 0;
      this.consecutiveIdleResets = 0;
    }

    if (this.tipPhaseMs > 0) {
      this.tipPhaseMs -= dtMs;
      if (this.tipPhaseMs < 0) this.tipPhaseMs = 0;
    } else if (
      this.state === 'idle' &&
      this.idleAccumulatedMs >= this.nextTipScheduledAtMs
    ) {
      this.tipPhaseMs = TIP_DURATION_MS;
      this.nextTipScheduledAtMs = this.idleAccumulatedMs + 4000 + Math.random() * 4000;
    }

    if (this.role === 'forager') {
      this.updateForager(dtMs, state, world);
    } else if (this.role === 'honey-worker' || this.role === 'wax-worker') {
      this.updateWorker(dtMs, state, world);
    } else {
      this.updateCantor(dtMs, state, world);
    }
  }

  private updateForager(dtMs: number, state: GameState, world: World): void {
    switch (this.state) {
      case 'idle': {
        this.idleWaitMs -= dtMs;
        if (this.idleWaitMs <= 0) {
          const picked = this.pickForagerTask(state, world);
          if (picked) {
            this.consecutiveIdleResets = 0;
          } else {
            this.idleWaitMs = 280;
            this.pickIdleTarget(world);
            const anyOpenFlower = state.flowers.some(
              (f) => f.yieldRemaining - f.claimants > 0,
            );
            const anyDrop = state.rockDrops.some(
              (d) => d.settled && !d.claimedBy,
            );
            if (!anyOpenFlower && !anyDrop) {
              this.bumpIdleConfusion(world);
            } else {
              this.consecutiveIdleResets = 0;
            }
          }
        }
        this.flyToward(dtMs, state);
        break;
      }
      case 'flying-to-flower': {
        if (this.flyToward(dtMs, state)) {
          const flower = state.flowers.find((f) => f.id === this.targetFlowerId);
          if (!flower || flower.yieldRemaining <= 0) {
            this.releaseFlowerClaim(state);
            this.returnToIdle(world);
          } else {
            this.state = 'harvesting';
            const fStats = this.stats(state);
            this.workTimer = TUNING.HARVEST_DURATION_MS * fStats.harvestMul;
            this.pulseShake(state);
            world.particles.emit('pollenPuff', this.x, this.y, 2);
          }
        }
        break;
      }
      case 'harvesting': {
        this.workTimer -= dtMs;
        if (this.workTimer <= 0) {
          const flower = state.flowers.find((f) => f.id === this.targetFlowerId);
          if (flower) {
            flower.yieldRemaining = Math.max(0, flower.yieldRemaining - 1);
            flower.claimants = Math.max(0, flower.claimants - 1);
            if (flower.yieldRemaining === 0) {
              flower.regrowTimerMs = TUNING.FLOWER_REGROW_MS;
            }
            world.particles.emit('sparkle', this.x, this.y - 4, 1);
          }
          this.carrying = 'pollen';
          this.targetFlowerId = null;
          this.carryAmount = 1;
          this.setFlightTarget(WORLD.POLLEN_SILO.x, WORLD.POLLEN_SILO.y - 6);
          this.state = 'flying-home-with-pollen';
          this.trailCooldownMs = 0;
        }
        break;
      }
      case 'flying-home-with-pollen': {
        this.trailCooldownMs -= dtMs;
        if (this.trailCooldownMs <= 0) {
          world.particles.emit('pollenPuff', this.x, this.y + 3, 1);
          this.trailCooldownMs = 600 + Math.random() * 200;
        }
        if (this.flyToward(dtMs, state)) {
          const added = addPollen(state, this.carryAmount);
          world.particles.emit('pollenPuff', this.x, this.y, 6);
          if (added > 0) {
            world.particles.emit(
              'pollenPuff',
              WORLD.POLLEN_SILO.x,
              WORLD.POLLEN_SILO.y - 12,
              3,
            );
          }
          this.pulseShake(state);
          this.carrying = 'none';
          this.carryAmount = 0;
          this.state = 'idle';
          this.idleWaitMs = 0;
          this.targetX = this.parkX;
          this.targetY = this.parkY;
        }
        break;
      }
      case 'flying-to-drop': {
        if (this.flyToward(dtMs, state)) {
          const drop = state.rockDrops.find((d) => d.id === this.claimedDropId);
          if (!drop) {
            this.claimedDropId = null;
            this.returnToIdle(world);
            break;
          }
          this.liftElapsedMs = 0;
          drop.liftT = 0;
          drop.liftFromX = drop.x;
          drop.liftFromY = drop.y;
          drop.liftToX = this.x;
          drop.liftToY = this.y;
          this.state = 'lifting-drop';
        }
        break;
      }
      case 'lifting-drop': {
        const drop = state.rockDrops.find((d) => d.id === this.claimedDropId);
        if (!drop) {
          this.claimedDropId = null;
          this.returnToIdle(world);
          break;
        }
        this.liftElapsedMs += dtMs;
        const t = Math.min(1, this.liftElapsedMs / LIFT_DURATION_MS);
        drop.liftToX = this.x;
        drop.liftToY = this.y;
        drop.liftT = t;
        drop.rotation += 22 * t * (dtMs / 1000);
        if (t >= 1) {
          this.pulseShake(state, 80);
          world.particles.emit('sparkle', this.x, this.y, 3);
          if (drop.kind === 'seed') {
            this.carrying = 'seed';
            this.carrySeedTier = drop.tier;
            const tile = nearestEmptyMeadowTile(state, this.x, this.y);
            removeRockDrop(state, drop.id);
            this.claimedDropId = null;
            this.carryFlashMs = CARRY_FLASH_DURATION_MS;
            if (!tile) {
              this.carrying = 'none';
              this.carryFlashMs = 0;
              this.returnToIdle(world);
              break;
            }
            this.plantTargetX = tile.x;
            this.plantTargetY = tile.y;
            this.setFlightTarget(tile.x, tile.y - 4);
            this.state = 'flying-to-plant';
          } else {
            this.carrying = 'fertilizer';
            removeRockDrop(state, drop.id);
            this.claimedDropId = null;
            this.carryFlashMs = CARRY_FLASH_DURATION_MS;
            this.setFlightTarget(
              WORLD.FERTILIZER_BIN.x + this.seed * 4,
              WORLD.FERTILIZER_BIN.y - 6,
            );
            this.state = 'flying-to-fertilizer-bin';
          }
        }
        break;
      }
      case 'flying-to-plant': {
        if (this.flyToward(dtMs, state)) {
          plantFlowerAt(state, this.plantTargetX, this.plantTargetY, this.carrySeedTier);
          world.particles.emit('sparkle', this.plantTargetX, this.plantTargetY - 4, 3);
          this.pulseShake(state, 90);
          this.carrying = 'none';
          this.state = 'idle';
          this.idleWaitMs = 0;
          this.setFlightTarget(this.parkX, this.parkY);
        }
        break;
      }
      case 'flying-to-fertilizer-bin': {
        if (this.flyToward(dtMs, state)) {
          const added = addFertilizer(state, 1);
          if (added > 0) {
            world.particles.emit(
              'sparkle',
              WORLD.FERTILIZER_BIN.x,
              WORLD.FERTILIZER_BIN.y - 8,
              3,
            );
          }
          this.pulseShake(state, 90);
          this.carrying = 'none';
          this.state = 'idle';
          this.idleWaitMs = 0;
          this.setFlightTarget(this.parkX, this.parkY);
        }
        break;
      }
      default: {
        this.returnToIdle(world);
      }
    }
  }

  private pickForagerTask(state: GameState, world: World): boolean {
    let bestKind: 'flower' | 'drop' | null = null;
    let bestDist = Infinity;
    let bestFlowerId: string | null = null;
    let bestFlowerPos: { x: number; y: number } | null = null;
    let bestDrop: RockDrop | null = null;

    if (pollenSiloHasRoom(state)) {
      for (const f of state.flowers) {
        if (f.growthMs > 0) continue;
        if (f.yieldRemaining - f.claimants <= 0) continue;
        const pos = world.getFlowerPosition(f.id);
        if (!pos) continue;
        const d = Math.hypot(pos.x - this.x, pos.y - this.y);
        if (d < bestDist) {
          bestDist = d;
          bestKind = 'flower';
          bestFlowerId = f.id;
          bestFlowerPos = pos;
        }
      }
    }

    let meadowTileChecked = false;
    let meadowTileAvailable = false;
    const binFull = state.hive.fertilizer >= fertilizerCap(state);
    for (const drop of state.rockDrops) {
      if (!drop.settled || drop.claimedBy) continue;
      if (drop.kind === 'seed') {
        if (!meadowTileChecked) {
          meadowTileChecked = true;
          meadowTileAvailable = nearestEmptyMeadowTile(state, 0, 0) !== null;
        }
        if (!meadowTileAvailable) continue;
      } else if (drop.kind === 'fertilizer') {
        if (binFull) continue;
      }
      const d = Math.hypot(drop.x - this.x, drop.y - this.y);
      if (d < bestDist) {
        bestDist = d;
        bestKind = 'drop';
        bestDrop = drop;
      }
    }

    if (bestKind === 'flower' && bestFlowerId && bestFlowerPos) {
      const f = state.flowers.find((x) => x.id === bestFlowerId);
      if (!f) return false;
      f.claimants += 1;
      this.targetFlowerId = bestFlowerId;
      this.targetX = bestFlowerPos.x + this.seed * 7;
      this.targetY = bestFlowerPos.y - 6;
      this.windupRemainingMs = 100;
      this.state = 'flying-to-flower';
      return true;
    }
    if (bestKind === 'drop' && bestDrop) {
      bestDrop.claimedBy = this.id;
      this.claimedDropId = bestDrop.id;
      this.setFlightTarget(bestDrop.x + this.seed * 4, bestDrop.y - 6);
      this.state = 'flying-to-drop';
      return true;
    }
    return false;
  }

  private releaseFlowerClaim(state: GameState): void {
    if (!this.targetFlowerId) return;
    const f = state.flowers.find((x) => x.id === this.targetFlowerId);
    if (f) f.claimants = Math.max(0, f.claimants - 1);
    this.targetFlowerId = null;
  }

  private updateWorker(dtMs: number, state: GameState, world: World): void {
    switch (this.state) {
      case 'idle': {
        this.idleWaitMs -= dtMs;
        if (this.idleWaitMs > 0) {
          this.flyToward(dtMs, state);
          break;
        }
        const outputFull =
          this.role === 'honey-worker'
            ? state.hive.honey >= state.hive.honeyCap
            : state.hive.wax >= waxCap(state);
        if (outputFull) {
          this.idleWaitMs = TUNING.WORKER_IDLE_RETRY_MS;
          this.pickIdleTarget(world);
          this.flyToward(dtMs, state);
          break;
        }
        const pollenNeeded =
          this.role === 'wax-worker' ? TUNING.WAX_RECIPE_POLLEN : 1;
        if (state.hive.pollen < pollenNeeded) {
          this.idleWaitMs = TUNING.WORKER_IDLE_RETRY_MS;
          this.pickIdleTarget(world);
          this.flyToward(dtMs, state);
          break;
        }
        this.setFlightTarget(
          WORLD.POLLEN_SILO.x + this.seed * 6,
          WORLD.POLLEN_SILO.y - 6,
        );
        this.state = 'worker-flying-out';
        this.consecutiveIdleResets = 0;
        break;
      }
      case 'worker-flying-out': {
        if (this.flyToward(dtMs, state)) {
          const want =
            this.role === 'wax-worker' ? TUNING.WAX_RECIPE_POLLEN : 1;
          if (takePollen(state, want)) {
            this.carrying = 'pollen';
            this.carryAmount = want;
            world.particles.emit('pollenPuff', this.x, this.y, 3);
            this.pulseShake(state, 80);
          }
          const dest =
            this.role === 'honey-worker' ? WORLD.HONEY_JAR : WORLD.WAX_BLOCK;
          this.setFlightTarget(dest.x + this.seed * 5, dest.y + 6);
          this.state = 'worker-flying-home';
        }
        break;
      }
      case 'worker-flying-home': {
        if (this.flyToward(dtMs, state)) {
          this.state = 'worker-depositing';
          this.workTimer =
            this.role === 'wax-worker'
              ? TUNING.WAX_KNEAD_MS
              : TUNING.WORKER_DEPOSIT_MS;
        }
        break;
      }
      case 'worker-depositing': {
        const beforeT = this.workTimer;
        this.workTimer -= dtMs;
        if (
          this.role === 'wax-worker' &&
          this.carrying === 'pollen' &&
          Math.floor(beforeT / 300) !== Math.floor(this.workTimer / 300)
        ) {
          const jitterX = (this.seed - 0.5) * 2;
          world.particles.emit(
            'sparkle',
            WORLD.WAX_BLOCK.x + 10 + jitterX,
            WORLD.WAX_BLOCK.y - 48,
            1,
          );
        }
        if (this.workTimer <= 0) {
          if (this.carrying === 'pollen') {
            if (this.role === 'honey-worker') {
              const added = addHoney(state, 1);
              if (added > 0) world.emitManaRefine(added);
            } else {
              const added = addWax(state, waxPerDelivery(state));
              if (added > 0) {
                world.particles.emit(
                  'sparkle',
                  WORLD.WAX_BLOCK.x,
                  WORLD.WAX_BLOCK.y - 4,
                  3,
                );
              }
            }
            this.carrying = 'none';
            this.carryAmount = 0;
          }
          this.pulseShake(state, 90);
          this.setFlightTarget(this.parkX, this.parkY);
          this.state = 'idle';
          this.idleWaitMs = 0;
        }
        break;
      }
      default: {
        this.state = 'idle';
        this.idleWaitMs = 0;
      }
    }
  }

  private updateCantor(dtMs: number, state: GameState, world: World): void {
    const siteActive = digSiteAcceptingDamage(state);

    switch (this.state) {
      case 'idle-swarm': {
        this.tickIdleSwarm(dtMs, state, world);
        if ((this.state as BeeState) === 'idle') {
          this.setFlightTarget(this.hoverX, this.hoverY);
          this.state = 'cantor-rising';
        }
        break;
      }
      case 'idle':
      case 'cantor-rising': {
        if (this.state === 'idle') {
          this.setFlightTarget(this.hoverX, this.hoverY);
          this.state = 'cantor-rising';
        }
        if (this.flyToward(dtMs, state)) {
          this.state = 'cantor-hovering';
          this.castTimerMs = cantorCastIntervalMs(state) * 0.5;
        }
        break;
      }
      case 'cantor-hovering': {
        this.prevX = this.x;
        this.prevY = this.y;
        const bob = Math.sin((state.elapsedMs + this.seed * 1000) / 320) * 2.2;
        const sway = Math.sin((state.elapsedMs + this.seed * 600) / 540) * 1.4;
        this.x = this.hoverX + sway;
        this.y = this.hoverY + bob;

        if (!siteActive) break;

        this.castTimerMs -= dtMs;
        if (this.castTimerMs <= 0) {
          if (!spendHoney(state, manaCostFor('cantor'))) {
            this.enterIdleSwarm(world);
            break;
          }
          world.emitManaDraw(this.x, this.y);
          const refundEvery = cantorRefundEveryNCasts(state);
          this.castCount += 1;
          if (refundEvery > 0 && this.castCount % refundEvery === 0) {
            addHoney(state, 1);
          }

          const synergy = cellSynergy(state.hive, this.cellQ, this.cellR);
          const dmg =
            cantorDamagePerSpark(state) *
            (1 + TUNING.SYNERGY_CANTOR_DAMAGE * synergy);
          const site = world.digSite;
          const strike = site
            ? site.randomStrikePoint()
            : { x: this.x, y: this.y };
          const settleBaseY = (site ? site.y : 0) + WORLD.DIG_SITE_RADIUS - 8;
          queuePendingHit(state, dmg, this.x, this.y, strike.x, strike.y, settleBaseY);

          if (site) {
            world.emitSpark(this.x, this.y, strike.x, strike.y);
            world.particles.emit('sparkle', this.x, this.y, 2);
          }
          this.pulseShake(state, 90);
          this.state = 'cantor-casting';
          this.workTimer = 160;
        }
        break;
      }
      case 'cantor-casting': {
        this.prevX = this.x;
        this.prevY = this.y;
        this.workTimer -= dtMs;
        if (this.workTimer <= 0) {
          this.state = 'cantor-hovering';
          this.castTimerMs = cantorCastIntervalMs(state);
        }
        break;
      }
      default: {
        this.state = 'cantor-rising';
        this.setFlightTarget(this.hoverX, this.hoverY);
      }
    }
  }

  private enterIdleSwarm(world: World): void {
    this.state = 'idle-swarm';
    this.idleWaitMs = TUNING.SPELL_IDLE_RETRY_MS;
    this.pickIdleTarget(world);
  }

  private tickIdleSwarm(dtMs: number, state: GameState, world: World): void {
    this.idleWaitMs -= dtMs;
    if (Math.random() < dtMs / 500) this.pickIdleTarget(world);
    this.flyToward(dtMs, state);
    if (this.idleWaitMs <= 0) {
      this.state = 'idle';
      this.idleWaitMs = 0;
    }
  }

  private returnToIdle(world: World): void {
    this.state = 'idle';
    this.idleWaitMs = 0;
    this.carrying = 'none';
    const home = this.homePos(world);
    this.targetX = home.x;
    this.targetY = home.y - 10;
  }

  private pickIdleTarget(_world: World): void {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * IDLE_WANDER_RADIUS;
    this.targetX = this.parkX + Math.cos(angle) * radius;
    this.targetY = this.parkY + Math.sin(angle) * radius * 0.6;
  }

  private bumpIdleConfusion(world: World): void {
    this.consecutiveIdleResets += 1;
    if (this.consecutiveIdleResets >= 3) {
      world.particles.emit('huh', this.x, this.y - 12, 1);
      this.consecutiveIdleResets = 0;
    }
  }
}
