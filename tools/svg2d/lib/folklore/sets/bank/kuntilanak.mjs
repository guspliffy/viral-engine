// Set bank: KUNTILANAK (Indonesia, legend) = one room of a wooden stilt house at night. Give-back 21 Dec 2026 (R1).
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-kun-{room,plan,props,look}.mjs) and wraps them. One plan in cm, one camera; every people view has pitch 0 (verticals stay vertical).
// ============================== USAGE ==============================
//   import { SETS } from "./kuntilanak.mjs";      const S = SETS.find((s) => s.id === "kuntilanak-room");
//   svg body (no <svg> root, 1080 x 1920, includes KU.defs()):  S.draw("LAMP", t = 0, o = { mood, lamp, door, ... })
//   Entry: { id, video: "kuntilanak", what, country: "Indonesia", tags, look (= legend-kun-look.mjs), views: { <view>: { what, people: [[x, y, k]] } }, draw(view, t, o), pool(view, t, o) -> { back, floor, mid, front, light, at, cam, wallClip } }.
//   people = feet (screen px) + head height k (px) where the film stages somebody in that view (seated people are staged on the mat: their spot is the floor under them).
//   draw(view, t = 0, o = {}): o.mood "calm" | "dread" | "moon" | "lantern" (default the view's own: DARK moon, all others dread; o.threat 0..1 also works: < .3 calm, < .85 dread, else moon). All other keys go to KR.room (header of legend-kun-room.mjs): lamp, dip, stripes, lantern, lanternSwing, door, tin, flowers, over ...
//   Output order: KU.defs(), back, floor, mid, front, light (screen), KU.grade(), KU.vignette(), KU.grain(seed). For people use pool(): back -> wall shadow (clip wallClip) -> floor -> mid -> people -> front -> light.
// VIEWS: LAMP FACE BACK WALL LONG SHELF GAP DARK.
import * as KR from "../../../legend-kun-room.mjs";
import * as KP from "../../../legend-kun-plan.mjs";
import * as KU from "../../../legend-kun-look.mjs";

const SEATED = new Set(["LAMP", "FACE", "BACK"]);
const moodOf = (view, o) => o.mood ?? (o.threat != null ? (o.threat < 0.3 ? "calm" : o.threat < 0.85 ? "dread" : "moon") : view === "DARK" ? "moon" : "dread");
const spots = (v) => Object.keys(KP.VIEWS[v].people).map((w) => { const q = KP.headAt(v, w); return [Math.round(q.floor.x), Math.round(q.floor.y), Math.round(q.k)]; });
function pool(view, t = 0, o = {}) {
  if (!KP.VIEWS[view]) throw new Error(`kuntilanak-room: no view "${view}" (have: ${KR.VIEW_NAMES.join(", ")})`);
  const m = moodOf(view, o ?? {}); if (!o?.keepMood) KU.mood(m);
  return KR.room(view, t, { lamp: m === "moon" || m === "lantern" ? 0 : 1, lantern: m === "lantern" ? 1 : 0, door: view === "WALL" ? 0.28 : 0, ...o });
}
export const SETS = [{
  id: "kuntilanak-room", video: "kuntilanak",
  what: "one room of a wooden stilt house at night: walls of woven split bamboo in herringbone, a carved and lashed post with a child's height notches, crossed-cane air gaps, rafters under palm thatch, slat floor with real black gaps (one wide), a red woven mat with a diamond border, a low table with a brass oil lamp (round warm pool on the wall, breathing flame) and a bowl of frangipani, a shelf with a round red tin, batik, a wooden doll and a basket, clay stove with kettle, water jar, a palm hat on its peg beside an empty peg, a teal window with banana leaves and moon, a narrow plank door (opens 0..1) on a ladder, a river and one far lantern; lamp light, hard blue moon stripes, or a lantern swinging through the cane",
  country: "Indonesia", tags: ["interior", "night", "room", "house", "home", "bamboo", "stilt house", "lamp", "oil lamp", "moon", "window", "door", "shelf", "table", "mat", "floor gaps", "rafters", "river", "southeast asia", "malaysia", "indonesia", "folklore", "horror"], look: KU,
  views: Object.fromEntries(KR.VIEW_NAMES.map((v) => [v, { what: `${SEATED.has(v) ? "seated people; " : ""}${KP.VIEWS[v].what}`, people: spots(v) }])),
  draw(view, t = 0, o = {}) { KU.resetIds(); const R = pool(view, t, o ?? {}); return KU.defs() + R.back + R.floor + R.mid + R.front + R.light + KU.grade() + KU.vignette() + KU.grain(o?.seed ?? 7); },
  pool,
}];
