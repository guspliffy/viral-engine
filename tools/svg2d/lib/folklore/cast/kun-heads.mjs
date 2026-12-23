// The Kuntilanak film: THE TWO FACES (girlHead, kunHead). Hand-cut key drawings typed off key-I1 / I8 / I9 and the sheet, blended by yaw. K1, 21 Dec 2026.
// ============================== USAGE ==============================
//   import { girlHead, kunHead, blinkAt, napePatch, GIRL_EXPR, MAMA_EXPR } from "./folklore/cast/kun-heads.mjs";   KU.mood() first, KU.resetIds() once per frame
//   const h = girlHead({ x, y, k, yaw: 35, pitch: 0, roll: 0, expr: "wonder", look: [lx, ly], talk: 0..1, blink: 0..1, t, seed, hair: { mode: "plaits" }, rim, past })
//   -> { back, front, at }   draw: h.back, body.back, body.front (its neck), h.front, body.hands
//   x, y = head centre (px); k = px per hh (crown to chin); yaw + = faces screen right (0 front, 35 3/4, 85 profile, 180 back; minus = mirrored; every angle between is drawn);
//   pitch + = looks down (-15..25); roll + = tips clockwise, any angle (180 = upside down: hair falls to the real floor). look -1..1 in SCREEN directions (x right, y down).
//   expr: a name, or { from, to, u } (a blend), or { name, ...overrides } (fields: see EXPR below)
//     GIRL_EXPR  calm wonder puzzled uneasy fear held swallowSmile strain determined tearful tender sweetSmile
//     MAMA_EXPR  warm eager listening pain tender frightened blank pity knowing shocked cry
//   girl hair:  { mode: "plaits" } | { mode: "loose" } , split 0..1 (from behind: the nape is bared)
//   kunHead extra: turn 0..1 (DESIGN 1: 0 Mama, .15, .25 one eye black, .4 wide smile, .6 grey to the jaw, 1 the Kuntilanak); single features beat turn:
//     eyeBlack: { L, R } 0..1 (HER left = screen right from the front), grey 0..1, smile 0..2, hollow 0..1, tremble 0..1 (adds to at.throat)
//     hair: { mode: "side" | "back" | "forward" | "fall" | "none", u, grow, flowers }  (all options: kun-hair.mjs)
//   cost: girl 30 KB, Mama 36 KB, the ghost with floor-long hair 73 KB (k 300); a black eye in 4 f = eyeBlack.L 0, .25, .5, .75, 1
//   ALWAYS give bodyYaw (the body's fixed yaw) when a head turns: plaits keep their layer, side hair keeps its shoulder. Over 85 deg between the two = the twisted neck (shot 9: bodyYaw 180, yaw 180 -> 10;
//     hair "side" shows the neck and the nail place, "back" covers most of it)
//   KEY POSES  frame 0 (key-I1): Mama yaw 12, roll -11, expr "warm", look [-.85, .1], hair side | girl yaw 38, roll -13, expr "wonder", look [.75, .35]
//     last frame (key-I9): girl yaw 20, roll 18, expr "sweetSmile", look [-.8, -.2], hair { mode: "loose" } | Mama yaw 38, roll 14, expr "shocked", look [.1, .3], hair { mode: "back" }
//     key-I8: kunHead yaw 0, roll 180, turn 1, expr "pity", hair { mode: "back", len: .7, flowers: 0 } + kunHair("curtain") for the long hair at both sides of the frame
//   past: (t) => ({ x, y, roll }) = the same head at an earlier time: hair and plaits then lag behind it (leave out = only a slow sway)
//   at = { crown, chin, mouth, eyeL, eyeR (screen left / right), nape (the nail sits here), neckTop, throat, ear } screen px [x, y]
//   blinkAt(t, seed) -> 0..1, uneven seeded blinks. napePatch(x, y, r, seed) = the hand-cut grey patch round the nail.
// ===================================================================
import * as KU from "../../legend-kun-look.mjs";
import { logHead } from "../../limbs.mjs";
import { kunHair, plaits, looseHair } from "./kun-hair.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = KU;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- curves: Catmull-Rom with real corners ----------
export function curve(pts, corners = [], closed = true, ten = 1) {
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N];
  let d = `M${R1(pts[0][0])},${R1(pts[0][1])}`;
  const tan = (i, side) => {   // side -1 = arriving, +1 = leaving
    const open = !closed && (i === 0 || i === N - 1);
    if (C.has(i) || open) { const j = i + side, q = at(j), z = at(i), n2 = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (C.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; const m = [(n2[0] - z[0]) / 2 * side, (n2[1] - z[1]) / 2 * side]; return [c[0] * 1.5 - m[0] * .5, c[1] * 1.5 - m[1] * .5]; }
    const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) * ten / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b);
    d += `C${R1(p[0] + A[0])},${R1(p[1] + A[1])} ${R1(q[0] - B[0])},${R1(q[1] - B[1])} ${R1(q[0])},${R1(q[1])}`;
  }
  return d + (closed ? "Z" : "");
}
// a brush line: a polygon along pts whose width follows ws (px, one per point)
export function brush(pts, ws, col, op = 1) {
  const N = pts.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(0.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
const fillP = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5) at yaw 0, 35, 85, 130, 180 ----------
const YAWS = [0, 35, 85, 130, 180];
const mir = (a) => a.map(([x, y]) => [-x, y]);
// skin: 0 peak* 1 forehead 2 far temple* 3 brow 4 bridge 5 nose tip 6 nose base 7 upper lip 8 mouth 9 lower lip 10 chin front 11 chin 12-14 near jaw 15 near edge 16 near temple* 17 18 near hairline
// hair: 0 crown 1-3 far side down 4 5 far low 6 under (hidden) 7 near bottom 8 near low 9 10 11 near side up
const GIRL = {
  skin: [
    [[0, -.385], [.13, -.265], [.315, -.11], [.352, -.02], [.366, .06], [.364, .14], [.35, .21], [.33, .27], [.3, .325], [.26, .375], [.18, .44], [0, .497], [-.18, .44], [-.3, .325], [-.358, .17], [-.36, .02], [-.315, -.11], [-.2, -.21], [-.09, -.29]],
    [[.15, -.31], [.24, -.25], [.345, -.13], [.375, -.04], [.385, .05], [.388, .13], [.383, .2], [.372, .26], [.35, .32], [.32, .37], [.25, .445], [.12, .5], [-.03, .475], [-.15, .41], [-.235, .31], [-.265, .17], [-.2, .03], [-.1, -.09], [.04, -.2]],
    [[.27, -.35], [.335, -.28], [.375, -.17], [.385, -.06], [.368, .025], [.425, .14], [.385, .185], [.395, .25], [.374, .282], [.382, .32], [.345, .42], [.25, .48], [.14, .455], [.04, .395], [-.035, .3], [-.05, .14], [.06, 0], [.16, -.12], [.22, -.23]],
    [[.33, -.25], [.365, -.2], [.395, -.12], [.415, -.03], [.425, .05], [.432, .13], [.43, .2], [.42, .26], [.4, .31], [.37, .36], [.32, .42], [.25, .45], [.2, .42], [.18, .36], [.18, .25], [.2, .1], [.25, -.04], [.285, -.13], [.31, -.2]],
    [[.36, -.2], [.37, -.18], [.38, -.12], [.385, -.03], [.39, .05], [.39, .13], [.385, .2], [.38, .26], [.37, .3], [.35, .33], [.32, .36], [.3, .37], [.29, .36], [.29, .33], [.3, .25], [.31, .1], [.33, -.04], [.34, -.13], [.35, -.18]]],
  cap: [
    [[0, -.49], [.17, -.485], [.35, -.375], [.465, -.16], [.485, .08], [.42, .3], [0, .4], [-.42, .3], [-.485, .08], [-.465, -.16], [-.35, -.375], [-.17, -.485]],
    [[.03, -.505], [.2, -.45], [.34, -.33], [.41, -.14], [.4, .05], [.36, .2], [0, .36], [-.3, .39], [-.47, .28], [-.565, .04], [-.5, -.25], [-.26, -.46]],
    [[.03, -.505], [.18, -.47], [.315, -.37], [.385, -.2], [.33, .0], [.2, .15], [0, .3], [-.24, .39], [-.45, .26], [-.55, .02], [-.49, -.26], [-.25, -.46]],
    [[0, -.505], [.17, -.475], [.34, -.365], [.43, -.15], [.42, .05], [.33, .24], [.1, .38], [-.2, .41], [-.42, .28], [-.52, .04], [-.48, -.25], [-.25, -.46]],
    [[0, -.49], [.17, -.485], [.35, -.375], [.465, -.16], [.485, .08], [.41, .3], [0, .41], [-.41, .3], [-.485, .08], [-.465, -.16], [-.35, -.375], [-.17, -.485]]],
  // eyes: cx, cy, width, height, outer corner lift, profile 0..1
  eyeN: [[-.195, .05, .225, .15, .014, 0], [-.022, .078, .212, .15, .014, 0], [.27, .065, .105, .13, 0, 1], [.42, .06, .06, .1, 0, 1], [.42, .06, .04, .1, 0, 1]],
  eyeF: [[.195, .05, .225, .15, .014, 0], [.288, .056, .165, .146, .012, 0], [.41, .06, .04, .1, 0, 0], [.43, .06, .02, .1, 0, 0], [.43, .06, .02, .1, 0, 0]],
  nose: [[[-.02, .05], [-.024, .115], [-.036, .18], [.022, .187]], [[.172, .075], [.19, .14], [.243, .203], [.2, .25]], [[.35, .1], [.37, .14], [.4, .18], [.37, .2]], [[.42, .1], [.42, .14], [.42, .18], [.42, .2]], [[.4, .1], [.4, .14], [.4, .18], [.4, .2]]],
  mouth: [[0, .315, .085, .085], [.16, .355, .085, .06], [.352, .284, .075, .012], [.41, .29, .02, .0], [.41, .29, .01, 0]],
  ear: [[-.405, .165, 1], [-.33, .2, 1.08], [-.06, .2, 1.15], [.19, .2, 1.05], [.425, .17, .9]],
  earF: [[.405, .165, 1], [.36, .16, .5], [.3, .16, .3], [-.36, .17, .5], [-.425, .17, .9]],
  blush: [[-.265, .19], [-.075, .25], [.2, .22], [.36, .22], [.36, .22]], blushF: [[.265, .19], [.335, .22], [.39, .22], [.4, .22], [.4, .22]],
  nape: [[0, .47], [-.33, .43], [-.31, .43], [-.17, .45], [0, .47]], neck: [[0, .38], [-.08, .38], [-.1, .36], [-.04, .37], [0, .38]],
  brow: { o: [-.125, -.105], m: [-.03, -.165], i: [.08, -.138], w: .025 }, irisR: .056, lash: .033, wing: .3, earR: .088,
};
const MAMA = {
  skin: [
    [[0, -.345], [.12, -.225], [.295, -.07], [.318, .015], [.325, .09], [.318, .17], [.302, .235], [.278, .29], [.247, .34], [.205, .39], [.135, .452], [0, .505], [-.135, .452], [-.247, .34], [-.313, .2], [-.325, .07], [-.295, -.07], [-.205, -.175], [-.08, -.26]],
    [[.135, -.305], [.215, -.21], [.305, -.09], [.318, 0], [.32, .07], [.314, .15], [.298, .215], [.275, .275], [.245, .33], [.21, .38], [.155, .455], [.075, .502], [-.03, .465], [-.13, .385], [-.19, .27], [-.21, .1], [-.13, -.045], [-.02, -.135], [.075, -.205]],
    [[.285, -.33], [.34, -.245], [.368, -.14], [.368, -.035], [.35, .045], [.43, .175], [.383, .225], [.388, .285], [.364, .318], [.376, .358], [.348, .455], [.28, .5], [.17, .45], [.08, .375], [.0, .27], [-.02, .1], [.09, -.06], [.19, -.15], [.245, -.24]],
    [[.3, -.25], [.34, -.2], [.37, -.12], [.385, -.03], [.39, .05], [.395, .13], [.388, .2], [.378, .26], [.36, .31], [.34, .36], [.31, .42], [.26, .46], [.22, .42], [.2, .36], [.2, .25], [.21, .1], [.24, -.04], [.265, -.13], [.285, -.2]],
    [[.33, -.2], [.34, -.18], [.35, -.12], [.355, -.03], [.36, .05], [.36, .13], [.355, .2], [.35, .26], [.34, .3], [.33, .33], [.31, .36], [.3, .37], [.29, .36], [.28, .33], [.28, .25], [.29, .1], [.3, -.04], [.31, -.13], [.32, -.18]]],
  cap: [
    [[0, -.5], [.16, -.47], [.32, -.335], [.42, -.1], [.465, .13], [.44, .36], [0, .44], [-.44, .36], [-.465, .13], [-.42, -.1], [-.32, -.335], [-.16, -.47]],
    [[.03, -.5], [.18, -.43], [.3, -.31], [.362, -.12], [.36, .1], [.3, .3], [0, .4], [-.3, .4], [-.49, .28], [-.565, .04], [-.505, -.22], [-.27, -.45]],
    [[.03, -.505], [.18, -.47], [.31, -.37], [.375, -.2], [.33, .0], [.2, .15], [0, .32], [-.24, .41], [-.46, .28], [-.555, .03], [-.5, -.24], [-.26, -.455]],
    [[0, -.505], [.17, -.475], [.33, -.365], [.415, -.15], [.41, .05], [.33, .24], [.1, .4], [-.2, .43], [-.42, .3], [-.52, .05], [-.48, -.24], [-.25, -.46]],
    [[0, -.5], [.16, -.475], [.33, -.35], [.44, -.12], [.465, .12], [.41, .33], [0, .45], [-.41, .33], [-.465, .12], [-.44, -.12], [-.33, -.35], [-.16, -.475]]],
  eyeN: [[-.18, .06, .216, .104, .042, 0], [-.022, .062, .196, .106, .045, 0], [.262, .055, .1, .1, .01, 1], [.39, .06, .06, .1, 0, 1], [.38, .06, .04, .1, 0, 1]],
  eyeF: [[.18, .06, .216, .104, .042, 0], [.243, .058, .134, .1, .03, 0], [.39, .06, .04, .09, 0, 0], [.4, .06, .02, .1, 0, 0], [.4, .06, .02, .1, 0, 0]],
  nose: [[[-.02, .07], [-.016, .145], [-.032, .235], [-.004, .262]], [[.152, .045], [.142, .13], [.168, .215], [.112, .246]], [[.33, .1], [.36, .16], [.39, .215], [.355, .225]], [[.38, .1], [.38, .14], [.38, .18], [.38, .2]], [[.38, .1], [.38, .14], [.38, .18], [.38, .2]]],
  mouth: [[0, .335, .1, .1], [.112, .345, .1, .068], [.345, .32, .095, .015], [.38, .31, .02, 0], [.38, .31, .01, 0]],
  ear: [[-.27, .15, .8], [-.262, .165, 1.05], [-.03, .17, 1.1], [.2, .17, 1], [.38, .16, .7]],
  earF: [[.27, .15, .8], [.28, .15, .5], [.26, .16, .3], [-.3, .17, .5], [-.38, .16, .7]],
  blush: [[-.22, .2], [-.09, .21], [.19, .21], [.36, .22], [.36, .22]], blushF: [[.22, .2], [.262, .2], [.38, .22], [.4, .22], [.4, .22]],
  nape: [[0, .47], [-.35, .435], [-.33, .44], [-.18, .46], [0, .48]], neck: [[0, .4], [-.08, .4], [-.1, .38], [-.04, .39], [0, .4]],
  brow: { o: [-.122, -.108], m: [-.03, -.157], i: [.076, -.142], w: .021 }, irisR: .05, lash: .027, wing: 1, earR: .08,
};
for (const i of [0, 1]) MAMA.skin[i] = MAMA.skin[i].map(([x, y], j) => [x * (j > 1 && j < 17 ? 1.055 : 1.02), y]);   // key-I1: her face is a little fuller than the first cut
// cap ribbons (the light bands in the hair): 5 points each + half width
const RIBS = [
  { w: .05, k: [[[-.03, -.455], [-.2, -.4], [-.345, -.23], [-.405, .0], [-.4, .33]], [[-.02, -.46], [-.25, -.4], [-.44, -.2], [-.505, .05], [-.34, .345]], [[-.02, -.46], [-.24, -.41], [-.43, -.22], [-.49, .04], [-.3, .35]], [[-.05, -.46], [-.24, -.39], [-.4, -.2], [-.46, .03], [-.39, .25]], [[-.04, -.45], [-.2, -.38], [-.34, -.2], [-.4, .03], [-.36, .27]]] },
  { w: .04, k: [[[-.02, -.4], [-.12, -.33], [-.25, -.225], [-.34, -.07], [-.36, .12]], [[.09, -.38], [-.05, -.31], [-.22, -.18], [-.345, .0], [-.3, .28]], [[.18, -.39], [.04, -.33], [-.12, -.2], [-.27, .0], [-.24, .29]], [[.12, -.42], [-.02, -.34], [-.15, -.16], [-.22, .04], [-.24, .27]], [[-.02, -.4], [-.09, -.3], [-.18, -.12], [-.22, .06], [-.21, .3]]] },
  { w: .045, k: [[[.03, -.455], [.2, -.4], [.345, -.23], [.405, .0], [.41, .25]], [[.1, -.44], [.2, -.375], [.285, -.26], [.335, -.12], [.342, .02]], [[.12, -.46], [.22, -.41], [.29, -.34], [.33, -.26], [.35, -.2]], [[.08, -.46], [.22, -.39], [.33, -.25], [.38, -.08], [.36, .1]], [[.04, -.45], [.2, -.38], [.34, -.2], [.4, .03], [.36, .27]]] },
  { w: .035, k: [[[.02, -.4], [.12, -.33], [.25, -.225], [.34, -.07], [.36, .12]], [[.16, -.35], [.22, -.28], [.28, -.2], [.325, -.08], [.335, .04]], [[.26, -.4], [.29, -.36], [.32, -.31], [.34, -.27], [.35, -.24]], [[.04, -.42], [.11, -.3], [.18, -.12], [.2, .06], [.16, .3]], [[.02, -.4], [.09, -.3], [.18, -.12], [.22, .06], [.21, .3]]] }];

// ---------- expressions. open = upper lid, low = lower lid pushed up, bi / bo / ba = brow inner / outer / arch lift (+ up), mo = mouth open, ms = smile, mw = width, mr = round, my = down, bl = blush, tear, lidc = lid crease, iris = iris size, lx / ly = look added ----------
export const B0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, mo: 0, ms: 0.35, mw: 1, mr: 0, my: 0, press: 0, bl: .5, tear: 0, iris: 1, lx: 0, ly: 0, sweat: 0 };
export const GIRL_EXPR = {
  calm: {}, wonder: { open: 1.04, bi: .01, bo: .005, mo: .062, mw: .46, mr: 1, ms: 0, bl: .8 }, puzzled: { open: 1.02, bi: .03, bo: -.016, ba: -.004, ms: -.04, mw: .46, skew: .5, bl: .7 },
  uneasy: { open: 1.04, bi: .048, bo: -.028, ba: -.008, ms: -.16, mw: .5, iris: .95 }, fear: { open: 1.22, low: -.12, bi: .06, bo: -.022, ba: -.004, mo: .05, mw: .56, mr: .85, ms: -.2, iris: .78, bl: .25 },
  held: { open: 1.18, low: -.08, bi: .048, bo: -.018, ba: -.004, ms: -.08, mw: .46, press: 1, iris: .88 }, swallowSmile: { open: 1.05, bi: .05, bo: -.024, ba: -.006, ms: .75, mw: .92, press: .5, iris: .92 },
  strain: { open: .84, low: .3, bi: .064, bo: -.036, ba: -.008, ms: -.14, mw: .56, press: 1, bl: 1.15 }, determined: { open: .9, low: .1, bi: .012, bo: -.012, ba: -.014, ms: -.04, mw: .56, press: .6 },
  tearful: { open: .96, low: .1, bi: .062, bo: -.032, ba: -.008, ms: -.22, mw: .46, tear: 1, bl: .9 }, tender: { open: .78, low: .16, bi: .02, bo: -.004, ms: .55, mw: .8, bl: .8 },
  sweetSmile: { open: .98, low: .05, bi: .004, bo: .0, ms: .62, mw: 1.15, bl: .7, iris: .94 },
};
export const MAMA_EXPR = {
  warm: { open: .82, low: .1, ms: .72, mw: 1.1, bl: .7 }, eager: { open: 1.08, low: .06, bi: .012, bo: .006, ms: .95, mw: 1.08, bl: .6 }, listening: { open: .8, low: .14, bi: .006, ms: .62, mw: .95 },
  pain: { open: .42, low: .35, bi: .042, bo: -.034, ba: -.014, kn: .04, mo: .035, mr: .2, ms: -.5, mw: .8 }, tender: { open: .7, low: .16, bi: .02, bo: -.004, ms: .6, mw: .9, bl: .8 },
  frightened: { open: 1.28, low: -.1, bi: .045, bo: .0, mo: .03, ms: -.4, mw: .7, mr: .3, iris: .8, bl: .15 }, blank: { open: .86, ms: 0, mw: .8, bl: .1 },
  pity: { open: .95, low: .08, bi: .05, bo: -.014, ms: 1, mw: 1 }, knowing: { open: .62, low: .2, bi: -.004, bo: .008, ms: .9, mw: 1.05, bl: .4 },
  shocked: { open: 1.3, low: -.12, bi: .03, bo: .012, ba: .012, mo: .1, mw: .5, mr: 1, ms: 0, iris: .85, bl: .6 }, cry: { open: .78, low: .12, bi: .034, bo: -.01, ms: .3, mw: .86, press: .5 },
};
function expression(T, e, def) {
  const one = (q) => { if (q == null) return { ...B0, ...T[def] }; if (typeof q === "string") { if (!T[q]) throw new Error(`kun-heads: no expr "${q}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[q] }; } return { ...B0, ...(q.name ? T[q.name] : T[def]), ...q }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) if (typeof (a[q] ?? b[q]) === "number") o[q] = lerp(a[q] ?? 0, b[q] ?? 0, u); return o; }
  return one(e);
}
export function blinkAt(t, seed = 1) {   // one blink per 2.2-4.8 s slot, 7 f long, never two inside 0.8 s (a double read as an eye roll)
  const S = 3.4, i = Math.floor(t / S); let v = 0;
  for (const j of [i - 1, i]) { const t0 = (j + 0.1 + 0.75 * hash(seed * 3.1 + j * 7.7)) * S; const u = (t - t0) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); }
  return v;
}
// a hand-cut blob
function blob(cx, cy, rx, ry, seed, amp = .1, N = 11) { return Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; }); }
export function napePatch(x, y, r, seed = 1) { return fillP(curve(blob(x, y, r * 1.12, r * 1.12, seed, .16, 13)), M.ghostS, .55) + fillP(curve(blob(x, y, r, r, seed + 5, .16, 13)), M.ghost); }

const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };

function head(o, C, who) {
  const k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, girl = who === "girl", turn = girl ? 0 : clamp(o.turn ?? 0);
  const X = expression(girl ? GIRL_EXPR : MAMA_EXPR, o.expr, girl ? "calm" : "warm");
  let yaw = (((o.yaw ?? 35) + 540) % 360) - 180; if (yaw === -180) yaw = 180; const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = o.pitch ?? 0, roll = o.roll ?? 0;
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.cos(a * D2R);
  // local hh -> screen px; z = how far the point sits in front of the head's axis (pitch moves it up or down)
  const P = ([x, y], z = 0) => { const yy = y + sp * z * .85, xx = x * s; return [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; };
  const zf = (x, y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * Math.max(0, front)) + .04;   // faces
  const Pf = (p) => P(p, zf(p[0], p[1]));
  const K = (n2) => keyed(C[n2], a), lw = Math.max(3.5, .026 * k), li = lw * .55;
  // ---- the turn's named features ----
  const blackL = o.eyeBlack?.L ?? (girl ? 0 : sm(.17, .25, turn)), blackR = o.eyeBlack?.R ?? (girl ? 0 : sm(.7, .95, turn));
  const grey = o.grey ?? (girl ? 0 : turn <= .4 ? 0 : turn <= .6 ? lerp(0, .3, (turn - .4) / .2) : lerp(.3, 1, (turn - .6) / .4)), hollow = o.hollow ?? (girl ? 0 : sm(.6, 1, turn));
  const smile = o.smile ?? (girl ? 0 : turn < .25 ? 0 : turn <= .4 ? (turn - .25) / .15 : turn < .6 ? 1 - (turn - .4) / .2 : 2 * sm(.7, 1, turn));
  const skin = mix(M.skin, M.ghost, grey >= .999 ? 1 : 0), talk = o.talk ?? 0, blink = clamp(o.blink ?? 0);
  const sk = K("skin").map((p) => [...p]); if (a > 35 && a < 85) { const w = (a - 35) / 50, v = w ** 2.2; for (let i = 3; i < 11; i++) sk[i] = C.skin[1][i].map((q, m) => lerp(q, C.skin[2][i][m], m ? w : i === 5 || i === 7 || i === 9 ? v : lerp(v, w, .35))); } if (a > 126) { const v = sm(126, 146, a); for (const [i, j] of [[12, 9], [13, 8], [14, 6], [15, 4], [16, 2], [17, 1], [18, 0], [11, 9], [10, 9]]) sk[i] = sk[i].map((q, m) => lerp(q, sk[j][m], v)); } { const jd = talk * .018 + X.mo * .16; for (const [i, w] of [[9, .4], [10, .9], [11, 1], [12, .8], [13, .3]]) sk[i][1] += jd * w; }
  const skz = [.36, .3, .16, .14, .13, .13, .13, .14, .15, .17, .22, .26, .2, .1, .0, 0, .08, .18, .27], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1)));
  const skD = curve(skP, [0, 2, 16]), id = uid("h"), showSkin = a < 143, at = {};
  // ---- cap ----
  const flip = cr < -.3 ? { 3: [.39, -.08], 4: [.33, .16], 5: [.2, .34], 6: [0, .42], 7: [-.2, .34], 8: [-.33, .16], 9: [-.39, -.08] } : {}, side1 = !girl && (o.hair?.mode ?? "side") === "side" && a < 85 && Math.abs(o.bodyYaw ?? 0) < 100, bs = (o.bodyYaw ?? yaw) < 0 && (o.bodyYaw ?? 0) !== -180 ? -1 : 1, turned = (bs !== s) !== !!o.hair?.swap, sv = !side1 ? 0 : turned ? 1 - sm(0, 24, a) : 1 - sm(14, 62, a), fat = side1 ? (turned ? 1 + .2 * sv : lerp(1.2, 1, sm(0, 85, a))) : 1,   // bs = the body's side: hair over a shoulder stays there while the head turns through 0
     sideCap = sv > 0 ? (() => { const c = K("cap"), q = {}; for (const [i, x, y] of [[4, .368, .1], [5, .27, .36], [6, -.17, .27], [7, -.45, turned ? .4 : .32], [8, -.61, .1], [9, -.555, -.12], [10, -.41, -.34]]) { const j = turned ? 12 - i : i; q[j] = [lerp(c[j][0], turned ? -x : x, sv), lerp(c[j][1], y, sv)]; } return q; })() : {}, hm = o.hair?.mode ?? (girl ? "plaits" : "side"), low = hm === "plaits" || hm === "none" || flip[6] || turned ? 0 : sm(0, 16, a) * (1 - sm(72, 108, a)), LOW = { 6: girl ? [-.2, .27] : [-.17, .25], 7: girl ? [-.42, .33] : [-.43, .3] },   // low = the hair leaves the neck free under the ear
    cap = K("cap").map((p, i) => { let c = flip[i] ?? sideCap[i] ?? (!turned && i > 6 && i < 11 ? [p[0] * fat, p[1]] : p); if (low && LOW[i]) c = [lerp(c[0], LOW[i][0], low), lerp(c[1], LOW[i][1], low)]; return P(c, i > 3 && i < 9 ? -.12 : .02); }), capD = curve(cap), cid = uid("c");
  const side0 = sm(0, 16, a);   // near / far differences grow from 0, so nothing jumps when the face crosses the front
  let hairCap = `<clipPath id="${cid}"><path d="${capD}"/></clipPath>` + fillP(capD, M.hair) + `<g clip-path="url(#${cid})">`;
  RIBS.forEach((r, i) => {
    const c = keyed(r.k, a).map(([x, y]) => P([(i < 2) !== turned ? x * (1 + (fat - 1) * clamp(Math.abs(x) * 3)) : x, y], .1)), ww = (girl ? [.036, 0, lerp(.036, .026, side0), 0] : [.05, .042, lerp(.05, .046, side0), lerp(.042, .034, side0)])[i] * 2 * k; if (ww <= 0) return;
    hairCap += brush(c, [.2, .85, 1, .95, .1].map((v) => v * ww), M.sheen, girl ? .95 : 1);
    if (!girl) hairCap += ticks(c, [.2, .8, 1, .95, .1].map((v) => v * ww), k, Math.max(1.8, .0105 * k), .085);
  });
  if (girl) { const c = keyed([[[-.34, -.2], [-.36, -.08], [-.42, .05], [-.42, .05], [-.42, .05]], [[-.23, -.1], [-.3, -.02], [-.38, .08], [-.44, .13], [-.47, .16]], [[-.1, -.12], [-.2, -.02], [-.3, .08], [-.38, .14], [-.42, .17]], [[0, -.12], [-.06, 0], [-.14, .1], [-.2, .16], [-.24, .2]], [[-.2, -.12], [-.22, 0], [-.25, .1], [-.28, .16], [-.3, .2]]], a).map((p) => P(p, 0)); hairCap += brush(c, [.0, .035, .05, .035, 0].map((v) => v * k * side0), M.sheen, .9); }
  const peak = sk[0], crown = K("cap")[0];
  if (girl) {   // single strands combed back from the parting: thin light ones, a few dark cuts across the broad bands
    const A = RIBS[0].k, B2 = RIBS[1].k, F0 = RIBS[2].k, F1 = RIBS[3].k, mixK = (p, q, u) => { const a1 = keyed(p, a), b1 = keyed(q, a); return a1.map((v, i) => [lerp(v[0], b1[i][0], u), lerp(v[1], b1[i][1], u)]); };
    [[A, B2, .42, .010, 1], [A, B2, .68, .016, 1], [A, B2, .1, .007, 0], [A, B2, -.16, .008, 0], [A, B2, 1.05, .009, 1], [A, B2, 1.32, .012, 1], [F0, F1, .35, .009, 1], [F0, F1, .8, .012, 1], [F0, F1, .05, .006, 0]].forEach(([p, q, u, w2, light], i) => { const c = mixK(p, q, u).map((z, m) => P([z[0], z[1] + .008 * Math.sin(i * 2 + m * 1.7)], .1)); hairCap += brush(c.slice(i % 2), [.15, .8, 1, .7, .1].slice(i % 2).map((v) => v * w2 * k), light ? mix(M.sheen, M.hair, i % 3 ? .15 : .45) : M.hair, light ? .85 : 1); });
  }
  hairCap += line(curve([P(crown, .02), P([lerp(crown[0], peak[0], .55) + .012, lerp(crown[1], peak[1], .5)], .2), P(peak, .34)], [], false), li * 1.2, M.hairS) + `</g>`;
  const open = low > .3 || hm !== "plaits" && hm !== "none" && !(hm === "side" || hm === "loose"), up = [5, 4, 3, 2, 1, 0, 11, 10, 9, 8, 7].map((i) => cap[i]);
  hairCap += open ? line(curve(up.slice(low > .3 ? 0 : 1, low > .3 ? 10 : -1), [], false), lw) : line(capD, lw);
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far && a > 22 && a < 150) return "";
    const r = C.earR * es, d = far ? 1 : -1, q = a > 100 ? -d : d, e = [[.35, -.75], [-.1, -1.02], [-.7, -.85], [-1, -.2], [-.85, .5], [-.35, 1], [.2, .95], [.5, .4]].map(([x, y]) => P([ex - q * x * r * .92, ey + y * r], -.06));
    if (!far) at.ear = P([ex, ey], -.06);
    const D = curve(e), sc = mix(M.skin, M.ghost, grey > .55 ? 1 : 0);
    return fillP(D, sc) + fillP(curve([[-.05, -.45], [-.55, -.3], [-.5, .3], [-.1, .35], [-.25, 0]].map(([x, y]) => P([ex - q * x * r * .92, ey + y * r], -.06))), grey > .55 ? M.ghostS : mix(sc, M.blush, .6), .8) + line(D, lw * .9);
  };
  const ears = (girl || a < 100) ? ear("ear", false) + (girl ? ear("earF", true) : "") : (at.ear = P(K("ear").slice(0, 2)), "");
  // ---- face ----
  let f = "", below = "";
  const eyes = [["eyeN", -1], ["eyeF", 1]], own = (side) => (side * s > 0 ? blackL : blackR);   // screen right from the front = her left
  if (showSkin) {
    f += `<clipPath id="${id}"><path d="${skD}"/></clipPath>` + fillP(skD, skin) + `<g clip-path="url(#${id})">`;
    // the light side and the hand-cut shadow side (under the hair and along the near jaw)
    f += fillP(curve(sk.map((p, i) => P([p[0] + (i > 11 && i < 17 ? -.02 : .05), p[1] - .012 + (i < 1 || i > 16 ? .035 : 0)], skz[i])).concat([]), [0, 2, 16]) + "", mix(skin, M.skinL, girl ? .28 : .24), .0);
    f += tone(sk, skz, P, grey >= .999 ? M.ghostS : M.skinS, k, seed, side0);
    const bl = X.bl * (1 - grey) * (1 - clamp(smile)) * (1 - hollow * .8); if (a < 112) for (const [b, f0] of [["blush", 1], ["blushF", .9]]) { const p = K(b); for (const [z, op] of [[1.32, .2], [1.08, .2], [.8, .26]]) f += fillP(curve(blob(...Pf(p), (girl ? .088 : .08) * z * k * f0 * (b === "blushF" ? .35 + .65 * Math.max(0, front) : 1), (girl ? .076 : .07) * z * k, seed + 3 + z * 7, .05)), M.blush, bl * op * 1.25); }
    for (let i = 0; i < 12; i++) { const q = Pf([(hash(seed + i * 3.1) - .5) * .6 + .06 * front, hash(seed + i * 4.7) * .7 - .22]); f += `<circle cx="${R1(q[0])}" cy="${R1(q[1])}" r="${R1(.0035 * k * (1 + hash(i)))}" fill="${i % 3 ? M.skinS : M.skinL}" opacity=".3"/>`; }
    if (grey > 0 && grey < .999) f += greyOver(sk, P, grey, seed, k, skz, bs * s, side0);
    for (const [key, side] of eyes) if (key === "eyeN" ? a < 120 : a < 58) f += hollows(K(key), side, Pf, hollow, k, seed);
    f += `</g>`;
  }
  const eyeAt = {};
  let fe = "", un = "";
  if (showSkin) {
    for (const [key, side] of eyes) {
      const e = K(key), vis = key === "eyeN" ? 1 - sm(108, 122, a) : 1 - sm(50, 61, a); eyeAt[key] = Pf(e);
      if (vis > .02) { const z = eye(e, side, C, X, { Pf, k, blink, look: [((o.look?.[0] ?? 0) * s * (cr < 0 ? -1 : 1)) + X.lx, (o.look?.[1] ?? 0) * (cr < 0 ? -1 : 1) + X.ly], black: own(side), hollow, girl, s, lw, turn, grey, skin }); if (key === "eyeN" && a < 95 || a < 16) un += z; else fe += z; }
    }
    fe += nose(K("nose"), Pf, k, a, yaw, C, grey) + mouth(K("mouth"), X, talk, smile, Pf, k, girl, grey, lw, a);
    fe = `<g clip-path="url(#${id})">${fe}</g>` + un;
    for (const [key, side] of eyes) { const vis = key === "eyeN" ? a < 100 : a < 52; if (vis) fe += brows(K(key), side, C, X, Pf, k, turn, blink); }
  }
  if (showSkin && a < 150) {
    const hl = (i, j, u, dx, dy, z = .2) => P([lerp(sk[i][0], sk[j][0], u) + dx, lerp(sk[i][1], sk[j][1], u) + dy], z);
    if (!girl && a < 100) fe += brush([hl(17, 16, .5, -.02, -.02), hl(16, 16, 0, -.008, .02, .1), hl(16, 15, .5, -.012, 0, .05), hl(15, 15, 0, -.008, .02, 0), hl(15, 14, .75, .002, 0, 0)], [.02, .05, .042, .03, .004].map((v) => v * k * side0), M.hairS);
    if (girl) { const z = side0 * (1 - sm(45, 62, a)); if (z > .05) fe += brush([hl(18, 0, .75, -.02, -.02), hl(18, 0, .1, .004, .01), hl(18, 17, .3, .014, .012), hl(18, 17, .62, .02, .024)], [.02, .024, .015, .002].map((v) => v * k * z), M.hair); }
    fe += brush([hl(0, 18, .35, -.012, -.05), hl(18, 17, .3, -.02, -.045), hl(17, 16, .3, -.035, -.04), hl(16, 16, 0, -.035, .0, .1)], [.002, .009, .009, .002].map((v) => v * k), M.sheen, .7) + brush([hl(0, 1, .4, .01, -.045), hl(1, 2, .2, .02, -.03), hl(1, 2, .8, .015, -.02)], [.002, .008, .002].map((v) => v * k), M.sheen, .6);
  }
  const N1 = sideCap[7] && !turned ? [-.4, .43] : K("nape"), NT = K("neck"), m = K("mouth");
  Object.assign(at, { crown: P(crown, .02), chin: skP[11], mouth: Pf(m), nape: P(N1, -.12), neckTop: P(NT, -.05) });
  at.eyeL = s > 0 ? eyeAt.eyeN ?? P([0, 0]) : eyeAt.eyeF ?? P([0, 0]); at.eyeR = s > 0 ? eyeAt.eyeF ?? P([0, 0]) : eyeAt.eyeN ?? P([0, 0]);
  const bodyA = Math.abs(o.bodyYaw ?? yaw), tw = o.bodyYaw === undefined ? 0 : sm(85, 150, Math.abs((((yaw - o.bodyYaw) % 360) + 540) % 360 - 180)); let twist = "";
  if (tw > .02) {   // shot 9: the head has gone too far round; three creases wind up the neck's skin
    const B = [o.x, o.y], Q = ([x, y]) => [B[0] + x * k, B[1] + y * k], nk = [[-.15, .25], [-.142, .5], [-.15 + .02 * tw, .64], [-.17, .76], [-.2, .86], [.2, .86], [.17, .76], [.142 - .02 * tw, .64], [.14, .5], [.15, .25]].map(Q), nd = curve(nk, [0, 4, 5, 9]), ni = uid("n"), gc = grey > .2 ? M.ghost : M.skin, gs = grey > .2 ? M.ghostS : M.skinS;
    twist = `<g opacity="${Math.min(1, R1(tw * 8 * 10) / 10)}"><clipPath id="${ni}"><path d="${nd}"/></clipPath>` + fillP(nd, gc) + `<g clip-path="url(#${ni})">` + fillP(curve([[-.3, .4], [.3, .4], [.16, .57], [0, .63], [-.17, .58]].map(Q)), gs, .7);
    [[.50, .6], [.585, .69], [.675, .785]].forEach(([y0, y1], i) => { const lean = .11 * tw * s, c = [[-.17, y0 + lean * .5 + .02], [-.07, (y0 + y1) / 2 + lean * .1], [.06, (y0 + y1) / 2 - lean * .2 + .012], [.17, y0 - lean * .9 + .03]]; twist += brush(c.map(([x, y]) => Q([x, y + .022])), [.01, .035, .03, .006].map((v) => v * k * tw), gs, .75) + brush(c.map(Q), [.004, .013, .015, .003].map((v, j) => v * k * tw * (i === 1 ? 1.15 : 1)), mix(M.skinS, E.ink, .65)); });
    twist += `</g>` + line(curve(nk.slice(0, 5), [], false), lw) + line(curve(nk.slice(5), [], false), lw) + `</g>`; at.nape = [lerp(at.nape[0], o.x, tw), lerp(at.nape[1], o.y + .66 * k, tw)];
  }
  const tr = (o.tremble ?? 0) * .02 * k * Math.sin(t * 9 * Math.PI * 2); at.throat = [at.neckTop[0] + tr * cr, at.neckTop[1] + .2 * k * cr + tr * .4];
  const ctx = { turned, P, k, t, seed, a, s, yaw, roll, at, lw, head: { x: o.x, y: o.y, roll }, past: o.past, sk: skP, cap };
  logHead({ owner: o.owner ?? (girl ? "girl" : turn >= 1 ? "kun" : "mama"), head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([NT[0], NT[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { twist, hairCap, ears, face: showSkin ? f + line(skD, lw * (1 - .75 * sm(134, 145, a))) + fe : "", ctx, at };
}
// chevron twist ticks along a ribbon (one path)
export function ticks(c, ws, k, w, step = .075, col = M.hair) {
  let d = ""; const seg = []; let L = 0; for (let i = 1; i < c.length; i++) { const l = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); seg.push(l); L += l; }
  const N = Math.floor(L / (step * k)); let i = 0, acc = 0;
  for (let j = 1; j < N; j++) { const q = j * L / N; while (i < seg.length - 1 && acc + seg[i] < q) acc += seg[i++]; const u = (q - acc) / seg[i], x = lerp(c[i][0], c[i + 1][0], u), y = lerp(c[i][1], c[i + 1][1], u), W = lerp(ws[i], ws[i + 1], u) * .5, dx = (c[i + 1][0] - c[i][0]) / seg[i], dy = (c[i + 1][1] - c[i][1]) / seg[i], b = W * 1.75; if (W < w) continue;
    d += `M${R1(x - dy * W - dx * b)},${R1(y + dx * W - dy * b)}L${R1(x)},${R1(y)}L${R1(x + dy * W - dx * b)},${R1(y - dx * W - dy * b)}`; }
  return d ? line(d, w, col) : "";
}
// the shadow side: a hand-cut band under the hairline and up the near cheek
function tone(sk, z, P, col, k, seed, w0 = 1) {
  const pts = [16, 15, 14, 13, 12, 11].map((i) => P(sk[i], z[i])), inn = [11, 12, 13, 14, 15, 16].map((i, j) => { const w = [.012, .05, .062, .055, .045, .03][j] * (1 + .25 * (hash(seed + i) - .5)); return P([sk[i][0] + (i === 11 ? .04 : w), sk[i][1] - (i === 11 ? .015 : w * .5)], z[i]); });
  const band = pts.concat(inn); let s = fillP(curve(band, [0, 5, 6, 11]), col, .25 + .25 * w0);
  if (w0 < 1) { const far = [2, 3, 5, 8, 10, 11].map((i) => P(sk[i], z[i])), fin = [11, 10, 8, 5, 3, 2].map((i, j) => P([sk[i][0] - (i === 11 ? .04 : [.012, .05, .062, .055, .045, .03][j]), sk[i][1] - (i === 11 ? .015 : .025)], z[i])); s += fillP(curve(far.concat(fin), [0, 5, 6, 11]), col, .25 * (1 - w0)); }
  const h = [16, 17, 18, 0, 1, 2].map((i) => P(sk[i], z[i])), h2 = [2, 1, 0, 18, 17, 16].map((i, j) => P([sk[i][0] - (i === 2 ? .02 : i === 16 ? -.02 : 0), sk[i][1] + [.0, .04, .065, .045, .04, .02][j]], z[i]));
  return s + fillP(curve(h.concat(h2), [0, 3, 5, 6, 8, 11]), col, .5);
}
// the grey creeping up from the neck: everything below a hand-cut edge
function greyOver(sk, P, g, seed, k, skz, dir = 1, w0 = 1) {
  const y0 = lerp(.62, -.62, g), N = 11, e = [], slope = lerp(1.15, .5, g), col = mix(mix(M.ghost, M.skinS, .27), M.ghost, sm(.35, 1, g));   // ashen first, moon-grey at the end; it climbs from the neck's side
  for (let i = 0; i <= N; i++) { const x = lerp(-.6, .6, i / N); e.push(P([x, y0 + x * dir * slope + (hash(seed + i * 5.3) - .5) * .07 + (i % 2 ? .05 : -.035)], .1)); }
  const D = (dy) => curve([...e.map((p) => [p[0], p[1] - dy]), P([.9, 1.6]), P([-.9, 1.6])], [0, ...e.map((_, i) => i).filter((i) => i % 2 === 0 && i), N, N + 1, N + 2]);
  const id = uid("g"), A = P([-.35 * dir, .62]), B = P([.35 * dir, -.7]);
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"><stop offset="${clamp(g * 1.25 - .5)}" stop-color="${col}" stop-opacity="${.96 * clamp(g * 2.5)}"/><stop offset="${clamp(g * 1.25 + .1)}" stop-color="${col}" stop-opacity="${.9 * clamp(g * 1.3 - .3)}"/></linearGradient>` + `<path d="${curve(sk.map((p, i) => P(p, skz[i])))}" fill="url(#${id})"/>`;
}
function hollows(e, side, Pf, v, k, seed) {
  if (v < .02) return ""; const [cx, cy, w, h] = e;
  return fillP(curve(blob(...Pf([cx + side * w * .04, cy + .012]), w * .78 * k, h * 1.12 * k, seed + 9 + side, .06)), M.hollow, v * .34) + fillP(curve(blob(...Pf([cx + side * w * .02, cy + .008]), w * .62 * k, h * .82 * k, seed + 12 + side, .07)), M.hollow, v * .55);
}
function eye(e, side, C, X, q) {
  const [cx, cy, w, h0, tl, pr] = e, { Pf, k, girl } = q, blk = q.black, h = h0 * (1 + blk * .3), B = q.blink;
  const even = q.turn <= .3 ? blk * sm(.4, .8, X.open) : 0, op = lerp(X.open, 1, even) * (1 - blk * .12), up = h * .56 * op + h * .06, lo = h * .44 * (1 - lerp(X.low, .08, even));   // lid heights above / below the corner line
  const c = (u, v) => [cx + side * u * w, cy + v];   // u -.5 inner .. +.5 outer
  const base = (u) => -tl * u + (Math.abs(u) > .45 ? 0 : 0);
  const U = [[-.5 + .06 * pr, .0], [-.36, -.62 - pr * .25], [-.1, -.98], [.16, -.95], [.36, -.55], [.5, 0]], L = [[.5, 0], [.3, .62], [.02, .98], [-.28, .82 + pr * .1], [-.5 + .06 * pr, .0]];
  const close = (u) => base(u) + lo * .62 * (1 - 4 * u * u);   // where the lids meet
  const Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * .85)));
  const pts = Up.concat(Lo.slice(1, -1)).map(Pf), D = curve(pts, [0, 5]), id = uid("e");
  let s = "";
  // lid and crease
  const cre = U.map(([u, v]) => c(u * 1.02, base(u) - (up * lerp(1, .7, B) * -v) - .02 - .012 * (1 - Math.abs(u) * 1.2)));
  if (!girl) s += fillP(curve([...cre.slice(0, 6), ...Up.slice().reverse()].map(Pf), [0, 5, 6, 11]), q.grey > .55 ? M.hollow : mix(M.skinS, M.lip, .25), .5) + brush(cre.slice(1).map(Pf), [.004, .007, .007, .005, .002].map((v) => v * k), mix(q.grey > .55 ? M.hollow : M.lip, E.ink, .45));
  else if (B > .05) s += "";
  if (B < .97) {
    s += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, mix(mix("#fbe9c6", M.skinL, .12), M.ghost, q.turn > .9 ? .3 : 0)) + `<g clip-path="url(#${id})">`;
    s += fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .62))).map(Pf), [0, 5, 6, 11]), mix("#d9b48e", M.hollow, q.turn), .55);   // the lid's shade on the white
    const ir = C.irisR * X.iris, ix = cx + q.look[0] * (w * .5 - ir * .5) * .86 + side * -.004, iy = cy - h * .045 + q.look[1] * h * .24, sq = lerp(1, .55, pr), gr = 1 + blk * 1.1 + blk ** 3 * 3.9;
    if (blk < 1) s += fillP(curve(blob(...Pf([ix, iy]), ir * k * sq, ir * k * 1.04, 3, .02, 12)), mix(E.ink, "#000000", .15)) + fillP(curve(blob(...Pf([ix, iy + ir * .2]), ir * .74 * k * sq, ir * .7 * k, 5, .03, 10)), mix(E.iris, E.ink, .12)) + fillP(curve(blob(...Pf([ix, iy - ir * .04]), ir * .66 * k * sq, ir * .68 * k, 7, .03, 10)), "#150c14");
    if (blk > 0) s += blk >= 1 ? fillP(D, E.black) : fillP(curve(blob(...Pf([ix, iy]), ir * gr * k * lerp(sq, 1, blk), ir * gr * k * .8, 11, .08, 12)), E.black);
    const gv = sm(.3, .9, blk), gx = lerp(ix - ir * .34 * q.s, cx + side * w * -.02 + q.look[0] * w * .12, gv), gy = lerp(iy - ir * .36, cy - h * .1, gv), g = lerp(.012, .0135, gv) * k * (girl ? 1.05 : 1);
    s += fillP(curve(blob(...Pf([gx, gy]), g, g * 1.1, 2, .08, 8)), E.glint) + `</g>`;
  }
  // lower lid, lash line, wing
  s += brush(Lo.map(Pf), [.006, .008, .009, .007, .004].map((v) => v * k * (1 + .8 * sm(.3, .9, blk))), E.ink);
  const W = C.lash * k * (1 + blk * .15), wg = girl ? .5 : 1, e5 = Up[5], lash = [...Up.slice(0, 5), [e5[0] - side * w * .015, e5[1] - .006], c(.5 + .1 * wg, e5[1] - cy - .012 * wg), c(.5 + .24 * wg, e5[1] - cy - .021 * wg)].map(Pf);
  s += brush(lash, [.12, .6, .92, 1.05, 1.1, .95, .5, .06].map((v) => v * W), E.ink);
  if (X.tear > 0 && B < .9) { const p = Pf(c(.1, base(.1) + lo * 1.0)), r = .02 * k * X.tear; s += `<path d="M${R1(p[0] - r * 2.4)},${R1(p[1] - r * .7)}Q${R1(p[0])},${R1(p[1] + r * 1.5)} ${R1(p[0] + r * 2.4)},${R1(p[1] - r * .7)}Q${R1(p[0])},${R1(p[1] + r * .2)} ${R1(p[0] - r * 2.4)},${R1(p[1] - r * .7)}Z" fill="#fff6e6" opacity=".85"/>`; }
  return s;
}
function brows(e, side, C, X, Pf, k, turn, B = 0) {
  const bd = B * .01;
  const [cx, cy, w, h] = e, f = w / (C === GIRL ? .215 : .2), b = C.brow, pity = turn * .03, up = X.open > 1 ? (X.open - 1) * .05 : 0;
  const sk2 = (X.skew ?? 0) * (side < 0 ? .024 : -.012), p = ([x, y], l0) => { const l = l0 + sk2; return Pf([cx - side * x * f, cy + y - l - up + bd]); };
  const o = p(b.o, X.bo - pity * .3), m = p(b.m, (X.bi + X.bo) / 2 + X.ba + pity * .4), i = p([b.i[0] + (X.kn ?? 0), b.i[1]], X.bi + pity), om = p([(b.o[0] + b.m[0]) / 2 - .004, (b.o[1] + b.m[1]) / 2 - .018], X.bo * .8 + X.ba * .6), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .008], X.bi * .7 + X.bo * .1 + X.ba * .6 + pity * .8);
  return brush([o, om, m, mi, i], [.12, .75, 1, .98, .5].map((v) => v * b.w * k), E.ink);
}
function nose(p0, Pf, k, a, yaw, C, grey) {
  let p = p0; if (a < 14) { const u = yaw / 14 * .5 + .5, q = a / 35, z = C.nose[0].map((v, i) => [lerp(v[0], C.nose[1][i][0], q), lerp(v[1], C.nose[1][i][1], q)]); const s = yaw < 0 ? -1 : 1, v = Math.abs(u - .5) * 2; p = z.map((r, i) => [lerp(i === 3 ? 0 : i === 2 ? -.012 : 0, r[0], .35 + .65 * v), r[1]]); if (s) p[3][1] = lerp(p[2][1] + .004, p[3][1], .5 + .5 * v); }
  const op = 1 - sm(60, 76, a), col = mix(mix(M.lip, E.ink, .55), M.hollow, grey > .9 ? .35 : 0);
  if (op <= .02) return a < 100 ? brush([[.385, .2], [.372, .188], [.36, .2]].map(Pf), [.004, .012, .004].map((v) => v * k), col) : "";
  return brush(p.map(Pf), [.004, .011, .016, .006].map((v) => v * k), col, op);
}
// corners, open, smile. The smile's bow: corners up, middle down; smile 1 = 25 % wider, 2 = up to the cheekbones; never teeth
function mouth(m, X, talk, smile, Pf, k, girl, grey, lw, a) {
  const [cx, cy, wn, wf] = m, wide = X.mw * (1 + Math.min(1, smile) * .25 + (smile > 1 ? (smile - 1) * .9 : 0)) * (1 - talk * .16 * (1 - X.mr)), mo = X.mo + talk * (girl ? .05 : .046), big = clamp(smile - 1), bow = lerp(X.ms * .034 + Math.min(1, smile) * .02, .112, big), dn = lerp(-Math.min(1, smile) * .006, -.05, big);
  const N = 9, up = [], lo = [], r = .5 + X.mr * .5;
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, arc = 1 - u * u, y = cy + X.my + dn + bow * (arc * 2 - 1) * (bow > 0 ? 1 : .8) ; const o = Math.sqrt(Math.max(0, arc)) * mo; up.push([x, y - o * (.42 + .2 * X.mr)]); lo.push([x, y + o * (.75 - .1 * X.mr)]); }
  const lip = mix(M.lip, M.hollow, grey > .9 ? .75 : grey * .4), dark = mix(E.ink, M.lip, (girl ? .18 : .26) * (1 - grey)); let s = "";
  const th = (girl ? .0155 : .0165) * k * (1 + (smile > 1 ? .35 * (smile - 1) : 0)) * (X.press ? 1 - .12 * X.press : 1);
  // soft lower lip
  if (!girl || mo > .02) s += fillP(curve([...lo.slice(1, -1), ...lo.slice(1, -1).reverse().map(([x, y], i) => [x, y + (.028 - .001 * i) * (1 - ((i - 3) / 4) ** 2) * (smile > 1 ? .5 : 1)])].map(Pf), [0, 6, 7, 13]), lip, girl ? .35 : .5);
  if (!girl && smile <= 1) s += fillP(curve([...up.slice(1, -1), ...up.slice(1, -1).reverse().map(([x, y], i) => [x, y - .016 * (1 - ((i - 3) / 4) ** 2) * (1 - .35 * (i === 3 ? 1 : 0))])].map(Pf), [0, 6, 7, 13]), lip, .4);
  if (mo > .004) { const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .5 ? [] : [0, N - 1]), id = uid("m"); s += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, "#3a1524") + (mo > .02 ? `<g clip-path="url(#${id})">${fillP(curve(blob(...Pf([cx, cy + mo * .85]), wn * wide * .72 * k, mo * .55 * k, 4, .06)), "#a83c42")}</g>` : "") + line(D, lw * .62, E.ink); }
  else s += brush(up.map(Pf), [.25, .6, .85, 1, 1, 1, .85, .6, .25].map((v) => v * th), dark);
  if (mo <= .004 || X.mr < .5) { for (const [i, j, w] of [[0, 1, wn], [N - 1, N - 2, wf]]) if (w > .03 && X.ms + smile > .3) { const c = up[i], d = Math.sign(up[i][0] - up[j][0]); s += brush([[c[0] - d * .012, c[1] + .008], [c[0] + d * .003, c[1] - .002], [c[0] + d * .006, c[1] - .013]].map(Pf), [.003, .0065, .001].map((v) => v * k), dark); } }
  return s;
}
export function girlHead(o) {
  const h = head(o, GIRL, "girl"), H = o.hair ?? {}, r = H.mode === "none" ? { back: "", under: "", front: "" } : (H.mode ?? "plaits") === "loose" ? looseHair(h.ctx, { bodyYaw: o.bodyYaw, ...H }) : plaits(h.ctx, { bodyYaw: o.bodyYaw, ...H });
  return { back: r.back, front: h.twist + r.under + h.hairCap + (r.mid ?? "") + h.ears + h.face + r.front, at: h.at };
}
export function kunHead(o) {
  const h = head(o, MAMA, "mama"), H = o.hair ?? {}, turn = o.turn ?? 0, mode = H.mode ?? "side";
  const r = mode === "none" ? { back: "", under: "", front: "" } : kunHair(mode, { grow: turn < .4 ? 0 : (turn - .4) / .6, ...H, bodyYaw: o.bodyYaw, ctx: h.ctx, t: o.t ?? 0, k: o.k ?? 200, seed: o.seed ?? 1 });
  return { back: r.back, front: h.twist + r.under + h.hairCap + (r.mid ?? "") + h.ears + h.face + r.front, at: h.at };
}
