import React from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, Easing } from "remotion";
import { BENCH_Y, CX, H, W, STATION, camX, lerp, prog, shake, out, outBack, zoomAt } from "./lib";
import { Defs, World } from "./World";
import { CYCLES, Croissant, Honeycomb, Knife, RollerRig, SideDough, TopView } from "./Dough";
import { Burst, Emitter, GodRays, Grain, Sparkles, Streaks } from "./Fx";
import { Captions, Counter, FollowPill, Timer } from "./Ui";

/* ---------------- counter model ---------------- */
const STEPS = CYCLES.map((c) => ({ at: c.fr[1], from: c.n, to: c.n * 3 }));

const counterState = (f: number) => {
  // temperature mode while baking
  if (f >= 680 && f < 822) {
    const v = Math.round(lerp(prog(f, 715, 760, (t) => t), 20, 200));
    const pop = f >= 760 && f < 772 ? Math.sin(((f - 760) / 12) * Math.PI) : 0;
    return { value: v, label: "°C", pop, badge: 0, badgeText: "", burstT: f - 760 };
  }
  let v = 1;
  let pop = 0;
  let badge = 0;
  let burstT = -1;
  for (const s of STEPS) {
    if (f >= s.at) {
      v = Math.round(lerp(prog(f, s.at, s.at + 8, (t) => t), s.from, s.to));
      const t = f - s.at;
      if (t < 14) pop = Math.sin((t / 14) * Math.PI);
      if (t < 24) badge = 1 - t / 24;
      burstT = t;
    }
  }
  if (f >= 1000) v = 1;
  return { value: v, label: v === 1 ? "BUTTER LAYER" : "BUTTER LAYERS", pop, badge, badgeText: "×3", burstT };
};

const counterOpacity = (f: number) => {
  const flip = (c: number) => 1 - Math.max(0, 1 - Math.abs(f - c) / 6);
  if (f >= 1040) return prog(f, 1040, 1060);
  if (f >= 920) return 1 - prog(f, 920, 932);
  return Math.min(flip(680), flip(822));
};

/* ---------------- croissant model (frames 588 → 1040) ---------------- */
const croissantState = (f: number) => {
  let x = CX;
  let y = BENCH_Y;
  let s = 1;
  let op = 1;
  if (f < 588) return null;
  if (f < 602) {
    const p = prog(f, 588, 602, outBack);
    y = 815;
    s = lerp(p, 0.6, 1.1);
    op = prog(f, 588, 594);
  } else if (f < 618) {
    const p = prog(f, 602, 618, Easing.in(Easing.quad));
    y = lerp(p, 815, BENCH_Y);
    s = lerp(p, 1.1, 1);
  }
  const proof = prog(f, 620, 672);
  s *= 1 + 0.3 * proof;
  if (f >= 618 && f < 630) s *= 1 + 0.08 * Math.sin(((f - 618) / 12) * Math.PI);
  const toOven = prog(f, 680, 710);
  y -= 70 * Math.sin(Math.PI * toOven);
  y = lerp(toOven, y, 1255);
  s *= 1 + (0.3 / 1.3) * prog(f, 750, 800);
  const toTable = prog(f, 820, 850);
  y -= 80 * Math.sin(Math.PI * toTable);
  y = lerp(toTable, y, BENCH_Y - 26);
  s *= 0.8;
  const bake = prog(f, 720, 800);
  const puff = prog(f, 740, 800);
  return { x, y, s, op, bake, puff };
};

export const CroissantVideo: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camX(f);
  const speed = Math.abs(camX(f + 1) - cam);
  const sh = shake(f);
  const heat = prog(f, 700, 760) * (1 - prog(f, 830, 860));
  const temp = 20 + 180 * prog(f, 715, 760, (t) => t);

  const cs = croissantState(f);
  // objects attached to the table station slide away with the world during the closing whip-pan
  const tableOff = f >= 995 ? STATION.table - cam : 0;

  const split = prog(f, 872, 892, out);
  const knifeDown = prog(f, 852, 870, Easing.in(Easing.cubic));
  const knifeUp = prog(f, 876, 890);
  const medal = prog(f, 880, 902, outBack) * (1 - prog(f, 918, 930));
  const hero = prog(f, 922, 945, out);
  const halvesOp = 1 - prog(f, 918, 930);

  const counter = counterState(f);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0e0a07" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
        <Defs />
        <filter id="whip" x="-10%" y="0" width="120%" height="100%">
          <feGaussianBlur stdDeviation={`${Math.min(40, speed * 0.35)} 0`} />
        </filter>
        <g transform={`translate(${sh.x} ${sh.y}) translate(${CX} ${BENCH_Y}) scale(${zoomAt(f)}) translate(${-CX} ${-BENCH_Y})`}>
          <g filter={speed > 4 ? "url(#whip)" : undefined}>
            <g transform={`translate(${-cam} 0)`}>
              <World f={f} heat={heat} temp={temp} />
              <g transform={`translate(${STATION.bench} 0)`}>
                <RollerRig f={f} />
              </g>
            </g>
            {/* loop pre-roll lives on the bench and scrolls in with the world */}
            {f >= 990 && (
              <g transform={`translate(${STATION.bench - cam} 0)`}>
                <SideDough f={f} />
              </g>
            )}
          </g>

          {f < 450 && <SideDough f={f} />}
          <TopView f={f} />

          {/* croissant */}
          {cs && f < 995 + 45 && (
            <g transform={`translate(${tableOff} 0)`}>
              <GodRays f={f} x={CX} y={1060} op={hero} />
              {f < 872 && (
                <g opacity={cs.op} transform={`translate(${cs.x} ${cs.y}) scale(${cs.s})`}>
                  <Croissant bake={cs.bake} puff={cs.puff} />
                </g>
              )}
              {f >= 872 && halvesOp > 0 && (
                <g opacity={halvesOp}>
                  <g transform={`translate(${cs.x - 110 * split} ${cs.y}) rotate(${-8 * split}) scale(${cs.s})`}>
                    <Croissant bake={1} puff={1} half="left" />
                  </g>
                  <g transform={`translate(${cs.x + 110 * split} ${cs.y}) rotate(${8 * split}) scale(${cs.s})`}>
                    <Croissant bake={1} puff={1} half="right" />
                  </g>
                </g>
              )}
              {f >= 850 && f < 892 && <Knife x={CX} y={lerp(knifeDown, 560, 1195) - 600 * knifeUp} />}
              {medal > 0 && (
                <g transform={`translate(${CX} 900) scale(${medal * 0.85})`}>
                  <Honeycomb />
                </g>
              )}
              {hero > 0 && (
                <g opacity={hero} transform={`translate(${CX} ${lerp(hero, 1150, 1120) + 14 * Math.sin(f / 9)}) rotate(${4 * Math.sin(f / 14)}) scale(${lerp(hero, 1.3, 1.75)})`}>
                  <Croissant bake={1} puff={1} glow />
                </g>
              )}
              <Sparkles f={f} from={930} to={1000} x={CX} y={1060} r={260} />
              <Streaks f={f} at={872} x={CX} y={BENCH_Y - 80} count={26} seed={3} />
              <Burst f={f} at={872} x={CX} y={BENCH_Y - 90} count={30} color="#d9923d" speed={10} gravity={0.6} life={40} size={9} spread={Math.PI * 1.4} seed={9} />
            </g>
          )}

          {/* flour, frost, steam */}
          <Burst f={f} at={14} x={CX} y={BENCH_Y - 70} count={26} seed={1} />
          <Burst f={f} at={40} x={465} y={BENCH_Y - 110} seed={2} count={14} />
          <Burst f={f} at={48} x={615} y={BENCH_Y - 110} seed={3} count={14} />
          {CYCLES.map((c, i) => (
            <React.Fragment key={i}>
              <Burst f={f} at={c.rs} x={CX - 150} y={BENCH_Y - 60} seed={10 + i} count={10} />
              <Burst f={f} at={c.fl[1]} x={465} y={BENCH_Y - 60} seed={20 + i} count={14} />
              <Burst f={f} at={c.fr[1]} x={615} y={BENCH_Y - 100} seed={30 + i} count={18} />
            </React.Fragment>
          ))}
          {[460, 470, 480, 490].map((a, i) => (
            <Burst key={a} f={f} at={a} x={200 + i * 200} y={1080} seed={40 + i} count={8} size={9} />
          ))}
          <Burst f={f} at={618} x={CX} y={BENCH_Y - 20} seed={50} count={22} />
          <Emitter f={f} from={330} to={400} every={2} x={540} y={1000} jitterX={420} vx={-1.5} vy={-1.2} life={45} size={6} color="#e6f7ff" />
          <Emitter f={f} from={735} to={822} every={3} x={540} y={1180} jitterX={300} vy={-4} life={50} size={30} color="#ffffff" seed={77} blur />
        </g>
      </svg>

      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)" }} />
      <Grain f={f} />
      <Timer f={f} from={340} to={395} start={30} unit="MIN" x={880} y={640} />
      <Timer f={f} from={620} to={672} start={120} unit="MIN" x={880} y={640} />
      <FollowPill f={f} from={345} to={420} />
      <Counter {...counter} op={counterOpacity(f)} />
      <Captions f={f} />
      <Html5Audio src={staticFile("soundtrack.wav")} />
    </AbsoluteFill>
  );
};
