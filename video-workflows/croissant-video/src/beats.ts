// The beat sheet is the single source of truth for captions.
// from/to are frames at 30 fps. accent = colour of the payoff line.
export type Beat = {
  from: number;
  to: number;
  setup: string;
  payoff: string;
  accent?: string;
  hook?: boolean;
  sub?: string; // third line on hook beats
  payoffSize?: number;
};

const GOLD = "#ffb43c";
const ICE = "#8fd8ff";

export const BEATS: Beat[] = [
  { from: 0, to: 100, setup: "MAKING A", payoff: "CROISSANT", hook: true, sub: "FROM ONE BLOCK OF BUTTER" },
  { from: 100, to: 170, setup: "ROLL IT LONG,", payoff: "FOLD IN THIRDS!" },
  { from: 170, to: 305, setup: "EVERY FOLD:", payoff: "×3 THE LAYERS" },
  { from: 305, to: 425, setup: "INTO THE FRIDGE:", payoff: "REST 30 MIN", accent: ICE },
  { from: 425, to: 520, setup: "SEEN FROM ABOVE:", payoff: "CUT TRIANGLES" },
  { from: 520, to: 610, setup: "ROLL IT UP", payoff: "FROM THE BASE" },
  { from: 610, to: 680, setup: "PROOF 2 HOURS:", payoff: "IT DOUBLES" },
  { from: 680, to: 750, setup: "INTO THE OVEN:", payoff: "200°C" },
  { from: 750, to: 822, setup: "STEAM PUFFS", payoff: "THE LAYERS APART" },
  { from: 825, to: 920, setup: "SLICE IT OPEN:", payoff: "THE HONEYCOMB!" },
  { from: 920, to: 995, setup: "3 DAYS OF WORK.", payoff: "WORTH IT?", accent: GOLD },
  // loop: hook fades back in so the last frame matches frame 0
  { from: 1045, to: 1200, setup: "MAKING A", payoff: "CROISSANT", hook: true, sub: "FROM ONE BLOCK OF BUTTER" },
].map((b) => ({ accent: GOLD, ...b }));
