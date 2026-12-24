// The rake or the broom (Pesta): THE TWO HOUSES, one structure, two worlds. A = the girl's (night, trodden earth, dying fire), B = the new home (pine, straw, full of things). C1 (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as HO from "./legend-pe-house.mjs";
//   per frame (after PE.resetIds(); PE.mood(...)):   const R = HO.room("DOOR_A", { t });      t in seconds: fire, smoke, falling snow, breath, dust move by themselves
//   DRAW ORDER, every view:   R.back -> R.glow -> [who stands BEHIND mid] -> R.mid -> [who stands IN FRONT] -> R.front -> [hands, broom that lie over it] -> R.light -> (the board: grade, vignette, grain)
//      R.glow = screen light of fire and door: always UNDER the figures. R.light = dark corners, dust haze: always ON TOP. HO.light(view, st) gives only { glow, light }.
//   One camera round everything: `<g transform="${PL.cam(...)}">${back ... light}</g>`. Painted 60 px past every edge (push in or drift up to 55 px; no zoom below 1).
//   st, all optional (defaults = PL.STATE of the view's first shot; easing is YOURS):
//      t | fire 0..1 | dust 0..1 (everything lies grey) | snow 0..1 how hard it snows outside (0.55) | breath 0..1 the sleepers breathe (PAGE 1, DAWN 0) | shake px (tock: bowls, dust and beam crumbs jump; give it a sharp pulse)
//   WHO GOES WHERE (B = between back/glow and mid, M = between mid and front, F = after front)
//      DOOR_A  B: Pesta (she stands before the door, behind the table)          M: the girl; the broom that sinks beside her      mid = table edge + two legs, front = ""
//      DOOR_B  B: the old woman OUTSIDE goes between R.out and R.back: R.out (snow, spruces) -> her -> R.back (wall with an open door hole) -> R.glow -> the mother -> children's legs -> R.mid -> the girl.   (R.out exists in DOOR_A and FACE_IN too; if you don't need it: R.out first, then R.back)
//      TEETH   M: the girl, then rake and twigs (she sits under the table; back = the room behind her, mid = "")
//      FACE_IN B: Pesta (R.out, R.back first)      mid = "" (scarf brushes at.beam), front = the dark posts at both edges
//      BOOK    B: Pesta above the table | mid = table edge + legs | M: the girl under it, then the broom in front of all
//      PAGE    B: nobody (bed + three sleepers are in back) | mid = the table top the book lies on | M: book, finger
//      EYE_ROLL B: her face | mid = "" | front = table edge at the bottom; the page after front
//      THEFT   B: the red hem | mid = table rail on top + far leg | M: girl, broom            AIR  B: Pesta + shut book | mid = table | M: her hand
//      BAG     B: her | front = the near table top with bowls; her pour of dust after front
//      DRAG    B: the red skirt | mid = the table (table: 0 over the girl .. 1 gone to the right; bowls roll) | M: the girl, broom; the rake's teeth hook on at.hook
//      ABOVE   only back (the floor from straight above)      EYE  M: girl, then the eye       SHADOW  back holds wall + the bed's shadow; the rake's shadow right after R.back in `<g transform="${R.at.flick}">` (it flickers with the bed's), clipped by the wall y < 1000; flat 0..1 = the three round shapes sink flat
//      DAWN    M: the girl (bed + sleepers in back) | front = the thread of smoke (smoke 0..1)       FIRE  B: the girl's face | mid = pit back, ash, back flames | M: the broom | front = low flames, embers, front stones
//      FULL    B: grandfather, father, small girl | mid = the long table with bowls and steam | M: mother, girl, boy | front = ""
//      KNOT    B: the mother's body | mid = bed frame, straw mattress, pillow | M: girl, bundle | front = the sheepskin over her (from foldY down); hands after front      sleepers: none
//      EMPTY   a tall picture 1080 x 2900: tilt = wrap all in translate(0, -pan), pan 0..980. B: "" | mid = bed + pillow | M: girl | front = sheepskin, bed side, straw floor down to 2900; the cloth after front at at.cloth (= PL cloth after the full tilt)
//      HANDS   M: the mother's skirt, broom, hands      SCREAM  M: children, then mother, girl
//   R.at (screen px): fire {x, y} | cold {x, y} light of the door | light = the fire's k 0..1 NOW (body light, rims) | table { y, ... } | bed | bowls [[x, y, w], ...] | hole { x, y } smoke hole | hook, cloth, beam, foldY, flick (see above)
//   R.rim = { fire: -1 | 0 | 1, cold: -1 | 0 | 1 }  the screen side each light comes from
//   HO.roomAbove({ t, fire, table: 1, dust }) -> { svg, light, at }   shot 5: the room straight from above in the numbers of PL.VIEWS.FALL.room: fire, table, bench, bed with three sleepers. Order: svg -> skirt -> at.tableTop (svg, the table alone: it covers skirt hem and the girl's legs) -> light. Feet at PL.VIEWS.FALL.room.feet: draw them BEFORE at.tableTop. Clip and scale it yourself into the smoke hole.
//   PARTS for a scene of your own (each carries its defs; last argument { light: { x, y, r, k, amb }, lw, soft, dust, t }):
//      logs([x0, y0, x1, y1], { n, seed, name: "wall" | "pine" }) timber([x, y], [x, y], w, { name }) earth({ y0, hz }) straw({ y0, hz }) strawTuft pit({ x, y, w, fire }) -> { back, front, light } bed({ x0, x1, y0, y1 }) sleepers({ x0, x1, y }) pelt(outline) outside([x0, y0, x1, y1]) -> svg
//      hanging({ x, y, w, h, seed }) shelf({ x, y, w, items: "spoons" | "pots" | "toys" }) onions herbs basket potBig cradle spindle horseToy drawing({ x, y, k }) smokeHole({ x, y, w })       all { x, y, k } with k = px per metre
//   Bowls, spoon, comb, stool, stone, bread, jug: legend-pe-things.mjs.
// OUT OF LOVE, house A: three spoons in three sizes on a board, a carved horse on the shelf, the family in charcoal on a log. B has the same shelf in the same place, but full.
// The table edge, both legs, the door hole and the threshold of DOOR_A and DOOR_B come from ONE function and the DOORCAM numbers: identical to the pixel; only colours and what lies about change.
// No random, no clock. Proof: storyboards/series/legend/pesta/proof/house.mjs
import * as PE from "./legend-pe-look.mjs";
import * as PL from "./legend-pe-plan.mjs";
const { M, E } = PE;
const bx = (x0, y0, x1, y1, f) => `<path d="M${x0} ${y0}H${x1}V${y1}H${x0}Z" fill="${f}" stroke="${E.ink}" stroke-width="5"/>`;
// ROUGH (first commit): boxes at the right place, the contract is final
export function room(view, st = {}) {
  const V = PL.VIEWS[view], B = ["DOOR_B", "FULL", "KNOT", "EMPTY", "HANDS", "SCREAM"].includes(view), hz = V.hz ?? 900, fy = hz + 280, w = B ? M.pine : M.wall, f = B ? M.straw : M.earth, tb = M.table;
  let out = "", back = "", mid = "", front = "", at = { fire: { x: 236, y: 1300 }, cold: { x: 540, y: 700 }, light: st.fire ?? 0.45 };
  if (V.door) { const d = V.door, T = V.threshold; out = bx(d.x0, d.y0, d.x1, d.y1, M.night2) + bx(d.x0, 900, d.x1, d.y1, M.snow); back = `<path d="M-60 -60H1140V${T.y1}H-60ZM${d.x0} ${d.y0}V${d.y1}H${d.x1}V${d.y0}Z" fill="${w}" fill-rule="evenodd"/>` + bx(-60, T.y1, 1140, 1980, f) + bx(d.x0, T.y0, d.x1, T.y1, M.beam); mid = bx(-60, -60, 1140, V.tableEdge.y1, tb) + V.legs.map((l) => bx(l.x0, 100, l.x1, 1740, tb)).join(""); at.table = { y: V.tableEdge.y1 }; }
  else { back = bx(-60, -60, 1140, fy, w) + bx(-60, fy, 1140, 2960, f); const t = V.table; if (t?.y0) mid = bx(-60, t.y0, 1140, t.y1, tb); else if (t?.y) mid = bx(-60, t.y, 1140, t.y + 90, tb); }
  return { out, back, glow: "", mid, front, light: "", at, rim: { fire: -1, cold: 1 } };
}
export const light = (view, st) => { const { glow, light: l } = room(view, st); return { glow, light: l }; };
export function roomAbove(st = {}) { const r = PL.VIEWS.FALL.room, t = r.table, top = bx(t.x0, t.y0, t.x1, t.y1, M.table); return { svg: bx(-60, -60, 1140, 1980, M.earth) + `<circle cx="${r.fire.x}" cy="${r.fire.y}" r="110" fill="${E.flame}"/>`, light: "", at: { tableTop: top } }; }
