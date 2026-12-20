import { Container, Graphics, Text } from 'pixi.js';
import type { World } from '../world/World';
import type { GameState, HiveCell } from '../sim/state';
import { buyableCells, cellCost, cellSynergy, hexDistance, totalWax, TUNING } from '../sim/state';
import { WORLD, hexToWorld } from '../world/layout';

type CellKind =
  | 'empty'
  | 'forager'
  | 'honey-worker'
  | 'wax-worker'
  | 'cantor'
  | 'buyable';

type FilledKind = Exclude<CellKind, 'empty' | 'buyable'>;

interface CellSprite {
  key: string;
  q: number;
  r: number;
  kind: CellKind;
  synergy: number;
  base: Graphics;
  hit: Graphics;
  glyph: Text | null;
  priceLabel: Text | null;
  shownCost: number;
  shownAffordable: boolean;
  hovered: boolean;
}

const ROLE_GLYPH: Record<FilledKind, string> = {
  forager: '🌼',
  'honey-worker': '🍯',
  'wax-worker': '🕯',
  cantor: '✦',
};
const GLYPH_SUPERSAMPLE = 6;

const HEX = WORLD.HEX_SIZE;

function hexPoints(size: number): number[] {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 30);
    pts.push(Math.cos(a) * size, Math.sin(a) * size);
  }
  return pts;
}

function hexOutline(size: number, cx: number, cy: number, flatTop: boolean): number[] {
  const pts: number[] = [];
  const base = flatTop ? 0 : -30;
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i + base);
    pts.push(cx + Math.cos(a) * size, cy + Math.sin(a) * size);
  }
  return pts;
}

const CELL_COLORS: Record<FilledKind, number> = {
  forager: 0xe8b04c,
  'honey-worker': 0xe89638,
  'wax-worker': 0xe8d8a4,
  cantor: 0x9a7adf,
};

export class HiveView {
  readonly container: Container;
  private backdrop: Graphics;
  private overviewFill: Graphics;
  private hiveHit: Graphics;
  private sprites: Map<string, CellSprite>;
  private selectionGfx: Graphics;
  private onCellClick: (q: number, r: number) => void;
  private onHiveClick: () => void;
  private onBuyCell: (q: number, r: number) => void;
  private pulse = 0;
  private combRadius = -1;

  constructor(
    onCellClick: (q: number, r: number) => void,
    onHiveClick: () => void,
    onBuyCell: (q: number, r: number) => void,
  ) {
    this.container = new Container();
    this.onCellClick = onCellClick;
    this.onHiveClick = onHiveClick;
    this.onBuyCell = onBuyCell;

    this.backdrop = new Graphics();
    this.container.addChild(this.backdrop);

    this.overviewFill = new Graphics();
    this.container.addChild(this.overviewFill);

    this.hiveHit = new Graphics();
    this.hiveHit.eventMode = 'static';
    this.hiveHit.on('pointertap', (e) => {
      e.stopPropagation();
      this.onHiveClick();
    });
    this.container.addChild(this.hiveHit);

    this.selectionGfx = new Graphics();
    this.container.addChild(this.selectionGfx);

    this.sprites = new Map();
  }

  update(
    state: GameState,
    _world: World,
    selectedCell: { q: number; r: number } | null,
    cellsInteractive: boolean,
    dtMs: number,
  ): void {
    this.pulse += dtMs / 1000;
    this.hiveHit.cursor = cellsInteractive ? 'default' : 'pointer';
    this.overviewFill.visible = !cellsInteractive;

    let maxRing = 1;
    for (const c of state.hive.cells) {
      maxRing = Math.max(maxRing, hexDistance(c.q, c.r));
    }
    const shellRing = Math.min(maxRing + 1, TUNING.MAX_COMB_RADIUS);
    if (shellRing !== this.combRadius) {
      this.combRadius = shellRing;
      this.drawBackdrop(shellRing);
    }

    const desired = new Map<string, { q: number; r: number; kind: CellKind }>();
    for (const c of state.hive.cells) {
      desired.set(`${c.q},${c.r}`, { q: c.q, r: c.r, kind: kindOf(c) });
    }
    for (const b of buyableCells(state.hive)) {
      const key = `${b.q},${b.r}`;
      if (!desired.has(key)) desired.set(key, { q: b.q, r: b.r, kind: 'buyable' });
    }

    for (const [key, sprite] of this.sprites) {
      if (!desired.has(key)) {
        this.container.removeChild(sprite.base, sprite.hit);
        sprite.base.destroy();
        sprite.hit.destroy();
        if (sprite.glyph) {
          this.container.removeChild(sprite.glyph);
          sprite.glyph.destroy();
        }
        if (sprite.priceLabel) {
          this.container.removeChild(sprite.priceLabel);
          sprite.priceLabel.destroy();
        }
        this.sprites.delete(key);
      }
    }

    for (const [key, want] of desired) {
      let sprite = this.sprites.get(key);
      if (!sprite) {
        const pos = hexToWorld(want.q, want.r);
        const base = new Graphics();
        const hit = new Graphics();
        for (const g of [base, hit]) {
          g.x = pos.x;
          g.y = pos.y;
          this.container.addChild(g);
        }
        hit.cursor = 'pointer';
        const q = want.q;
        const r = want.r;
        const spriteRef: { current: CellSprite | null } = { current: null };
        hit.on('pointertap', (e) => {
          e.stopPropagation();
          if (spriteRef.current?.kind === 'buyable') {
            this.onBuyCell(q, r);
          } else {
            this.onCellClick(q, r);
          }
        });
        hit.on('pointerover', () => {
          if (spriteRef.current) spriteRef.current.hovered = true;
        });
        hit.on('pointerout', () => {
          if (spriteRef.current) spriteRef.current.hovered = false;
        });
        hit.poly(hexPoints(HEX)).fill({ color: 0xffffff, alpha: 0.001 });
        sprite = {
          key,
          q: want.q,
          r: want.r,
          kind: want.kind,
          synergy: -1,
          base,
          hit,
          glyph: null,
          priceLabel: null,
          shownCost: -1,
          shownAffordable: false,
          hovered: false,
        };
        spriteRef.current = sprite;
        this.sprites.set(key, sprite);
      }

      sprite.hit.eventMode = cellsInteractive ? 'static' : 'none';
      sprite.base.visible = cellsInteractive;
      if (sprite.glyph) sprite.glyph.visible = cellsInteractive;

      const synergy =
        want.kind !== 'empty' && want.kind !== 'buyable'
          ? cellSynergy(state.hive, want.q, want.r)
          : 0;
      if (sprite.kind !== want.kind || sprite.synergy !== synergy) {
        sprite.kind = want.kind;
        sprite.synergy = synergy;
        this.drawCell(sprite);
      }

      if (sprite.kind === 'buyable') {
        const cost = cellCost(sprite.q, sprite.r);
        const affordable = totalWax(state) >= cost;
        if (sprite.shownCost !== cost || sprite.shownAffordable !== affordable) {
          sprite.shownCost = cost;
          sprite.shownAffordable = affordable;
          this.ensurePriceLabel(sprite, cost, affordable);
        }
        if (sprite.priceLabel) sprite.priceLabel.visible = cellsInteractive;
        this.drawCell(sprite);
      } else if (sprite.priceLabel) {
        this.removePriceLabel(sprite);
      }
    }

    this.drawSelection(selectedCell);
  }

  private drawSelection(selectedCell: { q: number; r: number } | null): void {
    const g = this.selectionGfx;
    g.clear();
    this.container.addChild(g);
    if (!selectedCell) return;
    const pos = hexToWorld(selectedCell.q, selectedCell.r);
    const breath = 1 + Math.sin(this.pulse * 4) * 0.04;
    g.poly(hexPoints(HEX * 1.077 * breath).map((v, i) => v + (i % 2 === 0 ? pos.x : pos.y)))
      .stroke({ color: 0xfff2cf, width: HEX * 0.115, alpha: 0.95 });
  }

  private drawBackdrop(radius: number): void {
    const g = this.backdrop;
    g.clear();
    const { x, y } = WORLD.HIVE;
    const reach = HEX * Math.sqrt(3) * radius;
    const shell = reach + HEX * 1.9;

    const edgeY = shell * 0.866;

    g.ellipse(x, y + edgeY + HEX * 0.5, shell * 1.0, shell * 0.18)
      .fill({ color: 0x000000, alpha: 0.3 });

    g.poly([
      x - shell * 0.5, y - edgeY + HEX * 0.3,
      x, y - edgeY - HEX * 1.1,
      x + shell * 0.5, y - edgeY + HEX * 0.3,
    ])
      .fill(0x6e4a22)
      .stroke({ color: 0x3a2510, width: HEX * 0.08 });

    g.poly(hexOutline(shell, x, y, true)).fill(0x241708);
    g.poly(hexOutline(shell - HEX * 0.5, x, y, true))
      .fill(0xb9863c)
      .stroke({ color: 0xd4a857, width: HEX * 0.08, alpha: 0.55 });

    this.hiveHit.clear();
    this.hiveHit
      .poly(hexOutline(shell, x, y, true))
      .fill({ color: 0xffffff, alpha: 0.001 });

    const of = this.overviewFill;
    of.clear();
    const cellStroke = Math.max(0.5, HEX * 0.12);
    for (let q = -radius; q <= radius; q++) {
      for (let r = -radius; r <= radius; r++) {
        if (hexDistance(q, r) > radius) continue;
        const p = hexToWorld(q, r);
        const hp = hexPoints(HEX * 0.86).map((v, i) => v + (i % 2 === 0 ? p.x : p.y));
        of.poly(hp).fill(0xc89a4e);
        of.poly(hp).stroke({ color: 0x8a6326, width: cellStroke });
      }
    }
    of.ellipse(x, y + edgeY - HEX * 1.7, HEX * 1.6, HEX * 1.15).fill(0x1c1206);
    of.ellipse(x, y + edgeY - HEX * 2.0, HEX * 1.6, HEX * 0.5).fill(0x120b03);
  }

  private drawCell(sprite: CellSprite): void {
    const g = sprite.base;
    g.clear();
    const outer = hexPoints(HEX * 0.942);
    const inner = hexPoints(HEX * 0.808);
    const strokeMain = HEX * 0.077;

    if (sprite.kind === 'buyable' || sprite.kind === 'empty') {
      this.removeGlyphIfAny(sprite);
    }

    if (sprite.kind === 'buyable') {
      const affordable = sprite.shownAffordable;
      const breath = 0.45 + Math.sin(this.pulse * 3) * 0.18;
      const hoverBoost = sprite.hovered ? 0.35 : 0;
      const tint = affordable ? 0xf5d166 : 0x6e5a32;
      const fillAlpha = sprite.hovered ? 0.18 : 0.05;
      g.poly(outer).fill({ color: 0xf0e9d2, alpha: fillAlpha });
      g.poly(outer).stroke({
        color: tint,
        width: HEX * (sprite.hovered ? 0.085 : 0.058),
        alpha: Math.min(1, breath + hoverBoost),
      });
      const plusAlpha = Math.min(1, breath + 0.2 + hoverBoost);
      g.rect(-HEX * 0.192, -HEX * 0.054, HEX * 0.385, HEX * 0.108)
        .fill({ color: tint, alpha: plusAlpha });
      g.rect(-HEX * 0.054, -HEX * 0.192, HEX * 0.108, HEX * 0.385)
        .fill({ color: tint, alpha: plusAlpha });
      return;
    }

    if (sprite.kind === 'empty') {
      g.poly(outer).fill({ color: 0x2a2012, alpha: 0.85 });
      g.poly(inner).fill({ color: 0x1c160c, alpha: 0.9 });
      g.poly(outer).stroke({ color: 0x6e5a32, width: strokeMain });
      return;
    }

    const filledKind = sprite.kind as FilledKind;
    const color = CELL_COLORS[filledKind];
    g.poly(outer).fill(0x2a2012);
    g.poly(outer).stroke({ color: 0x1a1408, width: strokeMain });
    g.poly(inner).fill(color);
    g.poly(hexPoints(HEX * 0.654)).fill({ color: 0xffffff, alpha: 0.12 });

    this.ensureGlyph(sprite, ROLE_GLYPH[filledKind]);

    for (let i = 0; i < sprite.synergy; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      g.circle(Math.cos(a) * HEX * 0.731, Math.sin(a) * HEX * 0.731, HEX * 0.077)
        .fill(0xfff2cf);
    }
  }

  private ensureGlyph(sprite: CellSprite, glyphChar: string): void {
    if (!sprite.glyph) {
      const t = new Text({
        text: glyphChar,
        style: {
          fontFamily: 'system-ui, sans-serif',
          fontSize: HEX * 0.85 * GLYPH_SUPERSAMPLE,
          fontWeight: '700',
          fill: 0x1a1408,
          align: 'center',
        },
      });
      t.anchor.set(0.5);
      t.scale.set(1 / GLYPH_SUPERSAMPLE);
      t.x = sprite.base.x;
      t.y = sprite.base.y;
      this.container.addChild(t);
      sprite.glyph = t;
    } else if (sprite.glyph.text !== glyphChar) {
      sprite.glyph.text = glyphChar;
    }
  }

  private ensurePriceLabel(sprite: CellSprite, cost: number, affordable: boolean): void {
    const text = cost === 0 ? 'FREE' : `${cost}🕯`;
    const fill = affordable ? 0xfff2cf : 0x8a7a4a;
    if (!sprite.priceLabel) {
      const t = new Text({
        text,
        style: {
          fontFamily: 'system-ui, sans-serif',
          fontSize: HEX * 0.32 * GLYPH_SUPERSAMPLE,
          fontWeight: '700',
          fill,
          align: 'center',
        },
      });
      t.anchor.set(0.5);
      t.scale.set(1 / GLYPH_SUPERSAMPLE);
      t.x = sprite.base.x;
      t.y = sprite.base.y + HEX * 0.5;
      this.container.addChild(t);
      sprite.priceLabel = t;
    } else {
      sprite.priceLabel.text = text;
      sprite.priceLabel.style.fill = fill;
    }
  }

  private removePriceLabel(sprite: CellSprite): void {
    if (!sprite.priceLabel) return;
    this.container.removeChild(sprite.priceLabel);
    sprite.priceLabel.destroy();
    sprite.priceLabel = null;
  }

  private removeGlyphIfAny(sprite: CellSprite): void {
    if (!sprite.glyph) return;
    this.container.removeChild(sprite.glyph);
    sprite.glyph.destroy();
    sprite.glyph = null;
  }

}

function kindOf(cell: HiveCell): CellKind {
  if (cell.role === 'forager') return 'forager';
  if (cell.role === 'honey-worker') return 'honey-worker';
  if (cell.role === 'wax-worker') return 'wax-worker';
  if (cell.role === 'cantor') return 'cantor';
  return 'empty';
}
