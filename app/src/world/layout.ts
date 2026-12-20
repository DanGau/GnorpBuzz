export const WORLD = {
  WIDTH: 1280,
  HEIGHT: 1000,

  MEADOW_Y: 470,
  SKY_Y: 180,
  STARS_Y: 0,

  FLOWER: { x: 640, y: 100, baseRadius: 20 },

  DIG_SITE: { x: 1050, y: 560 },
  DIG_SITE_RADIUS: 120,

  HIVE: { x: 570, y: 545 },
  HEX_SIZE: 10,

  POLLEN_SILO: { x: 490, y: 655 },
  WAX_BLOCK: { x: 290, y: 560 },
  FERTILIZER_BIN: { x: 650, y: 655 },
  HONEY_JAR: { x: 570, y: 450 },

  OVERVIEW: {
    LEFT: 0,
    RIGHT: 1280,
    TOP: 0,
    BOTTOM: 720,
  },

  MEADOW_FLOWERS: [
    { x: 70, y: 670 },
    { x: 150, y: 695 },
    { x: 240, y: 665 },
    { x: 330, y: 690 },
    { x: 420, y: 670 },
    { x: 500, y: 695 },
    { x: 590, y: 680 },
    { x: 380, y: 700 },
    { x: 270, y: 705 },
    { x: 480, y: 705 },
    { x: 160, y: 670 },
    { x: 60, y: 695 },
  ],
  MEADOW_TILES: makeMeadowTiles(),
} as const;

function makeMeadowTiles(): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const rows = [605, 640, 675, 705];
  const cols = [40, 90, 140, 190, 240, 290, 340, 390, 440, 490, 540, 590];
  for (const y of rows) {
    for (const x of cols) {
      const nearSilo = Math.abs(x - 490) < 35 && y > 630 && y < 685;
      if (nearSilo) continue;
      const jx = ((x * 31 + y * 17) % 11) - 5;
      const jy = ((x * 13 + y * 23) % 9) - 4;
      out.push({ x: x + jx, y: y + jy });
    }
  }
  return out;
}

export function hexToWorld(q: number, r: number): { x: number; y: number } {
  const s = WORLD.HEX_SIZE;
  return {
    x: WORLD.HIVE.x + s * Math.sqrt(3) * (q + r / 2),
    y: WORLD.HIVE.y + s * 1.5 * r,
  };
}
