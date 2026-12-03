// Erlking legend: the CUT-OUT PUPPET king (Jonny 3 Dec 2026: "trace Sol's king" over code drawing). Flat SVG parts traced from Sol's part sheets
// (assets/svg2d/erlking/*.svg, see its README.md) joined at measured pivots. Target look: design/erlking-style-1-king.jpg + erlking-style-3-frame0.jpg.
//
// USAGE  import * as EKP from "./legend-erlking-puppet.mjs";   (EK.king({ look: "trace", ... }) in legend-erlking-king.mjs routes here too)
//   EKP.king(o) -> { svg, layers: { back, ribbons, arm }, m }   one whole king (3 Dec fix-libs-1: svg = the one group = back + ribbons + arm; layers = each its own tint / moon-rim / grain group: draw EITHER svg OR
//                     the three layers, never both. back = ribbons behind + far arm + body + 6 ribbons + band + neck + head + eye glow + drops; ribbons = RIB.after (sorted ribbons 2, 5, 8, below the hem
//                     line, for AFTER the horse / riders); arm = the primary arm + hand (after the riders). o.groundRibbons true: ribbons 1 + 4 run FORWARD along the ground 5 / 10 deg (length x1.3, behind
//                     the robe; 34 / side only). o.afterFan null: [r1, r2, r3] deg from vertical for the 3 ribbons of layers.ribbons (- = forward / right; proof [-35, -50, -65] crosses the hind legs).
//     headTurn null: u 0..1 = head-profile -> head-turn -> head-lure (3 drawings, cross-dissolve ~2 frames at each swap, headRot eased by HEAD_TURN_RING so the neck rings stay level; ignores o.head). Strip: ek-sheets trace-headturn-strip.
//   o keys and defaults:
//     view "34" | "front" | "side"   ("34")      body-34 / body-front / body-side
//     head "head-lure" ("head-lure"; "head-front" for view front) any of head-lure, head-profile, head-whisper, head-crack, head-cold, head-turn,
//                                                head-end, head-front ("lure" without the prefix works too)
//     headRot (deg about the head's neck point, + = clockwise = the face tips forward/down for a king facing right; default NECK[view].rot with a neck
//                                                (34: 20 = the face ~20 deg down), HEADROT[view] without one)
//     neckLen (34 / side 0.55, front 0)          the bare neck tube, x the head part's height; 0 = the head sits on the body's ring as before
//     neckBend 0 (Sol P1 item 8: x the tube length, the curve's control point pushed UP: 0.25 = a hook that rises out of the collar and bends forward); neckUnder false (true: tube drawn behind the body so the collar covers the joint)
//     neckAngle (34: 10, side: 45, front: -)     deg BELOW horizontal toward the facing side (side = shot 9: bending to the ear); see NECK below
//     arm "reach" | "hang" | null ("reach")      the PRIMARY arm: view 34 = the near shoulder (drawn over the head), front = the viewer's right
//                                                shoulder, side = the one shoulder. armRot 0 (deg about the shoulder, + = clockwise)
//     hand <hand name> ("hand-offer")            hand-offer, hand-reach, hand-grip, hand-rest, hand-frost, hand-cover (or without "hand-"), null = none;
//                                                the bare hand (its cuff clipped away at the cuff/skin edge) sits on the end of the bare forearm;
//                                                handRot 0 (deg about the wrist, extra); gripObject false (true keeps hand-grip's pale stick)
//     arm2 "hang" (34 + front; side: none), arm2Rot 0, hand2 "hand-rest", hand2Rot 0: the SECOND arm (34: the far shoulder, drawn BEHIND the body;
//                                                front: the viewer's left shoulder, mirrored)
//     ribbons true    9 fog ribbons stream back and down from under the robe (fan 60..20 deg, front view -35..+35, see RIB), alternately behind and in
//                     front of the hem, and sway (4 deg, 2.6 s) + slow drift; fog true: ground fog under the ribbon tips (+-20 px, 6 s)
//     LIFE (always, from t): drift x +-6 / y +-4 px (5.3 / 4.1 s), head +-1.5 deg (4.3 s), arms +-2, hands +-3 deg, eye glow pulse 0.12-0.22 (3 s),
//                     a frost drop (M.flowerL, 4 x 6 px at k 1) from a hair tip every 1.2 s, falling 60 px
//     mood true, tint 0.25: the whole puppet pulled toward the night LK.M.sky1 (feColorMatrix, luminance kept so the face stays lightest); moon rim on the
//                     moon side (o.moon = [x, y] px of the moon, or moonDir [-0.5, -0.87]) in M.moon at 0.5; grain true: LK.grain(7, 0.045) inside his
//                     silhouette (the sets' grain); a fog band (lightBlobs M.fog / fogL) over the lowest 25 % of the ribbons
//     glow false      pale ice-blue LK.lightBlobs round the face (alpha 0.18 at the centre); head-turn always gets an underlight blob (under 0 = off)
//     t 0 (s)  x 540, y 1700 (px: the ORIGIN = the hem's centre on its lowest point; the ribbons hang below it)  k 1 (px per body-sheet px)
//   m (px): head (face centre), neck (the body's collar point = the tube's root), shoulder (primary), wrist, tip (hand's far end), shoulder2, wrist2, hem, ground, k
//   EKP.frost(name, x, y, k, rot, prog 1)  frost1-4, origin = the stem's foot (bottom centre); never over 90 px on screen: a bigger k draws the piece at 90 px + frost() ferns (sets lib) for the rest.  EKP.ice(name, x, y, k, rot)  ice1-6, origin = the top centre.
//   EKP.arm(o) -> { svg, wrist, tip }  one arm + hand alone: o.arm, x, y (= the shoulder point), k, armRot, hand, handRot, mirror, gripObject, handTo / handU (below).
//     armLook (3 Dec, MISSING 8): o.t (s, the 1x clock) = LIFE (arm +-2 deg 3.7 s, hand +-3 deg 2.9 s, as the king's primary arm; no drift, the shoulder stays at x, y; wrist / tip include it),
//     tint (o.tint 0.25, o.mood), moon rim (o.moon [x, y] px | o.moonDir [-0.5, -0.87]) and grain (o.grain) like the king; o.look false = the bare round-1 arm. Add K.fogOver on the board.
//   handPose (3 Dec, MISSING 20; king: handTo / handU / hand2To / hand2U, same on EKP.arm): `hand: "reach", handTo: "grip", handU: 0..1` = the drawing change as a MOVE, no dissolve: before u 0.5 the
//     first drawing turns about the wrist + squashes along the forearm (ease-in), at u 0.5 it swaps on the aligned frame, then the second eases out of the same turn to rest; u 0 / 1 = plain
//     hand / handTo; run u 1 -> 0 for the reverse. Wanted: ~0.25-0.4 s (3-5 frames at 12 fps). Per-pair turn + squash in HPOSE (reach>grip, cover>rest; others HPOSE.def).
//   kingForm (3 Dec, MISSING 7): king o.form 0..1 (1 = default, whole king): 5 height zones (crown -> lowest ribbon) close from fog into solid, crown first, fog haze between; 1 -> 0 = the banding.
//   kingMirror (3 Dec, MISSING 12): king o.mirror true = faces screen-left (art, arms, eyes, drops flipped about x; m mirrored; tint / rim / grain wrap NOT flipped: the rim stays on the moon side;
//     moon / moonDir are screen directions).
//   EKP.frame0(t) -> king opts for frame 0 (the hook behind the horse: lure head level, reach arm, hand-reach; placed like EK.frame0 v6).
//   EKP.part(name) -> { inner, w, h, paths }   EKP.resetIds()  once per page (mask / clip ids).
// SIZES (k 1): body-34 546 x 771, head ~ 340 x 365 incl. crown (face hairline->chin ~140), arm-reach 503 long at SHEET.arm 0.6, ribbons ~395 long.
// SIZES (k 1) neck tube 0.55 x 364 x 0.88 = 176 px. Whole king (34, reach + hang, hand, 9 ribbons, fog) is ~1.44 MB of SVG text. Deterministic: phases from a hash of the part name, no clock, no random.
// Light: none baked in; the scene's LK.grade()/vignette do the mood. Colours of the optional blobs come from LK.M (call LK.mood first).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as LK from "./legend-erlking-look.mjs";
import { frost as fernFrost } from "./legend-erlking-sets.mjs";   // frost ferns for what a traced frost piece may not cover (3 Dec fix-libs-6)

const DIR = fileURLToPath(new URL("../../../assets/svg2d/erlking/", import.meta.url));
const D = Math.PI / 180, TAU = Math.PI * 2;
const F = (v) => Math.round(v * 100) / 100;
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
let UID = 0;
export function resetIds() { UID = 0; }
const nid = () => `ekp${UID++}`;

// ---- parts: read once, outer <svg> stripped; numbers above 1 decimal are rounded (the traced files are integer / 1 decimal already)
const CACHE = new Map();
const r1 = (s) => s.replace(/(\d+\.\d)\d+/g, "$1");
export function part(name) {
  if (CACHE.has(name)) return CACHE.get(name);
  const s = readFileSync(DIR + name + ".svg", "utf8"), tag = s.match(/<svg[^>]*>/)[0];
  const w = +tag.match(/\swidth="([\d.]+)"/)[1], h = +tag.match(/\sheight="([\d.]+)"/)[1], paths = (s.match(/<path[^>]*\/>/g) || []).map(r1);
  const p = { name, w, h, paths, inner: paths.join("") }; CACHE.set(name, p); return p;
}
// relative scale of each source sheet (body sheet = 1), fitted to erlking-style-1-king.jpg: robe 771 px ~ Sol's robe 760 -> body 1; Sol's face hairline->chin
// ~130 vs head-lure ~138 (0.94) and Sol's crown->chin / robe 0.27 vs ours 0.32 (0.83) -> head 0.88 (between); Sol's shoulder->wrist ~450 vs arm-reach 818 (tab->forearm end) and Sol's hand ~150 vs hand-offer ~260 -> arm 0.6
// (0.55 by length, 0.6 keeps the bell sleeve nearer Sol's); Sol's ribbons ~400 below the hem vs rib ~395 -> fog 1.
export const SHEET = { body: 1, head: 0.88, arm: 0.6, fog: 1 };
const sheetOf = (n) => n.startsWith("body") ? "body" : n.startsWith("head") ? "head" : (n.startsWith("arm") || n.startsWith("hand")) ? "arm" : "fog";

// ---- PIVOTS, in each part's own px (the SVG's width/height space). How each was found (scratch scripts, 3 Dec: every SVG rasterised with playwright at 1:1,
// numpy on the alpha / gold pixels, plus 3x zoom grids of each tab read by eye):
//   heads  ring = bbox of the gold pixels (R>200, G>140, B<110) in the bottom 20 % rows; neck = centre of the ring's BOTTOM edge. The pale stub under
//          the ring is cut by the head mask (neck column below the ring = 0).
//   bodies (fix round 2: no tab relies on covering) EVERY tab (neck + all shoulders) is clipped out by a clipPath, arm or not; a tab inside the robe
//          (body-34 near, body-side one; tab = its box incl. the ink outline, getBBox of its paths + 1-2 px) gets S.patch under the hole: 8 px rows of the
//          robe colour left / right of the box (mode of the 7 px beside it, leaf / ink pixels replaced by the nearest robe colour by hand).
//          neck = centre of the gold ring's TOP edge (= where the neck tab meets the ring; 3x grid). Pivot rule of the brief was "tab top": moved to the ring
//          top so the head's ring sits ON the body's ring and the tab (clipped away by tabNeck, it sticks out beyond the robe) leaves no gap.
//          neckAxis = the ring's tilt (deg, the neck leans that much right of vertical). sh.c = shoulder tab centre (rect paths with area/bbox = 1:
//          body-34 #36, body-front #33/#35, body-side #22; the tilted body-34 far tab from the 3x grid); sh.top = tab top centre 4 px higher (arm-hang
//          hangs from there so its leaves overlap the tab top). sh.tab = the tab polygon (always clipped). hem = lowest opaque y every 20 px (alpha scan), x0..x1 = the hem span.
//   arms   sh = centre of the pale shoulder tab (arm-reach: x 8-95 y 70-203; arm-hang: rect path #27 68-168 x 11-22); the tab paths are dropped (drop) and
//          the dark under-shape left of / above the leaves cut (cut); inside tabBox only the light (leaf) paths + a 5 px rim (their ink) are kept, so no tab block shows; wrist = centre of the bare forearm's cut end (alpha scan
//          of the last column / row); axis = the forearm's direction (centres 60 px apart: reach -5.7 deg, hang 90).
//   hands  open = centre of the cuff's open end, axis = the cuff's axis (normal of the open edge; the hand's direction along the forearm). Fix round 2:
//          edge = the cuff/skin boundary every 8 rows (gold band's right edge per row + 7 px; rows outside the wrist's skin span + 26 px so the cuff's
//          corners go too); everything left of it is clipped away. wrist = that edge's x at the middle of the wrist's skin rows (the bare hand's cut end,
//          ~48-64 px tall vs the forearm's 48); it sits HAND_OVERLAP px back over the forearm's cut end. hand-grip stick = 2 polygons (3x grid) clipped
//          unless gripObject.
//   ribbons top = centre of the first opaque rows (alpha scan); they are tucked 95 px under the hem (the pale chevron band at the top stays under the robe).
export const PIVOTS = {
  "body-34": { neck: [458, 108], neckAxis: 25.7, tabNeck: [[414, 86.7], [511, 133], [532.7, 88], [435.7, 41.7]],
    sh: { near: { c: [259.5, 193.5], top: [259.5, 137], tab: [[237, 131], [282, 131], [282, 254], [237, 254]],
            patch: [[131, "#d9c9cd", "#7067aa"], [139, "#d9c9cd", "#7067aa"], [147, "#d9c9cd", "#9e8ac8"], [155, "#d9c9cd", "#9e8ac8"], [163, "#d9c9cd", "#9e8ac8"], [171, "#d9c9cd", "#9e8ac8"],
              [179, "#a295c1", "#9e8ac8"], [187, "#978bbf", "#9e8ac8"], [195, "#a697c2", "#8e7dbd"], [203, "#7970b5", "#8e7dbd"], [211, "#7970b5", "#8e7dbd"], [219, "#7970b5", "#9887c0"],
              [227, "#7970b5", "#9887c0"], [235, "#7970b5", "#9887c0"], [243, "#7970b5", "#9887c0"], [251, "#9181c3", "#9887c0"]] },
          far: { c: [519, 233], top: [520, 183], tab: [[503, 184], [538, 184], [528, 285], [494, 285]] } },
    hem: { x0: 8, x1: 470, prof: [[8, 753], [28, 761], [48, 762], [68, 755], [88, 746], [108, 740], [128, 743], [148, 752], [168, 758], [188, 756], [208, 749], [228, 741], [248, 742], [268, 750], [288, 760], [308, 762], [328, 757], [348, 746], [368, 740], [388, 744], [408, 753], [428, 757], [448, 750], [468, 742]] } },
  "body-front": { neck: [192, 37.5], neckAxis: 0, tabNeck: [[148, 37], [236, 37], [236, -2], [148, -2]],
    sh: { R: { c: [319, 141.5], top: [319, 92], tab: [[303, 94], [335, 94], [335, 189], [303, 189]] }, L: { c: [57, 142], top: [57, 92], tab: [[40, 94], [74, 94], [74, 190], [40, 190]] } },
    hem: { x0: 8, x1: 348, prof: [[8, 660], [28, 666], [48, 665], [68, 660], [88, 660], [108, 667], [128, 674], [148, 673], [168, 666], [188, 660], [208, 662], [228, 670], [248, 674], [268, 671], [288, 663], [308, 661], [328, 665], [348, 666]] } },
  "body-side": { neck: [332.2, 54.3], neckAxis: 52, tabNeck: [[305, 19.6], [359.4, 89], [406.6, 52], [352.2, -17.4]],
    sh: { one: { c: [272.5, 143.5], top: [272.5, 91], tab: [[253, 93], [290, 93], [290, 203], [253, 203]],
            patch: [[93, "#7f7b90", "#7f7b90"], [101, "#887fb5", "#887fb5"], [109, "#887fb5", "#887fb5"], [117, "#9288bf", "#9288bf"], [125, "#9a90c7", "#9a90c7"], [133, "#9784c5", "#9784c5"],
              [141, "#9784c5", "#3f3674"], [149, "#8b7bbd", "#3f3674"], [157, "#8b7bbd", "#3f3674"], [165, "#8b7bbd", "#3f3674"], [173, "#8b7bbd", "#3f3674"], [181, "#8b7bbd", "#3f3674"],
              [189, "#4b4c81", null], [197, "#4b4c81", null]] } },
    hem: { x0: 8, x1: 268, prof: [[8, 651], [28, 658], [48, 657], [68, 650], [88, 648], [108, 655], [128, 660], [148, 657], [168, 651], [188, 653], [208, 660], [228, 659], [248, 653], [268, 652]] } },
  "arm-reach": { sh: [51.5, 136.5], wrist: [830, 155], axis: -5.7, anchor: "c", drop: [14, 30, 61], cut: [[-1, -1], [20, -1], [20, 440], [-1, 440]], tabBox: [8, 68, 96, 205] },
  "arm-hang": { sh: [118, 16], wrist: [119, 575], axis: 90, anchor: "top", drop: [27, 70, 110], cut: [[-1, -1], [223, -1], [223, 22], [-1, 22]] },
  "hand-offer": { open: [7, 107], axis: 0, wrist: [80.7, 90], edge: [[109, 54], [104, 62], [88, 66], [84, 74], [82, 82], [80, 90], [78, 98], [77, 106], [76, 114], [101, 118], [101, 126], [100, 134], [100, 142], [100, 150], [100, 155]] },
  "hand-reach": { open: [8, 134], axis: 0, wrist: [74.5, 114.5], edge: [[107, 77], [111, 81], [98, 85], [81, 89], [79, 97], [76, 105], [74, 113], [72, 121], [71, 129], [71, 137], [70, 141], [96, 145], [95, 153], [94, 161], [94, 169], [94, 177], [94, 186]] },
  "hand-grip": { open: [18, 162], axis: 9, wrist: [74.3, 153], edge: [[108, 115], [102, 123], [85, 127], [81, 135], [77, 143], [74, 151], [71, 159], [70, 167], [68, 175], [68, 179], [93, 183], [93, 191], [92, 199], [92, 207], [90, 215]],
    stick: [[[204, 0], [285, 0], [285, 62], [252, 62], [235, 50], [214, 45], [195, 45]], [[80, 270], [205, 270], [190, 205], [186, 170], [143, 167], [100, 190]]] },
  "hand-rest": { open: [7, 55], axis: 0, wrist: [61.9, 56.5], edge: [[89, 23], [96, 27], [83, 31], [71, 35], [67, 43], [63, 51], [60, 59], [58, 67], [56, 75], [56, 79], [81, 83], [81, 91], [81, 98]] },
  "hand-frost": { open: [8, 125], axis: 0, wrist: [64.6, 113.5], edge: [[93, 74], [76, 78], [73, 82], [66, 86], [65, 90], [69, 94], [67, 102], [65, 110], [62, 118], [61, 126], [60, 134], [58, 142], [58, 150], [83, 154], [82, 162], [82, 170], [82, 178]] },
  "hand-cover": { open: [22, 85], axis: 11.8, wrist: [77.5, 59], edge: [[102, 24], [89, 28], [86, 32], [82, 40], [79, 48], [77, 56], [75, 64], [73, 72], [73, 80], [71, 88], [97, 92], [96, 100], [96, 108], [94, 116], [94, 124], [94, 132], [94, 140], [95, 143]] },
  "head-lure": { ring: [142, 321, 179, 333] }, "head-profile": { ring: [150, 322, 182, 333] }, "head-whisper": { ring: [137, 318, 165, 331] },
  "head-crack": { ring: [150, 319, 189, 333] }, "head-cold": { ring: [146, 317, 186, 330] }, "head-turn": { ring: [157, 327, 190, 330] },
  "head-end": { ring: [153, 328, 187, 341] }, "head-front": { ring: [158, 325, 216, 340] },
  rib: { rib1: [62, 8], rib2: [57.5, 8], rib3: [54.5, 8], rib4: [59.5, 8], rib5: [55, 8], rib6: [57.5, 8], rib7: [60.5, 8], rib8: [56, 8], rib9: [54.5, 8] },
};
for (const [n, p] of Object.entries(PIVOTS)) if (n.startsWith("head-")) p.neck = [(p.ring[0] + p.ring[2]) / 2, p.ring[3]];
// LIFE (Jonny 3 Dec 18:48 "not still frames"): eyes = the cyan eye pixels' centre (B>190, G>150, R<140, B-R>80, middle band; ice false hits removed by eye;
// head-cold has none: its eyes are dark); tips = local lowest points of the alpha in the bottom 20 % (hair / drip ends) where the frost drops leave.
export const LIFE = {
  "head-lure": { eyes: [[217, 170], [257, 188]], tips: [[62, 348], [201, 343], [235, 355]] }, "head-profile": { eyes: [[215, 162]], tips: [[56, 348], [67, 349], [201, 351], [218, 343]] },
  "head-whisper": { eyes: [[221, 199]], tips: [[51, 349], [189, 355], [225, 368], [250, 342]] }, "head-crack": { eyes: [[225, 178], [266, 194]], tips: [[63, 352], [217, 359], [249, 350]] },
  "head-cold": { eyes: [], tips: [[59, 348], [91, 349], [210, 352], [245, 345]] }, "head-turn": { eyes: [[213, 207], [267, 188]], tips: [[64, 346], [115, 348], [212, 355], [248, 352]] },
  "head-end": { eyes: [[235, 182]], tips: [[67, 358], [87, 359], [209, 365], [239, 357]] }, "head-front": { eyes: [[159, 164], [218, 163]], tips: [[114, 370], [146, 363], [258, 370]] },
};
const wav = (t, per, ph) => Math.sin(TAU * (t / per + ph));
const rgbOf = (c) => { c = String(c ?? "#888888"); if (c[0] === "#") { const v = parseInt(c.slice(1, 7), 16); return [v >> 16, (v >> 8) & 255, v & 255]; } const m = c.match(/[\d.]+/g) || [136, 136, 136]; return m.slice(0, 3).map(Number); };
export const HEAD_TURN_RING = [-1.9, 5.9];   // the neck-ring tilt (deg, gold pixels' major axis) of head-profile and head-lure: headTurn eases headRot by the difference
export const HEADROT = { 34: 25.7, front: 0, side: 52 };   // default headRot per view = the body's neckAxis: the head's ring lies flush on the body's ring
const BODY = { 34: "body-34", front: "body-front", side: "body-side" };
const SLOTS = { 34: ["near", "far"], front: ["R", "L"], side: ["one", null] };
const GFOG = { 34: "gfog1", front: "gfog2", side: "gfog3" };
const nm = (pre, v) => v == null ? null : (String(v).startsWith(pre) ? String(v) : pre + v);

// ---- helpers: a placement maps part px -> page px: p = at + R(rot) * diag(sx, sy) * (q - pv)
const place = (at, rot, sx, sy, pv) => { const c = Math.cos(rot * D), s = Math.sin(rot * D);
  return { tf: `translate(${F(at[0])} ${F(at[1])}) rotate(${F(rot)}) scale(${F(sx)} ${F(sy)}) translate(${F(-pv[0])} ${F(-pv[1])})`,
    map: (q) => { const u = (q[0] - pv[0]) * sx, v = (q[1] - pv[1]) * sy; return [at[0] + u * c - v * s, at[1] + u * s + v * c]; } }; };
const polyD = (P) => "M" + P.map((p) => `${F(p[0])},${F(p[1])}`).join("L") + "Z";
const holes = (P) => { const id = nid(); return { id, def: `<clipPath id="${id}"><path clip-rule="evenodd" d="M-5000,-5000H6000V6000H-5000Z${P.map(polyD).join("")}"/></clipPath>` }; };
const lum = (pp) => { const m = pp.match(/fill="#([0-9A-Fa-f]{6})"/); if (!m) return 0; const v = parseInt(m[1], 16); return ((v >> 16) + ((v >> 8) & 255) + (v & 255)) / 3; };
const inner = (name, drop = []) => { const p = part(name); if (!drop.length) return p.inner; const S = new Set(drop); return p.paths.filter((_, i) => !S.has(i)).join(""); };

// one arm (+ hand) with its shoulder pivot at `at` (page px), arm scale ka (page px per arm-sheet px)
export const HAND_OVERLAP = 10;   // arm-sheet px: the bare hand's cut edge sits this far back over the forearm's cut end (hides its ink cap)
// the cuff (and hand-grip's stick unless gripObject) clipped out of a hand part: everything left of the measured cuff/skin edge
const handClip = (Hp, hp, gripObject) => { const E = Hp.edge, L = E[E.length - 1];
  const P = [[[-5, -5], [E[0][0], -5], ...E, [L[0] + 12, L[1]], [L[0] + 12, hp.h + 5], [-5, hp.h + 5]]];
  if (Hp.stick && !gripObject) P.push(...Hp.stick); return holes(P); };
// HANDPOSE (MISSING 20, 3 Dec): a hand drawing change as a MOVE, no cross-dissolve. hs = { to, u }: u 0..1 goes hand -> to (u 0 = the first drawing, 1 = the second; 1 -> 0 plays it back).
// Both halves ease IN to the swap (q 0 -> 1 -> 0, quadratic): the drawing turns about the wrist by HPOSE[pair][0] deg and squashes along the forearm to HPOSE[pair][2] while it
// is still the first one; the swap happens at u 0.5 (the aligned frame, fastest point, no hold); the second drawing starts turned by HPOSE[pair][1] and eases out to 0 / 1.
// Rotation + (deg, + = clockwise on screen, for the unmirrored arm): [out of the first, into the second, squash]. A pair not listed uses HPOSE.def; "a>b" also serves "b>a" reversed.
export const HPOSE = { "hand-reach>hand-grip": [-14, 10, 0.78], "hand-cover>hand-rest": [-10, 8, 0.85], def: [-8, 8, 0.85] };
const hposeOf = (a, b) => HPOSE[a + ">" + b] ?? (HPOSE[b + ">" + a] ? [HPOSE[b + ">" + a][1], HPOSE[b + ">" + a][0], HPOSE[b + ">" + a][2]] : HPOSE.def);
export function handPoseAt(a, to, u) {   // -> { name, rot, sx, sy } for the drawing shown at u
  if (!to || to === a || u == null) return { name: a, rot: 0, sx: 1, sy: 1 };
  u = Math.max(0, Math.min(1, u)); if (u <= 0) return { name: a, rot: 0, sx: 1, sy: 1 }; if (u >= 1) return { name: to, rot: 0, sx: 1, sy: 1 };
  const [ra, rb, S] = hposeOf(a, to), first = u < 0.5, q = first ? (2 * u) ** 2 : (2 - 2 * u) ** 2;
  return { name: first ? a : to, rot: (first ? ra : rb) * q, sx: lerp(1, S, q), sy: lerp(1, 1 + (1 - S) * 0.4, q) };
}
function armAt(armName, at, rot, mirror, ka, handName, handRot, gripObject, hs) {
  const A = PIVOTS[armName], mx = mirror ? -1 : 1, P = place(at, rot, mx * ka, ka, A.sh), cut = holes([A.cut]);
  let body = inner(armName, A.drop), defs = cut.def;
  if (A.tabBox) { const [x0, y0, x1, y1] = A.tabBox, ap = part(armName), id = nid(), S = new Set(A.drop);
    const leaf = ap.paths.filter((pp, i) => !S.has(i) && lum(pp) > 70).map((pp) => pp.replace(/fill="#[0-9A-Fa-f]{6}"/, 'fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"')).join("");
    defs += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${ap.w + 20}" height="${ap.h + 20}"><path fill-rule="evenodd" fill="#fff" d="M-10,-10H${ap.w + 10}V${ap.h + 10}H-10Z${polyD([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])}"/><g clip-path="url(#${id}c)">${leaf}</g><clipPath id="${id}c"><path d="${polyD([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])}"/></clipPath></mask>`;
    body = `<g mask="url(#${id})">${body}</g>`; }
  let svg = `<g transform="${P.tf}">${defs}<g clip-path="url(#${cut.id})">${body}</g></g>`;
  const wrist = P.map(A.wrist), th = rot + Math.atan2(Math.sin(A.axis * D), mx * Math.cos(A.axis * D)) / D;
  let tip = wrist;
  if (handName) { const hpz = handPoseAt(handName, hs?.to ? nm("hand-", hs.to) : null, hs?.u), hN = hpz.name, Hp = PIVOTS[hN], hp = part(hN), phi = Math.atan2(Math.sin(Hp.axis * D), mx * Math.cos(Hp.axis * D)) / D, hr = th - phi + (handRot ?? 0) + mx * hpz.rot;
    const hc = handClip(Hp, hp, gripObject), ha = [wrist[0] - HAND_OVERLAP * ka * Math.cos(th * D), wrist[1] - HAND_OVERLAP * ka * Math.sin(th * D)];
    const Q = place(ha, hr, mx * ka * hpz.sx, ka * hpz.sy, Hp.wrist); svg += `<g transform="${Q.tf}">${hc.def}<g clip-path="url(#${hc.id})">${hp.inner}</g></g>`; tip = Q.map([hp.w - 10, Hp.wrist[1]]); }
  return { svg, wrist, tip, dir: th };
}
// one arm + hand alone, with the king's LOOK (MISSING 8 armLook, 3 Dec: never still, never pasted): LIFE arm +-2 deg (3.7 s) + hand +-3 deg (2.9 s) from o.t (the same phases as the king's primary arm,
// so arm and king agree; no drift: the shoulder stays where o.x / o.y says, so tip solvers stay exact; the returned wrist / tip include the LIFE rotation), then the king's tint (o.mood, o.tint 0.25), moon rim
// (o.moon [x, y] px of the moon, else o.moonDir [-0.5, -0.87]; screen side, never mirrored) and grain (o.grain). o.look false = the bare arm of round 1 (no life, no filter).
export function arm(o = {}) { const look = o.look !== false, t = o.t ?? 0, k = o.k ?? 1, hs = o.handTo ? { to: o.handTo, u: o.handU ?? 0 } : null;
  const r = armAt(nm("arm-", o.arm ?? "reach"), [o.x ?? 0, o.y ?? 0], (o.armRot ?? 0) + (look ? 2 * wav(t, 3.7, 0.3) : 0), !!o.mirror, k * SHEET.arm, nm("hand-", o.hand === undefined ? "offer" : o.hand),
    (o.handRot ?? 0) + (look ? 3 * wav(t, 2.9, 0.6) : 0), !!o.gripObject, hs);
  let svg = `<g>${r.svg}</g>`;
  if (look) { const mid = [((o.x ?? 0) + r.wrist[0]) / 2, ((o.y ?? 0) + r.wrist[1]) / 2], md = o.moon ? (() => { const v = [o.moon[0] - mid[0], o.moon[1] - mid[1]], l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; })() : (o.moonDir ?? [-0.5, -0.87]);
    svg = lookWrap(r.svg, "", o, k, o.x ?? 0, o.y ?? 0, md); }
  return { svg, wrist: r.wrist.map(F), tip: r.tip.map(F) }; }

const hemY = (H, x) => { const P = H.prof; if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };

// ribbons: the top RIB.cut rib px (the pale chevron band) is clipped off; the cut line sits behind the robe (tuck: RIB.tuck body px + half the ribbon's
// width x sin(rot), so a tilted cut edge never pokes out under the hem). Fix round 2 (director, 3 Dec): they STREAM like Sol's: a fan of 9 trailing back
// (away from the facing side = left for 34 / side) and down, rot RIB.fan[0] -> [1] (deg, + = the tip swings back) from the back of the robe to the front,
// staggered lengths sy RIB.sy[0]..[1] (golden-ratio steps), even ribbons behind the robe, odd ones in front of the hem (clipped to below the hem line
// and beyond its ends, so their cut edge never shows on the robe); the first two start from the robe's back edge (RIB.backStart, body px above the hem).
// Front view: a symmetric fan RIB.fanFront (-35..+35) along the hem. Sway 4 deg (2.6 s) + drift 1.5 deg (11 s) as before.
// FIX 3 (3 Dec): layers.ribbons = RIB.after (the 3 ribbons with those sorted indices, drawn AFTER the horse); RIB.ground = ribbons 1 and 4 aimed along the ground FORWARD under the horse's belly
// (34 / side only, o.groundRibbons false = off): [index, degrees above the ground, start x as body px in from the hem's front end], length x RIB.groundLen, drawn behind the robe (they come out at its front end).
export const RIB = { cut: 120, tuck: 20, sx: 0.9, sy: [1.2, 1.9], fan: [60, 20], fanFront: [35, -35], backStart: [[45, 150], [55, 75]], after: [2, 5, 8], ground: [[1, 5, 70], [4, 10, 160]], groundLen: 1.3 };
const frac = (v) => v - Math.floor(v);
// ribbons + ground fog, in body px through the body placement Bp (scale sB) -> { back, front, fog (over all ribbons), tips (body px) }
function ribbonsSvg(view, Bv, Bp, sB, t, fog, groundOn = true, afterFan = null) {
  const H = Bv.hem, names = Object.keys(PIVOTS.rib).slice().sort((a, b) => hash(a + view) - hash(b + view)), fk = SHEET.fog / SHEET.body, facing = view !== "front";
  const hemMax = Math.max(...H.prof.map((p) => p[1])), tips = [];
  let back = "", front = "", rib = "", gfog = "";
  names.forEach((rn, i) => { const u = i / 8, rp = part(rn), ph = hash(rn), fl = hash(rn + "f") < 0.5 ? -1 : 1, G = facing && groundOn ? RIB.ground.find((q) => q[0] === i) : null, sy = lerp(RIB.sy[0], RIB.sy[1], frac(0.5 + i * 0.618)) * (G ? RIB.groundLen : 1);
    const AF = afterFan && RIB.after.includes(i) ? afterFan[RIB.after.indexOf(i)] : null, r0 = G ? -(90 - G[1]) : AF != null ? AF : facing ? lerp(RIB.fan[0], RIB.fan[1], u) : lerp(RIB.fanFront[0], RIB.fanFront[1], u), rot = r0 + 4 * Math.sin(TAU * (t / 2.6 + ph)) + 1.5 * Math.sin(TAU * (t / 11 + hash(rn + "d")));
    const tuck = RIB.tuck + 0.5 * rp.w * RIB.sx * fk * Math.sin(Math.min(90, Math.abs(r0) + 6) * D);
    let top;
    if (G) top = [H.x1 - G[2], hemY(H, H.x1 - G[2]) - 8];
    else if (facing && i < RIB.backStart.length) { const [dx, up] = RIB.backStart[i]; top = [H.x0 + dx, hemMax - up]; }
    else { const v = facing ? (i - RIB.backStart.length) / (8 - RIB.backStart.length) : u, bx = facing ? lerp(H.x0 + 70, H.x1 - 30, v) : lerp(H.x0 + 25, H.x1 - 25, v); top = [bx, hemY(H, bx) - tuck]; }
    const pv = [PIVOTS.rib[rn][0], RIB.cut], cid = nid(), P = place(Bp.map(top), rot, fl * RIB.sx * fk * sB, sy * fk * sB, pv);
    tips.push(place(top, rot, fl * RIB.sx * fk, sy * fk, pv).map([PIVOTS.rib[rn][0], rp.h - 12]));
    const g = `<g transform="${P.tf}"><clipPath id="${cid}"><rect x="-5" y="${RIB.cut}" width="${rp.w + 10}" height="${rp.h}"/></clipPath><g clip-path="url(#${cid})">${rp.inner}</g></g>`;
    if (!G && RIB.after.includes(i)) rib += g; else if (!G && i % 2) front += g; else back += g; });
  // in-front ribbons: only below the hem line (2 px under it, the hem's ink stays on top) or beyond the hem's ends
  const fc = nid(), fc2 = nid(), B = 4000, R = [[H.x0 - B, -B], [H.x0, -B], [H.x0, hemY(H, H.x0) + 2], ...H.prof.map((p) => [p[0], p[1] + 2]), [H.x1, hemY(H, H.x1) + 2], [H.x1, -B], [H.x1 + B, -B], [H.x1 + B, hemMax + B], [H.x0 - B, hemMax + B]];
  const Rp = polyD(R.map(Bp.map));
  front = `<clipPath id="${fc}"><path d="${Rp}"/></clipPath><g clip-path="url(#${fc})">${front}</g>`; rib = `<clipPath id="${fc2}"><path d="${Rp}"/></clipPath><g clip-path="url(#${fc2})">${rib}</g>`;
  if (fog) { const g = GFOG[view], gp = part(g), mx = tips.reduce((a, p) => a + p[0], 0) / tips.length, cx = mx + 20 * Math.sin(TAU * (t / 6 + hash(g))), cy = hemMax + 360;
    const P = place(Bp.map([cx, cy]), 0, fk * sB, fk * sB, [gp.w / 2, gp.h / 2]); gfog = `<g transform="${P.tf}" opacity="0.9">${gp.inner}</g>`; }
  return { back, front, rib, fog: gfog, tips };
}

// NECK (fix round 2, director 3 Dec "the hook"): a bare neck reaching FORWARD out of the leaf collar, the head hanging at its end. A tapered tube from the
// body's neck point toward the facing side: len x the head part's height (head px x SHEET.head), angle deg BELOW horizontal; collar end NECK.w0 x the
// head's ring width, far end NECK.w1 x it (round cap, under the head's ring); skin / shade / ink / gold sampled from head-lure.svg (face skin, the
// neck column's shade, the outline ink, the ring gold); two thin tendon lines; a gold ring at the collar end. rot = the default headRot with a neck
// (+20 = the face tilts ~20 deg down). Front view: no tube (len 0, the head sits on the ring as before, HEADROT).
export const NECK = { 34: { len: 0.55, angle: 10, rot: 20 }, side: { len: 0.55, angle: 45, rot: 52 }, front: { len: 0, angle: 90, rot: 0 }, w0: 0.95, w1: 0.78,   // FIX 5 (3 Dec): head-lure's own tones, a visible taper, 2 tone patches inside
  skin: "#dfd7db", shade: "#a68eab", patch: ["#b9a9c4", "#efe9ee"], tendon: "#7b6b8e", ink: "#0e1112", gold: "#edbf51", goldL: "#face60" };
function neckTube(a, b, w0, w1, kh) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], at = (p, s, q) => [p[0] + u[0] * s + n[0] * q, p[1] + u[1] * s + n[1] * q];
  const gw = 0.3 * w1, a0 = at(a, -0.4 * gw, 0), r1 = w1 / 2, cap = (q) => `A${F(r1)},${F(r1)} 0 0 1 ${q.map(F).join(",")}`;
  const outline = `M${at(a0, 0, -w0 / 2).map(F).join(",")}L${at(b, 0, -r1).map(F).join(",")}${cap(at(b, 0, r1))}L${at(a0, 0, w0 / 2).map(F).join(",")}Z`;
  const shade = `M${at(a0, 0, 0.12 * w0).map(F).join(",")}L${at(b, 0, 0.12 * w1).map(F).join(",")}L${at(b, 0, r1).map(F).join(",")}L${at(a0, 0, w0 / 2).map(F).join(",")}Z`;
  const ten = [-0.2, 0.05].map((q) => `M${at(a, 0.15 * L, q * w0).map(F).join(",")}Q${at(a, 0.5 * L, q * 0.85 * (w0 + w1) / 2).map(F).join(",")} ${at(b, -0.12 * L, q * w1).map(F).join(",")}`).join("");
  const ring = () => `M${at(a, -gw * 0.5, -w0 / 2 - 2 * kh).map(F).join(",")}L${at(a, gw * 0.5, -w0 / 2 - 2 * kh).map(F).join(",")}L${at(a, gw * 0.5, w0 / 2 + 2 * kh).map(F).join(",")}L${at(a, -gw * 0.5, w0 / 2 + 2 * kh).map(F).join(",")}Z`;
  const hi = `M${at(a, -gw * 0.15, -w0 / 2).map(F).join(",")}L${at(a, -gw * 0.15, w0 / 2).map(F).join(",")}`;
  const cid = nid(), ang = Math.atan2(u[1], u[0]) / D, pw = Math.max(w0, w1) * 1.1;
  const pat = `<clipPath id="${cid}"><path d="${outline}"/></clipPath><g clip-path="url(#${cid})"><g transform="translate(${F(a[0])} ${F(a[1])}) rotate(${F(ang)})">${LK.patches([0, -pw / 2, L, pw / 2], NECK.patch, 17, 2, 0.4)}</g></g>`;
  return `<g stroke-linejoin="round"><path d="${outline}" fill="${NECK.skin}"/><path d="${shade}" fill="${NECK.shade}"/>${pat}<path d="${ten}" fill="none" stroke="${NECK.tendon}" stroke-width="${F(1.6 * kh)}" stroke-linecap="round"/>`
    + `<path d="${outline}" fill="none" stroke="${NECK.ink}" stroke-width="${F(3.5 * kh)}"/><path d="${ring()}" fill="${NECK.gold}" stroke="${NECK.ink}" stroke-width="${F(3 * kh)}"/>`
    + `<path d="${hi}" stroke="${NECK.goldL}" stroke-width="${F(gw * 0.3)}" stroke-linecap="round"/></g>`;
}

// BENT NECK (Sol P1 item 8, 3 Dec): o.neckBend (default 0 = the straight tube above; unchanged for every caller): the tube follows a quadratic curve from the collar a to the head end b whose control
// point is pushed `bend` x the length UP (screen -y side of the a->b direction for a king facing right): it rises out of the collar and hooks forward to the head. o.neckUnder true draws the tube
// BEHIND the body (the leaf collar covers the joint) instead of after it. Same skin / shade / tendons / ink / gold ring as neckTube.
function neckTubeBent(a, b, w0, w1, kh, bend) {
  const Ln = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / Ln, (b[1] - a[1]) / Ln], n0 = [-u[1], u[0]], c = [(a[0] + b[0]) / 2 - n0[0] * bend * Ln, (a[1] + b[1]) / 2 - n0[1] * bend * Ln];
  const gw = 0.3 * w1, r1 = w1 / 2, N = 18, bz = (s) => [(1 - s) * (1 - s) * a[0] + 2 * s * (1 - s) * c[0] + s * s * b[0], (1 - s) * (1 - s) * a[1] + 2 * s * (1 - s) * c[1] + s * s * b[1]];
  const tg = (s) => { const dx = 2 * (1 - s) * (c[0] - a[0]) + 2 * s * (b[0] - c[0]), dy = 2 * (1 - s) * (c[1] - a[1]) + 2 * s * (b[1] - c[1]), l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const wd = (s) => w0 + (w1 - w0) * s, off = (s, q) => { const p = bz(s), t = tg(s); return [p[0] - t[1] * q, p[1] + t[0] * q]; };   // q = signed distance along the normal [-t.y, t.x]
  const ss = Array.from({ length: N + 1 }, (_, i) => i / N), t0 = tg(0), a0 = [a[0] - t0[0] * 0.4 * gw, a[1] - t0[1] * 0.4 * gw], pt = (q) => q.map(F).join(",");
  const side = (k) => ss.map((s) => pt(off(s, k * wd(s) / 2)));
  const cap = (q) => `A${F(r1)},${F(r1)} 0 0 1 ${pt(q)}`;
  const outline = `M${pt([a0[0] + t0[1] * w0 / 2, a0[1] - t0[0] * w0 / 2])}L${side(-1).join("L")}${cap(off(1, r1))}L${side(1).reverse().join("L")}L${pt([a0[0] - t0[1] * w0 / 2, a0[1] + t0[0] * w0 / 2])}Z`;
  const shade = `M${ss.map((s) => pt(off(s, 0.12 * wd(s)))).join("L")}L${pt(off(1, r1))}L${side(1).reverse().join("L")}Z`;
  const ten = [-0.2, 0.05].map((q) => `M${ss.filter((s) => s >= 0.15 && s <= 0.88).map((s) => pt(off(s, q * wd(s) * 0.9))).join("L")}`).join("");
  const rr = (d, sg) => pt([a[0] + t0[0] * d - t0[1] * sg * (w0 / 2 + 2 * kh), a[1] + t0[1] * d + t0[0] * sg * (w0 / 2 + 2 * kh)]);
  const ring = `M${rr(-gw * 0.5, -1)}L${rr(gw * 0.5, -1)}L${rr(gw * 0.5, 1)}L${rr(-gw * 0.5, 1)}Z`, hi = `M${rr(-gw * 0.15, -0.9)}L${rr(-gw * 0.15, 0.9)}`;
  const cid = nid(), ang = Math.atan2(u[1], u[0]) / D, pw = Math.max(w0, w1) * 1.1;
  const pat = `<clipPath id="${cid}"><path d="${outline}"/></clipPath><g clip-path="url(#${cid})"><g transform="translate(${F(a[0])} ${F(a[1])}) rotate(${F(ang)})">${LK.patches([0, -pw / 2 - Ln * bend, Ln, pw / 2 + Ln * bend], NECK.patch, 17, 2, 0.4)}</g></g>`;
  return `<g stroke-linejoin="round"><path d="${outline}" fill="${NECK.skin}"/><path d="${shade}" fill="${NECK.shade}"/>${pat}<path d="${ten}" fill="none" stroke="${NECK.tendon}" stroke-width="${F(1.6 * kh)}" stroke-linecap="round"/>`
    + `<path d="${outline}" fill="none" stroke="${NECK.ink}" stroke-width="${F(3.5 * kh)}"/><path d="${ring}" fill="${NECK.gold}" stroke="${NECK.ink}" stroke-width="${F(3 * kh)}"/>`
    + `<path d="${hi}" stroke="${NECK.goldL}" stroke-width="${F(gw * 0.3)}" stroke-linecap="round"/></g>`;
}

// the head on the neck point `at`: bottom 18 % faded (linear alpha mask), the neck column stays solid down to the ring bottom, nothing under the ring
function headAt(headName, at, rot, kh, solid) {
  const hp = part(headName), Hp = PIVOTS[headName], P = place(at, rot, kh, kh, Hp.neck), id = nid(), gid = nid(), y0 = hp.h * (solid ? 0.9 : 0.82), [rx0, , rx1, rb] = Hp.ring;
  const mask = `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${F(y0)}" x2="0" y2="${hp.h}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`
    + `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${hp.w + 20}" height="${hp.h + 20}"><rect x="-10" y="-10" width="${hp.w + 20}" height="${F(y0 + 10)}" fill="#fff"/>`
    + `<rect x="-10" y="${F(y0)}" width="${hp.w + 20}" height="${F(hp.h - y0 + 10)}" fill="url(#${gid})"/><rect x="${rx0 - 3}" y="${F(y0)}" width="${rx1 - rx0 + 6}" height="${F(rb - y0)}" fill="#fff"/>`
    + `<rect x="${rx0 - 3}" y="${rb}" width="${rx1 - rx0 + 6}" height="${hp.h - rb + 10}" fill="#000"/></mask>`;
  return { svg: `<g transform="${P.tf}">${mask}<g mask="url(#${id})">${hp.inner}</g></g>`, map: P.map, face: P.map([hp.w * 0.55, hp.h * 0.55]), chin: P.map([hp.w * 0.62, hp.h * 0.74]), kh: kh * hp.h };
}

// the LOOK round a puppet piece (king, layers, lone arm): night tint (feColorMatrix, luminance kept), moon rim on the md side (screen space), grain inside the silhouette.
// o = { tint 0.25, mood, grain }, k = scale, (x, y) = the grain's anchor px, md = unit vector towards the moon. Fresh ids each call.
function lookWrap(inner, extra, o, k, x, y, md) {
  const M = LK.M, sN = o.tint ?? 0.25, N = rgbOf(M.night ?? M.sky1), nmx = Math.max(...N, 1), Nn = N.map((c) => c / nmx);
  const mrow = (i) => [0, 1, 2].map((j) => F((i === j ? 1 - sN : 0) + sN * Nn[i] * [0.3, 0.59, 0.11][j] * 1.15)).join(" ") + " 0 0";
  const rw = 3 * Math.min(2, Math.max(0.6, k)), useMood = o.mood !== false, kid = nid(), fid = nid(), wid = nid(), gm = nid();
  const filt = `<filter id="${fid}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">`
    + (useMood ? `<feColorMatrix in="SourceGraphic" type="matrix" values="${mrow(0)} ${mrow(1)} ${mrow(2)} 0 0 0 1 0" result="tint"/>` : `<feOffset in="SourceGraphic" result="tint"/>`)
    + `<feOffset in="SourceAlpha" dx="${F(-md[0] * rw)}" dy="${F(-md[1] * rw)}" result="sh"/><feComposite in="SourceAlpha" in2="sh" operator="out" result="rim"/>`
    + `<feFlood flood-color="${M.moon ?? M.frost}" flood-opacity="0.5"/><feComposite in2="rim" operator="in" result="rimc"/><feMerge><feMergeNode in="tint"/><feMergeNode in="rimc"/></feMerge></filter>`
    + `<filter id="${wid}"><feFlood flood-color="#fff"/><feComposite in2="SourceAlpha" operator="in"/></filter>`
    + `<mask id="${gm}" maskUnits="userSpaceOnUse" x="-20000" y="-20000" width="40000" height="40000"><use href="#${kid}" filter="url(#${wid})"/></mask>`;
  const gs = Math.max(1, k), grain = o.grain === false ? "" : `<g mask="url(#${gm})"><g transform="translate(${F(x)} ${F(y)}) scale(${F(gs)}) translate(-540 -1300)">${LK.grain(7, 0.045)}</g></g>`;
  return `<g>${filt}<g filter="url(#${fid})"><g id="${kid}">${inner}</g></g>${grain}${extra}</g>`; }

export function king(o = {}) {
  const view = String(o.view ?? "34"), bn = BODY[view], Bv = PIVOTS[bn], bp = part(bn), k = o.k ?? 1, t = o.t ?? 0, sB = k * SHEET.body, ka = k * SHEET.arm, kh = k * SHEET.head;
  const x = (o.x ?? 540) + 6 * wav(t, 5.3, 0.13) * Math.max(0.5, k), y = (o.y ?? 1700) + 4 * wav(t, 4.1, 0.71) * Math.max(0.5, k), org = [(Bv.hem.x0 + Bv.hem.x1) / 2, Math.max(...Bv.hem.prof.map((p) => p[1]))], Bp = place([x, y], 0, sB, sB, org);
  const [s1, s2] = SLOTS[view], a1 = nm("arm-", o.arm === undefined ? "reach" : o.arm), a2 = s2 ? nm("arm-", o.arm2 === undefined ? "hang" : o.arm2) : null;
  const h1 = nm("hand-", o.hand === undefined ? "offer" : o.hand), h2 = nm("hand-", o.hand2 === undefined ? "rest" : o.hand2);
  // body (fix round 2: never rely on covering): the neck tab and EVERY shoulder tab of the body are clipped out, arm or not; a tab inside the robe gets
  // a patch of the robe colours around it (S.patch rows: y, left colour, right colour; 8 px rows) under the hole
  const cuts = [Bv.tabNeck]; let patch = "";
  Object.values(Bv.sh).forEach((S) => { cuts.push(S.tab); if (!S.patch) return; const xs = S.tab.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), xm = (x0 + x1) / 2;
    S.patch.forEach(([py, cl, cr]) => { if (cl) patch += `<rect x="${x0}" y="${py}" width="${F(xm - x0 + 0.5)}" height="8.5" fill="${cl}"/>`; if (cr) patch += `<rect x="${xm}" y="${py}" width="${F(x1 - xm)}" height="8.5" fill="${cr}"/>`; }); });
  const bc = holes(cuts);
  const RB = o.ribbons === false ? null : ribbonsSvg(view, Bv, Bp, sB, t, o.fog !== false, o.groundRibbons !== false, o.afterFan ?? null), back = RB ? RB.back : "";
  const body = `<g transform="${Bp.tf}">${patch}${bc.def}<g clip-path="url(#${bc.id})">${inner(bn)}</g></g>`;
  const armIn = (sl, an, rot, hn, hr, mirror, hs) => { const S = Bv.sh[sl], A = PIVOTS[an]; return armAt(an, Bp.map(S[A.anchor]), rot, mirror, ka, hn, hr, !!o.gripObject, hs); };
  const A2 = a2 ? armIn(s2, a2, (o.arm2Rot ?? 0) + 2 * wav(t, 3.9, 0.55), h2, (o.hand2Rot ?? 0) + 3 * wav(t, 3.1, 0.2), view === "front") : null;
  const A1 = a1 ? armIn(s1, a1, (o.armRot ?? 0) + 2 * wav(t, 3.7, 0.3), h1, (o.handRot ?? 0) + 3 * wav(t, 2.9, 0.6), false, o.handTo ? { to: o.handTo, u: o.handU ?? 0 } : null) : null;
  // headTurn u 0..1 (MISSING 1): 3 drawings head-profile (0) -> head-turn (0.5) -> head-lure (1), swapped by a short cross-dissolve (0.3 of a half-turn, ~2 frames per second of turn),
  // headRot eased from the lure's value + HEAD_TURN_RING deg to it (profile / turn / lure rings lie at -1.9 / -0.7 / +5.9 deg in their sheets: headRot + ring tilt stays level)
  const TS = ["head-profile", "head-turn", "head-lure"], tu = o.headTurn == null ? null : Math.max(0, Math.min(1, o.headTurn)), ts = tu == null ? 0 : 2 * tu;
  const tw = tu == null ? null : ts < 1 ? [0, sm((ts - 0.35) / 0.3)] : [1, sm((ts - 1.35) / 0.3)];   // [lower drawing index, weight of the next one over it]
  const hn = tu == null ? nm("head-", o.head ?? (view === "front" ? "front" : "lure")) : TS[tw[0] + (tw[1] >= 0.5 ? 1 : 0)], hnN = tu == null ? hn : "head-lure", neck = Bp.map(Bv.neck), NK = NECK[view] ?? NECK[34];
  const nLen = (o.neckLen ?? NK.len) * part(hnN).h * kh, nA = (o.neckAngle ?? NK.angle) * D, nEnd = [neck[0] + nLen * Math.cos(nA), neck[1] + nLen * Math.sin(nA)], rw1 = (PIVOTS[hnN].ring[2] - PIVOTS[hnN].ring[0]) * kh;
  const tube = nLen > 0 ? ((o.neckBend ?? 0) ? neckTubeBent(neck, nEnd, NECK.w0 * rw1, NECK.w1 * rw1, kh, o.neckBend) : neckTube(neck, nEnd, NECK.w0 * rw1, NECK.w1 * rw1, kh)) : "";
  const hr0 = (o.headRot ?? (nLen > 0 ? NK.rot : HEADROT[view])) + (tu == null ? 0 : (HEAD_TURN_RING[0] - HEAD_TURN_RING[1]) * (1 - sm(tu))), hr = hr0 + 1.5 * wav(t, 4.3, hash(hn));
  const headOf = (h) => { const rh = (PIVOTS[h].ring[3] - PIVOTS[h].ring[1]) * kh / 2;   // with a neck: the ring's CENTRE on the tube's end
    return headAt(h, nLen > 0 ? [nEnd[0] - rh * Math.sin(hr * D), nEnd[1] + rh * Math.cos(hr * D)] : neck, hr, kh, nLen > 0); };
  const Hd = headOf(hn);
  if (tu != null) { const A = TS[tw[0]], B = TS[tw[0] + 1]; Hd.svg = (tw[1] < 1 ? headOf(A).svg : "") + (tw[1] > 0 ? `<g opacity="${F(tw[1])}">${headOf(B).svg}</g>` : ""); }
  const M = LK.M; let glow = "", under = "";
  if (o.glow) glow = LK.lightBlobs(Hd.face[0], Hd.face[1], [0.42, 0.3, 0.2].map((r) => r * Hd.kh), M.frost, [0.06, 0.06, 0.06], 7, 1.1);
  if (hn === "head-turn" && o.under !== 0) under = LK.lightBlobs(Hd.chin[0], Hd.chin[1], [0.2, 0.12].map((r) => r * Hd.kh), M.moon ?? M.frost, [0.12, 0.12], 9, 0.8);
  // life: eye glow pulse (alpha 0.12-0.22, 3 s) + a frost drop every 1.2 s from a hair tip, falling 60 px (k 1) in 1 s, fading
  const L = LIFE[hn], ea = 0.17 + 0.05 * wav(t, 3, 0.25); let eyes = "", drops = "";
  L.eyes.forEach((e, i) => { const p = Hd.map(e); eyes += LK.lightBlobs(p[0], p[1], [14 * kh, 7 * kh], M.kEye ?? M.frost, [ea * 0.55, ea * 0.45], 21 + i, 0.8); });
  for (let j = Math.floor(t / 1.2) - 1; j <= Math.floor(t / 1.2); j++) { const u = (t - j * 1.2) / 1.0; if (u < 0 || u >= 1) continue;
    const tp = L.tips[Math.floor(hash(hn + "drop" + j) * L.tips.length)], p = Hd.map(tp);
    drops += `<ellipse cx="${F(p[0])}" cy="${F(p[1] + 60 * k * u * u)}" rx="${F(2 * k)}" ry="${F(3 * k)}" fill="${M.flowerL ?? M.frost}" opacity="${F(0.9 * (1 - u))}"/>`; }
  // fog band over the lowest 25 % of the ribbons (LK fog colours), drifting
  let band = "";
  if (RB) { const Lr = (part("rib1").h - RIB.cut) * 1.5 * SHEET.fog * sB, T = RB.tips, tx = T.map((p) => p[0]), yb = Bp.map([0, T.reduce((a, p) => a + p[1], 0) / T.length])[1];
    for (let i = 0; i < 5; i++) { const bx = Bp.map([lerp(Math.min(...tx) - 40, Math.max(...tx) + 40, i / 4), 0])[0] + 12 * k * wav(t, 6.5, i * 0.21);
      band += LK.lightBlobs(bx, yb, [0.5 * Lr, 0.32 * Lr], i % 2 ? M.fogL ?? M.fog : M.fog, [0.32, 0.3], 31 + i, 0.32); } }
  // mirror (MISSING 12, 3 Dec): o.mirror true = faces screen-left: the ART (back, ribbons, arm, eyes / drops) is flipped about the king's x, the tint / rim / grain wrap stays outside the flip,
  // so the moon rim stays on the moon side (o.moon / o.moonDir are SCREEN directions: [-0.5, -0.87] = rim on the upper left whichever way he faces). m is mirrored too (hem / ground keep x).
  const mirror = !!o.mirror, mir = (g) => mirror && g ? `<g transform="translate(${F(2 * x)} 0) scale(-1 1)">${g}</g>` : g, mp = (p) => p && mirror ? [2 * x - p[0], p[1]] : p;
  const face = mp(Hd.face), md = o.moon && face ? (() => { const v = [o.moon[0] - face[0], o.moon[1] - face[1]], l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; })() : (o.moonDir ?? [-0.5, -0.87]);
  // kingForm (MISSING 7, 3 Dec): o.form 0..1 (default 1 = solid). The king's height (crown -> lowest ribbon tip) is cut into 5 zones; zone i shows a slice p_i of its height round its centre,
  // p_i = smoothstep((form - 0.12 i) / 0.52), so the CROWN zone closes first and the lowest last; between the slices fog haze (M.fog / fogL blobs) that thins as they close. form 1 = the
  // whole king, nothing added; form 0 = only fog; playing form 1 -> 0 is the banding (he dissolves from the feet up). The outer zones' edges run on to +-3000 px as p reaches 1 (hair, ribbons, arm).
  const form = o.form == null ? 1 : Math.max(0, Math.min(1, o.form));
  const formWrap = (g, haze) => { if (form >= 1) return g;
    const top = Math.min(Hd.map([part(hn).w / 2, 0])[1], y) - 10, bot = RB ? Math.max(y, ...RB.tips.map((p) => Bp.map(p)[1])) : y + 60, Z = Math.max(60, (bot - top) / 5), id = nid(), wd = 0.9 * (Bv.hem.x1 - Bv.hem.x0) * sB;
    let rects = "", fog = ""; const P = [0, 1, 2, 3, 4].map((i) => sm((form - 0.12 * i) / 0.52));
    P.forEach((pp, i) => { if (pp <= 0.002) return; const zc = top + (i + 0.5) * Z, hh = Z / 2 * pp + (i > 0 && i < 4 ? 0.6 : 0), ext = 3000 * sm((pp - 0.6) / 0.4);
      const y0 = i === 0 ? zc - hh - ext : zc - hh, y1 = i === 4 ? zc + hh + ext : zc + hh; const fo = sm(pp / 0.5), ff = o.formFeather ?? 0;
      if (ff > 0) { const gid = id + "g" + i, ya = y0 - (i > 0 ? ff * 0.5 : 0), yb = y1 + (i < 4 ? ff * 0.5 : 0), hgt = yb - ya, r = Math.min(ff, hgt / 2.2) / hgt, R = (v) => v.toFixed(7);
        rects += `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${F(ya)}" x2="0" y2="${F(yb)}"><stop offset="0" stop-color="#fff" stop-opacity="${i === 0 ? F(fo) : 0}"/><stop offset="${R(r)}" stop-color="#fff" stop-opacity="${F(fo)}"/><stop offset="${R(1 - r)}" stop-color="#fff" stop-opacity="${F(fo)}"/><stop offset="1" stop-color="#fff" stop-opacity="${i === 4 ? F(fo) : 0}"/></linearGradient><rect x="-5000" y="${F(ya)}" width="11000" height="${F(hgt)}" fill="url(#${gid})"/>`; }
      else rects += `<rect x="-5000" y="${F(y0)}" width="11000" height="${F(y1 - y0)}" fill="#fff" fill-opacity="${F(fo)}"/>`; });   // a thin slice is also faint
    if (haze) for (let i = 0; i < 5; i++) { const zc = top + (i + 0.5) * Z, q = 1 - P[i];   // haze over the zone (1 - p) + in the gap below it (to the next zone)
      if (q > 0.01) fog += LK.lightBlobs(x - 0.25 * wd, zc, [0.62 * wd, 0.4 * wd], i % 2 ? M.fogL ?? M.fog : M.fog, [0.26 * q, 0.2 * q], 61 + i, Z * 0.42 / (0.62 * wd)); }
    return `<g><mask id="${id}" maskUnits="userSpaceOnUse" x="-6000" y="-6000" width="12000" height="12000">${rects || '<rect width="1" height="1" fill="#000"/>'}</mask><g mask="url(#${id})">${g}</g>${fog}</g>`; };
  const wrapG = (inner, extra = "", haze = false) => formWrap(lookWrap(inner, extra, o, k, x, y, md), haze);
  // FIX 3 layers: back = ribbons behind + far arm + body + front ribbons + band + neck + head (+ eye glow, frost drops); ribbons = RIB.after (3 of the 9, below the hem line);
  // arm = the primary arm + hand. svg = back + ribbons + arm in the one group (the look of every old caller)
  const bk = `${back}${A2 ? A2.svg : ""}${o.neckUnder ? tube : ""}${body}${RB ? RB.front + RB.fog : ""}${band}${o.neckUnder ? "" : tube}${glow}${Hd.svg}${under}`, rl = RB ? RB.rib : "", am = A1 ? A1.svg : "", ex = eyes + drops;
  const svg = wrapG(mir(bk + rl + am), mir(ex), true), layers = { back: wrapG(mir(bk), mir(ex), true), ribbons: wrapG(mir(rl)), arm: wrapG(mir(am)) };
  const P2 = (p) => p ? mp(p).map(F) : null;
  const m = { head: P2(Hd.face), neck: P2(neck), shoulder: A1 ? P2(Bp.map(Bv.sh[s1][PIVOTS[a1].anchor])) : null, wrist: A1 ? P2(A1.wrist) : null, tip: A1 ? P2(A1.tip) : null,
    shoulder2: A2 ? P2(Bp.map(Bv.sh[s2][PIVOTS[a2].anchor])) : null, wrist2: A2 ? P2(A2.wrist) : null, hem: [F(x), F(y)], ground: [F(x), F(y)], k };
  return { svg, layers, m };
}

// a traced frost piece is never drawn larger than 90 px on screen (its longer side; at close-up scale it read as one clip-art snowflake): a caller asking for more gets the piece at 90 px
// plus fernFrost() (legend-erlking-sets.mjs frost: lacy ferns, strokes 1.5-3 px) for the rest, centred on the piece. prog 0..1 (default 1) grows ferns and piece together (nothing pops).
export function frost(name, x, y, k = 1, rot = 0, prog = 1) {
  const p = part(nm("frost", String(name).replace(/^frost/, ""))), want = Math.max(p.w, p.h) * k * SHEET.fog; prog = Math.max(0, Math.min(1, prog)); if (prog <= 0.001) return "";
  const cap = Math.min(1, 90 / want), s = k * SHEET.fog * cap * (0.35 + 0.65 * prog), c = place([x, y], rot, s, s, [p.w / 2, p.h - 8]);
  let g = `<g transform="${c.tf}">${p.inner}</g>`;
  if (want > 130) { const R = Math.min(500, want * 0.5), ctr = c.map([p.w / 2, p.h / 2]); g = fernFrost(ctr[0], ctr[1], R, prog, 11 + Math.round(want), { skin: 0 }) + g; }
  return g;
}
export function ice(name, x, y, k = 1, rot = 0) { const p = part(nm("ice", String(name).replace(/^ice/, ""))), s = k * SHEET.fog; return `<g transform="${place([x, y], rot, s, s, [p.w / 2, 8]).tf}">${p.inner}</g>`; }

// frame 0 (the hook), FIX 1 (3 Dec, FABLE-SOL-FIT 25-27): the riders + horse stand 86 px further right (hood (594, 730), was (508, 730)), so the face centre is (330, 720) at t 0 (+20 px gain by 1.8 s,
// the body 0.2 s late), k 0.70; the reach fingertips aimed at the tip track (from 40 u under the hood to 8 u short of it, 4.6 px/u, rebuilt on the new hood).
// Returns the king opts + tipTarget [x, y], hood [x, y], moon [x, y] (the moon's px: the rim input of king()) and moonDisc { x, y, r } = the set's st.f0.moon: r 182 (19 % of the frame
// height), centre = the t 0 face centre + (115, -138) px (30 u above, 25 u right; fixed, the moon does not follow his gain).
export const F0 = { hood: [594, 730], face: [330, 720], k: 0.7, moonOff: [115, -138], moonR: 182 };
export function frame0(t = 0) {
  const k = F0.k, gain = (tt) => 20 * sm(tt / 1.8), u1 = sm((t - 0.5) / 1.3), lift = sm(t / 0.5), hood = F0.hood;
  const tip = [lerp(hood[0] - 25 * 4.6, hood[0] - 8 * 4.6, u1), lerp(hood[1] + 40 * 4.6, hood[1], lift)];
  const base = { view: "34", head: "head-lure", headRot: 0, arm: "reach", hand: "hand-reach", k, t, x: 0, y: 0 }, m0 = king(base).m;
  const x = F0.face[0] + gain(t - 0.2) - m0.head[0], y = F0.face[1] - m0.head[1], sh = [m0.shoulder[0] + x, m0.shoulder[1] + y], tp = [m0.tip[0] + x, m0.tip[1] + y];
  const armRot = (Math.atan2(tip[1] - sh[1], tip[0] - sh[0]) - Math.atan2(tp[1] - sh[1], tp[0] - sh[0])) / D, moon = [F0.face[0] + F0.moonOff[0], F0.face[1] + F0.moonOff[1]];
  return { ...base, x, y, armRot: F(armRot), tipTarget: tip.map(F), hood: [...hood], moon, moonDisc: { x: moon[0], y: moon[1], r: F0.moonR } };
}
