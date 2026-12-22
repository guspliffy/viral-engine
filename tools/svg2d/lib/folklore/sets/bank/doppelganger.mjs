// Set bank: THE SCHWARZWALD STUBE (Germany, about 1900, the Doppelgaenger film). Wraps legend-dg-room.mjs (+ -world, -look); the video libs stay where they are.
// ============================== USAGE ==============================
//   import { SETS } from "./doppelganger.mjs";     SETS = [ { id: "schwarzwald-stube", video, what, country, tags, views, look, draw } ]
//   const s = SETS[0];  s.views["TABLE"].people -> [[x, y, k]] feet (screen px) + head height k (px, k = DW.HH * px per cm: 28.5 cm girls, 27.5 Mama, 30 Papa) of the spots of the shots that use the view
//   svg body (NO <svg> root; carries LD.defs()) = s.draw("TABLE", t = 0, { lit, doorOpen, snowIn, ember, chair, mirror, clock, near, people, ... })
//   draw is self-contained: LD.resetIds + stock resetIds + LD.mood(lit) then a FLAT placeholder outside (night sky, snow yard, the dark outside wall with its window / door holes when the camera is outside)
//   + room floor / back / mid / front / light + LD.grade() + LD.vignette() + LD.grain(1). It returns the EMPTY room: people stand at views[v].people. The film itself draws S2's outside instead of the placeholder.
//   Defaults: lit = the mood of the first shot that uses the view (LD.SHOT_MOOD; "match" for shots 26-28 views); doorOpen 1 for shots 8-25, snowIn .6 for 22-25. o.* passes to RM.room().
// VIEWS (18): PANE PANE-KLARA PANE-PALM WIN-OUT TABLE GLASS YARD-RUN DOOR-OUT DOOR-IN DOOR-IN-WIDE MAMA-LEAN MIRROR DOOR-FACE YARD HANDS SWAP MIRROR-BACK BENCH.
import * as DW from "../../../legend-dg-world.mjs";
import * as LD from "../../../legend-dg-look.mjs";
import * as RM from "../../../legend-dg-room.mjs";
import { resetIds as stockIds } from "../../stock/draw.mjs";

const r1 = (v) => Math.round(v * 10) / 10, NAMES = Object.keys(DW.VIEWS);
const FIRST = {}; for (const [shot, v] of Object.entries(DW.SHOT_VIEW)) FIRST[v] ??= Number(shot);
const shotsOf = (name) => Object.entries(DW.SHOT_VIEW).filter(([, v]) => v === name).map(([s]) => Number(s));
const moodOf = (shot) => (shot >= 26 ? "match" : LD.SHOT_MOOD[shot] ?? 4);
function people(name) {
  const view = DW.view(name), out = [], sh = shotsOf(name);
  for (const k of Object.keys(DW.SPOTS)) { const m = k.match(/(\d+)$/); if (!m || !sh.includes(+m[1])) continue; const p = DW.place(view, k); if (p.z > 5 && p.x > -60 && p.x < 1140 && p.y > 0 && p.y < 2100) out.push([r1(p.x), r1(p.y), r1(p.k)]); }
  return out;
}
function draw(name, t = 0, o = {}) {
  const shot = FIRST[name] ?? 1, { lit, seed, ...rest } = o; LD.resetIds(); stockIds(); LD.mood(lit ?? moodOf(shot));
  const V = DW.view(name), S = RM.room(V, t, { lit: undefined, doorOpen: shot >= 8 && shot <= 25 ? 1 : 0, snowIn: shot >= 22 && shot <= 25 ? 0.6 : 0, ...rest }), c = S.cam, M = LD.M;
  const q = (P3, f) => { const a = c.poly(P3, 14); return a.length > 2 ? `<path d="M${a.map((p) => p.map((z) => z.toFixed(1)).join(",")).join("L")}Z" fill="${f}"/>` : ""; };
  const W = DW.PLAN.WINDOW, D = DW.PLAN.DOOR, w = (y0, y1, h0, h1) => q([[0, y0, h0], [0, y1, h0], [0, y1, h1], [0, y0, h1]], M.wallOut);
  const wallOut = V.cut.includes("front") ? "" : w(0, W.y0, 0, 222) + w(W.y0, W.y1, 0, W.h0) + w(W.y0, W.y1, W.h1, 222) + w(W.y1, D.y0, 0, 222) + w(D.y0, D.y1, D.h, 222) + w(D.y1, 480, 0, 222);
  const yard = `<rect width="1080" height="1920" fill="${M.sky1}"/>` + q([[-900, -900, -20], [-900, 1300, -20], [-14, 1300, -20], [-14, -900, -20]], M.snow);
  const room = `${S.floor}${S.back}${S.mid}`;
  return LD.defs() + yard + (S.inside ? room + S.front : room + wallOut + S.front) + S.light + LD.grade() + LD.vignette() + LD.grain(seed ?? 1);
}
export const SETS = [{
  id: "schwarzwald-stube", video: "doppelganger", country: "Germany", look: LD,
  what: "a Black Forest farmhouse room about 1900, 4 x 5 m, low: plank ceiling on four heavy beams, upright honey panels with a row of carved hearts and twigs, wainscot, a tall stepped green tile stove (a leaf or star in every tile, ember door, blue pot, rail with a child's knitted stockings), corner bench, long table with turned legs, embroidered runner, four bowls and three spoons, blue jug, bread on a board, one free chair, a long case clock without numerals, shelf with cups and one gap, three pairs of shoes by the door, carved horse on the sill, height-notch post, peg rails with coats, dried herbs, small cupboard, the wall mirror's empty nail; window wall with true holes for window and door; open door = blue moon path + blown snow",
  tags: ["interior", "night", "house", "room", "germany", "europe", "winter", "snow", "stove", "table", "door", "window", "candle", "mirror", "folk", "warm", "rural", "legend"],
  views: Object.fromEntries(NAMES.map((n) => [n, { what: `${n}; shot ${FIRST[n] ?? "spare"}; mood ${moodOf(FIRST[n] ?? 1)}`, people: people(n) }])),
  draw(view, t = 0, o = {}) { if (!NAMES.includes(view)) throw new Error(`schwarzwald-stube: no view "${view}" (have: ${NAMES.join(", ")})`); return draw(view, t, o ?? {}); },
}];
