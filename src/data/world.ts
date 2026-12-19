export interface HouseDef {
  id: string; x: number; y: number; s: number; wall: string; roof: string; chimney?: boolean; door?: boolean;
}

export const HOUSES: HouseDef[] = [
  { id: 'pink', x: 262, y: 404, s: 1, wall: '#ffd3df', roof: '#ff7aa2', chimney: true, door: true },
  { id: 'yellow', x: 376, y: 386, s: 0.85, wall: '#fff0b8', roof: '#6fb8f5' },
  { id: 'blue', x: 722, y: 394, s: 0.95, wall: '#d4e8ff', roof: '#b58bff', chimney: true },
];

/** Window centres in stage coordinates (used by the night glow layer). */
export const WINDOW_GLOWS = HOUSES.flatMap((h) => [
  { x: h.x - 21 * h.s, y: h.y - 35 * h.s, r: 34 * h.s },
  { x: h.x + 21 * h.s, y: h.y - 35 * h.s, r: 34 * h.s },
]).concat([{ x: 158, y: 206, r: 28 }]);

export const LANTERNS = [
  { x: 303, y: 722 }, { x: 500, y: 764 }, { x: 697, y: 722 },
];

export const RIVER_PATH = 'M330 424 C420 410 470 452 540 472 S700 522 838 532';
export const RIVER_POINTS: [number, number][] = [
  [330, 424], [400, 418], [470, 442], [540, 472], [610, 492], [700, 516], [780, 528], [838, 532],
];

/** Small seeded PRNG so flowers are identical on every render and every device. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface FlowerDef { x: number; y: number; c: string; s: number; d: number }
const PALETTE = ['#ff8fb8', '#ffd45e', '#ffffff', '#b79bff', '#ff9a6b', '#7fd8ff'];

export const FLOWERS: FlowerDef[] = (() => {
  const rand = mulberry32(7);
  const out: FlowerDef[] = [];
  let guard = 0;
  while (out.length < 64 && guard++ < 2000) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand());
    const x = 500 + Math.cos(a) * r * 360;
    const y = 458 + Math.sin(a) * r * 98;
    if (RIVER_POINTS.some(([rx, ry]) => Math.hypot(rx - x, (ry - y) * 1.6) < 34)) continue;
    if (HOUSES.some((h) => Math.abs(h.x - x) < 46 * h.s && y < h.y + 16 && y > h.y - 20)) continue;
    out.push({ x, y, c: PALETTE[Math.floor(rand() * PALETTE.length)], s: 0.7 + rand() * 0.6, d: rand() * 3 });
  }
  return out.sort((p, q) => p.y - q.y);
})();

export const SKY_STARS = Array.from({ length: 56 }, (_, i) => {
  const r = mulberry32(i + 100);
  return { x: r() * 100, y: r() * 62, s: 1 + r() * 2.4, d: r() * 4, t: 2 + r() * 3 };
});

export const FIREFLIES = Array.from({ length: 26 }, (_, i) => {
  const r = mulberry32(i + 500);
  return { x: r() * 100, y: 30 + r() * 62, s: 3 + r() * 5, d: r() * 8, t: 7 + r() * 8 };
});
