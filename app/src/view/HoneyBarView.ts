import { Container, Graphics, Text } from 'pixi.js';
import type { GameState } from '../sim/state';
import { totalHoney, honeyCap } from '../sim/state';
import { WORLD } from '../world/layout';

const JAR_X_OFFSET = 0;
const JAR_Y_OFFSET = -95;

const JAR_W = 34;
const JAR_H = 44;
const NECK_W = 18;
const NECK_H = 6;
const FILL_INSET = 3;

const TEXT_SUPERSAMPLE = 6;

export class HoneyBarView {
  readonly container: Container;
  private shell: Graphics;
  private fill: Graphics;
  private highlight: Graphics;
  private glow: Graphics;
  private label: Text;
  private pulse = 0;

  private displayFill = 0;
  private targetFill = 0;
  private produceFlash = 0;
  private consumeFlash = 0;
  private bobPhase: number;
  private lastSeenHoney = -1;

  constructor(onClick?: () => void) {
    this.container = new Container();
    this.container.x = WORLD.HIVE.x + JAR_X_OFFSET;
    this.container.y = WORLD.HIVE.y + JAR_Y_OFFSET;
    this.bobPhase = Math.random() * Math.PI * 2;
    if (onClick) {
      this.container.eventMode = 'static';
      this.container.cursor = 'pointer';
      this.container.hitArea = {
        contains: (x: number, y: number): boolean =>
          x >= -JAR_W / 2 - 3 &&
          x <= JAR_W / 2 + 3 &&
          y >= -JAR_H / 2 - NECK_H - 3 &&
          y <= JAR_H / 2 + 12,
      };
      this.container.on('pointertap', (e) => {
        e.stopPropagation();
        onClick();
      });
    }

    this.glow = new Graphics();
    this.shell = new Graphics();
    this.fill = new Graphics();
    this.highlight = new Graphics();
    this.label = new Text({
      text: '0/10',
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 9 * TEXT_SUPERSAMPLE,
        fontWeight: '800',
        fill: 0xfff2cf,
        stroke: { color: 0x2a1f0a, width: 1.5 * TEXT_SUPERSAMPLE },
        align: 'center',
      },
    });
    this.label.anchor.set(0.5);
    this.label.scale.set(1 / TEXT_SUPERSAMPLE);
    this.label.y = JAR_H / 2 + 11;

    this.container.addChild(this.glow, this.shell, this.fill, this.highlight, this.label);
    this.drawShell();
  }

  flashProduce(): void {
    this.produceFlash = 1;
  }

  flashConsume(): void {
    this.consumeFlash = 1;
  }

  update(state: GameState, dtMs: number): void {
    const honey = totalHoney(state);
    const cap = honeyCap(state);
    this.targetFill = cap > 0 ? Math.max(0, Math.min(1, honey / cap)) : 0;

    if (this.lastSeenHoney >= 0) {
      const delta = honey - this.lastSeenHoney;
      if (delta > 0 && this.produceFlash < 0.5) this.produceFlash = 1;
      else if (delta < 0 && this.consumeFlash < 0.5) this.consumeFlash = 1;
    }
    this.lastSeenHoney = honey;

    const fillEase = 1 - Math.pow(0.005, dtMs / 1000);
    this.displayFill += (this.targetFill - this.displayFill) * fillEase;

    this.produceFlash = Math.max(0, this.produceFlash - dtMs / 280);
    this.consumeFlash = Math.max(0, this.consumeFlash - dtMs / 520);

    this.pulse += dtMs / 1000;
    const bob = Math.sin(this.pulse * 1.4 + this.bobPhase) * 1.2;
    this.container.y = WORLD.HIVE.y + JAR_Y_OFFSET + bob;

    const produce =
      this.produceFlash * 0.18 - this.produceFlash * (1 - this.produceFlash) * 0.10;
    const scaleBump = 1 + produce - this.consumeFlash * 0.08;
    this.container.scale.set(scaleBump);

    this.drawFill(honey, cap);
    this.drawGlow();
    this.label.text = `${honey}/${cap}`;
  }

  private drawShell(): void {
    const g = this.shell;
    g.clear();
    g.rect(-NECK_W / 2 - 1.5, -JAR_H / 2 - NECK_H - 2.5, NECK_W + 3, NECK_H + 2.5)
      .fill(0x3a2510)
      .stroke({ color: 0x1a1408, width: 1 });
    g.rect(-NECK_W / 2, -JAR_H / 2 - NECK_H, NECK_W, NECK_H).fill(0x6a4a22);
    g.roundRect(-JAR_W / 2 - 1.5, -JAR_H / 2 - 1.5, JAR_W + 3, JAR_H + 3, 8)
      .fill(0x1a1408)
      .stroke({ color: 0x000000, width: 0.6, alpha: 0.6 });
    g.roundRect(-JAR_W / 2, -JAR_H / 2, JAR_W, JAR_H, 6.5).fill(0x2a1f0a);
  }

  private drawFill(_honey: number, _cap: number): void {
    const g = this.fill;
    g.clear();
    const innerW = JAR_W - FILL_INSET * 2;
    const innerH = JAR_H - FILL_INSET * 2;
    const fillH = Math.max(0, innerH * this.displayFill);
    const x = -innerW / 2;
    const y = JAR_H / 2 - FILL_INSET - fillH;

    if (fillH <= 0.5) {
      g.rect(x, JAR_H / 2 - FILL_INSET - 1.5, innerW, 1.5)
        .fill({ color: 0xf5d166, alpha: 0.15 });
      return;
    }

    const baseGold = 0xf5d166;
    const bright = 0xfff0a0;
    const drained = 0xb88638;
    let color = baseGold;
    if (this.produceFlash > 0.05) {
      color = lerpColor(baseGold, bright, this.produceFlash);
    } else if (this.consumeFlash > 0.05) {
      color = lerpColor(baseGold, drained, this.consumeFlash);
    }

    g.roundRect(x, y, innerW, fillH, 4).fill(color);

    if (fillH > 4) {
      g.rect(x, y, innerW, 1.5).fill({ color: 0xffffff, alpha: 0.45 });
    }

    const bandStep = 6;
    for (let by = y + bandStep; by < y + fillH - 2; by += bandStep) {
      g.rect(x, by, innerW, 0.8).fill({ color: 0xc89a3a, alpha: 0.35 });
    }

    const hg = this.highlight;
    hg.clear();
    hg.rect(-JAR_W / 2 + 2, -JAR_H / 2 + 3, 2.5, JAR_H - 6)
      .fill({ color: 0xffffff, alpha: 0.18 });
    hg.rect(JAR_W / 2 - 3.5, -JAR_H / 2 + 3, 1, JAR_H - 6)
      .fill({ color: 0xffffff, alpha: 0.08 });
  }

  private drawGlow(): void {
    const g = this.glow;
    g.clear();
    const baseAlpha = 0.06 + this.displayFill * 0.18;
    const burst = this.produceFlash * 0.25;
    const alpha = Math.min(0.6, baseAlpha + burst);
    if (alpha < 0.02) return;
    const r1 = JAR_W * 0.95;
    const r2 = JAR_W * 1.45;
    g.circle(0, 0, r2).fill({ color: 0xf5d166, alpha: alpha * 0.4 });
    g.circle(0, 0, r1).fill({ color: 0xfff2cf, alpha: alpha * 0.7 });
  }

  manaSourcePoint(): { x: number; y: number } {
    return {
      x: this.container.x,
      y: this.container.y,
    };
  }
}

function lerpColor(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 0xff;
  const ag = (a >> 8) & 0xff;
  const ab = a & 0xff;
  const br = (b >> 16) & 0xff;
  const bg = (b >> 8) & 0xff;
  const bb = b & 0xff;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}
