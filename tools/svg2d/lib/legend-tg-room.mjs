// What are you eating, Grandma?: THE BEDROOM, every view of it, and its light. R1 (Opus 5.6), 26 Dec 2026. Framings = legend-tg-plan.mjs, colours = legend-tg-look.mjs. Views to the north + dispatcher here; the kit (pens, wood, cloth, things), the place under the bed and the south wall = legend-tg-room2.mjs.
// ============================== USAGE ==============================
//   import * as TR from "./legend-tg-room.mjs";   per frame: TL.resetIds(); TL.mood("lamp" | "moon") FIRST; const R = TR.room("BED", { t });
//   NORTH views (BED CHEEK GLASS POV SHADOW ASK NUT THREAD WIND DARK END LAST TALL TABLE EDGE BEDOUT):
//     R.back -> Grandma, the girl (bodies) -> R.mid (quilt, sheet over their laps) -> hands, tail, thread that lie ON the quilt -> R.front (table) -> P1's glass and lamp -> R.light -> TL.grade() TL.vignette() TL.grain()
//   BOYF (looking in under the bed): R.back -> the boy -> R.mid (rail and quilt hem) -> her hand -> R.front -> R.light
//   UNDER FACEDOWN TWO TWIG LOOK DOOR LIPS (from under the bed): R.back (floor, room, door) -> whatever HANGS from the bed (girl, Grandma, her hand) and stands in the room -> R.mid (slats, front rail, quilt corner) -> boy, bowl, thread, twig -> R.front -> R.light
//   ANKLE BOWL SACK (floor) DOORWAY SOUTH GIRLUP SHUT (south wall): R.back -> everybody -> R.front -> R.light. SHUT: her hand lies on R.at.leaf.
//   A push / drift = one <g transform="${TP.push(...)}"> round all of it (120 px spare past every edge).
//   o (all optional)
//     t seconds      flick 0..1 (default TR.flicker(t)): give the SAME number to P1's lamp and to people's rims
//     out 0..1       the lamp dies (0 burning .. 1 out). Default follows the mood: TL.mood("lamp", "moon", u) -> out u. A number overrules.
//     moon 0..1      strength of the moonlight (default: .55 in moon, 0 in lamp; 35: 0.15 -> 1)
//     breath 0..1    the quilt over the bodies rises a little (BED CHEEK SHADOW ASK WIND END; e.g. .5 + .5 * sin(t * 1.6))
//     flat { press 0..1 }   POV: the hand presses the small flat blanket and the dent deeper
//     door 0..1      south views: 0 shut .. 1 wide open (default 1; DOOR, UNDER, TWIG ... 1; SHUT: 1 -> 0)
//     cam 0..1980    TALL: screen y of the top of the picture. Everything is in PICTURE px (y 0..3900): put it in <g transform="translate(0 -cam)">, light too. Only what the camera sees is drawn.
//     table false    BED END LAST POV: no table      hide ["windmill", ...] leaves a thing away      shadow false   BED WIND: no shadow of Grandma on the planks
//   returns { back, mid, front, light, at }: strings and at: light { x, y, r, k 0..1, col } (main light, k = strength now) · tableTop y · quiltTop y at x 540 · rail [y0, y1] · floor y · door [x, y, w, h] · leaf [[TL TR BR BL]] of the door leaf · vp [x, y]
//   TR.flicker(t, seed = 1) -> 0..1 (mean .8)     TR.dust(t, { box, n, a, moon, seed }) -> few big slow motes, draw after R.light
// Pure function of (view, o, mood). Test: node legend-tg-room-proof.mjs check
import * as TL from "./legend-tg-look.mjs";
import * as TP from "./legend-tg-plan.mjs";
const { M } = TL;
export const VIEW_NAMES = Object.keys(TP.VIEWS).filter((v) => v !== "YARD");
export const flicker = (t, seed = 1) => { const s = seed * 2.1; return TL.clamp(0.8 + 0.1 * Math.sin(t * 7.3 + s) + 0.06 * Math.sin(t * 12.7 + s * 1.7) + 0.05 * Math.sin(t * 19.1 + s) - 0.25 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.13 + s) * Math.sin(t * 0.71 + s), 10)); };
export const dust = () => "";
export function room(view, o = {}) { const v = TP.VIEWS[view], H = v.tall ?? 1920, r = (y0, y1, c) => `<rect x="-120" y="${y0}" width="1320" height="${Math.max(0, y1 - y0)}" fill="${c}"/>`, one = (q) => [].concat(q)[0]; void o;
  let back = r(-120, H + 120, M.wall), mid = "", front = ""; if (v.slats) { back += r(v.wallBase, 2040, M.floor); mid = r(-120, v.rail[0], M.slat) + r(...v.rail, M.bedD); } else if (v.rail) back += r(v.rail[1], v.floor ?? 2040, M.under) + r(v.floor ?? 1920, H + 120, M.floor) + r(...v.rail, M.bed); else if (v.floor) back += r(v.floor, 2040, M.floor);
  if (v.quilt) mid += r(one(v.quilt), v.rail?.[0] ?? 2040, M.quilt); if (v.tableY) front = `<rect x="380" y="${v.tableY}" width="820" height="400" fill="${M.table}"/>`; if (v.door) back += `<rect x="${v.door[0]}" y="${v.door[1]}" width="${v.door[2]}" height="${v.door[3]}" fill="${M.night}"/>`;
  return { back, mid, front, light: "", at: { light: { x: v.lamp?.[0] ?? 900, y: (v.lamp?.[1] ?? 1500) - 200, r: 900, k: 1, col: TL.E.pool }, tableTop: v.tableY, quiltTop: one(v.quilt), rail: v.rail, floor: v.floor ?? v.wallBase, door: v.door } }; }
