import React from "react";
import { rand } from "./lib";

type BurstProps = {
  f: number;
  at: number;
  x: number;
  y: number;
  count?: number;
  seed?: number;
  color?: string;
  speed?: number;
  gravity?: number;
  life?: number;
  size?: number;
  angle?: number; // centre direction, radians (−π/2 = up)
  spread?: number;
};

export const Burst: React.FC<BurstProps> = ({
  f,
  at,
  x,
  y,
  count = 22,
  seed = 1,
  color = "#fff6e3",
  speed = 9,
  gravity = -0.05,
  life = 34,
  size = 14,
  angle = -Math.PI / 2,
  spread = Math.PI * 1.1,
}) => {
  const t = f - at;
  if (t < 0 || t > life) return null;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const a = angle + (rand(seed * 31 + i) - 0.5) * spread;
        const v = speed * (0.35 + 0.65 * rand(seed * 17 + i * 3));
        const drag = (1 - Math.exp(-t / 10)) * 10;
        const px = x + Math.cos(a) * v * drag;
        const py = y + Math.sin(a) * v * drag + 0.5 * gravity * t * t;
        const k = t / life;
        return <circle key={i} cx={px} cy={py} r={size * (0.4 + 0.6 * rand(seed + i)) * (1 - 0.4 * k)} fill={color} opacity={(1 - k) * 0.85} />;
      })}
    </g>
  );
};

/** steady stream of particles between frames [from, to) */
export const Emitter: React.FC<{
  f: number;
  from: number;
  to: number;
  every: number;
  x: number;
  y: number;
  jitterX?: number;
  vx?: number;
  vy?: number;
  life?: number;
  size?: number;
  color?: string;
  seed?: number;
  blur?: boolean;
}> = ({ f, from, to, every, x, y, jitterX = 60, vx = 0, vy = -3, life = 40, size = 10, color = "#fff", seed = 5, blur }) => {
  const parts = [];
  for (let b = from; b < to; b += every) {
    const t = f - b;
    if (t < 0 || t > life) continue;
    const i = b;
    const k = t / life;
    const px = x + (rand(seed + i) - 0.5) * jitterX + (vx + (rand(seed + i * 2) - 0.5) * 2) * t + Math.sin(t / 6 + i) * 6;
    const py = y + vy * t;
    parts.push(
      <circle key={b} cx={px} cy={py} r={size * (0.6 + rand(i + seed) * 0.8) * (0.6 + k)} fill={color} opacity={Math.sin(Math.PI * k) * 0.6} />,
    );
  }
  return <g filter={blur ? "url(#soft)" : undefined}>{parts}</g>;
};

export const GodRays: React.FC<{ f: number; x: number; y: number; op: number }> = ({ f, x, y, op }) => {
  if (op <= 0) return null;
  const n = 18;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) rotate(${f * 0.35})`}>
      <circle r={420} fill="url(#rays)" opacity={0.6} />
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const w = 0.07 + 0.05 * (i % 2);
        const R = 1300;
        return (
          <path
            key={i}
            d={`M0 0 L${Math.cos(a - w) * R} ${Math.sin(a - w) * R} L${Math.cos(a + w) * R} ${Math.sin(a + w) * R} Z`}
            fill="url(#rays)"
            opacity={i % 2 ? 0.35 : 0.6}
          />
        );
      })}
    </g>
  );
};

export const Sparkles: React.FC<{ f: number; from: number; to: number; x: number; y: number; r: number }> = ({ f, from, to, x, y, r }) => {
  if (f < from || f > to) return null;
  return (
    <g>
      {Array.from({ length: 14 }).map((_, i) => {
        const period = 24 + Math.floor(rand(i) * 18);
        const ph = (f - from + Math.floor(rand(i + 4) * period)) % period;
        const s = Math.sin((ph / period) * Math.PI) * (10 + rand(i + 9) * 14);
        const a = rand(i + 20) * Math.PI * 2;
        const d = r * (0.5 + rand(i + 30) * 0.6);
        const cx = x + Math.cos(a) * d;
        const cy = y + Math.sin(a) * d * 0.8;
        return (
          <path
            key={i}
            d={`M${cx} ${cy - s} Q${cx} ${cy} ${cx + s} ${cy} Q${cx} ${cy} ${cx} ${cy + s} Q${cx} ${cy} ${cx - s} ${cy} Q${cx} ${cy} ${cx} ${cy - s} Z`}
            fill="#fff3c4"
          />
        );
      })}
    </g>
  );
};

/** spark streaks: short glowing lines flying out along their velocity */
export const Streaks: React.FC<{ f: number; at: number; x: number; y: number; count?: number; seed?: number; color?: string; life?: number }> = ({
  f,
  at,
  x,
  y,
  count = 20,
  seed = 1,
  color = "#ffd27a",
  life = 22,
}) => {
  const t = f - at;
  if (t < 0 || t > life) return null;
  const k = t / life;
  return (
    <g filter="url(#glowS)">
      {Array.from({ length: count }).map((_, i) => {
        const a = -Math.PI / 2 + (rand(seed * 13 + i) - 0.5) * Math.PI * 1.6;
        const v = 14 + 18 * rand(seed * 7 + i);
        const d = v * t * (1 - k * 0.4);
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d + 0.35 * t * t;
        const len = 10 + v * 0.9;
        return (
          <line key={i} x1={px} y1={py} x2={px - Math.cos(a) * len} y2={py - Math.sin(a) * len + 0.7 * t} stroke={color} strokeWidth={3} strokeLinecap="round" opacity={1 - k} />
        );
      })}
    </g>
  );
};

/** animated film grain */
export const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay" }}>
    <filter id="grainF">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 30} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width={1080} height={1920} filter="url(#grainF)" />
  </svg>
);
