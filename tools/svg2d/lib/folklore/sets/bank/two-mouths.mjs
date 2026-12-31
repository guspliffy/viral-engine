// Set bank: THE WIFE WHO NEVER EATS (Futakuchi-onna, Japan, legend) = one farmhouse room with a sunken hearth at night. Give-back 22 Dec 2026 (R1).
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-tm-{room,plan,props,look}.mjs) and wraps them. One plan in cm, one camera; every people view has pitch 0 (verticals stay vertical).
// ============================== USAGE ==============================
//   import { SETS } from "./two-mouths.mjs";      const S = SETS.find((s) => s.id === "two-mouths-room");
//   svg body (no <svg> root, 1080 x 1920, includes TM.defs()):  S.draw("HEARTH", t = 0, o = { mood, door, fire, tub, barrel, ... })
//   Entry: { id, video: "two-mouths", what, country: "Japan", tags, look (= legend-tm-look.mjs), views: { <view>: { what, people: [[x, y, k]] } }, draw(view, t, o), pool(view, t, o) -> { back, mid, post, beam, box, fish, front, light, tub, at, beamY, cam } }.
//   people = feet (screen px; seated people: the floor under them) + head height k (px). Views BEAM, NOSE, POST, HATCH also hold somebody lying on the beam: TP.headAt(view, "him").
//   o.mood "cosy" (default) | "cold" | "embers" | "neigh" | "moon" | "morning" (EMPTY, COIN, DOWN: embers); o.keepMood true = the caller already set TM.mood. All other keys go to TR.room (header of legend-tm-room.mjs).
//   Output order: TM.defs(), back, mid, post, beam, box, fish, front, light (screen), TM.grade(), TM.vignette(), TM.grain(seed). For people use pool() and the draw order in the room's header.
import * as TM from "../../../legend-tm-look.mjs";
import * as TP from "../../../legend-tm-plan.mjs";
import * as TR from "../../../legend-tm-room.mjs";
const DARK = new Set(["EMPTY", "COIN", "DOWN"]), LIE = new Set(["BEAM", "NOSE", "POST", "HATCH"]);
const spots = (v) => Object.keys(TP.VIEWS[v].people).filter((w) => w === "her" || !LIE.has(v)).map((w) => { const q = TP.headAt(v, w); return [Math.round(q.floor.x), Math.round(q.floor.y), Math.round(q.k)]; });
function pool(view, t = 0, o = {}) {
  if (!TP.VIEWS[view]) throw new Error(`two-mouths-room: no view "${view}" (have: ${TR.VIEW_NAMES.join(", ")})`);
  if (!o?.keepMood) TM.mood(o?.mood ?? (DARK.has(view) ? "embers" : "cosy"));
  return TR.room(view, t, o ?? {});
}
export const SETS = [{
  id: "two-mouths-room", video: "two-mouths",
  what: "one room of an old Japanese farmhouse at night: straw-flecked earth-plaster wall over a plank wainscot, round smoke-black beams with straw-rope lashings under open thatch, a sunken hearth with breathing coals and an iron pot on a chain hook, a big round beam people can lie on (with a money box), a blue paper sliding door (opens 0..1) on a moonlit garden, a shelf with jars, a huge wooden tub leaning on the wall (or its pale print), a rice barrel (full to empty, tips over), a chopping board as long as a man, dried fish on a pole, plain straw mats, a smoke hole in the gable with the moon; gold fire from below with violet corners, cold, or embers",
  country: "Japan", tags: ["interior", "night", "room", "house", "home", "farmhouse", "minka", "hearth", "irori", "fire", "embers", "thatch", "beam", "rafters", "attic", "smoke hole", "paper door", "shoji", "moon", "door", "shelf", "tub", "barrel", "kitchen", "dinner", "japan", "east asia", "folklore", "horror"], look: TM,
  views: Object.fromEntries(TR.VIEW_NAMES.map((v) => [v, { what: TP.VIEWS[v].what, people: spots(v) }])),
  draw(view, t = 0, o = {}) { TM.resetIds(); const R = pool(view, t, o ?? {}); return TM.defs() + R.back + R.mid + R.post + R.beam + R.box + R.fish + R.front + R.light + TM.grade() + TM.vignette() + TM.grain(o?.seed ?? 7); },
  pool,
}];
