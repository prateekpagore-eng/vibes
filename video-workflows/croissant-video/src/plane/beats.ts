import { Beat } from "../beats";

const GOLD = "#ffb43c";
const ICE = "#8fd8ff";
const RED = "#ff5a4a";

const hook: Omit<Beat, "from" | "to"> = {
  setup: "HOW DOES A",
  payoff: "400-TONNE JET",
  payoffSize: 108,
  sub: "STAY IN THE AIR?",
  hook: true,
};

export const PLANE_BEATS: Beat[] = [
  { from: 0, to: 95, ...hook },
  { from: 95, to: 200, setup: "FASTER AIR,", payoff: "MORE LIFT" },
  { from: 200, to: 262, setup: "LIFT BEATS WEIGHT:", payoff: "LIFT-OFF!" },
  { from: 262, to: 330, setup: "INSIDE THE WING:", payoff: "A WIND TUNNEL", accent: ICE },
  { from: 330, to: 380, setup: "THE WING THROWS", payoff: "AIR DOWNWARD", accent: ICE },
  { from: 380, to: 420, setup: "AIR PUSHES BACK:", payoff: "THE WING GOES UP!" },
  { from: 420, to: 490, setup: "MYTH: AIR “MEETS UP”", payoff: "TOP AIR ARRIVES FIRST!", accent: RED, payoffSize: 62 },
  { from: 490, to: 600, setup: "DOUBLE THE SPEED:", payoff: "×4 THE LIFT" },
  { from: 600, to: 722, setup: "TILT TOO FAR:", payoff: "STALL!", accent: RED },
  { from: 722, to: 800, setup: "NOSE DOWN, FLAPS OUT:", payoff: "THE AIR HOLDS ON" },
  { from: 800, to: 900, setup: "35,000 FT: THIN AIR,", payoff: "SO IT FLIES AT 900 KM/H", payoffSize: 60 },
  { from: 900, to: 990, setup: "400 TONNES,", payoff: "HELD UP BY AIR." },
  { from: 1045, to: 1200, ...hook },
].map((b) => ({ accent: GOLD, ...b }));
