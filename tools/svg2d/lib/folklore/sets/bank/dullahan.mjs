// Set bank: THE DULLAHAN (Ireland, legend) = one cottage room with a half-door + its yard under the moon. Give-back 22 Dec 2026 (R1).
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-dul-{cottage,yard,plan,look}.mjs + folklore/stillness.mjs) and wraps them. One plan in cm, one camera, pitch 0 everywhere.
// ============================== USAGE ==============================
//   import { SETS } from "./dullahan.mjs";      ids: "dullahan-cottage" (DOOR OVER CLOCKW HEARTH UNDER ROOM KWALL SILL)   "dullahan-yard" (YARD)
//   svg body (no <svg> root, 1080 x 1920, includes DU.defs()):  S.draw("DOOR", t = 0, o = { mood, upper, lower, clock, ... })
//   Entry: { id, video: "dullahan", what, country: "Ireland", tags, look (= legend-dul-look.mjs), views: { <view>: { what, people: [[x, y, k]] } }, draw(view, t, o), pool(view, t, o) -> the layers of cottage() / yard() (their headers name the draw order) }.
//   people = feet (screen px, often below the frame: these are close views) + head height k (px) where the film stages somebody; seated people: the floor under them.
//   o.mood "room" | "cold" | "glass" | "yard" | "midnight" (default room, outside views yard; o.threat 0..1 also works: > .85 midnight). o.rainStops [[tStop, tGo], ...]: when the rain hangs in the air (default: it hangs, that is the picture of this set; [] = it falls).
//   All other keys go to cottage() / yard(): upper, lower, bolt, clock { min }, fireT, candleGlow, headLight, passing, coatOnPeg, skip, moon, tunnelAt ...
import * as DC from "../../../legend-dul-cottage.mjs";
import * as DY from "../../../legend-dul-yard.mjs";
import * as DP from "../../../legend-dul-plan.mjs";
import * as DU from "../../../legend-dul-look.mjs";
import { stillState } from "../../stillness.mjs";

const OUTSIDE = new Set(["SILL", "YARD"]), moodOf = (view, o) => o.mood ?? (o.threat > 0.85 ? "midnight" : OUTSIDE.has(view) ? "yard" : "room");
const spots = (v) => Object.keys(DP.VIEWS[v].people).filter((w) => w !== "head" && w !== "collar").map((w) => { const q = DP.headAt(v, w); return [Math.round(q.floor.x), Math.round(q.floor.y), Math.round(q.k)]; });
function pool(view, t = 0, o = {}) {
  if (!DP.VIEWS[view]) throw new Error(`dullahan: no view "${view}" (have: ${Object.keys(DP.VIEWS).join(", ")})`);
  if (!o.keepMood) DU.mood(moodOf(view, o)); const rainT = o.rainT ?? stillState(t + 1, o.rainStops ?? [[0.5, Infinity]]);
  return view === "YARD" ? DY.yard(view, t, { ...o, rainT }) : DC.cottage(view, t, { ...o, rainT });
}
const draw = (view, t = 0, o = {}) => { DU.resetIds(); const C = pool(view, t, o ?? {}); return DU.defs() + (C.out ?? "") + (C.outFront ?? "") + C.back + (C.mid ?? "") + C.front + C.light + DU.grade() + DU.vignette() + DU.grain(o?.seed ?? 7); };
const views = (names) => Object.fromEntries(names.map((v) => [v, { what: DP.VIEWS[v].what, people: spots(v) }])), base = { video: "dullahan", country: "Ireland", look: DU, draw, pool };
export const SETS = [{
  id: "dullahan-cottage", ...base,
  what: "one small Irish cottage room on a rainy night: lavender lime wash with cracks, a teal half-door with iron strap hinges and a drop bolt (both leaves open 0..1), a rush cross over the lintel, a painted pendulum clock with readable hands, a four-pane window, a shelf of blue-white plates and two cups with a K, a stone hearth with a living fire (or flames that stand like glass), lace, heather, stockings and a kettle, a ladder-back chair, a dresser, a table with a gingham cloth (also seen from under it), a box bed with a patchwork quilt and a carved horse, two columns of height marks, a wine-red coat on its peg; hanging raindrops behind door and window",
  tags: ["interior", "night", "room", "house", "home", "cottage", "half-door", "door", "clock", "pendulum", "window", "rain", "hearth", "fire", "table", "under the table", "bed", "dresser", "plates", "europe", "ireland", "folklore", "horror"], views: views(DC.VIEW_NAMES),
}, {
  id: "dullahan-yard", ...base,
  what: "the cottage yard at night after rain: big moon coming out of the clouds, thatched whitewashed gable with one lit window, dry stone wall, a hill with a ruined arch, wet flagstones that mirror everything (mirror hook for riders), raindrops standing in the air that burst where something rides through",
  tags: ["exterior", "night", "yard", "cottage", "moon", "rain", "wet stones", "mirror", "stone wall", "ruin", "hill", "ride", "europe", "ireland", "folklore", "horror"], views: views(["YARD"]),
}];
