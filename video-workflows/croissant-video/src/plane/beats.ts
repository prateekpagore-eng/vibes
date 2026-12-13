import { Beat } from "../beats";

const GOLD = "#ffb43c";
const ICE = "#8fd8ff";
const RED = "#ff5a4a";

const hook: Omit<Beat, "from" | "to"> = {
  setup: "HOW DOES A",
  payoff: "350-TONNE JET",
  payoffSize: 108,
  sub: "STAY IN THE AIR?",
  hook: true,
};

export const PLANE_BEATS: Beat[] = [
  { from: 0, to: 112, ...hook },
  // act 1: thrust
  { from: 130, to: 200, setup: "STEP 1: THRUST.", payoff: "INSIDE THE ENGINE" },
  { from: 200, to: 290, setup: "SUCK:", payoff: "THE FAN GULPS AIR", accent: ICE },
  { from: 290, to: 370, setup: "SQUEEZE:", payoff: "40× THE PRESSURE" },
  { from: 370, to: 460, setup: "BANG:", payoff: "FUEL BURNS AT 1,500°C+", accent: RED, payoffSize: 64 },
  { from: 460, to: 550, setup: "BLOW:", payoff: "HOT GAS SPINS THE TURBINE", payoffSize: 58 },
  { from: 550, to: 660, setup: "90% OF THE AIR", payoff: "SKIPS THE FIRE!", accent: ICE },
  // act 2: speed → lift
  { from: 690, to: 890, setup: "THRUST BUILDS SPEED,", payoff: "SPEED BUILDS LIFT" },
  { from: 890, to: 952, setup: "LIFT BEATS WEIGHT:", payoff: "LIFT-OFF!" },
  // act 3: how the wing works
  { from: 952, to: 1020, setup: "HOW A WING WORKS:", payoff: "SLICE THROUGH IT", accent: ICE },
  { from: 1020, to: 1070, setup: "THE WING THROWS", payoff: "AIR DOWNWARD", accent: ICE },
  { from: 1070, to: 1110, setup: "AIR PUSHES BACK:", payoff: "THE WING GOES UP!" },
  { from: 1110, to: 1180, setup: "MYTH: AIR “MEETS UP”", payoff: "TOP AIR ARRIVES FIRST!", accent: RED, payoffSize: 62 },
  { from: 1180, to: 1290, setup: "DOUBLE THE SPEED:", payoff: "×4 THE LIFT" },
  { from: 1290, to: 1412, setup: "NOSE TOO HIGH:", payoff: "STALL!", accent: RED },
  { from: 1412, to: 1490, setup: "NOSE DOWN, FLAPS OUT:", payoff: "THE AIR HOLDS ON" },
  { from: 1490, to: 1590, setup: "35,000 FT: THIN AIR,", payoff: "SO IT CRUISES AT 900 KM/H", payoffSize: 58 },
  { from: 1590, to: 1680, setup: "350 TONNES,", payoff: "HELD UP BY AIR." },
  { from: 1735, to: 1900, ...hook },
].map((b) => ({ accent: GOLD, ...b }));
