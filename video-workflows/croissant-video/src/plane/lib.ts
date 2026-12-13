import { lerp, prog, rand } from "../lib";

export const P_DURATION = 1770;
/** old (v1) timeline frame = new frame − OFF, for the roll/tunnel/cruise acts */
export const OFF = 690;
export const RUNWAY_Y = 1260; // runway surface (screen y)
export const ST = { runway: 0, tunnel: 1080, sky: 2160 };

const MOVES = [
  { s: 265, e: 300, to: ST.tunnel },
  { s: 800, e: 830, to: ST.sky },
  { s: 990, e: 1035, to: ST.runway },
];

export const pCamX = (f: number) => {
  let x: number = ST.runway;
  for (const m of MOVES) {
    if (f >= m.e) {
      x = m.to;
      continue;
    }
    if (f > m.s) return lerp(prog(f, m.s, m.e), x, m.to);
    return x;
  }
  return x;
};

/* ------------- take-off roll: v grows linearly, lift ∝ v² ------------- */
export const V0 = 40;
export const VR = 300; // rotation speed, km/h
export const ROLL_END = 200;

export const speedAt = (f: number) => (f <= 0 ? V0 : f >= ROLL_END ? VR : V0 + ((VR - V0) * f) / ROLL_END);
export const WEIGHT_T = 350;
export const liftAt = (f: number) => WEIGHT_T * Math.pow(speedAt(f) / VR, 2);

const PX = 0.35; // px per frame per km/h
// distance travelled (px). Negative frames = loop pre-roll at V0.
export const distAt = (f: number) => {
  if (f <= 0) return PX * V0 * f;
  const t = Math.min(f, ROLL_END);
  let d = PX * (V0 * t + ((VR - V0) / ROLL_END) * 0.5 * t * t);
  if (f > ROLL_END) d += PX * VR * (f - ROLL_END);
  return d;
};

export const P_IMPACTS = [200, 470, 515, 565, 640];

export const pShake = (f: number) => {
  let x = 0;
  let y = 0;
  for (const i of P_IMPACTS) {
    const t = f - i;
    if (t < 0 || t > 12) continue;
    const a = 7 * Math.exp(-t / 3);
    x += a * Math.sin(t * 2.7);
    y += a * Math.cos(t * 3.1);
  }
  // runway rumble, grows with speed
  if (f < ROLL_END) {
    const a = 2.2 * (speedAt(f) / VR);
    y += a * (rand(f) - 0.5) * 2;
  }
  return { x, y };
};
