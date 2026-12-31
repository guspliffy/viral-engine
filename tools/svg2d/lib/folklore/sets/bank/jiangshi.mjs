// Set bank: JIANGSHI (China around 1900): the farmhouse room. Give-back 22 Dec 2026 (R1).
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-js-{hall,look,plan}.mjs) and wraps them.
// ============================== USAGE ==============================
//   import { SETS } from "./jiangshi.mjs";      const S = SETS[0];      // id "jiangshi-hall"
//   svg body (no <svg> root, 1080 x 1920, includes JS.defs()):  S.draw("TWO", t = 0, o = { mood, door, candle, ... })
//   Entry: { id, video: "jiangshi", what, country: "China", tags, look (= legend-js-look.mjs), views: { <view>: { what, people: [[x, y, k]] } }, draw(view, t, o), pool(view, t, o) -> { back, mid, front, light, at, floorY, rimFrom, shadowUnder } }.
//   people = feet (screen px) + head height k of STANDING people whose feet are in the picture; close views have none.
//   o.mood "night" | "hush" | "awake" | "dead" | "last" or [a, b, u] (default the view's own; o.threat 0..1 also works: < .35 awake, < .6 hush, < .8 night, else dead). All other keys go to JH.hall (header of legend-js-hall.mjs): door, candle, wind, jump, dish, paperFire, night, stool, grips ...
//   For people use pool(): the draw order per view (who is behind the post, whose quilt is on top) stands in that header.
// VIEWS: POST TWO TALK LEAVE JUMP BACK SIDE LOW MOUTH (the room) CANDLE NEAR BED (bed corner) MOMFRONT DRINK (big bed in front) HUG OVER STOOL, close: DADFRONT PAPER GIRLCLOSE DADFACE HAND SHOUT BRAID SHOULDER.
import * as JH from "../../../legend-js-hall.mjs";
import * as JP from "../../../legend-js-plan.mjs";
import * as JS from "../../../legend-js-look.mjs";

const NAMES = JH.VIEW_NAMES.filter((v) => v !== "ARMS"), OWN = { MOMFRONT: "hush", STOOL: "hush", PAPER: "hush", DADFACE: "awake", NEAR: "awake", CANDLE: "awake", HUG: "awake", HAND: "awake", SHOULDER: "dead", OVER: "dead", BED: "dead", JUMP: "dead", DRINK: "dead", SHOUT: "dead", BACK: "dead", SIDE: "dead", LOW: "dead", MOUTH: "last" }, OPT = { POST: { door: 1 }, LEAVE: { door: 0.8 } };
const moodOf = (v, o) => o.mood ?? (o.threat != null ? (o.threat < 0.35 ? "awake" : o.threat < 0.6 ? "hush" : o.threat < 0.8 ? "night" : "dead") : OWN[v] ?? "night");
const STAND = { TWO: ["girl"], TALK: ["girl", "dad"], LEAVE: ["walker"], MOMFRONT: ["girl", "dad"], JUMP: ["far", "mid"], BACK: ["dadA"] };
const spots = (v) => (STAND[v] ?? []).map((w) => { const [x, y, k] = JP.VIEWS[v].people[w]; return [x, Math.round(y + (w === "girl" ? 5.1 : 5.9) * k), k]; });
function pool(name, t = 0, o = {}) {
  if (!NAMES.includes(name)) throw new Error(`jiangshi-hall: no view "${name}" (have: ${NAMES.join(", ")})`);
  const m = [].concat(moodOf(name, o ?? {})), late = ["dead", "last"].includes(m[0]); if (!o?.keepMood) JS.mood(...m);
  return JH.hall(name, t, { ...(late ? { candle: 0.06, night: 0.6 } : OPT[name]), ...o });
}
export const SETS = [{
  id: "jiangshi-hall", video: "jiangshi",
  what: "one poor, loved room of a northern Chinese farmhouse in winter around 1900: violet clay walls with cracks, a teal painted dado with an ochre ring band, dark plank ceiling with beams, grey floor tiles, a free standing old red-brown post with a child's height marks (finger holes on demand), a two-leaf teal plank door with iron bar that opens on a snowy yard with a bare tree, paper windows with frost flowers, an open plain coffin on trestles with a folded white cloth, a brass lamp dish on a low stand, a table with candle, clay jar and three bowls (one turned over), a winnowing basket, a man's winter coat on a peg, straw sandals, a paper sparrow on a thread, a bed with a patched quilt; candle light, honey light, or cold snow light",
  country: "China", tags: ["interior", "night", "winter", "snow", "room", "house", "farmhouse", "home", "candle", "oil lamp", "door", "window", "post", "coffin", "wake", "bed", "table", "east asia", "china", "folklore", "horror"], look: JS,
  views: Object.fromEntries(NAMES.map((v) => [v, { what: JP.VIEWS[v].what, people: spots(v) }])),
  draw(view, t = 0, o = {}) { JS.resetIds(); const R = pool(view, t, o ?? {}); return JS.defs() + R.back + R.mid + R.front + R.light + JS.grade() + JS.vignette() + JS.grain(o?.seed ?? 7); },
  pool,
}];
