import React from "react";
import { BENCH_Y, H, STATION, prog } from "./lib";

/* ----------------------------- material helpers ----------------------------- */
// Bevelled plate: light top edge, dark bottom edge, vertical shading
export const Plate: React.FC<{ x: number; y: number; w: number; h: number; fill?: string; r?: number; rivets?: boolean }> = ({
  x,
  y,
  w,
  h,
  fill = "url(#steelV)",
  r = 4,
  rivets,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
    <rect x={x} y={y} width={w} height={Math.min(5, h * 0.2)} rx={r} fill="#ffffff" opacity={0.28} />
    <rect x={x} y={y + h - Math.min(6, h * 0.2)} width={w} height={Math.min(6, h * 0.2)} rx={r} fill="#000" opacity={0.35} />
    <rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke="#000" strokeOpacity={0.55} strokeWidth={3} />
    {rivets &&
      Array.from({ length: Math.max(2, Math.floor(w / 70)) }).map((_, i, arr) => {
        const cx = x + 18 + ((w - 36) * i) / (arr.length - 1);
        return (
          <g key={i}>
            <circle cx={cx} cy={y + h / 2} r={5} fill="#d9d4cf" />
            <circle cx={cx + 1} cy={y + h / 2 + 1} r={5} fill="none" stroke="#000" strokeOpacity={0.4} strokeWidth={2} />
          </g>
        );
      })}
  </g>
);

// Brass column with cylindrical shading
const Column: React.FC<{ x: number; y0: number; y1: number; w?: number }> = ({ x, y0, y1, w = 46 }) => (
  <g>
    <rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill="url(#brass)" />
    <rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill="none" stroke="#000" strokeOpacity={0.5} strokeWidth={3} />
  </g>
);

export const Window: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    {/* moonlight spill on the wall */}
    <ellipse cx={x + w / 2} cy={y + h / 2} rx={w * 1.3} ry={h * 1.1} fill="url(#moonSpill)" />
    <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} fill="#3e4652" />
    <rect x={x} y={y} width={w} height={h} fill="url(#sky)" />
    {Array.from({ length: 14 }).map((_, i) => (
      <circle key={i} cx={x + ((i * 53) % w)} cy={y + ((i * 37) % (h * 0.55))} r={i % 3 ? 1.6 : 2.6} fill="#fff" opacity={0.8} />
    ))}
    <circle cx={x + w * 0.62} cy={y + h * 0.3} r={w * 0.6} fill="url(#moonGlow)" />
    <circle cx={x + w * 0.62} cy={y + h * 0.3} r={w * 0.16} fill="#fbfdff" />
    <path
      d={`M${x} ${y + h} L${x} ${y + h * 0.8} L${x + w * 0.12} ${y + h * 0.8} L${x + w * 0.12} ${y + h * 0.72} L${x + w * 0.26} ${y + h * 0.72} L${x + w * 0.3} ${y + h * 0.66} L${x + w * 0.34} ${y + h * 0.72} L${x + w * 0.5} ${y + h * 0.72} L${x + w * 0.5} ${y + h * 0.84} L${x + w * 0.66} ${y + h * 0.84} L${x + w * 0.66} ${y + h * 0.7} L${x + w * 0.8} ${y + h * 0.7} L${x + w * 0.8} ${y + h * 0.78} L${x + w} ${y + h * 0.78} L${x + w} ${y + h} Z`}
      fill="#0a1430"
    />
    {/* glass glare streaks */}
    <path d={`M${x + w * 0.1} ${y + h} L${x + w * 0.55} ${y} L${x + w * 0.68} ${y} L${x + w * 0.23} ${y + h} Z`} fill="#fff" opacity={0.09} />
    <path d={`M${x + w * 0.32} ${y + h} L${x + w * 0.77} ${y} L${x + w * 0.82} ${y} L${x + w * 0.37} ${y + h} Z`} fill="#fff" opacity={0.07} />
    <rect x={x + w / 2 - 6} y={y} width={12} height={h} fill="#3e4652" />
    <rect x={x} y={y + h * 0.42} width={w} height={12} fill="#3e4652" />
    <Plate x={x - 26} y={y + h + 8} w={w + 52} h={18} fill="#4a525e" />
  </g>
);

/* ------------------------------- stations ------------------------------- */

// Laminating bench with a gantry for the roller (side view)
const Bench: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <Column x={x + 50} y0={-50} y1={BENCH_Y} />
    <Column x={x + 1030} y0={-50} y1={BENCH_Y} />
    <Plate x={x + 10} y={760} w={1060} h={46} rivets />
    <rect x={x + 26} y={806} width={1028} height={10} fill="#000" opacity={0.35} />
    <Plate x={x - 20} y={BENCH_Y} w={1120} h={96} rivets />
    <rect x={x + 40} y={BENCH_Y + 2} width={1000} height={10} fill="#e9e3d9" opacity={0.18} />
    <Plate x={x + 80} y={BENCH_Y + 96} w={70} h={600} fill="url(#steelH)" />
    <Plate x={x + 930} y={BENCH_Y + 96} w={70} h={600} fill="url(#steelH)" />
  </g>
);

const Chiller: React.FC<{ x: number; f: number }> = ({ x, f }) => {
  const on = prog(f, 295, 330);
  return (
    <g>
      <ellipse cx={x + 540} cy={1080} rx={560} ry={620} fill="url(#coldGlow)" opacity={0.25 + 0.6 * on} />
      <Plate x={x + 270} y={560} w={540} h={1010} fill="url(#steelH)" r={14} />
      <Plate x={x + 270} y={560} w={540} h={70} rivets r={14} />
      <rect x={x + 420} y={578} width={120} height={36} rx={6} fill="#061018" />
      <text x={x + 480} y={606} textAnchor="middle" fontSize={26} fontWeight={900} fill="#8fd8ff" fontFamily="Montserrat">
        4°C
      </text>
      <rect x={x + 300} y={650} width={480} height={880} rx={8} fill="#071119" />
      <rect x={x + 300} y={650} width={480} height={880} rx={8} fill="url(#chillIn)" opacity={0.35 + 0.65 * on} />
      {[880, 1100, 1320].map((y) => (
        <g key={y}>
          <rect x={x + 300} y={y} width={480} height={10} fill="#d8f3ff" opacity={0.6} />
          <rect x={x + 300} y={y + 10} width={480} height={4} fill="#000" opacity={0.3} />
        </g>
      ))}
      {/* frosted glass door */}
      <path d={`M${x + 330} 1530 L${x + 560} 650 L${x + 640} 650 L${x + 410} 1530 Z`} fill="#fff" opacity={0.08} />
      <path d={`M${x + 470} 1530 L${x + 700} 650 L${x + 730} 650 L${x + 500} 1530 Z`} fill="#fff" opacity={0.06} />
      <rect x={x + 300} y={650} width={480} height={880} rx={8} fill="none" stroke="#2b3640" strokeWidth={14} />
      <Plate x={x + 760} y={980} w={22} h={240} fill="url(#steelH)" r={8} />
    </g>
  );
};

const Oven: React.FC<{ x: number; heat: number; temp: number }> = ({ x, heat, temp }) => (
  <g>
    <ellipse cx={x + 540} cy={1110} rx={620} ry={560} fill="url(#hotGlow)" opacity={heat * 0.85} />
    {/* brick flue */}
    <rect x={x + 470} y={-40} width={140} height={740} fill="url(#brickPat)" />
    <rect x={x + 470} y={-40} width={140} height={740} fill="url(#flueShade)" />
    <Plate x={x + 450} y={660} w={180} h={36} rivets />
    {/* body */}
    <Plate x={x + 200} y={690} w={680} h={800} fill="url(#steelH)" r={12} />
    <Plate x={x + 200} y={690} w={680} h={110} rivets r={12} />
    <rect x={x + 440} y={714} width={200} height={62} rx={8} fill="#0a0604" />
    <text x={x + 540} y={759} textAnchor="middle" fontSize={40} fontWeight={900} fill="#ff8a2a" fontFamily="Montserrat" opacity={0.35 + 0.65 * heat} filter="url(#glowS)">
      {Math.round(temp)}°C
    </text>
    {/* chamber: bricks lit by heat */}
    <rect x={x + 250} y={830} width={580} height={600} rx={6} fill="#120806" />
    <rect x={x + 250} y={830} width={580} height={600} rx={6} fill="url(#brickPatHot)" opacity={0.25 + 0.75 * heat} />
    <rect x={x + 250} y={830} width={580} height={600} rx={6} fill="url(#ovenIn)" opacity={heat * 0.75} style={{ mixBlendMode: "screen" }} />
    {[870, 1395].map((yy) => (
      <path
        key={yy}
        d={`M${x + 270} ${yy} ${Array.from({ length: 14 })
          .map((_, i) => `L${x + 290 + i * 38} ${yy + (i % 2 ? -14 : 14)}`)
          .join(" ")}`}
        stroke={heat > 0.05 ? "#ffb15a" : "#3a2a22"}
        strokeWidth={7}
        fill="none"
        strokeLinejoin="round"
        filter={heat > 0.05 ? "url(#glowS)" : undefined}
        opacity={0.5 + 0.5 * heat}
      />
    ))}
    <Plate x={x + 260} y={1255} w={560} h={12} fill="#8d8a86" />
    {/* glass + frame */}
    <path d={`M${x + 270} 1430 L${x + 470} 830 L${x + 560} 830 L${x + 360} 1430 Z`} fill="#fff" opacity={0.07} />
    <path d={`M${x + 420} 1430 L${x + 620} 830 L${x + 650} 830 L${x + 450} 1430 Z`} fill="#fff" opacity={0.05} />
    <rect x={x + 250} y={830} width={580} height={600} rx={6} fill="none" stroke="#1f1c1a" strokeWidth={16} />
    <Plate x={x + 300} y={808} w={480} h={16} fill="url(#steelV)" r={8} />
  </g>
);

const Pedestal: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <Plate x={x + 330} y={BENCH_Y - 26} w={420} h={34} fill="#6b4a33" r={6} />
    <Plate x={x + 360} y={BENCH_Y + 8} w={360} h={150} fill="url(#steelH)" r={6} />
    <rect x={x + 420} y={BENCH_Y + 40} width={240} height={86} rx={6} fill="#2a2d33" />
    <Plate x={x + 250} y={BENCH_Y + 158} w={580} h={60} fill="url(#wood)" r={6} />
  </g>
);

/* --------------------------------- world --------------------------------- */
export const World: React.FC<{ f: number; heat: number; temp: number }> = ({ f, heat, temp }) => {
  const stations = [STATION.fridge, STATION.bench, STATION.oven, STATION.table];
  return (
    <g>
      <rect x={-600} y={0} width={4320 + 1200} height={H} fill="#060403" />
      {/* brick wall, revealed only where light falls */}
      {stations.map((s) => (
        <g key={`w${s}`}>
          <rect x={s - 200} y={0} width={1480} height={BENCH_Y + 100} fill="url(#brickPat)" />
          <rect x={s - 200} y={0} width={1480} height={BENCH_Y + 100} fill="url(#wallDark)" />
        </g>
      ))}
      <Window x={STATION.fridge + 40} y={600} w={200} h={340} />
      <Window x={STATION.bench + 110} y={880} w={240} h={300} />
      <Window x={STATION.oven + 900} y={600} w={150} h={340} />
      <Window x={STATION.table + 90} y={600} w={220} h={360} />
      {/* warm floor bounce under each work area */}
      {stations.map((s) => (
        <ellipse key={`g${s}`} cx={s + 540} cy={BENCH_Y + 260} rx={520} ry={300} fill="url(#floorGlow)" />
      ))}
      <Chiller x={STATION.fridge} f={f} />
      <Bench x={STATION.bench} />
      <Oven x={STATION.oven} heat={heat} temp={temp} />
      <Pedestal x={STATION.table} />
    </g>
  );
};

export const Defs: React.FC = () => (
  <defs>
    <pattern id="brickPat" width="120" height="52" patternUnits="userSpaceOnUse">
      <rect width="120" height="52" fill="#140c08" />
      <rect x="2" y="2" width="116" height="22" rx="2" fill="url(#brick)" />
      <rect x="-58" y="28" width="116" height="22" rx="2" fill="url(#brick)" />
      <rect x="62" y="28" width="116" height="22" rx="2" fill="url(#brick)" />
    </pattern>
    <linearGradient id="brick" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#5a3222" />
      <stop offset="1" stopColor="#3b1f14" />
    </linearGradient>
    <pattern id="brickPatHot" width="96" height="40" patternUnits="userSpaceOnUse">
      <rect width="96" height="40" fill="#6b2a10" />
      <rect x="2" y="2" width="92" height="16" rx="2" fill="#e0782e" />
      <rect x="-46" y="22" width="92" height="16" rx="2" fill="#d06a26" />
      <rect x="50" y="22" width="92" height="16" rx="2" fill="#d06a26" />
    </pattern>
    <radialGradient id="wallDark" cx="0.5" cy="0.72" r="0.62">
      <stop offset="0" stopColor="#060403" stopOpacity="0.35" />
      <stop offset="0.55" stopColor="#060403" stopOpacity="0.75" />
      <stop offset="1" stopColor="#060403" stopOpacity="1" />
    </radialGradient>
    <linearGradient id="flueShade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#000" stopOpacity="0.6" />
      <stop offset="0.45" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.7" />
    </linearGradient>
    <radialGradient id="floorGlow">
      <stop offset="0" stopColor="#ff9a3c" stopOpacity="0.32" />
      <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="steelV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7d7672" />
      <stop offset="0.5" stopColor="#5d5652" />
      <stop offset="1" stopColor="#433d3a" />
    </linearGradient>
    <linearGradient id="steelH" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#3f3a38" />
      <stop offset="0.35" stopColor="#6e6763" />
      <stop offset="0.6" stopColor="#5a5350" />
      <stop offset="1" stopColor="#35302e" />
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#5a3415" />
      <stop offset="0.3" stopColor="#d79a5a" />
      <stop offset="0.45" stopColor="#ffd9a6" />
      <stop offset="0.7" stopColor="#b9773f" />
      <stop offset="1" stopColor="#4a2a10" />
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8a5a36" />
      <stop offset="1" stopColor="#5a3820" />
    </linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1b3a8c" />
      <stop offset="1" stopColor="#5d8fe6" />
    </linearGradient>
    <radialGradient id="moonGlow">
      <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
      <stop offset="0.25" stopColor="#e6f0ff" stopOpacity="0.8" />
      <stop offset="1" stopColor="#9cc3ff" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="moonSpill">
      <stop offset="0" stopColor="#6f9cff" stopOpacity="0.22" />
      <stop offset="1" stopColor="#6f9cff" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="chillIn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#bff0ff" />
      <stop offset="0.5" stopColor="#3aa6dc" />
      <stop offset="1" stopColor="#0c3d63" />
    </linearGradient>
    <radialGradient id="coldGlow">
      <stop offset="0" stopColor="#59c6ff" stopOpacity="0.55" />
      <stop offset="1" stopColor="#59c6ff" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="hotGlow">
      <stop offset="0" stopColor="#ff8a2a" stopOpacity="0.75" />
      <stop offset="1" stopColor="#ff5a1f" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="ovenIn" cx="0.5" cy="0.45" r="0.7">
      <stop offset="0" stopColor="#ffd08a" />
      <stop offset="0.6" stopColor="#ff7a24" />
      <stop offset="1" stopColor="#7a1e05" />
    </radialGradient>
    <radialGradient id="rays">
      <stop offset="0" stopColor="#ffe2a0" stopOpacity="0.95" />
      <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="steelBall" cx="0.35" cy="0.3">
      <stop offset="0" stopColor="#f3f1ee" />
      <stop offset="0.5" stopColor="#8f8a86" />
      <stop offset="1" stopColor="#3a3634" />
    </radialGradient>
    <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
      <stop offset="0.35" stopColor="#ffffff" stopOpacity="0" />
      <stop offset="1" stopColor="#000000" stopOpacity="0.25" />
    </linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="10" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
    <filter id="glowS" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="4" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);
