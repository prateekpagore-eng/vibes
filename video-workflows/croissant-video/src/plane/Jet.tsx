import React from "react";

/**
 * Side-view airliner, nose pointing right. Local origin = fuselage centre.
 * Length ≈ 900 px. Wheels touch the ground at local y = 176.
 */
export const Jet: React.FC<{ f: number; gear: number; landingLight?: number; exhaust?: number }> = ({ f, gear, landingLight = 0, exhaust = 0 }) => {
  const beacon = f % 30 < 4;
  const strobe = f % 45 < 2;
  return (
    <g>
      {/* landing light beam */}
      {landingLight > 0 && <path d="M330 120 L1100 60 L1100 260 Z" fill="url(#beam)" opacity={landingLight} />}

      {/* far-side engine + wing (darker) */}
      <path d="M40 30 L-150 30 L-230 62 L-110 62 Z" fill="#4b525c" />
      <rect x={-20} y={52} width={170} height={48} rx={24} fill="#5a616b" />

      {/* tail fin */}
      <path d="M-300 -44 L-430 -44 L-480 -230 L-415 -230 Z" fill="url(#jetSkin)" stroke="#20242a" strokeWidth={3} />
      <path d="M-345 -44 L-395 -44 L-445 -190 L-420 -190 Z" fill="url(#brass)" opacity={0.9} />
      {/* fuselage */}
      <path
        d="M-430 -45 L330 -45 C400 -45 448 -16 448 8 C448 30 404 45 330 45 L-250 45 C-330 45 -420 12 -460 -28 L-460 -45 Z"
        fill="url(#jetSkin)"
        stroke="#20242a"
        strokeWidth={3}
      />
      <path d="M-430 -45 L330 -45 C380 -45 420 -30 438 -10 L-450 -10 Z" fill="#fff" opacity={0.18} />
      {/* gold cheatline */}
      <path d="M-440 2 L425 2 L432 12 L-420 12 Z" fill="url(#brass)" />
      {/* cabin windows, warm light */}
      {Array.from({ length: 30 }).map((_, i) => (
        <rect key={i} x={-330 + i * 22} y={-24} width={11} height={15} rx={5} fill="#ffd98a" opacity={0.95} />
      ))}
      <rect x={-340} y={-30} width={680} height={26} fill="url(#winGlow)" opacity={0.5} />
      {/* doors */}
      {[-360, 300].map((x) => (
        <rect key={x} x={x} y={-34} width={26} height={60} rx={6} fill="none" stroke="#7d8590" strokeWidth={2} />
      ))}
      {/* cockpit */}
      <path d="M386 -30 L424 -16 L428 -6 L384 -10 Z" fill="#0d1626" stroke="#20242a" strokeWidth={2} />
      {/* horizontal stabiliser */}
      <path d="M-330 -20 L-420 -20 L-470 -4 L-380 -4 Z" fill="#c9cfd6" stroke="#20242a" strokeWidth={2} />

      {/* main gear (behind near engine) */}
      <g opacity={gear} transform={`translate(0 ${-110 * (1 - gear)}) scale(1 ${0.2 + 0.8 * gear})`}>
        <rect x={-74} y={40} width={14} height={110} fill="#8c939c" stroke="#20242a" strokeWidth={2} />
        <circle cx={-90} cy={150} r={26} fill="#15171a" stroke="#3b3f45" strokeWidth={6} />
        <circle cx={-44} cy={150} r={26} fill="#15171a" stroke="#3b3f45" strokeWidth={6} />
        <rect x={310} y={40} width={12} height={110} fill="#8c939c" stroke="#20242a" strokeWidth={2} />
        <circle cx={316} cy={156} r={20} fill="#15171a" stroke="#3b3f45" strokeWidth={5} />
      </g>

      {/* near wing (swept, seen from the side) */}
      <path d="M70 25 L-150 25 L-250 66 L-120 66 Z" fill="#aab2bc" stroke="#20242a" strokeWidth={3} />
      {/* near engine */}
      <path d="M-30 52 L40 40" stroke="#6d747d" strokeWidth={10} />
      <rect x={-40} y={60} width={200} height={58} rx={29} fill="url(#jetSkin)" stroke="#20242a" strokeWidth={3} />
      <ellipse cx={158} cy={89} rx={10} ry={28} fill="#1a1d22" />
      <rect x={-40} y={66} width={200} height={10} rx={5} fill="#fff" opacity={0.3} />
      <path d="M-40 70 L-70 89 L-40 108 Z" fill="#3a3f46" />
      {exhaust > 0 && (
        <g opacity={exhaust}>
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M-70 ${84 + i * 5} L${-260 - i * 80 - (f % 6) * 10} ${80 + i * 8}`}
              stroke="#ffd7a0"
              strokeWidth={3}
              opacity={0.25}
              strokeLinecap="round"
            />
          ))}
        </g>
      )}

      {/* lights */}
      <circle cx={-60} cy={-50} r={7} fill={beacon ? "#ff3b2a" : "#5a1410"} filter={beacon ? "url(#glow)" : undefined} />
      <circle cx={-470} cy={-30} r={6} fill={strobe ? "#ffffff" : "#888"} filter={strobe ? "url(#glow)" : undefined} />
      <circle cx={-245} cy={64} r={5} fill="#38ff7a" filter="url(#glowS)" />
    </g>
  );
};

export const Arrow: React.FC<{ x: number; y: number; len: number; up?: boolean; color: string; label: string; op?: number }> = ({
  x,
  y,
  len,
  up,
  color,
  label,
  op = 1,
}) => {
  if (op <= 0 || len < 4) return null;
  const d = up ? -1 : 1;
  const head = Math.min(46, len * 0.5);
  const tip = y + d * len;
  const neck = tip - d * head;
  return (
    <g opacity={op} filter="url(#glowS)">
      <path
        d={`M${x - 16} ${y} L${x - 16} ${neck} L${x - 38} ${neck} L${x} ${tip} L${x + 38} ${neck} L${x + 16} ${neck} L${x + 16} ${y} Z`}
        fill={color}
        stroke="#120a05"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <text
        x={x + 50}
        y={y + d * Math.min(len * 0.5, 60) + 10}
        fontSize={30}
        fontWeight={900}
        fill={color}
        fontFamily="Montserrat"
        stroke="#120a05"
        strokeWidth={6}
        paintOrder="stroke"
      >
        {label}
      </text>
    </g>
  );
};

export const JetDefs: React.FC = () => (
  <defs>
    <linearGradient id="jetSkin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f6f8fa" />
      <stop offset="0.55" stopColor="#cdd3da" />
      <stop offset="1" stopColor="#8c949e" />
    </linearGradient>
    <linearGradient id="winGlow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffcf7a" stopOpacity="0" />
      <stop offset="0.5" stopColor="#ffcf7a" stopOpacity="0.6" />
      <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#fff6d8" stopOpacity="0.6" />
      <stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#03060f" />
      <stop offset="0.55" stopColor="#0d1d45" />
      <stop offset="0.75" stopColor="#1d3474" />
      <stop offset="1" stopColor="#050505" />
    </linearGradient>
    <linearGradient id="highSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#020410" />
      <stop offset="0.6" stopColor="#0c1a44" />
      <stop offset="1" stopColor="#2a4a9a" />
    </linearGradient>
    <radialGradient id="cloud" cy="0.4">
      <stop offset="0" stopColor="#9fb6e6" stopOpacity="0.95" />
      <stop offset="0.7" stopColor="#5a75b8" stopOpacity="0.7" />
      <stop offset="1" stopColor="#2a3f7a" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="asphalt" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3a3d42" />
      <stop offset="1" stopColor="#17191c" />
    </linearGradient>
  </defs>
);
