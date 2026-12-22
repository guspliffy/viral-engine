// The Wendigo film: THE CHILDREN'S FACES (josieHead, broHead). Hand-cut key drawings typed off key-I1 / I3 / I7, blended by yaw. C, 22 Dec 2026. Grown out of kun-heads.mjs (girlHead).
// ============================== USAGE ==============================
//   import { josieHead, broHead, blinkAt, KID_EXPR } from "./folklore/cast/wen-kids-heads.mjs";   WL.resetIds(); WL.mood(..) first, once per frame
//   const h = josieHead({ ...body.at.headAt, expr: "uneasy", look: [.7, -.8], blink: blinkAt(t, 1), talk: 0, t, seed: 1 })  -> { back, front, at }
//   DRAW: h.back, body.back, body.front, h.front, (props), body.hands.
//   x, y = head centre px; k = px per hh (crown to chin); yaw + = faces screen right (0 front, 35 3/4, 85 profile, 180 back; minus = mirrored), pitch + = looks down (-20..25), roll + = tips clockwise
//     To turn a head: { ...at.headAt, yaw: at.headAt.yaw + d, pitch: .. }. bodyYaw comes with headAt and keeps the plaits on their side of the body.
//   expr: name | { from, to, u } (a blend; from / to may be names or objects) | { name, ...fields }
//     KID_EXPR  uneasy calm smallSmile puzzled afraid listening hungry chew tearful stubborn idea serious brave tender laughing proud relieved shock asleep
//     chew: the jaw works by itself (t). laughing: eyes shut, mouth wide. brave: crying and loud, use talk on top. asleep: eyes closed.
//   look [-1..1, -1..1] SCREEN directions; talk 0..1 opens the mouth; blink 0..1 (blinkAt(t, seed): uneven seeded blinks)
//   tear 0..1: 0..0.3 it wells up on the lower lid, 0.3..1 it runs down the cheek and is gone at 1.  tearSide "near" | "far" | "both" (default near = the eye closer to us)
//   thin 0..1: shadows under the eyes and in the cheeks of a hungry child; default from the mood (1 at night, 0 in the morning)
//   light 1 | -1 lamp side, rim: true (M.rim) | colour | null (default null: the keys have none);  past: (t) => ({ x, y, roll }) = the head earlier: plaits then lag behind it
//   hang: deg, where the plaits hang to (90 = down, the default; blanket poses pass their own).   Josie: plaits: false leaves them out.
//   at = { crown, chin, mouth, eyeL, eyeR (screen left / right), neckTop, throat, ear } screen px [x, y].   Cost: Josie about 17 KB, brother 14 KB.
// ===================================================================
import * as WL from "../../legend-wen-look.mjs";
import { logHead } from "../../limbs.mjs";
import { chain } from "../stock/life.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = WL;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- curves: Catmull-Rom with real corners ----------
export function curve(pts, corners = [], closed = true, ten = 1) {
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N];
  let cx = R1(pts[0][0]), cy = R1(pts[0][1]), d = `M${cx},${cy}`;
  const tan = (i, side) => {
    const open = !closed && (i === 0 || i === N - 1);
    if (C.has(i) || open) { const j = i + side, q = at(j), z = at(i), n2 = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (C.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; const m = [(n2[0] - z[0]) / 2 * side, (n2[1] - z[1]) / 2 * side]; return [c[0] * 1.5 - m[0] * .5, c[1] * 1.5 - m[1] * .5]; }
    const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) * ten / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b), ex = R1(q[0]), ey = R1(q[1]);
    d += `c${R1(p[0] + A[0] - cx)},${R1(p[1] + A[1] - cy)} ${R1(q[0] - B[0] - cx)},${R1(q[1] - B[1] - cy)} ${R1(ex - cx)},${R1(ey - cy)}`; cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export function brush(pts, ws, col, op = 1) {   // a line whose width follows ws (px, one per point)
  const N = pts.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(0.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op < 1 ? ` opacity="${R1(op * 10) / 10}"` : ""}/>`;
}
const fillP = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
function blob(cx, cy, rx, ry, seed, amp = .1, N = 11) { return Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; }); }

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5) at yaw 0, 35, 85, 130, 180 ----------
const YAWS = [0, 35, 85, 130, 180];
// skin: 0 peak* 1 forehead 2 far temple* 3 brow 4 bridge 5 nose tip 6 nose base 7 upper lip 8 mouth 9 lower lip 10 chin front 11 chin 12-14 near jaw 15 near edge 16 near temple* 17 18 near hairline
// hair: 0 crown 1-3 far side down 4 5 far low 6 under (hidden) 7 near bottom 8 near low 9 10 11 near side up
const BACKS = [
  [[.33, -.25], [.365, -.2], [.395, -.12], [.415, -.03], [.425, .05], [.432, .13], [.43, .2], [.42, .26], [.4, .31], [.37, .36], [.32, .42], [.25, .45], [.2, .42], [.18, .36], [.18, .25], [.2, .1], [.25, -.04], [.285, -.13], [.31, -.2]],
  [[.36, -.2], [.37, -.18], [.38, -.12], [.385, -.03], [.39, .05], [.39, .13], [.385, .2], [.38, .26], [.37, .3], [.35, .33], [.32, .36], [.3, .37], [.29, .36], [.29, .33], [.3, .25], [.31, .1], [.33, -.04], [.34, -.13], [.35, -.18]]];
const JOSIE = {
  skin: [
    [[0, -.315], [.13, -.25], [.275, -.1], [.338, -.01], [.357, .06], [.36, .14], [.352, .21], [.335, .275], [.305, .335], [.262, .39], [.175, .455], [0, .5], [-.175, .455], [-.305, .335], [-.354, .18], [-.352, .02], [-.275, -.1], [-.195, -.2], [-.095, -.275]],
    [[.1, -.33], [.22, -.27], [.355, -.14], [.4, -.045], [.418, .05], [.425, .13], [.42, .2], [.408, .265], [.384, .33], [.345, .385], [.265, .457], [.12, .5], [-.03, .475], [-.15, .41], [-.232, .31], [-.262, .17], [-.222, .02], [-.14, -.11], [-.01, -.235]],
    [[.27, -.35], [.335, -.28], [.378, -.17], [.39, -.06], [.375, .02], [.432, .135], [.392, .185], [.402, .25], [.38, .285], [.388, .325], [.35, .43], [.25, .49], [.13, .46], [.02, .395], [-.06, .3], [-.08, .14], [.04, 0], [.15, -.12], [.215, -.23]], ...BACKS],
  cap: [
    [[0, -.5], [.18, -.48], [.34, -.375], [.435, -.17], [.455, .08], [.42, .32], [0, .42], [-.42, .32], [-.455, .08], [-.435, -.17], [-.34, -.375], [-.18, -.48]],
    [[.03, -.505], [.2, -.465], [.35, -.345], [.432, -.15], [.42, .04], [.36, .2], [0, .36], [-.28, .42], [-.46, .31], [-.555, .05], [-.5, -.25], [-.26, -.46]],
    [[.03, -.505], [.18, -.47], [.32, -.37], [.392, -.2], [.33, .0], [.2, .15], [0, .3], [-.24, .4], [-.45, .28], [-.55, .02], [-.49, -.26], [-.25, -.46]],
    [[0, -.505], [.17, -.475], [.34, -.365], [.43, -.15], [.42, .05], [.33, .24], [.1, .38], [-.2, .41], [-.42, .28], [-.52, .04], [-.48, -.25], [-.25, -.46]],
    [[0, -.5], [.18, -.48], [.34, -.375], [.445, -.16], [.465, .08], [.4, .3], [0, .41], [-.4, .3], [-.465, .08], [-.445, -.16], [-.34, -.375], [-.18, -.48]]],
  // eyes: cx, cy, width, height, outer corner lift, profile 0..1
  eyeN: [[-.182, .015, .212, .125, .016, 0], [-.012, .025, .222, .14, .016, 0], [.268, .035, .108, .13, 0, 1], [.42, .06, .06, .1, 0, 1], [.42, .06, .04, .1, 0, 1]],
  eyeF: [[.182, .015, .212, .125, .016, 0], [.302, .0, .162, .135, .012, 0], [.41, .06, .04, .1, 0, 0], [.43, .06, .02, .1, 0, 0], [.43, .06, .02, .1, 0, 0]],
  nose: [[[-.004, .02], [-.012, .09], [-.03, .165], [.02, .172]], [[.182, .03], [.215, .1], [.268, .16], [.215, .205]], [[.36, .08], [.38, .13], [.41, .18], [.38, .2]], [[.42, .1], [.42, .14], [.42, .18], [.42, .2]], [[.4, .1], [.4, .14], [.4, .18], [.4, .2]]],
  mouth: [[0, .3, .092, .092], [.2, .32, .088, .062], [.356, .287, .078, .012], [.41, .29, .02, .0], [.41, .29, .01, 0]],
  ear: [[-.385, .13, 1], [-.315, .2, 1.12], [-.06, .19, 1.15], [.19, .2, 1.05], [.425, .17, .9]], earF: [[.385, .13, 1], [.36, .16, .5], [.3, .16, .3], [-.36, .17, .5], [-.425, .17, .9]],
  neck: [[0, .38], [-.05, .38], [-.08, .36], [-.04, .37], [0, .38]], brow: { o: [-.12, -.1], m: [-.03, -.155], i: [.085, -.125], w: .026 }, irisR: .057, lash: .03, earR: .092,
};
const BRO = {
  skin: [
    [[0, -.36], [.16, -.33], [.31, -.2], [.362, -.04], [.38, .05], [.386, .13], [.378, .21], [.36, .28], [.325, .345], [.275, .4], [.18, .462], [0, .5], [-.18, .462], [-.325, .345], [-.38, .19], [-.376, .02], [-.31, -.2], [-.23, -.29], [-.12, -.345]],
    [[.16, -.36], [.27, -.32], [.385, -.2], [.425, -.06], [.442, .04], [.452, .13], [.446, .21], [.43, .28], [.4, .345], [.352, .4], [.26, .465], [.12, .5], [-.04, .478], [-.165, .415], [-.248, .31], [-.275, .16], [-.23, -.03], [-.12, -.2], [.02, -.32]],
    [[.27, -.36], [.34, -.29], [.388, -.17], [.398, -.05], [.386, .035], [.438, .14], [.402, .19], [.412, .25], [.39, .285], [.398, .325], [.362, .425], [.26, .488], [.14, .465], [.02, .4], [-.06, .3], [-.08, .14], [.02, -.03], [.12, -.16], [.2, -.27]], ...BACKS],
  cap: [
    [[0, -.5], [.19, -.475], [.36, -.37], [.45, -.19], [.45, .02], [.36, .24], [0, .36], [-.36, .24], [-.45, .02], [-.45, -.19], [-.36, -.37], [-.19, -.475]],
    [[.04, -.505], [.22, -.465], [.37, -.35], [.455, -.18], [.42, .0], [.3, .2], [0, .32], [-.27, .33], [-.45, .2], [-.54, -.02], [-.48, -.28], [-.24, -.46]],
    [[.03, -.505], [.2, -.47], [.33, -.38], [.41, -.22], [.33, .0], [.2, .12], [0, .26], [-.26, .35], [-.44, .22], [-.54, -.02], [-.48, -.28], [-.25, -.46]],
    [[0, -.505], [.17, -.475], [.34, -.365], [.43, -.15], [.42, .05], [.33, .22], [.1, .34], [-.2, .37], [-.42, .24], [-.52, .02], [-.48, -.25], [-.25, -.46]],
    [[0, -.5], [.19, -.475], [.36, -.37], [.45, -.16], [.45, .08], [.36, .27], [0, .37], [-.36, .27], [-.45, .08], [-.45, -.16], [-.36, -.37], [-.19, -.475]]],
  eyeN: [[-.187, .04, .216, .16, .01, 0], [.0, .06, .216, .17, .01, 0], [.272, .055, .112, .155, 0, 1], [.42, .06, .06, .1, 0, 1], [.42, .06, .04, .1, 0, 1]],
  eyeF: [[.187, .04, .216, .16, .01, 0], [.315, .03, .158, .162, .008, 0], [.41, .06, .04, .1, 0, 0], [.43, .06, .02, .1, 0, 0], [.43, .06, .02, .1, 0, 0]],
  nose: [[[-.002, .09], [-.012, .13], [-.028, .185], [.022, .192]], [[.222, .09], [.25, .14], [.29, .185], [.24, .22]], [[.37, .1], [.39, .15], [.42, .19], [.39, .21]], [[.42, .1], [.42, .14], [.42, .18], [.42, .2]], [[.4, .1], [.4, .14], [.4, .18], [.4, .2]]],
  mouth: [[0, .325, .085, .085], [.22, .335, .082, .058], [.366, .29, .075, .012], [.41, .29, .02, .0], [.41, .29, .01, 0]],
  ear: [[-.41, .13, 1.05], [-.33, .19, 1.2], [-.07, .18, 1.2], [.18, .19, 1.1], [.43, .17, .95]], earF: [[.41, .13, 1.05], [.36, .16, .5], [.3, .16, .3], [-.36, .17, .55], [-.43, .17, .95]],
  neck: [[0, .38], [-.05, .38], [-.08, .36], [-.04, .37], [0, .38]], brow: { o: [-.115, -.115], m: [-.03, -.16], i: [.08, -.135], w: .026 }, irisR: .064, lash: .029, earR: .092,
};
// the brother's hair, tied to his skull so nothing jumps when he turns: [root lon, root lat, tip lon, tip lat, tip radius, half width]; lon 0 = over the nose, + = his left (screen right from the front), lat 90 = crown
const FRINGE = [[-62, 38, -58, 6, .5, .085], [-40, 44, -33, 15, .5, .1], [-16, 46, -13, 20, .5, .1], [6, 46, 14, 12, .505, .105], [30, 44, 36, 20, .505, .09], [54, 38, 60, 8, .5, .085]];
const TUFTS = [[-10, 66, -34, 74, .66, .1], [20, 62, 14, 66, .62, .1], [60, 56, 74, 56, .6, .1], [-58, 58, -80, 60, .64, .11], [-95, 48, -108, 46, .64, .11], [100, 46, 112, 40, .61, .11], [-140, 66, -150, 72, .68, .11], [150, 60, 150, 62, .63, .12], [-125, 24, -132, 14, .62, .11], [130, 22, 138, 12, .61, .11], [-165, 30, -170, 24, .62, .12], [170, 6, 172, -14, .56, .1], [-150, 2, -152, -20, .56, .1], [142, 0, 144, -20, .55, .1], [-118, 0, -116, -16, .52, .08], [116, 0, 114, -16, .52, .08], [180, -6, 188, -28, .53, .09]];

// ---------- expressions. open = upper lid, low = lower lid pushed up, bi / bo / ba = brow inner / outer / arch lift (+ up), mo = mouth open, ms = smile, mw = width, mr = round, my = down, hap = lids meet in an upward bow, lau = the open mouth hangs from its upper line, gap = teethless gap ----------
const B0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, mo: 0, ms: 0.12, mw: .82, mr: 0, my: 0, press: 0, tear: 0, iris: 1, lx: 0, ly: 0, hap: 0, lau: 0, chew: 0, skew: 0, shut: 0, kn: 0 };
export const KID_EXPR = {
  calm: {}, uneasy: { open: 1.1, bi: .034, bo: -.014, ba: .004, mo: .038, mw: .5, mr: .35, ms: -.22, iris: .97 }, smallSmile: { open: .98, low: .1, bi: .034, bo: -.012, ms: .62, mw: .95, iris: .96 }, puzzled: { open: 1.04, bi: .022, bo: -.012, ms: -.1, mw: .55, skew: .7 },
  afraid: { open: 1.24, low: -.12, bi: .058, bo: -.018, mo: .036, mw: .62, mr: .5, ms: -.35, iris: .8 }, listening: { open: 1.16, low: -.05, bi: .03, bo: .004, ms: -.06, mw: .5, press: 1, iris: .88 }, hungry: { open: .42, low: .12, bi: .03, bo: -.01, ms: .1, mw: .6, mo: .03, mr: .6, shut: 0 },
  chew: { open: .72, low: .12, bi: .024, bo: -.01, ms: -.02, mw: .6, chew: 1 }, tearful: { open: .98, low: .12, bi: .058, bo: -.028, ms: -.3, mw: .6, tear: .28 }, stubborn: { open: .84, low: .14, bi: -.022, bo: .006, ba: -.004, ms: -.3, mw: .62, press: .8, kn: .012 },
  idea: { open: 1.18, bi: .042, bo: .034, ba: .02, mo: .03, mw: .52, mr: .8, ms: .05, iris: .96 }, serious: { open: .92, low: .06, bi: -.004, bo: -.006, ms: -.06, mw: .7, press: .5 }, brave: { open: .94, low: .22, bi: .03, bo: -.022, ba: -.004, ms: -.42, mw: .9, mo: .055, tear: .28, kn: .012 },
  tender: { open: .78, low: .16, bi: .026, bo: -.004, ms: .5, mw: .85 }, laughing: { open: .9, low: .2, bi: .02, bo: .012, ba: .022, mo: .15, mw: 1.32, ms: .9, hap: 1, shut: 1, lau: 1 }, proud: { open: .86, low: .16, bi: .012, bo: .014, ms: .95, mw: 1.12 },
  relieved: { open: .74, low: .16, bi: .046, bo: -.014, ms: .42, mw: .85, mo: .022, mr: .2 }, shock: { open: 1.34, low: -.16, bi: .046, bo: .026, ba: .014, mo: .085, mw: .58, mr: 1, ms: 0, iris: .76 }, asleep: { shut: 1, bi: .008, bo: -.004, ms: .06, mw: .6 },
};
function expression(e) {
  const one = (q) => { if (q == null) return { ...B0 }; if (typeof q === "string") { if (!KID_EXPR[q]) throw new Error(`wen-kids-heads: no expr "${q}" (have ${Object.keys(KID_EXPR).join(", ")})`); return { ...B0, ...KID_EXPR[q] }; } if (q.from !== undefined) return expression(q); return { ...B0, ...(q.name ? KID_EXPR[q.name] : {}), ...q }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q of Object.keys(B0)) o[q] = lerp(a[q], b[q], u); return o; }
  return one(e);
}
export function blinkAt(t, seed = 1) {   // one blink per 3.4 s slot, 7 f long
  const S = 3.4, i = Math.floor(t / S); let v = 0;
  for (const j of [i - 1, i]) { const t0 = (j + 0.1 + 0.75 * hash(seed * 3.1 + j * 7.7)) * S; const u = (t - t0) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); }
  return v;
}
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };

function head(o, C, girl) {
  const k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr ?? "calm"), thin = o.thin ?? sm(.12, .42, WL.threat());
  let yaw = (((o.yaw ?? 35) + 540) % 360) - 180; if (yaw === -180) yaw = 180; const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = o.pitch ?? 0, roll = o.roll ?? 0;
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.cos(a * D2R), lt = o.light ?? 1, rim = o.rim === true ? M.rim : o.rim;
  if (X.chew) { const c = Math.sin(t * Math.PI * 2 * 1.5); X.my += .008 * c * X.chew; X.mw *= 1 + .1 * c * X.chew; }
  const jawD = (o.talk ?? 0) * .02 + X.mo * .16 + X.chew * .008 * Math.sin(t * Math.PI * 3);
  const P = ([x, y], z = 0) => { const yy = y + sp * z * .85, xx = x * s; return [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; };   // local hh -> px; z = in front of the head's axis
  const zf = (x, y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * Math.max(0, front)) + .04, Pf = (p) => P(p, zf(p[0], p[1]));
  const K = (n2) => keyed(C[n2], a), lw = Math.max(3.5, .025 * k), li = lw * .55, talk = o.talk ?? 0, blink = clamp(Math.max(o.blink ?? 0, X.shut));
  const sk = K("skin").map((p) => [...p]);
  if (a > 35 && a < 85) { const w = (a - 35) / 50, v = w ** 2.2; for (let i = 3; i < 11; i++) sk[i] = C.skin[1][i].map((q, m) => lerp(q, C.skin[2][i][m], m ? w : i === 5 || i === 7 || i === 9 ? v : lerp(v, w, .35))); }
  if (a > 126) { const v = sm(126, 146, a); for (const [i, j] of [[12, 9], [13, 8], [14, 6], [15, 4], [16, 2], [17, 1], [18, 0], [11, 9], [10, 9]]) sk[i] = sk[i].map((q, m) => lerp(q, sk[j][m], v)); }
  for (const [i, w] of [[9, .4], [10, .9], [11, 1], [12, .8], [13, .3]]) sk[i][1] += jawD * w;
  const skz = [.36, .3, .16, .14, .13, .13, .13, .14, .15, .17, .22, .26, .2, .1, .0, 0, .08, .18, .27], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 2, 16]), id = uid("h"), showSkin = a < 143, at = {}, side0 = sm(0, 16, a);
  const rimOn = (d) => rim ? `<path d="${d}M-9000,-9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${R1(-.03 * k * lt)} ${R1(.014 * k)})" fill="${rim}" opacity=".85"/>` : "";
  // ---- hair cap ----
  const cap = K("cap").map((p, i) => P(p, i > 3 && i < 9 ? -.12 : .02)), capD = curve(cap), cid = uid("c"); let tuftB = "", tuftF = "", fringe = "";
  let hairCap = `<clipPath id="${cid}"><path d="${capD}"/></clipPath>` + (girl ? "" : "@T@") + fillP(capD, M.hair) + `<g clip-path="url(#${cid})">`;
  const crown = K("cap")[0], peak = sk[0];
  if (girl) {   // two combed halves: one light band each, a few thin strands, the parting
    const RB = [[[[-.03, -.46], [-.2, -.4], [-.335, -.23], [-.4, .0], [-.39, .3]], [[-.02, -.46], [-.25, -.4], [-.42, -.2], [-.48, .06], [-.36, .34]], [[-.02, -.46], [-.24, -.41], [-.42, -.22], [-.48, .04], [-.3, .35]], [[-.05, -.46], [-.24, -.39], [-.4, -.2], [-.46, .03], [-.39, .25]], [[-.04, -.45], [-.2, -.38], [-.34, -.2], [-.4, .03], [-.36, .27]]],
      [[[-.02, -.4], [-.12, -.34], [-.25, -.215], [-.34, -.06], [-.37, .12]], [[.05, -.4], [-.08, -.33], [-.24, -.19], [-.345, .0], [-.3, .28]], [[.18, -.39], [.04, -.33], [-.12, -.2], [-.27, .0], [-.24, .29]], [[.12, -.42], [-.02, -.34], [-.15, -.16], [-.22, .04], [-.24, .27]], [[-.02, -.4], [-.09, -.3], [-.18, -.12], [-.22, .06], [-.21, .3]]],
      [[[.03, -.46], [.2, -.4], [.335, -.23], [.4, .0], [.39, .25]], [[.1, -.45], [.22, -.385], [.31, -.27], [.365, -.13], [.38, .02]], [[.12, -.46], [.22, -.41], [.3, -.34], [.34, -.26], [.36, -.2]], [[.08, -.46], [.22, -.39], [.33, -.25], [.38, -.08], [.36, .1]], [[.04, -.45], [.2, -.38], [.34, -.2], [.4, .03], [.36, .27]]]];
    const G = RB.map((r) => keyed(r, a)), S1 = (c, ws, op) => brush(c.map((p) => P(p, .1)), ws.map((v) => v * k), M.sheen, op), mid = (u) => G[0].map((p, i) => [lerp(p[0], G[1][i][0], u), lerp(p[1], G[1][i][1], u)]);
    hairCap += S1(mid(.3), [.004, .036, .05, .034, .004], .8) + S1(G[2], [.004, .024, lerp(.05, .03, side0), .022, .003], .8) + S1(mid(.85), [.002, .009, .012, .008, .001], .75) + S1(mid(-.3), [.001, .007, .009, .006, .001], .75);
    hairCap += line(curve([P(crown, .02), P([lerp(crown[0], peak[0], .55) + .012, lerp(crown[1], peak[1], .5)], .2), P(peak, .34)], [], false), li * 1.1, a > 95 ? M.sheen : mix(M.skinS, M.hairS, .35)) + rimOn(capD) + `</g>` + line(capD, lw);
  } else {
    hairCap += rimOn(capD) + `</g>`;
    const S3 = (lon, lat, r) => { const q = lon * D2R + yaw * D2R, c = Math.cos(lat * D2R) * r; return [c * Math.sin(q) * s, -.035 - r * Math.sin(lat * D2R), c * Math.cos(q)]; };
    const lag = o.past ? clamp((o.past(t).x - o.past(t - .1).x) / k * -.6, -.07, .07) : 0, sway = .006 * Math.sin(t * 1.9 + seed);
    const blade = ([l0, b0, l1, b1, r1, w], i, fr) => {
      const A = S3(l0, b0, fr ? .47 : .4), B = S3(l1, b1, r1 + (hash(i * 3.3) - .5) * .03), z = (A[2] + B[2]) / 2; B[0] += (lag + sway) * s; const a1 = P(A, A[2] * .7), b2 = P(B, B[2] * .7), dx = b2[0] - a1[0], dy = b2[1] - a1[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, W = w * k * (fr ? clamp(.35 + A[2] * 1.9, .1, 1) : 1), bow = (i % 2 ? .12 : -.12) * l;
      const m = [lerp(a1[0], b2[0], .52) + nx * bow, lerp(a1[1], b2[1], .52) + ny * bow];
      const d = curve([[a1[0] + nx * W * 1.1, a1[1] + ny * W * 1.1], [m[0] + nx * W * .72, m[1] + ny * W * .72], b2, [m[0] - nx * W * .6, m[1] - ny * W * .6], [a1[0] - nx * W * 1.1, a1[1] - ny * W * 1.1]], [0, 2, 4]);
      return { z, zr: A[2], d };
    };
    FRINGE.forEach((q, i) => { const b = blade(q, i, true); if (b.zr > .02) fringe += b.d; else tuftB += b.d; }); TUFTS.forEach((q, i) => { const b = blade(q, i + 20, false); if (b.z > .1 && q[1] > 30) tuftF += b.d; else if (b.z > 0 && a > 100) tuftF += b.d; else tuftB += b.d; });
    const hs = `stroke="${E.ink}" stroke-width="${R1(lw * .55)}" stroke-linejoin="round"`; hairCap = hairCap.replace("@T@", `<path d="${tuftB}" fill="${M.hair}" ${hs}/>`) + (tuftF ? `<path d="${tuftF}" fill="${M.hair}"/>` : "");
    const sh = [[-70, 62, -100, 20], [-35, 66, -80, 34], [70, 60, 100, 22], [170, 62, 165, 14], [-150, 58, -160, 18], [130, 58, 128, 16]]; for (const [l0, b0, l1, b1] of sh) { const p = [0, .33, .67, 1].map((u) => S3(lerp(l0, l1, u), lerp(b0, b1, u), .44)); if (Math.min(...p.map((q) => q[2])) > -.02) hairCap += brush(p.map((q) => P(q, q[2] * .7)), [.003, .024, .02, .003].map((v) => v * k), M.sheen, .85); }
    fringe = fringe ? `<path d="${fringe}" fill="${M.hair}" stroke="${E.ink}" stroke-width="${R1(li * .8)}" stroke-linejoin="round"/>` : "";
  }
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far && a > 22 && a < 150) return ""; if (!far && a > 150 && girl) { at.ear = P([ex, ey]); return ""; } if (far && a >= 150 && girl) return "";
    const r = C.earR * es, d = far ? 1 : -1, q = a > 100 ? -d : d, e = [[.45, -.75], [-.1, -1.02], [-.7, -.85], [-1, -.2], [-.85, .5], [-.35, 1], [.2, .95], [.55, .4]].map(([x, y]) => P([ex - q * x * r * .95, ey + y * r], -.06));
    if (!far) at.ear = P([ex, ey], -.06); const D = curve(e);
    return fillP(D, M.skin) + brush([[-.1, -.5], [-.52, -.3], [-.42, .2], [-.12, .38]].map(([x, y]) => P([ex - q * x * r * .92, ey + y * r], -.06)), [.002, .013, .012, .003].map((v) => v * k), mix(M.skinS, M.lip, .4)) + line(D, lw * .9);
  };
  const ears = ear("ear", false) + ear("earF", true);
  // ---- face ----
  let f = "", fe = "", un = ""; const eyes = [["eyeN", -1], ["eyeF", 1]], eyeAt = {};
  if (showSkin) {
    f += `<clipPath id="${id}"><path d="${skD}"/></clipPath>` + fillP(skD, M.skin) + `<g clip-path="url(#${id})">` + tone(sk, skz, P, M.skinS, seed, side0, s * lt);
    if (thin > .02 && a < 118) {   // a hungry child: a soft hollow under each eye, a flat cut in the cheek
      for (const [key, sd] of eyes) if (key === "eyeN" || a < 56) { const [ex, ey, w, h] = K(key); f += fillP(curve([[-.46, .34], [-.2, .72], [.12, .78], [.44, .4], [.3, .98], [.02, 1.22], [-.3, .98]].map(([u, v]) => Pf([ex + sd * u * w, ey + v * h])), [0, 3]), M.skinS, .55 * thin); }
      const q = 1 - sm(60, 90, a); if (q > .05) f += fillP(curve([[13, .02, -.02], [13, .1, -.115], [13, .15, -.02], [12, .06, -.03]].map(([i, dx, dy]) => P([sk[i][0] + dx, sk[i][1] + dy], .15)), [0, 2]), M.skinS, .42 * thin * q);
    }
    f += rimOn(skD) + `</g>`;
    for (const [key, side] of eyes) {
      const e = K(key), vis = key === "eyeN" ? 1 - sm(108, 122, a) : 1 - sm(50, 61, a); eyeAt[key] = Pf(e);
      if (vis > .02) { const z = eye(e, side, C, X, { Pf, k, blink, look: [((o.look?.[0] ?? 0) * s) + X.lx, (o.look?.[1] ?? 0) + X.ly], s }); if (key === "eyeN" && a < 95 || a < 16) un += z; else fe += z; }
    }
    fe += nose(K("nose"), Pf, k, a, yaw, C) + mouth(K("mouth"), X, talk, Pf, k, lw, girl);
    fe = `<g clip-path="url(#${id})">${fe}</g>` + un;
    for (const [key, side] of eyes) if (key === "eyeN" ? a < 100 : a < 52) fe += brows(K(key), side, C, X, Pf, k, Math.max(o.blink ?? 0, X.shut * .5));
    const tv = o.tear ?? X.tear; if (tv > 0 && tv < 1) for (const [key, side] of eyes) { const w = o.tearSide ?? (X.name === "brave" ? "both" : "near"); if ((w === "both" || (w === "near") === (key === "eyeN")) && (key === "eyeN" ? a < 100 : a < 50)) fe += tearOf(K(key), side, tv, Pf, k); }
    if (girl && a < 60) { const hl = (i, j, u, dx, dy, z = .2) => P([lerp(sk[i][0], sk[j][0], u) + dx, lerp(sk[i][1], sk[j][1], u) + dy], z), z = 1 - sm(40, 58, a); fe += brush([hl(18, 0, .55, -.02, -.03), hl(18, 0, .3, .0, .0), hl(18, 17, .15, .018, .02), hl(18, 17, .5, .03, .035)], [.03, .034, .02, .002].map((v) => v * k * z), M.hair); }   // the one short lock of key-I1
  }
  const NT = K("neck"); Object.assign(at, { crown: P(crown, .02), chin: skP[11], mouth: Pf(K("mouth")), neckTop: P(NT, -.05) }); at.throat = [at.neckTop[0], at.neckTop[1] + .2 * k];
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]);
  logHead({ owner: o.owner ?? (girl ? "josie" : "brother"), head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([NT[0], NT[1] + .3], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const pl = girl && o.plaits !== false ? plaits({ P, k, t, a, s, yaw, lw, x: o.x, y: o.y, past: o.past, seed }, o) : { back: "", front: "" };
  return { back: pl.back, front: pl.front + hairCap + ears + (showSkin ? f + line(skD, lw * (1 - .75 * sm(134, 145, a))) + fe : "") + fringe, at };
}
function tone(sk, z, P, col, seed, w0, lit) {   // the shadow side: a hand-cut band under the hairline and up the cheek away from the lamp
  const near = [16, 15, 14, 13, 12, 11], ins = [.012, .045, .055, .05, .04, .02], cheek = (I, d, op) => fillP(curve(I.map((i) => P(sk[i], z[i])).concat(I.slice().reverse().map((i, j) => { const w = ins[5 - j] * (1 + .25 * (hash(seed + i) - .5)); return P([sk[i][0] + d * (i === 11 ? .04 : w), sk[i][1] - (i === 11 ? .015 : w * .5)], z[i]); })), [0, 5, 6, 11]), col, op);
  let s = cheek(near, 1, lerp(.35, lit > 0 ? .6 : .3, w0)); if (w0 < 1 || lit < 0) s += cheek([2, 4, 6, 8, 10, 11], -1, lerp(.35, lit < 0 ? .45 : 0, w0));
  const h = [16, 17, 18, 0, 1, 2].map((i) => P(sk[i], z[i])), h2 = [2, 1, 0, 18, 17, 16].map((i, j) => P([sk[i][0] - (i === 2 ? .02 : i === 16 ? -.02 : 0), sk[i][1] + [.0, .045, .07, .05, .045, .02][j]], z[i]));
  return s + fillP(curve(h.concat(h2), [0, 3, 5, 6, 8, 11]), col, .55);
}
function eye(e, side, C, X, q) {
  const [cx, cy, w, h, tl, pr] = e, { Pf, k } = q, B = q.blink, up = h * .56 * X.open + h * .06, lo = h * .44 * (1 - X.low), c = (u, v) => [cx + side * u * w, cy + v], base = (u) => -tl * u;
  const U = [[-.5 + .06 * pr, .0], [-.36, -.62 - pr * .25], [-.1, -.98], [.16, -.95], [.36, -.55], [.5, 0]], L = [[.5, 0], [.3, .62], [.02, .98], [-.28, .82 + pr * .1], [-.5 + .06 * pr, .0]];
  const close = (u) => base(u) + lerp(lo * .62, -h * .42, X.hap) * (1 - 4 * u * u) + X.hap * h * .16;
  const Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * (X.hap ? 1 : .85))));
  let s = "";
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]), id = uid("e");
    s += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, mix(E.eyeW, M.skinL, .1)) + `<g clip-path="url(#${id})">`;
    s += fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .66))).map(Pf), [0, 5, 6, 11]), mix(M.skinS, E.eyeW, .45), .6);
    const ir = C.irisR * X.iris, ix = cx + q.look[0] * (w * .5 - ir * .55) * .9 - side * .004, iy = cy - h * .06 + q.look[1] * h * .27, sq = lerp(1, .55, pr);
    s += fillP(curve(blob(...Pf([ix, iy]), ir * k * sq, ir * k * 1.04, 3, .02, 12)), E.ink) + fillP(curve(blob(...Pf([ix, iy + ir * .06]), ir * .8 * k * sq, ir * .8 * k, 5, .03, 10)), E.iris) + fillP(curve(blob(...Pf([ix, iy - ir * .02]), ir * .5 * k * sq, ir * .52 * k, 7, .03, 10)), E.pupil);
    s += fillP(curve(blob(...Pf([ix - ir * .34 * q.s, iy - ir * .36]), .0125 * k, .0135 * k, 2, .08, 8)), E.glint) + `</g>`;
  }
  s += brush(Lo.map(Pf), [.005, .007, .008, .006, .004].map((v) => v * k), E.ink);
  const W = C.lash * k * (X.hap && B > .9 ? .9 : 1), e5 = Up[5];
  return s + brush([...Up.slice(0, 5), [e5[0], e5[1] - .003], c(.56, e5[1] - cy - .003 + .008 * B)].map(Pf), [.12, .6, .92, 1, .92, .6, .06].map((v) => v * W), E.ink);
}
function tearOf([cx, cy, w, h], side, v, Pf, k) {
  const wl = Math.min(1, v / .3), y0 = cy + h * .42;
  if (v <= .3) { const p = Pf([cx + side * w * .1, y0]), r = .02 * k * wl; return `<path d="M${R1(p[0] - r * 2.6)},${R1(p[1] - r * .9)}Q${R1(p[0])},${R1(p[1] + r * 1.7)} ${R1(p[0] + r * 2.6)},${R1(p[1] - r * .9)}Q${R1(p[0])},${R1(p[1] + r * .2)} ${R1(p[0] - r * 2.6)},${R1(p[1] - r * .9)}Z" fill="${E.iceHeartL}" opacity=".9"/>`; }
  const u = (v - .3) / .7, y = lerp(y0 + .03, .43, u * u * .6 + u * .4), x = cx + side * w * (.1 + .12 * u), r = .024 * (u > .85 ? (1 - u) / .15 : 1), q = (dx, dy) => Pf([x + dx * r, y + dy * r]);
  return brush([Pf([cx + side * w * .1, y0]), Pf([x - side * .004, (y + y0) / 2]), q(0, -1)], [.003, .008, .006].map((z) => z * k * (1 - u * .5)), E.iceHeartL, .55) + `<path d="${curve([q(0, -2.4), q(.75, -.4), q(.8, .6), q(0, 1.2), q(-.8, .6), q(-.75, -.4)], [0])}" fill="${E.iceHeartL}" stroke="${mix(M.skinS, E.ink, .3)}" stroke-width="${R1(.006 * k)}"/>`;
}
function brows([cx, cy, w], side, C, X, Pf, k, B) {
  const f = w / .215, b = C.brow, up = X.open > 1 ? (X.open - 1) * .05 : 0, sk2 = X.skew * (side < 0 ? .024 : -.012), p = ([x, y], l) => Pf([cx - side * x * f, cy + y - l - sk2 - up + B * .008]);
  const o = p(b.o, X.bo), m = p(b.m, (X.bi + X.bo) / 2 + X.ba), i = p([b.i[0] + X.kn, b.i[1]], X.bi), om = p([(b.o[0] + b.m[0]) / 2 - .004, (b.o[1] + b.m[1]) / 2 - .016], X.bo * .8 + X.ba * .6), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .006], X.bi * .7 + X.bo * .1 + X.ba * .6);
  return brush([o, om, m, mi, i], [.12, .7, 1, .95, .45].map((v) => v * b.w * k), E.ink);
}
function nose(p0, Pf, k, a, yaw, C) {
  let p = p0; if (a < 14) { const q = a / 35, z = C.nose[0].map((v, i) => [lerp(v[0], C.nose[1][i][0], q), lerp(v[1], C.nose[1][i][1], q)]), v = a / 14; p = z.map((r, i) => [lerp(r[0] * (yaw < 0 ? -1 : 1) , r[0], v), r[1]]); }
  const op = 1 - sm(60, 76, a), col = mix(M.lip, E.ink, .6);
  if (op <= .02) return a < 100 ? brush([[.395, .2], [.38, .188], [.366, .2]].map(Pf), [.004, .012, .004].map((v) => v * k), col) : "";
  return brush(p.map(Pf), [.004, .012, .017, .006].map((v) => v * k), col, op);
}
function mouth(m, X, talk, Pf, k, lw, girl) {
  const [cx, cy, wn, wf] = m, wide = X.mw * (1 - talk * .14 * (1 - X.mr)), mo = X.mo + talk * .052 * (1 - X.lau * .5), bow = X.ms * .036, N = 9, up = [], lo = [], ty = X.lau * -.045;
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, arc = 1 - u * u, y = cy + X.my + ty + bow * (arc * 2 - 1) * (bow > 0 ? 1 : .8), o = Math.sqrt(Math.max(0, arc)) * mo; up.push([x, y - o * (.42 + .2 * X.mr) * (1 - X.lau)]); lo.push([x, y + o * lerp(.75 - .1 * X.mr, 1.15, X.lau)]); }
  let s = "", th = .0175 * k;
  if (mo > .02 && !X.lau) s += fillP(curve([...lo.slice(1, -1), ...lo.slice(1, -1).reverse().map(([x, y], i) => [x, y + .024 * (1 - ((i - 3) / 4) ** 2)])].map(Pf), [0, 6, 7, 13]), M.lip, .4);
  if (mo > .004) { const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .5 ? [] : [0, N - 1]), id = uid("m"); s += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, E.mouthIn) + (mo > .02 ? `<g clip-path="url(#${id})">${fillP(curve(blob(...Pf([cx, cy + ty + mo * lerp(.8, 1.05, X.lau)]), Math.max(wn, .04) * wide * .72 * k, mo * lerp(.5, .42, X.lau) * k, 4, .06)), E.tongue)}</g>` : "") + line(D, lw * .66, E.ink); }
  else s += brush(up.map(Pf), [.25, .6, .85, 1, 1, 1, .85, .6, .25].map((v) => v * th), mix(E.ink, M.lip, .12));
  if (X.press > 0 && mo <= .004) s += brush([[-.4, .038], [0, .044], [.4, .038]].map(([u, d]) => Pf([cx + (u < 0 ? u * wn : u * wf) * wide, cy + X.my + d])), [.002, .008, .002].map((v) => v * k), M.skinS, .9 * X.press);
  return s;
}
// ---------- Josie's two short plaits: four fat strands and a brush end; they always hang DOWN, whatever the head does ----------
function motion(c) {
  if (!c.past) return () => 0; const memo = new Map();
  return (t) => { const q = Math.round(t * 1e4); if (!memo.has(q)) { const a = c.past(t - .05), b = c.past(t); memo.set(q, clamp((b.x - a.x) / .05 / c.k * -13 + ((b.roll ?? 0) - (a.roll ?? 0)) / .05 * .12, -38, 38)); } return memo.get(q); };
}
function plaits(c, o) {
  const { P, k, t, a, s } = c, by = Math.abs(o.bodyYaw ?? c.yaw), mv = motion(c), out = { back: "", front: "" }, hang = o.hang ?? 90;
  const N = keyed([[-.335, .32], [-.27, .4], [-.24, .36], [-.24, .36], [-.3, .33]], a), F = keyed([[.335, .32], [.27, .36], [.06, .36], [.18, .34], [.3, .33]], a), poly = (d) => fillP(d, M.hair) + line(d, c.lw * .75);
  for (const [r, i] of [[F, 1], [N, 0]]) {
    const n = 6, L = (o.plaitLen ?? .78) * k / n, ph = ((i === 1) === (s > 0) ? 1.3 : 0), dir = hang + (i ? -4 : 3) * s;
    const ch = chain(t, { root: () => P(r, -.02), aim: () => dir, bend: (q) => mv(q), len: Array(n).fill(L), wave: { amp: 2.4, hz: .333, phase: ph + (c.seed % 5) }, late: .035, damp: .42 });
    const sp = [[...P(r, -.02)]]; let [x, y] = sp[0]; for (let j = 0; j < n; j++) { const q = (ch[j].ang + 5 * Math.sin(j * 1.3 + ph)) * D2R; x += Math.cos(q) * L; y += Math.sin(q) * L; sp.push([x, y]); }
    let g = "";
    const T0 = (u) => { const q = Math.min(n - 1, Math.floor(u)), f = u - q, A = sp[q], B = sp[q + 1], an = Math.atan2(B[1] - A[1], B[0] - A[0]); return [lerp(A[0], B[0], f), lerp(A[1], B[1], f), an]; };
    const [ax, ay, aa] = T0(4.75), T = (m, v) => [ax + Math.cos(aa) * v * k - Math.sin(aa) * m * k, ay + Math.sin(aa) * v * k + Math.cos(aa) * m * k], w2 = Math.sin(t * 2.1 + i * 2) * .012;
    g += poly(curve([T(-.05, -.02), T(-.075, .06), T(-.04 + w2, .16), T(.005 + w2, .235), T(.05 + w2, .15), T(.072, .06), T(.05, -.02)], [0, 3, 6])) + brush([T(-.02, .02), T(-.025 + w2, .1), T(-.004 + w2, .17)], [0, .018 * k, 0], M.sheen);
    for (let j = 3; j >= 0; j--) {
      const [x1, y1, an] = T0(.35 + j * 1.18), W = [.092, .1, .094, .08][j] * k, H = .118 * k, z = j % 2 ? 1 : -1, Q = (m, v) => [x1 + Math.cos(an) * v * H - Math.sin(an) * m * W, y1 + Math.sin(an) * v * H + Math.cos(an) * m * W];
      g += poly(curve([Q(-z * .3, -.95), Q(-z * .95, -.45), Q(-z * 1.02, .25), Q(-z * .35, .95), Q(z * .55, .8), Q(z * 1.05, .1), Q(z * .8, -.65), Q(z * .2, -1)])) + brush([Q(z * .55, -.6), Q(z * .55, -.05), Q(-z * .05, .6)], [.003 * k, .024 * k, .003 * k], M.sheen);
    }
    g += poly(curve([T(-.055, -.045), T(.055, -.045), T(.058, .02), T(-.058, .02)], [0, 1, 2, 3])) + line(curve([T(-.045, -.012), T(.045, -.012)], [], false), .018 * k, M.sweD);
    out[i && by > 60 && by < 125 ? "back" : "front"] += g;
  }
  return out;
}
export const josieHead = (o) => head(o, JOSIE, true);
export const broHead = (o) => head(o, BRO, false);
