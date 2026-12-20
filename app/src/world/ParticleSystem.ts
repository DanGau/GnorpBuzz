export type ParticleType =
  | 'pollenPuff'
  | 'sparkle'
  | 'waxSteam'
  | 'crashDust'
  | 'oof'
  | 'huh'
  | 'spark'
  | 'manaOrb'
  | 'honeyDrop';

export interface Particle {
  type: ParticleType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ageMs: number;
  lifetimeMs: number;
  rotation: number;
  rotationSpeed: number;
  size: number;
  alive: boolean;
  targetX: number | null;
  targetY: number | null;
  homingSpeed: number;
}

const POOL_SIZE = 240;
const HOMING_ARRIVE_PX = 6;

export class ParticleSystem {
  private pool: Particle[];

  constructor() {
    this.pool = [];
    for (let i = 0; i < POOL_SIZE; i++) {
      this.pool.push({
        type: 'pollenPuff',
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        ageMs: 0,
        lifetimeMs: 0,
        rotation: 0,
        rotationSpeed: 0,
        size: 1,
        alive: false,
        targetX: null,
        targetY: null,
        homingSpeed: 0,
      });
    }
  }

  emit(type: ParticleType, x: number, y: number, count = 1): void {
    for (let n = 0; n < count; n++) {
      const p = this.findFree();
      if (!p) return;
      p.alive = true;
      p.type = type;
      p.x = x;
      p.y = y;
      p.ageMs = 0;
      p.rotation = Math.random() * Math.PI * 2;
      p.targetX = null;
      p.targetY = null;
      p.homingSpeed = 0;
      this.configure(p);
    }
  }

  private findFree(): Particle | null {
    for (const p of this.pool) if (!p.alive) return p;
    return null;
  }

  aliveCount(): number {
    let n = 0;
    for (const p of this.pool) if (p.alive) n++;
    return n;
  }

  private configure(p: Particle): void {
    switch (p.type) {
      case 'pollenPuff': {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
        const speed = 40 + Math.random() * 60;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
        p.lifetimeMs = 600 + Math.random() * 200;
        p.rotationSpeed = (Math.random() - 0.5) * 6;
        p.size = 1.5 + Math.random() * 1.5;
        break;
      }
      case 'sparkle': {
        p.vx = (Math.random() - 0.5) * 10;
        p.vy = -10 - Math.random() * 10;
        p.lifetimeMs = 500;
        p.rotationSpeed = 1.5;
        p.size = 1;
        break;
      }
      case 'waxSteam': {
        p.vx = (Math.random() - 0.5) * 8;
        p.vy = -22 - Math.random() * 12;
        p.lifetimeMs = 900;
        p.rotationSpeed = 0;
        p.size = 1 + Math.random();
        break;
      }
      case 'crashDust': {
        const angle = Math.random() * Math.PI * 2;
        const speed = 30 + Math.random() * 50;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed * 0.6;
        p.lifetimeMs = 600;
        p.rotationSpeed = (Math.random() - 0.5) * 4;
        p.size = 1 + Math.random() * 1.5;
        break;
      }
      case 'oof':
      case 'huh': {
        p.vx = 0;
        p.vy = -30;
        p.lifetimeMs = 800;
        p.rotationSpeed = 0;
        p.size = 1;
        break;
      }
      case 'spark': {
        p.vx = 0;
        p.vy = -40;
        p.lifetimeMs = 700;
        p.rotationSpeed = 4;
        p.size = 1.2;
        break;
      }
      case 'manaOrb': {
        p.vx = 0;
        p.vy = 0;
        p.lifetimeMs = 1200;
        p.rotationSpeed = 1.5;
        p.size = 1.6;
        break;
      }
      case 'honeyDrop': {
        p.vx = (Math.random() - 0.5) * 12;
        p.vy = 20 + Math.random() * 20;
        p.lifetimeMs = 500;
        p.rotationSpeed = 0;
        p.size = 1 + Math.random() * 0.5;
        break;
      }
    }
  }

  emitDirected(
    type: ParticleType,
    x: number,
    y: number,
    vx: number,
    vy: number,
    lifetimeMs: number,
    size = 1.2,
  ): void {
    const p = this.findFree();
    if (!p) return;
    p.alive = true;
    p.type = type;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.ageMs = 0;
    p.lifetimeMs = lifetimeMs;
    p.rotation = Math.random() * Math.PI * 2;
    p.rotationSpeed = 6;
    p.size = size;
    p.targetX = null;
    p.targetY = null;
    p.homingSpeed = 0;
  }

  emitHoming(
    type: ParticleType,
    x: number,
    y: number,
    targetX: number,
    targetY: number,
    speed: number,
    size = 1.2,
  ): void {
    const p = this.findFree();
    if (!p) return;
    const dx = targetX - x;
    const dy = targetY - y;
    const dist = Math.max(0.0001, Math.hypot(dx, dy));
    p.alive = true;
    p.type = type;
    p.x = x;
    p.y = y;
    p.vx = (dx / dist) * speed;
    p.vy = (dy / dist) * speed;
    p.ageMs = 0;
    p.lifetimeMs = (dist / speed) * 1000 * 2 + 200;
    p.rotation = Math.random() * Math.PI * 2;
    p.rotationSpeed = 8;
    p.size = size;
    p.targetX = targetX;
    p.targetY = targetY;
    p.homingSpeed = speed;
  }

  update(dtMs: number): void {
    const dt = dtMs / 1000;
    for (const p of this.pool) {
      if (!p.alive) continue;
      p.ageMs += dtMs;
      if (p.ageMs >= p.lifetimeMs) {
        p.alive = false;
        continue;
      }

      if (p.targetX !== null && p.targetY !== null) {
        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= HOMING_ARRIVE_PX) {
          this.emit('sparkle', p.targetX, p.targetY, 2);
          this.emit('crashDust', p.targetX, p.targetY, 4);
          p.alive = false;
          continue;
        }
        const step = Math.min(dist, p.homingSpeed * dt);
        p.vx = (dx / dist) * p.homingSpeed;
        p.vy = (dy / dist) * p.homingSpeed;
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
        p.rotation += p.rotationSpeed * dt;
        continue;
      }

      if (p.type === 'pollenPuff' || p.type === 'crashDust') {
        p.vy += 140 * dt;
      }
      if (p.type === 'waxSteam') {
        p.x += Math.sin(p.ageMs / 90) * dt * 18;
      }
      if (p.type === 'honeyDrop') {
        p.vy += 240 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.rotationSpeed * dt;
    }
  }

  forEachActive(fn: (p: Particle) => void): void {
    for (const p of this.pool) {
      if (p.alive) fn(p);
    }
  }
}
