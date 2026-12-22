// Set bank: THE RED ENVELOPE (Taiwan, the paper bride): the home of the two lovers. Give-back 22 Dec 2026 (R1).
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-re-{home,look,plan}.mjs) and wraps them.
// ============================== USAGE ==============================
//   import { SETS } from "./red-envelope.mjs";      const S = SETS.find((s) => s.id === "red-envelope-home");
//   svg body (no <svg> root, 1080 x 1920, includes RE.defs()):  S.draw("TWO", t = 0, o = { mood, lamp, door, ... })
//   Entry: { id, video: "red-envelope", what, country: "Taiwan", tags, look (= legend-re-look.mjs), views: { <view>: { what, people: [[x, y, k]] } }, draw(view, t, o), pool(view, t, o) -> { back, mid, front, light, at, rimFrom, shadowUnder, slide } }.
//   people = feet (screen px) + head height k, worked out from the head centres of legend-re-plan.mjs for STANDING people; close views have none.
//   o.mood "calm" | "threat" | "fire" | "after" or [a, b, u] (default the view's own; o.threat 0..1 also works: < .35 calm, < .8 threat, else fire). after / fire switch the lamp off and the moon / the fire light on unless o says otherwise. All other keys go to RH.home (header of legend-re-home.mjs): lamp, dip, lampOn, lampFrom, door, gap, side, two ...
//   For people use pool(): back -> people behind the table -> mid (table) -> people before it -> front -> light -> RE.grade() RE.vignette() RE.grain(seed).
// VIEWS: GAP TWO HUG LAMPSIDE FACE FACE-window FACE-door MEICLOSE EXIT FLOOR BACK LAST.
import * as RH from "../../../legend-re-home.mjs";
import * as RP from "../../../legend-re-plan.mjs";
import * as RE from "../../../legend-re-look.mjs";

const OWN = { MEICLOSE: "threat", LAMPSIDE: "threat", EXIT: "threat", FLOOR: "after", BACK: "after", LAST: "after" }, SIDES = { "FACE-window": "window", "FACE-door": "door" }, NAMES = [...RH.VIEW_NAMES.flatMap((v) => (v === "FACE" ? ["FACE", ...Object.keys(SIDES)] : [v]))];
const moodOf = (v, o) => o.mood ?? (o.threat != null ? (o.threat < 0.35 ? "calm" : o.threat < 0.8 ? "threat" : "fire") : OWN[v] ?? "calm");
const STAND = { GAP: ["jun"], TWO: ["woman", "linBehind"], HUG: ["mei"], EXIT: ["mei", "jun", "mother"] };
const spots = (v) => (STAND[v] ?? []).map((w) => { const [x, y, k] = RP.VIEWS[v].people[w]; return [x, Math.round(y + 5.9 * k), k]; });
function pool(name, t = 0, o = {}) {
  if (!NAMES.includes(name)) throw new Error(`red-envelope-home: no view "${name}" (have: ${NAMES.join(", ")})`);
  const m = moodOf(name, o ?? {}), dark = m === "after" || m === "fire"; if (!o?.keepMood) RE.mood(...[].concat(m));
  return RH.home(SIDES[name] ? "FACE" : name, t, { ...(SIDES[name] ? { side: SIDES[name] } : {}), ...(dark ? { lampOn: false, [m]: 1 } : {}), ...o });
}
export const SETS = [{
  id: "red-envelope-home", video: "red-envelope",
  what: "one small poor room of a Taiwanese wooden house at night: honey-brown plank walls with posts, pegged beams and open rafters, a lattice window with moon and moving bamboo, a cabinet with white narcissus in a blue-white pot, a two-board shelf (basket, blue-white jars, a cloth-tied jar, three pressed plum blossoms, a valance), a round table with a brass oil lamp and two rice bowls, a stool, a woven mat, a curtain, a sewing basket with a half-made blue blouse, a tool roll, two pairs of cloth shoes, and a plank door with a gap of moonlight at its foot that can fly open onto the lane; lamp light, violet threat, fire from below, or moonlight in lattice patches",
  country: "Taiwan", tags: ["interior", "night", "room", "house", "home", "lamp", "oil lamp", "moon", "window", "lattice", "door", "door gap", "shelf", "table", "mat", "floor", "curtain", "fire", "east asia", "taiwan", "china", "folklore", "love", "horror"], look: RE,
  views: Object.fromEntries(NAMES.map((v) => [v, { what: SIDES[v] ? `faces, chest-up, before the ${SIDES[v]}` : RP.VIEWS[v].what, people: spots(v) }])),
  draw(view, t = 0, o = {}) { RE.resetIds(); const R = pool(view, t, o ?? {}); return RE.defs() + R.back + R.mid + R.front + R.light + RE.grade() + RE.vignette() + RE.grain(o?.seed ?? 7); },
  pool,
},
// ---- R2: the lane (STREET CRACK DOORS SHRINE BOWL LANETWO WALKOFF) goes here as its own entry "red-envelope-lane"
];
