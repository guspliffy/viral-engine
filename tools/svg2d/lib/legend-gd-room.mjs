// Godfather Death: THE ROOM, the bed that turns, the cradle (S1, 23 Dec 2026). Geometry = legend-gd-plan.mjs, colours = legend-gd-look.mjs. Proof: legend-gd-room-proof.mjs.
// ============================== USAGE ==============================
//   import * as GR from "./legend-gd-room.mjs";   per frame: GD.resetIds(); GD.mood(...) FIRST;  const R = GR.room("DOORLOW", t, { door: 1, lamp: 1 });
//   room(view, t, st) -> { back, doorFront, mid, front, over, at }   svg strings, frame px at push 0, complete, 80 px bleed. A push = ONE <g transform="${GP.push(...)}"> round set + people + Death.
//   LAYER ORDER, every view:   back -> [Death's coat / hump / body, anybody BEHIND the bed] -> doorFront -> [Jakob where he stands behind the head board: HEADJ] -> mid -> [people in the bed, bare feet] -> front (quilt) -> [people beside the bed, hands ON the quilt, Death's head + arm, frost] -> over
//     doorFront = door frame + open leaf once more (views with a door only, else ""): it cuts his coat, his head and arm come after it. `back` already holds it: without Death you may leave it out.
//     W's frost on the quilt goes right after front:  frostOn(R.at.quilt.d, { from: R.at.quilt.from, to: R.at.quilt.to, u }) (from = her feet, to = her waist).
//   st, ALL views (plain numbers): lamp 0..1 (gold pool, flame; 0 = out; take GP.STATE) | door 0..1 (0 shut, latch lifts to .05, then the leaf swings in; default 1; cold light on floor + bed grows with it) | rock = the cradle's angle in degrees (-6..6)
//   view      mood         its own st, and what lies where
//   DOORLOW   lamp         back room, door, cradle's inside; mid cradle side, footboard, sheet, pillow; her feet + her body go BETWEEN mid and front
//   HEADJ     lamp         Jakob before mid (his hands after mid, on the board's edge); Anna between mid and front. The bed swings: give mid + Anna + front one common transform (up to 60 px / 4 degrees)
//   TOP       lamp         deg 0..180 (0 feet to the door; clockwise) scrape 0..1 (marks + pushed rug; default deg / 180) baby 1 | 0. mid + front turn by themselves; draw people who lie in the bed UPRIGHT at at.a0 (head up) inside <g transform="${R.at.bedT}">.
//                          Jakob, Death, frost in the frame: at.head, at.foot (the footboard's edge), at.to(x, y) = any point of the unturned bed -> frame px. Death after front.
//   TOPCARD   hope         turn (camera, degrees). deg is 180. GP's anchors (j top, a bottom, frame px) inside <g transform="${R.at.bedT}"> (= only the camera turn), between mid and front; hands on the quilt after front, same <g>
//   UNDER     lamp         Anna between mid and front, Death.back after back, his face + hand last
//   DFACE     lamp         back only: night, dark beams, soft lamp edge at the right
//   CRADLECLOSE lamp | CRADLE cold, dawn, past:   baby (at.b) + anything lying IN it between back and mid; fist, Death's finger, hand on the rim after mid. All at.* follow `rock`; at.rockT(x, y) = the cradle's own px -> frame.
//                          CRADLE past: 1 (with mood "past"): brown blanket, dead man's bed corner in mid (his hand after mid, over at.bedEdge), candle just out (at.candle, thread of smoke is in). Dawn: dawn 1 comes by itself with mood "dawn"
//   BESIDE    lamp         doorFront -> mid -> Anna + Jakob -> front (the quilt hides his legs)
//   EAR       lamp, past   back only (past: 1 = the doctor's shelf of the memory)         EARWALL  cold   back only          DOORGO  lamp   back + doorFront
//   FOOT      cold         gap 1..0 (bed 74 px off the wall -> against it), bang = PROGRESS 0..1 of the blow (0 none; feed (t - t0) / 0.9): shake + dust; at.dx = move Anna by it. mid bed, pillow; Anna; front quilt; Jakob last. mound 0..1 (somebody more under the quilt)
//   SIDEBED   hope         like FOOT, nearer; mound 0..1 = the quilt drawn over Jakob
//   KNOCK     cold         back; Death's coat; mid (wall edge, board, quilt corner); his hand; Jakob. at.edgeY = top edge of the board, at.seam = wood meets plaster
//   WALL      cold         bed 0..1 (ripped towards us, gap at the wall); mid footboard, front quilt with her two feet (at.footL, at.footR, at.z = how much it has grown); arms, wax and Jakob after front; what comes out of the wall before mid if it stays behind the board
//   FLOOR     cold         back floor, cradle; mid bed, leg; wax after mid (at.legFoot, at.cradleFloor)
//   BEDSIDE   cold         back wall, shelf, window; mid head board, pillow; Anna; front quilt with knees; Jakob and the baby after front
//   NOSE      hope         back room + wax wall; mid post + quilt over her feet; Jakob; front quilt over his back; Death last         JEND blue   back, mid board + quilt under him; Jakob; front quilt over him
//   FEET      hope, blue, dawn     mid head board, pillow; her head AND his feet; front quilt (at.hem = its edge at his ankles)
//   FEETWIDE  dawn         cold 0..1 (blue light round the cradle), rock; mid = cradle side + head board, else like FEET; at.b the baby (between back and mid)
//   at, every view: light { x, y, warm } (rims) + the names above; at.quilt { d, from, to } in frame px (TOP / TOPCARD: in the bed's px: wrap with at.quilt.T); at.map(u, v) = a point of the quilt (u her right 0 .. left 1, v 0 waist .. 1 foot), the same patch in every view.
//   For Death's gold edge: the lamp hangs at at.light. Blend modes live inside the layers: transforms round them are fine, opacity / filter / clip round one layer alone is not.
// Pure function of (view, t, st). Everything moves a little by itself (flame, lamp, herbs, mist, cloud, curtain, stars, her breath under the quilt).
import * as GD from "./legend-gd-look.mjs";
import { setDawn } from "./legend-gd-room-kit.mjs";
import { DRAW1 } from "./legend-gd-room-views1.mjs";
import { DRAW2 } from "./legend-gd-room-views2.mjs";
import { DRAW3 } from "./legend-gd-room-top.mjs";
const DRAW = { ...DRAW1, ...DRAW2, ...DRAW3 };
export const VIEWS = () => Object.keys(DRAW);
export const SIZE_MAX = 230;      // KB per view
// how much of the present mood is "dawn" (the look keeps no name of it): the sky's own blue tells
const lum = (h) => parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11, NIGHT = (() => { const r = {}; for (const m of ["lamp", "dawn"]) { GD.mood(m); r[m] = lum(GD.M.night); } GD.mood(); return r; })();
const dawnNow = () => GD.clamp((lum(GD.M.night) - NIGHT.lamp - 25) / (NIGHT.dawn - NIGHT.lamp - 25));
const NUM = ["lamp", "door", "bed", "gap", "bang", "cold", "mound", "past"];
export function room(view, t = 0, o = {}) {
  if (!DRAW[view]) throw new Error(`gd room: no view "${view}" (have ${VIEWS().join(", ")})`);
  const dn = dawnNow(), st = { lamp: dn > 0.5 ? 0 : 1, door: 1, dawn: dn, past: 0, rock: 0, bed: 0, gap: 0, bang: 0, cold: 0, mound: 0, deg: 0, turn: 0, ...o }; for (const k of NUM) { if (!Number.isFinite(+st[k])) throw new Error(`gd room ${view}: st.${k} is not a number`); st[k] = GD.clamp(+st[k]); }
  setDawn(GD.clamp(st.dawn)); const r = DRAW[view](t, st), pack = (s) => (s ? GD.compact(s, { id: GD.uid("c") }) : "");
  return { back: pack(r.back), doorFront: pack(r.doorFront), mid: pack(r.mid), front: pack(r.front), over: pack(r.over), at: r.at };
}
