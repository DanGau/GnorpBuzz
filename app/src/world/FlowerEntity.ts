export class FlowerEntity {
  id: string;
  x: number;
  y: number;
  hue: number;

  constructor(id: string, x: number, y: number, hue: number) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.hue = hue;
  }
}
