// Jiangshi: THE THREE HEADS, girlHead (Sparrow), momHead, walkerHead. Typed off key-I1-v2 and key-I7 on the engine of re-heads.mjs. H1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { girlHead, momHead, walkerHead, blinkAt } from "./folklore/cast/js-heads.mjs";      JS.resetIds() + JS.mood() first, once per frame
//   const h = girlHead({ x, y, k, yaw: 35, pitch: 0, roll: 0, expr: "terror", look: [lx, ly], talk: 0..1, blink: blinkAt(t, 2), hold: 0..1, t, seed })   -> { back, front, at }
//   draw: h.back, body.back, body.front (its neck), h.front, body.handsUnder, held thing, body.hands
//   x, y = head centre (px); k = px per hh (crown to chin); yaw + = faces screen right (0 front, 35 three-quarter, 90 profile, 140 three-quarter from behind, 180 from behind; minus = the other side), every angle is drawn;
//   pitch + = looks down (-25..30; momHead from 48 on = the bowed drawing, only hair + band: cut to it or pass it inside a 3-frame snap); roll + = tips clockwise, any angle (asleep: 60..100).
//   look -1..1 in SCREEN directions before the roll (x right, y down); it adds to the look an expression has of its own.
//   expr: a name | { from, to, u } (a blend, always use it for a change) | { name, ...overrides } (fields: see B0)
//     GIRL_EXPR    terror(0, 31) ashamed crying love worry curious joyCry wide no stubborn happy breaks bliss open brave idea steady relief begging calm
//     MOM_EXPR     listen asleep tender soft empty calm            WALKER_EXPR  urgent rule grave nod calm
//   hold 0..1 (girl): cheeks full of air, lips a knot, chin in; over every expression. strain 0..1: the full cheeks tremble (feed it up as the air runs out).
//   talk opens the mouth of every expression (.3 slit, .6 oval, 1 wide); hold shuts it. blink works on every expression. blinkAt(t, seed) = uneven seeded blinks.
//   shake 0..1 = one head shake "no", nod 0..1 = one nod (0 and 1 = rest, plan 24-30 f). tears 0..1: the drop wells (0-.2), runs down the cheek (1 = at the jaw).
//   frost 0..1 (girl): creeps from the mouth corner over lips and chin; frostSide: "left" | "right" (screen side, default the far one, = at.corner)
//   wax 0..1 (mom): gold patch at HER LEFT temple with two cracks (seen while yaw is < 40). pale 0..1 (mom): the warmth goes, lips too.
//   rim: a colour (E.rim, E.snowRim) or { col, side: "left" | "right" }: a light edge on the hair. Default none.
//   past: (t) => ({ x, y, roll, yaw }) = the same head at an earlier time: braid and loose strands lag behind it (5-8 f, one small overshoot). Leave out = a slow sway only.
//   girl: braid: { side: "front" | "back", shoulder: "left" (default) | "right" (SCREEN side; keep it for a whole shot), len: 1 (tie at 1.1 hh), lean: hh the tip drifts to screen right, none: true }
//     front = over the shoulder (in `front`, under the jaw); back = down her back (in `back`; from behind, yaw past 100, it lies over it, in `front`)
//   at = { crown, chin, mouth, corner (where the breath leaks), nose, eyeL, eyeR (screen left / right), ear (the near one), earL, earR, neckTop, temple (mom's wax), braidTie, braidEnd } screen px
//   POSES of the keys: see KEYS in js-heads-proof.mjs. Cost: girl 25-30 KB, mom 25 KB, walker 25 KB.
// ===================================================================
import * as JS from "../../legend-js-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = JS;
const D2R = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// ---------- curves: Catmull-Rom with real corners; a brush = a stroke with a width at every point ----------
function curve(pts, corners = [], closed = true) {
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N];
  let d = `M${R1(pts[0][0])},${R1(pts[0][1])}`;
  const tan = (i, side) => {
    const open = !closed && (i === 0 || i === N - 1);
    if (C.has(i) || open) { const j = i + side, q = at(j), z = at(i), n2 = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (C.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; const m = [(n2[0] - z[0]) / 2 * side, (n2[1] - z[1]) / 2 * side]; return [c[0] * 1.5 - m[0] * .5, c[1] * 1.5 - m[1] * .5]; }
    const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b);
    d += `C${R1(p[0] + A[0])},${R1(p[1] + A[1])} ${R1(q[0] - B[0])},${R1(q[1] - B[1])} ${R1(q[0])},${R1(q[1])}`;
  }
  return closed ? d + "Z" : d;
}
function brush(pts, ws, col, op = 1) {
  const N = pts.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(0.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
}
export function blinkAt(t, seed = 1) {   // one blink per 2.2-4.8 s slot, 7 f long
  const S = 3.4, i = Math.floor(t / S); let v = 0;
  for (const j of [i - 1, i]) { const t0 = (j + 0.1 + 0.75 * hash(seed * 3.1 + j * 7.7)) * S, u = (t - t0) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); }
  return v;
}
const fillP = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const both = (d, c, w) => `<path d="${d}" fill="${c}" stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
const oval = (cx, cy, rx, ry, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot); return Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * c - y * s, cy + x * s + y * c]; }); };
const lerpP = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];

// ---------- outlines (hh, origin = head centre) at these yaws; minus yaw = mirrored ----------
const YAWS = [0, 35, 60, 90, 135, 180];
// skin, 20 points: 0 top, 1-9 far side down (1 forehead 2 brow 3 bridge 4 nose tip 5 nose base 6 upper lip 7 mouth 8 lower lip 9 chin front), 10 chin, 11-19 near side up. sym = give the far side, mirror it
const sym = (a, N) => { const o = a.slice(); for (let i = a.length; i < N; i++) { const [x, y] = a[N - i]; o.push([-x, y]); } return o; };
const BACKSKIN = sym([[0, -.2], [.1, -.18], [.18, -.1], [.2, -.03], [.21, .05], [.21, .12], [.2, .18], [.18, .22], [.15, .26], [.1, .3], [0, .33]], 20);
const GSKIN = [   // Sparrow: an apple, not an almond; the widest place is the cheek
  sym([[0, -.4], [.235, -.31], [.312, -.13], [.33, -.03], [.344, .06], [.352, .14], [.348, .215], [.326, .29], [.276, .365], [.172, .447], [0, .486]], 20),
  [[.02, -.4], [.24, -.32], [.334, -.14], [.342, -.045], [.358, .05], [.368, .13], [.368, .2], [.35, .28], [.31, .358], [.228, .436], [.095, .487], [-.04, .48], [-.15, .438], [-.232, .366], [-.276, .285], [-.294, .195], [-.288, .1], [-.27, 0], [-.235, -.14], [-.14, -.32]],
  [[.08, -.4], [.25, -.31], [.336, -.14], [.334, -.04], [.354, .06], [.366, .14], [.362, .205], [.35, .28], [.32, .358], [.258, .442], [.15, .492], [.035, .479], [-.05, .44], [-.112, .38], [-.152, .3], [-.17, .2], [-.165, .1], [-.145, 0], [-.1, -.14], [-.02, -.32]],
  [[.1, -.38], [.245, -.29], [.314, -.13], [.3, -.03], [.364, .15], [.333, .194], [.35, .25], [.323, .298], [.332, .342], [.302, .44], [.215, .491], [.11, .48], [.02, .44], [-.055, .385], [-.1, .31], [-.116, .21], [-.105, .1], [-.07, 0], [-.02, -.14], [.03, -.3]],
  [[.25, -.3], [.3, -.23], [.338, -.12], [.35, -.03], [.372, .06], [.386, .14], [.382, .21], [.356, .285], [.312, .355], [.25, .418], [.2, .435], [.172, .42], [.156, .38], [.154, .32], [.166, .25], [.19, .18], [.214, .1], [.226, 0], [.234, -.12], [.246, -.23]],
  BACKSKIN];
const MSKIN = [   // Mom: a long soft oval with a small chin
  sym([[0, -.4], [.225, -.31], [.296, -.13], [.312, -.03], [.318, .06], [.312, .14], [.296, .21], [.268, .285], [.226, .36], [.142, .452], [0, .5]], 20),
  [[.02, -.4], [.235, -.32], [.326, -.14], [.342, -.045], [.35, .05], [.344, .13], [.328, .2], [.303, .275], [.268, .352], [.205, .44], [.092, .5], [-.022, .484], [-.114, .434], [-.188, .362], [-.236, .28], [-.262, .19], [-.27, .1], [-.262, 0], [-.235, -.14], [-.14, -.32]],
  [[.08, -.4], [.25, -.31], [.333, -.14], [.335, -.04], [.35, .06], [.352, .14], [.34, .205], [.325, .28], [.3, .355], [.248, .447], [.15, .502], [.05, .487], [-.022, .443], [-.082, .382], [-.124, .306], [-.15, .21], [-.155, .1], [-.14, 0], [-.1, -.14], [-.02, -.32]],
  [[.1, -.38], [.24, -.29], [.303, -.12], [.3, -.03], [.39, .165], [.344, .205], [.352, .262], [.324, .305], [.334, .35], [.304, .455], [.215, .502], [.115, .487], [.03, .445], [-.04, .39], [-.085, .31], [-.1, .21], [-.095, .1], [-.07, 0], [-.02, -.14], [.03, -.3]],
  [[.25, -.3], [.3, -.23], [.335, -.12], [.342, -.03], [.352, .06], [.352, .14], [.34, .21], [.32, .285], [.292, .355], [.245, .42], [.2, .435], [.172, .42], [.156, .38], [.154, .32], [.166, .25], [.19, .18], [.214, .1], [.226, 0], [.234, -.12], [.246, -.23]],
  BACKSKIN];
for (const [j, q] of MSKIN.entries()) if (j < 5) for (const [i, z] of q.entries()) if (z[1] > -.2) z[0] *= 1 + (i > 5 && i < 15 ? .05 : .025) * (j === 3 ? .4 : 1);
const WSKIN = [   // the Walker: cheekbones, a dip under them, a square jaw
  sym([[0, -.42], [.235, -.33], [.308, -.14], [.318, -.03], [.332, .05], [.326, .13], [.3, .21], [.284, .285], [.258, .36], [.18, .44], [0, .493]], 20),
  [[.02, -.42], [.24, -.33], [.338, -.14], [.342, -.045], [.362, .05], [.35, .13], [.322, .205], [.31, .275], [.286, .345], [.226, .43], [.105, .49], [-.03, .482], [-.138, .437], [-.214, .367], [-.254, .285], [-.27, .2], [-.27, .1], [-.26, 0], [-.235, -.14], [-.14, -.32]],
  [[.08, -.42], [.25, -.32], [.34, -.14], [.33, -.04], [.352, .06], [.348, .14], [.328, .205], [.318, .275], [.3, .345], [.25, .438], [.15, .5], [.05, .49], [-.024, .455], [-.086, .4], [-.13, .32], [-.15, .22], [-.155, .1], [-.14, 0], [-.1, -.14], [-.02, -.32]],
  [[.1, -.4], [.24, -.3], [.314, -.12], [.3, -.03], [.405, .165], [.348, .212], [.35, .262], [.326, .305], [.336, .35], [.31, .455], [.22, .505], [.12, .49], [.035, .45], [-.035, .4], [-.08, .32], [-.1, .22], [-.095, .1], [-.07, 0], [-.02, -.14], [.03, -.3]],
  [[.25, -.3], [.3, -.23], [.335, -.12], [.344, -.03], [.362, .06], [.352, .14], [.33, .21], [.318, .28], [.295, .35], [.25, .42], [.2, .435], [.172, .42], [.156, .38], [.154, .32], [.166, .25], [.19, .18], [.214, .1], [.226, 0], [.234, -.12], [.246, -.23]],
  BACKSKIN];
// cap (outer hair), 14 points: 0 crown, 1-5 far side down, 6 far low (corner), 7 under, 8 near low (corner), 9-13 near side up
const GCAP = [
  sym([[0, -.505], [.17, -.49], [.325, -.405], [.42, -.25], [.452, -.05], [.44, .14], [.352, .33], [0, .4]], 14),
  [[.03, -.512], [.19, -.475], [.318, -.37], [.384, -.23], [.39, -.1], [.345, .03], [.24, .16], [0, .36], [-.35, .42], [-.5, .27], [-.575, .05], [-.565, -.17], [-.462, -.382], [-.242, -.498]],
  [[.04, -.512], [.2, -.477], [.322, -.385], [.384, -.26], [.372, -.13], [.31, -.02], [.21, .1], [0, .36], [-.32, .43], [-.49, .29], [-.58, .07], [-.572, -.15], [-.462, -.36], [-.235, -.485]],
  [[.05, -.51], [.21, -.48], [.325, -.405], [.38, -.3], [.358, -.19], [.28, -.08], [.18, .03], [0, .3], [-.27, .43], [-.465, .31], [-.58, .09], [-.58, -.14], [-.47, -.36], [-.245, -.48]],
  [[0, -.51], [.17, -.485], [.322, -.395], [.415, -.25], [.438, -.07], [.415, .08], [.315, .24], [.05, .42], [-.23, .42], [-.425, .3], [-.538, .1], [-.55, -.12], [-.447, -.335], [-.225, -.48]],
  sym([[0, -.505], [.16, -.49], [.318, -.41], [.42, -.26], [.455, -.07], [.44, .1], [.31, .3], [0, .42]], 14)];
const MCAP = [   // hair drawn up and back, loose over the ears
  sym([[0, -.515], [.17, -.495], [.31, -.405], [.392, -.25], [.41, -.07], [.388, .08], [.3, .25], [0, .34]], 14),
  [[.0, -.525], [.17, -.485], [.3, -.375], [.368, -.22], [.374, -.06], [.342, .09], [.245, .22], [0, .3], [-.31, .31], [-.44, .19], [-.515, .02], [-.52, -.17], [-.43, -.375], [-.23, -.5]],
  [[.0, -.525], [.18, -.482], [.307, -.385], [.372, -.25], [.362, -.1], [.3, .03], [.21, .15], [0, .3], [-.29, .33], [-.44, .21], [-.525, .03], [-.535, -.16], [-.445, -.37], [-.24, -.5]],
  [[.02, -.52], [.19, -.485], [.31, -.405], [.362, -.3], [.342, -.19], [.27, -.08], [.17, .03], [0, .27], [-.24, .34], [-.42, .23], [-.525, .05], [-.54, -.15], [-.455, -.37], [-.25, -.495]],
  [[0, -.52], [.16, -.49], [.305, -.395], [.388, -.25], [.405, -.07], [.385, .08], [.29, .22], [.05, .36], [-.21, .36], [-.385, .25], [-.49, .07], [-.505, -.13], [-.42, -.34], [-.21, -.49]],
  sym([[0, -.515], [.16, -.495], [.305, -.41], [.396, -.26], [.418, -.07], [.4, .08], [.29, .26], [0, .36]], 14)];
const WCAP = [   // thin hair close to the skull
  sym([[0, -.478], [.14, -.466], [.265, -.4], [.342, -.28], [.366, -.14], [.352, -.02], [.31, .07], [0, .1]], 14),
  [[.03, -.482], [.18, -.446], [.3, -.36], [.366, -.24], [.378, -.11], [.35, 0], [.3, .07], [0, .2], [-.27, .27], [-.4, .17], [-.468, .02], [-.476, -.15], [-.395, -.34], [-.2, -.455]],
  [[.04, -.482], [.18, -.447], [.302, -.37], [.362, -.26], [.355, -.15], [.31, -.05], [.23, .03], [0, .2], [-.25, .3], [-.39, .2], [-.485, .04], [-.496, -.14], [-.41, -.34], [-.21, -.455]],
  [[.05, -.478], [.19, -.448], [.302, -.38], [.355, -.29], [.34, -.2], [.27, -.1], [.18, 0], [0, .2], [-.21, .32], [-.38, .23], [-.492, .06], [-.508, -.13], [-.42, -.34], [-.22, -.455]],
  [[0, -.478], [.15, -.455], [.29, -.37], [.366, -.24], [.384, -.08], [.36, .05], [.27, .18], [.05, .34], [-.18, .34], [-.35, .23], [-.455, .07], [-.468, -.12], [-.385, -.32], [-.2, -.45]],
  sym([[0, -.478], [.14, -.466], [.275, -.4], [.358, -.275], [.386, -.12], [.37, .03], [.28, .2], [0, .33]], 14)];
// hairline, SIGNED points on the head (x right at yaw 0, y, z = toward us, 1 = corner): it slides over the skull with any yaw. First = left temple .. right temple, then closed over the top
const TOP = [[.37, -.12, -.06], [.31, -.3, 0], [.16, -.425, .1], [0, -.45, .13], [-.16, -.425, .1], [-.31, -.3, 0], [-.37, -.12, -.06]];
const GLINE = [[-.326, .235, -.05, 1], [-.312, .1, .03], [-.292, -.03, .13], [-.24, -.185, .21], [-.135, -.305, .28], [.06, -.355, .32, 1], [.15, -.285, .29], [.225, -.17, .22], [.29, -.03, .12], [.312, .1, .03], [.326, .235, -.05, 1], ...TOP];
const MLINE = [[-.318, .09, -.05, 1], [-.295, -.03, .06], [-.25, -.15, .17], [-.14, -.25, .27], [0, -.29, .32], [.14, -.25, .27], [.25, -.15, .17], [.295, -.03, .06], [.318, .09, -.05, 1], ...TOP];
const WLINE = [[-.326, .06, -.05, 1], [-.305, -.06, .05], [-.296, -.15, .12], [-.275, -.275, .15, 1], [-.17, -.335, .25], [.02, -.36, .29], [.18, -.335, .25], [.275, -.275, .15, 1], [.296, -.15, .12], [.305, -.06, .05], [.326, .06, -.05, 1], ...TOP.map(([x, y, z]) => [x * .9, y * .955, z])];
// loose locks over the hairline: root to tip, signed points on the head, + root width
const GLOCKS = [[.1, [-.2, -.26, .22], [-.285, -.1, .13], [-.314, .08, .06], [-.282, .275, .07]], [.09, [-.09, -.35, .29], [-.21, -.265, .23], [-.278, -.13, .16], [-.292, .035, .11]], [.07, [.05, -.38, .31], [-.05, -.345, .31], [-.13, -.295, .29], [-.195, -.225, .25]],
  [.08, [.06, -.375, .31], [.15, -.315, .29], [.226, -.21, .23], [.272, -.08, .15]], [.1, [.2, -.26, .22], [.285, -.1, .13], [.314, .08, .06], [.292, .235, .06]]];   // long strands swept to both sides from the parting, the longest beside the cheek
const MLOCKS = [[.046, [.2, -.22, .22], [.268, -.1, .14], [.292, .03, .09]], [.036, [-.27, -.14, .15], [-.306, .02, .06], [-.3, .16, .02]], [.034, [.285, -.1, .12], [.312, .06, .04], [.3, .21, .0]]];
// light strokes in the hair: [lon, lat] degrees on the hair ball (lon 0 = front, 90 = screen right at yaw 0), + width
const GSHEEN = [[.05, [-20, 62], [-46, 53], [-72, 36], [-88, 14], [-92, -6]], [.026, [-46, 32], [-64, 20], [-76, 4], [-80, -14]], [.022, [-30, 80], [-78, 68], [-104, 46], [-110, 22]], [.05, [24, 62], [48, 53], [72, 36], [88, 14], [92, -6]], [.026, [46, 32], [64, 20], [76, 4], [80, -14]], [.022, [34, 80], [78, 68], [104, 46], [110, 22]],
  [.045, [-124, 60], [-138, 32], [-150, 6], [-163, -20]], [.045, [124, 60], [138, 32], [150, 6], [163, -20]], [.03, [-160, 62], [-167, 36], [-172, 10], [-176, -10]], [.03, [160, 62], [167, 36], [172, 10], [176, -10]], [.024, [-112, 8], [-128, -8], [-146, -22], [-160, -30]], [.024, [112, 8], [128, -8], [146, -22], [160, -30]]];
const MSHEEN = [[.045, [-28, 74], [-62, 64], [-96, 50], [-122, 34]], [.045, [28, 74], [62, 64], [96, 50], [122, 34]], [.022, [-14, 58], [-46, 52], [-78, 40], [-104, 24]], [.022, [14, 58], [46, 52], [78, 40], [104, 24]], [.028, [-72, 6], [-92, 0], [-114, -6], [-136, -10]], [.028, [72, 6], [92, 0], [114, -6], [136, -10]], [.034, [-138, 62], [-152, 44], [-164, 24]], [.034, [138, 62], [152, 44], [164, 24]]];
const WSHEEN = [[.017, [-20, 66], [-48, 60], [-76, 44], [-92, 22], [-98, 2]], [.013, [-44, 48], [-68, 36], [-82, 16], [-88, -4]], [.017, [20, 66], [48, 60], [76, 44], [92, 22], [98, 2]], [.013, [44, 48], [68, 36], [82, 16], [88, -4]], [.015, [-10, 80], [-90, 76], [-122, 52], [-130, 22], [-132, -6]], [.015, [10, 80], [90, 76], [122, 52], [130, 22], [132, -6]], [.015, [-150, 66], [-156, 40], [-158, 12], [-160, -12]], [.015, [150, 66], [156, 40], [158, 12], [160, -12]], [.013, [180, 60], [178, 30], [180, 0], [179, -18]]];

// ---------- the three people ----------
const COMMON = { eye: [.152, .032], eyeW: .204, eyeH: .094, lift: .024, iris: .046, lash: .0235, wing: .12, brow: [[.252, -.074], [.202, -.106], [.148, -.117], [.096, -.105], [.052, -.077]], browW: .029, ear: [.345, .1, -.105], earR: .108, mouth: .298, mouthW: .078, noseY: -.012, noseTop: .055, lipW: .0125, lipFill: 0 };
const GIRL = { ...COMMON, who: "girl", edge: .034, skin: GSKIN, cap: GCAP, line: GLINE, locks: GLOCKS, sheen: GSHEEN, eye: [.158, .036], eyeW: .2, eyeH: .142, round: 1, lift: .012, iris: .051, lash: .0225, wing: 0, browW: .0235, brow: [[.248, -.112], [.206, -.137], [.158, -.146], [.108, -.136], [.068, -.114]], ear: [.36, .19, -.1], earR: .105, mouth: .3, mouthW: .07, noseY: -.024, noseTop: .122, lipW: .0145 };
const MOM = { ...COMMON, who: "mom", edge: .014, skin: MSKIN, cap: MCAP, line: MLINE, locks: MLOCKS, sheen: MSHEEN, eyeW: .19, eyeH: .074, lift: .012, iris: .042, wing: .4, lash: .023, ear: [.33, .1, -.09], earR: .1, browW: .018, brow: [[.254, -.066], [.206, -.098], [.15, -.11], [.1, -.102], [.05, -.082]], mouthW: .074, lipW: .013, lipFill: 1, age: .6, bun: true, band: true, noseTop: .03 };
const WALKER = { ...COMMON, who: "walker", edge: .006, skin: WSKIN, cap: WCAP, line: WLINE, sheen: WSHEEN, eyeW: .17, eyeH: .078, lift: -.012, iris: .041, lash: .021, wing: .1, browW: .036, age: 1.2, beard: true, mouth: .306, noseTop: .02, ear: [.335, .1, -.09], earR: .115 };

// ---------- expressions. open = upper lid, low = lower lid pushed up, arc = where shut lids meet (+1 a happy bow, -1 a resting one), bi / bo / ba = brow inner / outer / arch lift (+ up), kn = brows drawn together,
//   mo = mouth open, ms = corners (+ smile, - down), mw = width, mr = roundness, mx = one-sided corner, tk = how far talk opens the mouth, jw = jaw pushed forward, sq = square crying mouth, th = upper teeth (only in a mouth that is open), bs = brow shorter, bag = the tired line under Mom's eye, bl = blush, iris = size, lx / ly = its own look, wet = light on the lower lid ----------
const B0 = { open: 1, low: 0, arc: -.35, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .15, mw: 1, mr: 0, mx: 0, sq: 0, th: 0, bl: .45, iris: 1, lx: 0, ly: 0, wet: 0, tk: 1, jw: 0, skew: 0, bs: 0, bag: 1 };
export const GIRL_EXPR = {
  calm: {}, terror: { open: 1.46, low: .14, bi: .086, bo: .004, ba: .004, bs: 1, kn: .016, ms: -.6, mw: .7, iris: .8, bl: .4, wet: .4, ly: -.6 },
  ashamed: { open: .72, low: .04, bi: .05, bo: -.026, ms: -.55, mw: .72, lx: .1, ly: .85, bl: .7 }, crying: { open: .76, low: .24, bi: .072, bo: -.034, kn: .008, mo: .032, ms: -1.15, mw: 1, sq: .55, wet: 1, bl: .75 },
  love: { open: .88, low: .14, bi: .026, bo: -.004, ms: .95, mw: 1.02, bl: .85, wet: .5 }, worry: { open: 1.06, bi: .052, bo: -.022, kn: .004, ms: -.5, mw: .72, bl: .35 },
  curious: { open: 1.12, bi: .034, bo: .004, mo: .014, ms: -.05, mw: .6, mr: .5, bl: .4, iris: 1.02 }, joyCry: { open: .84, low: .24, arc: 1, bi: .058, bo: -.012, mo: .04, ms: 1.25, mw: 1.2, th: 1, wet: 1, bl: 1 },
  wide: { open: 1.34, bi: .05, bo: .012, mo: .05, ms: -.2, mw: .6, mr: .85, iris: .74, bl: .1 }, no: { open: .82, low: .2, bi: .058, bo: -.022, kn: .014, mo: .022, ms: -.85, mw: .85, sq: .4, wet: 1, bl: .55 },
  stubborn: { open: .86, low: .12, bi: -.03, bo: .01, kn: .02, ms: -.5, mw: .74, bl: .7, wet: .4 }, happy: { open: .96, low: .16, arc: 1, bi: .024, bo: .014, ba: .008, mo: .034, ms: 1.35, mw: 1.3, th: 1, tk: 1.2, bl: 1 },
  breaks: { open: .66, low: .3, bi: .08, bo: -.04, kn: .014, mo: .046, ms: -1.4, mw: 1.14, sq: .75, wet: 1, bl: .85 }, bliss: { open: 0, arc: .9, bi: .022, bo: -.006, ms: .85, mw: 1, bl: .95 },
  open: { open: 1.16, bi: .02, bo: .004, ms: -.05, mw: .74, iris: .82, bl: .3, tk: .6 }, brave: { open: 1.02, low: .1, bi: -.05, bo: .016, ba: -.008, kn: .03, mo: .118, ms: -.5, mw: 1.28, mr: .25, sq: .35, th: 1, iris: .88, bl: .9, tk: .5, wet: .6 },
  idea: { open: 1.16, bi: .022, bo: .02, ba: .008, skew: .9, ms: -.1, mw: .74, bl: .5, iris: .92 }, steady: { open: .94, low: .04, bi: .034, bo: -.014, ms: .16, mw: .8, wet: 1, bl: .5 },
  relief: { open: 0, arc: -.8, bi: .044, bo: -.018, mo: .02, ms: .35, mw: .8, mr: .3, bl: .7, wet: 1 }, begging: { open: 1.14, low: .05, bi: .076, bo: -.03, kn: .008, mo: .052, ms: -.35, mw: .8, mr: .85, wet: 1, iris: .96, bl: .5 },
};
export const MOM_EXPR = {
  calm: { open: .8, ms: .1, bi: .012, bo: -.012, bl: .25 }, listen: { open: .82, low: .04, bi: .034, bo: -.016, ms: -.25, mw: .86, bl: .2 }, asleep: { open: 0, arc: -.75, bi: .022, bo: -.016, mo: .013, ms: .05, mw: .72, mr: .3, bl: .3 },
  tender: { open: 1.06, low: .06, bi: .046, bo: -.004, ms: .6, mw: .95, bl: .55, bag: 0, iris: 1.06, wet: .5 }, soft: { open: 1.04, low: .04, bi: .042, bo: -.006, ms: .45, mw: .9, bl: .35, bag: 0, iris: 1.06, wet: .4 }, empty: { open: .84, ms: -.05, mw: .84, bi: -.002, bo: -.004, bl: 0, iris: .9 },
};
export const WALKER_EXPR = {
  calm: { open: .84, ms: -.1, mw: .95, bi: .008, bo: -.012, bl: 0 }, urgent: { open: 1.2, bi: .03, bo: .002, kn: .012, mo: .03, ms: -.45, mw: .9, iris: .88, bl: 0 }, rule: { open: .9, low: .04, bi: -.012, bo: .004, kn: .014, ms: -.25, mw: .9, bl: 0 },
  grave: { open: .72, low: .1, bi: .03, bo: -.03, kn: .012, ms: -.6, mw: .88, ly: .2, bl: 0 }, nod: { open: .66, low: .14, bi: .018, bo: -.02, ms: .3, mw: .95, ly: .25, bl: 0 },
};
const TABLES = { girl: GIRL_EXPR, mom: MOM_EXPR, walker: WALKER_EXPR };
function expression(who, e) {
  const T = TABLES[who];
  const one = (q) => { if (q && typeof q === "object" && q.from !== undefined) return expression(who, q); const nm = typeof q === "string" ? q : q?.name ?? "calm"; if (!T[nm]) throw new Error(`js-heads: ${who} has no expr "${nm}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[nm], ...(q && typeof q === "object" ? q : {}) }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q of Object.keys(a)) if (typeof a[q] === "number") o[q] = lerp(a[q], b[q] ?? a[q], u); return o; }
  return one(e);
}
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); return T[i].map((p, j) => [lerp(p[0], T[i + 1][j][0], u), lerp(p[1], T[i + 1][j][1], u)]); };
const surf = (x, y) => .335 * Math.sqrt(Math.max(.04, 1 - (x / .36) ** 2)) * (1 - .3 * ((y - .08) / .5) ** 2);   // the front of the face: depth at a point

// a light stroke on the hair ball, cut where the ball turns away
const ballPts = (L) => L.map(([lo, la]) => { const c = Math.cos(la * D2R); return [Math.sin(lo * D2R) * c * .375, -.055 - Math.sin(la * D2R) * .41, Math.cos(lo * D2R) * c * .44 - .02]; });
function ballStroke(G, L, w) { const q = ballPts(L), v = q.map((p) => sm(-.02, .14, G.Z(p))), N = q.length, ws = q.map((_, i) => (i === 0 || i === N - 1 ? .1 : 1) * w * G.k * v[i]); let i0 = 0, i1 = N - 1; while (i0 < i1 && ws[i0 + 1] < .6) i0++; while (i1 > i0 && ws[i1 - 1] < .6) i1--; return i1 - i0 < 1 ? null : { pts: q.slice(i0, i1 + 1).map((p) => G.Q(p)), ws: ws.slice(i0, i1 + 1) }; }
// ---------- one head's geometry ----------
function geo(o) {
  const k = o.k ?? 200; let yaw = (((o.yaw ?? 35) + 540) % 360) - 180; if (yaw === -180) yaw = 180; let pitch = o.pitch ?? 0;
  if (o.shake) { const u = clamp(o.shake); yaw += 15 * Math.sin(u * Math.PI * 4) * sm(0, .12, u) * (1 - sm(.6, 1, u) * .8) * (1 - sm(.92, 1, u)); }
  if (o.nod) { const u = clamp(o.nod); pitch += 15 * Math.sin(Math.PI * sm(0, 1, u)) - 3 * Math.sin(Math.PI * 2 * u) * sm(.5, .75, u); }
  const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), roll = o.roll ?? 0, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cq = Math.hypot(cp, sp * .8);
  const put = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k];
  const P = ([x, y], z = 0) => put(x * s, y * cq + z * sp);              // a point of an outline drawing
  const Z = ([x, , z]) => (z - .04) * cy - x * sy;                       // depth after the turn
  const Q = ([x, y, z]) => put(x * cy + (z - .04) * sy, y * cp + Z([x, y, z]) * sp);   // a signed point on the head
  const af = a * (1 - .2 * sm(8, 32, a) * (1 - sm(44, 82, a))) * s * D2R, cf = Math.cos(af), sf = Math.sin(af);   // the features turn a little later than the skull: two whole eyes at three-quarter, as in the keys
  const N = ([x, y, z]) => put(x * cf + (z - .04) * sf, y * cp + ((z - .04) * cf - x * sf) * sp);   // a signed point that goes with the features
  const F = ([x, y], up = 0) => N([x, y, surf(x, y) + up]);              // a signed point on the face
  const Zf = ([x, , z]) => (z - .04) * cf - x * sf;                      // depth after the features' own turn
  const far = (sd, x, y) => sd * s > 0 ? sm(-.075, .045, Zf([sd * x, y, surf(x, y)])) : 1;   // 1 = whole; toward 0 a far eye or brow narrows and slides over the edge of the face
  const slide = (q, v) => [q[0] + cr * s * (1 - v) * .11 * k, q[1] + sr * s * (1 - v) * .11 * k];
  return { k, yaw, s, a, roll, pitch, P, Q, N, Z, F, far, slide, put, lw: Math.max(3.2, .0245 * k), cy, sy };
}
const SKZ = [.15, .14, .1, .08, .07, .07, .07, .08, .09, .1, .11, .1, .08, .06, .04, .02, 0, 0, .05, .1];
// how much each point of the skin outline goes out with full cheeks (far side, near side)
const HOLDF = { 4: .3, 5: .8, 6: 1.05, 7: 1, 8: .62, 9: .16 }, HOLDN = { 16: .3, 15: .8, 14: 1.05, 13: 1, 12: .6, 11: .16 };

function draw(o, C) {
  const G = geo(o), { k, a, s, yaw, P, Q, Z, F, lw } = G, X = { ...expression(C.who, o.expr) }, at = {}, pale = clamp(o.pale ?? 0), t = o.t ?? 0;
  const strain = clamp(o.strain ?? 0), hold = clamp(o.hold ?? 0) * (1 + strain * (.035 * Math.sin(t * 57) + .02 * Math.sin(t * 91 + 1)));
  if (hold > 0) {   // the look stays, but nobody holds her breath with a calm brow
    X.bi = lerp(X.bi, Math.max(X.bi, .056), hold); X.bo = lerp(X.bo, Math.min(X.bo, -.012), hold); X.ba = lerp(X.ba, Math.max(0, X.ba), hold); if (X.open > .4) X.open = lerp(X.open, Math.max(X.open, 1.2), hold); X.low *= 1 - hold * .4; X.iris = lerp(X.iris, Math.min(X.iris, .88), hold);
    X.mo *= 1 - sm(0, .5, hold); X.mw = lerp(X.mw, .52, sm(0, .8, hold)); X.ms = lerp(X.ms, -.7, hold); X.mr *= 1 - hold; X.mx *= 1 - hold; X.sq *= 1 - hold; X.bl = lerp(X.bl, 1.25, hold);
  }
  const W = C.who === "walker", hair = W ? M.whair : M.hair, sheen = W ? M.whairS : M.sheen, skin = W ? M.wskin : mix(M.skin, M.paleF, pale), skinS = W ? M.wskinS : mix(M.skinS, M.paleS, pale), T = { skin, skinS, lip: mix(W ? M.wskinS : M.lip, M.lipP, pale), hold, hair, sheen };
  X.bl *= 1 - pale;
  const talk = clamp(o.talk ?? 0) * (1 - sm(0, .4, hold)), blink = clamp(o.blink ?? 0), mo = X.mo + talk * .058 * X.tk;
  // ---- outer hair ----
  const cap = keyed(C.cap, a), capP = cap.map((p, i) => P(p, i > 3 && i < 11 ? -.1 : -.05)), capD = curve(capP, [6, 8]);
  let cp = both(capD, hair, lw * 1.05);
  // one pointed lock along px points root..tip; no ink at the root: it melts into the hair
  const lock = (pts, w, lead = .5) => { const N = pts.length, A = [], B2 = []; pts.slice(0, -1).forEach((q, i) => { const n = pts[i + 1], b = pts[Math.max(0, i - 1)], dx = n[0] - b[0], dy = n[1] - b[1], l = Math.hypot(dx, dy) || 1, h = w * k * [.46, .38][i]; A.push([q[0] - dy / l * h, q[1] + dx / l * h]); B2.push([q[0] + dy / l * h, q[1] - dx / l * h]); }); const P2 = [...A, pts[N - 1], ...B2.reverse()], n1 = A.length; return fillP(curve(P2, [n1 - 1]), hair) + (lead ? line(curve(P2.slice(1, P2.length - 1), [n1 - 2], false), lw * lead) : ""); };
  let bun = "", bunF = "";
  if (C.bun) for (const [c, rx, ry, rot] of [[[-.02, -.35, -.37], .235, .16, -.25], [[.0, .03, -.64], .195, .182, .3]]) {   // the loose knot: a soft roll high on the back of the head, the bun under it
    const b = Q(c), bz = Z(c) > .1, r0 = rot * s + G.roll * D2R, cr = Math.cos(r0), sr = Math.sin(r0), l = (x, y) => [b[0] + (x * s * cr - y * sr) * k, b[1] + (x * s * sr + y * cr) * k], d = curve(oval(...b, rx * k, ry * k, r0));
    const g = both(d, hair, lw) + brush([l(-rx * .62, ry * .1), l(-rx * .2, -ry * .55), l(rx * .5, -ry * .5)], [.004, .022, .003].map((v) => v * k), sheen) + brush([l(-rx * .5, ry * .5), l(0, ry * .05), l(rx * .66, ry * .05)], [.003, .014, .003].map((v) => v * k), sheen); if (bz) bunF += g; else bun += g; }
  // ---- ears ----
  const ear = (side) => {
    const [ex, ey, ez] = C.ear, c = [side * ex, ey, ez], z = Z(c), w = (.62 + .38 * Math.abs(G.sy)) * (1 - .22 * sm(100, 130, a)), p = (u, v) => { const q = Q(c), cr = Math.cos(G.roll * D2R), sr = Math.sin(G.roll * D2R), out = side === -s ? -s : s, x = u * out * w * C.earR * k, y = v * C.earR * k; return [q[0] + x * cr - y * sr, q[1] + x * sr + y * cr]; };
    const E1 = [[-.5, -.6], [.0, -1.02], [.62, -.92], [1, -.35], [.86, .35], [.45, .95], [-.05, 1.12], [-.5, .75]].map(([u, v]) => p(u, v));
    return { z, svg: both(curve(E1), skin, lw * .9) + brush([[.05, -.5], [.45, -.55], [.6, -.18], [.38, .2], [.12, .35]].map(([u, v]) => p(u, v)), [.003, .009, .011, .009, .002].map((v) => v * k), mix(skinS, E.ink, .5)) };
  };
  const eN = ear(-s), eF = ear(s); at.ear = Q([-s * C.ear[0], C.ear[1], C.ear[2]]); at.earL = Q([-C.ear[0], C.ear[1], C.ear[2]]); at.earR = Q(C.ear);
  const earO = a >= 118 && a < 150, ears = a < 118 ? (a < 40 ? eF.svg : "") + eN.svg : "", earsB = a >= 150 ? eN.svg + eF.svg : "";
  // ---- the fringe (drawn over the face) ----
  let fr = "", lp = null; const tip = strandLag(o, k), LN = C.line.length - 7, lco = C.line.map((p, i) => p[3] ? i : -1).filter((i) => i >= 0), sk = keyed(C.skin, a).map((p) => [...p]);
  if (a < 150) {
    // a point that turns past the far edge of the face slides out into the hair behind it (never folds back over the eye)
    const edge = sk[2][0] + C.edge, ty = lerp(.0, -.17, sm(45, 88, a));
    const onHead = (p) => { const z = Z(p), v = Q(p[2] > .27 && a > 28 ? [p[0], lerp(p[1], Math.min(p[1], -.19), sm(28, 62, a)), p[2]] : p), far = p[0] * s > 0 ? sm(.17, .0, z) : a > 90 ? sm(.0, -.12, z) : 0; if (far <= 0) return v; const y0 = Math.min(p[1], ty), T2 = P([Math.max(edge - Math.max(0, -.2 - y0) * .55, .1), y0], .05); return [lerp(v[0], T2[0], far), lerp(v[1], T2[1], far)]; };
    lp = C.line.map(onHead);
    fr = fillP(curve(lp, lco), hair) + (() => { const L = lp.slice(0, LN), w = C.line.slice(0, LN).map((p) => lw * (W ? .62 : .7) * (p[0] * s > 0 ? lerp(1, sm(.06, .22, Z(p)), sm(3, 20, a)) : 1)); return W ? brush(L, w, E.ink) : line(curve(L, lco, false), lw * .7); })();
    if (C.locks && a < 104) for (const [w, ...L] of C.locks) { const q = L.map(onHead); const lv = L[2][0] * s > 0 ? sm(.06, .2, Z(L[L.length - 2])) : 1; if (lv < .05) continue; q.forEach((c, i) => { c[0] += tip * 1.5 * (i / (q.length - 1)) ** 2; }); const n = q[q.length - 1]; if (Math.hypot(n[0] - q[0][0], n[1] - q[0][1]) > .05 * k) fr += q.length === 4 ? brush(q.map((c) => lerpP(q[0], c, lv)), [w * .8, w, w * .62, .012].map((v) => v * k * lv), hair) : lock(q.map((c) => lerpP(q[0], c, lv)), w * lv, 0); }
  }
  // ---- the face ----
  const showFace = a < 150; let f = "";
  { const jd = mo * .34, far = a < 90 ? 1 - sm(48, 84, a) : sm(96, 130, a), near = 1 - sm(62, 90, a) * .65; [[8, .3], [9, .8], [10, 1], [11, .9], [12, .5], [13, .2]].forEach(([i, w]) => { sk[i][1] += jd * w + .014 * X.jw * w; sk[i][0] += .03 * X.jw * w * Math.abs(G.sy); });
    if (hold > 0) { for (const [i, w] of Object.entries(HOLDF)) { sk[i][0] += .068 * hold * w * far; sk[i][1] += .012 * hold * w * far; } for (const [i, w] of Object.entries(HOLDN)) { sk[i][0] -= .062 * hold * w * near; sk[i][1] += .014 * hold * w; } sk[10][1] -= .014 * hold; sk[9][1] -= .004 * hold; sk[9][0] -= .022 * hold * sm(55, 85, a); sk[10][0] -= .02 * hold * sm(55, 85, a); } }
  const skP = sk.map((p, i) => P(p, SKZ[i]));
  if (showFace) {
    const d = curve(skP), id = uid("f"), n0 = sm(4, 26, a); let inn = "", feat = "";
    f += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, skin);
    // one hard shadow: under the fringe and down the near jaw
    const dy = .04 * k; inn += fillP(curve([...lp.slice(0, LN).map(([x, y]) => [x, y + dy]), ...lp.slice(LN)], lco), skinS, .5);
    const e = [18, 17, 16, 15, 14, 13, 12, 11], out = e.map((i) => skP[i]), into = e.slice().reverse().map((i, j) => P([sk[i][0] + [.02, .028, .036, .04, .04, .036, .03, .015][j] * n0, sk[i][1] - [0, .02, .022, .015, .01, 0, 0, 0][j]], SKZ[i])); if (n0 > .05) inn += fillP(curve(out.concat(into), [0, 7, 8, 15]), skinS, .5);
    for (const sd of [-1, 1]) { const by = .185 + .012 * hold, b = F([sd * (.205 + .012 * hold), by]), vis = sm(-.02, .12, Z([sd * .2, by, .25])); if (X.bl > .02 && vis > .05) inn += fillP(curve(oval(...b, (.086 + .016 * hold) * k * (.4 + .6 * vis), (.066 + .02 * hold) * k)), M.blush, Math.min(.62, X.bl * (C.who === "girl" ? .42 : .24)) * vis); }
    if (C.who === "walker") for (const sd of [-1, 1]) { const v = sm(0, .14, Z([sd * .24, .2, .2])); if (v > .05) inn += fillP(curve([[.31, .1], [.24, .165], [.196, .25], [.215, .34], [.29, .32], [.33, .2]].map(([x, y]) => F([sd * x, y]))), skinS, .42 * v); }
    if (C.who === "mom" && (o.wax ?? 0) > 0) inn += wax(G, o.wax, T, at);
    for (const sd of [-1, 1]) { const vis = a > 112 ? 0 : sd * s > 0 ? G.far(sd, ...C.eye) * 5 : sm(-.03, .06, Z([sd * C.eye[0], C.eye[1], .28])); at[sd < 0 ? "eyeL" : "eyeR"] = F([sd * C.eye[0], C.eye[1]]); if (vis > .1) feat += eye(C, G, X, sd, blink, o, T); }
    if ((o.frost ?? 0) > 0) feat += frost(C, G, X, o, mo, true);
    feat += (hold > .05 ? cheeks(C, G, hold, T) : "") + nose(C, G, T) + ages(C, G, X, T) + (a < 112 ? mouth(C, G, X, mo, talk, T) : "");
    if ((o.frost ?? 0) > 0) feat += frost(C, G, X, o, mo);
    f += `<g clip-path="url(#${id})">${inn}${feat}</g>`;
    const w = skP.map((_, i) => lw * (i <= 10 ? 1 : i < 14 ? 1.05 : i === 14 ? lerp(1, .8, n0) : lerp(.9, i === 15 ? .3 : 0, n0)) * (W && (i < 3 || i > 17) ? [0, 0, .5][i] ?? 0 : 1)); f += brush(skP.slice(1), w.slice(1), E.ink);
    if (C.beard) f += beard(C, G, X, mo, T, sk);
    for (const sd of [-1, 1]) { const vis = a > 112 ? 0 : sd * s > 0 ? G.far(sd, .15, -.1) * 5 : 1; if (vis > .1) f += brow(C, G, X, sd, blink); }
    if ((o.tears ?? 0) > 0) for (const sd of [-s, s]) if (Z([sd * .16, .1, .27]) > .04) f += tear(C, G, sd, o.tears * (sd === s ? .82 : 1), T);
  } else for (const sd of [-1, 1]) at[sd < 0 ? "eyeL" : "eyeR"] = F([sd * C.eye[0], C.eye[1]]);
  // ---- light strokes ----
  let sh = "";
  for (const [w, ...L] of C.sheen) { const b = ballStroke(G, L, w); const v = Math.abs(L[0][0]) < 60 ? 1 - sm(94, 114, a) : 1; if (b && v > .05) sh += brush(b.pts, b.ws.map((q) => q * v), sheen); }
  if (C.band) sh += band(G, capD, lw);
  if (o.rim) { const col = o.rim.col ?? o.rim, sd = o.rim.side === "left" ? -1 : o.rim.side === "right" ? 1 : s, idx = sd === s ? [0, 1, 2, 3, 4, 5] : [0, 13, 12, 11, 10, 9]; sh += brush(idx.map((i) => P([cap[i][0] * .965, cap[i][1] * .965], -.05)), [.002, .014, .02, .02, .014, .002].map((v) => v * k), col); }
  Object.assign(at, { crown: P([cap[0][0], -.5], -.05), chin: skP[10], mouth: F([0, C.mouth]), nose: G.N([0, .2, .4]), temple: F([.28, -.05]), neckTop: P([lerp(0, -.1, sm(0, 60, a)) * (1 - sm(100, 180, a)), .4], -.02) });
  { const q = (o.frostSide === "left" ? -1 : o.frostSide === "right" ? 1 : s); at.corner = F([q * C.mouthW * X.mw * (a > 48 && q === s ? 1 - sm(48, 88, a) : 1), C.mouth]); }
  return { G, X, back: "", hairB: earsB + bun, hairCap: cp, face: ears + f + fr + (earO ? eN.svg : "") + sh + bunF, at, hair, sheen };
}
const strandLag = (o, k) => { if (!o.past) return Math.sin((o.t ?? 0) * 1.9 + (o.seed ?? 1)) * .004 * k; const q = o.past((o.t ?? 0) - .13), r = o.past((o.t ?? 0) - .3); return clamp(((q.x ?? o.x) - o.x) * .5 - ((r.x ?? o.x) - (q.x ?? o.x)) * .25, -.05 * k, .05 * k); };

// ---------- features ----------
const LIDS = { almond: [[[-.5, .04], [-.34, -.62], [-.08, -1], [.2, -.92], [.38, -.5], [.5, -.02]], [[.5, -.02], [.3, .66], [.02, 1], [-.28, .8], [-.5, .04]]], round: [[[-.5, .1], [-.37, -.6], [-.08, -1], [.22, -.93], [.42, -.44], [.5, .12]], [[.5, .12], [.33, .74], [.02, 1], [-.32, .76], [-.5, .1]]] };
function eye(C, G, X, sd, B, o, T) {
  const { k } = G, [cx, cy] = C.eye, fv = G.far(sd, cx, cy), F = (p, up) => G.slide(G.F(p, up), fv), w = C.eyeW * lerp(.45, 1, fv), h = C.eyeH, op = X.open, up = h * .6 * op, lo = h * .4 * (1 - X.low) * clamp(op * 3) * (op > 1 ? 1 + (op - 1) * .7 : 1), shut = Math.max(B, 1 - clamp(op / .22));
  const pt = (u, v) => F([sd * (cx + u * w), cy + v]), base = (u) => -C.lift * u * 1.4;   // u -.5 inner .. .5 outer
  const bh = C.round ? .1 : h, bow = lerp(X.arc, -.35, B * (1 - clamp(1 - op / .22))), meet = (u) => base(u) + (bow > 0 ? .012 : .022) - bow * bh * .36 * (1 - 4 * u * u) + (bow > 0 ? bow * .008 : 0);
  const [U, L] = LIDS[C.round ? "round" : "almond"];
  const Up = U.map(([u, v]) => pt(u, lerp(base(u) + v * up, meet(u), shut))), Lo = L.map(([u, v]) => pt(u, lerp(base(u) + v * lo, meet(u) + .001, shut)));
  let r = "";
  if (shut < .96) {
    const D = curve([...Up, ...Lo.slice(1, -1)], [0, 5]), id = uid("e");
    const lx = clamp((o.look?.[0] ?? 0) + X.lx * (o.look ? .35 : 1), -1, 1), ly = clamp((o.look?.[1] ?? 0) + X.ly * (o.look ? .4 : 1), -1, 1), ir = C.iris * X.iris;
    let iy = -h * .1 + ly * h * (C.round ? .4 : .45) + (op < 1 ? (1 - op) * h * .18 : 0); if (op > 1.1) iy = clamp(iy, -up + ir + .009 + .013 * sm(1.2, 1.42, op), lo - ir - .006);   // wide open: white all round
    const ic = F([sd * cx + lx * (w * .5 - ir * .8) * .72, cy + iy]), sq = .5 + .5 * clamp(Math.hypot(pt(.25, 0)[0] - pt(-.25, 0)[0], pt(.25, 0)[1] - pt(-.25, 0)[1]) / (w * .5 * k));
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, M.white) + `<g clip-path="url(#${id})">` + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => pt(u, lerp(base(u) + v * up * .76, meet(u), shut)))), [0, 5, 6, 11]), T.skinS, .42)
      + fillP(curve(oval(...ic, ir * k * sq, ir * k * 1.06)), mix(E.irisWarm, E.iris, .45)) + fillP(curve(oval(...ic, ir * .6 * k * sq, ir * k * .64)), E.iris) + fillP(curve(oval(ic[0] + ir * .3 * k * sq, ic[1] - ir * .36 * k, .0125 * k, .014 * k)), E.glint) + (X.wet > .1 ? fillP(curve(oval(ic[0] - ir * .35 * k * sq, ic[1] + ir * .5 * k, .008 * k * X.wet, .007 * k * X.wet)), E.glint, .8) : "") + `</g>`;
    r += brush(Lo, [.004, .0085, .0095, .007, .003].map((v) => v * k), mix(E.ink, T.skinS, .12));
    if (X.wet > .1) r += brush([Lo[1], Lo[2], Lo[3]].map(([x, y]) => [x, y - .006 * k]), [.001, .011, .001].map((v) => v * k * X.wet), E.tear, .95);
  }
  const W = C.lash * k * lerp(1, .82, shut), wg = C.wing * (1 - .5 * shut * (bow > 0 ? 1 : 0)), e5 = U[5], y5 = lerp(base(.5) + e5[1] * up, meet(.5), shut), wing = bow > 0 && shut > .5 ? .012 : -.02 * wg;
  r += brush([...Up.slice(0, 5), pt(.5, y5), pt(.5 + .1 * wg, y5 + wing)], [.2, .75, 1, 1.05, .95, .7, .08].map((v) => v * W), E.ink);
  if (op > .5 && shut < .6 && !C.round) r += brush(U.slice(1).map(([u, v]) => pt(u, base(u) + v * up - .026)), [.0, .006, .007, .005, .001].map((v) => v * k * (1 - shut)), mix(T.skinS, E.ink, .35));   // lid crease
  if (C.who === "mom" && shut < .6 && X.bag > .1) r += brush([[-.3, .5], [0, .72], [.3, .5]].map(([u, v]) => pt(u, base(u) + v * h)), [.001, .006 * X.bag, .001].map((v) => v * k), mix(T.skinS, E.ink, .2), .8);   // nine nights without sleep
  return r;
}
function brow(C, G, X, sd, B) {
  const { k, s } = G, fv = G.far(sd, .15, -.1), F = (p, up) => G.slide(G.F(p, up), fv), pv = sm(50, 88, G.a), up = (X.open > 1 ? (X.open - 1) * .07 : 0) - B * .008, sk = X.skew * (sd * s < 0 ? .026 : -.006), D = [X.bo, X.bo * .75 + X.ba * .6, X.ba + (X.bi + X.bo) * .5, X.bi * .75 + X.ba * .5, X.bi];
  const p = C.brow.map(([x, y], i) => F([sd * (C.brow[4][0] + (x - C.brow[4][0]) * (1 - .26 * X.bs) - X.kn * (i / 4)), y - D[i] - up - sk * (i < 4 ? 1 : .5)], .012 + pv * ((.3 - (x - .055) * 1.2) - surf(x, y)))), w = [.12, .7, 1, .95, .45].map((v) => v * C.browW * k);
  return C.who === "walker" ? brush(p, w.map((v) => v + .016 * k), mix(E.ink, M.wskinS, .2)) + brush(p, w, M.whair) : brush(p, w, E.ink);
}
function nose(C, G, T) {
  const { k, N: Q, yaw, a } = G, q = clamp(yaw / 12, -1, 1), v = Math.abs(q), op = 1 - sm(62, 80, a), col = mix(T.skinS, E.ink, .72), y = C.noseY, girl = C.who === "girl"; let r = "";
  if (op > .02) r += brush([[0, lerp(.172, C.noseTop, v) + y, .345], [0, lerp(.185, .15, v) + y, .37], [.004 * q, .222 + y, .4], [-.03 * q - .012 * (1 - v), .243 + y, .355]].map(Q), [.003, girl ? .008 : .009, .013, .004].map((w) => w * k), col, op);
  if (a > 66 && a < 112) r += brush([[-.02 * q, .215, .33], [-.03 * q, .203, .345], [-.03 * q, .212, .362]].map(([x, yy, z]) => Q([x, yy + (girl ? -.016 : 0), z])), [.003, .011, .003].map((w) => w * k * sm(66, 82, a) * (1 - sm(98, 112, a))), col);
  return r;
}
// full cheeks: smooth and round, one light on each ball, no folds (a fold makes her old)
function cheeks(C, G, h, T) {
  const { k, F, Z } = G; let r = "";
  for (const sd of [-1, 1]) { const v = sm(-.01, .1, Z([sd * .14, .26, .29])) * h; if (v > .08) r += brush([[.17, .128], [.225, .118], [.27, .15]].map(([x, y]) => F([sd * x, y])), [.001, .013, .001].map((w) => w * k * v), M.skinL, .85); }
  return r;
}
function mouth(C, G, X, mo, talk, T) {
  const { k, lw, a, N: Q } = G, cy = C.mouth + .008 * X.jw - .008 * T.hold, pv = sm(48, 88, a), F = ([x0, y], up = 0) => { const x = x0 * G.s > 0 ? x0 * (1 - pv) : x0; return Q([x, y, surf(x, y) + up + pv * (.07 - 15 * x * x)]); }, w = C.mouthW * X.mw * lerp(1, .84, talk * (1 - X.mr) * clamp(2 - X.tk)) * lerp(1, .8, X.mr * clamp(mo * 14)), N = 9, up = [], lo = [], ink = mix(E.ink, T.lip, .22);
  const sml = sm(.35, .8, X.ms);
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1) * 2 - 1, arc = 1 - u * u, side = 1 + X.mx * u * G.s, y = cy + X.ms * .021 * (arc * 1.5 - 1) * side, b = Math.sqrt(arc), o1 = lerp(b, Math.min(1, b * 1.35), X.sq);
    up.push([u * w, y - mo * o1 * lerp(lerp(.42, .55, X.mr), .15, sml)]); lo.push([u * w * lerp(1, .97, X.sq), y + mo * o1 * lerp(.95, 1.25, sml)]);
  }
  const Pu = up.map((p) => F(p, .008)), Pl = lo.map((p) => F(p, .008)); let r = "";
  const lipB = (pts, dy, op) => fillP(curve([...pts, ...pts.slice(1, -1).reverse().map(([x, y], i) => [x, y + dy * k * (1 - ((i - (N - 3) / 2) / ((N - 1) / 2)) ** 2)])], [0, N - 1]), T.lip, op);
  if (!C.beard && (C.lipFill || mo < .006)) r += lipB(Pl, (C.lipFill ? .026 : .015) * (1 - .4 * sm(.0, .03, mo)), C.lipFill ? .82 : .34);
  if (C.lipFill) r += lipB(Pu, -.012, .78);
  if (mo > .004) {
    const D = curve([...Pu, ...Pl.slice(1, -1).reverse()], [0, N - 1]), id = uid("m"), tq = X.th * sm(.032, .06, mo);
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, mix(E.ink, T.lip, .12)) + (mo > .02 ? `<g clip-path="url(#${id})">${fillP(curve(oval(...F([pv * w * .5 * G.s * -1, cy + mo * 1.05 + sml * mo * .35], .0), w * .8 * k * (1 - pv * .3), mo * .5 * k)), mix(T.lip, E.ink, .15), sm(.02, .035, mo))}${tq > .05 ? fillP(curve([...up.map(([x, y]) => F([x, y - .02], .008)), ...up.slice().reverse().map(([x, y]) => F([x * .96, y + (.012 + mo * .16) * tq], .008))], [0, N - 1, N, 2 * N - 1]), M.white) : ""}</g>` : "") + line(D, Math.max(2, lw * .55), E.ink);
  } else if (T.hold < .95) r += brush(Pu, [.2, .6, .85, 1, 1, 1, .85, .6, .2].map((v) => v * C.lipW * k * (1 - sm(.35, .95, T.hold))), ink);
  if (T.hold > .1) { const h = sm(.1, .9, T.hold), q = lerp(.07, .044, h), st = (L, ws, c = ink) => brush(L.map(([x, y]) => F([x, cy + y], .008)), ws.map((v) => v * k * h), c);   // the knot: lips rolled in and bitten together, the skin drawn toward them
    r += fillP(curve([[-q, .004], [-q * .4, -.016], [0, -.01], [q * .4, -.016], [q, .004], [q * .5, .022], [-q * .5, .022]].map(([x, y]) => F([x, cy + y], .008)), [0, 4]), T.lip, .5 * h) + st([[-q * 1.15, .012], [-q * .5, -.003], [0, .004], [q * .5, -.003], [q * 1.15, .012]], [.006, .015, .013, .015, .006]) + st([[-q * .55, .042], [0, .05], [q * .55, .042]], [.001, .0085, .001], mix(T.skinS, E.ink, .45));
    { const d = -G.s, v = sm(3, 16, a); if (v > .05) r += st([[d * q * 1.3, -.014], [d * q * 1.5, .006], [d * q * 1.4, .028]], [.001, .008 * v, .001], mix(T.skinS, E.ink, .5)); } }
  if (X.ms > .5 && !C.beard) for (const i of [0, N - 1]) { const d = i ? 1 : -1, c = up[i]; r += brush([[c[0] - d * .01, c[1] + .006], [c[0] + d * .006, c[1] - .004], [c[0] + d * .008, c[1] - .016]].map((p) => F(p, .008)), [.002, .008, .001].map((v) => v * k * sm(.5, 1, X.ms) * .7), ink); }
  return r;
}
function ages(C, G, X, T) {
  if (!C.age) return ""; const { k, F, Z } = G, col = mix(T.skinS, E.ink, .3), sm1 = Math.max(0, X.ms) * .012, W = C.who === "walker"; let r = "";
  for (const sd of [-1, 1]) {
    const v = sm(0, .12, Z([sd * .14, .25, .29])); if (v < .1) continue; const b = (pts, ws, c = col) => brush(pts.map(([x, y]) => F([sd * x, y])), ws.map((q) => q * k * v * C.age), c);
    r += b([[.062, .222], [.1 + sm1, .262], [.118 + sm1, .312]], [.002, W ? .0095 : .006, .002]);
    if (W) r += b([[.085, .108], [.14, .13], [.2, .112]], [.001, .008, .001]) + b([[.255, .02], [.29, .008], [.31, -.012]], [.001, .007, .001]) + b([[.258, .036], [.29, .042], [.31, .056]], [.001, .007, .001]) + b([[.225, .19], [.205, .235], [.2, .29]], [.001, .008, .001]);
  }
  if (W) for (const [y, x, w] of [[-.205, .15, .008], [-.25, .11, .007], [-.165, .05, .006]]) r += brush([[-x, y + .012], [-x * .3, y], [x * .4, y + .002], [x, y + .013]].map((p) => F(p)), [.001, w, w, .001].map((q) => q * k), col);
  return r;
}
// the Walker's short white beard: the jaw line pushed out, a soft upper edge under the mouth, and a moustache of two leaves
function beard(C, G, X, mo, T, sk) {
  const { k, F, P, Z, s, a, lw } = G, pv = sm(48, 88, a), dn = mo * 1.05, bh = sm(86, 112, a), hid = 1 - .35 * bh;
  const J = [7, 8, 9, 10, 11, 12, 13], jaw = J.map((i, j) => P([sk[i][0] + [.004, .02, .032, .016, .0, -.004, .0][j], sk[i][1] + [0, .03, .078, .105, .07, .026, 0][j] * hid], SKZ[i]));
  const nx = -s, top = [[nx * .2, .335], [nx * .13, .365], [nx * .06, .352 + dn * .8], [0, .36 + dn], [s * .06, .352 + dn * .8], [s * .13, .365]].map(([x, y]) => { const z = Z([x, y, surf(x, y)]), q = F([x * s > 0 ? x * (1 - pv) : x, y], pv * .02 * (x * s > 0 ? 1 : 0)); return q; }).map((q, i) => lerpP(q, lerpP(jaw[6], jaw[0], (i + 1) / 7), bh));
  let r = both(curve([...jaw, ...top], [0, 6]), M.whair, lw * .85);
  const c = (u, v) => lerpP(top[3], jaw[3], v).map((q, i) => q + (i ? 0 : u * k)); if (bh < .5) for (const [u, w] of [[-.1, .7], [-.035, 1], [.035, 1], [.1, .7]]) r += brush([c(u * 1.1, .28), c(u, .55), c(u * .6, .86)], [.001, .011 * w, .001].map((v) => v * k), M.whairS);
  for (const sd of [-1, 1]) { const v = sm(-.02, .1, Z([sd * .09, .27, .3])); if (v < .1) continue; const q = [[.004, .252], [.06, .25], [.115, .285], [.142, .345], [.09, .318], [.035, .296], [.004, .285]].map(([x, y]) => { const X1 = sd * s > 0 ? x * (1 - pv * .85) : x; return F([sd * X1, y - mo * .18], .02 + pv * .03); }); r += both(curve(q, [0, 3, 6]), M.whair, lw * .6); }
  return r;
}
function tear(C, G, sd, u, T) {   // the lid fills, then one clear drop runs down and leaves a wet track
  if (u <= .02) return ""; const { k, F } = G, y0 = C.eye[1] + C.eyeH * .36, x0 = C.eye[0] + .03, run = sm(.2, 1, u) * .21, w = sm(0, .2, u), edge = mix(T.skinS, E.ink, .1), at = (v) => F([sd * (x0 + v * .12 - (v > .1 ? (v - .1) * .5 : 0)), y0 + v], .006); let s = "";
  if (run > .02) s += brush([at(0), at(run * .5), at(run)], [.012, .017, .024].map((v) => v * k), E.tear, .5);
  s += fillP(curve([[-.032, -.002], [0, .012], [.032, -.004], [.016, .026 + .008 * w], [-.016, .026 + .008 * w]].map(([x, y]) => { const q = at(0); return [q[0] + x * k * w, q[1] + (y * w - .004) * k]; }), [0, 2]), E.tear, .9);
  if (run > .02) { const p = at(run), r = .027 * k * sm(.2, .4, u); s += `<path d="${curve([[p[0], p[1] - r * 2], [p[0] + r * .92, p[1] + r * .1], [p[0], p[1] + r * 1.1], [p[0] - r * .92, p[1] + r * .1]], [0])}" fill="${E.tear}" stroke="${edge}" stroke-width="${R1(Math.max(.8, .005 * k))}"/>` + brush([[p[0] - r * .45, p[1]], [p[0] - r * .4, p[1] + r * .5], [p[0] + r * .1, p[1] + r * .75]], [.1, r * .28, .1], mix(E.tear, M.sheen, .3)); }
  return s;
}
// frost: fern needles that grow out of the mouth corner over lips and chin
function frost(C, G, X, o, mo, under) {
  const { k, F, s } = G, u = clamp(o.frost), sd = o.frostSide === "left" ? -1 : o.frostSide === "right" ? 1 : s, w = C.mouthW * Math.max(.6, X.mw), c0 = [sd * w, C.mouth], col = mix(M.frostF, E.glint, .45); let d1 = "", d2 = "";
  if (under) {   // the pale skin of ice, torn edge
    const ring = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), j = (i % 2 ? .74 : 1) + .2 * hash(i * 5.1); return F([c0[0] + x * (x * sd < 0 ? .2 : .07) * u * j, c0[1] + .008 + y * (y > 0 ? .2 : .062) * lerp(u, 1, .15) * sm(0, .2, u) * j], .01); });
    return fillP("M" + ring.map((p) => p.map(R1).join(",")).join("L") + "Z", col, .3);
  }
  // ferns: a stem from the corner, needles in pairs that get shorter toward the tip. [end x (toward the other corner +), end y, bend, delay]
  const wob = mo * .5, S = [[.165, -.012 - wob * .4, -.022, 0], [.185, .05 + wob, .022, .05], [.175, .108 + wob, .03, .14], [.105, .16 + wob, .03, .1], [.035, .15, -.012, .18], [-.045, .085, -.01, .22], [-.05, -.02, .006, .26]];
  S.forEach(([ex, ey, bd, dl], n) => {
    const g = sm(dl, dl + .72, u), M1 = 9, P1 = Array.from({ length: M1 }, (_, m) => { const v = m / (M1 - 1) * g; return [c0[0] - sd * (ex * v), c0[1] + ey * v + bd * Math.sin(v * Math.PI)]; }), q = (x, y) => F([x, y], .012).map(R1).join(","); if (g < .05) return;
    d1 += "M" + P1.map((e) => q(...e)).join("L");
    for (let m = 1; m < M1; m++) { const [x, y] = P1[m], b = P1[m - 1], th = Math.atan2(y - b[1], x - b[0]), L = .045 * (1 - .55 * m / M1) * (.75 + .5 * hash(n * 7 + m * 3.3)) * Math.min(1, Math.hypot(ex, ey) / .16) * sm(0, .35, g); for (const z of [1, -1]) d2 += `M${q(x, y)}L${q(x + Math.cos(th + z * .85) * L, y + Math.sin(th + z * .85) * L)}`; }
  });
  return line(d1, .0095 * k, col) + line(d2, .0058 * k, col);
}
// Mom's gold: a patch that grows out of the hair at her left temple, two fine cracks run down from it
function wax(G, u, T, at) {
  const { k, F } = G, v = clamp(u), c = [.33, -.12], g = lerp(.35, 1, v), S = ([x, y]) => F([c[0] + (x - c[0]) * g, c[1] + (y - c[1]) * g]);
  let r = fillP(curve([[.07, -.25], [.115, -.185], [.17, -.165], [.19, -.105], [.232, -.075], [.24, .0], [.285, .05], [.36, .06], [.37, -.1], [.3, -.28]].map(S), [0, 1, 3, 5, 7]), M.wax, sm(0, .15, v)) + fillP(curve([[.19, -.16], [.22, -.115], [.256, -.085], [.27, -.02], [.295, -.03], [.27, -.13]].map(S)), mix(M.wax, M.skinL, .55), .8);
  const run = (pts, w) => { const n = pts.length - 1, e = sm(.1, 1, v) * n, q = pts.slice(0, Math.floor(e) + 1); if (e < n) q.push(lerpP(pts[Math.floor(e)], pts[Math.floor(e) + 1], e % 1)); return q.length < 2 ? "" : brush(q.map((p) => F(p)), q.map((_, i) => (i === q.length - 1 ? .001 : w) * k), mix(M.wax, E.ink, .72)); };
  return r + run([[.262, .02], [.25, .075], [.264, .125], [.236, .19], [.242, .25]], .0095) + run([[.25, .075], [.216, .112], [.22, .15]], .007);
}
// the white mourning band: a ring round the skull, cut by the hair's own outline
function band(G, capD, lw) {
  const { k, Q, yaw } = G, id = uid("b"), n = 9, at = (ph, e) => { const l = (ph - yaw) * D2R, b = (1 - Math.cos(l)) / 2, y = -.3 + .33 * b ** .8, h = lerp(.056, .038, b); return Q([Math.sin(l) * .47, y + e * h, Math.cos(l) * .54 - .02]); };
  const row = (e, m = 1) => Array.from({ length: n }, (_, i) => at((i / (n - 1) * 2 - 1) * 88 * m, e)), U = row(-1), L = row(1), d = curve([...U, ...L.slice().reverse()], [0, n - 1, n, 2 * n - 1]);
  const sh = [...row(.35), ...L.slice().reverse()];
  return `<clipPath id="${id}"><path d="${capD}"/></clipPath><clipPath id="${id}q"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + both(d, M.band, lw * .85) + fillP(curve(sh, [0, n - 1, n, 2 * n - 1]), M.bandS, .75)
    + brush([at(-70, -.1), at(-40, -.45), at(-6, -.35)], [.001, .009, .001].map((v) => v * k), M.bandS) + brush([at(4, .15), at(38, -.1), at(66, .1)], [.001, .009, .001].map((v) => v * k), M.bandS) + `</g><g clip-path="url(#${id}q)">${line(capD, lw * 1.05)}</g>`;
}
// ---------- Mom bent down over the girl: the crown toward us, hair drawn from the band up to the knot. Its own drawing ----------
function bowed(o) {
  const G = geo({ ...o, pitch: 0 }), { k, put, lw } = G, sh = clamp(G.sy, -.9, .9) * .13, p = ([x, y]) => put(x + sh * (.5 - y), y), W = strandLag(o, k) / k, hair = M.hair, c = (L) => L.map(p);
  let r = both(curve(c([[-.24, -.42], [-.14, -.58], [.08, -.61], [.24, -.53], [.27, -.39], [.12, -.3], [-.13, -.3]])), hair, lw) + brush(c([[-.15, -.44], [-.04, -.54], [.13, -.53]]), [.003, .024, .003].map((v) => v * k), M.sheen) + brush(c([[-.02, -.43], [.08, -.48], [.2, -.45]]), [.003, .015, .003].map((v) => v * k), M.sheen);
  const cap = c([[0, -.43], [.18, -.405], [.33, -.305], [.415, -.14], [.425, .05], [.37, .22], [.24, .345], [.02, .385], [-.21, .35], [-.35, .235], [-.42, .06], [-.415, -.14], [-.335, -.305], [-.18, -.405]]), d = curve(cap), id = uid("w");
  r += both(d, hair, lw * 1.05);
  for (const [w, ...L] of [[.036, [-.33, .02], [-.29, -.16], [-.18, -.31]], [.022, [-.2, .1], [-.19, -.1], [-.1, -.3]], [.02, [-.06, .13], [-.06, -.1], [-.03, -.32]], [.026, [.1, .12], [.1, -.1], [.05, -.31]], [.036, [.25, .07], [.24, -.14], [.13, -.32]], [.02, [.36, -.02], [.33, -.18], [.23, -.31]]]) r += brush(c(L), [.003, w, .003].map((v) => v * k), M.sheen);
  const U = [[-.47, -.03], [-.34, .1], [-.18, .165], [.01, .185], [.2, .16], [.35, .09], [.47, -.04]], L = U.map(([x, y]) => [x * .97, y + .098]), B = curve(c([...U, ...L.slice().reverse()]), [0, 6, 7, 13]);
  r += `<clipPath id="${id}"><path d="${d}"/></clipPath><clipPath id="${id}q"><path d="${B}"/></clipPath><g clip-path="url(#${id})">${both(B, M.band, lw * .85)}${fillP(curve(c([...U.map(([x, y]) => [x, y + .068]), ...L.slice().reverse()]), [0, 6, 7, 13]), M.bandS, .75)}${brush(c([[-.3, .16], [-.15, .2], [.02, .215]]), [.001, .009, .001].map((v) => v * k), M.bandS)}${brush(c([[.08, .24], [.22, .21], [.33, .15]]), [.001, .009, .001].map((v) => v * k), M.bandS)}</g><g clip-path="url(#${id}q)">${line(d, lw * 1.05)}</g>`;
  for (const [x, y, l, w] of [[-.3, .27, -.03, .03], [.29, .28, .04, .028]]) r += brush(c([[x, y], [x + l, y + .1], [x + l * .4 + W * 1.5, y + .22]]), [w, w * .7, .002].map((v) => v * k), hair);   // two loose strands fall forward
  const at = { crown: p([0, -.43]), chin: p([0, .385]), mouth: p([0, .385]), corner: p([0, .385]), nose: p([0, .385]), eyeL: p([-.15, .33]), eyeR: p([.15, .33]), ear: p([-.42, .1]), earL: p([-.42, .1]), earR: p([.42, .1]), temple: p([.33, .25]), neckTop: p([0, -.1]) };
  return { G, front: r, back: "", at };
}

// ---------- the braid: hangs from behind the ear, 7 soft lobes, white mourning thread, tuft ----------
function braid(o, D) {
  const B = o.braid ?? {}; if (B.none) return null; const { G, hair, sheen } = D, { k, a, s, lw } = G, t = o.t ?? 0, seed = o.seed ?? 1, side = B.side ?? "front", len = B.len ?? 1;
  const sh = B.shoulder === "right" ? 1 : -1;   // screen side; never flips by itself while the head turns
  const rootAt = (g) => side === "back" ? (a > 100 ? g.Q([0, .28, -.36]) : g.Q([-.1 * s, .3, -.3])) : (() => { const near = sh === -g.s; return g.P([near ? lerp(-.36, -.3, sm(35, 90, g.a)) : lerp(.36, .24, sm(0, 40, g.a)), .3], -.1); })();
  const now = rootAt(G), J = 15, off = (tt) => { if (!o.past || tt >= t) return now; return rootAt(geo({ ...o, shake: 0, nod: 0, ...o.past(tt) })); };
  const sway = B.sway ?? 1, c = [];
  for (let i = 0; i < J; i++) {
    const u = i / (J - 1), lag = u * .2, A = off(t - lag), A2 = off(t - lag - .17), ov = .32 * u, L = u * 1.42 * len * k;
    const x = A[0] + (A[0] - A2[0]) * ov + (sh * (.055 * Math.sin(u * 2.4)) - (side === "back" ? sh * .05 * u : 0) + (B.lean ?? 0) * u * u + Math.sin(t * 1.55 - u * 1.5 + seed) * .012 * u * sway) * k, y = lerp(now[1], A[1] + (A[1] - A2[1]) * ov, u) + L; c.push([x, y]);
  }
  const at = (u) => { const q = clamp(u) * (J - 1), i = Math.min(J - 2, Math.floor(q)), v = q - i, p = c[i], n = c[i + 1], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return { p: [lerp(p[0], n[0], v), lerp(p[1], n[1], v)], d: [(n[0] - p[0]) / l, (n[1] - p[1]) / l] }; };
  const W = (u) => (.112 - .03 * u) * k, N = 7, tie = .74, loc = (u, x, y) => { const q = at(u); return [q.p[0] - q.d[1] * x + q.d[0] * y, q.p[1] + q.d[0] * x + q.d[1] * y]; }; let r = "";
  const w0 = W(tie), tf = [[-.45, 0], [-.8, .12], [-.8, .3], [-.5, .46], [.1, .5], [.55, .44], [.8, .28], [.78, .1], [.45, 0]].map(([x, y]) => loc(tie + y * .5, x * w0, 0));   // a brush cut straight
  r += both(curve(tf, [0, 3, 5, 8]), hair, lw * .9); for (const x of [-.35, .2]) r += brush([loc(tie + .05, x * .7 * w0, 0), loc(tie + .12, x * 1.1 * w0, 0), loc(tie + .2, x * w0, 0)], [.003, .015, .003].map((v) => v * k), sheen);
  for (let i = N - 1; i >= 0; i--) {   // lobes, alternating, each a soft leaf lying over the one below
    const u0 = i / N * tie, L = tie / N * 1.42 * len * k, q = i % 2 ? 1 : -1, w = W(u0), pts = [[-.62, -.28], [.1, -.42], [.86, -.05], [1.02, .5], [.62, 1.08], [-.05, 1.2], [-.62, .85], [-.92, .3]].map(([x, y]) => loc(u0, x * w * q, y * L));
    r += both(curve(pts), hair, lw * .85); const g = [[.28, -.02], [.6, .3], [.52, .72], [.2, .98]].map(([x, y]) => loc(u0, x * w * q, y * L)); r += brush(g, [.003, .021, .019, .003].map((v) => v * k * (1 - .3 * u0)), sheen);
  }
  const tb = [[-.6, -.026], [.6, -.026], [.66, .002], [.6, .03], [-.6, .03], [-.66, .002]].map(([x, y]) => loc(tie + y, x * w0, 0)); r += both(curve(tb, [0, 1, 3, 4]), M.thread, lw * .7);
  for (const y of [-.008, .011]) r += brush([loc(tie + y, -.58 * w0, 0), loc(tie + y + .004, 0, 0), loc(tie + y, .58 * w0, 0)], [.003, .0065, .003].map((v) => v * k), M.bandS);
  return { svg: r, back: side === "back" && a <= 100, tie: at(tie).p, end: at(.98).p };
}
function head(o, C) {
  let R, back = "", front;
  if (C.who === "mom" && (o.pitch ?? 0) >= 48) { R = bowed(o); front = R.front; }
  else {
    R = draw(o, C); const b = C.who === "girl" ? braid(o, R) : null, over = b && !b.back && R.G.a > 100 && o.braid?.side === "back";
    if (b) { R.at.braidTie = b.tie; R.at.braidEnd = b.end; } if (b?.back) back = b.svg;
    front = R.hairB + (b && !b.back && !over ? b.svg : "") + R.hairCap + R.face + (over ? b.svg : "");
  }
  const at = R.at, G = R.G; logHead({ owner: o.owner ?? C.who, head: [o.x, o.y], rot: G.roll, headH: G.k, headW: .95 * G.k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: [at.neckTop[0], at.neckTop[1] + .4 * G.k], k: 1, view: G.a < 60 ? "front" : G.a < 110 ? "side" : "back", hidden: true });
  return { back, front, at };
}
export const girlHead = (o) => head(o, GIRL), momHead = (o) => head(o, MOM), walkerHead = (o) => head(o, WALKER);
