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
      <rect x={x} y={y} width={w} height={h} rx={Math.min(h / 2, 16)} fill="url(#gloss)" />
      <rect x={x + 12} y={y + 3} width={Math.max(0, w - 24)} height={Math.min(5, h * 0.12)} rx={2} fill="#fff" opacity={0.5} />
      <rect x={x} y={y} width={w} height={h} rx={Math.min(h / 2, 16)} fill="none" stroke="#5a3a14" strokeOpacity={0.55} strokeWidth={2} />
    </g>
  );
};

// fold cycles: roll start/end, left flap, right flap, layers before fold
export const CYCLES = [
  { rs: 64, re: 108, fl: [112, 130], fr: [124, 142], n: 1 },
  { rs: 170, re: 196, fl: [198, 212], fr: [210, 224], n: 3 },
  { rs: 234, re: 260, fl: [262, 276], fr: [274, 288], n: 9 },
] as const;

const PARK = { x: 930, y: 1010 };
const rollerPos = (f: number) => {
  for (const c of CYCLES) {
    const startX = 390 + 46;
    const startY = BENCH_Y - 120 - 46;
    const endX = 990 - 46;
    const endY = BENCH_Y - 40 - 46;
    if (f >= c.rs - 12 && f < c.rs) {
      const p = prog(f, c.rs - 12, c.rs);
      return { x: lerp(p, PARK.x, startX), y: lerp(p, PARK.y, startY) - 60 * Math.sin(Math.PI * p) };
    }
    if (f >= c.rs && f < c.re) {
      const p = prog(f, c.rs, c.re);
      const L = 300 + 600 * p;
      const T = 36000 / L;
      return { x: CX - L / 2 + 46 + (L - 92) * p, y: BENCH_Y - T - 46 };
    }
    if (f >= c.re && f < c.re + 12) {
      const p = prog(f, c.re, c.re + 12);
      return { x: lerp(p, endX, PARK.x), y: lerp(p, endY, PARK.y) };
    }
  }
  return PARK;
};

/** Steel roller hung from the gantry beam (bench-local coordinates). */
export const RollerRig: React.FC<{ f: number }> = ({ f }) => {
  const { x, y } = rollerPos(f);
  return (
    <g>
      <rect x={x - 46} y={770} width={92} height={50} rx={6} fill="url(#steelV)" stroke="#000" strokeOpacity={0.5} strokeWidth={3} />
      <rect x={x - 12} y={815} width={24} height={Math.max(0, y - 815)} fill="url(#brass)" stroke="#000" strokeOpacity={0.5} strokeWidth={2} />
      <circle cx={x} cy={y} r={50} fill="url(#steelBall)" stroke="#1d1b1a" strokeWidth={4} />
      <circle cx={x} cy={y} r={34} fill="none" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={3} />
      <g transform={`rotate(${(x / 46) * 57.3} ${x} ${y})`}>
        {[0, 90, 180, 270].map((a) => (
          <circle key={a} cx={x + 22 * Math.cos((a * Math.PI) / 180)} cy={y + 22 * Math.sin((a * Math.PI) / 180)} r={4} fill="#2a2725" />
        ))}
      </g>
      <circle cx={x} cy={y} r={11} fill="#c9a06a" stroke="#2a2725" strokeWidth={3} />
    </g>
  );
};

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
      return <Slab x={x} y={BENCH_Y - T} w={L} h={T} n={c.n} />;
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
    <rect x={40} y={780} width={1000} height={600} rx={18} fill="url(#steelV)" stroke="#000" strokeOpacity={0.6} strokeWidth={4} />
    <rect x={40} y={780} width={1000} height={8} rx={4} fill="#fff" opacity={0.25} />
    <rect x={70} y={808} width={940} height={544} rx={10} fill="#3d2616" />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M80 ${835 + i * 58} Q540 ${822 + i * 58 + (i % 2 ? 18 : -10)} 1000 ${836 + i * 58}`} stroke="#4e321d" strokeWidth={5} fill="none" />
    ))}
    <ellipse cx={540} cy={1080} rx={480} ry={300} fill="url(#floorGlow)" />
    {[60, 1020].map((x) => [800, 1360].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={7} fill="#d9d4cf" />))}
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
export const Croissant: React.FC<{ bake: number; puff: number; half?: "left" | "right"; glow?: boolean }> = ({ bake, puff, half, glow }) => {
  const hi = mixColor(bake, "#fff6e2", "#ffd27a");
  const mid = mixColor(bake, "#f2d7a6", "#d9852b");
  const lo = mixColor(bake, "#c9a46a", "#7a3409");
  const line = mixColor(bake, "#b48e57", "#5a2405");
  const id = `cr${Math.round(bake * 50)}`;
  const segs = [-3, 3, -2, 2, -1, 1, 0];
  return (
    <g filter={glow ? "url(#glow)" : undefined}>
      <defs>
        <radialGradient id={id} cx="0.4" cy="0.25" r="0.85">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={8} rx={200} ry={20} fill="#000" opacity={0.45} />
      {segs.map((i) => {
        if (half === "left" && i > 0) return null;
        if (half === "right" && i < 0) return null;
        const t = i / 3;
        const a = Math.abs(t);
        const rx = 76 * (1 - 0.5 * a) * (1 + 0.1 * puff);
        const ry = (60 + 24 * puff) * (1 - 0.48 * a);
        const x = t * 150;
        const y = -ry + 36 * a * a;
        const rot = t * 34;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <ellipse rx={rx} ry={ry} fill={`url(#${id})`} stroke={line} strokeWidth={3} />
            {[0.25, 0.55, 0.8].map((k) => (
              <path
                key={k}
                d={`M${-rx * 0.92} ${ry * (k - 0.55)} Q0 ${ry * (k - 0.2) + puff * 6} ${rx * 0.92} ${ry * (k - 0.55)}`}
                stroke={line}
                strokeWidth={2 + puff * 2}
                fill="none"
                opacity={0.55}
              />
            ))}
            <ellipse cx={-rx * 0.25} cy={-ry * 0.55} rx={rx * 0.32} ry={ry * 0.13} fill="#fff" opacity={0.35 + 0.35 * bake} />
          </g>
        );
      })}
    </g>
  );
};

/* honeycomb cross-section, drawn in a circle of radius ~250 around (0,0) */
export const Honeycomb: React.FC = () => {
  const holes = [];
  for (let j = 1; j <= 6; j++) {
    const k = 1 - j / 7.2;
    const n = 6 + j * 3;
    for (let i = 0; i < n; i++) {
      const a = ((i + rand(j * 31 + i) * 0.6) / n) * Math.PI * 2;
      const cx = Math.cos(a) * 190 * k;
      const cy = Math.sin(a) * 125 * k;
      const rx = 9 + rand(i * 7 + j) * 16 * k + 4;
      const ry = 4 + rand(i * 3 + j * 5) * 6;
      const deg = (Math.atan2(cy / 125, cx / 190) * 180) / Math.PI + 90;
      holes.push(<ellipse key={`${j}-${i}`} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${deg} ${cx} ${cy})`} fill="url(#holeG)" />);
    }
  }
  return (
    <g>
      <defs>
        <radialGradient id="crumbG" cx="0.45" cy="0.4">
          <stop offset="0" stopColor="#fff0c4" />
          <stop offset="0.7" stopColor="#f2cf86" />
          <stop offset="1" stopColor="#e0a85a" />
        </radialGradient>
        <radialGradient id="holeG" cy="0.35">
          <stop offset="0" stopColor="#5a2c0c" />
          <stop offset="1" stopColor="#9a5a24" />
        </radialGradient>
      </defs>
      <circle r={262} fill="#140c08" stroke="url(#brass)" strokeWidth={12} />
      <ellipse rx={226} ry={156} fill="#7a3409" />
      <ellipse rx={212} ry={142} fill="url(#crumbG)" />
      {holes}
      <ellipse rx={212} ry={142} fill="none" stroke="#b5611f" strokeWidth={10} />
      <ellipse rx={226} ry={156} fill="none" stroke="#4a1c04" strokeWidth={6} />
      <ellipse cx={-70} cy={-95} rx={90} ry={18} fill="#fff" opacity={0.18} />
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
