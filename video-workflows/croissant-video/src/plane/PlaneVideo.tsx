import React from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame } from "remotion";
import { H, W, lerp, prog, outBack } from "../lib";
import { Defs } from "../World";
import { Burst, GodRays, Grain, Sparkles, Streaks } from "../Fx";
import { Captions, Counter, FollowPill, Gauge } from "../Ui";
import { PLANE_BEATS } from "./beats";
import { Arrow, Jet, JetDefs } from "./Jet";
import { Runway, SceneDefs, Sky, Trails, Tunnel } from "./Scenes";
import { RUNWAY_Y, ROLL_END, ST, V0, VR, distAt, liftAt, pCamX, pShake, speedAt } from "./lib";

const JET_Y = RUNWAY_Y - 176 * 0.95;

/* ------------------------------ counter model ------------------------------ */
const counter = (f: number) => {
  const base = { pop: 0, badge: 0, badgeText: "", burstT: -1, danger: false, prefix: "" };
  if (f < 280 || f >= 1000) {
    const g = f >= 1000 ? 0 : f;
    const v = Math.round(liftAt(g));
    const t = f - ROLL_END;
    return {
      ...base,
      value: v,
      label: "TONNES OF LIFT · NEED 400",
      pop: t >= 0 && t < 14 ? Math.sin((t / 14) * Math.PI) : 0,
      burstT: f < 1000 ? t : -1,
    };
  }
  if (f < 490) {
    const v = Math.round(350 * prog(f, 335, 372, (x) => x));
    return { ...base, value: v, prefix: "≈", label: "TONNES OF AIR THROWN DOWN / SECOND", burstT: f - 372, pop: f >= 372 && f < 384 ? Math.sin(((f - 372) / 12) * Math.PI) : 0 };
  }
  if (f < 600) {
    let v = 1;
    let pop = 0;
    let badge = 0;
    let burstT = -1;
    for (const [at, from, to] of [
      [515, 1, 4],
      [565, 4, 16],
    ]) {
      if (f >= at) {
        v = Math.round(lerp(prog(f, at, at + 8, (x) => x), from, to));
        const t = f - at;
        if (t < 14) pop = Math.sin((t / 14) * Math.PI);
        if (t < 24) badge = 1 - t / 24;
        burstT = t;
      }
    }
    return { ...base, value: v, prefix: "×", label: "THE LIFT", pop, badge, badgeText: "×4", burstT };
  }
  if (f < 815) {
    let v = 100;
    if (f < 630) v = lerp(prog(f, 605, 628), 100, 130);
    else if (f < 725) v = lerp(prog(f, 630, 650), 130, 38);
    else v = lerp(prog(f, 725, 760), 38, 100);
    const danger = f >= 632 && f < 748;
    return { ...base, value: Math.round(v), label: danger ? "% LIFT · STALLING" : "% LIFT", danger, burstT: f >= 760 ? f - 760 : -1 };
  }
  const v = Math.round(lerp(prog(f, 835, 880), VR, 900));
  return { ...base, value: v, label: "KM/H AT 35,000 FT", burstT: f - 880, pop: f >= 880 && f < 892 ? Math.sin(((f - 880) / 12) * Math.PI) : 0 };
};

const counterOpacity = (f: number) => {
  const dip = (c: number) => 1 - Math.max(0, 1 - Math.abs(f - c) / 6);
  if (f >= 1040) return prog(f, 1040, 1056);
  if (f >= 900) return 1 - prog(f, 900, 912);
  return Math.min(dip(280), dip(490), dip(600), dip(815));
};

/* ------------------------------ tunnel model ------------------------------ */
const flow = (f: number) => {
  const alpha = 6 + 16 * prog(f, 605, 640) - 14 * prog(f, 720, 745);
  const flap = 30 * prog(f, 735, 760);
  const sep = prog(f, 628, 650) * (1 - prog(f, 722, 748));
  let wind = 1;
  if (f >= 490 && f < 600) wind = 1 + 0.6 * prog(f, 512, 520) + 0.8 * prog(f, 562, 570);
  if (f >= 600) wind = 1.4;
  return { alpha, flap, sep, wind, f };
};

const liftLen = (f: number) => {
  if (f < 380) return 0;
  if (f < 490) return 120 * prog(f, 380, 392, outBack);
  if (f < 600) return lerp(prog(f, 490, 498), 120, 30) + 90 * prog(f, 515, 523, outBack) + 360 * prog(f, 565, 573, outBack);
  const c = counter(f);
  return 150 * (c.value / 100) * (1 - prog(f, 795, 805)) + lerp(prog(f, 600, 610), 330, 0);
};

export const PlaneVideo: React.FC = () => {
  const f = useCurrentFrame();
  const cam = pCamX(f);
  const speed = Math.abs(pCamX(f + 1) - cam);
  const sh = pShake(f);

  // runway state (frozen after we leave; loop pre-roll uses negative frames)
  const rf = f >= 990 ? f - 1080 : Math.min(f, 300);
  const dist = distAt(rf);
  const rSpeed = f >= 990 ? V0 : speedAt(rf);

  // jet on the runway
  const rot = -9 * prog(f, ROLL_END, ROLL_END + 15) - 3 * prog(f, 215, 260);
  const tc = Math.max(0, f - 215);
  const climbX = f >= 990 ? 0 : 2.5 * tc;
  const climbY = f >= 990 ? 0 : -(0.39 * tc * tc + 3 * tc);
  const gear = f >= 990 ? 1 : 1 - prog(f, 225, 245);
  const showRunwayJet = f < 300 || f >= 990;

  const lift = liftAt(Math.min(f, ROLL_END));
  const arrowsOp = f >= 990 ? prog(f, 1045, 1060) : 1 - prog(f, 205, 222);

  const c = counter(f);
  const s = flow(f);
  const hero = prog(f, 900, 925);

  return (
    <AbsoluteFill style={{ backgroundColor: "#020308" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
        <Defs />
        <JetDefs />
        <SceneDefs />
        <filter id="whipP" x="-10%" y="0" width="120%" height="100%">
          <feGaussianBlur stdDeviation={`${Math.min(40, speed * 0.35)} 0`} />
        </filter>
        <g transform={`translate(${sh.x} ${sh.y})`} filter={speed > 4 ? "url(#whipP)" : undefined}>
          {/* ---------------- runway ---------------- */}
          <g transform={`translate(${ST.runway - cam} 0)`}>
            <Runway dist={dist} speed={rSpeed} />
            {showRunwayJet && (
              <g transform={`translate(${540 + climbX} ${JET_Y + climbY}) scale(0.95) rotate(${rot} -67 176)`}>
                <Jet f={f} gear={gear} landingLight={1 - prog(f, 225, 245)} exhaust={rSpeed / VR} />
              </g>
            )}
            <Arrow x={470} y={JET_Y + 60} len={190} color="#ff5a4a" label="WEIGHT" op={arrowsOp} />
            <Arrow x={610} y={JET_Y - 50} len={260 * (f >= 990 ? liftAt(0) / 400 : lift / 400)} up color="#ffb43c" label="LIFT" op={arrowsOp} />
            <Burst f={f} at={ROLL_END} x={480} y={RUNWAY_Y - 10} count={26} seed={4} color="#9aa3ad" speed={8} gravity={-0.03} life={40} size={16} />
          </g>

          {/* ---------------- wind tunnel ---------------- */}
          {f > 240 && f < 840 && (
            <g transform={`translate(${ST.tunnel - cam} 0)`}>
              <Tunnel
                s={s}
                liftLen={liftLen(f)}
                downOp={prog(f, 338, 350) * (1 - prog(f, 418, 428))}
                lamp={f >= 630 && f < 722 && f % 10 < 6}
                race={{ top: prog(f, 428, 450, (x) => x), bot: prog(f, 428, 468, (x) => x), op: prog(f, 424, 430) * (1 - prog(f, 482, 490)) }}
                busted={prog(f, 469, 477, outBack) * (1 - prog(f, 484, 490))}
              />
              <Streaks f={f} at={450} x={800} y={1000} count={16} seed={7} />
              <Streaks f={f} at={515} x={540} y={830} count={18} seed={8} />
              <Streaks f={f} at={565} x={540} y={540} count={24} seed={9} />
              <Streaks f={f} at={632} x={700} y={930} count={20} seed={10} color="#ff7a5a" />
            </g>
          )}

          {/* ---------------- cruise ---------------- */}
          {f > 790 && (
            <g transform={`translate(${ST.sky - cam} 0)`}>
              <Sky f={f} />
              <GodRays f={f} x={760} y={680} op={hero * 0.8} />
              <g transform={`translate(${540} ${1010 + 12 * Math.sin(f / 20)}) scale(${0.82 + 0.1 * hero}) rotate(${-1 + 1.5 * Math.sin(f / 30)})`}>
                <Trails f={f} op={prog(f, 828, 850)} />
                <Jet f={f} gear={0} exhaust={1} />
              </g>
              <Sparkles f={f} from={905} to={990} x={600} y={900} r={420} />
            </g>
          )}
        </g>
      </svg>

      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)" }} />
      <Grain f={f} />
      <Gauge f={f} from={-10} to={205} value={f >= 990 ? V0 : speedAt(f)} max={320} unit="KM/H" x={160} y={620} />
      <Gauge f={f} from={1045} to={1200} value={V0} max={320} unit="KM/H" x={160} y={620} />
      <Gauge f={f} from={492} to={598} value={100 * (1 + prog(f, 512, 520) + 2 * prog(f, 562, 570))} max={450} unit="WIND KM/H" x={160} y={620} />
      <Gauge f={f} from={832} to={898} value={lerp(prog(f, 835, 880), VR, 900)} max={1000} unit="KM/H" x={160} y={620} />
      <FollowPill f={f} from={268} to={336} />
      <Counter {...c} op={counterOpacity(f)} />
      <Captions f={f} beats={PLANE_BEATS} />
      <Html5Audio src={staticFile("plane-soundtrack.wav")} />
    </AbsoluteFill>
  );
};
