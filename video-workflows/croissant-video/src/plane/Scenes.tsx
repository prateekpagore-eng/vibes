import React from "react";
import { rand } from "../lib";
import { Plate, Window } from "../World";
import { RUNWAY_Y } from "./lib";
import { Jet } from "./Jet";

/* ================================ RUNWAY ================================ */
const mod = (a: number, m: number) => ((a % m) + m) % m;

const Stars: React.FC<{ n: number; h: number; seed: number }> = ({ n, h, seed }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <circle key={i} cx={rand(seed + i) * 1080} cy={rand(seed + i * 7) * h} r={rand(i + seed * 3) > 0.85 ? 2.6 : 1.4} fill="#fff" opacity={0.4 + 0.6 * rand(i * 5 + seed)} />
    ))}
  </g>
);

const Moon: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <circle cx={x} cy={y} r={r * 4} fill="url(#moonGlow)" opacity={0.7} />
    <circle cx={x} cy={y} r={r} fill="#fbfdff" />
    <circle cx={x - r * 0.3} cy={y - r * 0.15} r={r * 0.18} fill="#dfe6f2" />
    <circle cx={x + r * 0.25} cy={y + r * 0.3} r={r * 0.12} fill="#dfe6f2" />
  </g>
);

const SkylineTile: React.FC<{ x: number }> = ({ x }) => (
  <g>
    {Array.from({ length: 16 }).map((_, i) => {
      const w = 50 + rand(i) * 40;
      const h = 60 + rand(i + 9) * 150;
      const bx = x + i * 68;
      return (
        <g key={i}>
          <rect x={bx} y={RUNWAY_Y - 40 - h} width={w} height={h + 40} fill="#070b16" />
          {Array.from({ length: 6 }).map((__, k) =>
            rand(i * 13 + k) > 0.55 ? (
              <rect key={k} x={bx + 8 + (k % 3) * 14} y={RUNWAY_Y - 30 - h + 14 + Math.floor(k / 3) * 22} width={6} height={8} fill="#ffcf7a" opacity={0.7} />
            ) : null,
          )}
        </g>
      );
    })}
  </g>
);

const Tower: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 22} y={RUNWAY_Y - 470} width={44} height={440} fill="url(#steelH)" stroke="#000" strokeOpacity={0.5} strokeWidth={3} />
    <path d={`M${x - 90} ${RUNWAY_Y - 470} L${x + 90} ${RUNWAY_Y - 470} L${x + 70} ${RUNWAY_Y - 540} L${x - 70} ${RUNWAY_Y - 540} Z`} fill="#16202e" stroke="#000" strokeWidth={3} />
    <path d={`M${x - 80} ${RUNWAY_Y - 478} L${x + 80} ${RUNWAY_Y - 478} L${x + 64} ${RUNWAY_Y - 532} L${x - 64} ${RUNWAY_Y - 532} Z`} fill="#7fd0ff" opacity={0.55} />
    <Plate x={x - 100} y={RUNWAY_Y - 560} w={200} h={24} />
    <circle cx={x} cy={RUNWAY_Y - 575} r={8} fill="#ff3b2a" filter="url(#glowS)" />
  </g>
);

const Hangar: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <path d={`M${x} ${RUNWAY_Y - 30} L${x} ${RUNWAY_Y - 260} Q${x + 220} ${RUNWAY_Y - 360} ${x + 440} ${RUNWAY_Y - 260} L${x + 440} ${RUNWAY_Y - 30} Z`} fill="url(#steelH)" stroke="#000" strokeOpacity={0.6} strokeWidth={4} />
    <rect x={x + 70} y={RUNWAY_Y - 220} width={300} height={190} fill="#ffcf7a" opacity={0.75} />
    <rect x={x + 70} y={RUNWAY_Y - 220} width={300} height={190} fill="url(#hangarIn)" />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={x + 70 + i * 60} y={RUNWAY_Y - 220} width={4} height={190} fill="#3a3f46" />
    ))}
    <path d={`M${x} ${RUNWAY_Y - 260} Q${x + 220} ${RUNWAY_Y - 360} ${x + 440} ${RUNWAY_Y - 260}`} stroke="url(#brass)" strokeWidth={10} fill="none" />
  </g>
);

export const Runway: React.FC<{ dist: number; speed: number }> = ({ dist, speed }) => {
  const streak = Math.max(0, speed * 0.25);
  return (
    <g>
      <rect x={-300} y={0} width={1680} height={RUNWAY_Y + 40} fill="url(#nightSky)" />
      <Stars n={60} h={900} seed={3} />
      <Moon x={830} y={640} r={56} />
      {[-1, 0, 1, 2].map((k) => (
        <SkylineTile key={k} x={k * 1088 - mod(dist * 0.04, 1088)} />
      ))}
      {[-1, 0, 1, 2].map((k) => {
        const bx = k * 1500 - mod(dist * 0.22, 1500);
        return (
          <g key={k}>
            <Hangar x={bx + 120} />
            <Tower x={bx + 1000} />
          </g>
        );
      })}
      {/* far edge lights */}
      {Array.from({ length: 9 }).map((_, i) => {
        const x = i * 180 - mod(dist * 0.85, 180) - 100;
        return <line key={i} x1={x} y1={RUNWAY_Y - 6} x2={x + streak * 0.8 + 2} y2={RUNWAY_Y - 6} stroke="#ffe3a0" strokeWidth={7} strokeLinecap="round" filter="url(#glowS)" />;
      })}
      {/* runway slab */}
      <rect x={-300} y={RUNWAY_Y} width={1680} height={110} fill="url(#asphalt)" />
      <rect x={-300} y={RUNWAY_Y} width={1680} height={4} fill="#8a8f96" />
      {Array.from({ length: 10 }).map((_, i) => {
        const x = i * 170 - mod(dist, 170) - 100;
        return <rect key={i} x={x} y={RUNWAY_Y + 44} width={90} height={8} fill="#e9e6df" opacity={0.85} />;
      })}
      <rect x={-300} y={RUNWAY_Y + 110} width={1680} height={600} fill="#040506" />
      {/* near edge lights (faster: parallax) */}
      {Array.from({ length: 7 }).map((_, i) => {
        const x = i * 260 - mod(dist * 1.3, 260) - 100;
        return (
          <g key={i}>
            <rect x={x - 4} y={RUNWAY_Y + 112} width={8} height={26} fill="#2a2d33" />
            <line x1={x} y1={RUNWAY_Y + 110} x2={x + streak * 1.3 + 2} y2={RUNWAY_Y + 110} stroke="#fff1c4" strokeWidth={12} strokeLinecap="round" filter="url(#glowS)" />
          </g>
        );
      })}
    </g>
  );
};

/* ============================== WIND TUNNEL ============================== */
const C = 520; // chord
const WX = 540;
const WY = 1000;

const camberAt = (t: number) => {
  const m = 0.045;
  const p = 0.4;
  return t < p ? (m / (p * p)) * (2 * p * t - t * t) : (m / ((1 - p) * (1 - p))) * (1 - 2 * p + 2 * p * t - t * t);
};
const thickAt = (t: number) => 5 * 0.13 * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t ** 3 - 0.1036 * t ** 4);

type Pt = [number, number];
const HINGE = 0.74;

/** airfoil outline points (world coords) after flap + angle of attack */
const airfoil = (alphaDeg: number, flapDeg: number) => {
  const a = (alphaDeg * Math.PI) / 180;
  const fl = (flapDeg * Math.PI) / 180;
  const hx = HINGE * C - C / 2;
  const hy = -camberAt(HINGE) * C;
  const tf = (x: number, y: number, t: number): Pt => {
    let X = x;
    let Y = y;
    if (t > HINGE) {
      const dx = X - hx;
      const dy = Y - hy;
      X = hx + dx * Math.cos(fl) - dy * Math.sin(fl);
      Y = hy + dx * Math.sin(fl) + dy * Math.cos(fl);
    }
    // rotate clockwise by alpha (nose up)
    return [WX + X * Math.cos(a) - Y * Math.sin(a), WY + X * Math.sin(a) + Y * Math.cos(a)];
  };
  const upper: Pt[] = [];
  const lower: Pt[] = [];
  const N = 48;
  for (let i = 0; i <= N; i++) {
    const t = (1 - Math.cos((Math.PI * i) / N)) / 2;
    const x = t * C - C / 2;
    const yc = -camberAt(t) * C;
    const yt = thickAt(t) * C;
    upper.push(tf(x, yc - yt, t));
    lower.push(tf(x, yc + yt, t));
  }
  return { upper, lower };
};

const interpY = (pts: Pt[], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    if ((x >= x0 && x <= x1) || (x >= x1 && x <= x0)) {
      const t = (x - x0) / (x1 - x0 || 1);
      return y0 + (y1 - y0) * t;
    }
  }
  return pts[pts.length - 1][1];
};

const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

export type FlowState = { alpha: number; flap: number; sep: number; wind: number; f: number };

const ROWS = [-215, -165, -120, -82, -50, 50, 82, 120, 165, 215];

const streamY = (s: FlowState, foil: { upper: Pt[]; lower: Pt[] }, h: number, x: number) => {
  const xLE = Math.min(...foil.upper.map((p) => p[0]));
  const xTE = foil.upper[foil.upper.length - 1][0];
  const yTE = foil.upper[foil.upper.length - 1][1] - WY;
  const w = Math.exp(-Math.abs(h) / 230);
  const lk = ((s.alpha + 0.45 * s.flap) / 6) * (1 - 0.65 * s.sep);
  let body = 0;
  const surf = h < 0 ? foil.upper : foil.lower;
  const yLE = interpY(surf, xLE + 0.5) - WY;
  if (x < xLE) body = yLE * Math.exp(-(((x - xLE) / 70) ** 2));
  else if (x <= xTE) body = interpY(surf, x) - WY;
  else body = yTE;
  const up = -lk * 30 * Math.exp(-(((x - (xLE - 90)) / 100) ** 2));
  const down = x > xTE - 40 ? lk * 120 * smooth((x - xTE + 40) / 420) : 0;
  let y = h + w * body + w * (up + down);
  if (h < 0 && s.sep > 0) {
    const xs = xLE + 0.3 * C;
    const k = smooth((x - xs) / 140) * s.sep * w;
    y += k * (32 * Math.sin(x / 34 + s.f * 0.45 + h) + 18 * Math.sin(x / 13 - s.f * 0.7));
  }
  return WY + y;
};

export const Tunnel: React.FC<{
  s: FlowState;
  liftLen: number;
  downOp: number;
  lamp: boolean;
  race: { top: number; bot: number; op: number };
  busted: number;
}> = ({ s, liftLen, downOp, lamp, race, busted }) => {
  const foil = airfoil(s.alpha, s.flap);
  const xs = Array.from({ length: 80 }).map((_, i) => 75 + i * 12);
  const path = (h: number, from = 75) =>
    xs
      .filter((x) => x >= from)
      .map((x, i) => `${i ? "L" : "M"}${x} ${streamY(s, foil, h, x).toFixed(1)}`)
      .join(" ");
  const xLE = Math.min(...foil.upper.map((p) => p[0]));
  const xTE = foil.upper[foil.upper.length - 1][0];
  const outline = [...foil.upper, ...foil.lower.slice().reverse()].map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ") + " Z";
  const racePt = (h: number, p: number) => {
    const x = xLE - 60 + (xTE - xLE + 60) * p;
    return [x, streamY(s, foil, h, x)] as const;
  };
  return (
    <g>
      <rect x={-200} y={0} width={1480} height={1400} fill="url(#brickPat)" />
      <rect x={-200} y={0} width={1480} height={1400} fill="url(#wallDark)" />
      <Window x={80} y={300} w={200} h={300} />
      <rect x={185} y={0} width={34} height={700} fill="url(#brass)" stroke="#000" strokeOpacity={0.5} strokeWidth={3} />
      <rect x={860} y={0} width={34} height={700} fill="url(#brass)" stroke="#000" strokeOpacity={0.5} strokeWidth={3} />
      <ellipse cx={540} cy={1440} rx={560} ry={260} fill="url(#floorGlow)" />
      {/* tunnel */}
      <Plate x={30} y={700} w={1020} h={620} fill="url(#steelH)" r={14} />
      <rect x={60} y={736} width={960} height={548} rx={6} fill="#040a14" />
      <rect x={60} y={736} width={960} height={548} rx={6} fill="url(#labGrid)" />
      <ellipse cx={540} cy={1010} rx={520} ry={260} fill="url(#coldGlow)" opacity={0.35} />
      {/* everything inside the glass is mirrored so the leading edge faces right, like the jet */}
      <g transform="translate(1080 0) scale(-1 1)">
      {/* streamlines */}
      <g>
        {ROWS.map((h) => {
          const d = path(h);
          const speed = 9 * s.wind * (h < 0 ? 1.35 : 1);
          return (
            <g key={h}>
              <path d={d} stroke="#6fd3ff" strokeWidth={2} fill="none" opacity={0.28} />
              <path d={d} stroke="#bff0ff" strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray="1 30" strokeDashoffset={-(s.f * speed) - h} filter="url(#glowS)" />
              {h < 0 && s.sep > 0.02 && (
                <path d={path(h, xLE + 0.3 * C)} stroke="#ff5a4a" strokeWidth={5} fill="none" opacity={s.sep * 0.9} strokeLinecap="round" strokeDasharray="10 12" strokeDashoffset={-s.f * 6} />
              )}
            </g>
          );
        })}
      </g>
      {/* airfoil */}
      <path d={outline} fill="url(#steelV)" stroke="#0d0f12" strokeWidth={4} strokeLinejoin="round" />
      <path d={foil.upper.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1] + 4}`).join(" ")} stroke="#ffffff" strokeOpacity={0.45} strokeWidth={4} fill="none" />
      {/* myth race pulses */}
      {race.op > 0 && (
        <g opacity={race.op} filter="url(#glow)">
          {[0, 1, 2, 3].map((k) => {
            const [tx, ty] = racePt(-50, Math.max(0, race.top - k * 0.03));
            const [bx, by] = racePt(50, Math.max(0, race.bot - k * 0.03));
            return (
              <g key={k} opacity={1 - k * 0.25}>
                <circle cx={tx} cy={ty} r={14 - k * 2} fill="#ffd27a" />
                <circle cx={bx} cy={by} r={14 - k * 2} fill="#8fd8ff" />
              </g>
            );
          })}
          <line x1={xTE + 4} y1={WY - 140} x2={xTE + 4} y2={WY + 150} stroke="#fff" strokeWidth={3} strokeDasharray="8 8" opacity={0.7} />
        </g>
      )}
      {/* force arrows */}
      {liftLen > 4 && (
        <g filter="url(#glowS)">
          <path
            d={`M${WX - 18} ${WY - 50} L${WX - 18} ${WY - 50 - liftLen + 40} L${WX - 42} ${WY - 50 - liftLen + 40} L${WX} ${WY - 50 - liftLen} L${WX + 42} ${WY - 50 - liftLen + 40} L${WX + 18} ${WY - 50 - liftLen + 40} L${WX + 18} ${WY - 50} Z`}
            fill="#ffb43c"
            stroke="#120a05"
            strokeWidth={4}
            opacity={0.95}
          />
        </g>
      )}
      {downOp > 0 &&
        [860, 950].map((x) => (
          <path
            key={x}
            d={`M${x - 12} 1080 L${x - 12} 1160 L${x - 30} 1160 L${x} 1200 L${x + 30} 1160 L${x + 12} 1160 L${x + 12} 1080 Z`}
            fill="#8fd8ff"
            stroke="#06101c"
            strokeWidth={3}
            opacity={downOp}
            filter="url(#glowS)"
          />
        ))}
      </g>
      {/* glass glare + frame */}
      <path d="M100 1284 L330 736 L420 736 L190 1284 Z" fill="#fff" opacity={0.05} />
      <path d="M640 1284 L870 736 L900 736 L670 1284 Z" fill="#fff" opacity={0.04} />
      <rect x={60} y={736} width={960} height={548} rx={6} fill="none" stroke="#1b1e22" strokeWidth={12} />
      <Plate x={30} y={690} w={1020} h={46} rivets />
      <Plate x={30} y={1284} w={1020} h={46} rivets />
      {/* stall lamp */}
      <circle cx={120} cy={668} r={26} fill={lamp ? "#ff3b2a" : "#4a1410"} filter={lamp ? "url(#glow)" : undefined} stroke="#120a05" strokeWidth={4} />
      <Plate x={60} y={688} w={120} h={14} />
      <text x={160} y={680} textAnchor="start" fontSize={28} fontWeight={900} fill={lamp ? "#ff5a4a" : "#5a2a24"} fontFamily="Montserrat">
        STALL
      </text>
      <Plate x={140} y={1330} w={60} h={400} fill="url(#steelH)" />
      <Plate x={880} y={1330} w={60} h={400} fill="url(#steelH)" />
      {/* BUSTED stamp */}
      {busted > 0 && (
        <g transform={`translate(540 860) rotate(-12) scale(${busted})`} opacity={Math.min(1, busted * 1.5)}>
          <rect x={-200} y={-58} width={400} height={116} rx={14} fill="#120a05" fillOpacity={0.6} stroke="#ff3b2a" strokeWidth={10} />
          <text x={0} y={30} textAnchor="middle" fontSize={84} fontWeight={900} fill="#ff3b2a" fontFamily="Montserrat" letterSpacing={6}>
            BUSTED
          </text>
        </g>
      )}
    </g>
  );
};

/* ================================== SKY ================================== */
export const Sky: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-300} y={0} width={1680} height={1920} fill="url(#highSky)" />
    <Stars n={90} h={1200} seed={11} />
    <Moon x={760} y={680} r={90} />
    {[0, 1, 2].map((layer) => {
      const sp = [1.5, 3, 6][layer];
      const y = [1330, 1430, 1560][layer];
      const sz = [110, 150, 210][layer];
      return (
        <g key={layer} opacity={[0.55, 0.75, 0.95][layer]}>
          {Array.from({ length: 9 }).map((_, i) => {
            const x = mod(i * 190 - f * sp + rand(i + layer * 10) * 80, 1710) - 300;
            return <ellipse key={i} cx={x} cy={y + rand(i * 3 + layer) * 50} rx={sz * (1 + rand(i + 5) * 0.6)} ry={sz * 0.45} fill="url(#cloud)" />;
          })}
        </g>
      );
    })}
    <rect x={-300} y={1650} width={1680} height={300} fill="#1b2a55" opacity={0.6} />
  </g>
);

/** contrails + wingtip vortex helix, drawn in the jet's local coordinates */
export const Trails: React.FC<{ f: number; op: number }> = ({ f, op }) => {
  if (op <= 0) return null;
  const pts = Array.from({ length: 60 }).map((_, i) => {
    const x = -250 - i * 16;
    const ph = i * 0.45 + f * 0.5;
    return [x, 66 + Math.sin(ph) * (8 + i * 0.6), Math.cos(ph)] as const;
  });
  return (
    <g opacity={op}>
      <path d={`M-70 89 L-1100 96`} stroke="url(#contrail)" strokeWidth={16} strokeLinecap="round" />
      <path d={`M-70 89 L-1100 96`} stroke="#ffffff" strokeWidth={4} opacity={0.6} />
      {pts.slice(1).map((p, i) => (
        <line
          key={i}
          x1={pts[i][0]}
          y1={pts[i][1]}
          x2={p[0]}
          y2={p[1]}
          stroke="#cfe6ff"
          strokeWidth={3}
          opacity={(0.25 + 0.5 * (p[2] > 0 ? 1 : 0.3)) * (1 - i / 60)}
        />
      ))}
    </g>
  );
};

export const SceneDefs: React.FC = () => (
  <defs>
    <pattern id="labGrid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M60 0 L0 0 L0 60" fill="none" stroke="#6fd3ff" strokeOpacity="0.08" strokeWidth="2" />
    </pattern>
    <linearGradient id="hangarIn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#000" stopOpacity="0.1" />
      <stop offset="1" stopColor="#000" stopOpacity="0.55" />
    </linearGradient>
    <linearGradient id="contrail" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0.8" />
      <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
    </linearGradient>
  </defs>
);

/** picture-in-picture: the whole jet, pitched at the same angle as the wing slice */
export const ContextPanel: React.FC<{ f: number; alpha: number; flap: number; sep: number; op: number }> = ({ f, alpha, flap, sep, op }) => {
  if (op <= 0) return null;
  return (
    <g opacity={op}>
      <Plate x={700} y={440} w={350} h={230} r={12} />
      <rect x={714} y={454} width={322} height={168} rx={6} fill="#040a14" />
      <rect x={714} y={454} width={322} height={168} rx={6} fill="url(#labGrid)" />
      {[490, 540, 590].map((y, i) => {
        const x = 1030 - ((f * 6 + i * 70) % 300);
        return (
          <g key={y} opacity={0.8}>
            <line x1={x} y1={y} x2={x - 50} y2={y} stroke={sep > 0.3 && y < 540 ? "#ff5a4a" : "#8fd8ff"} strokeWidth={3} />
            <path d={`M${x - 50} ${y - 6} L${x - 62} ${y} L${x - 50} ${y + 6} Z`} fill="#8fd8ff" />
          </g>
        );
      })}
      <g transform={`translate(875 545) rotate(${-alpha}) scale(0.27)`}>
        <Jet f={f} gear={0} />
        <path d="M70 25 L-150 25 L-250 66 L-120 66 Z" fill="none" stroke="#ffb43c" strokeWidth={10} filter="url(#glowS)" />
      </g>
      <text x={724} y={652} fontSize={26} fontWeight={900} fill="#f5e6c8" fontFamily="Montserrat">
        NOSE UP {Math.round(alpha)}°
      </text>
      {flap > 3 && (
        <text x={1040} y={652} textAnchor="end" fontSize={26} fontWeight={900} fill="#ffb43c" fontFamily="Montserrat">
          + FLAPS
        </text>
      )}
      <text x={1026} y={476} textAnchor="end" fontSize={18} fontWeight={800} fill="#8fd8ff" fontFamily="Montserrat" opacity={0.8}>
        ← AIRFLOW
      </text>
    </g>
  );
};
