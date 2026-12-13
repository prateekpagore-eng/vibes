import { Easing, interpolate, interpolateColors } from "remotion";

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 1080; // 36 s
export const BENCH_Y = 1260; // top surface of the counter (side view)
export const CX = 540;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const inOut = Easing.inOut(Easing.cubic);
export const outBack = Easing.out(Easing.back(1.6));
export const out = Easing.out(Easing.cubic);

export const prog = (f: number, a: number, b: number, ease = inOut) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });

export const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

export const mixColor = (p: number, a: string, b: string) =>
  interpolateColors(Math.max(0, Math.min(1, p)), [0, 1], [a, b]);

export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- camera ---------------- */
// Stations laid out left→right in one continuous world: fridge | bench | oven | table
export const STATION = { fridge: 0, bench: 1080, oven: 2160, table: 3240 };

const MOVES = [
  { s: 305, e: 335, to: STATION.fridge },
  { s: 395, e: 425, to: STATION.bench },
  { s: 680, e: 710, to: STATION.oven },
  { s: 820, e: 850, to: STATION.table },
  { s: 995, e: 1040, to: STATION.bench },
];

export const camX = (f: number) => {
  let x: number = STATION.bench;
  for (const m of MOVES) {
    if (f >= m.e) {
      x = m.to;
      continue;
    }
    if (f > m.s) return lerp(prog(f, m.s, m.e), x, m.to);
    return x;
  }
  return x;
};

export const IMPACTS = [14, 40, 48, 130, 142, 212, 224, 276, 288, 618, 872];

export const shake = (f: number) => {
  let x = 0;
  let y = 0;
  for (const i of IMPACTS) {
    const t = f - i;
    if (t < 0 || t > 12) continue;
    const a = 7 * Math.exp(-t / 3);
    x += a * Math.sin(t * 2.7);
    y += a * Math.cos(t * 3.1);
  }
  return { x, y };
};

/* camera zoom around the bench line: push in on close-ups, pull out for wide shots */
const ZOOMS: [number, number][] = [
  [0, 1.4], [300, 1.4], [335, 1.12], [395, 1.12], [450, 1.0], [600, 1.0], [618, 1.4],
  [680, 1.4], [710, 1.12], [820, 1.12], [850, 1.22], [995, 1.22], [1040, 1.4], [1080, 1.4],
];
export const zoomAt = (f: number) => {
  for (let i = 0; i < ZOOMS.length - 1; i++) {
    const [a, za] = ZOOMS[i];
    const [b, zb] = ZOOMS[i + 1];
    if (f <= b) return lerp(prog(f, a, b), za, zb);
  }
  return ZOOMS[ZOOMS.length - 1][1];
};
