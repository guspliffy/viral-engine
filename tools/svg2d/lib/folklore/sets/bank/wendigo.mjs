// Set bank: WENDIGO (Canada, a trapper family around 1930, legend) = one low log cabin. Give-back 22 Dec 2026 (D1).
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-wen-{room,plan,look,props}.mjs) and wraps them. One plan in cm, one camera; every people view has pitch 0 (verticals stay vertical).
// ============================== USAGE ==============================
//   import { SETS } from "./wendigo.mjs";      const S = SETS.find((s) => s.id === "wendigo-cabin");
//   S.draw(view, t = 0, o)  -> svg body (no <svg> root, 1080 x 1920, with defs, grade, vignette, grain).      S.pool(view, t, o) -> { back, mid, front, light, at, cam, openings } for people in between (order: header of legend-wen-room.mjs).
//   o.mood "candle" | "dying" | "stove" | "moon" | "morning" (default the view's own; o.threat < .25 = morning, < .7 candle, else dying). All other keys go to WR.room: candles { n, len, lit, duck }, door, broken, stove, farLights, marks, pot, tin, blown, out, over ...
//   Entry.views[v].people = feet (screen px) + head height k (px) of whoever the film stages there (seated and kneeling people: the floor under them).
// VIEWS: TABLE TABLE2 FACE FRAME RING WINDOW WINWIDE WINOUT DOOR THRESH BED STOVE POTTOP.      No Native patterns or objects anywhere in this set: keep it so.
import * as WR from "../../../legend-wen-room.mjs";
import * as WP from "../../../legend-wen-plan.mjs";
import * as WL from "../../../legend-wen-look.mjs";

const moodOf = (view, o) => o.mood ?? (o.threat != null ? (o.threat < 0.25 ? "morning" : o.threat < 0.7 ? "candle" : "dying") : view === "WINOUT" || view === "THRESH" ? "moon" : "candle");
const spots = (v) => Object.keys(WP.VIEWS[v].people).map((w) => { const q = WP.headAt(v, w); return [Math.round(q.floor.x), Math.round(q.floor.y), Math.round(q.k)]; });
function pool(view, t = 0, o = {}) {
  if (!WP.VIEWS[view]) throw new Error(`wendigo-cabin: no view "${view}" (have: ${WR.VIEW_NAMES.join(", ")})`);
  const m = moodOf(view, o ?? {}); if (!o?.keepMood) WL.mood(m);
  return WR.room(view, t, { ...(m === "morning" ? { candles: { n: 0 } } : m === "stove" ? { candles: { n: 0 }, stove: 1 } : {}), ...o });
}
export const SETS = [{
  id: "wendigo-cabin", video: "wendigo",
  what: "one very low log cabin of a trapper family around 1930, round logs with moss chinking, axe-cut ceiling beams, plank floor with nail heads: narrow plank door (opens 0..1, breaks inward 0..1) with a pale post full of a family's height cuts, a shelf with lard tin and enamel cup, a small window on a frozen lake with plain checked curtains, an iron stove with a red gap (0..1), firewood, a table with three candles (five in the room, each 0..1), chairs, a bed with wool blanket and plaid quilt, coats, snowshoes and a trap on the east wall; candle gold, dying candles, red stove gap, moonlight or rose morning; also from outside through the window, over the sill down to a giant footprint, and down on the stove top",
  country: "Canada", tags: ["interior", "night", "morning", "room", "house", "home", "cabin", "log cabin", "wood", "winter", "snow", "lake", "candle", "candles", "stove", "fire", "moon", "window", "door", "shelf", "table", "bed", "beams", "1930s", "trapper", "canada", "north", "folklore", "horror"], look: WL,
  views: Object.fromEntries(WR.VIEW_NAMES.map((v) => [v, { what: WP.VIEWS[v].what, people: spots(v) }])),
  draw(view, t = 0, o = {}) { WL.resetIds(); const R = pool(view, t, o ?? {}); return WL.defs() + R.back + R.mid + R.front + R.light + WL.grade() + WL.vignette() + WL.grain(o?.seed ?? 7); },
  pool,
}];
