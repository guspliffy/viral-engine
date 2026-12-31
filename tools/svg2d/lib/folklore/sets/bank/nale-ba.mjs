// Set bank: NALE BA / COME TOMORROW (India, Bangalore around 1990): the house in the lane. Give-back 23 Dec 2026 (O1).
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-nb-{lane,look,plan}.mjs) and wraps them.
// ============================== USAGE ==============================
//   import { SETS } from "./nale-ba.mjs";      const S = SETS[0];      // id "nale-ba-house"
//   svg body (no <svg> root, 1080 x 1920, includes NB.defs()):  S.draw("FRONT", t = 0, o = { mood, open, rain, words, ... })
//   o.mood "night" | "gold" | "moon" | "dusk" | "rain" | "warm" | "cold" or [a, b, u] (default the view's own; o.threat 0..1 also works: < .35 gold, < .65 night, else rain with falling water).
//   o.words: true = the film's chalk words COME / TOMORROW (default false: bare doors for any other story). All other keys go to lane() (header of legend-nb-lane.mjs): open crack marks rain wet bolt lamp wind inside.
//   For people use pool(view, t, o) -> { back, mid, front, light, at, foot, map }: back -> people -> mid -> front -> light.
//   people = feet (screen px) + head height k of STANDING people whose feet are in the picture; close views have none.
// VIEWS: CUT (house cut open, lane + lamp room) WORDS (the door, very close) EAR (at the door's edge) FRONT (house front) DRAG (door at a slant) LANE (from the roofs, seven doors) SPLIT (cut door between lane and room) EVE (door half open, low sun) MARKS (bare wall in moonlight) DUSK (house front, storm evening).
import * as LN from "../../../legend-nb-lane.mjs";
import * as NP from "../../../legend-nb-plan.mjs";
import * as NB from "../../../legend-nb-look.mjs";

const OWN = { EVE: "gold", MARKS: "moon", DUSK: "dusk" };
const STAND = { CUT: [[220, 1800, 150]], FRONT: [[250, 1830, 170], [540, 1700, 150]], LANE: [[470, 1330, 62], [330, 1720, 80]], DUSK: [[250, 1860, 150], [815, 1640, 105]], EAR: [[420, 1760, 170]], DRAG: [[250, 1800, 160]] };
const moodOf = (v, o) => o.mood ?? (o.threat != null ? (o.threat < 0.35 ? "gold" : o.threat < 0.65 ? "night" : "rain") : OWN[v] ?? "night");
function pool(name, t = 0, o = {}) {
  if (!LN.VIEW_NAMES.includes(name)) throw new Error(`nale-ba-house: no view "${name}" (have: ${LN.VIEW_NAMES.join(", ")})`);
  const m = [].concat(moodOf(name, o ?? {})); if (!o?.keepMood) NB.mood(...m);
  return LN.lane(name, t, { ...(m[0] === "rain" ? { rain: 0.8 } : {}), noWords: !o?.words, ...o });
}
export const SETS = [{
  id: "nale-ba-house", video: "nale-ba",
  what: "one poor, loved house in a narrow lane of Bangalore around 1990: dusty pink clay plaster with broken corners and brick under it, an old teal plank door with iron strap hinges, handle, bolt and padlock in a blue wooden frame, a hollow-worn stone step, round clay roof tiles with moss, rafter ends and a tin patch held by a stone, a barred window with lamp light, clay pots with plants, a bicycle, a washing line, a sleeping street dog, hopscotch scratched in the earth, coconut palms and a power pole; the same house cut open beside its lamp-lit room, and the whole lane from above with seven doors in different colours; night, gold evening, clear moon, storm dusk or rain",
  country: "India", tags: ["exterior", "night", "evening", "dusk", "rain", "moon", "house", "home", "door", "lane", "street", "village", "town", "roof", "wall", "brick", "window", "lamp", "india", "bangalore", "south asia", "folklore", "horror", "1990s"], look: NB,
  views: Object.fromEntries(LN.VIEW_NAMES.map((v) => [v, { what: NP.VIEWS[v].what, people: STAND[v] ?? [] }])),
  draw(view, t = 0, o = {}) { NB.resetIds(); const R = pool(view, t, o ?? {}); return NB.defs() + R.back + R.mid + R.front + R.light + NB.grade() + NB.vignette() + NB.grain(o?.seed ?? 7); },
  pool,
}];
