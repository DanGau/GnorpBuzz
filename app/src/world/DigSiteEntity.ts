import { WORLD } from './layout';

export class DigSiteEntity {
  id: string;
  x: number;
  y: number;

  constructor(id: string, x: number, y: number) {
    this.id = id;
    this.x = x;
    this.y = y;
  }

  strikePoint(): { x: number; y: number } {
    return { x: this.x, y: this.y - 14 };
  }

  randomStrikePoint(): { x: number; y: number } {
    const R = WORLD.DIG_SITE_RADIUS;
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random()) * R * 0.55;
    return {
      x: this.x + Math.cos(angle) * radius,
      y: this.y - 8 + Math.sin(angle) * radius * 0.9,
    };
  }
}
