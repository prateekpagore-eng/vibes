import React from "react";
import { AbsoluteFill, Easing, Html5Audio, staticFile, useCurrentFrame } from "remotion";
import { H, W, lerp, prog, out, outBack, rand } from "../lib";
import { Defs } from "../World";
import { Burst, GodRays, Grain, Sparkles, Streaks } from "../Fx";
import { Captions, Counter, FollowPill, Gauge } from "../Ui";
import { PLANE_BEATS } from "./beats";
import { Arrow, Jet, JetDefs } from "./Jet";
import { EngineCutaway, Stage } from "./Engine";
import { ContextPanel, Runway, SceneDefs, Sky, Trails, Tunnel } from "./Scenes";
import { OFF, ROLL_END, RUNWAY_Y, VR, WEIGHT_T, distAt, liftAt, speedAt } from "./lib";

const JET_Y = RUNWAY_Y - 176 * 0.95;
const C = { x: 540, y: 1000 };
const easeIn = Easing.in(Easing.cubic);

/* ------------------------- jet pose on the runway ------------------------- */
const jetPose = (f: number) => {
  const rolling = f >= OFF && f < 1680;
  const g = rolling ? f - OFF : -1;
  const rot = rolling ? -9 * prog(g, 200, 215) - 3 * prog(g, 215, 260) : 0;
  const climbY = rolling ? -260 * prog(g, 205, 300, out) : 0;
  const gear = rolling ? 1 - prog(g, 225, 245) : 1;
  const ground = rolling ? 420 * prog(g, 215, 320, inOutSoft) : 0;
  return { g, rot, climbY, gear, ground, rolling };
};
function inOutSoft(t: number) {
  return t * t * (3 - 2 * t);
}

/** screen position of a point in jet-local coords */
const jetToScreen = (px: number, py: number, rot: number, climbY: number) => {
  const a = (rot * Math.PI) / 180;
  const dx = px + 67;
  const dy = py - 176;
  const rx = dx * Math.cos(a) - dy * Math.sin(a) - 67;
  const ry = dx * Math.sin(a) + dy * Math.cos(a) + 176;
  return { x: 540 + rx * 0.95, y: JET_Y + climbY + ry * 0.95 };
};

const zoomTo = (p: { x: number; y: number }, z: number, k: number) => {
  // move point p towards the screen centre while scaling by z (k = progress 0..1)
  const tx = lerp(k, p.x, C.x);
  const ty = lerp(k, p.y, C.y);
  return `translate(${tx} ${ty}) scale(${z}) translate(${-p.x} ${-p.y})`;
};

/* ------------------------------ tunnel model (v1 timeline, g = f − OFF) ------------------------------ */
const flow = (g: number) => {
  const alpha = 6 + 16 * prog(g, 605, 640) - 14 * prog(g, 720, 745);
  const flap = 30 * prog(g, 735, 760);
  const sep = prog(g, 628, 650) * (1 - prog(g, 722, 748));
  let wind = 1;
  if (g >= 490 && g < 600) wind = 1 + 0.6 * prog(g, 512, 520) + 0.8 * prog(g, 562, 570);
  if (g >= 600) wind = 1.4;
  return { alpha, flap, sep, wind, f: g };
};

const liftPct = (g: number) => {
  if (g < 630) return lerp(prog(g, 605, 628), 100, 130);
  if (g < 725) return lerp(prog(g, 630, 650), 130, 38);
  return lerp(prog(g, 725, 760), 38, 100);
};

const liftLen = (g: number) => {
  if (g < 380) return 0;
  if (g < 490) return 120 * prog(g, 380, 392, outBack);
  if (g < 600) return lerp(prog(g, 490, 498), 120, 30) + 90 * prog(g, 515, 523, outBack) + 360 * prog(g, 565, 573, outBack);
  return 150 * (liftPct(g) / 100) * (1 - prog(g, 795, 805)) + lerp(prog(g, 600, 610), 330, 0);
};

/* ------------------------------ counter ------------------------------ */
type CS = { value: number; label: string; pop: number; badge: number; badgeText: string; burstT: number; danger: boolean; prefix: string };
const base: CS = { value: 0, label: "", pop: 0, badge: 0, badgeText: "", burstT: -1, danger: false, prefix: "" };
const popAt = (f: number, at: number) => (f >= at && f < at + 12 ? Math.sin(((f - at) / 12) * Math.PI) : 0);
const climb = (f: number, a: number, b: number, from: number, to: number) => Math.round(lerp(prog(f, a, b, (x) => x), from, to));

const counter = (f: number): CS => {
  const LIFT_LABEL = `TONNES OF LIFT · NEED ${WEIGHT_T}`;
  if (f < 200 || f >= 1680) return { ...base, value: 0, label: LIFT_LABEL };
  if (f < 290) return { ...base, prefix: "≈", value: climb(f, 205, 250, 0, 1600), label: "KG OF AIR IN, EVERY SECOND", pop: popAt(f, 250), burstT: f - 250 };
  if (f < 370) return { ...base, prefix: "×", value: climb(f, 295, 335, 1, 40), label: "THE PRESSURE", pop: popAt(f, 335), burstT: f - 335 };
  if (f < 460) return { ...base, value: climb(f, 375, 420, 20, 1500), label: "°C IN THE FLAME", pop: popAt(f, 420), burstT: f - 420, danger: true };
  if (f < 550) return { ...base, prefix: "≈", value: climb(f, 465, 510, 0, 10000), label: "RPM ON THE CORE SHAFT", pop: popAt(f, 510), burstT: f - 510 };
  if (f < OFF) return { ...base, prefix: "≈", value: climb(f, 560, 600, 0, 50), label: "TONNES OF PUSH · EACH ENGINE", pop: popAt(f, 600), burstT: f - 600 };
  const g = f - OFF;
  if (g < 330) {
    const t = g - ROLL_END;
    return { ...base, value: Math.round(liftAt(Math.min(g, ROLL_END))), label: LIFT_LABEL, pop: popAt(g, ROLL_END), burstT: t };
  }
  if (g < 490) return { ...base, prefix: "≈", value: climb(g, 335, 372, 0, 330), label: "TONNES OF AIR THROWN DOWN / SECOND", pop: popAt(g, 372), burstT: g - 372 };
  if (g < 600) {
    let v = 1;
    let pop = 0;
    let badge = 0;
    let burstT = -1;
    for (const [at, from, to] of [
      [515, 1, 4],
      [565, 4, 16],
    ]) {
      if (g >= at) {
        v = climb(g, at, at + 8, from, to);
        const t = g - at;
        pop = popAt(g, at) || pop;
        if (t < 24) badge = 1 - t / 24;
        burstT = t;
      }
    }
    return { ...base, prefix: "×", value: v, label: "THE LIFT", pop, badge, badgeText: "×4", burstT };
  }
  if (g < 815) {
    const danger = g >= 632 && g < 748;
    return { ...base, value: Math.round(liftPct(g)), label: danger ? "% LIFT · STALLING" : "% LIFT", danger, burstT: g >= 760 ? g - 760 : -1 };
  }
  return { ...base, value: climb(g, 835, 880, VR, 900), label: "KM/H AT 35,000 FT", pop: popAt(g, 880), burstT: g - 880 };
};

const counterOpacity = (f: number) => {
  const dip = (c: number) => 1 - Math.max(0, 1 - Math.abs(f - c) / 6);
  if (f >= 1735) return prog(f, 1735, 1750);
  if (f >= 1590) return 1 - prog(f, 1590, 1602);
  if (f >= 960 && f < 1030) return 1 - prog(f, 960, 970) + prog(f, 1020, 1030);
  if (f >= 112 && f < 200) return 1 - prog(f, 112, 122) + prog(f, 192, 200);
  return Math.min(dip(290), dip(370), dip(460), dip(550), dip(660), dip(OFF + 490), dip(OFF + 600), dip(OFF + 815));
};

const IMPACTS = [372, 600, OFF + 200, OFF + 470, OFF + 515, OFF + 565, OFF + 640];
const shake = (f: number) => {
  let x = 0;
  let y = 0;
  for (const i of IMPACTS) {
    const t = f - i;
    if (t < 0 || t > 12) continue;
    const a = 7 * Math.exp(-t / 3);
    x += a * Math.sin(t * 2.7);
    y += a * Math.cos(t * 3.1);
  }
  if (f >= OFF && f < OFF + ROLL_END) y += 2.2 * (speedAt(f - OFF) / VR) * (rand(f) - 0.5) * 2;
  return { x, y };
};

export const PlaneVideo: React.FC = () => {
  const f = useCurrentFrame();
  const sh = shake(f);
  const pose = jetPose(f);
  const g = f - OFF;

  // runway state
  const rolling = pose.rolling;
  const dist = rolling ? distAt(g) : 0;
  const rSpeed = rolling ? speedAt(g) : 0;
  const lift = rolling ? liftAt(Math.min(g, ROLL_END)) : 0;

  // engine zoom (in 95→130, out 660→690) and wing zoom (985→1018)
  const E = jetToScreen(60, 89, 0, 0);
  const zin = prog(f, 95, 130, easeIn);
  const zout = 1 - prog(f, 660, 690, out);
  const engineZoom = f < 400 ? zin : zout;
  const W0 = jetToScreen(-90, 45, pose.rot, pose.climbY);
  const wingZoom = prog(f, 985, 1018, easeIn);

  let runwayTf = "";
  if (engineZoom > 0 && f < OFF) runwayTf = zoomTo(E, 1 + 5 * engineZoom, engineZoom);
  else if (wingZoom > 0 && f < 1100) runwayTf = zoomTo(W0, 1 + 7 * wingZoom, wingZoom);
  const whip = prog(f, 1680, 1725);
  const runwayX = f >= 1680 ? -1080 * (1 - whip) : 0;
  const runwayOp = f < 400 ? 1 - prog(f, 118, 132) : f < 1100 ? prog(f, 662, 676) * (1 - prog(f, 1004, 1020)) : f >= 1680 ? 1 : 0;

  // engine layer
  const engOp = prog(f, 115, 132) * (1 - prog(f, 664, 678));
  const engScale = f < 400 ? lerp(prog(f, 112, 136, out), 0.3, 1) : lerp(prog(f, 660, 688, easeIn), 1, 0.3);
  const engK = f < 400 ? prog(f, 112, 136, out) : 1 - prog(f, 660, 688, easeIn);
  const stage: Stage = f >= 200 && f < 290 ? "fan" : f >= 290 && f < 370 ? "comp" : f >= 370 && f < 460 ? "comb" : f >= 460 && f < 550 ? "turb" : f >= 550 && f < 660 ? "bypass" : null;

  // tunnel + sky (v1 timeline)
  const s = flow(g);
  const toSky = prog(f, 1490, 1520);
  const tunnelOp = prog(f, 1004, 1020);
  const tunnelScale = lerp(prog(f, 1000, 1024, out), 0.55, 1);
  const hero = prog(g, 900, 925);

  const c = counter(f);
  const exhaust = f < OFF ? 0.3 + 0.2 * Math.sin(f / 3) : rSpeed / VR;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020308" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
        <Defs />
        <JetDefs />
        <SceneDefs />
        <g transform={`translate(${sh.x} ${sh.y})`}>
          {/* ================= RUNWAY ================= */}
          {runwayOp > 0 && (
            <g opacity={runwayOp} transform={`translate(${runwayX} 0) ${runwayTf}`}>
              <g transform={`translate(0 ${pose.ground})`}>
                <Runway dist={dist} speed={rSpeed} />
              </g>
              <g transform={`translate(540 ${JET_Y + pose.climbY}) scale(0.95) rotate(${pose.rot} -67 176)`}>
                <Jet f={f} gear={pose.gear} landingLight={1 - prog(g, 225, 245)} exhaust={exhaust} />
                {/* slice highlight on the wing */}
                <g opacity={prog(f, 952, 962) * (1 - prog(f, 1012, 1020))} filter="url(#glow)">
                  <path d="M70 25 L-150 25 L-250 66 L-120 66 Z" fill="#ffb43c" fillOpacity={0.25} stroke="#ffd27a" strokeWidth={6} />
                  {(() => {
                    const k = prog(f, 958, 984);
                    const x = lerp(k, 70, -250);
                    return <line x1={x + 20} y1={0} x2={x - 30} y2={95} stroke="#ffffff" strokeWidth={6} opacity={k > 0 && k < 1 ? 1 : 0} />;
                  })()}
                </g>
              </g>
              {!(f >= 112 && f < 690) && (
                <g transform={`translate(0 ${pose.ground})`}>
                  <Arrow x={470} y={JET_Y + 60} len={190} color="#ff5a4a" label="WEIGHT" op={rolling ? 1 - prog(g, 205, 222) : 1} />
                  <Arrow x={610} y={JET_Y - 50} len={260 * (lift / WEIGHT_T)} up color="#ffb43c" label="LIFT" op={rolling ? 1 - prog(g, 205, 222) : 1} />
                </g>
              )}
              <Burst f={f} at={OFF + ROLL_END} x={480} y={RUNWAY_Y - 10} count={26} seed={4} color="#9aa3ad" speed={8} gravity={-0.03} life={40} size={16} />
            </g>
          )}

          {/* ================= ENGINE CUTAWAY ================= */}
          {engOp > 0 && (
            <g opacity={engOp} transform={`translate(${lerp(engK, E.x, C.x)} ${lerp(engK, E.y, C.y)}) scale(${engScale}) translate(${-C.x} ${-C.y})`}>
              <EngineCutaway t={f - 110} spin={0.3 + 0.7 * prog(f, 120, 220)} stage={stage} fire={prog(f, 372, 384)} shaftGlow={prog(f, 470, 480) * (1 - prog(f, 545, 555))} bypassGlow={prog(f, 552, 565)} />
              <Streaks f={f} at={372} x={540} y={1000} count={22} seed={12} color="#ff9a4a" />
              <Streaks f={f} at={600} x={250} y={1000} count={22} seed={13} color="#8fd8ff" />
            </g>
          )}

          {/* ================= WIND TUNNEL ================= */}
          {f > 1000 && f < 1525 && (
            <g opacity={tunnelOp} transform={`translate(${-1080 * toSky} 0) translate(540 1000) scale(${tunnelScale}) translate(-540 -1000)`}>
              <Tunnel
                s={s}
                liftLen={liftLen(g)}
                downOp={prog(g, 338, 350) * (1 - prog(g, 418, 428))}
                lamp={g >= 630 && g < 722 && f % 10 < 6}
                race={{ top: prog(g, 428, 450, (x) => x), bot: prog(g, 428, 468, (x) => x), op: prog(g, 424, 430) * (1 - prog(g, 482, 490)) }}
                busted={prog(g, 469, 477, outBack) * (1 - prog(g, 484, 490))}
              />
              <ContextPanel f={f} alpha={s.alpha} flap={s.flap} sep={s.sep} op={prog(f, 1030, 1045) * (1 - prog(f, 1484, 1494))} />
              <Streaks f={g} at={450} x={280} y={1000} count={16} seed={7} />
              <Streaks f={g} at={515} x={540} y={830} count={18} seed={8} />
              <Streaks f={g} at={565} x={540} y={540} count={24} seed={9} />
              <Streaks f={g} at={632} x={380} y={930} count={20} seed={10} color="#ff7a5a" />
            </g>
          )}

          {/* ================= CRUISE ================= */}
          {f > 1488 && f < 1726 && (
            <g transform={`translate(${f >= 1680 ? 1080 * whip : 1080 * (1 - toSky)} 0)`}>
              <Sky f={g} />
              <GodRays f={g} x={760} y={680} op={hero * 0.8} />
              <g transform={`translate(540 ${1010 + 12 * Math.sin(g / 20)}) scale(${0.82 + 0.1 * hero}) rotate(${-1 + 1.5 * Math.sin(g / 30)})`}>
                <Trails f={g} op={prog(g, 828, 850)} />
                <Jet f={g} gear={0} exhaust={1} />
              </g>
              <Sparkles f={g} from={905} to={990} x={600} y={900} r={420} />
            </g>
          )}
        </g>
      </svg>

      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)" }} />
      <Grain f={f} />
      <Gauge f={f} from={-10} to={100} value={0} max={320} unit="KM/H" x={160} y={620} />
      <Gauge f={f} from={OFF} to={OFF + 205} value={rSpeed} max={320} unit="KM/H" x={160} y={620} />
      <Gauge f={f} from={1745} to={1900} value={0} max={320} unit="KM/H" x={160} y={620} />
      <Gauge f={f} from={OFF + 492} to={OFF + 598} value={100 * (1 + prog(g, 512, 520) + 2 * prog(g, 562, 570))} max={450} unit="WIND KM/H" x={160} y={560} />
      <Gauge f={f} from={OFF + 832} to={OFF + 898} value={lerp(prog(g, 835, 880), VR, 900)} max={1000} unit="KM/H" x={160} y={620} />
      <FollowPill f={f} from={470} to={540} />
      <Counter {...c} op={counterOpacity(f)} />
      <Captions f={f} beats={PLANE_BEATS} />
      <Html5Audio src={staticFile("plane-soundtrack.wav")} />
    </AbsoluteFill>
  );
};
