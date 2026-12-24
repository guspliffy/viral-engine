// Nobody touches her neck: THE FILM, shots 1-16 (SA). Set, people, light and movement of every shot; the board adds mood, grade, vignette, grain, captions. 24 Dec 2026.
export const HAS = [];
// seconds in the shot of every moment a sound belongs to. The drawing below uses the SAME constants (H(shot, x, name)).
export const HITS = {
  1: { letgo: 0.35, letgo2: 0.55, roll: 0.6, stop: 0.93, roll2: 1.12, land: 1.7 },                                   // the creak has two parts: roll, roll2; land = a small jerk
  2: { snatch: 0.02, head: 0.12, straight: 0.36, pull1: (x) => f0(x, 2, "B") + 0.22, pull2: (x) => f0(x, 2, "B") + 0.77, smile: 2.05, eyes: 2.62 },
  3: { reach: 0.02, catch: 0.45, turn: 0.7 },                                                                         // catch: everything stops; turn: all heads in one move
  4: { soft: 0.08, press: 1.45 },
  5: { thumb: 0.62, bow: 1.25, us: 1.95 },
  6: { lid: 0.12, stop: 0.8, finger1: 1.1, finger2: 1.42, finger3: 1.74, shut: 2.6, nail1: (x) => f0(x, 6, "B") + 0.2, nail2: (x) => f0(x, 6, "B") + 0.58, nail3: (x) => f0(x, 6, "B") + 0.96 },
  7: { hat: 0.18, step1: 0.42, step2: 0.82, step3: 1.22, step4: 1.62, step5: 2.02, step6: 2.42, lift: 2.72, smile: 2.95 },
  8: { open: 0.14, see: (x) => f0(x, 8, "B"), sink: 1.42, hand: 1.7, catch: 2.2 },                                   // see: the cut to the room (the clock stops)
  9: { step1: 0.5, land1: 0.86, step2: 1.42, land2: 2.12, rail: 2.2, jerk: 2.42 },                                    // step = the heel touches the board, land = the weight is on it; rail = the hem touches the iron
  10: { breath1: 0.1, breath2: 0.62, sink: 0.92, down: 1.42, breath3: 2.0 },
  11: { pat1: 0.42, pat2: 0.84, go: 1.42, view: 1.95, laugh: 2.05 },
  12: { listen: 0.5, mama: (x) => x.word("L10", 0) - x.t0, open: (x) => x.voEnd("L10") - x.t0 + 0.1 },
  13: { crawl: 0.08, touch: 0.6, pull: (x) => f0(x, 13, "B") + 0.08, slip: (x) => f0(x, 13, "B") + 0.2, catch: (x) => f0(x, 13, "B") + 0.56 },
  14: { reach: 0.45, find: 1.3, close: 1.5, forget: (x) => x.word("L12", "forget") - x.t0 },
  15: { cloth: 0.05, tied: 0.74, pull1: 0.92, pull2: 1.47, laugh: 1.7 },
  16: { bright: 0.55, knock1: 1.5, knock2: 1.86, knock3: 2.22, look: 2.4, smile: 2.75 },
};
import { readFileSync } from "node:fs";
const TIM = JSON.parse(readFileSync("storyboards/series/legend/greenbrier/timing.json", "utf8"));
// second in the shot at which a framing starts
function f0(x, shot, name) { const s = TIM.shots.find((q) => q.shot === shot), f = s?.framings?.find((q) => q[0] === name); return f ? f[1] - s.t0 : 0; }
export const hit = (shot, x, name) => { const v = HITS[shot][name]; return typeof v === "function" ? v(x) : v; };
export function draw() { return ""; }
