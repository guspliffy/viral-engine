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
//   EK.frame0(t) -> the king's state for shot 1 (section 8: head (336, 912), crown to hem 642 px at t 0, he GAINS: waist axis x 150 -> 225 by 1.8 s)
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
//          shoulder (the mantis fold) = pole "up", the default for every pose but hang. The trumpet sleeve stops mid-forearm (30 u of forearm bare); its drape hangs 40 u
//          and frays into fog tongues.
//   TRAIN  trainLen u (420; 300-600) | flow (1) | bands 0..1 (shot 35: the solid zone parts into 5 horizontal fog bands, the face stays whole; 38 backwards) | bandsDx u
//   m  { head, chin, crownTip, shR, shL, elbowR, elbowL, wristR, wristL, tipR, tipL, gripR, gripL, hem, ground, waist, k } in px.
// HAND pose (EK.hand / inside the king): reach (blade of four, thumb under) | offer (palm up, cupped) | grip (lobes round a forearm of radius gripR, overlap the thumb by 6) | cover (palm on
//   the brow, fingers down) | close (round the flower) | rest (palm on the back of the fist, lobes draped). Palm 11 x 7, lobes 19 / 21 / 19 / 15 (2.6 -> 1.2, one soft hook at 60 %,
//   last 5 u = the frost tone), thumb 13 set low; no knuckles, nails, creases; tips side by side. Origin = the wrist, fingers up (-y); EK.hand takes x, y = wrist px, ang deg, k.
//   Every hand calls logHand once, every arm logArm once (own units = px, k 1).
import { hash, INK } from "./legend.mjs";
import * as LK from "./legend-erlking-look.mjs";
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
    robe: mix(M.kRobe, M.kRobeS, 0.08 * p), robeS: M.kRobeS, robeD: mix(M.kRobeS, INK, 0.4), robeL: mix(M.kRobe, M.kHair, 0.6),
    lining: mix(M.kRobeS, INK, 0.58), liningL: mix(M.kRobeS, INK, 0.3), gold, goldS: mix(gold, INK, 0.45), goldL: mix(gold, M.kHair, 0.55),
    twig: mix(M.kTwig, INK, 0.2 * night), twigL: mix(M.kTwig, M.kSkin, 0.5), catkin: M.kGold, catkinS: mix(M.kGold, M.kTwig, 0.6),
    eye: M.kEye, eyeL: mix(M.kEye, M.kHair, 0.7), eyeD: mix(M.kEye, INK, 0.6),
    lips: mix(mix(skinS, M.blush, 0.45), mix(skinS, INK, 0.45), cold), mouth: mix(INK, M.kRobeS, 0.12), teeth: M.kHair,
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
  const P = POSES[o.pose ?? "reach"] ?? POSES.reach, mir = (o.mir ?? P.mir) * (o.flip ?? 1), lobes = o.lobes ?? LOBES, nl = lobes.length, gr = o.gripR ?? 4;
  const sp = P.spread, shapes = [];   // shapes: { pts, kind, cl, Lg, tipFrom }
  const palmL = o.palmL ?? 8.5, pw = o.palmW ?? 6.2, pr = o.palmRoot ?? 7.4;
  const palm = [[-1.9, 0.4], [-pw * 0.52, -palmL * 0.3], [-pw * 0.54, -palmL * 0.72], [-pw * 0.34, -palmL - 0.7], [pw * 0.3, -palmL - 0.7], [pw * 0.52, -palmL * 0.75], [pw * 0.5, -palmL * 0.32], [1.9, 0.4]].map((p) => [p[0] * mir, p[1]]);
  shapes.push({ pts: palm, kind: "palm" });
  const fing = [];
  let a1 = P.a1, a2 = P.a2;
  if (o.pose === "grip") { const R = gr + 1.3; a1 = Math.max(0.12, 2 * Math.asin(cl((o.gripSpan ?? 8) / 2 / R, 0, 0.99)) * 0.1); a2 = 1.45; }
  for (let i = 0; i < nl; i++) {
    const x0 = (((nl - 1) / 2) - i) * (o.pitch ?? 1.9) * sp, th0 = -(((nl - 1) / 2) - i) * 0.02 * sp, Lg = lobes[i] * (o.lobeK ?? 1), c = 1 + 0.12 * i / (nl - 1);   // the little one curls more
    const pts = bent([x0 * mir, -pr], th0 * mir, Lg, a1 * c * mir, a2 * c * mir, 9);
    fing.push({ pts, Lg, i });
    const tl = (s) => lerp(o.w0 ?? 2.5, o.w1 ?? 1.2, s ** 0.85) * (1 + 0.08 * Math.sin(s * Math.PI));
    shapes.push({ pts: ribbon(pts, tl), kind: "lobe", cl: pts, Lg, tipFrom: Lg - 5, w: tl });
  }
  const thL = o.thumbL ?? 13, tp = P.thumb, tpts = bent([(pw * 0.42 + 0.2) * mir, -2.6], tp.th * mir, thL, tp.a1 * mir, tp.a2 * mir, 7), tw = (s) => lerp(3.4, 1.5, s);
  shapes.push({ pts: ribbon(tpts, tw), kind: "thumb", cl: tpts, Lg: thL, tipFrom: thL - 4, w: tw });
  const tips = fing.map((f) => f.pts[f.pts.length - 1]);
  const far = fing.reduce((a, f) => { const e = f.pts[f.pts.length - 1]; return Math.hypot(e[0], e[1]) > a.d ? { d: Math.hypot(e[0], e[1]), p: e } : a; }, { d: 0, p: [0, -20] }).p;
  const grip = o.pose === "close" ? [4.5 * mir * -1, -18] : o.pose === "grip" ? [gr * mir + 1, -pr - 2] : [0, -pr - 3];
  return { shapes, tip: [far[0], far[1]], grip, tips, mir };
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
  return s;
}
const moonLocal = (ang, side = 1) => { const a = -ang * D, x = side * 0.94, y = -0.33; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
// the public hand: x, y = wrist px, ang deg (0 = fingers up), k px per u
export function hand(o = {}) {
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
  TW.forEach(([rx, rz, L0, ax, az], i) => {
    const Lg = L0 * grow * (1 + (hh(i + seeds * 7) - 0.5) * 0.06), root = [rx, -11.2 - Math.abs(rx) * 0.12, rz];
    const dir0 = (a, b) => nrm3([Math.sin(a), -Math.cos(a) * Math.cos(b), Math.sin(b)]);
    const stem = [root]; let p = root.slice(); const nseg = 8;
    for (let s = 1; s <= nseg; s++) { const u = s / nseg, a = ax * (1 + u * 0.6) + Math.sin(u * 3 + i) * 0.12, b = az * 1.8 * (1 + u * 0.4) + Math.cos(u * 2.2 + i) * 0.1, d = dir0(a, b); p = v3.add(p, v3.mul(d, Lg / nseg)); stem.push(p); }
    const branches = [];
    const growBr = (base, d0, da, bl, nS) => { const br = [base]; let q = base.slice(); const a2 = Math.atan2(d0[0], -d0[1]) + da; for (let s = 1; s <= nS; s++) { const u = s / nS, a = a2 + u * 0.3 * Math.sign(da); q = v3.add(q, [Math.sin(a) * Lg * bl / nS, -Math.cos(a) * Lg * bl / nS, d0[2] * Lg * bl / nS + Math.sin(i + s) * 0.15]); br.push(q); } return br; };
    [[0.42, 0.7 * (i % 2 ? 1 : -1), 0.46], [0.68, -0.8 * (i % 2 ? 1 : -1), 0.34]].forEach(([at, da, bl], j) => {
      if (j === 1 && i % 3 === 0) return; const k0 = Math.round(at * nseg), base = stem[k0], d0 = nrm3(v3.sub(stem[k0 + 1], stem[k0]));
      const br = growBr(base, d0, da, bl, 5); branches.push({ pts: br, w: 0.85 });
      const d1 = nrm3(v3.sub(br[4], br[3])); branches.push({ pts: growBr(br[3], d1, -da * 0.8, bl * 0.42, 3), w: 0.5 });   // the twiglet
    });
    const dpAvg = proj(stem[Math.floor(nseg / 2)]).dp, bucket = dpAvg < 0.1 ? back : front;
    const draw = (pts3, w0, sd) => {
      const pp = pts3.map((q) => proj(q).p), d = LK.taper(pp, w0, w0 * 0.1, w0 * 0.2, sd); let s = "";
      if (iceW) s += `<path d="${LK.taper(pp, w0 + 1.3, 0.9, 0.4, sd + 3)}" fill="${pal.ice}" opacity="${F(0.6 + iceW * 0.4)}"/>`;
      s += LK.ink(d, 0.22, sd, 0.06) + `<path d="${d}" fill="${pal.twig}"/>` + brush(pp.slice(0, Math.ceil(pp.length * 0.8)).map((q) => [q[0] + side * w0 * 0.22, q[1] - 0.12]), w0 * 0.2, 0.05, pal.twigL, 0, sd, `opacity="0.8"`);
      return s;
    };
    let s = ""; branches.slice().reverse().forEach((b, j) => { s += draw(b.pts, b.w, 300 + i * 10 + j); }); s += draw(stem, 1.35, 200 + i);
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
    cat.push(`<g transform="translate(${F(x)} ${F(y)}) rotate(${F(sw)})">${g}</g>`);
  }
  const cone = []; for (let i = 0; i < 5; i++) { const [x, y] = pick(i, 3), c = mix(pal.twig, pal.catkinS, 0.35); cone.push(`<path d="${lozD(x, y + 1.1, 1.0, 1.4, 10)}" fill="${c}" stroke="${INK}" stroke-width="0.2"/>` + strokeP(`M${pt([x - 0.6, y + 0.8])}l1.1,0.3M${pt([x - 0.6, y + 1.5])}l1.1,0.3`, 0.18, pal.twigL)); }
  const leaf = night < 0.12 ? [0, 1].map((i) => { const [x, y] = pick(i + 7, 4), lc = mix(pal.catkinS, pal.twig, 0.25), r = (i ? 25 : -35) + Math.sin(t * TAU * 0.3 + i) * 6; return `<g transform="translate(${F(x)} ${F(y)}) rotate(${F(r)})"><path d="M0,0Q1.9,0.9 1.9,2.9Q1.6,4.3 0.5,4.6L0,4.1L-0.5,4.6Q-1.7,4.3 -1.9,2.9Q-1.9,0.9 0,0Z" fill="${lc}" stroke="${INK}" stroke-width="0.22"/>${strokeP("M0,0.3L0,4", 0.16, pal.goldS)}</g>`; }) : [];
  return { back: back.join(""), front: front.join("") + cone.join("") + leaf.join("") + cat.join("") };
}
export function crown(o = {}) { const pal = palette({ night: o.night ?? 0, cold: o.cold ?? 0 }), F_ = headFrame({ yaw: o.yaw ?? 0, pitch: o.pitch ?? 0 }), c = crownParts(F_, pal, o), k = o.k ?? 10; return `<g transform="translate(${F(o.x ?? 0)} ${F(o.y ?? 0)}) scale(${F(k)})">${c.back}${c.front}</g>`; }

// ---- the face, local u (origin = head centre). st: yaw (absolute), pitch, tilt, cold, night, smile, open, brow, talk, blink, look, lookY, below, shade, rim
function headLocal(st, pal, t = 0) {
  const yaw = st.hyaw ?? st.yaw ?? 0, F_ = headFrame({ yaw, pitch: st.pitch ?? 0 }), cold = pal.cold, side = st.rim ?? 1, seed = 7 + (st.seed ?? 0) * 13;
  const smile = st.smile ?? lerp(0.4, 0, cold), open = (st.open ?? lerp(0.8, 1.25, cold)) * (1 - cl(st.blink ?? 0)), brow = st.brow ?? 0, talk = st.talk ?? 0;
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
      s += LK.lightBlobs(c.p[0], c.p[1], [5.8 - 2.2 * cold, 3.8 - 1.2 * cold, 2.4], pal.eye, [0.16, 0.2, 0.28].map((v) => v * (1 - 0.45 * cold)), seed + sx * 3, 0.8);
      const lx = (st.look ?? 0) * 0.5, ly = (st.lookY ?? 0) * 0.4, ir = F_.fp(cx + lx, eyeY + ly - 0.1).p, iw = 1.3 * Math.max(0.35, Math.abs(F_.cy) * 0.9 + 0.1), ih = Math.max(1.35, Hh * 0.85);
      s += clipG(d, `<path d="${d}" fill="${pal.eyeL}"/><path d="${lozD(ir[0], ir[1], iw, ih)}" fill="${pal.eye}" stroke="${pal.eyeD}" stroke-width="${cold > 0.5 ? 0.5 : 0.35}"/><path d="${lozD(ir[0] - 0.1, ir[1] - 0.2, iw * 0.55, ih * 0.5)}" fill="${pal.eyeL}" opacity="0.7"/><path d="${lozD(ir[0], ir[1] + 0.05, 0.36, 0.42)}" fill="${INK}"/><path d="M${pt([ir[0] - iw * 0.8, ir[1] - ih * 0.62])}h${F(iw * 1.6)}v0.42h${F(-iw * 1.6)}Z" fill="${pal.teeth}"/><path d="M${pt([In[0], In[1] - 3])}L${pt([Out[0], Out[1] - 3])}L${pt(Out)}Q${pt(ctrl(Tt, In, Out))} ${pt(In)}Z" fill="${pal.hollow}" opacity="0.45"/>`);
      s += brush(sampleQ(In, ctrl(Tt, In, Out), Out, 8), 0.3, 0.55, INK, 0.55, seed + sx * 5) + brush([Out, [Out[0] + sx * 1.0, Out[1] - 0.55]], 0.5, 0.08, INK, 0, seed + sx * 6);
      s += strokeP(`M${pt(In)}Q${pt(ctrl(Bt, In, Out))} ${pt(Out)}`, 0.22, mix(INK, pal.skinS, 0.3));
      // brows: a thin silver-grey brush stroke; cold: the inner end down 1.6 u; brow +1 raises both
      const bi = -6.0 + cold * 1.6 - brow * 1.1, bo = -7.0 - brow * 1.4 + cold * 0.2;
      s += brush([F_.fp(sx * 2.0, bi, 0.3).p, F_.fp(sx * 4.4, (bi + bo) / 2 - 0.5, 0.3).p, F_.fp(sx * 6.8, bo, 0.3).p], 0.85, 0.2, pal.hairD, 0.2, seed + sx * 7);
    }
    // mouth: thin lips; cold: it opens along the creases (lens 3 u) with ONE row of 22 small square teeth
    const mc = 8.2, mw = Math.min(lerp(4.0, 7.2, cold), lvAt(mc)[0] * 0.94), lens = lerp(Math.min(2, talk * 2), 3, cold), cornerUp = smile * 1.7;
    const mpts = []; for (let i = 0; i <= 10; i++) { const x = lerp(-mw, mw, i / 10); mpts.push([x, mc - cornerUp * (x / mw) ** 2 + (cold ? 0 : 0.3)]); }
    if (lens > 0.2) {
      const up = mpts.map(([x, y]) => [x, y - lens * 0.32 * (1 - (x / mw) ** 2)]), dn = mpts.map(([x, y]) => [x, y + lens * 0.68 * (1 - (x / mw) ** 2)]).reverse();
      const D0 = smoothD(fl(F_, up.concat(dn), 0.3), true, 0.3);
      let mi = `<path d="${D0}" fill="${pal.mouth}"/>`;
      if (cold > 0.55) { const nT = 22, yT = (x) => mc - cornerUp * (x / mw) ** 2 - lens * 0.32 * (1 - (x / mw) ** 2) + 0.2, tl = cl(lens * 0.5, 0.9, 1.5); for (let i = 0; i < nT; i++) { const x0 = lerp(-mw + 0.3, mw - 0.3, i / nT) + 0.05, x1 = lerp(-mw + 0.3, mw - 0.3, (i + 1) / nT) - 0.05; mi += `<path d="${poly(fl(F_, [[x0, yT(x0) - 0.4], [x1, yT(x1) - 0.4], [x1, yT(x1) + tl * (0.92 + 0.08 * hh(i))], [x0, yT(x0) + tl * (0.92 + 0.08 * hh(i + 3))]], 0.4))}" fill="${i % 3 ? pal.teeth : mix(pal.teeth, pal.skinS, 0.3)}"/>`; } }
      s += clipG(D0, mi) + LK.ink(D0, 0.4, seed + 9, 0.06) + brush(fl(F_, up), 0.3, 0.3, pal.lips, 0.35, seed + 10);
    } else {
      const upL = mpts.map(([x, y]) => [x, y - 0.75 * (1 - (x / mw) ** 2) * (1 - 0.35 * Math.cos(x * 1.6) ** 8)]), loL = mpts.map(([x, y]) => [x * 0.85, y + 1.0 * (1 - (x / mw) ** 2)]).reverse();
      s += `<path d="${smoothD(fl(F_, mpts.concat(upL.slice().reverse())), true, 0.3)}" fill="${pal.lips}"/><path d="${smoothD(fl(F_, mpts.concat(loL)), true, 0.3)}" fill="${mix(pal.lips, pal.skin, 0.3)}"/>` + brush(fl(F_, mpts), 0.25, 0.25, mix(pal.lips, INK, 0.5), 0.4, seed + 11);
    }
    // smile creases: a line from each mouth corner 5 u back toward the jaw hinge (sweet: a smile line; cold: ink, the split)
    for (const sx of [-1, 1]) { const a = [sx * mw, mc - cornerUp], by0 = mc - cornerUp + 1.4 - smile * 1.2, b = [sx * Math.min(lvAt(by0)[0] * 0.9, mw + 4.4), by0]; s += brush(fl(F_, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.2], b]), 0.5, 0.1, cold > 0.5 ? INK : mix(pal.skinS, INK, 0.15), 0.1, seed + sx * 13); }
    s += brush(fl(F_, [[-2.2, 12.6], [0, 13.3], [2.2, 12.6]]), 0.15, 0.15, pal.skinL, 0.35, seed + 14);   // the chin's lit edge
    // root veins from each temple to the cheekbone (3 each, with night)
    if (pal.night > 0.45) { const vu = sm((pal.night - 0.45) / 0.5); for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) { const a = F_.fp(sx * 8.4, -4 + j * 0.6, 0.2).p, e = F_.fp(sx * (5.6 - j * 0.6), 1.2 + j * 1.1, 0.2).p, m = [lerp(a[0], e[0], 0.55) + sx * 0.8, lerp(a[1], e[1], 0.5) - 0.4]; s += brush(sampleQ(a, m, [lerp(a[0], e[0], vu), lerp(a[1], e[1], vu)], 5), 0.45, 0.1, pal.hollow, 0.1, seed + j + sx * 20); } }
    // lit from below: the glow on the chin, lower lids, under the brow
    if (below) { const g = pal.eyeL; s += brush(fl(F_, [[-5, 12.4], [0, 13.9], [5, 12.4]]), 0.4, 0.4, g, 0.6, seed + 30) + [-1, 1].map((sx) => brush(fl(F_, [[sx * 3, -1.0], [sx * 4.4, -0.8], [sx * 5.8, -1.1]]), 0.2, 0.2, g, 0.35, seed + 31)).join("") + [-1, 1].map((sx) => brush(fl(F_, [[sx * 2.3, -5.2], [sx * 4.5, -5.5], [sx * 6.8, -5.4]]), 0.2, 0.2, g, 0.4, seed + 32)).join(""); }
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
  const d = LK.taper(L.pts, L.w0 * 0.45, 0.3, L.w0 * 0.75, L.j);
  let inner = brush(off(-side * 0.3), L.w0 * 0.5, 0.12, pal.hairS, 0, L.j + 1, `opacity="0.85"`) + brush(off(side * 0.15), L.w0 * 0.14, 0.04, pal.eyeL, 0, L.j + 2);
  return `<path d="${d}" fill="${pal.hair}"/>` + clipG(d, inner) + LK.ink(d, 0.26, 60 + L.j, 0.12, mix(INK, pal.hairD, 0.35));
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
  const P = (xs, h, z = 0) => { let hh = h, zz = z; if (h > PH) { const d = h - PH; zz = z * ca + d * sa; hh = PH + d * ca - z * sa; } return [xs * cy + zz * sy, -hh, -xs * sy + zz * cy]; };
  return { P, cy, sy, ca, sa, yaw };
}
// one fog tongue of the train: rooted in the gown's lower half, broad and overlapping its neighbours, it drops to the hem height and streams back 300-600 u,
// waving slowly (t), the tip curls up. Flat steps (no alpha, the half-mist rule): shade body, fog body pushed up, a lit top band, lit / shade streaks.
function tongueSvg(B, st, i, t, pal, NT) {
  const seed = (st.seed ?? 0) * 11 + i, L = (st.trainLen ?? 420) * (0.55 + 0.45 * hh(seed * 7.3 + 1)), flow = st.flow ?? 1, ph = t * TAU * 0.5 * flow * 0.33 + i * 0.9;
  const u = i / (NT - 1), h0 = 56 + hh(seed + 5) * 44, [gw, gb, gc] = gownAt(h0), xs0 = lerp(-gw, gw, u) * 0.8, z0 = gc - gb * 0.2, hEnd = 14 + hh(seed + 2) * 46, wroot = 17 + hh(seed + 9) * 8;
  const N = 20, amp = 4 + hh(seed + 3) * 7, sS = i % 2 ? 1 : -1, C = [];
  for (let j = 0; j <= N; j++) {
    const s = j / N, drop = 1 - (1 - s) ** 2.2, curl = Math.max(0, s - 0.84);
    C.push(B.P(xs0 * (1 + 0.8 * s) + sS * Math.sin(TAU * 1.1 * s - ph * 1.1) * amp * s + (st.drift ?? 0) * s * 40, lerp(h0, hEnd, drop) + Math.sin(TAU * 1.25 * s - ph) * 7 * s + curl * curl * 520, z0 - L * s ** 1.2));
  }
  const C2 = C.map((p) => [p[0], p[1]]), wf = (s) => wroot * (1 - 0.75 * s ** 1.6) + 1.2, sub = (a, b) => C2.slice(Math.round(a * N), Math.round(b * N) + 1);
  const band = (pts, s0, s1, wk, dy, col, ex = "") => { const n = pts.length, sh = pts.map((p, j) => [p[0], p[1] - dy * wf(lerp(s0, s1, j / (n - 1)))]); return `<path d="${smoothD(ribbon(sh, (q) => wf(lerp(s0, s1, q)) * wk, 1), true, 0.35)}" fill="${col}" ${ex}/>`; };
  let s = band(C2, 0, 1, 1, 0, pal.fogS) + band(C2, 0, 1, 0.78, 0.17, pal.fog) + band(sub(0, 0.8), 0, 0.8, 0.32, 0.3, pal.fogL);
  if (false) s += brush(sub(0.15, 0.9).map((p, j) => [p[0], p[1] + 0.08 * wf(0.15 + j / 26)]), 0.7, 0.15, pal.fogL, 0.4, seed);
  if (false) s += brush(sub(0.05, 0.7).map((p, j) => [p[0], p[1] + 0.3 * wf(0.05 + j / 30)]), 0.6, 0.1, pal.fogS, 0.3, seed + 1);
  return s;
}
// sleeve fray: small fog tongues off the drape's hem, streaming down and back, waving (t); flat steps
function frayTongue(p, dir, len, seed, t, pal) {
  const pts = [], N = 8; for (let j = 0; j <= N; j++) { const s = j / N; pts.push([p[0] + dir[0] * len * s + Math.sin(s * 3 + seed + t * TAU * 0.25) * 2.2 * s, p[1] + dir[1] * len * s]); }
  return [[pal.fogS, 1, 1], [pal.fog, 0.8, 0.72], [pal.fogL, 0.55, 0.4]].map(([col, e, w]) => `<path d="${LK.taper(pts.slice(0, Math.round(N * e) + 1), 4 * w, 0.3, 0.8 * w, seed)}" fill="${col}"/>`).join("");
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
  const tgt = spec.px ? [(spec.px[0] - x0) / k, (spec.px[1] - y0) / k, S[2] + (spec.dz ?? 0)] : spec.w ? v3.add(S, spec.w) : spec.b ? B.P(...spec.b) : spec.tipPx ? null : pre.w ? v3.add(S, pre.w) : B.P(...pre.b);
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
// the arm: bare forearm (behind), the trumpet sleeve S -> E -> cuff and its hanging drape as ONE inked union (swelling ink underlay, fills on top), folds
// painted inside, the drape's hem frays into fog tongues, the cuff mouth shows the violet lining ringed in gold, the bare forearm comes out of it.
function armSvg(B, st, A, sd, pal, side, who, t) {
  const { S, E, W, C } = A, rimW = 0.9 * (st.rimW ?? 1), P2 = (p) => [p[0], p[1]], mixp = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], seed = who === "R" ? 31 : 57;
  let s = paint(ribbon([E, mixp(E, W, 0.5), W].map(P2), [4.4, 3.8, 3.0]), { fill: pal.skin, shade: pal.skinS, side, off: 1.0, rim: pal.rim, rimW: rimW * 0.6, ink: 0.7, seed });
  const Sp = P2(S), Ep = P2(E), Cp = P2(C), u = v2.nrm([Cp[0] - Ep[0], Cp[1] - Ep[1]]), n0 = [-u[1], u[0]], nLow = n0[1] > 0 ? n0 : (Math.abs(n0[1]) < 0.15 ? [Math.abs(n0[0]), 0] : [-n0[0], -n0[1]]);
  const cw = 10.5, Cl = [Cp[0] + nLow[0] * cw, Cp[1] + nLow[1] * cw], Cu = [Cp[0] - nLow[0] * cw, Cp[1] - nLow[1] * cw];
  const hang = Math.max(30, (st.hang ?? 50) * (1 - 0.3 * Math.abs(u[1]))), Q = [lerp(Ep[0], Cp[0], 0.3) + nLow[0] * 4.6, lerp(Ep[1], Cp[1], 0.3) + nLow[1] * 4.6];
  const sw = Math.sin(t * TAU * 0.5 * (st.flow ?? 1) * 0.33 + seed) * 2.5, D0 = [Cl[0] + u[0] * 2 + 2.5 + sw, Cl[1] + hang];
  const dCtl = [lerp(Q[0], D0[0], 0.5) + nLow[0] * -3 + (Cl[0] - Q[0]) * 0.12, lerp(Q[1], D0[1], 0.5) - 1 + (Cl[1] - Q[1]) * 0.12];
  const drape0 = [Q, mixp(Q, Cl, 0.5), Cl, [lerp(Cl[0], D0[0], 0.5) + 1.2, lerp(Cl[1], D0[1], 0.5)], D0, [D0[0] - 4, D0[1] - 2], [D0[0] - 7, D0[1] - 6], dCtl], drape = LK.wob(drape0, seed + 31, 0.5, 6).map((p) => [p.x, p.y]);
  const cl0 = [Sp, mixp(Sp, Ep, 0.5), Ep, mixp(Ep, Cp, 0.5), Cp], sleeve = LK.wob(ribbon(cl0, [9.5, 11.5, 13.5, 17, cw * 2.1], 0), seed + 30, 0.5, 5).map((p) => [p.x, p.y]);
  [[D0, 18, 0], [mixp(D0, Q, 0.4), 13, 1], [mixp(D0, Cl, 0.35), 11, 2], [mixp(D0, dCtl, 0.5), 9, 3]].forEach(([p, L, j]) => { s += frayTongue([p[0], p[1] - 1], v2.nrm([-0.3 - 0.2 * j, 1]), L + hh(j * 2.1 + (who === "R" ? 1 : 2)) * 6, j + seed, t, pal); });
  s += LK.ink(smoothD(drape, true, 0.4), 2.5, seed + 1, 0.25) + LK.ink(smoothD(sleeve, true, 0.3), 2.5, seed + 2, 0.25);
  const dfold = [0.3, 0.62].map((q, j) => LK.ink(smoothD(sampleQ(mixp(Q, Cl, q), mixp(mixp(Q, Cl, q), D0, 0.5), mixp(D0, dCtl, 0.25 + 0.3 * j), 5), false, 0.5), 0.5, seed + 5 + j, 0.3, pal.robeD)).join("");
  s += paint(drape, { fill: pal.robe, shade: pal.robeS, side, off: 2, rim: pal.rim, rimW, cols: [pal.robeS, pal.fogL], seed: seed + 3, extra: dfold, ink: 0, ten: 0.4 });
  const hemG = sampleQ(Cl, [lerp(Cl[0], D0[0], 0.5) + 1.2, lerp(Cl[1], D0[1], 0.5)], D0, 6);
  const along_ = (k, w0, w1, col, sd2, op) => brush(cl0.map((p, j) => [p[0] + n0[0] * k * [2.4, 2.9, 3.3, 5, 6.5][j], p[1] + n0[1] * k * [2.4, 2.9, 3.3, 5, 6.5][j]]), w0, w1, col, 0.4, sd2, `opacity="${op}"`);
  s += paint(sleeve, { fill: pal.robe, shade: pal.robeS, side, off: 2.2, rim: pal.rim, rimW, cols: [pal.robeS, pal.robeL], seed: seed + 4, extra: [-0.45, 0.4].map((kk, q) => LK.ink(smoothD([mixp(Sp, Ep, 0.7), [Ep[0] + n0[0] * kk * 3, Ep[1] + n0[1] * kk * 3], [Cp[0] + n0[0] * kk * cw * 1.4, Cp[1] + n0[1] * kk * cw * 1.4]], false, 0.5), 0.5, seed + 9 + q, 0.3, pal.robeD)).join(""), ink: 0, ten: 0.3 });
  s += brush(hemG.map((p) => [p[0] + 0.3, p[1] + 0.3]), 2.0, 1.2, pal.goldS, 0.2, seed + 15) + brush(hemG, 1.3, 0.7, pal.gold, 0.3, seed + 16);
  // the cuff mouth: violet lining + gold trim ring with a dark under-edge and a lit tick; then the bare forearm over the lining
  const mouth = []; for (let q = 0; q < 16; q++) { const th = (q / 16) * TAU; mouth.push([Cp[0] + nLow[0] * cw * Math.cos(th) + u[0] * 2.4 * Math.sin(th), Cp[1] + nLow[1] * cw * Math.cos(th) + u[1] * 2.4 * Math.sin(th)]); }
  const md = smoothD(mouth, true, 0.5);
  s += `<path d="${md}" fill="${pal.lining}"/>` + clipG(md, LK.patches(bbox(mouth), [pal.liningL], seed + 12, 2, 0.5)) + "";
  s += paint(ribbon([Cp, mixp(Cp, P2(W), 0.5), P2(W)], [4.0, 3.5, 3.0]), { fill: pal.skin, shade: pal.skinS, side, off: 1.0, rim: pal.rim, rimW: rimW * 0.6, ink: 0.7, seed: seed + 14 });
  return s;
}

// the robe: ONE mass from the shoulders to the hem, the convex hull of the torso ellipses (tipped with the lean) and the gown ellipses (sweeping back),
// so it reads as a tall bell that follows the lean. Solid moon-white fill, a shade crescent away from the moon, 2-3 tone patches, 6 swelling fold lines
// (LK.ink, robeD), the lower third stepping down in wavy flat bands to fog (robe -> 40 % -> 75 % -> fog), a heavy outer ink so he separates from the sky.
// Front: the violet lining V, the gold-trimmed opening, gold leaves, the moonstone clasp; the gold sash at the mist line.
const TORSO = [[209.5, 5.2, 4], [206, 10.5, 5.2], [202.5, 16.8, 6.4], [192, 17.2, 7.2], [176, 18, 7.6], [160, 19, 8], [150, 20, 8.4]];
const GOWN = [[150, 20, 8.4, 0], [128, 21.5, 9, -3], [105, 23, 10, -8], [82, 24, 11, -15], [60, 24, 11.5, -26], [44, 21, 10.5, -38]];   // [h, half-width, half-depth, z centre]
const gownAt = (h) => { let i = 0; while (i < GOWN.length - 2 && GOWN[i + 1][0] > h) i++; const a = GOWN[i], b = GOWN[i + 1], u = cl((a[0] - h) / (a[0] - b[0]), 0, 1.4); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; };
const profAt = (h) => { if (h <= PH) return gownAt(h); let i = 0; while (i < TORSO.length - 2 && TORSO[i + 1][0] > h) i++; const a = TORSO[i], b = TORSO[i + 1], u = cl((a[0] - h) / (a[0] - b[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), 0]; };
function robeSvg(B, pal, st, side, t) {
  const pts = [], ph = t * TAU * 0.5 * (st.flow ?? 1) * 0.33;
  for (const [h, w, b] of TORSO.slice(2)) for (let j = 0; j < 20; j++) { const a = (j / 20) * TAU, p = B.P(Math.cos(a) * w, h, Math.sin(a) * b); pts.push([p[0], p[1]]); }
  for (const [h, w, b, c] of GOWN) for (let j = 0; j < 24; j++) { const a = (j / 24) * TAU, sw = Math.sin(ph + h * 0.05) * 2.2 * (1 - h / 150), p = B.P(Math.cos(a) * w + sw, h, c + Math.sin(a) * b); pts.push([p[0], p[1]]); }
  const hull = LK.wob(resampleHull(hull2(pts), 48), 157, 0.7, 8).map((p) => [p.x, p.y]), bx = bbox(hull), sy = (h) => B.P(0, h, gownAt(h)[2])[1];
  const wavy = (h, col, seed) => { const y0 = sy(h), q = []; for (let i = 0; i <= 10; i++) { const x = lerp(bx[0] - 4, bx[2] + 4, i / 10); q.push([x, y0 + Math.sin(i * 1.3 + seed + ph) * 3.2 + (hh(seed + i) - 0.5) * 2.5]); } q.push([bx[2] + 4, bx[3] + 9], [bx[0] - 4, bx[3] + 9]); return `<path d="${smoothD(q, true, 0.3)}" fill="${col}"/>` + brush(q.slice(0, 11).map((p) => [p[0], p[1] + 0.8]), 1.2, 1.2, pal.fogL, 0.6, seed + 5); };
  let extra = wavy(112, mix(pal.robe, pal.fog, 0.4), 3) + wavy(92, mix(pal.robe, pal.fog, 0.75), 7) + wavy(74, pal.fog, 11);
  [[-0.78, 196, 70], [-0.42, 176, 96], [-0.1, 145, 60], [0.22, 188, 84], [0.5, 166, 64], [0.8, 192, 100]].forEach(([uu, h0, h1], q) => {
    const line = Array.from({ length: 7 }, (_, j) => { const h = lerp(h0, h1, j / 6), [w, b, c] = profAt(h), u2 = uu * lerp(0.75, 1, j / 6) + Math.sin(j * 1.3 + q) * 0.03, p = B.P(u2 * w, h, c + b * 0.85 * Math.sqrt(Math.max(0, 1 - u2 * u2))); return [p[0], p[1]]; });
    extra += LK.ink(smoothD(line, false, 0.5), 0.55, 190 + q, 0.3, pal.robeD);
  });
  let s = paint(hull, { fill: pal.robe, shade: pal.robeS, side, off: 3.2, rim: pal.rim, rimW: 1.4 * (st.rimW ?? 1), cols: [pal.robeL, pal.robeS], np: 3, pa: 0.22, seed: 155, extra, ink: 1.25, kd: 0.3, ten: 0.4 });
  if (B.cy > 0.25) {
    const fz = (h) => B.P(0, h, profAt(h)[1] * 0.92), c0 = fz(206), tip = fz(168), wv = 5.6 * B.cy, Lv = [c0[0] - wv, c0[1] + 1], Rv = [c0[0] + wv, c0[1] + 1];
    s += `<path d="${smoothD([Lv, Rv, [tip[0], tip[1]]], true, 0.1)}" fill="${pal.lining}"/>`;
    const seam = [Lv, [tip[0], tip[1]], ...[160, 152].map((h) => { const p = fz(h); return [p[0], p[1]]; })], seam2 = [Rv, [tip[0], tip[1]]];
    for (const sm2 of [seam, seam2]) s += brush(sm2.map((p) => [p[0] + 0.25, p[1] + 0.3]), 1.9, 1.9, pal.goldS, 0.2, 251) + brush(sm2, 1.3, 1.3, pal.gold, 0.25, 252);
    for (let q = 1; q < 6; q++) { const p = [lerp(Lv[0], tip[0], q / 6), lerp(Lv[1], tip[1], q / 6)], dd = q % 2 ? 1 : -1; s += `<path d="${lozD(p[0] + dd * 1.3, p[1], 1.1, 0.5, dd * 35)}" fill="${pal.gold}" stroke="${pal.goldS}" stroke-width="0.2"/>`; }
    s += `<path d="${lozD(c0[0], c0[1] + 3.2, 2.0, 2.6, 0)}" fill="${pal.gold}" stroke="${INK}" stroke-width="0.4"/><path d="${lozD(c0[0], c0[1] + 3.2, 1.1, 1.5, 0)}" fill="${pal.eye}"/><path d="${lozD(c0[0] + side * 0.35, c0[1] + 2.6, 0.35, 0.5, 0)}" fill="${pal.teeth}"/>`;
  }
  const arc = []; for (let j = 0; j <= 12; j++) { const a = (j / 12) * Math.PI, p = B.P(-Math.cos(a) * 20.3, 149 - Math.sin(a) * 1.2, Math.sin(a) * 8.8); if (p[2] > -2) arc.push([p[0], p[1]]); }
  if (arc.length > 2) s += brush(arc.map((p) => [p[0], p[1] + 0.6]), 3.2, 3.2, pal.goldS, 0.5, 180) + brush(arc, 2.2, 2.2, pal.gold, 0.6, 181) + brush(arc.slice(1, Math.ceil(arc.length / 2)).map((p) => [p[0], p[1] - 0.6]), 0.6, 0.3, pal.goldL, 0.2, 182);
  return s;
}
// the stand collar behind the head, flaring to h 231: violet lining inside (seen from the front), robe outside (seen from behind), a gold edge that swells
function collarSvg(B, pal, st, side) {
  const top = [], bot = [];
  for (let q = 0; q <= 12; q++) { const th = (q / 12) * Math.PI; top.push(B.P(-13.6 * Math.cos(th), 231 - 2.5 * Math.sin(th) ** 2, -7 * Math.sin(th) + 1.2)); bot.push(B.P(-8.4 * Math.cos(th), 206.5, -4.3 * Math.sin(th) + 0.8)); }
  const T2 = top.map((p) => [p[0], p[1]]), B2 = bot.map((p) => [p[0], p[1]]), outline = T2.concat(B2.slice().reverse()), inside = B.cy > -0.05;
  const ribs = inside ? [0.2, 0.4, 0.6, 0.8].map((uu, j) => { const i = Math.round(uu * 12); return brush([B2[i], T2[i]], 0.2, 0.7, pal.liningL, 0.3, 120 + j, `opacity="0.7"`); }).join("") : "";
  return paint(outline, { fill: inside ? pal.lining : pal.robe, shade: inside ? mix(pal.lining, INK, 0.35) : pal.robeS, side, off: 2.4, rim: pal.rim, rimW: inside ? 0 : 1.2, cols: inside ? [pal.liningL] : [pal.robeS, pal.robeL], seed: 110, extra: ribs, ink: 0.9, ten: 0.3 })
    + brush(T2.map((p) => [p[0], p[1] + 0.5]), 2.2, 1.6, pal.goldS, 0.4, 112) + brush(T2, 1.5, 1.1, pal.gold, 0.5, 113) + brush(T2.slice(1, 6).map((p) => [p[0], p[1] - 0.3]), 0.45, 0.2, pal.goldL, 0.2, 114);
}

// ================================================================ EK.king
export function king(st = {}, t = 0) {
  const x = st.x ?? 540, y = st.y ?? 1700, k = st.k ?? 3, pal = palette(st), B = bodyFrame(st), side = st.rim ?? 1;
  const crane = st.crane ?? cl((st.lean ?? 0) / 28), tilt = st.tilt ?? 0, S3 = { ...st, rim: side };
  const hc = { z: lerp(0, 33.5, crane), h: SH_H + lerp(34, 15.9, crane) };
  const HC = B.P(0, hc.h, hc.z), Hd = [HC[0], HC[1]];
  const hyaw = (st.yaw ?? 40) + (st.headYaw ?? 0), pitch = st.pitch ?? 45 * crane;
  const hst = { ...S3, hyaw, yaw: hyaw, pitch, tilt, cold: pal.cold, night: pal.night };
  const H = headLocal(hst, pal, t), F_ = H.F_, cr = crownParts(F_, pal, { night: pal.night, side, seed: st.seed ?? 0, t, flow: st.flow });
  const waistY = -PH, sgn = B.sy >= 0 ? 1 : -1;
  const locks = hairLocks({ ...hst, hairDrift: (st.hairDrift ?? 5) * -sgn, trainSign: -sgn, flow: st.flow ?? 1, tilt }, pal, F_, Hd, waistY + (st.hairEndDy ?? 6), t);
  const lockBack = locks.filter((L) => L.depth < 0.1).map((L) => lockSvg(L, pal, side)).join(""), lockFront = locks.filter((L) => L.depth >= 0.1).map((L) => lockSvg(L, pal, side)).join("");
  // arms
  const sdR = -1, sdL = 1, aR = solveArm(B, st, sdR, st.armR ?? {}, x, y, k), aL = solveArm(B, st, sdL, st.armL ?? { pose: "hang" }, x, y, k);
  const arms = [[aR, sdR, "R"], [aL, sdL, "L"]].map(([A, sd, who]) => {
    const pose = A.pose, [lx, ly] = moonLocal(A.ang, side), hpar = { pose, gripR: A.spec.gripR ?? 4, flip: A.flip, side, rim: st.rimW ?? 1.0, rimCol: st.rimCol, ink: 1, tipCol: A.spec.tipCol, lx, ly };
    const hs = handShape(hpar), a = A.ang * D, at = (p) => [A.W[0] + p[0] * Math.cos(a) - p[1] * Math.sin(a), A.W[1] + p[0] * Math.sin(a) + p[1] * Math.cos(a)];
    const hcn = at([0, -14]), halo = st.halo === 0 ? "" : LK.lightBlobs(hcn[0], hcn[1], [16, 11], pal.halo, [0.06, 0.07], who === "R" ? 21 : 23, 1);
    const hand = `<g transform="translate(${F(A.W[0])} ${F(A.W[1])}) rotate(${F(A.ang)})">${handSvg(hs, hpar, pal)}</g>`;
    const arm = halo + armSvg(B, st, A, sd, pal, side, who, t) + hand, px = (p) => [x + p[0] * k, y + p[1] * k];
    A.tip = at(hs.tip); A.grip = at(hs.grip);
    if (st.log !== 0) {
      const midX = x + B.P(0, SH_H, 0)[0] * k;
      logArm({ owner: "king." + who, shoulder: px(A.S), elbow: px(A.E), wrist: px(A.W), k: 1, headH: 28 * k, headW: 19 * k, handLen: 30 * k, sleeveW: 9 * k, cuff: px(A.W), glove: px(A.W), midX, side: Math.abs(B.sy) > 0.7, fore: 1 });
      logHand({ owner: "king." + who, wrist: px(A.W), tip: px(A.tip), grip: px(A.grip), pose, k: 1, o: [0, 0], headH: 28 * k, arm: true, holds: A.spec.holds, reach: A.spec.reach, touch: A.spec.touch });
    }
    return { A, svg: arm, who };
  });
  const far = arms.filter((a) => a.A.depth < -0.3), near = arms.filter((a) => a.A.depth >= -0.3);
  // neck: base at the collar to the chin, too long, two tendons and a shade down the far side
  const ch = F_.T(0, 13.4, 2.4), a = tilt * D, chin = [Hd[0] + ch[0] * Math.cos(a) - ch[1] * Math.sin(a), Hd[1] + ch[0] * Math.sin(a) + ch[1] * Math.cos(a)], base = B.P(0, 207.5, 1.2);
  const headO = { x: chin[0] + Math.sin(a) * 13, y: chin[1] - Math.cos(a) * 13 };
  const neck = attachedNeck({ base: { x: base[0], y: base[1] }, head: headO, rot: tilt, scale: 1, jaw: 13, wTop: 2.5, wBot: 3.4, skin: pal.skin, skinS: pal.skinS, lw: 0.9 });
  const np = neckPoints({ base: { x: base[0], y: base[1] }, head: headO, rot: tilt, scale: 1, jaw: 13 });
  const tendons = [-1, 1].map((q) => brush([[base[0] + q * 1.4, base[1]], [lerp(base[0], np.tx, 0.5) + q * 0.9, lerp(base[1], np.ty, 0.5)], [np.tx + q * 1.1, np.ty]], 0.7, 0.25, pal.hollow, 0.3, 140 + q)).join("") + brush([[base[0] - side * 2.6, base[1]], [np.tx - side * 1.9, np.ty]], 1.2, 0.8, pal.skinS, 0.3, 143, `opacity="0.8"`);
  if (st.log !== 0) logHead({ owner: "king", head: [x + Hd[0] * k, y + Hd[1] * k], rot: tilt, headH: 28 * k, headW: 19 * k, jaw: [x + chin[0] * k, y + chin[1] * k], neckTop: [x + np.tx * k, y + np.ty * k], neckBase: [x + base[0] * k, y + base[1] * k], k: 1, view: Math.abs(F_.sy) > 0.7 ? "side" : F_.cy < -0.5 ? "back" : "front", hidden: false });
  const hcap = hairCap(F_, pal, hst);
  const headG = `<g transform="translate(${F(Hd[0])} ${F(Hd[1])}) rotate(${F(tilt)})">${cr.back}${H.skin}${hcap}${H.outline}${H.feat}${cr.front}</g>`;
  // the fog column under the robe (behind the tongues), the train: tongues behind the robe, then the robe, then the tongues that ARE its lower body
  const skirtUnused = (() => { const L1 = [], R1 = []; for (let q = 0; q <= 8; q++) { const h = PH - q * (PH - 24) / 8, w = lerp(14, 8, (q / 8) ** 0.8) + Math.sin(q * 1.7 + t) * 0.8; L1.push(B.P(-w, h, 0)); R1.push(B.P(w, h, 0)); } const pts = L1.map((p) => [p[0], p[1]]).concat(R1.reverse().map((p) => [p[0], p[1]])); return paint(pts, { fill: pal.fog, shade: pal.fogS, side, off: 3, cols: [pal.fogL, pal.fogS], seed: 150, ink: 0, ten: 0.4 }); })();
  const NT = 7, order = Array.from({ length: NT }, (_, i) => i), tz = (i) => B.P(lerp(-18, 18, i / (NT - 1)), 90, -15)[2];
  const backT = [], frontT = order.filter((i) => !backT.includes(i)).sort((p, q) => tz(p) - tz(q));
  const halo = st.halo === 0 ? "" : LK.lightBlobs(Hd[0], Hd[1], [30, 22, 15], pal.halo, [0.06, 0.07, 0.09], 17, 1.15);
  let backS = halo + backT.map((i) => tongueSvg(B, st, i, t, pal, NT)).join("");
  let body = far.map((a) => a.svg).join("") + lockBack + collarSvg(B, pal, st, side) + robeSvg(B, pal, st, side, t) + frontT.map((i) => tongueSvg(B, st, i, t, pal, NT)).join("") + neck + tendons + lockFront + near.map((a) => a.svg).join("");
  const bandsK = cl(st.bands ?? 0);
  if (bandsK > 0) {
    // shot 35 / 38: the solid zone parts into 5 horizontal fog bands (the face stays whole); band i slides sideways, gaps get fog
    const ys = [-262, -222, -192, -172, -158, -145], dx = (st.bandsDx ?? 18) * bandsK, pieces = [], fogs = [pal.fogS, pal.fog, pal.fogL];
    for (let i = 0; i < 5; i++) {
      const id = nid(), y0 = ys[i] + (i === 0 ? -80 : 0), y1 = ys[i + 1] - bandsK * 7 * (i < 4 ? 1 : 0), off = (i % 2 ? 1 : -1) * dx * (0.5 + 0.2 * i);
      pieces.push(`<clipPath id="${id}"><rect x="-400" y="${F(y0)}" width="800" height="${F(Math.max(1, y1 - y0))}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${F(off)} 0)">${body}</g></g>`);
      if (i < 4) pieces.push(`<path d="${smoothD([[-26 + off, y1], [26 + off, y1], [32 + off, y1 + bandsK * 7], [-20 + off, y1 + bandsK * 7]], true, 0.3)}" fill="${fogs[i % 3]}"/>`);
    }
    body = pieces.join("");
  }
  const svg = `<g transform="translate(${F(x)} ${F(y)}) scale(${F(k)})">${backS}${body}${headG}</g>`;
  const toPx = (p) => [F(x + p[0] * k), F(y + p[1] * k)];
  const crownTop = Hd[1] - (14 + 40 * lerp(1, 58 / 40, pal.night)) * Math.cos(pitch * D);
  const m = { head: toPx(Hd), chin: toPx(chin), crownTip: [F(x + Hd[0] * k), F(y + crownTop * k)], shR: toPx(aR.S), shL: toPx(aL.S), elbowR: toPx(aR.E), elbowL: toPx(aL.E), wristR: toPx(aR.W), wristL: toPx(aL.W), tipR: toPx(aR.tip), tipL: toPx(aL.tip), gripR: toPx(aR.grip), gripL: toPx(aL.grip), hem: toPx(B.P(0, 20, 0)), ground: [x, y], waist: toPx(B.P(0, PH, 0)), k };
  return { svg, m, parts: { back: backS, body, head: headG }, A: { R: aR, L: aL } };
}
export const king_ = king;

// ================================================================ frame 0 (section 8) and small helpers
// shot 1: scale 3.0 -> 3.4 by 2.6 s about (540, 900); waist axis x 150 -> 225 by 1.8 s; head (336, 912) -> (411, 912); fingertips (445, 860) -> (625, 852)
export function frame0(t = 0) {
  const g = sm(t / 1.8), kk = lerp(3.0, 3.4, sm(t / 2.6)), f = kk / 3.0, M = (p) => [540 + (p[0] - 540) * f, 900 + (p[1] - 900) * f];
  const [x, y] = M([lerp(150, 225, g), 1500]);
  return { x, y, k: kk, yaw: 90, lean: 28, crane: 1, tilt: 12, night: 0, cold: 0, trainLen: 520, armR: { pose: "reach", tipPx: M([lerp(445, 625, g), lerp(860, 852, g)]) }, armL: { pose: "hang" }, rim: 1 };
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
