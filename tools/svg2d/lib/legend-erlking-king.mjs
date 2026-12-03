// Erlking folklore video: THE ERLKING (the king), code-drawn SVG, prefix EK. v2 painterly rebuild (T-K1, 3 Dec 2026).
// Typed from storyboards/series/legend/erlking/DESIGN-PEOPLE.md sections 0, 1, 8, 9 and the v4 addendum 10 (10.1 what to take from Sol's sheets,
// 10.2 poses B C D H, 10.3 own rigs). LOOK (Jonny 3 Dec, design-guide "The folklore look"): the La Lechuza / Night Marchers style, painted by a human hand:
// every big shape gets one hard shade crescent away from the moon, 2-3 tone patches inside, an inner moon-rim crescent and swelling ink (LK.paint);
// hair = 13 inked locks with strand lines + 16 loose single strands, all moving with t; robe folds = painted tone ribbons; the robe dissolves into the
// fog train in stepped tones (robe -> half -> fog, no alpha: the half-mist rule); the crown = 7 forked alder twigs with segmented gold catkins that
// swing; eyes glow (M.kEye) with a painted halo. ALL colours from LK.M (legend-erlking-look.mjs): the CALLER sets LK.mood(threat) first. COL below is
// the spec's reference table (kept for the API), not used for drawing. Deterministic: hash() seeds and t only. No lettering.
// The daughters / flower builder copies this construction (palette(), paint via LK.paint, lockSvg, tongueSvg, handSvg) into its own lib.
//
// USAGE   import * as EK from "./legend-erlking-king.mjs";  LK.mood(threat); EK.resetIds();   (once per svg; clip ids)
//   const r = EK.king({ x: 540, y: 1700, k: 3, yaw: 70, lean: 28, ... }, t);   r.svg (the figure), r.m (key points, screen px), r.parts { back, body, head } (layer split)
//   EK.hand({ x, y, k, pose, ... }) -> { svg, m }       EK.head({ x, y, k, ... }, t) -> { svg, m }      EK.crown({ x, y, k, night, t }) -> svg
//   EK.frame0(t) -> the king's state for shot 1 (v5 director fix: head up on the moon, near arm level over the boy, see frame0)   st.crownLite (k < 6): 6 long twigs
//   EK.coldAt(t, t0) -> 0..1 sweet -> cold over 6 frames from t0        EK.mistSeam(a, b, o) -> the king's seam wisps along a px segment
//   EK.handPoints(pose, wrist, ang, k, o) -> { tip, grip } px       EK.COL  EK.POSES  EK.resetIds
// UNITS  king / hand: 1 u = 1 cm, origin = the GROUND POINT under the figure (waist axis for the king), y down on screen; x, y px, k px per u (default 3).
//   yaw deg: 0 faces the camera, 40 = 3/4 facing screen-RIGHT (default), 90 side, 180 back, negative = facing left. His RIGHT side is near for yaw 0..180.
// KING st (defaults)   height 250 (crown 292-310), head 28, arms 52 + 56 + hand 30 = 138 (0.55 of him), constant length in every key
//   LEAN   lean deg torso tipped forward from the mist line (0; 28 when he leans to the boy) | crane 0..1 head out and DOWN (lean/28): head centre 33 u ahead and 2 u below the
//          shoulder points at 1, the neck stretches, the crown pitches 45 deg forward | tilt deg head roll (0; 12 "as to a small child") | headYaw deg turn of the head vs the body (0)
//   FACE   cold 0..1 (0 sweet: smile 0.4 closed, eyes half-lidded 0.8, lips part 2 u at most; 1 cold: flat, the mouth opens along the creases, lens 3 u, ONE row of 22 square
//          teeth, open 1.25, brows down 1.6 u, no blink, the eye glow shrinks to a hard cold point) | smile | open | brow -1..1 | talk 0..1 | blink 0..1 | look -1..1 | lookY
//          | below 0|1 (lit from BELOW by the fist: chin, lower lids, under the brow) | shade (+1 / -1 which side is in shadow; default = away from the moon)
//   NIGHT  night 0..1 (0 in 1-14; 0.3 at 31; 0.5 at 35; 1 from 39): catkins 8/6/3/0, twigs 40 -> 58 u with ice sheaths + 6 icicles, 3 root veins per temple, trim tarnishes, skin to cold
//   LIGHT  rim +1|-1 (moon on the screen-right / left side, default +1), rimW (1), halo 1|0 (the painted halo round head and hands). NEVER warm light on him.
//   HAIR   hairSway (1) | hairDrift u (5; the hair streams with the train) | hairEndDy u (6: to the waist) | flow (1: hair, sleeves, catkins and train drift slowly)
//   ARMS   armR / armL = { pose, w:[dx,dy,dz] world u from the shoulder | b:[xs,h,z] torso frame | px:[x,y] screen wrist px | tipPx:[x,y] fingertip px, pole "up"|"down"|"back"|"out",
//          roll deg, gripR (u), flip, holds, reach, touch }. pose: hang reach offer grip cover close rest (EK.POSES). The far arm is drawn behind the torso. Elbow ABOVE the
//          shoulder (the mantis fold) = pole "up", the default for every pose but hang. v4 (T-K2): the bell sleeve is ONE curve shoulder -> elbow -> cuff (12 u before the
//          wrist), 18 -> 34 u, its lower edge sagging up to 30 u under a level forearm (st.sleeveSag), flaring out on a hanging arm; wavy gold-trimmed hem, lining inside.
//   BODY   v4 (T-K2): ONE robe path round a spine curve (lean-tipped torso, skirt sweeping back) with widths 70 / 52 / 112 u, the trailing edge billowing with t;
//          6 broad fog lobes below the knees (st.lobes); ONE heavy ink underlay round the whole figure (st.inkW u, 2.6). Output is LK.compact-ed (weight only).
//   TRAIN  trainLen u (420; 300-600; the longest lobe) | flow (1) | bands 0..1 (shot 35: the solid zone parts into 5 horizontal fog bands, the face stays whole; 38 backwards) | bandsDx u
//   m  { head, chin, crownTip, shR, shL, elbowR, elbowL, wristR, wristL, tipR, tipL, gripR, gripL, hem, ground, waist, k } in px.
// HAND pose (EK.hand / inside the king): reach (blade of four, thumb under) | offer (palm up, cupped) | grip (lobes round a forearm of radius gripR, overlap the thumb by 6) | cover (palm on
//   the brow, fingers down) | close (round the flower) | rest (palm on the back of the fist, lobes draped). Palm 11 x 7, lobes 19 / 21 / 19 / 15 (2.6 -> 1.2, one soft hook at 60 %,
//   last 5 u = the frost tone), thumb 13 set low; no knuckles, nails, creases; tips side by side. Origin = the wrist, fingers up (-y); EK.hand takes x, y = wrist px, ang deg, k.
//   Every hand calls logHand once, every arm logArm once (own units = px, k 1).
import { hash, INK } from "./legend.mjs";
import * as LK from "./legend-erlking-look.mjs";
import * as EKP from "./legend-erlking-puppet.mjs";   // look "trace": the cut-out puppet from Sol's traced parts (Jonny 3 Dec)
import { logArm, logHand, logHead, attachedNeck, neckPoints } from "./limbs.mjs";

const D = Math.PI / 180, TAU = Math.PI * 2;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const F = (v) => Math.round(v * 100) / 100;
const pt = (p) => `${F(p[0])},${F(p[1])}`;
const poly = (pts, close = true) => "M" + pts.map(pt).join("L") + (close ? "Z" : "");
const hh = (i) => hash(i * 1.0);
const mix = (a, b, u) => LK.mix(a, b, cl(u));
const v2 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1]], add: (a, b) => [a[0] + b[0], a[1] + b[1]], mul: (a, s) => [a[0] * s, a[1] * s], len: (a) => Math.hypot(a[0], a[1]), nrm: (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; } };
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: (a) => Math.hypot(a[0], a[1], a[2]), cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
const nrm3 = (a) => { const l = v3.len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// the spec's reference colours (DESIGN-PEOPLE section 1); drawing takes LK.M through palette()
export const COL = {
  sweet: { skin: "#e6eef5", shade: "#a9bfe0", hollow: "#c9b8e0", hair: "#f2f6fb", hairS: "#b7c6e6", mantle: "#dfe8f6", mantleS: "#8fa6d8", trim: "#e8c15a", twig: "#4a3a44", iris: "#e9f7ff", ring: "#6fa8d8", lips: "#9a6f96" },
  cold: { skin: "#b9cadb", shade: "#63799f", hollow: "#4f5f86", hair: "#dfe6f2", hairS: "#8f9fc4", mantle: "#c5d2ea", mantleS: "#6f86c0", trim: "#7f8a8c", twig: "#2f2430", iris: "#f4fbff", ring: "#3f6fa8", lips: "#3f3a5c" },
  lining: "#3a2f7a", lit: "#b9cdf0", catkin: "#b08a4a", cone: "#2f2430", leaf: "#5a4a3a", pupil: "#0b0710", glint: "#ffffff", glow: "#bfe9ff", halo: "#cfe6ff", mouth: "#120a1c", teeth: "#e6edf2", ice: "#dff3ff", iceS: "#9db0d8",
  fog: ["#e9eef5", "#c5d2ea", "#9db0d8"], rim: "#bfe9ff",
  d: { skin: "#c9d6cf", skinS: "#8fa5a8", whip: "#aab58a", whipS: "#6f7f6a", leaf: "#cfd8a8", shift: "#dfe8ec", shiftS: "#9db0cc", streak: "#5a4a52", bark: "#8f8794", barkS: "#6a5a5e", barkD: "#40343f", moss: "#5c6648", rim: "#cfe6ff", knot: "#14101f", glint: "#dff3ff" },
  f: { petal: "#f4fbff", petalS: "#c5d2ea", centre: "#ffffff", halo: "#bfe9ff", twig: "#4a3a44", cone: "#2f2430", froz: "#cfe6ff", edge: "#ffffff", needle: "#f4fbff" },
};
let UID = 0;
export function resetIds() { UID = 0; }
const nid = () => `ek${UID++}`;
const paint = (pts, o) => LK.paint(pts, { id: nid(), ...o });
const clipG = (d, inner) => { const id = nid(); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const bbox = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };

// ================================================================ geometry helpers
function smoothD(pts, closed = true, ten = 0.5) {
  const n = pts.length; if (n < 3) return poly(pts, closed);
  const P = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${pt(pts[0])}`; const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2); d += `C${pt([p1[0] + (p2[0] - p0[0]) * ten / 3, p1[1] + (p2[1] - p0[1]) * ten / 3])} ${pt([p2[0] - (p3[0] - p1[0]) * ten / 3, p2[1] - (p3[1] - p1[1]) * ten / 3])} ${pt(p2)}`; }
  return d + (closed ? "Z" : "");
}
function hull2(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  if (p.length < 3) return p;
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// a tapered ribbon round a centreline (pts) with full widths ws (array or fn of s 0..1); round caps -> polygon
function ribbon(pts, ws, cap = 1) {
  const n = pts.length, W = typeof ws === "function" ? (i) => ws(i / (n - 1)) : (i) => ws[Math.min(ws.length - 1, i)];
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], t = v2.nrm([b[0] - a[0], b[1] - a[1]]), nx = -t[1], ny = t[0], w = W(i) / 2;
    L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  const out = L.slice();
  if (cap) { const e = pts[n - 1], t = v2.nrm([e[0] - pts[n - 2][0], e[1] - pts[n - 2][1]]), w = W(n - 1) / 2, a0 = Math.atan2(t[1], t[0]); for (let j = 1; j < 5; j++) { const a = a0 + Math.PI / 2 - (j / 5) * Math.PI; out.push([e[0] + Math.cos(a) * w, e[1] + Math.sin(a) * w]); } }
  return out.concat(R.reverse());
}
// bent finger / twig centreline: start p0, heading th0 (rad from UP, clockwise +), length Lg, total turn a1 over the first 60 %, a2 over the last 40 %
function bent(p0, th0, Lg, a1, a2, N = 9) {
  const pts = [p0.slice()]; let th = th0, x = p0[0], y = p0[1]; const ds = Lg / N;
  for (let i = 1; i <= N; i++) { const s = (i - 0.5) / N; th = th0 + (s <= 0.6 ? a1 * (s / 0.6) : a1 + a2 * ((s - 0.6) / 0.4)); x += Math.sin(th) * ds; y -= Math.cos(th) * ds; pts.push([x, y]); }
  return pts;
}
const strokeP = (d, w, col, ex = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${F(w)}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
// a brush stroke (filled, swelling) along points
const brush = (pts, w0, w1, col, swell = 0, seed = 1, ex = "") => `<path d="${LK.taper(pts, w0, w1, swell, seed)}" fill="${col}" ${ex}/>`;
const sampleQ = (a, c, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]; });
// a small lozenge (never a perfect circle): centre, rx, ry, rotation deg
const lozD = (x, y, rx, ry, rot = 0) => { const a = rot * D, c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + u * c - v * s, y + u * s + v * c]; const p = [P(-rx, 0), P(0, -ry), P(rx, 0), P(0, ry)]; return `M${pt(p[0])}Q${pt(P(-rx * 0.9, -ry * 0.95))} ${pt(p[1])}Q${pt(P(rx * 0.9, -ry * 0.95))} ${pt(p[2])}Q${pt(P(rx * 0.9, ry * 0.95))} ${pt(p[3])}Q${pt(P(-rx * 0.9, ry * 0.95))} ${pt(p[0])}Z`; };

// ================================================================ palette (from LK.M: the caller's mood)
function palette(st = {}) {
  const M = LK.M, cold = cl(st.cold ?? 0), night = cl(st.night ?? 0), p = Math.max(cold, night);
  const skin = mix(M.kSkin, M.kSkinS, 0.16 * p), skinS = mix(M.kSkinS, M.fogS, 0.3 * p), tarn = mix(M.kRobeS, M.kRobe, 0.45), gold = mix(M.kGold, tarn, 0.8 * night);
  return { cold, night, p, skin, skinS, skinL: mix(M.kSkin, M.kHair, 0.7), hollow: mix(skinS, INK, 0.32 + 0.2 * p),
    hair: M.kHair, hairS: mix(M.kHair, M.kSkinS, 0.45), hairD: mix(M.kSkinS, INK, 0.25),
    robe: mix(M.kRobe, M.kRobeS, 0.3 + 0.08 * p), robeS: M.kRobeS, robeD: mix(M.kRobeS, INK, 0.4), robeL: M.kRobe,
    lining: mix(M.kRobeS, INK, 0.58), liningL: mix(M.kRobeS, INK, 0.3), gold, goldS: mix(gold, INK, 0.45), goldL: mix(gold, M.kHair, 0.55),
    twig: mix(M.kTwig, INK, 0.2 * night), twigL: mix(M.kTwig, M.kSkin, 0.5), catkin: night < 0.2 ? M.kGold : night < 0.5 ? mix(M.kGold, M.frost, 0.7) : mix(M.kTwig, INK, 0.2), catkinS: night < 0.5 ? mix(M.kGold, M.kTwig, 0.6) : mix(M.kTwig, INK, 0.5),
    eye: M.kEye, eyeL: mix(M.kEye, M.kHair, 0.7), eyeD: mix(M.kEye, INK, 0.6),
    lips: mix(M.kRobeS, INK, 0.25 * cold), mouth: INK, teeth: M.kHair, gum: M.kTwig, barkL: M.barkL, flowerL: M.flowerL, frost: M.frost,
    ice: M.frost, iceS: mix(M.frost, M.kRobeS, 0.5), rim: mix(M.kHair, M.kEye, 0.5), halo: mix(M.kEye, M.kHair, 0.35),
    fogL: M.fogL, fog: M.fog, fogS: M.fogS };
}

// ================================================================ THE HAND (long, simple)
// pose table: curl a1 / a2 (rad, first 60 % / last 40 %), spread (1 = side by side, lower = overlapped band), thumb { th rad from up, a1, a2 } mir -1 flips the curl side (palm up)
export const POSES = {
  reach: { a1: 0.1, a2: 0.34, spread: 1, thumb: { th: 1.05, a1: 0.2, a2: 0.4 }, mir: 1, roll: 0, pole: "up" },
  offer: { a1: 0.55, a2: 1.05, spread: 0.7, thumb: { th: 0.75, a1: 0.5, a2: 0.5 }, mir: -1, roll: 8, pole: "up" },
  grip: { a1: 0.12, a2: 1.5, spread: 0.85, thumb: { th: 0.95, a1: 0.1, a2: 0.2 }, mir: 1, roll: 0, pole: "up", over: 6 },
  cover: { a1: 0.04, a2: 0.22, spread: 1, thumb: { th: 0.7, a1: 0.1, a2: 0.2 }, mir: 1, roll: 0, pole: "up" },
  close: { a1: 1.05, a2: 1.5, spread: 0.5, thumb: { th: 0.55, a1: 0.8, a2: 0.7 }, mir: -1, roll: 8, pole: "up" },
  rest: { a1: 0.18, a2: 1.0, spread: 0.9, thumb: { th: 1.0, a1: 0.1, a2: 0.4 }, mir: 1, roll: 0, pole: "up" },
  hang: { a1: 0.22, a2: 0.5, spread: 0.9, thumb: { th: 0.8, a1: 0.2, a2: 0.3 }, mir: 1, roll: 0, pole: "back" },
};
const LOBES = [19, 21, 19, 15];
// handShape: wrist at 0,0, fingers up. o { pose, gripR, lobes (default king), thumbL, w0 / w1 (lobe width root / tip), pitch, lobeK, flip, mir }
function handShape(o = {}) {
  const P = o.P ?? POSES[o.pose ?? "reach"] ?? POSES.reach, mir = (o.mir ?? P.mir) * (o.flip ?? 1), lobes = o.lobes ?? LOBES, nl = lobes.length, gr = o.gripR ?? 4;
  const sp = P.spread, shapes = [];   // shapes: { pts, kind, cl, Lg, tipFrom }
  const palmL = o.palmL ?? 8.5, pw = o.palmW ?? 6.2, pr = o.palmRoot ?? 7.4;
  const palm = [[-1.9, 0.4], [-pw * 0.52, -palmL * 0.3], [-pw * 0.54, -palmL * 0.72], [-pw * 0.34, -palmL - 0.7], [pw * 0.3, -palmL - 0.7], [pw * 0.52, -palmL * 0.75], [pw * 0.5, -palmL * 0.32], [1.9, 0.4]].map((p) => [p[0] * mir, p[1]]);
  shapes.push({ pts: palm, kind: "palm" });
  const fing = [];
  let a1 = P.a1, a2 = P.a2;
  if (o.pose === "grip") { const R = gr + 1.3; a1 = Math.max(0.12, 2 * Math.asin(cl((o.gripSpan ?? 8) / 2 / R, 0, 0.99)) * 0.1); a2 = 1.45; }
  for (let i = 0; i < nl; i++) {
    const x0 = (((nl - 1) / 2) - i) * (o.pitch ?? 1.9) * sp, th0 = o.fan != null ? -(((nl - 1) / 2) - i) / (nl - 1) * o.fan : -(((nl - 1) / 2) - i) * 0.02 * sp, Lg = lobes[i] * (o.lobeK ?? 1), c = 1 + 0.12 * i / (nl - 1);   // the little one curls more
    const pts = bent([x0 * mir, -pr], th0 * mir, Lg, a1 * c * mir, a2 * c * mir, 9);
    fing.push({ pts, Lg, i });
    const tl = (s) => lerp(o.w0 ?? 2.5, o.w1 ?? 1.2, s ** 0.85) * (o.knuck ? 1 + (o.knuck - 1) * Math.exp(-(((s - 0.55) / 0.08) ** 2)) : 1 + 0.08 * Math.sin(s * Math.PI));
    shapes.push({ pts: ribbon(pts, tl), kind: "lobe", cl: pts, Lg, tipFrom: Lg - 5, w: tl });
  }
  const thL = o.thumbL ?? 13, tp = P.thumb, tpts = bent([(pw * 0.42 + 0.2) * mir, -2.6], tp.th * mir, thL, tp.a1 * mir, tp.a2 * mir, 7), tw = (s) => lerp(3.4, 1.5, s);
  shapes.push({ pts: ribbon(tpts, tw), kind: "thumb", cl: tpts, Lg: thL, tipFrom: thL - 4, w: tw });
  const tips = fing.map((f) => f.pts[f.pts.length - 1]);
  const far = fing.reduce((a, f) => { const e = f.pts[f.pts.length - 1]; return Math.hypot(e[0], e[1]) > a.d ? { d: Math.hypot(e[0], e[1]), p: e } : a; }, { d: 0, p: [0, -20] }).p;
  const grip = o.pose === "close" ? [4.5 * mir * -1, -18] : o.pose === "grip" ? [gr * mir + 1, -pr - 2] : [0, -pr - 3];
  return { shapes, tip: [far[0], far[1]], grip, tips, mir, pose: o.pose ?? "reach" };
}
// draw the hand in the wrist frame (u). Swelling ink round the union, the moon edge lit, each lobe its own shade crescent (away from the moon: lx, ly =
// the moon direction in the hand frame), the last 5 u of every lobe the frost tone, each lobe's edge a thin split line over the one before (side by side).
function handSvg(h, o, pal) {
  const skin = o.skin ?? pal.skin, skinS = o.skinS ?? pal.skinS, iw = 0.6 * (o.ink ?? 1), lx = o.lx ?? 0.94, ly = o.ly ?? -0.33, tipCol = o.tipCol ?? mix(skinS, pal.eye, 0.3);
  const Dd = (sh) => smoothD(sh.pts, true, sh.kind === "palm" ? 0.55 : 0.32);
  let s = h.shapes.map((sh, i) => LK.ink(Dd(sh), iw * 2.3, 40 + i, 0.1)).join("") + h.shapes.map((sh) => `<path d="${Dd(sh)}" fill="${INK}"/>`).join("");
  if (o.rim) s += h.shapes.map((sh) => `<path d="${Dd(sh)}" transform="translate(${F(lx * 0.5)} ${F(ly * 0.5)})" fill="${o.rimCol ?? pal.rim}"/>`).join("");
  const order = [...h.shapes.map((_, i) => i).filter((i) => i > 0 && h.shapes[i].kind === "lobe"), 0, ...h.shapes.map((_, i) => i).filter((i) => h.shapes[i].kind === "thumb")];
  for (const i of order) {
    const sh = h.shapes[i], d = Dd(sh), off = sh.kind === "palm" ? 2.2 : 0.9;
    let inner = `<path d="${d}" transform="translate(${F(lx * off)} ${F(ly * off)})" fill="${skin}"/>`;
    if (sh.cl) { const n = sh.cl.length, k0 = Math.max(1, Math.floor(n * (sh.tipFrom / sh.Lg))); inner += `<path d="${poly(ribbon(sh.cl.slice(k0 - 1), (u) => 3.4))}" fill="${tipCol}"/>`; inner += brush(sh.cl.slice(1, Math.floor(n * 0.7)).map((p) => [p[0] + lx * 0.5, p[1] + ly * 0.5]), 0.5, 0.15, pal.skinL, 0.2, i, `opacity="0.8"`); }
    else inner += LK.patches(bbox(sh.pts), [pal.skinL, skinS], 70 + i, 2, 0.35);
    s += `<path d="${d}" fill="${skinS}"/>` + clipG(d, inner);
    if (sh.kind !== "palm") s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${F(iw * 0.6)}" stroke-linejoin="round" opacity="0.85"/>`;
  }
  if (o.claws !== 0 && h.pose !== "offer") s += clawsSvg(h, pal);   // fix 2: offer hides the claws
  return s;
}
// fix 2: every lobe and the thumb ends in a hooked claw (hook 50 deg toward the curl, point 0.4 u): 4 u kSkinS at night 0 -> 8 u kTwig with a barkL edge and an ice sheath at night 1
function clawsSvg(h, pal) {
  const nt = pal.night, L = lerp(4, 8, nt), col = mix(pal.skinS, pal.twig, sm(nt)), edge = mix(INK, pal.barkL, sm(nt)); let s = "";
  for (const sh of h.shapes) {
    if (!sh.cl) continue; const c = sh.cl, n = c.length, e = c[n - 1], d0 = v2.nrm(v2.sub(e, c[n - 2])), dA = v2.nrm(v2.sub(c[Math.floor(n / 2)], c[0])), turn = Math.sign(dA[0] * d0[1] - dA[1] * d0[0]) || h.mir;
    const pts = [[e[0] - d0[0] * 0.6, e[1] - d0[1] * 0.6]]; let a = Math.atan2(d0[1], d0[0]), p = e; pts.push(e); for (let j = 1; j <= 6; j++) { a += turn * (50 * D) / 6; p = [p[0] + Math.cos(a) * L / 6, p[1] + Math.sin(a) * L / 6]; pts.push(p); }
    const w0 = sh.w ? sh.w(1) * 0.95 : 1.1;
    if (nt > 0.6) s += `<path d="${LK.taper(pts, w0 + 0.7, 0.8, 0.1, 8)}" fill="${pal.ice}" opacity="${F(0.5 + 0.5 * sm((nt - 0.6) / 0.4))}"/>`;
    s += `<path d="${LK.taper(pts, w0, 0.4, 0.1, 7)}" fill="${col}" stroke="${edge}" stroke-width="0.25"/>`;
  }
  return s;
}
const moonLocal = (ang, side = 1) => { const a = -ang * D, x = side * 0.94, y = -0.33; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
// the public hand: x, y = wrist px, ang deg (0 = fingers up), k px per u
export function hand(o = {}) {
  if (o.look === "sol") return solHandPublic(o);
  const k = o.k ?? 10, pal = o.pal ?? palette(o), ang = o.ang ?? 0, h = handShape({ ...o }), [lx, ly] = moonLocal(ang, o.side ?? 1);
  const a = ang * D, at = (p) => [o.x + (p[0] * Math.cos(a) - p[1] * Math.sin(a)) * k, o.y + (p[0] * Math.sin(a) + p[1] * Math.cos(a)) * k];
  const c = at([0, -14]), halo = o.halo === 0 ? "" : LK.lightBlobs(c[0], c[1], [15 * k, 10 * k], pal.halo, [0.06, 0.07], 13, 1);
  const svg = halo + `<g transform="translate(${F(o.x)} ${F(o.y)}) rotate(${F(ang)}) scale(${F(k)})">${handSvg(h, { rim: 1, ...o, lx, ly }, pal)}</g>`;
  const m = { wrist: [o.x, o.y], tip: at(h.tip), grip: at(h.grip) };
  if (o.owner) logHand({ owner: o.owner, wrist: m.wrist, tip: m.tip, grip: m.grip, pose: o.pose ?? "reach", k: 1, o: [0, 0], headH: 28 * k, arm: o.arm ?? true, cover: o.cover });
  return { svg, m };
}
export function handPoints(pose, wrist, ang = 0, k = 10, o = {}) { const h = handShape({ ...o, pose }), a = ang * D, at = (p) => [wrist[0] + (p[0] * Math.cos(a) - p[1] * Math.sin(a)) * k, wrist[1] + (p[0] * Math.sin(a) + p[1] * Math.cos(a)) * k]; return { tip: at(h.tip), grip: at(h.grip) }; }

// ================================================================ THE HEAD (long narrow face, crown, hair)
// head-local 3D: x screen-right at yaw 0, y DOWN, z toward the face front. Level table: y, half-width w, front depth zf, back depth zb (v2: the chin narrower, pointed)
const LV = [[-14, 0.2, 0.3, 0.3], [-12.8, 4.6, 4.2, 4.6], [-10, 7.8, 7.6, 8.6], [-5, 9.0, 9.6, 10.2], [-1, 9.3, 8.0, 10.2], [2.5, 8.4, 7.4, 9.4], [6, 7.4, 6.8, 8.0], [9, 5.9, 6.2, 6.0], [11.5, 3.6, 5.4, 3.6], [13.2, 1.7, 4.4, 1.8], [14, 0.45, 2.4, 0.8]];
const lvAt = (y) => { y = cl(y, -14, 14); let i = 0; while (i < LV.length - 2 && LV[i + 1][0] < y) i++; const a = LV[i], b = LV[i + 1], u = (y - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; };
function headFrame(o) {
  const yw = (o.yaw ?? 0) * D, cy = Math.cos(yw), sy = Math.sin(yw), pit = (o.pitch ?? 0) * D, cp = Math.cos(pit), sp = Math.sin(pit);
  const T = (x, y, z) => { const y2 = y * cp - z * sp, z2 = y * sp + z * cp; return [x * cy + z2 * sy, y2, -x * sy + z2 * cy]; };   // pitch (nod forward = +) then yaw, orthographic
  const surf = (x, y) => { const [w, zf] = lvAt(y); return zf * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)); };
  const fp = (x, y, lift = 0) => { const z = surf(x, y) + lift, [sx, sy2, dp] = T(x, y, z), [w, zf] = lvAt(y), n = T(x / (w * w), 0, z / (zf * zf)); return { p: [sx, sy2], vis: n[2] > 0.03, vis0: n[2] > -0.001, dp, dp0: n[2] }; };
  return { T, fp, cy, sy, yw };
}
function headOutline(F_) {
  const pts = [];
  for (let l = 0; l < LV.length; l++) for (let j = 0; j < 20; j++) {
    const th = (j / 20) * TAU, [, w, zf, zb] = [0, ...lvAt(LV[l][0])], x = Math.cos(th) * w, z = Math.sin(th) * (Math.sin(th) > 0 ? zf : zb), q = F_.T(x, LV[l][0], z); pts.push([q[0], q[1]]);
  }
  { const nz = lvAt(4.6)[1] + 2.6, cz = lvAt(12.6)[1] + 0.3; for (const q of [F_.T(0, 4.6, nz), F_.T(0, 12.6, cz), F_.T(0, -6.2, lvAt(-6.2)[1] + 0.5)]) pts.push([q[0], q[1]]); }   // nose tip, chin point, brow ridge: the profile
  return hull2(pts);
}
function resampleHull(h, n) {
  const cum = [0]; for (let i = 1; i <= h.length; i++) cum.push(cum[i - 1] + Math.hypot(h[i % h.length][0] - h[i - 1][0], h[i % h.length][1] - h[i - 1][1]));
  const tot = cum[h.length], out = []; let j = 0;
  for (let i = 0; i < n; i++) { const d = (tot * i) / n; while (cum[j + 1] < d) j++; const a = h[j], b = h[(j + 1) % h.length], u = (d - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); }
  return out;
}
// a shape on the face surface (ellipse sampled and projected) -> { pts, vis }
function faceShape(F_, cx, cy, rx, ry, n = 16, seed = 0) {
  const pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, r = 1 + (hh(seed + i) - 0.5) * 0.12; pts.push(F_.fp(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r).p); }
  return { pts, vis: F_.fp(cx, cy).vis };
}
const fl = (F_, pts, lift = 0.2) => pts.map(([x, y]) => F_.fp(x, y, lift).p);

// ---- EK.crown: 7 bare alder twigs growing out of the hair at brow and temples, each forked twice, with a twiglet; 8 segmented gold catkins that swing (t),
//      5 woody cones, 2 last leaves (night 0); night: the twigs grow 40 -> 58 u, ice sheaths and icicles, the catkins drop. returns { back, front } (depth split)
const TW = [[-8.2, -3, 40, -0.62, 0.25], [-5.4, 1.8, 27, -0.38, -0.3], [-2.6, -1.2, 33, -0.12, 0.35], [0.4, 2.6, 22, 0.1, -0.25], [3.4, -2, 36, 0.3, 0.2], [6.0, 1.0, 25, 0.48, -0.3], [8.6, -3.4, 31, 0.66, 0.12]];
function crownParts(F_, pal, o) {
  const night = cl(o.night ?? 0), grow = lerp(1, 58 / 40, night), side = o.side ?? 1, back = [], front = [], t = o.t ?? 0, seeds = o.seed ?? 0;
  const iceW = night > 0.45 ? sm((night - 0.45) / 0.4) : 0;
  const nCat = night < 0.15 ? 8 : night < 0.4 ? 6 : night < 0.85 ? 3 : 0, anc = [];
  const proj = (p3) => { const q = F_.T(p3[0], p3[1], p3[2]); return { p: [q[0], q[1]], dp: q[2] }; };
  const lite = o.lite ? 1 : 0;
  TW.forEach(([rx, rz, L0, ax, az], i) => {
    if (lite && i === 3) return;   // lite crown (frame scale): 6 twigs, longer and thicker, one fork each, no twiglets
    const Lg = L0 * grow * (lite ? 1.22 : 1) * (1 + (hh(i + seeds * 7) - 0.5) * 0.06), root = [rx, -11.2 - Math.abs(rx) * 0.12, rz];
    const dir0 = (a, b) => nrm3([Math.sin(a), -Math.cos(a) * Math.cos(b), Math.sin(b)]);
    const stem = [root]; let p = root.slice(); const nseg = 8;
    for (let s = 1; s <= nseg; s++) { const u = s / nseg, a = ax * (1 + u * 0.6) + Math.sin(u * 3 + i) * 0.12, b = az * 1.8 * (1 + u * 0.4) + Math.cos(u * 2.2 + i) * 0.1, d = dir0(a, b); p = v3.add(p, v3.mul(d, Lg / nseg)); stem.push(p); }
    const branches = [];
    const growBr = (base, d0, da, bl, nS) => { const br = [base]; let q = base.slice(); const a2 = Math.atan2(d0[0], -d0[1]) + da; for (let s = 1; s <= nS; s++) { const u = s / nS, a = a2 + u * 0.3 * Math.sign(da); q = v3.add(q, [Math.sin(a) * Lg * bl / nS, -Math.cos(a) * Lg * bl / nS, d0[2] * Lg * bl / nS + Math.sin(i + s) * 0.15]); br.push(q); } return br; };
    [[0.42, 0.7 * (i % 2 ? 1 : -1), 0.46], [0.68, -0.8 * (i % 2 ? 1 : -1), 0.34]].forEach(([at, da, bl], j) => {
      if (j === 1 && (lite || i % 3 === 0)) return; const k0 = Math.round(at * nseg), base = stem[k0], d0 = nrm3(v3.sub(stem[k0 + 1], stem[k0]));
      const br = growBr(base, d0, da, bl, 5); branches.push({ pts: br, w: lite ? 1.4 : 0.85 }); if (lite) return;
      const d1 = nrm3(v3.sub(br[4], br[3])); branches.push({ pts: growBr(br[3], d1, -da * 0.8, bl * 0.42, 3), w: 0.5 });   // the twiglet
    });
    const dpAvg = proj(stem[Math.floor(nseg / 2)]).dp, bucket = dpAvg < 0.1 ? back : front;
    const draw = (pts3, w0, sd) => {
      const pp = pts3.map((q) => proj(q).p), d = LK.taper(pp, w0, w0 * 0.1, w0 * 0.2, sd); let s = "";
      if (iceW) s += `<path d="${LK.taper(pp, w0 + 1.3, 0.9, 0.4, sd + 3)}" fill="${pal.ice}" opacity="${F(0.6 + iceW * 0.4)}"/>`;
      s += LK.ink(d, 0.22, sd, 0.06) + `<path d="${d}" fill="${pal.twig}"/>` + brush(pp.slice(0, Math.ceil(pp.length * 0.8)).map((q) => [q[0] + side * w0 * 0.22, q[1] - 0.12]), w0 * 0.2, 0.05, pal.twigL, 0, sd, `opacity="0.8"`);
      return s;
    };
    let s = ""; branches.slice().reverse().forEach((b, j) => { s += draw(b.pts, b.w, 300 + i * 10 + j); }); s += draw(stem, lite ? 2.2 : 1.35, 200 + i);
    // buds at the forks: small dark knobs with a lit tick
    [5, 7].forEach((q) => anc.push(proj(stem[q]).p)); branches.forEach((b) => { if (b.w > 0.6) { anc.push(proj(b.pts[3]).p); anc.push(proj(b.pts[5]).p); } });
    bucket.push(s);
    if (iceW && i < 6) { const L = lerp(3, 9, night) * (0.7 + hh(i * 3) * 0.6), q = proj(stem[Math.floor(nseg * 0.78)]).p; bucket.push(`<path d="M${pt([q[0] - 0.9, q[1]])}Q${pt([q[0] - 0.3, q[1] + L * 0.5])} ${pt([q[0] + 0.1, q[1] + L])}Q${pt([q[0] + 0.4, q[1] + L * 0.5])} ${pt([q[0] + 0.9, q[1]])}Z" fill="${pal.ice}" stroke="${pal.iceS}" stroke-width="0.3"/>`); }
  });
  // catkins: a thread, then 7 scales tapering, gold with a darker belly, swinging slowly (t); cones: woody ovals with scale ticks; leaves: 2 last alder leaves
  const cat = [], A = anc.length, pick = (i, m) => anc[(i * m + 1) % A];
  for (let i = 0; i < nCat; i++) {
    const [x, y] = pick(i, 5), sw = Math.sin(t * TAU * 0.35 * (o.flow ?? 1) + i * 1.7) * 9 + (hh(i + 40) - 0.5) * 10, L = 4.8 + hh(i + 50) * 1.2;
    let g = strokeP(`M${pt([0, 0])}L${pt([0, 1.2])}`, 0.35, pal.twig);
    const cp = Array.from({ length: 7 }, (_, q) => [Math.sin(q / 6 * 2.2) * 0.3, 1.1 + q / 6 * L]), cd = LK.taper(cp, 1.55, 0.55, 0.35, i + 600);
    g += `<path d="${cd}" fill="${pal.catkin}" stroke="${INK}" stroke-width="0.18"/>` + clipG(cd, brush(cp.map((p) => [p[0] - 0.55, p[1]]), 0.7, 0.3, pal.catkinS, 0, i + 610) + [0.25, 0.45, 0.65, 0.82].map((v) => { const y0 = 1.1 + v * L; return strokeP(`M${pt([-0.8, y0 - 0.2])}Q${pt([0, y0 + 0.35])} ${pt([0.8, y0 - 0.2])}`, 0.16, pal.catkinS); }).join("") + brush(cp.slice(0, 5).map((p) => [p[0] + 0.35, p[1]]), 0.3, 0.1, pal.goldL, 0, i + 620));
    cat.push(`<g transform="translate(${F(x)} ${F(y)}) rotate(${F(sw)})${lite ? " scale(1.45)" : ""}">${g}</g>`);
  }
  const cone = []; for (let i = 0; i < 5; i++) { const [x, y] = pick(i, 3), c = mix(pal.twig, pal.catkinS, 0.35); cone.push(`<path d="${lozD(x, y + 1.1, 1.0, 1.4, 10)}" fill="${c}" stroke="${INK}" stroke-width="0.2"/>` + strokeP(`M${pt([x - 0.6, y + 0.8])}l1.1,0.3M${pt([x - 0.6, y + 1.5])}l1.1,0.3`, 0.18, pal.twigL)); }
  const leaf = night < 0.12 ? [0, 1].map((i) => { const [x, y] = pick(i + 7, 4), lc = mix(pal.catkinS, pal.twig, 0.25), r = (i ? 25 : -35) + Math.sin(t * TAU * 0.3 + i) * 6; return `<g transform="translate(${F(x)} ${F(y)}) rotate(${F(r)})"><path d="M0,0Q1.9,0.9 1.9,2.9Q1.6,4.3 0.5,4.6L0,4.1L-0.5,4.6Q-1.7,4.3 -1.9,2.9Q-1.9,0.9 0,0Z" fill="${lc}" stroke="${INK}" stroke-width="0.22"/>${strokeP("M0,0.3L0,4", 0.16, pal.goldS)}</g>`; }) : [];
  return { back: back.join(""), front: front.join("") + cone.join("") + leaf.join("") + cat.join("") };
}
export function crown(o = {}) { const pal = palette({ night: o.night ?? 0, cold: o.cold ?? 0 }), F_ = headFrame({ yaw: o.yaw ?? 0, pitch: o.pitch ?? 0 }), c = crownParts(F_, pal, o), k = o.k ?? 10; return `<g transform="translate(${F(o.x ?? 0)} ${F(o.y ?? 0)}) scale(${F(k)})">${c.back}${c.front}</g>`; }

// ---- the face, local u (origin = head centre). st: yaw (absolute), pitch, tilt, cold, night, smile, open, brow, talk, blink, look, lookY, below, shade, rim
function headLocal(st, pal, t = 0) {
  const yaw = st.hyaw ?? st.yaw ?? 0, F_ = headFrame({ yaw, pitch: st.pitch ?? 0 }), cold = pal.cold, side = st.rim ?? 1, seed = 7 + (st.seed ?? 0) * 13;
  const smile = st.smile ?? lerp(0.4, 0, cold), open = (st.open ?? lerp(0.8, 0.64, cold)) * (1 - cl(st.blink ?? 0)), brow = st.brow ?? 0, talk = st.talk ?? 0;
  const back = F_.cy < -0.2, sk = resampleHull(headOutline(F_), 48), skinD = smoothD(sk, true, 0.6);
  const shadeSide = st.shade ?? -side, below = st.below ?? 0;
  // painted skin: tone patches, the hard shade split down the nose (a hand-cut wobbly edge), deep sockets, cheek hollows, the moon rim inside the edge
  let inner = LK.patches([-10, -14, 10, 14], [pal.skinL, pal.eye], seed, 2, 0.14);
  if (!back) {
    if (below) {
      const by = F_.fp(0, -3.4).p[1];
      inner += `<path d="${smoothD([[-30, -20], [30, -20], [30, by], [F_.fp(6, -3).p[0], by + 0.6], [F_.fp(0, -2.6).p[0], by - 0.4], [F_.fp(-6, -3).p[0], by + 0.6], [-30, by]], true, 0.2)}" fill="${pal.skinS}"/>`;
      inner += `<path d="${smoothD([[-30, F_.fp(0, 6.6).p[1]], [F_.fp(0, 6.2).p[0], F_.fp(0, 6.0).p[1]], [30, F_.fp(0, 6.6).p[1]], [30, 20], [-30, 20]], true, 0.3)}" fill="${mix(pal.skin, pal.eyeL, 0.55)}"/>`;
    } else {
      const split = []; for (let y = -15; y <= 15.01; y += 2.5) split.push(F_.fp((hh(seed + y) - 0.5) * 0.9 + (y > 3 && y < 7 ? -shadeSide * 0.6 : 0), y).p);
      inner += `<path d="${smoothD(split.concat([[shadeSide * 40, 18], [shadeSide * 40, -18]]), true, 0.25)}" fill="${pal.skinS}"/>`;
      inner += LK.patches([shadeSide > 0 ? 0 : -10, -12, shadeSide > 0 ? 10 : 0, 12], [mix(pal.skinS, pal.eye, 0.35), pal.hollow], seed + 5, 2, 0.25);
    }
    for (const sx of [-1, 1]) {   // sockets (the menace) and the hollow under each cheekbone
      const so = faceShape(F_, sx * 4.5, -2.7, 3.5 + cold * 0.4, 2.5 + cold * 0.4, 16, seed + sx * 9);
      if (so.vis) inner += `<path d="${smoothD(so.pts, true, 0.5)}" fill="${pal.hollow}" opacity="${F(0.32 + 0.3 * cold)}"/>`;
      const w = [F_.fp(sx * 8.9, 2.6), F_.fp(sx * 6.4, 5.0), F_.fp(sx * 5.2, 8.0), F_.fp(sx * 8.0, 7.4)];
      if (w.every((q) => q.vis0)) inner += `<path d="${smoothD(w.map((q) => q.p), true, 0.4)}" fill="${pal.hollow}" opacity="${F(0.55 + 0.3 * cold)}"/>`;
    }
  } else inner += LK.patches([-10, -14, 10, 14], [pal.skinS, pal.hollow], seed + 3, 2, 0.4);
  inner += `<path fill-rule="evenodd" d="M-40,-40H40V40H-40Z ${smoothD(sk.map((p) => [p[0] - side * 0.85, p[1] + 0.35]), true, 0.6)}" fill="${pal.rim}"/>`;
  const skinPart = `<path d="${skinD}" fill="${pal.skin}"/>` + clipG(skinD, inner);
  let s = "";
  if (!back) {
    for (const sx of [-1, 1]) { const a = F_.fp(sx * 8.9, -1.2, 0.2), b = F_.fp(sx * 7.0, 3.6, 0.2), c = F_.fp(sx * 5.6, 5.6, 0.2); if (a.vis && b.vis) s += brush(sampleQ(a.p, b.p, c.p, 6), 0.65, 0.15, mix(pal.skinS, INK, 0.2), 0.25, seed + sx); }
    // nose: one long thin stroke (front) or the profile wedge; a lit edge on the moon side
    const nr = F_.fp(0, -3.2, 0.2), nt = F_.fp(0, 4.6, 3.1), nb = F_.fp(0, 5.5, 0.8);
    if (F_.sy * F_.sy > 0.12) s += `<path d="${smoothD([nr.p, nt.p, nb.p], true, 0.2)}" fill="${pal.skin}"/>` + LK.ink(poly([nr.p, nt.p, nb.p], false), 0.5, seed + 2, 0.08);
    else { const sh = shadeSide; s += `<path d="${smoothD([F_.fp(sh * 0.2, -3.0, 0.3).p, F_.fp(sh * 1.3, 0.8, 0.5).p, F_.fp(sh * 1.7, 4.4, 0.8).p, F_.fp(0, 5.3, 1.2).p, F_.fp(sh * -0.1, 1.4, 1.0).p], true, 0.4)}" fill="${pal.skinS}" opacity="0.85"/>` + brush([F_.fp(sh * 0.2, 2.2, 0.8).p, F_.fp(sh * 0.9, 4.6, 1).p], 0.12, 0.35, mix(pal.skinS, INK, 0.45), 0.1, seed + 3); s += brush([F_.fp(0.9, 4.9).p, F_.fp(0, 5.4, 0.6).p, F_.fp(-1.3, 4.9).p], 0.5, 0.2, mix(pal.skinS, INK, 0.3), 0, seed + 4); s += brush([F_.fp(side * 0.9, -1.5, 0.4).p, F_.fp(side * 0.9, 3.6, 0.6).p], 0.15, 0.45, pal.skinL, 0, seed + 5); }
    // eyes: almond, the iris fills it and glows (painted halo), pinpoint pupil, a glint band; heavy upper lid that swells and flicks out
    const eyeY = -2.4 + (st.eyeDrop ?? 0);
    for (const sx of [-1, 1]) {
      const cx = sx * 4.4, c = F_.fp(cx, eyeY); if (!c.vis) continue;
      const W2 = 1.7, Hh = 2.0 * open;
      const In = F_.fp(cx - sx * W2, eyeY + 0.15).p, Out = F_.fp(cx + sx * W2, eyeY - 0.35).p, Tt = F_.fp(cx + sx * 0.2, eyeY - Hh * 0.62 - (cold > 0.5 ? 0.2 : 0), 0.3).p, Bt = F_.fp(cx, eyeY + Hh * 0.4, 0.3).p;
      const ctrl = (T0, a, b) => [2 * T0[0] - (a[0] + b[0]) / 2, 2 * T0[1] - (a[1] + b[1]) / 2];
      const d = `M${pt(In)}Q${pt(ctrl(Tt, In, Out))} ${pt(Out)}Q${pt(ctrl(Bt, In, Out))} ${pt(In)}Z`;
      if (sx === shadeSide && cold < 0.98) s += LK.lightBlobs(c.p[0], c.p[1], [5.8, 3.8, 2.4], pal.eye, [0.16, 0.2, 0.28].map((v) => v * (1 - cold)), seed + sx * 3, 0.8);   // fix 3: the shadow-half eye glows alone
      const lx = (st.look ?? 0) * 0.5, ly = (st.lookY ?? 0) * 0.4, ir = F_.fp(cx + lx, eyeY + ly - 0.1).p, iw = 1.3 * Math.max(0.35, Math.abs(F_.cy) * 0.9 + 0.1), ih = Math.max(1.35, Hh * 0.85);
      s += clipG(d, `<path d="${d}" fill="${pal.eyeL}"/><path d="${lozD(ir[0], ir[1], iw, ih)}" fill="${pal.eye}" stroke="${cold > 0.5 ? pal.robeS : pal.eyeD}" stroke-width="${cold > 0.5 ? 0.6 : 0.35}"/><path d="${lozD(ir[0] - 0.1, ir[1] - 0.2, iw * 0.55, ih * 0.5)}" fill="${pal.eyeL}" opacity="0.7"/><path d="${lozD(ir[0], ir[1] + 0.05, 0.36, 0.42)}" fill="${INK}"/><path d="M${pt([ir[0] - iw * 0.8, ir[1] - ih * 0.62])}h${F(iw * 1.6)}v0.42h${F(-iw * 1.6)}Z" fill="${pal.teeth}"/><path d="M${pt([In[0], In[1] - 3])}L${pt([Out[0], Out[1] - 3])}L${pt(Out)}Q${pt(ctrl(Tt, In, Out))} ${pt(In)}Z" fill="${pal.hollow}" opacity="0.45"/>`);
      s += brush(sampleQ(In, ctrl(Tt, In, Out), Out, 8), 0.3, 0.55, INK, 0.55, seed + sx * 5) + brush([Out, [Out[0] + sx * 1.0, Out[1] - 0.55]], 0.5, 0.08, INK, 0, seed + sx * 6);
      s += strokeP(`M${pt(In)}Q${pt(ctrl(Bt, In, Out))} ${pt(Out)}`, 0.22, mix(INK, pal.skinS, 0.3));
      // brows: a thin silver-grey brush stroke; cold: the inner end down 1.6 u; brow +1 raises both
      const bi = -6.0 + cold * 1.6 - brow * 1.1, bo = -7.0 - brow * 1.4 + cold * 0.2;
      s += brush([F_.fp(sx * 2.0, bi, 0.3).p, F_.fp(sx * 4.4, (bi + bo) / 2 - 0.5, 0.3).p, F_.fp(sx * 6.8, bo, 0.3).p], 0.85, 0.2, pal.hairD, 0.2, seed + sx * 7);
    }
    // mouth: thin lips; cold: it opens along the creases (lens 3 u) with ONE row of 22 small square teeth
    const mc = 8.2, mw = lerp(Math.min(4.0, lvAt(mc)[0] * 0.94), 7.5, cold), lens = lerp(Math.min(2, talk * 2), 5, cold), cornerUp = smile * 1.7;
    const mpts = []; for (let i = 0; i <= 10; i++) { const x = lerp(-mw, mw, i / 10); mpts.push([x, mc - cornerUp * (x / mw) ** 2 + (cold ? 0 : 0.3)]); }
    if (lens > 0.2) {
      const up = mpts.map(([x, y]) => [x, y - lens * 0.32 * (1 - (x / mw) ** 2)]), dn = mpts.map(([x, y]) => [x, y + lens * 0.68 * (1 - (x / mw) ** 2)]).reverse();
      const D0 = smoothD(fl(F_, up.concat(dn), 0.3), true, 0.3);
      let mi = `<path d="${D0}" fill="${pal.mouth}"/>`;
      if (cold > 0.4) { const ca = sm((cold - 0.4) / 0.6), N2 = 14, yU = (x) => mc - cornerUp * (x / mw) ** 2 - lens * 0.32 * (1 - (x / mw) ** 2), yD = (x) => mc - cornerUp * (x / mw) ** 2 + lens * 0.68 * (1 - (x / mw) ** 2), tl = 2.5 * ca;
        const dnF = dn.slice().reverse(); mi += `<path d="${smoothD(fl(F_, up.map(([x, y]) => [x, y + 0.8 * ca]).concat(up.slice().reverse()), 0.3), true, 0.3)}" fill="${pal.gum}"/><path d="${smoothD(fl(F_, dnF.map(([x, y]) => [x, y - 0.8 * ca]).concat(dnF.slice().reverse()), 0.3), true, 0.3)}" fill="${pal.gum}"/>`;
        for (let i = 0; i < N2; i++) { const x = lerp(-mw * 0.9, mw * 0.9, (i + 0.25) / N2), xd = lerp(-mw * 0.9, mw * 0.9, (i + 0.75) / N2), lU = tl * (0.85 + 0.3 * hh(i)), lD = tl * (0.85 + 0.3 * hh(i + 40));
          mi += `<path d="${poly(fl(F_, [[x - 0.3, yU(x) + 0.5], [x + 0.3, yU(x) + 0.5], [x + 0.05, yU(x) + 0.5 + lU]], 0.4))}" fill="${pal.teeth}"/><path d="${poly(fl(F_, [[xd - 0.3, yD(xd) - 0.5], [xd + 0.3, yD(xd) - 0.5], [xd - 0.05, yD(xd) - 0.5 - lD]], 0.4))}" fill="${pal.teeth}"/>`; } }
      s += clipG(D0, mi) + LK.ink(D0, 0.4, seed + 9, 0.06) + brush(fl(F_, up), 0.3, 0.3, pal.lips, 0.35, seed + 10);
    } else {
      const upL = mpts.map(([x, y]) => [x, y - 0.75 * (1 - (x / mw) ** 2) * (1 - 0.35 * Math.cos(x * 1.6) ** 8)]), loL = mpts.map(([x, y]) => [x * 0.85, y + 1.0 * (1 - (x / mw) ** 2)]).reverse();
      s += `<path d="${smoothD(fl(F_, mpts.concat(upL.slice().reverse())), true, 0.3)}" fill="${pal.lips}"/><path d="${smoothD(fl(F_, mpts.concat(loL)), true, 0.3)}" fill="${mix(pal.lips, pal.skin, 0.3)}"/>` + brush(fl(F_, mpts), 0.25, 0.25, mix(pal.lips, INK, 0.5), 0.4, seed + 11);
    }
    // smile creases: a line from each mouth corner 5 u back toward the jaw hinge (sweet: a smile line; cold: ink, the split)
    for (const sx of [-1, 1]) { const a = [sx * mw, mc - cornerUp], by0 = mc - cornerUp + 1.4 - smile * 1.2, b = [sx * Math.min(lvAt(by0)[0] * 0.9, mw + 4.4), by0]; s += brush(fl(F_, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.2], b]), 0.5, 0.1, cold > 0.5 ? INK : mix(pal.skinS, INK, 0.15), 0.1, seed + sx * 13); }
    s += brush(fl(F_, [[-2.2, 12.6], [0, 13.3], [2.2, 12.6]]), 0.15, 0.15, pal.skinL, 0.35, seed + 14);   // the chin's lit edge
    // root veins from each temple to the cheekbone (3 each, with night)
    { const nt = pal.night, sd0 = seed + 200; for (const sx of [-1, 1]) {   // fix 5: bark cracks. night 0: one 6 u hairline at the shadow temple; 0.5: 3 per temple to the cheekbone; 1: 5 per side to the mouth corners
      const nc = sx === shadeSide ? (nt < 0.25 ? 1 : nt < 0.75 ? 3 : 5) : (nt < 0.25 ? 0 : nt < 0.75 ? 3 : 5);
      for (let j = 0; j < nc; j++) { const a = [sx * 8.5, -5 + j * 1.1], e = nc === 1 ? [sx * 7.6, 0.5] : nc === 3 ? [sx * (6.6 - j * 0.5), 2 + j * 0.9] : [sx * (mw + 0.2 - j * 0.6), mc - cornerUp + j * 0.35], P = [];
        for (let q = 0; q <= 6; q++) { const u = q / 6; P.push([lerp(a[0], e[0], u) + (q > 0 && q < 6 ? (q % 2 ? 0.5 : -0.4) * (0.6 + hh(sd0 + j * 7 + q)) : 0), lerp(a[1], e[1], u)]); }
        const fq = P.map((p) => F_.fp(p[0], p[1], 0.2)); if (!fq.every((q) => q.vis0)) continue; const pp = fq.map((q) => q.p);
        s += strokeP(poly(pp, false), 0.9, pal.skinS) + strokeP(poly(pp, false), 0.5, pal.twig); } } }
    // lit from below: the glow on the chin, lower lids, under the brow
    if (below) { const g = cold > 0.5 ? pal.flowerL : pal.eyeL; s += brush(fl(F_, [[-5, 12.4], [0, 13.9], [5, 12.4]]), 0.4, 0.4, g, 0.6, seed + 30) + [-1, 1].map((sx) => brush(fl(F_, [[sx * 3, -1.0], [sx * 4.4, -0.8], [sx * 5.8, -1.1]]), 0.2, 0.2, g, 0.35, seed + 31)).join("") + [-1, 1].map((sx) => brush(fl(F_, [[sx * 2.3, -5.2], [sx * 4.5, -5.5], [sx * 6.8, -5.4]]), 0.2, 0.2, g, 0.4, seed + 32)).join(""); }
  }
  return { skin: skinPart, outline: LK.ink(skinD, 0.58, seed, 0.09), feat: s, F_, skinD, back };
}

// ---- hair: 13 inked locks (strand lines inside) + 16 loose single strands; roots on the skull at the temples, sides and back; they fall in world-vertical,
//      bow out round the face, stream back with the train (drift) and sway slowly (t). returns [{ depth, pts, w0, j, kind }] in the head-parent frame (u, from headC)
const LOCKS = [[38, -9.6, 0, 3.4], [142, -9.6, -2, 3.4], [8, -7.4, 6, 4.0], [172, -7.4, 4, 4.0], [-30, -7.6, 12, 4.4], [210, -7.6, 10, 4.4], [-62, -8.8, 15, 4.4], [242, -8.8, 14, 4.4], [270, -11, 18, 4.2]];
function hairLocks(st, pal, F_, headC, endY, t) {
  const out = [], flow = st.flow ?? 1, drift = (st.hairDrift ?? 5) * (st.trainSign ?? -1), sway = st.hairSway ?? 1, ph = t * TAU * 0.5 * flow * 0.6;
  const roll = (st.tilt ?? 0) * D, cr = Math.cos(roll), sr = Math.sin(roll);
  const rootOf = (ad, y) => { const a = ad * D, [w, zf, zb] = lvAt(y), q = F_.T(Math.cos(a) * w * 1.03, y, Math.sin(a) * (Math.sin(a) > 0 ? zf : zb) * 1.03); return { r: [headC[0] + q[0] * cr - q[1] * sr, headC[1] + q[0] * sr + q[1] * cr], dp: q[2], rx: q[0] }; };
  const fcx = F_.T(0, 0, 9)[0], fall = (R, Lg, j, bow, amp, lag) => { const dir = Math.sign(R.rx - fcx * 0.6) || (j % 2 ? 1 : -1), N = 16, pts = []; for (let i = 0; i <= N; i++) { const s = i / N; pts.push([R.r[0] + dir * bow * Math.sin(Math.min(1, s * 2.0) * 1.45) + drift * s * s + (Math.sin(ph - lag + s * 2.6 + j * 0.8) * amp + Math.sin(s * 5.2 + j * 2.1) * 0.9) * s ** 1.2 * sway, R.r[1] + Lg * s]); } return pts; };
  LOCKS.forEach(([ad, y, lb, w0], j) => { const R = rootOf(ad, y), Lg = endY + lb + (hh(j * 5) - 0.5) * 10 - R.r[1]; out.push({ depth: R.dp, pts: fall(R, Lg, j, 5.2 + 2.4 * hh(j + 3), 2.8, 0), w0, j, kind: "lock" }); });
  return out;
}
function lockSvg(L, pal, side) {
  if (L.kind === "strand") return `<path d="${LK.taper(L.pts, L.w0, 0.12, 0.35, L.j)}" fill="${L.j % 3 ? pal.hair : pal.hairS}"/>`;
  const wf = (s) => lerp(L.w0, 0.35, s ** 0.9), off = (k) => L.pts.map((p, i) => [p[0] + k * wf(i / (L.pts.length - 1)), p[1]]);
  const d = LK.taper(L.pts, 2.2, 0.3, 0.4, L.j), tp = L.pts[L.pts.length - 1];
  let inner = brush(off(-side * 0.12), 0.5, 0.1, pal.hairS, 0, L.j + 1, `opacity="0.9"`) + brush(off(side * 0.1), 0.3, 0.04, pal.eyeL, 0, L.j + 2);
  return `<path d="${d}" fill="${pal.hair}"/>` + clipG(d, inner) + LK.ink(d, 0.26, 60 + L.j, 0.12, mix(INK, pal.hairD, 0.35)) + `<path d="${lozD(tp[0], tp[1] + 0.3, 0.55, 0.7)}" fill="${pal.ice}" stroke="${pal.iceS}" stroke-width="0.15"/>`;
}

// the hair cap: the skull above the hair line (3D hull), strand lines from the crown to the hairline, the forehead cut out of it with an even-odd clip
const hairY = (x) => -10.4 + (x / 9.4) ** 2 * 7.2;
function hairCap(F_, pal, st) {
  const back = F_.cy < -0.15, cut = back ? 13 : -2.6, cap = [], side = st.rim ?? 1;
  for (let y = -14; y <= cut; y += 1.3) { const [w, zf, zb] = lvAt(y); for (let j = 0; j < 24; j++) { const a = (j / 24) * TAU, q = F_.T(Math.cos(a) * w * 1.03, y, Math.sin(a) * (Math.sin(a) > 0 ? zf : zb) * 1.03); cap.push([q[0], q[1]]); } }
  const capH = resampleHull(hull2(cap), 40), d = smoothD(capH, true, 0.5);
  const strands = Array.from({ length: 5 }, (_, i) => { const x = lerp(-7, 7, i / 4), top = F_.fp(x * 0.15, -13.6).p, mid = F_.fp(x * 0.75, -11.5).p, end = F_.fp(x, back ? 6 : hairY(x) + 0.6).p; return brush(sampleQ(top, mid, end, 6), 0.12, 0.3, i % 2 ? pal.hairS : pal.hairD, 0.1, i + 77, `opacity="${i % 2 ? 0.9 : 0.5}"`); }).join("");
  const body = `<path d="${d}" fill="${pal.hair}"/>` + clipG(d, LK.patches(bbox(capH), [pal.hairS, pal.eyeL], 81, 2, 0.35) + strands + `<path fill-rule="evenodd" d="M-40,-40H40V40H-40Z ${smoothD(capH.map((p) => [p[0] - side * 0.8, p[1] + 0.3]), true, 0.5)}" fill="${pal.eyeL}" opacity="0.6"/>`) + LK.ink(d, 0.6, 83, 0.1);
  if (back) return body;
  const patch = []; const X = 9.3;
  let xa = X, xb = -X; for (let i = 0; i <= 40; i++) { const x = lerp(-X, X, i / 40), q = F_.fp(x, -6); if (q.dp0 > -0.001 && q.vis0) { xa = Math.min(xa, x); xb = Math.max(xb, x); } }
  if (xb <= xa) return body;
  const sd = (x, y) => F_.fp(cl(x, xa, xb), y).p;
  for (let i = 0; i <= 12; i++) { const x = lerp(xa, xb, i / 12); patch.push(sd(x, hairY(x))); }
  for (let i = 1; i <= 4; i++) { const y = lerp(hairY(xb), cut, i / 4); patch.push(sd(lvAt(y)[0] * 0.995 * (xb > 0 ? 1 : -1), y)); }
  for (let i = 1; i <= 12; i++) { const x = lerp(xb, xa, i / 12); patch.push(sd(x, cut)); }
  for (let i = 1; i < 4; i++) { const y = lerp(cut, hairY(xa), i / 4); patch.push(sd(lvAt(y)[0] * -0.995 * (xa < 0 ? 1 : -1), y)); }
  const vh = []; for (let i = 0; i <= 12; i++) { const x = lerp(xa, xb, i / 12); vh.push(F_.fp(x, hairY(x), -0.2).p); }
  const id = nid();
  return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-60,-60H60V60H-60Z ${poly(patch)}"/></clipPath><g clip-path="url(#${id})">${body}</g>` + (vh.length > 1 ? brush(vh, 0.3, 0.3, INK, 0.35, 85) : "");
}

// =========== EK.head (the head alone, crown + hair): face sheets, close-ups.
export function head(st = {}, t = 0) {
  if (st.look === "sol") return solHeadPublic(st, t);
  const k = st.k ?? 16, x = st.x ?? 540, y = st.y ?? 700, pal = palette(st), st2 = { ...st, hyaw: st.yaw ?? 0 }, side = st.rim ?? 1;
  const H = headLocal(st2, pal, t), F_ = H.F_;
  const cr = crownParts(F_, pal, { night: st.night ?? 0, side, seed: st.seed, t, flow: st.flow });
  const locks = hairLocks(st2, pal, F_, [0, 0], st.hairEnd ?? 60, t), roll = st.tilt ?? 0;
  const halo = st.halo === 0 ? "" : LK.lightBlobs(x, y, [27 * k, 20 * k, 14 * k], pal.halo, [0.05, 0.06, 0.08], 17, 1.15);
  const s = locks.filter((L) => L.depth < 0.1).map((L) => lockSvg(L, pal, side)).join("") + cr.back + H.skin + hairCap(F_, pal, st2) + H.outline + H.feat + cr.front + locks.filter((L) => L.depth >= 0.1).map((L) => lockSvg(L, pal, side)).join("");
  const svg = halo + `<g transform="translate(${F(x)} ${F(y)}) rotate(${F(roll)}) scale(${F(k)})">${s}</g>`;
  if (st.owner) { const a = roll * D; logHead({ owner: st.owner, head: [x, y], rot: roll, headH: 28 * k, headW: 19 * k, jaw: [x - Math.sin(a) * 13 * k, y + Math.cos(a) * 13 * k], neckTop: [x, y], neckBase: [x, y], k: 1, view: Math.abs(Math.sin((st.yaw ?? 0) * D)) > 0.7 ? "side" : "front", hidden: true }); }
  return { svg, m: { head: [x, y], k } };
}

// ================================================================ THE KING: body frame, train, arms
const SH_H = 203, PH = 150;   // shoulder height, mist line (waist)
function bodyFrame(st) {
  const yaw = (st.yaw ?? 40) * D, cy = Math.cos(yaw), sy = Math.sin(yaw), a = (st.lean ?? 0) * D, ca = Math.cos(a), sa = Math.sin(a);
  // body point (xs: screen-right at yaw 0, h: height above the ground, z: forward) -> [sx, sy (down), depth toward the camera], u, origin = the ground point under the waist axis
  const hk = (st.hook ?? 0) * D, chk = Math.cos(hk), shk = Math.sin(hk), HB = 180;   // fix 1: spine 28 deg at the waist, 45 at the shoulders = lean 28 + hook 17 about the chest
  const P = (xs, h, z = 0) => { let hh = h, zz = z; if (h > HB && hk) { const d = h - HB; zz = z * chk + d * shk; hh = HB + d * chk - z * shk; } if (h > PH) { const d = hh - PH, z0 = zz; zz = z0 * ca + d * sa; hh = PH + d * ca - z0 * sa; } return [xs * cy + zz * sy, -hh, -xs * sy + zz * cy]; };
  return { P, cy, sy, ca, sa, yaw };
}
// ---- v4 BODY (T-K2, 3 Dec 2026): the body is ONE flowing silhouette built from curves, never per-bone boxes. Helpers in u (screen, y down).
// crSample: open Catmull-Rom through points of any dimension (per samples per span); normals: n = [-ty, tx] (screen-left when the line runs down);
// arcS: arc-length parameter 0..1; offEdge: one edge of a curve at half-width w (pinched on the inside of a tight bend so it never loops)
function crSample(P, per = 6) {
  const out = [], n = P.length, nd = P[0].length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
    for (let j = 0; j < per; j++) { const u = j / per, u2 = u * u, u3 = u2 * u, q = []; for (let c = 0; c < nd; c++) q.push(0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * u3)); out.push(q); }
  }
  out.push(P[n - 1].slice()); return out;
}
const tangents = (pts) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; return v2.nrm([b[0] - a[0], b[1] - a[1]]); });
const arcS = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = c[c.length - 1] || 1; return c.map((v) => v / L); };
function offEdge(pts, ws, e, extra) {
  const T = tangents(pts), N = pts.length;
  return pts.map((p, i) => {
    const n = [-T[i][1], T[i][0]], a = T[Math.max(0, i - 1)], b = T[Math.min(N - 1, i + 1)], dT = [b[0] - a[0], b[1] - a[1]], pa = pts[Math.max(0, i - 1)], pb = pts[Math.min(N - 1, i + 1)];
    const ds = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) || 1, kap = Math.hypot(dT[0], dT[1]) / ds, inner = Math.sign(dT[0] * n[0] + dT[1] * n[1]) === e;
    const w = inner && kap > 1e-4 ? Math.min(ws[i], 0.8 / kap) : ws[i], ex = extra ? extra(i) : [0, 0];
    return [p[0] + n[0] * e * w + ex[0], p[1] + n[1] * e * w + ex[1]];
  });
}
// FOG BODY (v6, fix 6): 7 tongues from the mist line (h 150), each ~6x longer than thick, streaming back behind the lean and ending in a scroll;
// flat fogS / fog / fogL steps, NO ink, the last 40 % fades (a mask). st.fogDx u: the fog flows first when he gains (the body follows 6 frames later).
const TONGUE_L = [1.0, 0.62, 0.86, 0.48, 0.74, 0.55, 0.68];
function tongueSvg(B, st, i, NT, t, pal, R) {
  const seed = (st.seed ?? 0) * 11 + i, L = (st.trainLen ?? 420) * TONGUE_L[i % 7] * (0.9 + 0.2 * hh(seed * 7.3 + 1)), ph = t * TAU * 0.5 * (st.flow ?? 1) * 0.33 + i * 0.9, fdx = st.fogDx ?? 0;
  const u = NT > 1 ? i / (NT - 1) : 0.5, xs0 = lerp(-1, 1, u) * R.half * 0.8, h0 = 147 - hh(seed + 5) * 8, z0 = (hh(seed + 8) - 0.5) * R.depth * 0.5, hEnd = 8 + hh(seed + 2) * 40, thick = L / 6, N = 16, C = [];
  for (let j = 0; j <= N; j++) { const s = j / N, drop = 1 - (1 - s) ** 1.6, p = B.P(xs0 * (1 + 0.5 * s) + Math.sin(TAU * 0.9 * s - ph) * 3 * s, lerp(h0, hEnd, drop) + Math.sin(TAU * 1.2 * s - ph) * 7 * s, z0 - L * s ** 1.1); C.push([p[0] + fdx * s ** 0.6, p[1]]); }
  const ws = C.map((_, j) => { const s = j / N; return thick * (0.4 + 0.6 * Math.sin(Math.PI * Math.min(1, s * 1.5))) * (1 - 0.5 * s); });
  // the scroll: the heading turns up and round, the steps shrink
  const e = C[N], d0 = v2.nrm(v2.sub(e, C[N - 1])), turn = d0[0] < 0 ? 1 : -1; let a = Math.atan2(d0[1], d0[0]), p = e, step = thick * 0.32, w = ws[N];
  for (let j = 1; j <= 9; j++) { a += turn * 0.6; p = [p[0] + Math.cos(a) * step, p[1] + Math.sin(a) * step]; step *= 0.84; w = lerp(w, 1.4, 0.3); C.push(p); ws.push(w); }
  const Tm = tangents(C), up = -Tm[Math.floor(N / 3)][0] < 0 ? -1 : 1;
  const shape = (wk, lift) => { const P = C.map((q, j) => [q[0], q[1] - lift * ws[j]]), hw2 = ws.map((v) => v * wk / 2); return LK.smoothPath(offEdge(P, hw2, up).concat(offEdge(P, hw2, -up).reverse()), true, 0.45); };
  const id = nid(), g0 = C[Math.round(N * 0.6)], g1 = C[C.length - 1];
  const svg = `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${F(g0[0])}" y1="${F(g0[1])}" x2="${F(g1[0])}" y2="${F(g1[1])}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="6000" height="6000"><rect x="-3000" y="-3000" width="6000" height="6000" fill="url(#${id}g)"/></mask>`
    + `<g mask="url(#${id}m)"><path d="${shape(1, 0)}" fill="${pal.fogS}"/><path d="${shape(0.82, 0.1)}" fill="${pal.fog}"/><path d="${shape(0.42, 0.24)}" fill="${pal.fogL}"/></g>`;
  return { svg, z: z0 - L * 0.3, L };
}
// the creeping tongue (fix 6): every 0.8 s one tongue slides along the ground to st.creep (px, the hind hooves), ends in 4 lobes and withdraws
function creepSvg(B, st, t, pal, x, y, k) {
  if (!st.creep) return ""; const cyc = 0.8, u = ((t % cyc) + cyc) % cyc / cyc, ext = Math.sin(Math.PI * u) ** 0.8; if (ext < 0.03) return "";
  const r0 = B.P(0, 138, 0), g0 = [r0[0] + 6, -10], tg = [(st.creep[0] - x) / k, (st.creep[1] - y) / k], tip = [lerp(g0[0], tg[0], ext), lerp(g0[1], tg[1], ext)], fdx = st.fogDx ?? 0;
  const C = [[r0[0], r0[1]], [lerp(r0[0], g0[0], 0.6), lerp(r0[1], g0[1], 0.7)], g0, [lerp(g0[0], tip[0], 0.5), lerp(g0[1], tip[1], 0.5) - 2], tip].map((q, j) => [q[0] + fdx * j / 4, q[1]]);
  const cs = crSample(C, 4), ws = cs.map((_, j) => lerp(16, 6, j / (cs.length - 1))), Tm = tangents(cs), up = -Tm[2][0] < 0 ? -1 : 1, dv = Tm[Tm.length - 1];
  const shape = (wk, lift) => { const P = cs.map((q, j) => [q[0], q[1] - lift * ws[j]]), hw2 = ws.map((v) => v * wk / 2); return LK.smoothPath(offEdge(P, hw2, up).concat(offEdge(P, hw2, -up).reverse()), true, 0.45); };
  let s = [[1, 0, pal.fogS], [0.8, 0.1, pal.fog], [0.4, 0.22, pal.fogL]].map(([wk, lf, c]) => `<path d="${shape(wk, lf)}" fill="${c}"/>`).join("");
  for (let j = 0; j < 4; j++) { const an = Math.atan2(dv[1], dv[0]) + (j - 1.5) * 0.45, c = [tip[0] + Math.cos(an) * 4.5, tip[1] + Math.sin(an) * 4.5]; s += `<path d="${lozD(c[0], c[1], 3.2, 2.2, an / D)}" fill="${pal.fog}"/><path d="${lozD(c[0] - 0.3, c[1] - 0.8, 1.8, 1.0, an / D)}" fill="${pal.fogL}"/>`; }
  return s;
}

const PRESET = {   // wrist targets: b = torso frame [xs offset sign * v, h, z]
  hang: (sd) => ({ w: [sd * 2.2, 107.2, 4] }), reach: (sd) => ({ b: [sd * 10, 196, 80] }), offer: (sd) => ({ b: [sd * 8, 187, 62] }), grip: (sd) => ({ b: [sd * 6, 190, 70] }),
  cover: (sd) => ({ b: [sd * 4, 199, 56] }), close: (sd) => ({ b: [sd * 6, 188, 58] }), rest: (sd) => ({ b: [sd * 8, 181, 60] }),
};
function poleVec(B, name, sd) {
  const fwd = [B.sy, 0, B.cy], out = [sd * B.cy, 0, -sd * B.sy];
  if (name === "down") return [0, 1, 0]; if (name === "back") return [-fwd[0], 0.15, -fwd[2]]; if (name === "out") return [out[0], -0.2, out[2]]; if (name === "fwd") return [fwd[0], 0, fwd[2]];
  return [out[0] * 0.25, -1, out[2] * 0.25 + 0.15];   // up: the mantis fold
}
// solve one arm. returns { S, E, W, C (cuff), dir, ang, flip, pose, spec } in u (world, y down)
function solveArm(B, st, sd, spec, x0, y0, k) {
  const a = 52, b = 56, S = B.P(sd * 16.5, SH_H, 0), poseName = spec.pose ?? "hang", pre = PRESET[poseName] ? PRESET[poseName](sd) : PRESET.hang(sd);
  const tgt = spec.tipH != null ? [S[0] + (spec.dx ?? 2), -(spec.tipH + 28), S[2] + (spec.dz ?? 4)] : spec.px ? [(spec.px[0] - x0) / k, (spec.px[1] - y0) / k, S[2] + (spec.dz ?? 0)] : spec.w ? v3.add(S, spec.w) : spec.b ? B.P(...spec.b) : spec.tipPx ? null : pre.w ? v3.add(S, pre.w) : B.P(...pre.b);
  const pole = nrm3(poleVec(B, spec.pole ?? POSES[poseName]?.pole ?? "up", sd));
  const solve = (T) => {
    let d3 = v3.sub(T, S), d = v3.len(d3); const dir = nrm3(d3);
    if (d > a + b - 0.05) { d = a + b - 0.05; T = v3.add(S, v3.mul(dir, d)); }
    if (d < Math.abs(a - b) + 1) { d = Math.abs(a - b) + 1; T = v3.add(S, v3.mul(dir, d)); }
    const xa = (a * a - b * b + d * d) / (2 * d), hgt = Math.sqrt(Math.max(0, a * a - xa * xa));
    let pv = v3.sub(pole, v3.mul(dir, v3.dot(pole, dir))); if (v3.len(pv) < 1e-3) pv = [0, -1, 0]; pv = nrm3(pv);
    return { E: v3.add(S, v3.add(v3.mul(dir, xa), v3.mul(pv, hgt))), W: T };
  };
  let r;
  if (spec.tipPx) {   // aim the fingertip: wrist = tip - handdir * hand length (the hand runs along the forearm)
    const tip = [(spec.tipPx[0] - x0) / k, (spec.tipPx[1] - y0) / k, S[2]]; let T = tip.slice();
    for (let i = 0; i < 6; i++) { r = solve(T); const f = nrm3(v3.sub(r.W, r.E)); T = v3.sub(tip, v3.mul([f[0], f[1], 0], 29.5)); }
    r = solve(T);
  } else r = solve(tgt);
  const { E, W } = r, fa = nrm3(v3.sub(W, E)), fs = v2.nrm([W[0] - E[0], W[1] - E[1]]);
  const roll = (POSES[poseName]?.roll ?? 0) + (spec.roll ?? 0), baseAng = Math.atan2(fs[0], -fs[1]) / D;
  const C3 = v3.add(E, v3.mul(fa, 44));   // v3: the sleeve covers the forearm to 12 u from the wrist (director fix 1)
  return { S, E, W, C: C3, fs, ang: baseAng + roll, flip: spec.flip ?? (fs[0] >= -0.05 ? 1 : -1), pose: poseName, spec, depth: S[2] };
}
// SLEEVE (v4): ONE bell sleeve along a smooth curve shoulder -> rig elbow -> cuff (12 u before the wrist), 18 u wide at the shoulder to 34 u at the cuff;
// the lower edge sags with gravity (up to 30 u under a level forearm) and hangs as a drape; an open wavy cuff hem with the violet lining inside and gold
// trim; the bare forearm (the last 12 u) and the hand come out of it. Fill robe, a shade band along the drape, a moon-lit stroke on the top edge, 2 folds
// that follow the curve into the sag. No ink at the shoulder root (the sleeve grows out of the robe). Returns { svg, d } (d = fill outline for the underlay)
function sleeveSvg(B, st, A, sd, pal, side, who, t, cx0) {
  const { S, E, C, W } = A, seed = who === "R" ? 31 : 57, ph = t * TAU * 0.5 * (st.flow ?? 1) * 0.33 + seed, rimW = st.rimW ?? 1;
  const cl0 = crSample([S, E, C].map((p) => [p[0], p[1]]), 7), s = arcS(cl0), N = cl0.length, T = tangents(cl0), fa = T[N - 1];
  const nE = [-fa[1], fa[0]]; let sg = nE[1] >= 0 ? 1 : -1;
  if (Math.abs(nE[1]) < 0.3) sg = Math.sign(nE[0] * (C[0] - cx0)) || 1;   // a hanging arm: the bell opens away from the body
  const hz = cl(1.1 - Math.abs(fa[1]) * 1.15), sagMax = (st.sleeveSag ?? 18) * hz * (1 + 0.12 * Math.sin(ph)), sag = (q) => sagMax * sm((q - 0.25) / 0.75);
  const ws = s.map((q) => lerp(4.5, 11, q ** 2));   // fix 7: upper sleeve 9 u, mouth 22 u
  const flare = (q) => (1 - hz) * 7 * sm((q - 0.35) / 0.65), nOut = [nE[0] * sg, nE[1] * sg];   // a hanging arm: the bell flares out (trumpet), no sag
  const UP = offEdge(cl0, ws, -sg), LO = offEdge(cl0, ws, sg, (i) => [Math.sin(ph + s[i] * 4) * 0.8 * s[i] + nOut[0] * flare(s[i]), sag(s[i]) + nOut[1] * flare(s[i])]);
  const Ue = UP[N - 1], Le = LO[N - 1], hem = [];
  for (let j = 0; j <= 8; j++) { const u = j / 8, bw = 2.6 * Math.sin(Math.PI * u) + 2.2 * Math.sin(u * 3 * Math.PI + ph * 0.7) * Math.sin(Math.PI * u); hem.push([lerp(Ue[0], Le[0], u) + fa[0] * bw, lerp(Ue[1], Le[1], u) + fa[1] * bw]); }
  const t0 = T[0], cap = [S[0] - t0[0] * ws[0] * 0.85, S[1] - t0[1] * ws[0] * 0.85];
  const outline = [...UP, ...hem.slice(1, -1), ...LO.slice().reverse(), cap], d = LK.smoothPath(outline, true, 0.5);
  const k0 = Math.max(1, Math.round(N * 0.22)), inkD = LK.smoothPath([...UP.slice(k0), ...hem.slice(1, -1), ...LO.slice(k0).reverse()], false, 0.5);
  // inside the clip: shade band along the drape, moon-lit stroke along the top, 2 folds into the sag, the lining at the mouth
  const shadeIn = offEdge(cl0, ws.map((w) => w * 0.15), sg, (i) => [0, sag(s[i]) * 0.55]);
  let inner = `<path d="${LK.smoothPath([...LO.slice(k0 - 1), ...shadeIn.slice(k0 - 1).reverse()], true, 0.4)}" fill="${mix(pal.robe, pal.robeS, side * sg * fa[0] > 0 ? 0.55 : 0.8)}"/>`;
  inner += `<path d="${LK.taper(offEdge(cl0, ws.map((w) => w - 2), -sg).slice(1, N - 1), 3.2, 1.0, 0.8, seed + 3)}" fill="${pal.robeL}"/>`;
  [0.42, 0.78].forEach((f, q) => { const fl2 = offEdge(cl0, ws.map((w) => w * f), sg, (i) => [0, sag(s[i]) * f * 0.85]).slice(Math.round(N * (0.35 + 0.1 * q)), N - 1); if (fl2.length > 2) inner += LK.ink(LK.smoothPath(fl2, false, 0.5), 0.55, seed + 5 + q, 0.3, pal.robeD); });
  const lin = hem.map((p) => [p[0] - fa[0] * 7, p[1] - fa[1] * 7]), linD = LK.smoothPath([...hem, ...lin.slice().reverse()], true, 0.4);
  inner += `<path d="${linD}" fill="${pal.lining}"/><path d="${LK.taper(lin.slice(1, 6).map((p) => [p[0] + fa[0] * 2.5, p[1] + fa[1] * 2.5]), 2.4, 1.2, 0.5, seed + 7)}" fill="${pal.liningL}"/>`;
  let svg = `<path d="${d}" fill="${pal.robe}"/>` + clipG(d, inner) + LK.ink(inkD, 0.85, seed + 1, 0.3);
  // the bare forearm (12 u) out of the cuff, then the gold trim on the hem over its root
  const Cp = [C[0] - fa[0] * 3, C[1] - fa[1] * 3], Wp = [W[0], W[1]];
  svg += paint(ribbon([Cp, [lerp(Cp[0], Wp[0], 0.5), lerp(Cp[1], Wp[1], 0.5)], Wp], [4.2, 3.7, 3.1]), { fill: pal.skin, shade: pal.skinS, side, off: 1.0, rim: pal.rim, rimW: rimW * 0.6, ink: 0.7, seed: seed + 14 });
  if (pal.night > 0.85) for (let j = 0; j < 3; j++) { const u0 = 0.15 + j * 0.25, a0 = [lerp(Cp[0], Wp[0], u0), lerp(Cp[1], Wp[1], u0)], dvv = v2.nrm(v2.sub(Wp, Cp)), nv = [-dvv[1], dvv[0]], pp = [0, 1, 2, 3].map((q) => [a0[0] + dvv[0] * q * 2.2 + nv[0] * (q % 2 ? 0.7 : -0.5), a0[1] + dvv[1] * q * 2.2 + nv[1] * (q % 2 ? 0.7 : -0.5)]);
    svg += strokeP(poly(pp, false), 0.9, pal.skinS) + strokeP(poly(pp, false), 0.5, pal.twig); }   // fix 5: 3 bark cracks on each bare forearm at night 1
  let fd = ""; for (let j = 0; j < 9; j++) { const u = (j + 0.5) / 9, a = hem[Math.floor(u * 8)], b = hem[Math.min(8, Math.floor(u * 8) + 1)], f = u * 8 - Math.floor(u * 8), p = [lerp(a[0], b[0], f) - fa[0] * 1.2, lerp(a[1], b[1], f) - fa[1] * 1.2], an = (j % 2 ? 0.5 : -0.5); fd += fernD(p, [-fa[0] * Math.cos(an) + fa[1] * Math.sin(an), -fa[0] * Math.sin(an) - fa[1] * Math.cos(an)], 5); }
  svg += clipG(d, fernsSvg(fd, pal));   // fix 7: 9 frost ferns round each sleeve mouth
  svg += brush(hem.map((p) => [p[0] + 0.3, p[1] + 0.4]), 1.7, 1.3, pal.goldS, 0.2, seed + 15) + brush(hem, 1.2, 1.0, pal.gold, 0.2, seed + 16) + brush(hem.slice(0, 4).map((p) => [p[0] - 0.3, p[1] - 0.3]), 0.5, 0.2, pal.goldL, 0.1, seed + 17);
  return { svg, d };
}

// ROBE (v6, Fable check fix 1 + 7): the robe is the SOLID ZONE only: neck to the mist line (h 150), ONE smooth path round the spine curve (it follows the
// lean + hook), shoulders 34 u, waist 22 u. Inside: a hand-cut kRobeS shade shape, the moon-lit kRobe leaf, 5 swelling folds a side, a moon rim;
// frost-fern embroidery (frost 0.4 u) in a 12 u band down both front edges (7 ferns of 8 u per edge); gold only on collar, cuffs and clasp (no belt).
// The bottom edge is NOT inked (no ink below the mist line): 12 frayed threads 6-10 u hang from it over the fog. Returns { svg, d, inkD, threads, root }
const WP = [[218, 9, 8], [208, 22, 16], [201, 34, 22], [180, 27, 19], [150, 22, 17], [140, 22, 17]];   // [h, width, depth] u
const wpAt = (h) => { if (h >= WP[0][0]) return WP[0]; let i = 0; while (i < WP.length - 2 && WP[i + 1][0] > h) i++; const a = WP[i], b = WP[i + 1], u = cl((a[0] - h) / (a[0] - b[0])); return [h, lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; };
const SPINE_H = [218, 206, 192, 176, 160, 146];
// a frost fern: a stem of len u along dir and 4 pairs of ticks at 40 deg (one path d; stroke it frost 0.4 u)
function fernD(p, dir, len) {
  const [dx, dy] = dir, nx = -dy, ny = dx; let d = `M${pt(p)}l${F(dx * len)},${F(dy * len)}`;
  for (let j = 1; j <= 4; j++) { const u = j / 5, q = [p[0] + dx * len * u, p[1] + dy * len * u], l = len * 0.34 * (1 - u * 0.45); for (const sg of [-1, 1]) d += `M${pt(q)}l${F((dx * 0.77 + nx * sg * 0.64) * l)},${F((dy * 0.77 + ny * sg * 0.64) * l)}`; }
  return d;
}
const fernsSvg = (d, pal) => `<path d="${d}" fill="none" stroke="${pal.frost}" stroke-width="0.4" stroke-linecap="round" opacity="0.95"/>`;
function robeSvg(B, pal, st, side, t, sgn) {
  const ph = t * TAU * 0.5 * (st.flow ?? 1) * 0.33;
  const sp = crSample(SPINE_H.map((h) => { const p = B.P(0, h, 0); return [p[0], p[1], h]; }), 3), N = sp.length, T = tangents(sp), s = arcS(sp);
  const hw = sp.map((p) => { const [, w, dd] = wpAt(p[2]); return 0.5 * Math.hypot(w * B.cy, dd * B.sy); });
  const bill = (e) => (i) => { const q = s[i], n = [-T[i][1], T[i][0]], b = e === sgn ? (0.6 + 2.2 * q) * (0.6 + 0.4 * Math.sin(ph + q * 5 + 1.3)) : 0.5 * Math.sin(q * 7 + ph + 2) * q; return [n[0] * e * b, n[1] * e * b]; };
  const EP = offEdge(sp, hw, 1, bill(1)), EM = offEdge(sp, hw, -1, bill(-1)), tE = T[N - 1], hem = [];
  for (let j = 1; j < 9; j++) { const u = j / 9, dn = 1.2 + 1.6 * Math.abs(Math.sin(u * 4 * Math.PI + ph)); hem.push([lerp(EP[N - 1][0], EM[N - 1][0], u) + tE[0] * dn, lerp(EP[N - 1][1], EM[N - 1][1], u) + tE[1] * dn]); }
  const outline = [...EP, ...hem, ...EM.slice().reverse()], d = LK.smoothPath(outline, true, 0.5), bx = bbox(outline), inkD = LK.smoothPath([...EP.slice().reverse(), ...EM], false, 0.5);
  const eS = side >= 0 ? 1 : -1, eL = -eS;
  const band = (e, i0, i1, fr, out, col) => { const o = [], inn = []; for (let i = i0; i <= i1; i++) { const n = [-T[i][1], T[i][0]], q = (i - i0) / Math.max(1, i1 - i0), f = fr(q, i); o.push([sp[i][0] + n[0] * e * (hw[i] + out), sp[i][1] + n[1] * e * (hw[i] + out)]); inn.push([sp[i][0] + n[0] * e * hw[i] * (1 - 2 * f), sp[i][1] + n[1] * e * hw[i] * (1 - 2 * f)]); } return `<path d="${LK.smoothPath(o.concat(inn.reverse()), true, 0.45)}" fill="${col}"/>`; };
  let inner = band(eS, 0, N - 1, (q, i) => 0.3 + 0.06 * Math.sin(i * 1.7 + 1), 6, mix(pal.robe, pal.robeS, 0.72)) + band(eS, 2, N - 1, (q) => 0.1 * Math.sin(Math.PI * q) + 0.02, 6, pal.robeS);
  inner += band(eL, 1, N - 3, (q) => 0.03 + 0.22 * Math.sin(Math.PI * q) ** 0.8, 2, pal.robeL);
  // 5 folds a side, following the spine from the shoulders to the mist line, gathering a little at the waist
  for (let q = 0; q < 10; q++) { const sd = q < 5 ? 1 : -1, f0 = [0.18, 0.36, 0.54, 0.7, 0.86][q % 5] * sd, i0 = 1 + (q % 3 === 0 ? 1 : 0), L = [];
    for (let i = i0; i < N; i++) { const n = [-T[i][1], T[i][0]], f = f0 * lerp(1, 0.82, (i - i0) / (N - 1 - i0)) + Math.sin(i * 0.9 + q) * 0.03; L.push([sp[i][0] + n[0] * hw[i] * f, sp[i][1] + n[1] * hw[i] * f]); }
    inner += LK.ink(LK.smoothPath(L, false, 0.5), 0.42, 190 + q, 0.3, pal.robeD); }
  // frost-fern embroidery down both front edges (front views: the two edges of the opening; side views: inside the front silhouette edge)
  let fd = "";
  if (B.cy > 0.3) for (const e of [-1, 1]) for (let j = 0; j < 7; j++) { const h = lerp(203, 154, (j + 0.5) / 7), xe = e * lerp(4.5, 2.5, (203 - h) / 49), a = B.P(xe, h, wpAt(h)[2] * 0.45), b = B.P(xe, h - 3, wpAt(h - 3)[2] * 0.45), dv = v2.nrm([b[0] - a[0], b[1] - a[1]]), sw = j % 2 ? 1 : -1, ang = sw * 0.75 * e;
    fd += fernD([a[0], a[1]], [dv[0] * Math.cos(ang) - dv[1] * Math.sin(ang), dv[0] * Math.sin(ang) + dv[1] * Math.cos(ang)], 8); }
  else { const e = -sgn; for (let j = 0; j < 7; j++) { const i = Math.min(N - 2, 1 + Math.round((j + 0.5) / 7 * (N - 3))), n = [-T[i][1], T[i][0]], p = [sp[i][0] + n[0] * e * (hw[i] - 6), sp[i][1] + n[1] * e * (hw[i] - 6)], ang = (j % 2 ? 0.7 : -0.7);
    fd += fernD(p, [T[i][0] * Math.cos(ang) - T[i][1] * Math.sin(ang), T[i][0] * Math.sin(ang) + T[i][1] * Math.cos(ang)], 8); } }
  inner += fernsSvg(fd, pal);
  inner += `<path fill-rule="evenodd" d="M${F(bx[0] - 60)},${F(bx[1] - 60)}H${F(bx[2] + 60)}V${F(bx[3] + 60)}H${F(bx[0] - 60)}Z ${LK.smoothPath(outline.map((p) => [p[0] - side * 1.1, p[1] + 0.4]), true, 0.5)}" fill="${pal.rim}" opacity="${F(0.8 * (st.rimW ?? 1))}"/>`;
  let svg = `<path d="${d}" fill="${pal.robe}"/>` + clipG(d, inner) + LK.ink(inkD, 0.8, 157, 0.3);
  if (B.cy > 0.25) {
    const fz = (h) => B.P(0, h, wpAt(h)[2] * 0.45), c0 = fz(206), tip = fz(180), wv = 4.5 * B.cy, Lv = [c0[0] - wv, c0[1] + 1], Rv = [c0[0] + wv, c0[1] + 1], vd = LK.smoothPath([Lv, Rv, [tip[0], tip[1]]], true, 0.1);
    svg += `<path d="${vd}" fill="${pal.lining}"/>` + LK.ink(vd, 0.45, 251, 0.2);
    svg += `<path d="${lozD(c0[0], c0[1] + 3.2, 2.0, 2.6, 0)}" fill="${pal.gold}" stroke="${INK}" stroke-width="0.4"/><path d="${lozD(c0[0], c0[1] + 3.2, 1.1, 1.5, 0)}" fill="${pal.eye}"/><path d="${lozD(c0[0] + side * 0.35, c0[1] + 2.6, 0.35, 0.5, 0)}" fill="${pal.teeth}"/>`;
  }
  // 12 frayed threads (6-10 u) at the mist line, drifting slowly
  let threads = ""; const hp = [EP[N - 1], ...hem, EM[N - 1]];
  for (let q = 0; q < 12; q++) { const u = (q + 0.5) / 12, k0 = u * (hp.length - 1), a = hp[Math.floor(k0)], b = hp[Math.min(hp.length - 1, Math.floor(k0) + 1)], f = k0 - Math.floor(k0), p0 = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)], L = 6 + 4 * hh(q + 70), sw = Math.sin(ph * 1.3 + q) * 1.5 - sgn * 1.2;
    threads += brush([p0, [p0[0] + sw * 0.4, p0[1] + L * 0.5], [p0[0] + sw, p0[1] + L]], 0.7, 0.12, q % 3 ? pal.robe : pal.robeS, 0.15, 400 + q); }
  const [, wH, dH] = wpAt(150);
  return { svg, d, inkD, threads, root: { half: 0.5 * Math.hypot(wH * B.cy, dH * B.sy), depth: dH } };
}
// COLLAR (fix 7): 7 overlapping alder leaves in a fan behind the head (kRobeS, folded along a kGold midrib, the far half in shade, ink 0.8),
// rooted on a 1.2 u gold band at the neck. Outer leaves first. Returns { svg }
function collarSvg(B, pal, st, side) {
  const leafC = (u) => { const th = u * Math.PI, b = B.P(-8.4 * Math.cos(th), 206.5, -4.3 * Math.sin(th) + 0.8), tp = B.P(-15 * Math.cos(th), 233 - 2 * Math.sin(th) ** 2, -8 * Math.sin(th) + 1.2); return { b: [b[0], b[1]], t: [tp[0], tp[1]], dp: b[2] }; };
  const order = [0, 6, 1, 5, 2, 4, 3]; let svg = "";
  const base = Array.from({ length: 9 }, (_, q) => leafC(q / 8).b);
  for (const q of order) {
    const { b, t } = leafC((q + 0.5) / 7), dv = v2.sub(t, b), L = v2.len(dv) * 1.15 + 3, a = v2.nrm(dv), nn = [-a[1], a[0]], W2 = 4.2;
    const prof = [[0, 0.35], [0.18, 0.85], [0.45, 1], [0.72, 0.85], [0.9, 0.45], [1, 0.05]], P = (u, v) => [b[0] + a[0] * L * u + nn[0] * v * W2, b[1] + a[1] * L * u + nn[1] * v * W2];
    const L1 = prof.map(([u, w]) => P(u, w)), L2 = prof.slice().reverse().map(([u, w]) => P(u, -w)), notch = [P(0.97, 0.18), P(0.93, 0), P(0.97, -0.18)];
    const dd = LK.smoothPath([...L1.slice(0, 5), notch[0], notch[1], notch[2], ...L2.slice(1)], true, 0.4), half = LK.smoothPath([P(0, 0), ...prof.slice(1).map(([u, w]) => P(u, -w * side)), P(1, 0)], true, 0.4);
    svg += `<path d="${dd}" fill="${pal.robeS}"/>` + clipG(dd, `<path d="${half}" fill="${mix(pal.robeS, INK, 0.3)}"/>` + [0.3, 0.55, 0.78].map((u, j) => brush([P(u, 0), P(u + 0.1, 0.75), P(u + 0.12, 0.95)], 0.3, 0.1, mix(pal.robeS, pal.robeL, 0.4), 0, 600 + q * 5 + j) + brush([P(u, 0), P(u + 0.1, -0.75)], 0.3, 0.1, mix(pal.robeS, INK, 0.45), 0, 610 + q * 5 + j)).join(""))
      + brush([P(0.02, 0), P(0.5, 0.05), P(0.92, 0)], 0.8, 0.25, pal.gold, 0.2, 620 + q) + LK.ink(dd, 0.8, 630 + q, 0.2);
  }
  return { svg: svg + brush(base.map((p) => [p[0], p[1] + 0.4]), 1.6, 1.6, pal.goldS, 0.2, 112) + brush(base, 1.2, 1.2, pal.gold, 0.3, 113) };
}

// ================================================================ EK.king
// v4 layers, back to front: halo, ONE heavy ink underlay round the whole figure (robe + sleeves + collar + head heavy, train lobes lighter: the union's
// outer contour gets the heavy line, every inner overlap only its own thin ink), back fog lobes, far sleeve, back hair, collar, robe, front lobes, neck,
// front hair, near sleeve + hand, head.
export function king(st = {}, t = 0) {
  if (st.look === "trace") return EKP.king({ ...st, t: st.t ?? t });   // opts: legend-erlking-puppet.mjs header
  if (st.look === "sol") return solKing(st, t);
  const x = st.x ?? 540, y = st.y ?? 1700, k = st.k ?? 3, pal = palette(st), B = bodyFrame(st), side = st.rim ?? 1;
  const crane = st.crane ?? cl((st.lean ?? 0) / 28), tilt = st.tilt ?? 0, S3 = { ...st, rim: side };
  const hc = headCentre(st, crane);
  const HC = B.P(0, hc.h, hc.z), Hd = [HC[0], HC[1]];
  const hyaw = (st.yaw ?? 40) + (st.headYaw ?? 0), pitch = st.pitch ?? 45 * crane;
  const hst = { ...S3, hyaw, yaw: hyaw, pitch, tilt, cold: pal.cold, night: pal.night };
  const H = headLocal(hst, pal, t), F_ = H.F_, cr = crownParts(F_, pal, { night: pal.night, side, seed: st.seed ?? 0, t, flow: st.flow, lite: st.crownLite ?? (k < 6) });
  const waistY = -PH, sgn = B.sy >= 0 ? 1 : -1;
  const locks = hairLocks({ ...hst, hairDrift: (st.hairDrift ?? 5) * -sgn, trainSign: -sgn, flow: st.flow ?? 1, tilt }, pal, F_, Hd, waistY + (st.hairEndDy ?? 6), t);
  const lockBack = locks.filter((L) => L.depth < 0.1).map((L) => lockSvg(L, pal, side)).join(""), lockFront = locks.filter((L) => L.depth >= 0.1).map((L) => lockSvg(L, pal, side)).join("");
  // arms (the rig is unchanged: same shoulder, elbow, wrist; the sleeve is a curve through them)
  const sdR = -1, sdL = 1, aR = solveArm(B, st, sdR, st.armR ?? {}, x, y, k), aL = solveArm(B, st, sdL, st.armL ?? { pose: "hang" }, x, y, k), cx0 = B.P(0, PH, 0)[0];
  const arms = [[aR, sdR, "R"], [aL, sdL, "L"]].map(([A, sd, who]) => {
    const pose = A.pose, [lx, ly] = moonLocal(A.ang, side), hpar = { pose, gripR: A.spec.gripR ?? 4, flip: A.flip, side, rim: st.rimW ?? 1.0, rimCol: st.rimCol, ink: 1, tipCol: A.spec.tipCol, lx, ly };
    const hs = handShape(hpar), a = A.ang * D, at = (p) => [A.W[0] + p[0] * Math.cos(a) - p[1] * Math.sin(a), A.W[1] + p[0] * Math.sin(a) + p[1] * Math.cos(a)];
    const hcn = at([0, -14]), halo = st.halo === 0 ? "" : LK.lightBlobs(hcn[0], hcn[1], [16, 11], pal.halo, [0.06, 0.07], who === "R" ? 21 : 23, 1);
    const hand = `<g transform="translate(${F(A.W[0])} ${F(A.W[1])}) rotate(${F(A.ang)})">${handSvg(hs, hpar, pal)}</g>`;
    const sl = sleeveSvg(B, st, A, sd, pal, side, who, t, cx0), px = (p) => [x + p[0] * k, y + p[1] * k];
    A.tip = at(hs.tip); A.grip = at(hs.grip);
    if (st.log !== 0) {
      const midX = x + B.P(0, SH_H, 0)[0] * k;
      logArm({ owner: "king." + who, shoulder: px(A.S), elbow: px(A.E), wrist: px(A.W), k: 1, headH: 28 * k, headW: 19 * k, handLen: 30 * k, sleeveW: 9 * k, cuff: px(A.W), glove: px(A.W), midX, side: Math.abs(B.sy) > 0.7, fore: 1 });
      logHand({ owner: "king." + who, wrist: px(A.W), tip: px(A.tip), grip: px(A.grip), pose, k: 1, o: [0, 0], headH: 28 * k, arm: true, holds: A.spec.holds, reach: A.spec.reach, touch: A.spec.touch });
    }
    return { A, svg: halo + sl.svg + hand, d: sl.d, who };
  });
  const far = arms.filter((a) => a.A.depth < -0.3), near = arms.filter((a) => a.A.depth >= -0.3);
  // neck: base at the collar to the chin, too long, two tendons and a shade down the far side
  const ch = F_.T(0, 13.4, 2.4), a = tilt * D, chin = [Hd[0] + ch[0] * Math.cos(a) - ch[1] * Math.sin(a), Hd[1] + ch[0] * Math.sin(a) + ch[1] * Math.cos(a)], base = B.P(0, 207.5, 1.2);
  const headO = { x: chin[0] + Math.sin(a) * 13, y: chin[1] - Math.cos(a) * 13 };
  const neck = attachedNeck({ base: { x: base[0], y: base[1] }, head: headO, rot: tilt, scale: 1, jaw: 13, wTop: 2.5, wBot: 3.4, skin: pal.skin, skinS: pal.skinS, lw: 0.9 });
  const np = neckPoints({ base: { x: base[0], y: base[1] }, head: headO, rot: tilt, scale: 1, jaw: 13 });
  const tendons = [-1, 1].map((q) => brush([[base[0] + q * 1.4, base[1]], [lerp(base[0], np.tx, 0.5) + q * 0.9, lerp(base[1], np.ty, 0.5)], [np.tx + q * 1.1, np.ty]], 0.7, 0.25, pal.hollow, 0.3, 140 + q)).join("") + brush([[base[0] - side * 2.6, base[1]], [np.tx - side * 1.9, np.ty]], 1.2, 0.8, pal.skinS, 0.3, 143, `opacity="0.8"`);
  if (st.log !== 0) logHead({ owner: "king", head: [x + Hd[0] * k, y + Hd[1] * k], rot: tilt, headH: 28 * k, headW: 19 * k, jaw: [x + chin[0] * k, y + chin[1] * k], neckTop: [x + np.tx * k, y + np.ty * k], neckBase: [x + base[0] * k, y + base[1] * k], k: 1, view: Math.abs(F_.sy) > 0.7 ? "side" : F_.cy < -0.5 ? "back" : "front", hidden: false });
  const hcap = hairCap(F_, pal, hst), hT = `translate(${F(Hd[0])} ${F(Hd[1])}) rotate(${F(tilt)})`;
  const headG = `<g transform="${hT}">${cr.back}${H.skin}${hcap}${H.outline}${H.feat}${cr.front}</g>`;
  // robe, collar, train lobes (sorted back to front by depth; the two nearest short ones lap over the robe's hem)
  const robe = robeSvg(B, pal, st, side, t, sgn), collar = collarSvg(B, pal, st, side), NT = st.tongues ?? 7;
  const lobes = Array.from({ length: NT }, (_, i) => tongueSvg(B, st, i, NT, t, pal, robe.root)).sort((p, q) => p.z - q.z), lobesBack = lobes, lobesFront = [];
  const UW = st.inkW ?? 2.6, underlay = [robe.inkD, ...arms.map((r) => r.d)].map((d, i) => LK.ink(d, UW, 300 + i, 0.4)).join("") + `<g transform="${hT}">${LK.ink(H.skinD, UW * 0.9, 311, 0.3)}</g>`;
  const creep = creepSvg(B, st, t, pal, x, y, k);
  const halo = st.halo === 0 ? "" : LK.lightBlobs(Hd[0], Hd[1], [30, 22, 15], pal.halo, [0.06, 0.07, 0.09], 17, 1.15);
  const bandsK = cl(st.bands ?? 0);
  let backS = halo + creep + (bandsK > 0 ? "" : underlay + lobesBack.map((l) => l.svg).join(""));
  let body = (bandsK > 0 ? underlay + lobesBack.map((l) => l.svg).join("") : "") + far.map((a) => a.svg).join("") + lockBack + collar.svg + robe.svg + robe.threads + lobesFront.map((l) => l.svg).join("") + neck + tendons + lockFront + near.map((a) => a.svg).join("");
  if (bandsK > 0) {
    // shot 35 / 38: the solid zone parts into 5 horizontal fog bands (the face stays whole); band i slides sideways, gaps get fog; the mist zone stays
    const ys = [-262, -222, -192, -172, -158, -145], dx = (st.bandsDx ?? 18) * bandsK, pieces = [], fogs = [pal.fogS, pal.fog, pal.fogL];
    for (let i = 0; i < 5; i++) {
      const id = nid(), y0 = ys[i] + (i === 0 ? -80 : 0), y1 = ys[i + 1] - bandsK * 7 * (i < 4 ? 1 : 0), off = (i % 2 ? 1 : -1) * dx * (0.5 + 0.2 * i);
      pieces.push(`<clipPath id="${id}"><rect x="-800" y="${F(y0)}" width="1600" height="${F(Math.max(1, y1 - y0))}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${F(off)} 0)">${body}</g></g>`);
      if (i < 4) pieces.push(`<path d="${smoothD([[-26 + off, y1], [26 + off, y1], [32 + off, y1 + bandsK * 7], [-20 + off, y1 + bandsK * 7]], true, 0.3)}" fill="${fogs[i % 3]}"/>`);
    }
    const id = nid(); pieces.push(`<clipPath id="${id}"><rect x="-800" y="${ys[5]}" width="1600" height="800"/></clipPath><g clip-path="url(#${id})">${body}</g>`);
    body = pieces.join("");
  }
  const dec = k <= 5 ? 1 : 2, cp = (str) => LK.compact(str, { dec, id: nid() });   // weight only: 1 decimal in u is < 0.25 px below k 5
  backS = cp(backS); body = cp(body); const headC = cp(headG);
  const svg = `<g transform="translate(${F(x)} ${F(y)}) scale(${F(k)})">${backS}${body}${headC}</g>`;
  const toPx = (p) => [F(x + p[0] * k), F(y + p[1] * k)];
  const crownTop = Hd[1] - (14 + 40 * lerp(1, 58 / 40, pal.night)) * Math.cos(pitch * D);
  const m = { head: toPx(Hd), chin: toPx(chin), crownTip: [F(x + Hd[0] * k), F(y + crownTop * k)], shR: toPx(aR.S), shL: toPx(aL.S), elbowR: toPx(aR.E), elbowL: toPx(aL.E), wristR: toPx(aR.W), wristL: toPx(aL.W), tipR: toPx(aR.tip), tipL: toPx(aL.tip), gripR: toPx(aR.grip), gripL: toPx(aL.grip), hem: toPx(B.P(0, 20, 0)), ground: [x, y], waist: toPx(B.P(0, PH, 0)), k };
  return { svg, m, parts: { back: backS, body, head: headC }, A: { R: aR, L: aL } };
}
export const king_ = king;

// ================================================================ frame 0 and small helpers
// head centre in the body frame: crane 0 = upright on the neck, 1 = out and DOWN (st.headAhead u forward, st.headH u above the shoulder line)
function headCentre(st, crane) { return { z: lerp(0, st.headAhead ?? 33.5, crane), h: SH_H + lerp(34, st.headH ?? (st.hook ? 27 : 15.9), crane) }; }
// shot 1: scale 3.0 -> 3.4 by 2.6 s about (540, 900); waist axis x 150 -> 225 by 1.8 s; head (336, 912) -> (411, 912); fingertips (445, 860) -> (625, 852)
// v6 (FABLE-CHECK-1 fix 1 + 14, supersedes section 8 and the v5 round): the HOOK at 4.6 px/u, head (28 u = 7 % of the frame) centre at (24 % w, 37 % h) =
// (259, 710), level with Lukas's hood (508, 730); spine 28 deg at the waist + 17 at the chest; zero bob. The clawed reach hand lifts out of the fog by 0.5 s
// (fingertips from 40 u under to level, 25 u short of the hood), then closes to 8 u by 1.8 s; the far arm hangs, fingertips at -95 u. He gains 20 px by
// 1.8 s: the fog flows first (st.fogDx), the body follows 6 frames later. A creeping tongue reaches for the hind hooves (st.creep, px) every 0.8 s.
export function frame0(t = 0, o = {}) {
  if (o.look === "trace") return { look: "trace", ...EKP.frame0(t) };
  const k = 4.6, st = { k, yaw: 70, lean: 28, hook: 17, crane: 1, tilt: 8, night: 0, cold: 0, trainLen: 520, rim: 1 };
  const B = bodyFrame(st), hc = headCentre(st, 1), HC = B.P(0, hc.h, hc.z), gain = (tt) => 20 * sm(tt / 1.8), x = 259 + gain(t - 0.2) - HC[0] * k, y = 710 - HC[1] * k;
  const hood = [508, 730], u1 = sm((t - 0.5) / 1.3), lift = sm(t / 0.5), tip = [lerp(hood[0] - 25 * k, hood[0] - 8 * k, u1), lerp(hood[1] + 40 * k, hood[1], lift)];
  return { ...st, x, y, fogDx: (gain(t) - gain(t - 0.2)) / k, creep: [400, 1700], armR: { pose: "reach", tipPx: tip, pole: "up" }, armL: { pose: "hang", tipH: 95 } };
}
// sweet -> cold over 6 frames starting at t0 (s)
export const coldAt = (t, t0) => sm(cl((t - t0) * 30 / 6));
// the king's mist seam along a px segment a -> b: 3-4 fog wisps inside him lapping 4-8 u over the other thing (flat steps in LK.M fog tones)
export function mistSeam(a, b, o = {}) {
  const k = o.k ?? 3, n = o.n ?? 4, nrm = v2.nrm([b[0] - a[0], b[1] - a[1]]), nx = -nrm[1] * (o.side ?? 1), ny = nrm[0] * (o.side ?? 1), M = LK.M;
  return Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n, p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], lap = (4 + hh((o.seed ?? 0) + i * 3.1) * 4) * k, len = (b[0] - a[0] === 0 && b[1] - a[1] === 0 ? 1 : v2.len(v2.sub(b, a))) / n * 0.9;
    const pts = [[p[0] - nrm[0] * len / 2 - nx * 10 * k, p[1] - nrm[1] * len / 2 - ny * 10 * k], [p[0] + nx * lap, p[1] + ny * lap], [p[0] + nrm[0] * len / 2 - nx * 10 * k, p[1] + nrm[1] * len / 2 - ny * 10 * k]];
    return [M.fogS, M.fog, M.fogL].map((c, q) => `<path d="${smoothD(pts.map(([px, py]) => [px - nx * q * 1.6 * k, py - ny * q * 1.6 * k]), true, 0.5)}" fill="${c}"/>`).join("");
  }).join("");
}

// ================================================================ SOL FIT (FABLE-SOL-FIT.md items 1-24, Fable 3 Dec 2026; wins over FABLE-CHECK-1 items 1-10)
// look: "sol" on EK.king / EK.head / EK.hand switches to this build; without it every call draws v6 as before. Flat LK.M fills, LK.ink lines (body ~1.0 u,
// face ~0.8 u with the swell), pattern bands; the only soft light is LK.lightBlobs. He faces screen-RIGHT; st.flip or yaw < 0 mirrors him.
//   EK.king({ look: "sol", x, y, k, flip, armDown deg 0-15 (8), armR: { pose offer|reach|grip|cover|rest|hang }, armL: { pose hang }, tilt deg (20), stage, night, cold, open }, t)
//   EK.head({ look: "sol", x, y, k, view "side" (3/4 profile) | "front", tilt (0), stage, night, cold, open }, t)    EK.hand({ look: "sol", x, y, k, ang, pose })
//   stage: lure | cracks | turn | end (EK.solStage: cold >= 0.5 turn, night >= 0.9 end, >= 0.3 cracks, else lure); open 0..1 = the turn's mouth (default st.cold).
//   Origin = the ground point under the waist axis; mist line -150 u; neck root (collar) (0, -212); head 28 u; units u, y down.
const SB = 0.55, SF = 0.42, MIST = -150, NROOT = [0, -212];
const sInk = (d, w = SB, s = 1) => LK.ink(d, w, s, 0.25);
const sFill = (d, fill, w = SB, s = 1, ex = "") => `<path d="${d}" fill="${fill}"${ex ? " " + ex : ""}/>` + (w ? sInk(d, w, s) : "");
const R2 = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const lineD = (pts) => "M" + pts.map(pt).join("L");
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s];
export function solStage(st = {}) { if (st.stage) return st.stage; const c = st.cold ?? 0, n = st.night ?? 0; return c >= 0.5 ? "turn" : n >= 0.9 ? "end" : n >= 0.3 ? "cracks" : "lure"; }
// item 5 fern: stem 14 u along ang (rad), 5 pairs of 4 u side fronds
function solFern(p, ang, len = 14) {
  const u = [Math.cos(ang), Math.sin(ang)], n = [-u[1], u[0]]; let d = `M${pt(p)}L${pt(add(p, u, len))}`;
  for (let j = 0; j < 5; j++) { const q = add(p, u, 2 + j * 2.6); for (const sd of [-1, 1]) d += `M${pt(q)}L${pt([q[0] + (u[0] + n[0] * sd) * 2.83, q[1] + (u[1] + n[1] * sd) * 2.83])}`; }
  return d;
}
// item 5 pattern band along a centreline: field kRobeS, 1.2 u edges (kGold), frost ferns every 16 u leaning +15 / -15 deg in turn
function solBand(cl, w, o = {}) {
  const M = LK.M, T = tangents(cl), len = []; let acc = 0; cl.forEach((p, i) => { if (i) acc += Math.hypot(p[0] - cl[i - 1][0], p[1] - cl[i - 1][1]); len.push(acc); });
  const off = (e) => cl.map((p, i) => [p[0] - T[i][1] * e, p[1] + T[i][0] * e]), bd = poly(ribbon(cl, () => w, 0));
  let fd = ""; for (let a = 8, j = 0; a + 7 < acc; a += 16, j++) { let i = len.findIndex((v) => v >= a + 7); if (i < 0) i = cl.length - 1; fd += solFern(cl[i], Math.atan2(-T[i][1], -T[i][0]) + (j % 2 ? 15 : -15) * D); }
  return `<path d="${bd}" fill="${M.kRobeS}"/><path d="${fd}" fill="none" stroke="${M.frost}" stroke-width="0.8" stroke-linecap="round"/>` + [-1, 1].map((e) => `<path d="${lineD(off(e * (w / 2 - 0.6)))}" fill="none" stroke="${o.edge ?? M.kGold}" stroke-width="1.2"/>`).join("") + (o.ink === 0 ? "" : sInk(bd, 0.35, 77));
}
// flat steps (not a gradient): full below y0, then 3 steps of 10 u at 0.7 / 0.4 / 0.15
function fadeMask(y0) { const id = nid(); return { id, def: `<mask id="${id}" maskUnits="userSpaceOnUse" x="-500" y="-700" width="1000" height="1400"><rect x="-500" y="-700" width="1000" height="${F(y0 + 700)}" fill="#fff"/>${[0.7, 0.4, 0.15].map((a, i) => `<rect x="-500" y="${F(y0 + i * 10)}" width="1000" height="10" fill="#fff" fill-opacity="${a}"/>`).join("")}</mask>` }; }
// item 3 alder leaf 22 x 11 u, base at p, pointing ang deg; 12 saw teeth, far half 25 % kRobeS, midrib + 5 vein pairs + 0.5 u edge kGold
function solLeaf(p, ang, seed) {
  const M = LK.M, N = 24, L = 22, up = [], dn = [], wAt = (s) => 5.5 * Math.sin(Math.PI * cl(s) ** 0.8);
  for (let i = 0; i <= N; i++) { const s = i / N, th = [5, 8, 11, 14, 17, 20].includes(i) ? 0.8 : 0, w = wAt(s); up.push([s * L + th * 0.5, -(w + th)]); dn.push([s * L + th * 0.5, w + th]); }
  const od = poly(up.concat(dn.slice(1, -1).reverse())); let v = `M.5,0L${L - 1.5},0`;
  for (let j = 0; j < 5; j++) { const x = L * (0.16 + j * 0.15), w = wAt((x + 3) / L) * 0.8; v += `M${F(x)},0L${F(x + 3)},${F(-w)}M${F(x)},0L${F(x + 3)},${F(w)}`; }
  return `<g transform="translate(${F(p[0])} ${F(p[1])}) rotate(${F(ang)})">${sInk(od, 0.4, seed)}<path d="${od}" fill="${M.kTwig}"/><path d="${poly([[0, 0], ...dn.slice(1, -1), [L, 0]])}" fill="${mix(M.kTwig, M.kRobeS, 0.25)}"/><path d="${v}M${od.slice(1)}" fill="none" stroke="${M.kGold}" stroke-width="0.5" stroke-linecap="round"/></g>`;
}
// item 7 fog ribbon i: root x0 at the mist line, 10-16 u wide, 120-220 u long, two S-bends, a 1.25-turn scroll curl r 7 u; ink on the first 40 %, tip 0.6 alpha
function solFog(i, x0, t, sg) {
  const M = LK.M, w0 = 10 + 6 * hh(i * 7.3 + 1), L = 120 + 100 * hh(i * 3.1 + 5), A = 4 + 4 * hh(i + 9), ph = TAU * (hh(i * 5.7) + t / 3), N = 22;
  const c = Array.from({ length: N + 1 }, (_, j) => { const s = j / N; return [x0 + A * s ** 0.6 * Math.sin(4 * Math.PI * s + ph) - 0.22 * L * s * sg, MIST - 5 + s * L]; });
  const E = c[N], T = v2.nrm(v2.sub(E, c[N - 1])), side = i % 2 ? 1 : -1, C = add(E, [-T[1] * side, T[0] * side], 7), a0 = Math.atan2(E[1] - C[1], E[0] - C[0]), dir = Math.sign((E[0] - C[0]) * T[1] - (E[1] - C[1]) * T[0]) || 1;
  const curl = Array.from({ length: 12 }, (_, j) => { const th = (j + 1) / 12 * 2.5 * Math.PI, r = 7 * (1 - 0.55 * (j + 1) / 12); return [C[0] + r * Math.cos(a0 + dir * th), C[1] + r * Math.sin(a0 + dir * th)]; });
  const all = c.concat(curl), ws = all.map((_, j) => j <= N ? lerp(w0, 2.6, (j / N) ** 0.8) : lerp(2.6, 0.8, (j - N) / 12)), cut = Math.round(N * 0.75), col = [M.kRobe, M.fog, M.fogL][i % 3];
  const Tn = tangents(all), edge = (e) => all.slice(0, Math.round(N * 0.4) + 1).map((p, j) => [p[0] - Tn[j][1] * ws[j] / 2 * e, p[1] + Tn[j][0] * ws[j] / 2 * e]);
  return `<path d="${smoothD(ribbon(all.slice(0, cut + 1), ws.slice(0, cut + 1), 0), true, 0.3)}" fill="${col}"/><path d="${smoothD(ribbon(all.slice(cut), ws.slice(cut), 1), true, 0.3)}" fill="${col}" opacity="0.6"/>` + [-1, 1].map((e) => sInk(smoothD(edge(e), false), 0.4, 90 + i)).join("");
}
// item 4 chevrons (kRobe mixed 50 % kRobeS, 12 u, every 26 u) + 3 folds kRobeS, clipped to a shape d
function solChevrons(d, box, ax) {
  const M = LK.M; let s = "";
  for (let y = box[1] - 60; y < box[3]; y += 26) { const top = [box[0] - 10, ax, box[2] + 10].map((x) => [x, y + 0.45 * Math.abs(x - ax)]); s += `<path d="${poly(top.concat(top.slice().reverse().map((p) => [p[0], p[1] + 12])))}" fill="${mix(M.kRobe, M.kRobeS, 0.5)}"/>`; }
  return clipG(d, s);
}
// ---------------------------------------------------------------- hands (items 8-10)
const SOLP = {
  reach: { a1: 0.15, a2: 0.55, spread: 1, fan: 20 * D, thumb: { th: 1.1, a1: 0.2, a2: 0.35 }, mir: 1 },
  offer: { a1: 0.15, a2: 0.2, spread: 0.6, thumb: { th: 0.7, a1: 0.15, a2: 0.2 }, mir: -1 },
  grip: { a1: 0.5, a2: 2.3, spread: 0.75, thumb: { th: 0.35, a1: 0.5, a2: 0.6 }, mir: 1 },
  cover: { a1: 0.05, a2: 0.25, spread: 1, thumb: { th: 0.9, a1: 0.1, a2: 0.2 }, mir: 1 },
  rest: { a1: 0.2, a2: 1.0, spread: 0.9, thumb: { th: 1.0, a1: 0.1, a2: 0.4 }, mir: 1 },
  hang: { a1: 0.25, a2: 0.6, spread: 0.9, thumb: { th: 0.8, a1: 0.2, a2: 0.3 }, mir: 1 },
};
const solShape = (pose, o = {}) => handShape({ pose, P: SOLP[pose] ?? SOLP.reach, fan: (SOLP[pose] ?? SOLP.reach).fan, lobes: LOBES, w0: 2.4, w1: 1.4, knuck: 1.2, palmL: 11, palmW: 7, palmRoot: 10.4, pitch: 1.75, thumbL: 13, ...o });
// item 9 talon: 5 u, hook 60 deg toward the curl, root 1.4 u -> point 0.3 u, kTwig, one barkL glint line
function solTalons(h) {
  const M = LK.M; let s = "";
  for (const sh of h.shapes) {
    if (!sh.cl) continue; const c = sh.cl, n = c.length, e = c[n - 1], d0 = v2.nrm(v2.sub(e, c[n - 2])), dA = v2.nrm(v2.sub(c[Math.floor(n / 2)], c[0])), turn = Math.sign(dA[0] * d0[1] - dA[1] * d0[0]) || h.mir;
    const pts = [add(e, d0, -0.8), e]; let a = Math.atan2(d0[1], d0[0]), p = e; for (let j = 1; j <= 5; j++) { a += turn * (60 * D) / 5; p = add(p, [Math.cos(a), Math.sin(a)], 1); pts.push(p); }
    s += `<path d="${LK.taper(pts, 1.4, 0.3, 0, 8)}" fill="${M.kTwig}" stroke="${INK}" stroke-width="0.22"/>` + strokeP(lineD(pts.slice(1, 5).map((q) => add(q, [-d0[1] * turn, d0[0] * turn], -0.3))), 0.22, M.barkL);
  }
  return s;
}
// the hand in its wrist frame (u, fingers up): flat kSkin, kSkinS shade strip on each lobe, two tendons, swelling outline; talons except on offer (item 10)
function solHandSvg(h, o = {}) {
  const M = LK.M, skin = o.skin ?? M.kSkin, skinS = o.skinS ?? M.kSkinS, Dd = (sh) => smoothD(sh.pts, true, sh.kind === "palm" ? 0.55 : 0.32);
  const order = [...h.shapes.map((_, i) => i).filter((i) => h.shapes[i].kind === "lobe").reverse(), 0, ...h.shapes.map((_, i) => i).filter((i) => h.shapes[i].kind === "thumb")];
  let s = h.shapes.map((sh, i) => sInk(Dd(sh), SF * 0.75, 40 + i)).join("");
  for (const i of order) {
    const sh = h.shapes[i], d = Dd(sh); s += `<path d="${d}" fill="${skin}"/>`;
    if (sh.cl) s += brush(sh.cl.slice(1).map((p, j) => add(p, [h.mir * 0.55, 0])), 0.9, 0.3, skinS, 0, i);
    else { const lob = h.shapes.filter((q) => q.kind === "lobe"); s += [1, 2].map((q) => brush([[(q - 1.5) * 1.6, -0.6], lob[q].cl[0]], 0.5, 0.25, skinS, 0, 60 + q)).join(""); }
    if (sh.kind !== "palm") s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="0.22" stroke-linejoin="round"/>`;
  }
  return s + (o.talons === 0 || h.pose === "offer" ? "" : solTalons(h));
}
function solHandPublic(o) {
  const k = o.k ?? 10, ang = o.ang ?? 0, pose = o.pose ?? "reach", h = solShape(pose, { flip: o.flip }), a = ang * D, at = (p) => [o.x + R2(p, a)[0] * k, o.y + R2(p, a)[1] * k];
  const m = { wrist: [o.x, o.y], tip: at(h.tip), grip: at(h.grip) };
  if (o.owner) logHand({ owner: o.owner, wrist: m.wrist, tip: m.tip, grip: m.grip, pose, k: 1, o: [0, 0], headH: 28 * k, arm: o.arm ?? true, cover: o.cover });
  return { svg: `<g transform="translate(${F(o.x)} ${F(o.y)}) rotate(${F(ang)}) scale(${F(k)})">${solHandSvg(h, o)}</g>`, m };
}
// ---------------------------------------------------------------- head (items 11-24). Head-local u, centre (0, 0), face to +x, y down; 28 u high.
const mirX = (pts) => pts.map((p) => [-p[0], p[1]]);
const both = (half) => half.concat(mirX(half).reverse());
const SOLG = {
  side: {   // item 11: brow + nose ONE straight line hairline (3.6, -9.2) -> tip (9.5, 4.6) = 15 u; tip 5 u before the lips (x 4.4); chin pointed; jaw straight to the ear
    face: [[3.6, -9.4], [6.6, -8.8], [8.6, -5.2], [7.8, -2.4], [8.4, 1], [9.5, 4.6], [7, 5.6], [5, 6.4], [4.7, 7.1], [4.4, 7.6], [4.8, 8.5], [4.3, 9.7], [5.4, 13], [-7.5, 3.4], [-9, -2], [-7, -9]], jawFrom: 10,
    shade: [[3.6, -9.2], [6.6, -8.8], [8.6, -5.2], [7.8, -2.4], [8.4, 1], [9.5, 4.6]], jawShade: [[5.4, 13], [-7.5, 3.4], [-6.8, 2.2], [4.4, 11.4]],
    cap: [[3.6, -9.4], [0.5, -12.8], [-4, -14.4], [-10, -13.4], [-14.5, -8], [-14, -2], [-10.5, 1.5], [-7.5, 0.4], [-5.5, -3.5], [-2, -6.4], [1.6, -8]],
    bands: [[[2.4, -11.4], [-8.5, -15.2]], [[3.4, -9.6], [-8, -12.2]], [[1.2, -8.2], [-8.4, -9.4]], [[-1.8, -6.6], [-9.4, -7]], [[-4.8, -4.4], [-10.6, -5.2]]], bun: [-13, -10],
    ears: [[[-7.5, -1], -1]], eyes: [[[0.9, -2.3], [5.4, -2.9]]], mouth: [[4.4, 7.6], [1.6, 7.75], [-1.2, 7.4], [-2.2, 6.1]], lip: [[4.1, 8.9], [2.2, 9.2], [0.6, 9]],
    turn: [{ a: [4.6, 7.4], c: [-5.5, 1.6], cu: [-1.2, 7.6], cl: [-1.5, 12.6] }], pivot: [-7.5, -1], drop: 14,
    locks: { front: [[-3, -9.6], [-4, -8.4], [-5.2, -6.8], [-6.4, -5.4], [-7.4, -7.4], [-8.6, -4.8]], back: [[-9.5, 1], [-11.5, -1], [-13, -4], [-14, -7.5], [-12, -12.5], [-9, -14], [-10, -4], [-12.8, 0.5]] },
    ringNear: [[4.2, -10.4], [0.5, -9.6], [-4, -9.2], [-8, -10], [-11.5, -12]], ringFar: [[4.2, -10.4], [1, -13.6], [-4, -15.2], [-9, -15], [-11.5, -12]],
    antlers: [[[-5, -9.8], [-12, -30], [-30, -33], -1], [[1, -13.2], [8, -34], [30, -34], 1]],
    crack1: { m: [[0.9, 0.9], [-0.8, 4.2], [0.6, 7.6]] },
    crack3: [[[-6.8, -2.4], [-5.8, -1.2], [-3.2, 0.4], [-0.6, 2], [0.2, 4.4], [-2, 6]], [[-6.6, 1.2], [-4, 3], [-3.2, 5.6], [-0.4, 7.6], [2.4, 9.6]], [[-6.2, 2.4], [-4.5, 4.6], [-1.5, 6.8], [1.5, 9.2], [3.5, 11.2]]],
    bandCracks: [[[-2.6, -6.6], [-4.6, -7.4], [-7, -7]], [[0.4, -8.6], [-1.4, -10], [-3.6, -10.2]]], patch: [-1.5, 3.5],
  },
};
{ // item 24 the front view: the same parts mirrored, ears out to both sides, the shade half split at the nose (the screen-left half in shade)
  const fr = [[0, -10.4], [4.2, -10], [7.2, -7], [7.6, -2.5], [7, 2], [5.2, 8], [2.8, 11.4], [0, 13.6]];
  SOLG.front = { face: both(fr), jawFrom: 99, shade: [[0, -10.4], [0.2, -9.2], [0.6, 4.6], [0, 13.6], ...mirX(fr).reverse().slice(1, -1)], jawShade: null,
    cap: both([[0, -10.6], [4.4, -10.2], [7.6, -7], [8.4, -3], [9.6, -6], [9.2, -12], [4, -15], [0, -15.6]]),
    bands: [[[0, -10.6], [7.6, -11]], [[0.6, -10.4], [8.8, -6.4]], [[0, -10.6], [-7.6, -11]], [[-0.6, -10.4], [-8.8, -6.4]], [[0, -11], [0, -15.4]]], bun: null,
    ears: [[[7.4, -1], 1], [[-7.4, -1], -1]], eyes: [[[5.6, -2.2], [1.3, -2.6]], [[-5.6, -2.2], [-1.3, -2.6]]], nose: [[0.2, -9.2], [0.6, 4.4], [-1, 5]],
    mouth: [[-3.6, 6.3], [-2.6, 7.5], [0, 7.8], [2.6, 7.5], [3.6, 6.3]], lip: [[-1.6, 9], [0, 9.2], [1.6, 9]],
    turn: [{ a: [0, 7.6], c: [6.2, 1.6], cu: [3, 8.4], cl: [3, 13.4] }, { a: [0, 7.6], c: [-6.2, 1.6], cu: [-3, 8.4], cl: [-3, 13.4] }], pivot: null, drop: 3,
    locks: { front: [[8.2, -6], [8.8, -3.5], [9, -1], [-8.2, -6], [-8.8, -3.5], [-9, -1]], back: [[9, -8], [9.6, -4], [9.4, 0], [8.6, 3], [-9, -8], [-9.6, -4], [-9.4, 0], [-8.6, 3]] },
    ringNear: [[-8.8, -8], [-4.4, -10.6], [0, -11.4], [4.4, -10.6], [8.8, -8]], ringFar: null,
    antlers: [[[5.5, -11.2], [12, -32], [30, -33], 1], [[-5.5, -11.2], [-12, -32], [-30, -33], -1]],
    crack1: { m: [[5.6, 0.9], [6.4, 4.2], [4.8, 7.6]] },
    crack3: [[[7.6, -0.4], [6.2, 1], [4.4, 2.4], [4.8, 4.6], [3.6, 6.3]], [[7.4, 1.6], [5.2, 3.6], [5.6, 6.2], [4.4, 8.6], [2.4, 10.4]], [[7.2, 3.2], [6.4, 5.8], [5.6, 8.4], [3.8, 10.4], [1.6, 12.4]]],
    bandCracks: [[[6.6, -7.8], [7.4, -9.8], [7, -12]], [[4.4, -10.4], [5.4, -12.6], [4.6, -14.6]]], patch: [4.6, 3.5] };
}
// a forked crack: clean curved INK line 0.6 u, two forks 2-3 u at 40 % and 70 % (items 21, 23)
function solCrack(m, seed, w = 0.6) {
  const c = m.length === 3 ? sampleQ(m[0], m[1], m[2], 8) : crSample(m, 4), n = c.length; let s = brush(c, w, 0.2, INK, 0, seed);
  [0.4, 0.7].forEach((u, j) => { const i = Math.round(u * (n - 1)), T = v2.nrm(v2.sub(c[Math.min(n - 1, i + 1)], c[i - 1])), sd = j ? -1 : 1, Lf = 2 + hh(seed + j) , dir = R2(T, sd * 50 * D);
    s += brush(sampleQ(c[i], add(c[i], dir, Lf * 0.5), add(add(c[i], dir, Lf), T, 0.4), 3), w * 0.8, 0.15, INK, 0, seed + j + 1); });
  return s;
}
// item 15/16 a hanging lock in head-centre world space: anchor a, 25-55 u, 2.5 -> 1 u, two S-bends; kHair + one kRobe shade band; drop (flowerL) if drop
function solLock(a, j, t, col, drop, under) {
  const M = LK.M, L = 25 + 30 * hh(j * 3.3 + 2), A = 1.2 + 1.4 * hh(j * 1.7), ph = TAU * hh(j * 2.9), sw = 1.2 * Math.sin(TAU * t / 2.4 + j);
  const pts = Array.from({ length: 13 }, (_, i) => { const s = i / 12; return [a[0] + A * Math.sin(4 * Math.PI * s * 0.5 + ph) * s - A * Math.sin(ph) * s + sw * s * s, a[1] + s * L]; });
  const d = LK.taper(pts, 2.5, 1, 0.05, j + 3); let s = sInk(d, 0.3, 110 + j) + `<path d="${d}" fill="${col}"/>` + brush(pts.slice(1, -1).map((p) => [p[0] + 0.55, p[1]]), 0.7, 0.25, M.kRobe, 0, j);
  if (under != null) s += clipG(`M-200,${F(under)}H200V400H-200Z`, `<path d="${d}" fill="${M.fogL}"/>`);
  const e = pts[12], dd = (p) => `M${pt(p)}Q${pt([p[0] + 1.8, p[1] + 2.2])} ${pt([p[0], p[1] + 3.5])}Q${pt([p[0] - 1.8, p[1] + 2.2])} ${pt(p)}Z`;
  if (drop >= 0) { const q = [e[0], e[1] + 60 * drop * drop]; s += `<path d="${dd(q)}" fill="${M.flowerL}" stroke="${INK}" stroke-width="0.25"/><path d="M${pt([q[0] - 0.4, q[1] + 1.6])}L${pt([q[0] - 0.5, q[1] + 2.6])}" stroke="#fff" stroke-width="0.35" stroke-linecap="round"/>`; }
  return s;
}
// item 17 an antler branch (local): main curve + 3 forks, kTwig 2 -> 0.6 u, top edge barkL; returns { svg, cat: anchors for catkins, ice: anchors for icicles }
function solAntler([p0, c, p1, sd], seed) {
  const M = LK.M, main = sampleQ(p0, c, p1, 10), Tm = tangents(main), twigs = [[0.35, 10], [0.6, 8], [0.82, 6]].map(([u, L], j) => { const i = Math.round(u * 10), dir = R2(Tm[i], -sd * (55 - j * 8) * D); return sampleQ(main[i], add(main[i], R2(dir, sd * 15 * D), L * 0.5), add(main[i], dir, L), 4); });
  const tw = (pts, w0) => `<path d="${LK.taper(pts, w0, 0.6, 0, seed)}" fill="${M.kTwig}"/>` + strokeP(lineD(pts.slice(0, -1).map((p) => [p[0], p[1] - w0 * 0.3])), 0.4, M.barkL);
  const ink = [main, ...twigs].map((p, j) => sInk(LK.taper(p, j ? 1.3 : 2, 0.6, 0, seed), 0.3, seed + j)).join("");
  return { svg: ink + tw(main, 2) + twigs.map((p) => tw(p, 1.3)).join(""), cat: [main[3], main[5], main[8], main[10], twigs[0][4], twigs[1][4]], ice: [main[4], main[7], main[9]] };
}
// items 18/19: catkin chain (2 x 6 beads r 0.9 on a 2 u thread, world down, swing +-8 deg lagging 0.2 s) and icicle (7-12 u, root 1.6, flowerL + white edge)
function solCatkin(a, j, t, col) { const sw = 8 * D * Math.sin(TAU * (t - 0.2) / 2.4 + j * 0.7), dn = [Math.sin(-sw), Math.cos(sw)], top = add(a, dn, 2); let s = strokeP(lineD([a, top]), 0.25, INK);
  for (let r = 0; r < 6; r++) for (const cx of [-0.9, 0.9]) { const q = add(add(top, dn, 0.9 + r * 1.8), [dn[1], -dn[0]], cx); s += `<circle cx="${F(q[0])}" cy="${F(q[1])}" r="0.9" fill="${col}" stroke="${INK}" stroke-width="0.2"/>`; }
  return s; }
function solIcicle(a, j) { const L = 7 + 5 * hh(j * 4.1 + 3), d = poly([[a[0] - 0.8, a[1]], [a[0] + 0.8, a[1]], [a[0] + 0.1, a[1] + L]]); return `<path d="${d}" fill="${LK.M.flowerL}" stroke="${INK}" stroke-width="0.22"/>` + strokeP(lineD([[a[0] - 0.4, a[1] + 0.6], [a[0], a[1] + L * 0.8]]), 0.3, "#fff"); }
// the head: { main (head-local: put inside rotate(rot)), back, hangB, hangF (head-centre world: no rotation) }, rot deg; o.underlight for the turn
function solHead(st, t, rot = 0) {
  const M = LK.M, G = SOLG[st.view === "front" ? "front" : "side"], stage = solStage(st), night = st.night ?? { lure: 0, cracks: 0.5, turn: 0.5, end: 1 }[stage], a = rot * D, W = (p) => R2(p, a);
  const op = stage === "turn" ? cl(st.open ?? st.cold ?? 1) : 0, end = stage === "end", side = G === SOLG.side;
  // the jaw drops for the turn: face points from jawFrom on rotate about the ear root (side) or move down (front)
  const jaw = (p, i) => !op ? p : side ? (i >= G.jawFrom || p[1] > 7.7 ? add(G.pivot, R2(v2.sub(p, G.pivot), G.drop * op * D)) : p) : p[1] > 7.7 ? [p[0], p[1] + G.drop * op * cl((p[1] - 7.7) / 3)] : p;
  const faceP = G.face.map(jaw), fd = smoothD(faceP, true, 0.22), faceCol = end ? mix(M.kSkinS, M.sky1, 0.3) : mix(M.kSkin, M.skin, 0.2);
  let face = sInk(fd, SF, 201) + `<path d="${fd}" fill="${faceCol}"/>`;
  const inner = (end ? `<path d="${lozD(G.patch[0], G.patch[1], 5, 6, -10)}" fill="${mix(M.kSkin, M.kSkinS, 0.4)}"/>` : `<path d="${poly(G.shade)}" fill="${M.kSkinS}"/>`) + (G.jawShade ? `<path d="${poly(G.jawShade.map(jaw))}" fill="${op ? M.fogL : M.kSkinS}"/>` : "");
  face += clipG(fd, inner);
  if (G.nose) face += brush(G.nose.slice(0, 2), 0.35, 0.5, INK, 0, 205) + brush([G.nose[1], G.nose[2]], 0.4, 0.2, INK, 0, 206);
  else face += strokeP(lineD([[3.6, -9.2], [9.5, 4.6]]), 0.3, mix(M.kSkinS, INK, 0.3));
  // item 12 eyes: slit 4.5 x 1.0, half-lidded, opening kEye, upper lid ink 0.8 -> 0.3; glow r 5 at 0.22 (r 8 at 0.4 at the end)
  let glow = "";
  for (const [o, i] of G.eyes) { const mid = [(o[0] + i[0]) / 2, (o[1] + i[1]) / 2]; face += `<path d="M${pt(o)}Q${pt([mid[0], mid[1] - 1])} ${pt(i)}Q${pt([mid[0], mid[1] + 1])} ${pt(o)}Z" fill="${M.kEye}"/>` + `<path d="${LK.taper(sampleQ(o, [mid[0], mid[1] - 1], i, 6), 0.8, 0.3, 0, 207)}" fill="${INK}"/>`;
    glow += LK.lightBlobs(mid[0], mid[1], [end ? 8 : 5], M.kEye, [end ? 0.4 : 0.22], 31, 1); }
  // items 13 / 22 mouth: the lure line + lower-lip shade, or the turn crescent with 10 + 10 needle teeth (kHair), inside INK
  if (!op) face += brush(G.mouth, 0.55, 0.35, INK, 0, 208) + brush(G.lip, 2, 0.6, M.kSkinS, 0, 209);
  else for (const h of G.turn) {
    const up = sampleQ(h.a, h.cu, h.c, 14), lo = sampleQ(jaw([h.a[0], h.a[1] + 0.4], 99), jaw(lerp2(h.cu, h.cl, op), 99), h.c, 14), md = poly(up.concat(lo.slice().reverse()));
    let teeth = ""; for (let j = 0; j < 10; j++) for (const [arr, other, L, off] of [[up, lo, 4, 0.5], [lo, up, 3.5, 1]]) {
      const s = (j + off) / 10.5, i = Math.min(13, Math.round(s * 14)), p = arr[i], q = other[i], gap = v2.len(v2.sub(q, p)), dir = v2.nrm(v2.sub(q, p)), Tt = v2.nrm(v2.sub(arr[i + 1], arr[Math.max(0, i - 1)])), Lt = Math.min(L, gap * 0.62);
      if (Lt > 0.3) teeth += `<path d="${poly([add(p, Tt, -0.5), add(p, Tt, 0.5), add(p, dir, Lt)])}" fill="${M.kHair}" stroke="${INK}" stroke-width="0.12"/>`; }
    face += `<path d="${md}" fill="${INK}"/>${teeth}` + sInk(md, 0.3, 210);
  }
  // items 21 / 23 cracks
  if (stage === "cracks") face += solCrack(G.crack1.m, 220);
  if (end) face += G.crack3.map((m, j) => solCrack(m, 230 + j * 5)).join("");
  // item 15 hair: cap, 5 bands 3 u parted at the brow swept back to a 12 u bun (one kRobe shade band each); item 14 ear 13 u lying back 10 deg
  const cd = smoothD(G.cap, true, 0.4); let hair = sInk(cd, SF, 240) + `<path d="${cd}" fill="${M.kHair}"/>`;
  if (G.bun) { const bd = lozD(G.bun[0], G.bun[1], 6, 6, 0); hair += sInk(bd, SF, 241) + `<path d="${bd}" fill="${M.kHair}"/>` + brush(sampleQ([G.bun[0] + 3, G.bun[1] - 3], [G.bun[0] - 4, G.bun[1] - 4], [G.bun[0] - 2, G.bun[1] + 4], 6), 0.8, 0.3, M.kRobe, 0, 242); }
  G.bands.forEach(([p0, p1], j) => { const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], o = v2.nrm(v2.sub(mid, [-3, -3])), c = sampleQ(p0, add(mid, o, 2.2), p1, 8), d = LK.taper(c, 3, 2.2, 0, 250 + j);
    hair += sInk(d, 0.3, 250 + j) + `<path d="${d}" fill="${M.kHair}"/>` + brush(c.slice(1, -1).map((p) => add(p, o, -0.9)), 0.8, 0.3, M.kRobe, 0, 260 + j); });
  if (end) hair += G.bandCracks.map((m, j) => solCrack(m, 270 + j * 3, 0.45)).join("");
  let ears = "";
  for (const [r, sx] of G.ears) { const tip = [r[0] + sx * 12.8, r[1] - 2.26], e = `M${pt([r[0] + sx * -1.3, r[1] - 2.1])}Q${pt([r[0] + sx * 5, r[1] - 4.6])} ${pt(tip)}Q${pt([r[0] + sx * 5.5, r[1] + 1.4])} ${pt([r[0] + sx * 0.3, r[1] + 2.4])}Z`, ei = `M${pt([r[0] + sx * 0.4, r[1] - 1])}Q${pt([r[0] + sx * 5, r[1] - 2.8])} ${pt([tip[0] - sx * 1.8, tip[1] + 0.2])}Q${pt([r[0] + sx * 5, r[1] + 0.6])} ${pt([r[0] + sx * 0.6, r[1] + 1.2])}Z`;
    ears += sInk(e, SF, 280) + `<path d="${e}" fill="${end ? faceCol : mix(M.kSkin, M.skin, 0.2)}"/><path d="${ei}" fill="${M.kSkinS}"/>`; }
  // item 17 crown: twig circlet 2 u on the brow + 2 antler branches forking 3 times (span 60 u, 22 u over the skull)
  const ring = (pts) => sInk(LK.taper(pts, 2, 2, 0, 290), 0.3, 290) + `<path d="${LK.taper(pts, 2, 2, 0, 290)}" fill="${M.kTwig}"/>` + strokeP(lineD(pts.map((p) => [p[0], p[1] - 0.6])), 0.4, M.barkL);
  const ants = G.antlers.map((A, j) => solAntler(A, 300 + j * 7));
  const crownBack = (G.ringFar ? ring(G.ringFar) : "") + ants.map((x) => x.svg).join(""), crownFront = ring(G.ringNear);
  // hanging things (world down): catkins (items 18, 20-22), icicles (19), locks (15-16)
  const cat = ants.flatMap((x) => x.cat).map(W), ice = ants.flatMap((x) => [x.ice[0], x.ice[2], x.ice[1]]).map(W), nIce = Math.round(3 + 3 * night);
  const twigCh = { cracks: [2, 9], turn: [2, 6, 9] }[stage] ?? [], beadCol = stage === "lure" ? M.kGold : M.frost;
  let hangF = end ? "" : cat.map((p, j) => solCatkin(p, j, t, twigCh.includes(j) ? M.twig : beadCol)).join("");
  hangF += [0, 3, 1, 4, 2, 5].slice(0, nIce).map((j) => solIcicle(ice[j], j)).join("");
  const DROPS = [0, 1, 3, 4, 6, 7, 9, 10, 12], fall = Math.floor(t / 1.2) % 9, fu = t / 1.2 - Math.floor(t / 1.2), jawY = W(jaw([5.4, 13], 99))[1] + 0.5;
  const lockAll = G.locks.front.map((p) => [p, 1]).concat(G.locks.back.map((p) => [p, 0]));
  let hangB = "", lockF = "";
  lockAll.forEach(([p, fr], j) => { const di = DROPS.indexOf(j), s = solLock(W(p), j, t, end && !fr ? M.kTwig : M.kHair, di < 0 ? -1 : di === fall ? fu : 0, op ? jawY : null); if (fr) lockF += s; else hangB += s; });
  const under = op ? LK.lightBlobs(...W([0, 13]), [20], M.flowerL, [0.3], 41, 1) : "";
  return { main: crownBack + hair + ears + face + crownFront, glow, hangB, hangF: lockF + hangF, under, stage, night };
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function solHeadPublic(st, t) {
  const k = st.k ?? 16, x = st.x ?? 540, y = st.y ?? 700, rot = st.tilt ?? 0, H = solHead(st, t, rot);
  const svg = `<g transform="translate(${F(x)} ${F(y)}) scale(${F(k)})">${H.hangB}<g transform="rotate(${F(rot)})">${H.main}${H.glow}</g>${H.under}${H.hangF}</g>`;
  if (st.owner) logHead({ owner: st.owner, head: [x, y], rot, headH: 28 * k, headW: 19 * k, jaw: [x, y + 13 * k], neckTop: [x, y], neckBase: [x, y], k: 1, view: st.view === "front" ? "front" : "side", hidden: true });
  return { svg: LK.compact(svg, { dec: 2, id: nid() }), m: { head: [x, y], k } };
}
// ---------------------------------------------------------------- the body (items 1-7): the hook
// item 6 the reaching arm: sleeve 70 u from S along d (armDown deg), trumpet mouth 48 u hanging, lining kRobeS, a 12 u band round the mouth, bare forearm 40 u, 4.5 u
function solArm(S, deg, pose, t, hang) {
  const M = LK.M, d = hang ? [Math.sin(-4 * D), Math.cos(4 * D)] : [Math.cos(deg * D), Math.sin(deg * D)], m = [-d[1], d[0]];
  let sl, band, lin, Fa0, len;
  if (!hang) {
    const C = add(S, d, 70), Mb = add(add(C, m, 48), d, 6);
    sl = `M${pt(add(S, m, -7))}L${pt(C)}Q${pt(add(add(C, m, 24), d, 6))} ${pt(Mb)}Q${pt(add(add(S, d, 34), m, 44))} ${pt(add(S, m, 12))}Z`;
    band = sampleQ(add(C, d, -6.5), add(add(C, m, 24), d, 0), add(Mb, d, -6.5), 10);
    lin = `M${pt(C)}Q${pt(add(add(C, m, 24), d, 14))} ${pt(Mb)}Q${pt(add(add(C, m, 24), d, 3))} ${pt(C)}Z`; Fa0 = add(add(C, m, 9), d, 2); len = 40;
  } else {   // the hanging arm: sleeve 50 u to the mouth centre, mouth 30 u, forearm to fingertips at -95 u
    const C = add(S, d, 50), mo = [1, 0];
    sl = `M${pt(add(S, mo, -7))}L${pt(add(S, mo, 7))}Q${pt(add(add(S, d, 30), mo, 9))} ${pt(add(C, mo, 15))}L${pt(add(C, mo, -15))}Q${pt(add(add(S, d, 30), mo, -9))} ${pt(add(S, mo, -7))}Z`;
    band = sampleQ(add(add(C, mo, -14.5), d, -6), add(C, d, -5.4), add(add(C, mo, 14.5), d, -6), 8);
    lin = `M${pt(add(C, mo, -15))}Q${pt(add(C, d, 5))} ${pt(add(C, mo, 15))}Q${pt(add(C, d, 1))} ${pt(add(C, mo, -15))}Z`; Fa0 = add(C, d, -2); len = Math.max(12, (-95 - 31 - Fa0[1]) / d[1]);
  }
  const W = add(Fa0, d, len), fa = poly(ribbon([Fa0, add(Fa0, d, len / 2), W], [4.5, 4.4, 4.1], 0));
  const P = SOLP[pose] ? pose : "reach", ang = Math.atan2(d[0], -d[1]) / D + (P === "reach" ? 30 : 0), h = solShape(P), at = (p) => add(W, R2(p, ang * D));
  const svg = sInk(sl, SB, 400) + `<path d="${sl}" fill="${M.kRobe}"/>` + solChevrons(sl, [S[0] - 40, S[1] - 20, S[0] + 90, S[1] + 70], S[0] + 30)
    + clipG(sl, solBand(band, 12, { ink: 0 })) + sInk(lin, 0.4, 401) + `<path d="${lin}" fill="${M.kRobeS}"/>`
    + sInk(fa, 0.4, 402) + `<path d="${fa}" fill="${M.kSkin}"/>` + brush([add(Fa0, m, 1.4), add(W, m, 1.3)], 1.4, 1.1, M.kSkinS, 0, 403)
    + `<g transform="translate(${F(W[0])} ${F(W[1])}) rotate(${F(ang)})">${solHandSvg(h)}</g>`;
  return { svg, S, E: add(S, d, hang ? 30 : 45), W, tip: at(h.tip), grip: at(h.grip), pose: P, d: sl };
}
function solKing(st, t) {
  const M = LK.M, x = st.x ?? 540, y = st.y ?? 1700, k = st.k ?? 3, flip = st.flip || (st.yaw ?? 40) < 0 ? -1 : 1, rot = st.tilt ?? 20;
  const nd = 5 * D, E = add(NROOT, [Math.cos(nd), Math.sin(nd)], 26), Hc = v2.sub(E, R2([-4, 8], rot * D)), skullTop = Math.min(...[[-1, -14], [3, -13.6], [-5, -13.6]].map((p) => Hc[1] + R2(p, rot * D)[1])), hump = skullTop - 14;
  // item 1 the mantle: one round hump behind the neck (top 14 u over the skull), falling to the mist line
  const robe = smoothD([[7, -205], [-4, -213], [-12, hump + 5], [-27, hump], [-44, hump + 6], [-57, -214], [-65, -186], [-68, -150], [-21, -148], [26, -150], [19, -172], [11, -193]], true, 0.45);
  const folds = [[-41, -226, -46, -150, -30], [-9, -205, -14, -150, -1]].map(([x0, y0, x1, y1, x2]) => `<path d="${poly([[x0, y0], [x0 + 2.5, y0], [x2, y1], [x1, y1]])}" fill="${M.kRobeS}"/>`).join("");
  const body = sInk(robe, SB, 410) + `<path d="${robe}" fill="${M.kRobe}"/>` + solChevrons(robe, [-80, hump, 40, -140], -18) + clipG(robe, folds);
  // item 7 the fog body: 9 ribbons from the mist line; fills kRobe / fog / fogL in turn
  const fog = Array.from({ length: 9 }, (_, i) => [[4, 0, 6, 2, 8, 1, 5, 3, 7][i]]).map(([i]) => solFog(i, lerp(-60, 20, i / 8), t, 1)).join("");
  // item 5 two front bands 13 u, collar to the mist line, fading over the first 30 u of the ribbons
  const fm = fadeMask(MIST), bands = `<defs>${fm.def}</defs><g mask="url(#${fm.id})">` + [[[4, -200], [11, -176], [16, -150], [19, -118]], [[-12, -204], [-13, -176], [-12, -150], [-11, -118]]].map((c) => solBand(crSample(c, 6), 13)).join("") + "</g>";
  // item 6 arms: near = armR (reach / offer / ...), far = armL (hangs, fingertips at -95 u)
  const near = solArm([8, -184], cl(st.armDown ?? 8, 0, 15), st.armR?.pose ?? "offer", t, (st.armR?.pose ?? "offer") === "hang"), far = solArm([-14, -188], 0, st.armL?.pose ?? "hang", t, (st.armL?.pose ?? "hang") === "hang");
  // items 2, 3 neck (6 u, 26 u bare, level), gold ring 2 u at the collar, 7 leaves (3 up, 4 down)
  const nk = poly(ribbon([NROOT, lerp2(NROOT, E, 0.5), add(E, [1.5, 0.3])], [6, 6, 6], 0)), H = solHead(st, t, rot), turn = H.stage === "turn";
  const nT = [Math.cos(nd), Math.sin(nd)], nN = [-nT[1], nT[0]], rc = add(NROOT, nT, 5), ring = poly([add(add(rc, nN, 3.6), nT, -1), add(add(rc, nN, 3.6), nT, 1), add(add(rc, nN, -3.6), nT, 1), add(add(rc, nN, -3.6), nT, -1)]);
  const neck = sInk(nk, SF, 420) + `<path d="${nk}" fill="${turn ? M.fogL : M.kSkin}"/>` + `<path d="${poly([add(NROOT, nN, 0.3), add(E, nN, 0.3), add(E, nN, 3), add(NROOT, nN, 3)])}" fill="${turn ? mix(M.fogL, M.kSkinS, 0.3) : M.kSkinS}"/>` + sInk(ring, 0.3, 421) + `<path d="${ring}" fill="${M.kGold}"/>`;
  const leaves = (angs, s0) => angs.map((a, j) => solLeaf(add(NROOT, [Math.cos(a * D), Math.sin(a * D)], 3), a, s0 + j)).join("");
  const headG = `<g transform="translate(${F(Hc[0])} ${F(Hc[1])})">${H.hangB}<g transform="rotate(${F(rot)})">${H.main}${H.glow}</g>${H.under}</g>`, hangF = `<g transform="translate(${F(Hc[0])} ${F(Hc[1])})">${H.hangF}</g>`;
  const inner = far.svg + body + fog + bands + leaves([-160, -125, -92], 430) + neck + headG + near.svg + leaves([170, 135, 100, 62], 440) + hangF;
  const svg = `<g transform="translate(${F(x)} ${F(y)}) scale(${F(k * flip)} ${F(k)})">${LK.compact(inner, { dec: k <= 5 ? 1 : 2, id: nid() })}</g>`;
  const px = (p) => [F(x + p[0] * k * flip), F(y + p[1] * k)];
  if (st.log !== 0) for (const [A, who] of [[near, "R"], [far, "L"]]) {
    logArm({ owner: "king." + who, shoulder: px(A.S), elbow: px(A.E), wrist: px(A.W), k: 1, headH: 28 * k, headW: 19 * k, handLen: 30 * k, sleeveW: 9 * k, cuff: px(A.W), glove: px(A.W), midX: x, side: true, fore: 1, under: who === "L" });
    logHand({ owner: "king." + who, wrist: px(A.W), tip: px(A.tip), grip: px(A.grip), pose: A.pose, k: 1, o: [0, 0], headH: 28 * k, arm: true, holds: st["arm" + who]?.holds, reach: st["arm" + who]?.reach, touch: st["arm" + who]?.touch });
  }
  const chin = add(Hc, R2([5.4, 13], rot * D));
  if (st.log !== 0) logHead({ owner: "king", head: px(Hc), rot, headH: 28 * k, headW: 19 * k, jaw: px(chin), neckTop: px(E), neckBase: px(NROOT), k: 1, view: "side", hidden: false });
  const m = { head: px(Hc), chin: px(chin), crownTip: px([Hc[0], skullTop - 22]), shR: px(near.S), shL: px(far.S), elbowR: px(near.E), elbowL: px(far.E), wristR: px(near.W), wristL: px(far.W), tipR: px(near.tip), tipL: px(far.tip), gripR: px(near.grip), gripL: px(far.grip), hem: px([0, MIST]), ground: [x, y], waist: px([0, MIST]), k };
  return { svg, m, parts: { back: "", body: svg, head: "" }, A: { R: near, L: far } };
}
// the hands-row cell of the model sheet: a sleeve mouth with its band (item 5), the bare forearm and the hand; x, y = the cuff centre px, ang deg (0 = forearm up)
export function solHandCell(o = {}) {
  const k = o.k ?? 7, pose = o.pose ?? "offer", M = LK.M, cuff = poly(ribbon([[0, 6], [0, -6]], [24, 26], 0)), fa = poly(ribbon([[0, 0], [0, -22]], [4.5, 4.1], 0)), h = solShape(pose);
  const s = sInk(fa, 0.4, 500) + `<path d="${fa}" fill="${M.kSkin}"/>` + brush([[1.3, 0], [1.2, -22]], 1.4, 1.1, M.kSkinS, 0, 501) + `<g transform="translate(0 -22) rotate(${F(o.handAng ?? 0)})">${solHandSvg(h)}</g>` + sInk(cuff, SB, 502) + `<path d="${cuff}" fill="${M.kRobe}"/>` + clipG(cuff, solBand(crSample([[-13, 0], [0, 0.6], [13, 0]], 4), 12, { ink: 0 }));
  return `<g transform="translate(${F(o.x)} ${F(o.y)}) rotate(${F(o.ang ?? 0)}) scale(${F(k)})">${LK.compact(s, { dec: 2, id: nid() })}</g>`;
}
