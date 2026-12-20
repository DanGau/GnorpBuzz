import type { GameState, RockDrop } from '../state';
import { TUNING } from '../state';

export function rockDropsSystem(state: GameState, dtMs: number): void {
  const dt = dtMs / 1000;
  if (dt <= 0) return;
  const drops = state.rockDrops;
  if (drops.length === 0) return;

  const substeps = TUNING.ROCK_DROP_SUBSTEPS;
  const subDt = dt / substeps;
  for (let s = 0; s < substeps; s++) {
    integrateSubstep(drops, subDt);
  }

  const r = TUNING.ROCK_DROP_RADIUS;
  const floorY = TUNING.ROCK_PILE_FLOOR_Y - 2;
  const settleVel2 = TUNING.ROCK_DROP_SETTLE_VEL * TUNING.ROCK_DROP_SETTLE_VEL;
  for (const d of drops) {
    const speed2 = d.vx * d.vx + d.vy * d.vy;
    if (speed2 < settleVel2 && isSupported(d, drops, r, floorY)) {
      d.vx = 0;
      d.vy = 0;
      d.spin = 0;
      d.settled = true;
    } else if (speed2 > settleVel2 * 4) {
      d.settled = false;
    }
  }
}

function integrateSubstep(drops: RockDrop[], dt: number): void {
  const r = TUNING.ROCK_DROP_RADIUS;
  const minDist = r * 2;
  const minDist2 = minDist * minDist;
  const floorY = TUNING.ROCK_PILE_FLOOR_Y - 2;
  const gravity = TUNING.ROCK_DROP_GRAVITY;
  const restitution = TUNING.ROCK_DROP_RESTITUTION;
  const velThreshold = TUNING.ROCK_DROP_VEL_THRESHOLD;
  const slop = TUNING.ROCK_DROP_POS_SLOP;
  const correction = TUNING.ROCK_DROP_POS_CORRECTION;
  const friction = Math.pow(1 - TUNING.ROCK_DROP_FRICTION, dt);
  const airDrag = Math.pow(1 - TUNING.ROCK_DROP_AIR_DRAG, dt);
  const linearDamp = Math.pow(1 - TUNING.ROCK_DROP_LINEAR_DAMPING, dt);
  const spinDrag = Math.pow(0.65, dt);
  const rightWall = TUNING.ROCK_PILE_RIGHT_WALL - r;
  const leftWall = TUNING.ROCK_PILE_LEFT_WALL + r;
  const settledMass = TUNING.ROCK_DROP_SETTLED_MASS_RATIO;
  const impactThreshold = TUNING.ROCK_DROP_IMPACT_THRESHOLD;
  const impactStrength = TUNING.ROCK_DROP_IMPACT_STRENGTH;
  const impactRadius = TUNING.ROCK_DROP_IMPACT_RADIUS;

  for (const d of drops) {
    if (d.settled) continue;
    d.vy += gravity * dt;
    d.vx *= airDrag * linearDamp;
    d.vy *= linearDamp;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.rotation += d.spin * dt;
    d.spin *= spinDrag;
  }

  for (const d of drops) {
    if (d.settled) continue;
    if (d.y > floorY) {
      if (d.vy > velThreshold) {
        const incomingVy = d.vy;
        d.vy = -d.vy * restitution;
        if (incomingVy > impactThreshold) {
          shockwave(drops, d.x, floorY, incomingVy * impactStrength, impactRadius);
        }
      } else if (d.vy > 0) {
        d.vy = 0;
      }
      d.vx *= friction;
      d.spin = d.vx / r;
    }
    if (d.x > rightWall) {
      if (d.vx > velThreshold) d.vx = -d.vx * restitution;
      else if (d.vx > 0) d.vx = 0;
    }
    if (d.x < leftWall) {
      if (d.vx < -velThreshold) d.vx = -d.vx * restitution;
      else if (d.vx < 0) d.vx = 0;
    }
  }

  for (let i = 0; i < drops.length; i++) {
    const a = drops[i];
    for (let j = i + 1; j < drops.length; j++) {
      const b = drops[j];
      if (a.settled && b.settled) continue;
      const dx = b.x - a.x;
      if (dx > minDist || dx < -minDist) continue;
      const dy = b.y - a.y;
      if (dy > minDist || dy < -minDist) continue;
      const dist2 = dx * dx + dy * dy;
      if (dist2 >= minDist2 || dist2 === 0) continue;

      const dist = Math.sqrt(dist2);
      const nx = dx / dist;
      const ny = dy / dist;

      const vRelN = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (vRelN >= 0) continue;
      const closingSpeed = -vRelN;

      const massA = a.settled ? settledMass : 1;
      const massB = b.settled ? settledMass : 1;
      const invTotal = 1 / (massA + massB);
      const shareA = massB * invTotal;
      const shareB = massA * invTotal;

      const e = closingSpeed < velThreshold ? 0 : restitution;
      const jMag = -(1 + e) * vRelN;
      a.vx -= jMag * shareA * nx;
      a.vy -= jMag * shareA * ny;
      b.vx += jMag * shareB * nx;
      b.vy += jMag * shareB * ny;

      if (closingSpeed > TUNING.ROCK_DROP_WAKE_VEL) {
        if (a.settled) a.settled = false;
        if (b.settled) b.settled = false;
      }

      if (closingSpeed > impactThreshold) {
        const cxImpact = (a.x + b.x) * 0.5;
        const cyImpact = (a.y + b.y) * 0.5;
        shockwave(drops, cxImpact, cyImpact, closingSpeed * impactStrength, impactRadius);
      }
    }
  }

  const iterations = TUNING.ROCK_DROP_POS_ITERATIONS;
  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < drops.length; i++) {
      const a = drops[i];
      for (let j = i + 1; j < drops.length; j++) {
        const b = drops[j];
        const dx = b.x - a.x;
        if (dx > minDist || dx < -minDist) continue;
        const dy = b.y - a.y;
        if (dy > minDist || dy < -minDist) continue;
        const dist2 = dx * dx + dy * dy;
        if (dist2 >= minDist2) continue;

        let nx: number;
        let ny: number;
        let overlap: number;
        if (dist2 < 0.0001) {
          nx = 1;
          ny = 0;
          overlap = minDist;
        } else {
          const dist = Math.sqrt(dist2);
          nx = dx / dist;
          ny = dy / dist;
          overlap = minDist - dist;
        }

        const massA = a.settled ? settledMass : 1;
        const massB = b.settled ? settledMass : 1;
        const invTotal = 1 / (massA + massB);
        let shareA = massB * invTotal;
        let shareB = massA * invTotal;
        const horizontality = 1 - Math.abs(ny);
        if (horizontality > 0 && Math.abs(a.y - b.y) < r * 1.5) {
          const upper = a.y < b.y ? 'a' : 'b';
          const bias = horizontality * 0.6;
          if (upper === 'a') {
            shareA += bias * (1 - shareA);
            shareB = 1 - shareA;
          } else {
            shareB += bias * (1 - shareB);
            shareA = 1 - shareB;
          }
        }
        a.x -= nx * overlap * shareA;
        a.y -= ny * overlap * shareA;
        b.x += nx * overlap * shareB;
        b.y += ny * overlap * shareB;
      }
    }
    for (const d of drops) {
      if (d.y > floorY) d.y = floorY;
      if (d.x > rightWall) d.x = rightWall;
      if (d.x < leftWall) d.x = leftWall;
    }
  }
  void slop;
  void correction;
}

function shockwave(
  drops: RockDrop[],
  cx: number,
  cy: number,
  strength: number,
  radius: number,
): void {
  const r2 = radius * radius;
  for (const d of drops) {
    if (!d.settled) continue;
    const dx = d.x - cx;
    const dy = d.y - cy;
    const dist2 = dx * dx + dy * dy;
    if (dist2 > r2 || dist2 < 0.0001) continue;
    const dist = Math.sqrt(dist2);
    const falloff = 1 - dist / radius;
    const impulse = strength * falloff;
    const nx = dx / dist;
    d.vx += nx * impulse * 0.12;
    d.vy -= impulse * 0.85;
    d.settled = false;
  }
}

function isSupported(
  d: RockDrop,
  drops: RockDrop[],
  r: number,
  floorY: number,
): boolean {
  if (d.y >= floorY - 0.5) return true;
  const contactRange = r * 2 + 0.4;
  const contactRange2 = contactRange * contactRange;
  for (const o of drops) {
    if (o === d || !o.settled) continue;
    const dx = d.x - o.x;
    if (dx > contactRange || dx < -contactRange) continue;
    const dy = d.y - o.y;
    if (dy > 0 || dy < -contactRange) continue;
    if (dx * dx + dy * dy < contactRange2) return true;
  }
  return false;
}
