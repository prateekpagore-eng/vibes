import React from "react";
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { BEATS } from "./beats";
import { outBack, prog, rand } from "./lib";

export const fontFamily = "Montserrat";
// Montserrat variable font (OFL), bundled locally so renders work offline
loadFont({ family: fontFamily, url: staticFile("montserrat-latin.woff2"), weight: "100 900" });

const stroke = (px: number, c = "#1a0f08"): React.CSSProperties => ({
  WebkitTextStroke: `${px}px ${c}`,
  paintOrder: "stroke fill",
  textShadow: `0 6px 0 ${c}, 0 10px 24px rgba(0,0,0,0.6)`,
});

export const Captions: React.FC<{ f: number }> = ({ f }) => {
  return (
    <>
      {BEATS.map((b, i) => {
        if (f < b.from || f >= b.to) return null;
        const inP = prog(f, b.from, b.from + 9, outBack);
        const outP = 1 - prog(f, b.to - 7, b.to);
        const op = Math.min(prog(f, b.from, b.from + 5), outP);
        const scale = 0.8 + 0.2 * inP;
        // the first beat is visible at full strength on frame 0 (loop point)
        const isStart = b.from === 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: b.hook ? 200 : 250,
              left: 0,
              width: 1080,
              textAlign: "center",
              fontFamily,
              fontWeight: 900,
              opacity: isStart ? outP : op,
              transform: `scale(${isStart ? 1 : scale})`,
              lineHeight: 1.02,
            }}
          >
            <div style={{ fontSize: b.hook ? 62 : 66, color: "#fff", ...stroke(14) }}>{b.setup}</div>
            <div
              style={{
                fontSize: b.hook ? 138 : 74,
                color: b.accent,
                marginTop: b.hook ? 0 : 6,
                letterSpacing: b.hook ? 2 : 0,
                ...stroke(b.hook ? 20 : 14),
              }}
            >
              {b.payoff}
            </div>
            {b.hook && <div style={{ fontSize: 50, color: "#fff", ...stroke(12) }}>FROM ONE BLOCK OF BUTTER</div>}
          </div>
        );
      })}
    </>
  );
};

export const Counter: React.FC<{ value: number; label: string; pop: number; op: number; badge: number; badgeText: string }> = ({
  value,
  label,
  pop,
  op,
  badge,
  badgeText,
}) => (
  <div style={{ position: "absolute", top: 1345, left: 0, width: 1080, textAlign: "center", fontFamily, opacity: op }}>
    <div
      style={{
        position: "absolute",
        left: 290,
        top: -70,
        width: 500,
        height: 300,
        background: "radial-gradient(closest-side, rgba(255,150,40,0.35), rgba(255,150,40,0))",
      }}
    />
    <div
      style={{
        position: "relative",
        fontSize: 132,
        fontWeight: 900,
        color: "#ffb43c",
        transform: `scale(${1 + 0.28 * pop})`,
        ...stroke(14, "#3a1a05"),
        textShadow: "0 0 30px rgba(255,160,40,0.7), 0 8px 0 #3a1a05",
      }}
    >
      {value.toLocaleString("en-US")}
      {badge > 0 && (
        <span
          style={{
            position: "absolute",
            marginLeft: 18,
            marginTop: -6,
            fontSize: 54,
            color: "#fff",
            opacity: Math.min(1, badge * 3),
            transform: `translateY(${-30 * (1 - badge)}px)`,
            display: "inline-block",
          }}
        >
          {badgeText}
        </span>
      )}
    </div>
    <div style={{ position: "relative", fontSize: 36, fontWeight: 800, letterSpacing: 4, color: "#f5e6c8", marginTop: 4, ...stroke(8, "#2a1608") }}>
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
      <svg width={170} height={170}>
        <circle cx={85} cy={85} r={80} fill="#b3261e" stroke="#3a0d08" strokeWidth={6} />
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
