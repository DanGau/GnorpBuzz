import { Bee } from './Bee';
import type { CellRole } from '../sim/state';

export class CellEntity {
  q: number;
  r: number;
  x: number;
  y: number;
  role: CellRole;
  bees: Bee[];

  constructor(q: number, r: number, x: number, y: number, role: CellRole) {
    this.q = q;
    this.r = r;
    this.x = x;
    this.y = y;
    this.role = role;
    this.bees = [];
    this.spawnBee();
  }

  spawnBee(): void {
    this.bees.push(new Bee(this.role, this.x, this.y, this.q, this.r));
  }
}
