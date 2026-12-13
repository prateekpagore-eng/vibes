import React from "react";
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { BEATS, Beat } from "./beats";
import { outBack, prog, rand } from "./lib";

export const fontFamily = "Montserrat";
// Montserrat variable font (OFL), bundled locally so renders work offline
loadFont({ family: fontFamily, url: staticFile("montserrat-latin.woff2"), weight: "100 900" });

// Embossed caption look: thin dark outline + hard drop + soft shadow (no thick cartoon stroke)
const emboss = "drop-shadow(0 0 1.5px #120a05) drop-shadow(0 0 1.5px #120a05) drop-shadow(0 5px 0 #120a05) drop-shadow(0 10px 14px rgba(0,0,0,0.7))";

const grad = (top: string, bottom: string): React.CSSProperties => ({
  background: `linear-gradient(180deg, ${top} 0%, ${top} 35%, ${bottom} 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
});

const WHITE = grad("#ffffff", "#c9c2b8");
const accentGrad = (c: string) =>
  c === "#8fd8ff" ? grad("#e2f7ff", "#55b8f0") : c === "#ff5a4a" ? grad("#ffc2b5", "#ff3b2a") : grad("#ffe58a", "#ff9d1c");

export const Captions: React.FC<{ f: number; beats?: Beat[] }> = ({ f, beats = BEATS }) => {
  return (
    <>
      {beats.map((b, i) => {
        if (f < b.from || f >= b.to) return null;
        const inP = prog(f, b.from, b.from + 9, outBack);
        const outP = 1 - prog(f, b.to - 7, b.to);
        const op = Math.min(prog(f, b.from, b.from + 5), outP);
        const scale = 0.85 + 0.15 * inP;
        // the first beat is visible at full strength on frame 0 (loop point)
        const isStart = b.from === 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: b.hook ? 210 : 255,
              left: 0,
              width: 1080,
              textAlign: "center",
              fontFamily,
              fontWeight: 900,
              opacity: isStart ? outP : op,
              transform: `scale(${isStart ? 1 : scale})`,
              lineHeight: 1.05,
              filter: emboss,
            }}
          >
            <div style={{ fontSize: b.hook ? 64 : 64, letterSpacing: 1, ...WHITE }}>{b.setup}</div>
            <div style={{ fontSize: b.payoffSize ?? (b.hook ? 140 : 70), marginTop: b.hook ? -4 : 2, ...accentGrad(b.accent!) }}>{b.payoff}</div>
            {b.sub && <div style={{ fontSize: 58, marginTop: -2, ...WHITE }}>{b.sub}</div>}
          </div>
        );
      })}
    </>
  );
};

export const Counter: React.FC<{
  value: number;
  label: string;
  pop: number;
  op: number;
  badge: number;
  badgeText: string;
  burstT: number;
  danger?: boolean;
  prefix?: string;
}> = ({ value, label, pop, op, badge, badgeText, burstT, danger, prefix = "" }) => (
  <div style={{ position: "absolute", top: 1350, left: 0, width: 1080, textAlign: "center", fontFamily, opacity: op }}>
    <div
      style={{
        position: "absolute",
        left: 140,
        top: -160,
        width: 800,
        height: 480,
        background: "radial-gradient(closest-side, rgba(255,140,40,0.32), rgba(255,140,40,0.08) 60%, rgba(255,140,40,0))",
      }}
    />
    {burstT >= 0 && burstT < 18 && (
      <svg width={1080} height={400} style={{ position: "absolute", left: 0, top: -120 }}>
        {Array.from({ length: 18 }).map((_, i) => {
          const a = (i / 18) * Math.PI * 2 + rand(i) * 0.3;
          const k = burstT / 18;
          const r0 = 90 + 170 * k;
          const len = 30 * (1 - k) + 6;
          return (
            <line
              key={i}
              x1={540 + Math.cos(a) * r0 * 1.5}
              y1={190 + Math.sin(a) * r0}
              x2={540 + Math.cos(a) * (r0 + len) * 1.5}
              y2={190 + Math.sin(a) * (r0 + len)}
              stroke="#ffe0a0"
              strokeWidth={5}
              strokeLinecap="round"
              opacity={1 - k}
            />
          );
        })}
      </svg>
    )}
    <div style={{ position: "relative", transform: `scale(${1 + 0.25 * pop})`, filter: "drop-shadow(0 0 2px #2a1204) drop-shadow(0 6px 0 #2a1204) drop-shadow(0 0 22px rgba(255,150,40,0.75))" }}>
      <span style={{ fontSize: 128, fontWeight: 900, ...(danger ? grad("#ffc2b5", "#ff2a1a") : grad("#ffe9a8", "#ff8a1c")) }}>{prefix}
        {value.toLocaleString("en-US")}
      </span>
      {badge > 0 && (
        <span
          style={{
            position: "absolute",
            marginLeft: 16,
            marginTop: 4,
            fontSize: 50,
            fontWeight: 900,
            fontStyle: "italic",
            opacity: Math.min(1, badge * 3),
            transform: `translateY(${-24 * (1 - badge)}px)`,
            display: "inline-block",
            ...grad("#ffffff", "#ffd27a"),
          }}
        >
          {badgeText}
        </span>
      )}
    </div>
    <div
      style={{
        position: "relative",
        fontSize: 34,
        fontWeight: 800,
        letterSpacing: 3,
        marginTop: -6,
        filter: "drop-shadow(0 0 1.5px #120a05) drop-shadow(0 3px 0 #120a05)",
        ...WHITE,
      }}
    >
      {label}
    </div>
  </div>
);

export const Timer: React.FC<{ f: number; from: number; to: number; start: number; unit: string; x: number; y: number }> = ({
  f,
  from,
  to,
  start,
  unit,
  x,
  y,
}) => {
  if (f < from - 2 || f > to + 12) return null;
  const p = prog(f, from + 6, to, (t) => t);
  const op = prog(f, from - 2, from + 6) * (1 - prog(f, to + 4, to + 12));
  const sc = 0.6 + 0.4 * prog(f, from - 2, from + 8, outBack);
  const r = 62;
  const c = 2 * Math.PI * r;
  const val = Math.ceil(start * (1 - p));
  return (
    <div style={{ position: "absolute", left: x - 85, top: y - 85, width: 170, height: 170, opacity: op, transform: `scale(${sc})`, fontFamily }}>
      <svg width={170} height={170} style={{ overflow: "visible", filter: "drop-shadow(0 8px 10px rgba(0,0,0,.6))" }}>
        <rect x={72} y={-14} width={26} height={18} rx={4} fill="#d9d4cf" stroke="#3a0d08" strokeWidth={3} />
        <circle cx={85} cy={85} r={82} fill="#e9e6e2" stroke="#3a0d08" strokeWidth={4} />
        <circle cx={85} cy={85} r={74} fill="#b3261e" />
        <circle cx={85} cy={85} r={r} fill="#fff" />
        <circle
          cx={85}
          cy={85}
          r={r / 2}
          fill="none"
          stroke="#e0352b"
          strokeWidth={r}
          strokeDasharray={`${(Math.PI * r * (1 - p))} ${Math.PI * r}`}
          transform="rotate(-90 85 85)"
        />
        <circle cx={85} cy={85} r={38} fill="#fff" stroke="#3a0d08" strokeWidth={4} />
        <text x={85} y={92} textAnchor="middle" fontSize={34} fontWeight={900} fill="#1a0f08" fontFamily={fontFamily}>
          {val}
        </text>
        <text x={85} y={112} textAnchor="middle" fontSize={13} fontWeight={800} fill="#1a0f08" fontFamily={fontFamily}>
          {unit}
        </text>
        <circle cx={85} cy={85} r={r} fill="none" stroke="#3a0d08" strokeWidth={4} strokeDasharray={`2 ${c / 12 - 2}`} />
      </svg>
    </div>
  );
};

export const FollowPill: React.FC<{ f: number; from: number; to: number }> = ({ f, from, to }) => {
  if (f < from || f > to) return null;
  const inP = prog(f, from, from + 10, outBack);
  const op = 1 - prog(f, to - 8, to);
  const click = from + 26;
  const done = f >= click;
  const cur = prog(f, from + 10, click - 2);
  const press = f >= click && f < click + 5 ? 0.9 : 1;
  const t = f - click;
  return (
    <div style={{ position: "absolute", top: 470, left: 0, width: 1080, display: "flex", justifyContent: "center", opacity: op, fontFamily }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, transform: `scale(${inP})` }}>
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: 42,
            background: "radial-gradient(circle at 40% 35%, #f4b45a, #b86a22)",
            border: "5px solid #fff",
            boxShadow: "0 6px 16px rgba(0,0,0,.5)",
          }}
        />
        <div
          style={{
            position: "relative",
            padding: "18px 34px",
            borderRadius: 50,
            background: done ? "#ffffff" : "#ff4f3c",
            color: done ? "#1a1a1a" : "#fff",
            fontSize: 40,
            fontWeight: 900,
            transform: `scale(${press})`,
            boxShadow: "0 8px 0 rgba(0,0,0,.35)",
          }}
        >
          {done ? "FOLLOWING ✓" : "FOLLOW"}
          {t >= 0 &&
            t < 30 &&
            Array.from({ length: 24 }).map((_, i) => {
              const a = rand(i + 3) * Math.PI * 2;
              const d = (1 - Math.exp(-t / 6)) * (80 + rand(i) * 110);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: 14,
                    height: 8,
                    background: ["#ffb43c", "#ff4f3c", "#8fd8ff", "#9fe870", "#fff"][i % 5],
                    transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + t * t * 0.08}px) rotate(${t * 20 + i * 40}deg)`,
                    opacity: 1 - t / 30,
                  }}
                />
              );
            })}
          {f < click + 12 && (
            <div
              style={{
                position: "absolute",
                left: 120 + 160 * (1 - cur),
                top: 40 + 120 * (1 - cur),
                width: 64,
                height: 64,
                borderRadius: 32,
                border: "6px solid #fff",
                background: "rgba(255,255,255,0.35)",
                transform: `scale(${f >= click ? 0.7 : 1})`,
                boxShadow: "0 3px 8px rgba(0,0,0,.6)",
              }}
            >
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/** speedometer-style dial */
export const Gauge: React.FC<{ f: number; from: number; to: number; value: number; max: number; unit: string; x: number; y: number }> = ({
  f,
  from,
  to,
  value,
  max,
  unit,
  x,
  y,
}) => {
  if (f < from - 2 || f > to + 12) return null;
  const op = prog(f, from - 2, from + 6) * (1 - prog(f, to + 2, to + 12));
  const sc = 0.6 + 0.4 * prog(f, from - 2, from + 8, outBack);
  const a = (-210 + 240 * Math.min(1, value / max)) * (Math.PI / 180);
  return (
    <div style={{ position: "absolute", left: x - 95, top: y - 95, width: 190, height: 190, opacity: op, transform: `scale(${sc})`, fontFamily }}>
      <svg width={190} height={190} style={{ overflow: "visible", filter: "drop-shadow(0 8px 10px rgba(0,0,0,.6))" }}>
        <circle cx={95} cy={95} r={92} fill="#e9e6e2" stroke="#120a05" strokeWidth={4} />
        <circle cx={95} cy={95} r={82} fill="#15181d" />
        {Array.from({ length: 13 }).map((_, i) => {
          const t = ((-210 + 20 * i) * Math.PI) / 180;
          return (
            <line key={i} x1={95 + Math.cos(t) * 64} y1={95 + Math.sin(t) * 64} x2={95 + Math.cos(t) * 76} y2={95 + Math.sin(t) * 76} stroke={i > 10 ? "#ff5a4a" : "#f5e6c8"} strokeWidth={i % 2 ? 2 : 4} />
          );
        })}
        <line x1={95} y1={95} x2={95 + Math.cos(a) * 66} y2={95 + Math.sin(a) * 66} stroke="#ffb43c" strokeWidth={6} strokeLinecap="round" />
        <circle cx={95} cy={95} r={10} fill="#ffb43c" />
        <text x={95} y={140} textAnchor="middle" fontSize={30} fontWeight={900} fill="#fff" fontFamily={fontFamily}>
          {Math.round(value)}
        </text>
        <text x={95} y={160} textAnchor="middle" fontSize={14} fontWeight={800} fill="#ffb43c" fontFamily={fontFamily}>
          {unit}
        </text>
      </svg>
    </div>
  );
};
