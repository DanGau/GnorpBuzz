import type { GameState } from '../sim/state';
import { TUNING } from '../sim/state';
import { HiveEntity } from './HiveEntity';
import { FlowerEntity } from './FlowerEntity';
import { DigSiteEntity } from './DigSiteEntity';
import { ParticleSystem } from './ParticleSystem';
import { WORLD } from './layout';

export interface HoneyBarReactions {
  flashProduce(): void;
  flashConsume(): void;
  manaSourcePoint(): { x: number; y: number };
}

export class World {
  hive: HiveEntity;
  flowers: Map<string, FlowerEntity>;
  digSite: DigSiteEntity | null;
  particles: ParticleSystem;
  honeyBar: HoneyBarReactions | null;

  constructor() {
    this.hive = new HiveEntity('hive');
    this.flowers = new Map();
    this.digSite = null;
    this.particles = new ParticleSystem();
    this.honeyBar = null;
  }

  reconcile(state: GameState): void {
    this.hive.reconcile(state.hive);

    const liveIds = new Set<string>();
    for (const sf of state.flowers) {
      liveIds.add(sf.id);
      const existing = this.flowers.get(sf.id);
      if (!existing) {
        this.flowers.set(sf.id, new FlowerEntity(sf.id, sf.x, sf.y, sf.hue));
      } else {
        existing.x = sf.x;
        existing.y = sf.y;
      }
    }
    for (const id of Array.from(this.flowers.keys())) {
      if (!liveIds.has(id)) this.flowers.delete(id);
    }

    if (!this.digSite) {
      this.digSite = new DigSiteEntity(state.digSite.id, WORLD.DIG_SITE.x, WORLD.DIG_SITE.y);
    }
  }

  update(dtMs: number, state: GameState): void {
    for (const cell of this.hive.cells.values()) {
      for (const bee of cell.bees) bee.update(dtMs, state, this);
    }
    this.particles.update(dtMs);
  }

  getFlowerPosition(flowerId: string): { x: number; y: number } | null {
    const f = this.flowers.get(flowerId);
    return f ? { x: f.x, y: f.y } : null;
  }

  emitSpark(originX: number, originY: number, targetX: number, targetY: number): void {
    const speed = TUNING.CANTOR_PROJECTILE_SPEED;
    for (let i = 0; i < 3; i++) {
      const ox = originX + (i - 1) * 2.4;
      const oy = originY + (i - 1) * 1.8;
      const tx = targetX + (i - 1) * 3;
      const ty = targetY + (i - 1) * 2;
      const size = i === 0 ? 1.8 : 1.1;
      this.particles.emitHoming('spark', ox, oy, tx, ty, speed, size);
    }
  }

  emitManaDraw(toX: number, toY: number): void {
    if (!this.honeyBar) return;
    const src = this.honeyBar.manaSourcePoint();
    this.honeyBar.flashConsume();
    this.particles.emitHoming('manaOrb', src.x, src.y, toX, toY, 180, 2.4);
    this.particles.emit('honeyDrop', src.x - 2, src.y + 18, 2);
  }

  emitManaRefine(amount: number): void {
    if (!this.honeyBar || amount <= 0) return;
    const src = this.honeyBar.manaSourcePoint();
    this.honeyBar.flashProduce();
    this.particles.emit('sparkle', src.x, src.y - 4, Math.min(3, 1 + amount));
  }

  snapshot() {
    return {
      hive: {
        id: this.hive.hiveId,
        cells: Array.from(this.hive.cells.values()).map((c) => ({
          q: c.q,
          r: c.r,
          role: c.role,
          alive: c.bees.length,
        })),
      },
      flowers: this.flowers.size,
      digSite: this.digSite ? { x: this.digSite.x, y: this.digSite.y } : null,
    };
  }
}
