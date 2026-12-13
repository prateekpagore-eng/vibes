import React from "react";
import { BENCH_Y, H, STATION, prog } from "./lib";

const Window: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={6} fill="#2b2119" />
    <rect x={x} y={y} width={w} height={h} fill="url(#sky)" />
    <circle cx={x + w * 0.66} cy={y + h * 0.3} r={w * 0.38} fill="url(#moonGlow)" />
    <circle cx={x + w * 0.66} cy={y + h * 0.3} r={w * 0.13} fill="#f4f7ff" />
    <path
      d={`M${x} ${y + h} L${x} ${y + h * 0.78} L${x + w * 0.15} ${y + h * 0.78} L${x + w * 0.15} ${y + h * 0.7} L${x + w * 0.3} ${y + h * 0.7} L${x + w * 0.3} ${y + h * 0.82} L${x + w * 0.48} ${y + h * 0.82} L${x + w * 0.48} ${y + h * 0.66} L${x + w * 0.6} ${y + h * 0.66} L${x + w * 0.6} ${y + h * 0.8} L${x + w * 0.8} ${y + h * 0.8} L${x + w * 0.8} ${y + h * 0.72} L${x + w} ${y + h * 0.72} L${x + w} ${y + h} Z`}
      fill="#0b1426"
    />
    <rect x={x + w / 2 - 6} y={y} width={12} height={h} fill="#2b2119" />
    <rect x={x} y={y + h / 2 - 6} width={w} height={12} fill="#2b2119" />
    <rect x={x - 24} y={y + h + 10} width={w + 48} height={16} rx={4} fill="#3a2c21" />
  </g>
);

const Lamp: React.FC<{ cx: number }> = ({ cx }) => (
  <g>
    <rect x={cx - 3} y={0} width={6} height={120} fill="#3b3028" />
    <path d={`M${cx - 70} 190 L${cx - 30} 120 L${cx + 30} 120 L${cx + 70} 190 Z`} fill="#3d3129" />
    <ellipse cx={cx} cy={190} rx={70} ry={10} fill="#ffd99a" />
    <path d={`M${cx - 70} 190 L${cx - 470} ${BENCH_Y} L${cx + 470} ${BENCH_Y} L${cx + 70} 190 Z`} fill="url(#cone)" />
  </g>
);

const Cabinets: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x} y={BENCH_Y + 40} width={1080} height={H - BENCH_Y} fill="#21180f" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={x + 40 + i * 255} y={BENCH_Y + 80} width={235} height={520} rx={10} fill="none" stroke="#33261a" strokeWidth={5} />
    ))}
  </g>
);

const Counter: React.FC<{ x: number; x0?: number; x1?: number }> = ({ x, x0 = 30, x1 = 1050 }) => (
  <g>
    <rect x={x + x0} y={BENCH_Y} width={x1 - x0} height={44} fill="#8a5a33" />
    <rect x={x + x0} y={BENCH_Y} width={x1 - x0} height={6} fill="#c08a55" />
    <rect x={x + x0} y={BENCH_Y + 38} width={x1 - x0} height={6} fill="#5e3c20" />
  </g>
);

const Fridge: React.FC<{ x: number; f: number }> = ({ x, f }) => {
  const open = prog(f, 300, 330);
  const doorW = 30 + 110 * open;
  return (
    <g>
      <ellipse cx={x + 540} cy={1080} rx={520} ry={560} fill="url(#coldGlow)" opacity={0.55 * open} />
      <rect x={x + 290} y={600} width={500} height={950} rx={22} fill="url(#steel)" />
      <rect x={x + 316} y={626} width={448} height={898} rx={10} fill="url(#fridgeIn)" opacity={0.25 + 0.75 * open} />
      {[880, 1100, 1320].map((y) => (
        <rect key={y} x={x + 316} y={y} width={448} height={8} fill="#ffffff" opacity={0.55} />
      ))}
      {/* jars */}
      <rect x={x + 350} y={800} width={60} height={80} rx={10} fill="#f1b04c" opacity={0.85} />
      <rect x={x + 430} y={820} width={50} height={60} rx={8} fill="#e05a47" opacity={0.85} />
      <rect x={x + 660} y={790} width={70} height={90} rx={12} fill="#9fd28b" opacity={0.85} />
      <rect x={x + 360} y={1250} width={110} height={70} rx={12} fill="#f7e9c6" opacity={0.85} />
      <rect x={x + 630} y={1240} width={90} height={80} rx={12} fill="#ffcf5a" opacity={0.8} />
      {/* door */}
      <path d={`M${x + 790} 600 L${x + 790 + doorW} 560 L${x + 790 + doorW} 1590 L${x + 790} 1550 Z`} fill="#7d8790" />
      <rect x={x + 800} y={1000} width={Math.max(0, doorW - 30)} height={12} fill="#c7d0d8" />
    </g>
  );
};

const Oven: React.FC<{ x: number; heat: number; temp: number }> = ({ x, heat, temp }) => (
  <g>
    <ellipse cx={x + 540} cy={1130} rx={560} ry={480} fill="url(#hotGlow)" opacity={heat * 0.7} />
    <rect x={x + 230} y={690} width={620} height={790} rx={24} fill="#2a2a2f" />
    <rect x={x + 230} y={690} width={620} height={110} rx={24} fill="#3a3a41" />
    <rect x={x + 440} y={715} width={200} height={62} rx={10} fill="#0d0d10" />
    <text x={x + 540} y={760} textAnchor="middle" fontSize={40} fontWeight={900} fill="#ff8a2a" fontFamily="Montserrat" opacity={0.4 + 0.6 * heat}>
      {Math.round(temp)}°C
    </text>
    {[300, 380, 700, 780].map((k) => (
      <g key={k}>
        <circle cx={x + k} cy={745} r={24} fill="#55555e" />
        <rect x={x + k - 3} y={724} width={6} height={20} fill="#c9c9d2" transform={`rotate(${heat * 120} ${x + k} 745)`} />
      </g>
    ))}
    <rect x={x + 300} y={830} width={480} height={14} rx={7} fill="#9a9aa6" />
    <rect x={x + 270} y={870} width={540} height={540} rx={20} fill="#0f0d0d" />
    <rect x={x + 270} y={870} width={540} height={540} rx={20} fill="url(#ovenIn)" opacity={heat} />
    <path
      d={`M${x + 300} 905 ${Array.from({ length: 12 })
        .map((_, i) => `L${x + 320 + i * 40} ${i % 2 ? 905 : 925}`)
        .join(" ")}`}
      stroke={heat > 0.05 ? "#ff5a1f" : "#3a3a3a"}
      strokeWidth={6}
      fill="none"
      opacity={0.4 + 0.6 * heat}
    />
    <rect x={x + 290} y={1255} width={500} height={8} fill="#6d6d76" />
    <rect x={x + 270} y={870} width={540} height={540} rx={20} fill="none" stroke="#45454d" strokeWidth={10} />
    <path d={`M${x + 300} 900 L${x + 420} 900 L${x + 300} 1080 Z`} fill="#ffffff" opacity={0.06} />
  </g>
);

export const World: React.FC<{ f: number; heat: number; temp: number }> = ({ f, heat, temp }) => {
  const stations = [STATION.fridge, STATION.bench, STATION.oven, STATION.table];
  return (
    <g>
      <rect x={-400} y={0} width={4320 + 800} height={H} fill="url(#wall)" />
      <rect x={-400} y={0} width={4320 + 800} height={H} fill="url(#tiles)" />
      {stations.map((s) => (
        <Lamp key={`l${s}`} cx={s + 540} />
      ))}
      <Window x={STATION.fridge + 50} y={560} w={190} h={300} />
      <Window x={STATION.bench + 70} y={560} w={250} h={320} />
      <Window x={STATION.oven + 40} y={560} w={150} h={300} />
      <Window x={STATION.table + 70} y={560} w={250} h={320} />
      {stations.map((s) => (
        <Cabinets key={`c${s}`} x={s} />
      ))}
      <Counter x={STATION.fridge} x0={-400} x1={280} />
      <Counter x={STATION.bench} x0={-200} x1={1080} />
      <Counter x={STATION.oven} x0={0} x1={220} />
      <Counter x={STATION.oven} x0={860} x1={1080} />
      <Counter x={STATION.table} x0={0} x1={1480} />
      <Fridge x={STATION.fridge} f={f} />
      <Oven x={STATION.oven} heat={heat} temp={temp} />
      {/* cutting board on the table station */}
      <rect x={STATION.table + 170} y={BENCH_Y - 26} width={740} height={30} rx={10} fill="#c48b55" />
      <rect x={STATION.table + 170} y={BENCH_Y - 26} width={740} height={6} rx={3} fill="#e3b07a" />
    </g>
  );
};

export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#120d0a" />
      <stop offset="0.6" stopColor="#21170f" />
      <stop offset="1" stopColor="#100b08" />
    </linearGradient>
    <pattern id="tiles" width="90" height="60" patternUnits="userSpaceOnUse">
      <rect width="90" height="60" fill="none" stroke="#ffffff" strokeOpacity="0.035" strokeWidth="3" />
    </pattern>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0d1c44" />
      <stop offset="1" stopColor="#3a6bc4" />
    </linearGradient>
    <radialGradient id="moonGlow">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
      <stop offset="1" stopColor="#9cc3ff" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffcf86" stopOpacity="0.22" />
      <stop offset="1" stopColor="#ffb057" stopOpacity="0.04" />
    </linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#8e99a3" />
      <stop offset="0.5" stopColor="#cdd6de" />
      <stop offset="1" stopColor="#8e99a3" />
    </linearGradient>
    <linearGradient id="fridgeIn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f2fbff" />
      <stop offset="1" stopColor="#8fbfdc" />
    </linearGradient>
    <radialGradient id="coldGlow">
      <stop offset="0" stopColor="#8fd8ff" stopOpacity="0.6" />
      <stop offset="1" stopColor="#8fd8ff" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="hotGlow">
      <stop offset="0" stopColor="#ff8a2a" stopOpacity="0.7" />
      <stop offset="1" stopColor="#ff5a1f" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="ovenIn" cx="0.5" cy="0.35">
      <stop offset="0" stopColor="#ffb347" />
      <stop offset="0.6" stopColor="#d9541a" />
      <stop offset="1" stopColor="#5a1a08" />
    </radialGradient>
    <radialGradient id="rays">
      <stop offset="0" stopColor="#ffe2a0" stopOpacity="0.9" />
      <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
    </radialGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="8" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);
