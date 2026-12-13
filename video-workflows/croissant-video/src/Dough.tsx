import React from "react";
import { BENCH_Y, CX, lerp, mixColor, prog, rand, out } from "./lib";

const DOUGH = "#efd3a0";
const DOUGH_EDGE = "#c9a46a";
const BUTTER = "#ffd94a";

/* --------- side-view laminated slab: n butter layers = 2n+1 stripes --------- */
export const Slab: React.FC<{ x: number; y: number; w: number; h: number; n: number; plain?: boolean; color?: string }> = ({
  x,
  y,
  w,
  h,
  n,
  plain,
  color,
}) => {
  const k = 2 * n + 1;
  const sh = h / k;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={Math.min(h / 2, 16)} fill={color ?? (plain ? BUTTER : DOUGH)} stroke={plain ? "#e0b32a" : DOUGH_EDGE} strokeWidth={3} />
      {!plain &&
        Array.from({ length: n }).map((_, i) => (
          <rect key={i} x={x + 7} y={y + sh * (2 * i + 1)} width={Math.max(0, w - 14)} height={sh} fill={BUTTER} />
        ))}
      <rect x={x + 12} y={y + 3} width={Math.max(0, w - 24)} height={Math.min(5, h * 0.12)} rx={2} fill="#fff" opacity={0.35} />
    </g>
  );
};

const Pin: React.FC<{ cx: number; cy: number; a: number; opacity: number }> = ({ cx, cy, a, opacity }) => (
  <g opacity={opacity}>
    <circle cx={cx} cy={cy} r={34} fill="#b9773f" stroke="#7a4b24" strokeWidth={5} />
    <circle cx={cx} cy={cy} r={20} fill="none" stroke="#d79a5c" strokeWidth={3} />
    <line x1={cx} y1={cy} x2={cx + 30 * Math.cos(a)} y2={cy + 30 * Math.sin(a)} stroke="#7a4b24" strokeWidth={5} />
    <circle cx={cx} cy={cy} r={6} fill="#7a4b24" />
  </g>
);

// fold cycles: roll start/end, left flap, right flap, layers before fold
export const CYCLES = [
  { rs: 64, re: 108, fl: [112, 130], fr: [124, 142], n: 1 },
  { rs: 170, re: 196, fl: [198, 212], fr: [210, 224], n: 3 },
  { rs: 234, re: 260, fl: [262, 276], fr: [274, 288], n: 9 },
] as const;

const butterY = (g: number) => {
  // gravity fall; lands at g=14. g can be negative (loop pre-roll)
  const land = BENCH_Y - 80;
  if (g >= 14) return land;
  return land - (300 / 196) * (14 - g) * (14 - g);
};

const LockIn: React.FC<{ g: number }> = ({ g }) => {
  const top = BENCH_Y - 40;
  const pL = prog(g, 22, 40);
  const pR = prog(g, 30, 48);
  const by = butterY(g);
  const squash = g >= 14 && g < 26 ? 1 - 0.18 * Math.sin(((g - 14) / 12) * Math.PI) * Math.exp(-(g - 14) / 8) : 1;
  return (
    <g>
      <Slab x={390} y={top} w={300} h={40} n={0} />
      <g transform={`translate(540 ${by + 40}) scale(${2 - squash} ${squash}) translate(-540 ${-(by + 40)})`}>
        <Slab x={390} y={by} w={300} h={40} n={0} plain />
      </g>
      <g transform={`rotate(${180 * pL} 390 ${BENCH_Y - 60})`}>
        <Slab x={240} y={top} w={150} h={40} n={0} />
      </g>
      <g transform={`rotate(${-180 * pR} 690 ${BENCH_Y - 60})`}>
        <Slab x={690} y={top} w={150} h={40} n={0} />
      </g>
    </g>
  );
};

/** Side-view dough for the lamination act (frames 0–450) and the loop pre-roll (990+). */
export const SideDough: React.FC<{ f: number }> = ({ f }) => {
  if (f >= 990) return <LockIn g={f - 1080} />;
  if (f < 56) return <LockIn g={f} />;

  const unified = (n: number, bottom = BENCH_Y) => <Slab x={390} y={bottom - 120} w={300} h={120} n={n} />;

  for (const c of CYCLES) {
    if (f < c.rs) return unified(c.n);
    if (f < c.fl[0]) {
      const p = prog(f, c.rs, c.re);
      const L = 300 + 600 * p;
      const T = 36000 / L;
      const x = CX - L / 2;
      const pinX = x + 30 + (L - 60) * p;
      const op = prog(f, c.rs - 6, c.rs) * (1 - prog(f, c.re, c.re + 4));
      return (
        <g>
          <Slab x={x} y={BENCH_Y - T} w={L} h={T} n={c.n} />
          <Pin cx={pinX} cy={BENCH_Y - T - 34} a={pinX / 34} opacity={op} />
        </g>
      );
    }
    if (f < c.fr[1]) {
      const pL = prog(f, c.fl[0], c.fl[1]);
      const pR = prog(f, c.fr[0], c.fr[1]);
      const top = BENCH_Y - 40;
      return (
        <g>
          <Slab x={390} y={top} w={300} h={40} n={c.n} />
          <g transform={`rotate(${180 * pL} 390 ${top})`}>
            <Slab x={90} y={top} w={300} h={40} n={c.n} />
          </g>
          <g transform={`rotate(${-180 * pR} 690 ${BENCH_Y - 60})`}>
            <Slab x={690} y={top} w={300} h={40} n={c.n} />
          </g>
        </g>
      );
    }
  }
  // 27 layers: rest on bench, carried to the fridge shelf and back
  const toFridge = prog(f, 305, 335);
  const back = prog(f, 395, 425);
  const p = toFridge - back;
  const bottom = lerp(p, BENCH_Y, 1100) - 90 * Math.sin(Math.PI * (toFridge < 1 ? toFridge : back));
  return unified(27, bottom);
};

/* --------------------- top view: cut triangles, roll up --------------------- */
const TOPS = [0, 1, 2, 3, 4].map((k) => [110 + 215 * k, 890] as const);
const BOTS = [0, 1, 2, 3].map((k) => [217.5 + 215 * k, 1270] as const);
const ZIG: (readonly [number, number])[] = [];
TOPS.forEach((t, i) => {
  ZIG.push(t);
  if (BOTS[i]) ZIG.push(BOTS[i]);
});

type Pt = readonly [number, number];
const TRIS: { pts: Pt[]; hero?: boolean }[] = [
  ...[0, 1, 2, 3].map((k) => ({ pts: [TOPS[k], TOPS[k + 1], BOTS[k]] })),
  ...[0, 1, 2].map((k) => ({ pts: [BOTS[k], BOTS[k + 1], TOPS[k + 1]], hero: k === 1 })),
  { pts: [TOPS[0], BOTS[0], [110, 1270] as const] },
  { pts: [TOPS[4], [970, 1270] as const, BOTS[3]] },
];

const zigPoint = (p: number) => {
  const segs = ZIG.length - 1;
  const s = Math.min(segs - 1e-6, p * segs);
  const i = Math.floor(s);
  const t = s - i;
  return [lerp(t, ZIG[i][0], ZIG[i + 1][0]), lerp(t, ZIG[i][1], ZIG[i + 1][1]), i] as const;
};

export const TopView: React.FC<{ f: number }> = ({ f }) => {
  if (f < 425 || f > 615) return null;
  const boardOp = prog(f, 425, 440) * (1 - prog(f, 592, 612));
  const morph = prog(f, 425, 452, out);
  const cut = prog(f, 455, 500, (x) => x);
  const sep = prog(f, 502, 518, out);
  const others = 1 - prog(f, 520, 532);
  const zoom = prog(f, 520, 542);
  const roll = prog(f, 542, 588);
  const heroFade = 1 - prog(f, 586, 600);

  // morph: side slab -> wide top-view sheet
  if (f < 455) {
    const x = lerp(morph, 390, 110);
    const y = lerp(morph, BENCH_Y - 120, 890);
    const w = lerp(morph, 300, 860);
    const h = lerp(morph, 120, 380);
    return (
      <g>
        <Board op={boardOp} />
        <rect x={x} y={y} width={w} height={h} rx={16} fill={DOUGH} stroke={DOUGH_EDGE} strokeWidth={3} />
        <g opacity={1 - morph}>
          <Slab x={x} y={y} w={w} h={h} n={27} />
        </g>
        <Speckles x={110} y={890} w={860} h={380} op={morph} />
      </g>
    );
  }

  if (f <= 502) {
    const [wx, wy, seg] = zigPoint(cut);
    const pts = [...ZIG.slice(0, seg + 1), [wx, wy]].map((p) => p.join(",")).join(" ");
    return (
      <g>
        <Board op={boardOp} />
        <rect x={110} y={890} width={860} height={380} rx={16} fill={DOUGH} stroke={DOUGH_EDGE} strokeWidth={3} />
        <Speckles x={110} y={890} w={860} h={380} op={1} />
        <polyline points={pts} fill="none" stroke="#a9874f" strokeWidth={6} strokeLinejoin="round" />
        {cut < 1 && <Wheel x={wx} y={wy} a={cut * 40} />}
      </g>
    );
  }

  // separated triangles + hero roll
  const Z = 1 + 0.7 * zoom;
  const ty = 60 * zoom;
  return (
    <g>
      <Board op={boardOp} />
      {TRIS.map((t, i) => {
        if (t.hero) return null;
        const cx = (t.pts[0][0] + t.pts[1][0] + t.pts[2][0]) / 3;
        const cy = (t.pts[0][1] + t.pts[1][1] + t.pts[2][1]) / 3;
        const dx = (cx - 540) * 0.06 * sep;
        const dy = (cy - 1080) * 0.12 * sep;
        return (
          <polygon
            key={i}
            points={t.pts.map((p) => `${p[0] + dx},${p[1] + dy}`).join(" ")}
            fill={DOUGH}
            stroke={DOUGH_EDGE}
            strokeWidth={3}
            strokeLinejoin="round"
            opacity={others}
          />
        );
      })}
      <g opacity={heroFade} transform={`translate(540 ${1270 + ty}) scale(${Z}) translate(-540 -1270)`}>
        <HeroTriangle roll={roll} />
      </g>
    </g>
  );
};

const HeroTriangle: React.FC<{ roll: number }> = ({ roll }) => {
  const yc = 1270 - 380 * 0.86 * roll;
  const hw = (y: number) => (107.5 * (y - 890)) / 380;
  const d = 24 + 46 * roll;
  const logW = 215 + 20 * roll;
  return (
    <g>
      <polygon
        points={`${540 - hw(yc)},${yc} ${540 + hw(yc)},${yc} 540,890`}
        fill={DOUGH}
        stroke={DOUGH_EDGE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {roll > 0.01 && (
        <g>
          <rect x={540 - logW / 2} y={yc - d / 2} width={logW} height={d} rx={d / 2} fill="#ebc88c" stroke={DOUGH_EDGE} strokeWidth={3} />
          {Array.from({ length: 6 }).map((_, i) => {
            const x = 540 - logW / 2 + d / 2 + ((logW - d) / 5) * i;
            return <path key={i} d={`M${x - d * 0.2} ${yc - d / 2 + 4} Q${x + d * 0.1} ${yc} ${x - d * 0.2} ${yc + d / 2 - 4}`} stroke="#c49a5c" strokeWidth={3} fill="none" />;
          })}
        </g>
      )}
    </g>
  );
};

const Board: React.FC<{ op: number }> = ({ op }) => (
  <g opacity={op}>
    <rect x={60} y={800} width={960} height={560} rx={28} fill="#7a4e2c" />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M80 ${830 + i * 60} Q540 ${815 + i * 60 + (i % 2 ? 20 : -10)} 1000 ${832 + i * 60}`} stroke="#6a4224" strokeWidth={4} fill="none" />
    ))}
    <rect x={60} y={800} width={960} height={560} rx={28} fill="none" stroke="#5a3519" strokeWidth={8} />
  </g>
);

const Speckles: React.FC<{ x: number; y: number; w: number; h: number; op: number }> = ({ x, y, w, h, op }) => (
  <g opacity={op * 0.7}>
    {Array.from({ length: 70 }).map((_, i) => (
      <circle key={i} cx={x + 20 + rand(i) * (w - 40)} cy={y + 15 + rand(i + 99) * (h - 30)} r={1.5 + rand(i + 7) * 3} fill="#fffaf0" />
    ))}
  </g>
);

const Wheel: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (
  <g>
    <line x1={x} y1={y} x2={x + 120} y2={y - 150} stroke="#2e2e33" strokeWidth={16} strokeLinecap="round" />
    <circle cx={x} cy={y} r={40} fill="#d6dde3" stroke="#8b949c" strokeWidth={5} />
    {[0, 1, 2].map((i) => (
      <line key={i} x1={x} y1={y} x2={x + 32 * Math.cos(a + (i * 2 * Math.PI) / 3)} y2={y + 32 * Math.sin(a + (i * 2 * Math.PI) / 3)} stroke="#8b949c" strokeWidth={4} />
    ))}
    <circle cx={x} cy={y} r={7} fill="#2e2e33" />
  </g>
);

/* ------------------------------- croissant ------------------------------- */
export const Croissant: React.FC<{ bake: number; puff: number; half?: "left" | "right" }> = ({ bake, puff, half }) => {
  const base = mixColor(bake, "#f1d6a2", "#c46f22");
  const hi = mixColor(bake, "#fbeccc", "#f0a94a");
  const line = mixColor(bake, "#cfa96d", "#8a4512");
  const segs = [-3, -2, -1, 1, 2, 3, 0];
  return (
    <g>
      <ellipse cx={0} cy={6} rx={190} ry={18} fill="#000" opacity={0.3} />
      {segs.map((i) => {
        if (half === "left" && i > 0) return null;
        if (half === "right" && i < 0) return null;
        const t = i / 3;
        const a = Math.abs(t);
        const rx = 78 * (1 - 0.5 * a) * (1 + 0.1 * puff);
        const ry = (62 + 22 * puff) * (1 - 0.48 * a);
        const x = t * 150;
        const y = -ry + 34 * a * a;
        const rot = t * 32;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <ellipse rx={rx} ry={ry} fill={base} stroke={line} strokeWidth={3} />
            <ellipse cx={-rx * 0.15} cy={-ry * 0.35} rx={rx * 0.6} ry={ry * 0.35} fill={hi} opacity={0.75} />
            {[0.35, 0.7].map((k) => (
              <path
                key={k}
                d={`M${-rx * k} ${-ry * Math.sqrt(1 - k * k) * 0.95} Q0 ${ry * (0.2 + 0.25 * puff)} ${rx * k} ${-ry * Math.sqrt(1 - k * k) * 0.95}`}
                stroke={line}
                strokeWidth={3 + puff * 2}
                fill="none"
                opacity={0.8}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/* honeycomb cross-section, drawn in a circle of radius ~250 around (0,0) */
export const Honeycomb: React.FC = () => {
  const rings = 8;
  return (
    <g>
      <circle r={260} fill="#1b120c" stroke="#ffb43c" strokeWidth={8} />
      <ellipse rx={220} ry={150} fill="#b5611f" />
      <ellipse rx={200} ry={132} fill="#6e3a14" />
      {Array.from({ length: rings }).map((_, j) => {
        const k = 1 - j / rings;
        const pts = Array.from({ length: 49 }).map((__, i) => {
          const a = (i / 48) * Math.PI * 2;
          const wob = 1 + 0.07 * Math.sin(a * 5 + j * 1.7) + 0.05 * Math.sin(a * 9 + j);
          return `${Math.cos(a) * 195 * k * wob},${Math.sin(a) * 128 * k * wob}`;
        });
        return <polygon key={j} points={pts.join(" ")} fill="none" stroke="#f6d796" strokeWidth={9 - j * 0.5} strokeLinejoin="round" />;
      })}
      {Array.from({ length: 46 }).map((_, i) => {
        const a = rand(i + 3) * Math.PI * 2;
        const r0 = 0.15 + rand(i + 50) * 0.75;
        const r1 = r0 + 0.12;
        return (
          <line
            key={i}
            x1={Math.cos(a) * 195 * r0}
            y1={Math.sin(a) * 128 * r0}
            x2={Math.cos(a) * 195 * r1}
            y2={Math.sin(a) * 128 * r1}
            stroke="#f6d796"
            strokeWidth={5}
            strokeLinecap="round"
          />
        );
      })}
      <ellipse rx={220} ry={150} fill="none" stroke="#8a4512" strokeWidth={14} />
    </g>
  );
};

export const Knife: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-14} y={-330} width={28} height={130} rx={10} fill="#2b2b30" />
    <path d="M-14 -200 L14 -200 L10 60 L-14 30 Z" fill="#dfe6ec" stroke="#9aa4ad" strokeWidth={3} />
    <path d="M6 -200 L10 60" stroke="#ffffff" strokeWidth={3} opacity={0.7} />
  </g>
);
