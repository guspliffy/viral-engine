// Nobody touches her neck: THE FILM, shots 17-34 (SB). Set, people, light and movement of every shot; the board adds mood, grade, vignette, grain, captions. 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots that stand; HITS = seconds in the shot of every moment a sound belongs to (the drawing uses the same numbers through h(shot, x, name)); draw(shot, t, x) -> svg body. One function per framing in SHOTS, all states pure functions of x.s.
// ===================================================================
import { readFileSync } from "node:fs";
import * as GB from "./legend-gb-look.mjs";
import * as GP from "./legend-gb-plan.mjs";
import * as RO from "./legend-gb-rooms.mjs";
import * as GO from "./legend-gb-outside.mjs";
import * as PR from "./legend-gb-props.mjs";
import * as PP from "./legend-gb-people.mjs";
import * as SC from "./legend-gb-scarf.mjs";
import * as GR from "./legend-gb-grip.mjs";
import { claraBack, claraFront, lag, turnSteps, breathAt } from "./folklore/cast/clara.mjs";

export const HAS = [];
const word = (x, id, n) => x.word(id, n) - x.t0, vo = (x, id) => x.voEnd(id) - x.t0;
export const HITS = {
  17: { stroke1: 0.12, push1: 0.66, stroke2: 0.92, push2: 1.46, stroke3: 1.72, push3: 2.2, stroke4: (x) => f0(x, 17, "B") + 0.06, leaf: (x) => f0(x, 17, "B") + 0.72 },      // stroke = the brush goes down (.5 s), push = two fingers put the chin back
  18: { stick: 0.14, pull: 0.36, catch: 0.86, brush: 0.98, land: 1.4 },                                                 // brush = it leaves the hair, land = it hits the boards
  19: { sink: (x) => word(x, "L17", 0) + 0.06, rest: (x) => vo(x, "L17") + 0.5 },
  20: { breath1: 0.35, see: (x) => f0(x, 20, "B"), close: (x) => f0(x, 20, "B") + 0.75, breath2: (x) => f0(x, 20, "B") + 1.0 },
  21: { candle: 0.3, sit: 1.15, collar: 1.75, fold: 2.75 },
  22: { sigh: (x) => vo(x, "L20") - 0.02, hug: (x) => vo(x, "L20") - 0.2, find: (x) => vo(x, "L20") + 0.75 },
  23: { loop1: 0.2, loop2: 0.8, slide: 1.36, scarfdown: 2.02, marks: 2.02 },
  24: { turn1: 0.5, stop1: 0.78, turn2: 1.0, stop2: 1.28, turn3: 1.5, stop3: 1.78, turn4: 2.0, stop4: 2.28, turn5: 2.5, stop5: 2.78, sink: 2.96, land: 3.56 },
  25: { eyes: 0.12, sink: (x) => vo(x, "L21") + 0.06, catch: (x) => vo(x, "L21") + 0.5, upright: (x) => vo(x, "L21") + 1.12, close: (x) => vo(x, "L21") + 1.3 },
  26: { step1: 0.12, step2: 0.64, step3: 1.16, step4: 1.68 },
  27: { hand: 2.3, grab: 2.62, gone: 2.8 },
  28: { door: 0.02, stand: 0.85, heads: 1.5, hat: 2.2 },
  29: { bend: 0.05, spade1: 0.25, spade2: 1.5 },
  30: { nail1: 0.1, nail2: 0.34, nail3: 0.58, lid: 0.76, off: 1.2, turn1: (x) => word(x, "L25", "And"), turn2: (x) => word(x, "L25", "finger") - 0.15, turn3: (x) => vo(x, "L25") - 0.2, smile: (x) => vo(x, "L25") - 0.1, bow: (x) => vo(x, "L25") + 0.02, fall: (x) => vo(x, "L25") + 0.42, land: (x) => vo(x, "L25") + 0.92 },
  31: { doorshut: 0.26, moon: 0.62, head: 1.2, creak: 1.6 },
  32: { turn1: 0.14, stop1: 0.42, lunge: 0.36, catch: (x) => f0(x, 32, "B") + 0.02 },
  33: { slip1: 0.55, slip2: 0.88, slip3: 1.2, slip4: 1.55, slip5: 1.82, slip6: 2.08 },
  34: { off: 0.04, turn1: 0.34, stop1: 0.62, turn2: 0.84, stop2: 1.12, smile: 1.2 },
};
const TIM = JSON.parse(readFileSync("storyboards/series/legend/greenbrier/timing.json", "utf8"));
function f0(x, shot, name) { const s = TIM.shots.find((q) => q.shot === shot), f = s?.framings?.find((q) => q[0] === name); return f ? f[1] - s.t0 : 0; }
export const hit = (shot, x, name) => { const v = HITS[shot][name]; return typeof v === "function" ? v(x) : v; };
const SHOTS = {};
export function draw(shot, t, x) { PP.resetIds(); return (SHOTS[shot + (x.framing ?? "")] ?? SHOTS[shot])(t, x, (n) => hit(shot, x, n)); }
