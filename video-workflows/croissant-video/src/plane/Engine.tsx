import React from "react";
import { mixColor, rand } from "../lib";
import { Plate } from "../World";

/* Turbofan cutaway, side view, intake on the RIGHT (the jet flies right). Centre line y = 1000. */
const CY = 1000;

export type Stage = "fan" | "comp" | "comb" | "turb" | "bypass" | null;

// core flow speed profile along x (air travels right → left)
const coreSpeed = (x: number) => (x > 840 ? 1.1 : x > 600 ? 0.45 : x > 480 ? 0.8 : x > 340 ? 1.5 : 2.2);
const coreRadius = (x: number) =>
  x > 840 ? 62 : x > 600 ? 62 - (27 * (840 - x)) / 240 : x > 480 ? 40 : x > 340 ? 35 + (20 * (480 - x)) / 140 : 58;

// table mapping normalised time → x position, so particles bunch up in the compressor
const TABLE: number[] = (() => {
  const xs: number[] = [];
  let x = 1080;
  const dx = 2;
  const times: number[] = [0];
  const pos: number[] = [x];
  while (x > -60) {
    x -= dx;
    times.push(times[times.length - 1] + dx / coreSpeed(x));
    pos.push(x);
  }
  const T = times[times.length - 1];
  for (let i = 0; i <= 400; i++) {
    const t = (i / 400) * T;
    let k = 0;
    while (k < times.length - 1 && times[k + 1] < t) k++;
    xs.push(pos[k]);
  }
  return xs;
})();
const xAt = (u: number) => TABLE[Math.min(400, Math.max(0, Math.round(u * 400)))];

const coreColor = (x: number, fire: number) => {
  if (x > 840) return "#8fd8ff";
  if (x > 600) return mixColor((840 - x) / 240, "#8fd8ff", "#ffffff");
  if (x > 480) return fire > 0.5 ? "#ffd27a" : "#ffffff";
  return fire > 0.5 ? "#ff8a3a" : "#ffcf9a";
};

const Blades: React.FC<{ x: number; r0: number; r1: number; phase: number; n: number; w: number; hot?: number; bright?: number }> = ({
  x,
  r0,
  r1,
  phase,
  n,
  w,
  hot = 0,
  bright = 1,
}) => (
  <g>
    {Array.from({ length: n }).map((_, k) => {
      const th = phase + (k * 2 * Math.PI) / n;
      const c = Math.cos(th);
      const off = Math.sin(th) * w * 0.9;
      const lum = 0.45 + 0.55 * Math.max(0, c);
      const col = hot > 0 ? mixColor(hot, "#9aa3ad", "#ff7a2a") : "#c9d0d8";
      return (
        <g key={k} opacity={(c > -0.2 ? 1 : 0.35) * bright}>
          <rect x={x + off - w * 0.35} y={CY - r1} width={w * 0.7 * (0.5 + 0.5 * Math.abs(c))} height={r1 - r0} rx={3} fill={col} opacity={lum} />
          <rect x={x + off - w * 0.35} y={CY + r0} width={w * 0.7 * (0.5 + 0.5 * Math.abs(c))} height={r1 - r0} rx={3} fill={col} opacity={lum} />
        </g>
      );
    })}
  </g>
);

const Tag: React.FC<{ x: number; y: number; ty: number; text: string; color?: string; op: number }> = ({ x, y, ty, text, color = "#ffb43c", op }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <line x1={x} y1={y} x2={x} y2={ty + 14} stroke={color} strokeWidth={3} strokeDasharray="6 6" />
      <circle cx={x} cy={y} r={7} fill={color} filter="url(#glowS)" />
      <text x={x} y={ty} textAnchor="middle" fontSize={34} fontWeight={900} fill={color} fontFamily="Montserrat" stroke="#120a05" strokeWidth={7} paintOrder="stroke">
        {text}
      </text>
    </g>
  );

export const EngineCutaway: React.FC<{ t: number; spin: number; stage: Stage; fire: number; shaftGlow: number; bypassGlow: number }> = ({
  t,
  spin,
  stage,
  fire,
  shaftGlow,
  bypassGlow,
}) => {
  const ph = t * 0.55 * spin;
  const hl = (s: Stage) => (stage === null || stage === s ? 1 : 0.55);
  const flick = 0.75 + 0.25 * Math.sin(t * 1.7) * Math.sin(t * 0.9 + 1);
  return (
    <g>
      {/* backdrop */}
      <rect x={-200} y={0} width={1480} height={1400} fill="url(#brickPat)" />
      <rect x={-200} y={0} width={1480} height={1400} fill="url(#wallDark)" />
      <ellipse cx={540} cy={1000} rx={560} ry={420} fill="url(#coldGlow)" opacity={0.25} />
      <ellipse cx={420} cy={1000} rx={300} ry={220} fill="url(#hotGlow)" opacity={0.6 * fire} />

      {/* exhaust plumes */}
      {Array.from({ length: 26 }).map((_, i) => {
        const u = (i / 26 + t * 0.03 * spin) % 1;
        const x = 250 - u * 420;
        const y = CY + (rand(i) - 0.5) * 90 * (1 + u);
        return <line key={`hp${i}`} x1={x} y1={y} x2={x + 50} y2={y} stroke={fire > 0.5 ? "#ff8a3a" : "#ffe0b0"} strokeWidth={5} opacity={(1 - u) * 0.7} strokeLinecap="round" />;
      })}

      {/* nacelle (cut open), top + bottom */}
      {[1, -1].map((s) => (
        <path
          key={s}
          d={`M1020 ${CY - s * 205} Q1010 ${CY - s * 262} 930 ${CY - s * 262} L340 ${CY - s * 228} L250 ${CY - s * 190} L250 ${CY - s * 168} L340 ${CY - s * 200} L900 ${CY - s * 222} Q990 ${CY - s * 222} 1020 ${CY - s * 205} Z`}
          fill="url(#steelV)"
          stroke="#0d0f12"
          strokeWidth={4}
          opacity={hl("bypass") * 0 + 1}
        />
      ))}
      {/* core casing (splitter) */}
      {[1, -1].map((s) => (
        <path
          key={`c${s}`}
          d={`M850 ${CY - s * 78} L600 ${CY - s * 52} L480 ${CY - s * 52} L340 ${CY - s * 66} L230 ${CY - s * 60} L230 ${CY - s * 74} L340 ${CY - s * 82} L480 ${CY - s * 68} L600 ${CY - s * 68} L850 ${CY - s * 92} Z`}
          fill="url(#steelH)"
          stroke="#0d0f12"
          strokeWidth={3}
        />
      ))}

      {/* bypass air (cool, fast) */}
      <g opacity={0.55 + 0.45 * bypassGlow} filter={bypassGlow > 0.1 ? "url(#glowS)" : undefined}>
        {Array.from({ length: 64 }).map((_, i) => {
          const u = (i / 64 + t * 0.02 * spin) % 1;
          const x = 1080 - u * 1200;
          const lane = rand(i * 3);
          const s = i % 2 ? 1 : -1;
          const rc = x > 850 ? 90 : x > 230 ? 92 - (850 - x) * 0.03 : 74;
          const rn = x > 900 ? 212 : x > 250 ? 222 - (900 - x) * 0.05 : 190;
          const r = rc + 10 + (rn - rc - 20) * lane;
          return <circle key={i} cx={x} cy={CY - s * r} r={4 + bypassGlow * 2} fill="#8fd8ff" opacity={x < 250 ? Math.max(0, (x + 120) / 370) : 0.9} />;
        })}
      </g>

      {/* shaft */}
      <rect x={340} y={CY - 9} width={570} height={18} rx={9} fill="url(#brass)" stroke="#120a05" strokeWidth={2} />
      {shaftGlow > 0 && <rect x={340} y={CY - 9} width={570} height={18} rx={9} fill="#ffd27a" opacity={shaftGlow * (0.6 + 0.4 * Math.sin(t))} filter="url(#glow)" />}

      {/* compressor stages */}
      <g opacity={hl("comp")}>
        {Array.from({ length: 10 }).map((_, i) => {
          const x = 830 - i * 24;
          const r1 = 76 - i * 2.4;
          return <Blades key={i} x={x} r0={14} r1={r1} phase={ph * 1.6 + i} n={5} w={14} />;
        })}
      </g>
      {/* combustor */}
      <g opacity={hl("comb")}>
        {[1, -1].map((s) => (
          <rect key={s} x={482} y={s > 0 ? CY - 50 : CY + 14} width={116} height={36} rx={14} fill="#2a1a12" stroke="#5a3a2a" strokeWidth={3} />
        ))}
        {fire > 0 &&
          [1, -1].map((s) => (
            <g key={`fl${s}`} filter="url(#glow)" opacity={fire}>
              <ellipse cx={530} cy={s > 0 ? CY - 32 : CY + 32} rx={52 * flick} ry={13} fill="#ff7a24" />
              <ellipse cx={540} cy={s > 0 ? CY - 32 : CY + 32} rx={30 * flick} ry={7} fill="#ffe08a" />
              <ellipse cx={575} cy={s > 0 ? CY - 32 : CY + 32} rx={10} ry={5} fill="#7fc8ff" />
            </g>
          ))}
        {[1, -1].map((s) => (
          <circle key={`n${s}`} cx={596} cy={s > 0 ? CY - 32 : CY + 32} r={6} fill="#d9d4cf" />
        ))}
      </g>
      {/* turbine stages (glow with heat) */}
      <g opacity={hl("turb")}>
        {Array.from({ length: 6 }).map((_, i) => {
          const x = 466 - i * 24;
          const r1 = 50 + i * 3.6;
          return <Blades key={i} x={x} r0={14} r1={r1} phase={ph * 1.6 + i * 0.7} n={5} w={14} hot={fire * (1 - i * 0.12)} />;
        })}
      </g>

      {/* core particles */}
      {Array.from({ length: 70 }).map((_, i) => {
        const u = (i / 70 + t * 0.011 * spin) % 1;
        const x = xAt(u);
        if (x > 1060 || x < 120) return null;
        const lane = (rand(i * 7) - 0.5) * 2;
        const y = CY + lane * (coreRadius(x) - 20) + (lane > 0 ? 18 : -18);
        return <circle key={`p${i}`} cx={x} cy={y} r={4.5} fill={coreColor(x, fire)} opacity={x < 340 ? Math.max(0, (x - 120) / 220) : 0.95} filter="url(#glowS)" />;
      })}

      {/* fan + spinner (in front) */}
      <g opacity={hl("fan")}>
        <Blades x={890} r0={50} r1={210} phase={ph} n={9} w={26} />
        <path d={`M1000 ${CY} Q960 ${CY - 58} 905 ${CY - 52} L905 ${CY + 52} Q960 ${CY + 58} 1000 ${CY} Z`} fill="url(#steelBall)" stroke="#0d0f12" strokeWidth={3} />
        <path d={`M1000 ${CY} L1030 ${CY}`} stroke="#d9d4cf" strokeWidth={4} />
      </g>

      {/* stand */}
      <Plate x={330} y={1245} w={420} h={30} rivets />
      <rect x={520} y={1215} width={40} height={32} fill="url(#brass)" />
      <Plate x={380} y={1275} w={60} h={420} fill="url(#steelH)" />
      <Plate x={640} y={1275} w={60} h={420} fill="url(#steelH)" />
      <ellipse cx={540} cy={1440} rx={520} ry={200} fill="url(#floorGlow)" />

      {/* labels */}
      <Tag x={890} y={790} ty={690} text="FAN" color="#8fd8ff" op={stage === "fan" ? 1 : 0} />
      <Tag x={720} y={935} ty={690} text="COMPRESSOR" op={stage === "comp" ? 1 : 0} />
      <Tag x={540} y={960} ty={690} text="COMBUSTOR" color="#ff8a3a" op={stage === "comb" ? 1 : 0} />
      <Tag x={410} y={950} ty={690} text="TURBINE" color="#ff8a3a" op={stage === "turb" ? 1 : 0} />
      <Tag x={600} y={862} ty={690} text="BYPASS AIR · 90%" color="#8fd8ff" op={stage === "bypass" ? 1 : 0} />
    </g>
  );
};
