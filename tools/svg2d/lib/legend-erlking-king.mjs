// Erlking folklore video: THE ERLKING, the five willow DAUGHTERS and the GIFT FLOWER, code-drawn SVG, prefix EK.
// Typed from storyboards/series/legend/erlking/DESIGN-PEOPLE.md sections 0, 1, 2, 7, 8, 9 and the v4 addendum 10 (10.1 what to take from Sol's sheets,
// 10.2 poses B C D H, 10.3 own rigs). Look: early legend look (slim, small heads, almond eyes, ink #1a1328 1.0 u on bodies / 0.8 u on faces, flat fill + ONE hard
// shade tone). Deterministic: hash() seeds and t only. Fog tongues use FLAT stepped tones, never alpha (the half-mist rule); the only translucent marks are the
// spec's halo rings. No lettering. Fog / frost spread / fog leash are SET-side (legend-erlking-sets.mjs): not rebuilt here (EK.mistSeam is the king's own seam).
//
// USAGE   import * as EK from "./legend-erlking-king.mjs";  EK.resetIds();   (once per svg; clip ids)
//   const r = EK.king({ x: 540, y: 1700, k: 3, yaw: 70, lean: 28, ... }, t);   r.svg (the figure), r.m (key points, screen px), r.parts { back, body, face } (layer split)
//   EK.daughter({ x, y, k, ... }, t) -> { svg, m }      EK.ring({ cx, cy, rx, ry, k, boy, ... }, t) -> { svg, m, list }      EK.flower({ x, y, k, state, p }, t) -> svg
//   EK.hand({ x, y, k, pose, ... }) -> { svg, m }       EK.head({ x, y, k, ... }, t) -> { svg, m }      EK.crown({ x, y, k, night }) -> svg
//   EK.frame0(t) -> the king's state for shot 1 (section 8: head (336, 912), crown to hem 642 px at t 0, he GAINS: waist axis x 150 -> 225 by 1.8 s)
//   EK.coldAt(t, t0) -> 0..1 sweet -> cold over 6 frames from t0        EK.mistSeam(a, b, o) -> the king's seam wisps along a px segment
//   EK.handPoints(pose, wrist, ang, k, o) -> { tip, grip } px       EK.COL  EK.POSES  EK.resetIds
// UNITS  king / daughter / hand / flower: 1 u = 1 cm, origin = the GROUND POINT under the figure (waist axis for the king), y down on screen; x, y px, k px per u (default 3).
//   yaw deg: 0 faces the camera, 40 = 3/4 facing screen-RIGHT (default), 90 side, 180 back, negative = facing left. His RIGHT side is near for yaw 0..180.
// KING st (defaults)   height 250 (crown 292-310), head 28, arms 52 + 56 + hand 30 = 138 (0.55 of him), constant length in every key
//   LEAN   lean deg torso tipped forward from the mist line (0; 28 when he leans to the boy) | crane 0..1 head out and DOWN (lean/28): head centre 33 u ahead and 2 u below the
//          shoulder points at 1, the neck stretches, the crown pitches 45 deg forward | tilt deg head roll (0; 12 "as to a small child") | headYaw deg turn of the head vs the body (0)
//   FACE   cold 0..1 (0 sweet: smile 0.4 closed, eyes half-lidded 0.8, lips part 2 u at most; 1 cold: flat, mouth 15 u wide, lens 3 u, ONE row of 22 square teeth, open 1.25, brows down
//          1.6 u, no blink, no glow; use EK.coldAt for the 6-frame turn) | smile (0.4 - 0.4 cold) | open (0.8 -> 1.25) | brow -1..1 | talk 0..1 | blink 0..1 | look -1..1 | lookY
//          | below 0|1 (lit from BELOW by the fist: chin, lower lids, under the brow, twigs) | shade (+1 / -1 which side is in shadow; default = away from the moon)
//   NIGHT  night 0..1 (0 in 1-14; 0.3 at 31; 0.5 at 35; 1 from 39): catkins 8/6/3/0, twigs 40 -> 58 u with ice sheaths + 6 icicles, 3 root veins per temple, trim tarnishes, skin to cold
//   LIGHT  rim +1|-1 (moon on the screen-right / left side, default +1), rimCol "#bfe9ff" (1.2 u when dark), halo 1|0 (the stepped rings round head and hand). NEVER warm light on him.
//   ARMS   armR / armL = { pose, w:[dx,dy,dz] world u from the shoulder | b:[xs,h,z] torso frame | px:[x,y] screen wrist px, pole "up"|"down"|"back"|"out", roll deg, gripR (u), thumb,
//          flip }. pose: hang reach offer grip cover close rest (EK.POSES). The far arm is drawn behind the torso. Elbow ABOVE the shoulder (the mantis fold) = pole "up", the default
//          for every pose but hang. The sleeve stops mid-forearm, 30 u of forearm bare; its trumpet edge hangs 40 u and frays into fog tongues.
//   TRAIN  trainLen u (420; 300-600) | flow (1; the train / hair / sleeves drift slowly: 0.5 Hz waves) | trainDir +1|-1 (-1 = streams to screen-left, default = against his facing)
//          | bands 0..1 (shot 35: the solid zone parts into 5 horizontal fog bands, only the face stays whole; 38 runs it backwards) | bandsDx u (sideways slide 0..)
//   m  { head, crownTip, shR, shL, wristR, wristL, tipR, tipL, gripR, gripL, hem, ground, waist } in px; r.m.k.
// HAND pose (EK.hand / inside the king): reach (blade of four, thumb under) | offer (palm up, cupped) | grip (lobes round a forearm of radius gripR, overlap the thumb by 6) | cover (palm on
//   the brow, fingers down) | close (round the flower) | rest (palm on the back of the fist, lobes draped). Palm 11 x 7, lobes 19 / 21 / 19 / 15 (2.4 -> 1.2, one soft hook at 60 %, last 5 u =
//   the shade tone), thumb 13 set low; no knuckles, nails, creases; tips never more than 1.5 u apart. Origin = the wrist, fingers up (-y); EK.hand takes x, y = wrist px, ang deg, k.
//   Every hand calls logHand once, every arm logArm once (own units = px, k 1).
// DAUGHTER st  height 178-190 (st.h 184), head 22, arms 38 + 37 + hand 20 = 95, footless, a pollard willow: x y k yaw (0 camera, 90 right) | lean deg (6-10 each) | headYaw (absolute, deg;
//   the neck turns up to 150 from the body with two spiral crease strokes) | seed 0..4 (whips 14-18, 60-110 u, leaves) | sway 1 (0 after freeze starts) | lag s (hair 0.3)
//   | armN / armF = { pose "hang"|"join"|"reach", reach 0..1, px:[x,y] } (join = out to the side to a neighbour; reach = full length to `aim` deg or px) | freeze 0..1 (the bark wipe from the
//   hem to the crown over 12 frames; the arms become two 9 u limbs, the fingers 3 stub twigs, the knot-holes knots, the mouth a bark split) | turn 0..1 (the knob turns 40 deg to the boy,
//   3 cracks at the neck, knots open to eyes with glints, the split widens 9 -> 13 u) | turnDir +-1 | rim +1|-1.  m { head, shoulder, wristN, wristF, tipN, tipF, hem }.
// RING EK.ring({ cx, cy, rx, ry, k, boy: [x, y], t0, release: [t...], period 12, n 5 }, t): one turn in 12 s, gliding, hand in hand 1.5 s, then each daughter 0.4 s apart lets go with the arm
//   nearest the boy and reaches (full length); every face stays pointed at the boy while the bodies go round; painter-sorted. list[i] = { x, y, yaw, headYaw, depth }.
// FLOWER EK.flower({ x, y, k, state, p, rot }, t): k px per u (9 u across, 220 px+ => k 25); state "bud" | "opening" (p 0..1) | "open" | "floating" (p 0..1 leaves its twig, 3 motes) |
//   "offered" | "fist" (only the 3 wedges of light) | "frosted" (petals hard, six-pointed, 12 needles, glow dim, rime patch) | "mist" (p 0..1 petals lose edges from the tips, lift as 6 tongues) | "twig"
//   (the roadside stem, 7-10 u: st.size). Origin = the flower centre. Cold light only; it never wilts, burns or twinkles.
import { hash, INK } from "./legend.mjs";
import { logArm, logHand, logHead, attachedNeck, neckPoints } from "./limbs.mjs";

const D = Math.PI / 180, TAU = Math.PI * 2;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const F = (v) => Math.round(v * 100) / 100;
const pt = (p) => `${F(p[0])},${F(p[1])}`;
const poly = (pts, close = true) => "M" + pts.map(pt).join("L") + (close ? "Z" : "");
const hh = (i) => hash(i * 1.0);
const mixc = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * cl(u)).toString(16).padStart(2, "0")).join(""); };
const v2 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1]], add: (a, b) => [a[0] + b[0], a[1] + b[1]], mul: (a, s) => [a[0] * s, a[1] * s], len: (a) => Math.hypot(a[0], a[1]), nrm: (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; } };
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: (a) => Math.hypot(a[0], a[1], a[2]), cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
const nrm3 = (a) => { const l = v3.len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export const COL = {
  sweet: { skin: "#e6eef5", shade: "#a9bfe0", hollow: "#c9b8e0", hair: "#f2f6fb", hairS: "#b7c6e6", mantle: "#dfe8f6", mantleS: "#8fa6d8", trim: "#e8c15a", twig: "#4a3a44", iris: "#e9f7ff", ring: "#6fa8d8", lips: "#9a6f96" },
  cold: { skin: "#b9cadb", shade: "#63799f", hollow: "#4f5f86", hair: "#dfe6f2", hairS: "#8f9fc4", mantle: "#c5d2ea", mantleS: "#6f86c0", trim: "#7f8a8c", twig: "#2f2430", iris: "#f4fbff", ring: "#3f6fa8", lips: "#3f3a5c" },
  lining: "#3a2f7a", lit: "#b9cdf0", catkin: "#b08a4a", cone: "#2f2430", leaf: "#5a4a3a", pupil: "#0b0710", glint: "#ffffff", glow: "#bfe9ff", halo: "#cfe6ff", mouth: "#120a1c", teeth: "#e6edf2", ice: "#dff3ff", iceS: "#9db0d8",
  fog: ["#e9eef5", "#c5d2ea", "#9db0d8"], rim: "#bfe9ff",
  // daughters (moon only)
  d: { skin: "#c9d6cf", skinS: "#8fa5a8", whip: "#aab58a", whipS: "#6f7f6a", leaf: "#cfd8a8", shift: "#dfe8ec", shiftS: "#9db0cc", streak: "#5a4a52", bark: "#8f8794", barkS: "#6a5a5e", barkD: "#40343f", moss: "#5c6648", rim: "#cfe6ff", knot: "#14101f", glint: "#dff3ff" },
  // flower
  f: { petal: "#f4fbff", petalS: "#c5d2ea", centre: "#ffffff", halo: "#bfe9ff", twig: "#4a3a44", cone: "#2f2430", froz: "#cfe6ff", edge: "#ffffff", needle: "#f4fbff" },
};
let UID = 0;
export function resetIds() { UID = 0; }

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
// lit / shade: the shape in the shade tone, the same shape pushed toward the moon and clipped to it in the lit tone (one hard-edged shade shape), rim behind
function shaded(d, lit, shade, o = {}) {
  const side = o.side ?? 1, id = `ek${UID++}`; let s = "";
  if (o.rim) s += `<path d="${d}" transform="translate(${F(side * o.rim)} ${F(-o.rim * 0.4)})" fill="${o.rimCol ?? COL.rim}"/>`;
  s += `<path d="${d}" fill="${shade}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" transform="translate(${F(side * (o.off ?? 1.5))} ${F(o.offY ?? 0)})" fill="${lit}"/></g>`;
  if (o.ink !== 0) s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${o.ink ?? 1}" stroke-linejoin="round" stroke-linecap="round"/>`;
  return s;
}
const strokeP = (d, w, col, ex = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${F(w)}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;

// ================================================================ palette
function palette(st) {
  const cold = cl(st.cold ?? 0), night = cl(st.night ?? 0), p = Math.max(cold, night), tr = night;
  const c = (k) => mixc(COL.sweet[k], COL.cold[k] ?? COL.sweet[k], p);
  return { cold, night, p, skin: c("skin"), skinS: c("shade"), hollow: c("hollow"), hair: c("hair"), hairS: c("hairS"), mant: c("mantle"), mantS: c("mantleS"), lining: COL.lining, trim: mixc(COL.sweet.trim, COL.cold.trim, tr), twig: mixc(COL.sweet.twig, COL.cold.twig, tr), iris: mixc(COL.sweet.iris, COL.cold.iris, cold), ring: mixc(COL.sweet.ring, COL.cold.ring, cold), lips: mixc(COL.sweet.lips, COL.cold.lips, cold) };
}

// ================================================================ THE HAND (long, simple)
// pose table: curl a1 / a2 (rad, first 60 % / last 40 %), spread (1 = side by side, lower = overlapped band), thumb { th rad from up, a1, a2 } mir -1 flips the curl side (palm up)
export const POSES = {
  reach: { a1: 0.1, a2: 0.34, spread: 1, thumb: { th: 1.05, a1: 0.2, a2: 0.4 }, mir: 1, roll: 0, pole: "up" },
  offer: { a1: 0.62, a2: 0.78, spread: 0.55, thumb: { th: 0.75, a1: 0.5, a2: 0.5 }, mir: -1, roll: 8, pole: "up" },
  grip: { a1: 0.12, a2: 1.5, spread: 0.85, thumb: { th: 0.95, a1: 0.1, a2: 0.2 }, mir: 1, roll: 0, pole: "up", over: 6 },
  cover: { a1: 0.04, a2: 0.22, spread: 1, thumb: { th: 0.7, a1: 0.1, a2: 0.2 }, mir: 1, roll: 0, pole: "up" },
  close: { a1: 1.05, a2: 1.5, spread: 0.5, thumb: { th: 0.55, a1: 0.8, a2: 0.7 }, mir: -1, roll: 8, pole: "up" },
  rest: { a1: 0.18, a2: 1.0, spread: 0.9, thumb: { th: 1.0, a1: 0.1, a2: 0.4 }, mir: 1, roll: 0, pole: "up" },
  hang: { a1: 0.22, a2: 0.5, spread: 0.9, thumb: { th: 0.8, a1: 0.2, a2: 0.3 }, mir: 1, roll: 0, pole: "back" },
};
const LOBES = [19, 21, 19, 15];
// handShape: wrist at 0,0, fingers up. o { pose, skin, skinS, gripR, rim, side, ink, lobes (default king), thumbL, widths, stub (0..1: daughters' frozen twigs), bark colours }
function handShape(o = {}) {
  const P = POSES[o.pose ?? "reach"] ?? POSES.reach, mir = (o.mir ?? P.mir) * (o.flip ?? 1), lobes = o.lobes ?? LOBES, nl = lobes.length, gr = o.gripR ?? 4;
  const skin = o.skin, skinS = o.skinS, sp = P.spread, shapes = [];   // shapes: { pts, kind, tipFrom }
  const palmL = o.palmL ?? 10, pw = o.palmW ?? 7, pr = o.palmRoot ?? 9.2;
  const palm = [[-2.2, 0], [-pw / 2, -palmL * 0.5], [-pw * 0.36, -palmL], [pw * 0.36, -palmL], [pw / 2, -palmL * 0.5], [2.2, 0]].map((p) => [p[0] * mir, p[1]]);
  shapes.push({ pts: palm, kind: "palm" });
  const fing = [];
  let a1 = P.a1, a2 = P.a2;
  if (o.pose === "grip") { const R = gr + 1.3; a1 = Math.max(0.12, 2 * Math.asin(cl((o.gripSpan ?? 8) / 2 / R, 0, 0.99)) * 0.1); a2 = 1.45; }
  for (let i = 0; i < nl; i++) {
    const x0 = (((nl - 1) / 2) - i) * (o.pitch ?? 2.0) * sp, th0 = -(((nl - 1) / 2) - i) * 0.02 * sp, Lg = lobes[i] * (o.lobeK ?? 1), c = 1 + 0.12 * i / (nl - 1);   // the little one curls more
    const pts = bent([x0 * mir, -pr], th0 * mir, Lg, a1 * c * mir, a2 * c * mir, 9);
    fing.push({ pts, Lg, i });
    const tl = (s) => lerp(o.w0 ?? 2.4, o.w1 ?? 1.2, s);
    shapes.push({ pts: ribbon(pts, tl), kind: "lobe", cl: pts, Lg, tipFrom: Lg - 5 });
  }
  const thL = o.thumbL ?? 13, tp = P.thumb, tpts = bent([(pw * 0.42 + 0.4) * mir, -3.6], tp.th * mir, thL, tp.a1 * mir, tp.a2 * mir, 7);
  const thumb = ribbon(tpts, (s) => lerp(3.0, 1.4, s));
  shapes.push({ pts: thumb, kind: "thumb", cl: tpts, Lg: thL, tipFrom: thL - 4 });
  // the grip: the lobes go round the forearm and overlap the thumb by `over` u (drawn after: the thumb lies over the lobe tips)
  const tips = fing.map((f) => f.pts[f.pts.length - 1]), mid = fing[Math.floor(nl / 2)].pts;
  const tip = o.pose === "reach" || o.pose === "cover" ? mid[mid.length - 1] : mid[mid.length - 1];
  const far = fing.reduce((a, f) => { const e = f.pts[f.pts.length - 1]; return Math.hypot(e[0], e[1]) > a.d ? { d: Math.hypot(e[0], e[1]), p: e } : a; }, { d: 0, p: [0, -20] }).p;
  const grip = o.pose === "close" ? [4.5 * mir * -1, -18] : o.pose === "grip" ? [gr * mir + 1, -pr - 2] : [0, -pr - 3];
  return { shapes, tip: [far[0], far[1]], grip, tips, mir };
}
// draw the hand svg in the wrist frame (u). Ink round the union first, then skin, then the shade tips, rim behind.
function handSvg(h, o, pal) {
  const skin = o.skin ?? pal.skin, skinS = o.skinS ?? pal.skinS, ink = o.ink ?? 1, side = o.side ?? 1;
  let s = "";
  if (o.rim) s += h.shapes.map((sh) => `<path d="${poly(sh.pts)}" transform="translate(${F(side * o.rim)} ${F(-o.rim * 0.4)})" fill="${o.rimCol ?? COL.rim}" stroke="${o.rimCol ?? COL.rim}" stroke-width="1"/>`).join("");
  s += h.shapes.map((sh) => `<path d="${poly(sh.pts)}" fill="${INK}" stroke="${INK}" stroke-width="${F(ink * 2)}" stroke-linejoin="round"/>`).join("");
  s += h.shapes.map((sh) => `<path d="${poly(sh.pts)}" fill="${skin}"/>`).join("");
  // palm: the shade half
  const palm = h.shapes[0].pts, m = h.mir;
  s += `<path d="${poly([palm[0], palm[1], palm[2], [palm[2][0] * 0.2, palm[2][1]], [palm[0][0] * 0.1, palm[0][1]]])}" fill="${skinS}"/>`;
  // hairlines between the lobes (one soft line each, no creases)
  for (let i = 0; i < h.shapes.length - 2; i++) { const a = h.shapes[1 + i].cl, b = h.shapes[2 + i]?.cl; if (b && h.shapes[2 + i].kind === "lobe") { const e = Math.floor(a.length * 0.7); s += strokeP(`M${pt(v2.mul(v2.add(a[0], b[0]), 0.5))}L${pt(v2.mul(v2.add(a[e], b[e]), 0.5))}`, 0.3, skinS); } }
  // the last 5 u of each lobe (and the thumb's last 4): the shade tone, frost-bitten
  for (const sh of h.shapes) if (sh.cl) {
    const n = sh.cl.length, k0 = Math.max(1, Math.floor(n * (1 - (sh.Lg - sh.tipFrom) / sh.Lg))), seg = sh.cl.slice(k0 - 1);
    if (seg.length > 1) s += `<path d="${poly(ribbon(seg, (u) => lerp(1.9, 1.15, u) * (sh.kind === "thumb" ? 1.15 : 1)))}" fill="${o.tipCol ?? skinS}"/>`;
  }
  return s;
}
// the public hand: x, y = wrist px, ang deg (0 = fingers up), k px per u
export function hand(o = {}) {
  const k = o.k ?? 10, pal = o.pal ?? palette(o), ang = o.ang ?? 0, h = handShape({ ...o, skin: pal.skin });
  const a = ang * D, at = (p) => [o.x + (p[0] * Math.cos(a) - p[1] * Math.sin(a)) * k, o.y + (p[0] * Math.sin(a) + p[1] * Math.cos(a)) * k];
  const svg = `<g transform="translate(${F(o.x)} ${F(o.y)}) rotate(${F(ang)}) scale(${F(k)})">${handSvg(h, o, pal)}</g>`;
  const m = { wrist: [o.x, o.y], tip: at(h.tip), grip: at(h.grip) };
  if (o.owner) logHand({ owner: o.owner, wrist: m.wrist, tip: m.tip, grip: m.grip, pose: o.pose ?? "reach", k: 1, o: [0, 0], headH: 28 * k, arm: o.arm ?? true, cover: o.cover });
  return { svg, m };
}
export function handPoints(pose, wrist, ang = 0, k = 10, o = {}) { const h = handShape({ ...o, pose }), a = ang * D, at = (p) => [wrist[0] + (p[0] * Math.cos(a) - p[1] * Math.sin(a)) * k, wrist[1] + (p[0] * Math.sin(a) + p[1] * Math.cos(a)) * k]; return { tip: at(h.tip), grip: at(h.grip) }; }

// ================================================================ THE HEAD (long narrow face, crown, hair)
// head-local 3D: x screen-right at yaw 0, y DOWN, z toward the face front. Level table: y, half-width w, front depth zf, back depth zb
const LV = [[-14, 0.2, 0.3, 0.3], [-12.8, 4.6, 4.2, 4.6], [-10, 7.8, 7.6, 8.6], [-5, 9.3, 8.9, 10.2], [-1, 9.5, 8.4, 10.2], [2.5, 9.0, 8.0, 9.6], [6, 8.3, 7.2, 8.4], [9, 7.5, 6.0, 6.6], [11.5, 5.6, 4.9, 4.2], [13.2, 2.8, 3.3, 1.8], [14, 0.6, 1.8, 0.8]];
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
  return hull2(pts);
}
// ellipse (or closed lens) on the face surface, sampled and projected: -> { d, vis }
function faceShape(F_, cx, cy, rx, ry, n = 14, lens = 0) {
  const pts = []; let vis = true;
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry * (lens ? 1 : 1); const f = F_.fp(x, y); pts.push(f.p); if (i === 0 && !f.vis) vis = false; }
  return { d: poly(pts), vis: F_.fp(cx, cy).vis, pts };
}
const faceLine = (F_, pts, closed = false) => poly(pts.map(([x, y]) => F_.fp(x, y).p), closed);

// EK.crown: 7 bare alder twigs growing out of the hair at brow and temples. 3D in head frame; returns { back, front } svg (back = depth < 0.1)
const TW = [[-8.2, -3, 40, -0.62, 0.25], [-5.4, 1.8, 27, -0.38, -0.3], [-2.6, -1.2, 33, -0.12, 0.35], [0.4, 2.6, 22, 0.1, -0.25], [3.4, -2, 36, 0.3, 0.2], [6.0, 1.0, 25, 0.48, -0.3], [8.6, -3.4, 31, 0.66, 0.12]];
function crownParts(F_, pal, o) {
  const night = cl(o.night ?? 0), grow = lerp(1, 58 / 40, night), side = o.side ?? 1, back = [], front = [], extras = { back: "", front: "" };
  const twig = pal.twig, ice = COL.ice, lit = COL.lit, seeds = o.seed ?? 0;
  const iceW = night > 0.45 ? sm((night - 0.45) / 0.4) : 0;
  const nCat = night < 0.15 ? 8 : night < 0.4 ? 6 : night < 0.85 ? 3 : 0, nodes = [], anc = [];
  TW.forEach(([rx, rz, L0, ax, az], i) => {
    const Lg = L0 * grow * (1 + (hh(i + seeds * 7) - 0.5) * 0.06), root = [rx, -11.2 - Math.abs(rx) * 0.12, rz];
    const dir0 = (a, b, c) => nrm3([Math.sin(a), -Math.cos(a) * Math.cos(b), Math.sin(b)]);
    const proj = (p3) => { const q = F_.T(p3[0], p3[1], p3[2]); return { p: [q[0], q[1]], dp: q[2] }; };
    const stem = [root]; let p = root.slice(); const nseg = 8;
    for (let s = 1; s <= nseg; s++) { const u = s / nseg, a = ax * (1 + u * 0.6) + Math.sin(u * 3 + i) * 0.12, b = az * (1 + u * 0.4) + Math.cos(u * 2.2 + i) * 0.1, d = dir0(a, b); p = v3.add(p, v3.mul(d, Lg / nseg)); stem.push(p); }
    const branches = [];
    [[0.42, 0.7 * (i % 2 ? 1 : -1), 0.46], [0.68, -0.8 * (i % 2 ? 1 : -1), 0.34]].forEach(([at, da, bl], j) => { if (j === 1 && i % 3 === 0) return; const k0 = Math.round(at * nseg), base = stem[k0], d0 = nrm3(v3.sub(stem[k0 + 1], stem[k0])); const br = [base]; let q = base.slice(); const a2 = Math.atan2(d0[0], -d0[1]) + da; for (let s = 1; s <= 5; s++) { const u = s / 5, a = a2 + u * 0.25 * Math.sign(da); q = v3.add(q, [Math.sin(a) * Lg * bl / 5, -Math.cos(a) * Lg * bl / 5, d0[2] * Lg * bl / 5 + Math.sin(i + j) * 0.2]); br.push(q); } branches.push(br); if (j === 0 && k0 < stem.length) nodes.push(base); });
    const dpAvg = proj(stem[Math.floor(nseg / 2)]).dp, bucket = dpAvg < 0.1 ? back : front;
    const draw = (pts3, w0) => { const pp = pts3.map((q) => proj(q).p), rib = ribbon(pp, (u) => lerp(w0, 0.35, u)); let s = ""; if (iceW) s += `<path d="${poly(ribbon(pp, (u) => lerp(w0 + 1.1, 0.9, u) * 1))}" fill="${ice}" opacity="${F(0.55 + iceW * 0.45)}"/>`; s += `<path d="${poly(rib)}" fill="${twig}"/>`; s += strokeP(poly(pp.slice(0, Math.ceil(pp.length * 0.8)), false), 0.28, lit, `transform="translate(${F(side * 0.45)} -0.2)"`); return s; };
    let s = draw(stem, 1.3); branches.forEach((b) => { s += draw(b, 0.8); });
    [5, 7].forEach((q) => anc.push(proj(stem[q]).p)); branches.forEach((b) => { anc.push(proj(b[3]).p); anc.push(proj(b[5]).p); });
    bucket.push(s);
    if (iceW) { const tipP = proj(stem[nseg]).p; const nI = i < 6 ? 1 : 0; if (nI) { const L = lerp(3, 9, night) * (0.7 + hh(i * 3) * 0.6); const q = proj(stem[Math.floor(nseg * 0.78)]).p; bucket.push(`<path d="${poly([[q[0] - 0.9, q[1]], [q[0] + 0.9, q[1]], [q[0] + 0.1, q[1] + L]])}" fill="${ice}" stroke="${COL.iceS}" stroke-width="0.35"/>`); } }
  });
  // catkins (hang straight down from a twig point), cones (on the twig), last leaves: night 0 only the catkins drop; cones stay
  const cat = [], A = anc.length, pick = (i, m) => anc[(i * m + 1) % A];
  for (let i = 0; i < nCat; i++) { const [x, y] = pick(i, 5), L = 4; cat.push(strokeP(`M${pt([x, y])}L${pt([x, y + 1.2])}`, 0.35, twig) + `<path d="${poly([[x - 0.55, y + 1.2], [x + 0.55, y + 1.2], [x + 0.7, y + 3.2], [x, y + 1.2 + L], [x - 0.7, y + 3.2]])}" fill="${COL.catkin}" stroke="${INK}" stroke-width="0.3"/>`); }
  const cone = []; for (let i = 0; i < 5; i++) { const [x, y] = pick(i, 3); cone.push(`<ellipse cx="${F(x)}" cy="${F(y + 1)}" rx="0.95" ry="1.3" fill="${COL.cone}"/>`); }
  const leaf = night < 0.12 ? [0, 1].map((i) => { const [x, y] = pick(i + 7, 4); return `<path d="${poly([[x, y], [x + 1.5, y + 1.2], [x + 0.5, y + 3.6], [x - 0.9, y + 1.6]])}" fill="${COL.leaf}" stroke="${INK}" stroke-width="0.25"/>`; }) : [];
  return { back: back.join(""), front: front.join("") + cat.join("") + cone.join("") + leaf.join("") };
}
export function crown(o = {}) { const pal = palette({ night: o.night ?? 0, cold: o.cold ?? 0 }), F_ = headFrame({ yaw: o.yaw ?? 0, pitch: o.pitch ?? 0 }), c = crownParts(F_, pal, o), k = o.k ?? 10; return `<g transform="translate(${F(o.x ?? 0)} ${F(o.y ?? 0)}) scale(${F(k)})">${c.back}${c.front}</g>`; }

// the head alone, local u (origin = head centre). st: yaw (absolute), pitch, tilt, cold, night, smile, open, brow, talk, blink, look, lookY, below, shade, rim, halo
function headLocal(st, pal, t = 0) {
  const yaw = st.hyaw ?? st.yaw ?? 0, F_ = headFrame({ yaw, pitch: st.pitch ?? 0 }), cold = pal.cold, side = st.rim ?? 1;
  const smile = st.smile ?? lerp(0.4, 0, cold), open = (st.open ?? lerp(0.8, 1.25, cold)) * (1 - cl(st.blink ?? 0)), brow = st.brow ?? 0, talk = st.talk ?? 0;
  const back = F_.cy < -0.2;
  const outline = headOutline(F_), skinD = smoothD(resampleHull(outline, 44), true, 0.6), id = `ek${UID++}`;
  let under = "", s = "", over = "";
  if (st.halo !== 0) for (let i = 0; i < 3; i++) under += `<circle r="${F(30 - i * 6)}" fill="${COL.halo}" opacity="0.05"/>`;
  // hair behind the head (the skull cap and the part), the face above it
  s += `<path d="${skinD}" fill="${pal.skin}"/>`;
  // face shade: the half away from the moon, split down the nose; lit from below: reversed
  const shadeSide = st.shade ?? -side, below = st.below ?? 0;
  const split = []; for (let y = -14; y <= 14.01; y += 2.8) split.push(F_.fp(0, y).p);
  const farX = shadeSide * 40;
  const shadeD = poly(split.concat([[farX, 16], [farX, -16]]));
  s += `<clipPath id="${id}"><path d="${skinD}"/></clipPath><g clip-path="url(#${id})">`;
  if (!back) {
    if (below) { s += `<path d="${poly([[-30, -16], [30, -16], [30, F_.fp(0, -3.6).p[1]], [F_.fp(7, -3).p[0], F_.fp(0, -3.4).p[1] - 0.5], [F_.fp(-7, -3).p[0], F_.fp(0, -3.4).p[1] - 0.5], [-30, F_.fp(0, -3.6).p[1]]])}" fill="${pal.skinS}"/>`; s += `<path d="${poly([[-30, F_.fp(0, 7).p[1]], [30, F_.fp(0, 7).p[1]], [30, 20], [-30, 20]])}" fill="${mixc(pal.skin, "#f4fbff", 0.45)}"/>`; }
    else s += `<path d="${shadeD}" fill="${pal.skinS}"/>`;
  } else s += `<path d="${poly([[-30, -16], [30, -16], [30, 20], [-30, 20]])}" fill="${pal.skinS}" opacity="0"/>`;
  // hollow wedge + cheekbone ridge per side
  if (!back) for (const sx of [-1, 1]) {
    const w = [F_.fp(sx * 8.7, 2.8), F_.fp(sx * 5.4, 7.2), F_.fp(sx * 8.1, 7.0)];
    if (w.every((q) => q.vis)) s += `<path d="${poly(w.map((q) => q.p))}" fill="${pal.hollow}"/>`;
  }
  s += `</g>`;
  const skinPart = s; s = "";
  if (!back) {
    for (const sx of [-1, 1]) { const a = F_.fp(sx * 8.8, -1.5, 0.2), b = F_.fp(sx * 6.6, 3.8, 0.2), c = F_.fp(sx * 5.2, 5.4, 0.2); if (a.vis && b.vis) s += strokeP(`M${pt(a.p)}Q${pt(b.p)} ${pt(c.p)}`, 0.5, pal.skinS); }
    // nose: one thin straight stroke
    const nr = F_.fp(0, -2.6, 0.2), nt = F_.fp(0, 4.6, 3.1), nb = F_.fp(0, 5.4, 0.8);
    if (F_.sy * F_.sy > 0.12) s += `<path d="${poly([nr.p, nt.p, nb.p])}" fill="${pal.skin}" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"/>`;
    else s += strokeP(`M${pt(nr.p)}L${pt(nt.p)}`, 0.7, INK) + strokeP(`M${pt(F_.fp(0.6, 4.7).p)}L${pt(F_.fp(-1.4, 4.7).p)}`, 0.5, pal.skinS);
    // eyes
    const eyeY = -2.4 + (st.eyeDrop ?? 0);
    for (const sx of [-1, 1]) {
      const cx = sx * 4.4, c = F_.fp(cx, eyeY); if (!c.vis) continue;
      const W2 = 1.6, Hh = 2.0 * open, lidTop = cold > 0.5 ? 0.55 : 0.5;   // half-lidded: the lid line sits lower than the iris top
      const A = F_.fp(cx - W2, eyeY).p, B = F_.fp(cx + W2, eyeY).p, Tt = F_.fp(cx, eyeY - Hh * 0.62 - (cold > 0.5 ? 0.2 : 0), 0.3).p, Bt = F_.fp(cx, eyeY + Hh * 0.4, 0.3).p;
      const ctrl = (T0, a, b) => [2 * T0[0] - (a[0] + b[0]) / 2, 2 * T0[1] - (a[1] + b[1]) / 2];
      const d = `M${pt(A)}Q${pt(ctrl(Tt, A, B))} ${pt(B)}Q${pt(ctrl(Bt, A, B))} ${pt(A)}Z`, cid = `ek${UID++}`;
      if (cold < 0.5) s += `<circle cx="${F(c.p[0])}" cy="${F(c.p[1])}" r="5" fill="${COL.glow}" opacity="0.22"/>`;
      s += `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="#f4fbff"/><g clip-path="url(#${cid})">`;
      const lx = (st.look ?? 0) * 0.5 + (cold < 0.5 ? 0 : 0), ly = (st.lookY ?? 0) * 0.4, ir = F_.fp(cx + lx, eyeY + ly - 0.1).p, iw = 1.2 * Math.max(0.35, Math.abs(F_.cy) * 0.9 + 0.1);
      s += `<ellipse cx="${F(ir[0])}" cy="${F(ir[1])}" rx="${F(iw)}" ry="${F(Math.max(1.3, Hh * 0.8))}" fill="${pal.iris}" stroke="${pal.ring}" stroke-width="${cold > 0.5 ? 0.5 : 0.42}"/>`;
      s += `<circle cx="${F(ir[0])}" cy="${F(ir[1] + 0.05)}" r="0.35" fill="${COL.pupil}"/>`;
      s += `<rect x="${F(ir[0] - iw * 0.8)}" y="${F(ir[1] - Hh * 0.5)}" width="${F(iw * 1.6)}" height="0.38" rx="0.19" fill="${COL.glint}"/>`;
      s += `</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="0.45" stroke-linejoin="round"/>`;
      s += strokeP(`M${pt(A)}Q${pt(ctrl(Tt, A, B))} ${pt(B)}`, 0.7, INK);
      if (cold < 0.5) s += strokeP(`M${pt(F_.fp(cx - 1.5, eyeY - Hh * 0.2 + 0.3).p)}L${pt(F_.fp(cx + 1.5, eyeY - Hh * 0.2 + 0.3).p)}`, 0.25, pal.skinS, `opacity="0.0"`);
      // brows: a thin line; cold: the inner end down 1.6 u; brow +1 raises both
      const bi = -6.0 + cold * 1.6 - brow * 1.1, bo = -6.9 - brow * 1.4 + cold * 0.2;
      s += strokeP(`M${pt(F_.fp(sx * 2.1, bi, 0.2).p)}L${pt(F_.fp(sx * 6.4, bo, 0.2).p)}`, 0.6, pal.hairS);
    }
    // mouth
    const mc = 8.6, mw = lerp(4.0, 7.2, cold), lens = lerp(Math.min(2, talk * 2), 3, cold), cornerUp = smile * 1.7;
    const mpts = []; for (let i = 0; i <= 8; i++) { const x = lerp(-mw, mw, i / 8); mpts.push([x, mc - cornerUp * (x / mw) ** 2 + (cold ? 0 : 0.3)]); }
    if (lens > 0.2) {
      const up = mpts.map(([x, y]) => [x, y - lens * 0.32 * (1 - (x / mw) ** 2)]), dn = mpts.map(([x, y]) => [x, y + lens * 0.68 * (1 - (x / mw) ** 2)]).reverse();
      const D0 = poly(up.concat(dn).map(([x, y]) => F_.fp(x, y, 0.3).p));
      s += `<path d="${D0}" fill="${COL.mouth}" stroke="${pal.lips}" stroke-width="${cold > 0.5 ? 0.55 : 0.6}" stroke-linejoin="round"/>`;
      if (cold > 0.55) { const nT = 22; for (let i = 0; i < nT; i++) { const x0 = lerp(-mw + 0.4, mw - 0.4, i / nT), x1 = lerp(-mw + 0.4, mw - 0.4, (i + 1) / nT), yT = (x) => mc - cornerUp * (x / mw) ** 2 - lens * 0.32 * (1 - (x / mw) ** 2) + 0.25; const tl = cl(lens * 0.5, 0.9, 1.5); s += `<path d="${poly([[x0, yT(x0)], [x1, yT(x1)], [x1, yT(x1) + tl], [x0, yT(x0) + tl]].map(([x, y]) => F_.fp(x, y, 0.4).p))}" fill="${COL.teeth}" stroke="${COL.mouth}" stroke-width="0.12"/>`; } }
    } else s += strokeP(faceLine(F_, mpts.map(([x, y]) => [x, y]).map(([x, y]) => [x, y]), false).replace("Z", ""), 0.8, pal.lips) + strokeP(faceLine(F_, mpts.slice(1, -1).map(([x, y]) => [x * 0.7, y + 0.8 + smile * 0.2]), false), 0.7, mixc(pal.lips, pal.skin, 0.4));
    // smile creases: a 0.5 u line from each mouth corner 5 u back toward the jaw hinge (sweet: a smile line; cold: it OPENS: the line is the split)
    for (const sx of [-1, 1]) { const a = [sx * mw, mc - cornerUp], b = [sx * Math.min(9.1, mw + 4.4), mc - cornerUp + 1.4 - smile * 1.2]; s += strokeP(faceLine(F_, [a, b]), cold > 0.5 ? 0.5 : 0.5, cold > 0.5 ? INK : pal.skinS); }
    // root veins from each temple to the cheekbone (3 each, with night)
    if (pal.night > 0.45) { const vu = sm((pal.night - 0.45) / 0.5); for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) { const a = F_.fp(sx * 8.4, -4 + j * 0.6, 0.2).p, e = F_.fp(sx * (5.6 - j * 0.6), 1.2 + j * 1.1, 0.2).p, m = [lerp(a[0], e[0], 0.55) + sx * 0.8, lerp(a[1], e[1], 0.5) - 0.4]; s += strokeP(`M${pt(a)}Q${pt(m)} ${pt([lerp(a[0], e[0], vu), lerp(a[1], e[1], vu)])}`, 0.4, pal.hollow); } }
    // lit from below: the glow on the chin, lower lids, under the brow
    if (below) { s += strokeP(faceLine(F_, [[-5, 12.8], [0, 14.1], [5, 12.8]]), 0.9, "#f4fbff") + [-1, 1].map((sx) => strokeP(faceLine(F_, [[sx * 3, -1.1], [sx * 5.6, -1.1]]), 0.5, "#f4fbff")).join("") + [-1, 1].map((sx) => strokeP(faceLine(F_, [[sx * 2.4, -5.2], [sx * 6.8, -5.4]]), 0.55, "#f4fbff")).join(""); }
  }
  return { under, skin: skinPart, outline: `<path d="${skinD}" fill="none" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>`, feat: s, F_, skinD, back };
}
function resampleHull(h, n) {
  // keep it simple: order is already the hull ring; thin it to ~n points evenly by arc length
  const cum = [0]; for (let i = 1; i <= h.length; i++) cum.push(cum[i - 1] + Math.hypot(h[i % h.length][0] - h[i - 1][0], h[i % h.length][1] - h[i - 1][1]));
  const tot = cum[h.length], out = []; let j = 0;
  for (let i = 0; i < n; i++) { const d = (tot * i) / n; while (cum[j + 1] < d) j++; const a = h[j], b = h[(j + 1) % h.length], u = (d - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); }
  return out;
}
// hair locks: 9 tapered locks, straight, lank, to the waist; roots on the skull ring, fall in world-vertical. returns [{ d, depth }] in the head-parent frame (px of u, relative to head centre)
function hairLocks(st, pal, F_, headC, endY, t) {
  const TH = [165, 195, 215, 245, 270, 295, 325, 345, 15], out = [], flow = st.flow ?? 1, drift = (st.hairDrift ?? 5) * (st.trainSign ?? -1), side = st.rim ?? 1;
  const roll = (st.tilt ?? 0) * D, cr = Math.cos(roll), sr = Math.sin(roll);
  TH.forEach((th, j) => {
    const a = th * D, w = 9.0, x = Math.cos(a) * w, z = Math.sin(a) * (Math.sin(a) > 0 ? 7.2 : 8.8), y = -3.2 + (j % 3) * 1.1, q = F_.T(x, y, z), rx = q[0] * cr - q[1] * sr, ry = q[0] * sr + q[1] * cr;
    const root = [headC[0] + rx, headC[1] + ry], Lg = (endY + (hh(j * 5) - 0.5) * 16) - root[1], dir = Math.sign(rx) || 1, N = 11, pts = [], ph = t * TAU * 0.5 * flow;
    for (let i = 0; i <= N; i++) { const s = i / N; pts.push([root[0] + dir * 5.5 * Math.sin(s * 1.5) * (0.6 + hh(j + 3) * 0.8) + drift * s * s + Math.sin(ph + s * 1.9 + j * 0.9) * 1.8 * s ** 1.4 * (st.hairSway ?? 1), root[1] + Lg * s]); }
    const wd = (s) => lerp(1.7, 0.3, s ** 0.8), rib = ribbon(pts, wd);
    out.push({ depth: q[2], d: poly(rib), cl: pts, j, w: wd });
  });
  return out;
}
const lockSvg = (L, pal, side) => `<path d="${L.d}" fill="${pal.hair}" stroke="${INK}" stroke-width="0.4" stroke-linejoin="round"/>` + `<path d="${poly(ribbon(L.cl.map((p) => [p[0] + side * -0.25, p[1]]), (s) => Math.max(0.25, L.w(s) * 0.38)))}" fill="${pal.hairS}"/>`;

// the hair cap: the skull above the hair line, hull of level ellipses (3D, projected); the forehead patch (skin) is cut out of it with an even-odd clip
const hairY = (x) => -10.4 + (x / 9.4) ** 2 * 7.2;
function visClamp(F_, x, y) { let f = F_.fp(x, y); if (f.vis) return f.p; let a = 0, b = 1; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (F_.fp(x * m, y).vis) a = m; else b = m; } return F_.fp(x * a, y).p; }
function hairCap(F_, pal, st) {
  const back = F_.cy < -0.15, cut = back ? 8 : -2.6, cap = [];
  for (let y = -14; y <= cut; y += 1.3) { const [w, zf, zb] = lvAt(y); for (let j = 0; j < 24; j++) { const a = (j / 24) * TAU, q = F_.T(Math.cos(a) * w, y, Math.sin(a) * (Math.sin(a) > 0 ? zf : zb)); cap.push([q[0], q[1]]); } }
  const capH = hull2(cap), d = poly(capH), id = `ek${UID++}`;
  if (back) return `<path d="${d}" fill="${pal.hair}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>` + [-5, 0, 5].map((x) => strokeP(poly([F_.fp(x, -12).p, F_.fp(x * 1.1, 5).p], false), 0.4, pal.hairS)).join("");
  const patch = []; const X = 9.3;
  let xa = X, xb = -X; for (let i = 0; i <= 40; i++) { const x = lerp(-X, X, i / 40), q = F_.fp(x, -6); if (q.dp0 > -0.001 && q.vis0) { xa = Math.min(xa, x); xb = Math.max(xb, x); } }
  if (xb <= xa) return `<path d="${d}" fill="${pal.hair}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>`;
  const sd = (x, y) => F_.fp(cl(x, xa, xb), y).p;
  for (let i = 0; i <= 12; i++) { const x = lerp(xa, xb, i / 12); patch.push(sd(x, hairY(x))); }
  for (let i = 1; i <= 4; i++) { const y = lerp(hairY(xb), cut, i / 4); patch.push(sd(lvAt(y)[0] * 0.995 * (xb > 0 ? 1 : -1), y)); }
  for (let i = 1; i <= 12; i++) { const x = lerp(xb, xa, i / 12); patch.push(sd(x, cut)); }
  for (let i = 1; i < 4; i++) { const y = lerp(cut, hairY(xa), i / 4); patch.push(sd(lvAt(y)[0] * -0.995 * (xa < 0 ? 1 : -1), y)); }
  const vh = []; for (let i = 0; i <= 12; i++) { const x = lerp(xa, xb, i / 12); vh.push(F_.fp(x, hairY(x), -0.2).p); }
  return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-60,-60H60V60H-60Z ${poly(patch)}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${pal.hair}"/>` + [-6, -3, 0, 3, 6].map((x) => strokeP(poly([F_.fp(x * 1.1, -13).p, F_.fp(x, hairY(x) + 0.5).p], false), 0.3, pal.hairS)).join("") + `</g>` + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round" opacity="0"/>` + (vh.length > 1 ? strokeP(poly(vh, false), 0.5, INK) : "");
}

// =========== EK.head (the head alone, crown + hair to the waist): face sheets, close-ups.
export function head(st = {}, t = 0) {
  const k = st.k ?? 16, x = st.x ?? 540, y = st.y ?? 700, pal = palette(st), st2 = { ...st, hyaw: st.yaw ?? 0, halo: st.halo ?? 1 };
  const H = headLocal(st2, pal, t), F_ = H.F_;
  const cr = crownParts(F_, pal, { night: st.night ?? 0, side: st.rim ?? 1, seed: st.seed });
  const locks = hairLocks(st2, pal, F_, [0, 0], st.hairEnd ?? 60, t), side = st.rim ?? 1;
  const roll = st.tilt ?? 0;
  const cap = hairCap(F_, pal, st2);
  const s = H.under + locks.filter((L) => L.depth < 0.1).map((L) => lockSvg(L, pal, side)).join("") + cr.back + H.skin + cap + H.outline + H.feat + cr.front + locks.filter((L) => L.depth >= 0.1).map((L) => lockSvg(L, pal, side)).join("");
  const svg = `<g transform="translate(${F(x)} ${F(y)}) rotate(${F(roll)}) scale(${F(k)})">${s}</g>`;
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
// one fog tongue: a 3D centreline (body space) with a vertical-ish width vector; 3 flat tones (last 40 % steps down: no alpha)
function tongueSvg(B, st, i, t, pal) {
  const seed = (st.seed ?? 0) * 11 + i, L = (st.trainLen ?? 420) * (0.62 + 0.38 * hh(seed * 7.3 + 1)), flow = st.flow ?? 1, ph = t * 0.5 * flow * TAU * 0.25 + i * 0.9;
  const h0 = PH - 2 - i * (128 / 6) + (hh(seed + 5) - 0.5) * 6, xs0 = (i - 3) * 3.0, z0 = 3 + (i % 3) * 1.2, hEnd = 24 + i * 7 + hh(seed + 2) * 10, wroot = 22 + hh(seed + 9) * 6;
  const phi = (i % 3 === 0 ? 0 : (i % 3 === 1 ? 0.7 : -0.7)), N = 16, amp = 12 + hh(seed + 3) * 10, side = i % 2 ? 1 : -1;
  const C = [];
  for (let j = 0; j <= N; j++) {
    const s = j / N, z = z0 - L * s ** 1.05, curl = Math.max(0, s - 0.82), h = lerp(h0, hEnd, s ** 0.85) + Math.sin(TAU * (1.1 * s) - ph) * 7 * s + curl * curl * 260, xs = xs0 * (1 + 1.5 * s) + side * Math.sin(TAU * (1.3 * s) - ph * 1.1) * amp * s + (st.drift ?? 0) * s * 40;
    C.push([xs, h, z]);
  }
  const tones = [[COL.fog[2], 1.0, 1.0], [COL.fog[1], 0.8, 0.78], [COL.fog[0], 0.58, 0.5]];
  let svg = "";
  for (const [col, send, wsc] of tones) {
    const n = Math.max(3, Math.round(N * send)), L1 = [], R1 = [];
    for (let j = 0; j <= n; j++) {
      const s = j / N, w = (wroot * (1 - 0.9 * s ** 1.4) + 1.2) * wsc * (j === 0 ? 0.92 : 1), c = C[j], V = [Math.sin(phi) * 0.9, Math.cos(phi), 0];
      L1.push(B.P(c[0] + V[0] * w / 2, c[1] + V[1] * w / 2, c[2])); R1.push(B.P(c[0] - V[0] * w / 2, c[1] - V[1] * w / 2, c[2]));
    }
    const tip = L1[n], pts = L1.map((p) => [p[0], p[1]]).concat(R1.reverse().map((p) => [p[0], p[1]]));
    svg += `<path d="${smoothD(pts, true, 0.35)}" fill="${col}"/>`;
  }
  return svg;
}
// sleeve fray: tiny fog tongues off a hem point (flat tones), streaming down and back
function frayTongue(p, dir, len, seed) { const pts = [], N = 6; for (let j = 0; j <= N; j++) { const s = j / N; pts.push([p[0] + dir[0] * len * s + Math.sin(s * 3 + seed) * 1.6 * s, p[1] + dir[1] * len * s + 0.0]); } return COL.fog.slice().reverse().map((col, q) => `<path d="${poly(ribbon(pts.slice(0, Math.round(N * [1, 0.78, 0.55][q]) + 1), (s) => (3.4 - s * 2.6) * [1, 0.75, 0.5][q]))}" fill="${col}"/>`).join(""); }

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
  const C3 = v3.add(E, v3.mul(fa, 28));
  return { S, E, W, C: C3, fs, ang: baseAng + roll, flip: spec.flip ?? (fs[0] >= -0.05 ? 1 : -1), pose: poseName, spec, depth: S[2] };
}
function armSvg(B, st, A, sd, pal, side, who) {
  const { S, E, W, C, fs } = A, rim = st.rimW ?? 1.0;
  let s = "";
  const sk = (d) => shaded(d, pal.skin, pal.skinS, { side, off: 1.1, rim, rimCol: st.rimCol, ink: 1 });
  // bare arm under the sleeve + the visible forearm from the cuff to the wrist
  const upper = ribbon([S, v3.add(S, v3.mul(v3.sub(E, S), 0.5)), E].map((p) => [p[0], p[1]]), [5, 4.8, 4.6]);
  const fore = ribbon([[E[0], E[1]], [lerp(E[0], W[0], 0.5), lerp(E[1], W[1], 0.5)], [W[0], W[1]]], [4.6, 3.9, 3.0]);
  s += sk(poly(upper)) + sk(poly(fore));
  // sleeve: S -> E -> C trumpet, hem hanging 40 u and fraying into fog
  const u = v2.nrm([C[0] - E[0], C[1] - E[1]]), n = [-u[1], u[0]], nLow = n[1] > 0 ? n : [-n[0], -n[1]], nUp = [-nLow[0], -nLow[1]];
  const hang = Math.max(7, (st.hang ?? 40) * (1 - Math.abs(u[1]))) * (1), cw = 7.6;
  const Cu = [C[0] + nUp[0] * cw, C[1] + nUp[1] * cw], Cl = [C[0] + nLow[0] * cw, C[1] + nLow[1] * cw];
  const su = v2.nrm([E[0] - S[0], E[1] - S[1]]), sn = [-su[1], su[0]], sUp = sn[1] > 0 ? [-sn[0], -sn[1]] : sn, sLo = [-sUp[0], -sUp[1]];
  const top = [[S[0] + sUp[0] * 4.4, S[1] + sUp[1] * 4.4], [lerp(S[0], E[0], 0.5) + sUp[0] * 4.2, lerp(S[1], E[1], 0.5) + sUp[1] * 4.2], [E[0] + sUp[0] * 4.4, E[1] + sUp[1] * 4.4], [lerp(E[0], C[0], 0.6) + nUp[0] * 5.2, lerp(E[1], C[1], 0.6) + nUp[1] * 5.2], Cu];
  const D0 = [Cl[0] + 1.2 * u[0], Cl[1] + hang * (0.55 + 0.45 * Math.abs(nLow[1])) + 0.6];
  const hem = [];   // from the cuff low corner down to the hanging point and back along a sagging hem toward the elbow
  const Eb = [E[0] + sLo[0] * 4.4, E[1] + sLo[1] * 4.4], mid = [(D0[0] + Eb[0]) / 2, (D0[1] + Eb[1]) / 2 + hang * 0.18 * (1 - Math.abs(u[1]))];
  for (let j = 0; j <= 6; j++) { const q = j / 6, a1 = [lerp(D0[0], mid[0], q), lerp(D0[1], mid[1], q)], a2 = [lerp(mid[0], Eb[0], q), lerp(mid[1], Eb[1], q)]; hem.push([lerp(a1[0], a2[0], q), lerp(a1[1], a2[1], q)]); }
  const frays = [];
  hem.forEach((p, j) => { const L = 4 + hh(j * 3.3 + (who === "R" ? 1 : 2)) * 9 * (j === 0 ? 1.4 : 1); const tipx = [p[0] - u[0] * 1.2 * (j % 2) + 1.0, p[1] + L]; if (j > 0 && j < hem.length) { frays.push([p[0] + 1.4, p[1] - 0.6], tipx); } else frays.push(tipx); });
  const low = [[E[0] + sLo[0] * 4.4, E[1] + sLo[1] * 4.4], [lerp(S[0], E[0], 0.5) + sLo[0] * 4.2, lerp(S[1], E[1], 0.5) + sLo[1] * 4.2], [S[0] + sLo[0] * 4.4, S[1] + sLo[1] * 4.4]];
  const outline = top.concat([Cl, D0]).concat(frays.slice(0, 0)).concat(hem.slice(1).flatMap((p, j) => [[p[0] + 1.6, p[1] - 0.8], [p[0] - 0.6 * (j % 2), p[1] + 3 + hh(j * 2.3 + sd) * 8]])).concat(low);
  // fog frays first (behind the sleeve): from the hanging corner and the hem
  hem.filter((_, j) => j % 2 === 0).forEach((p, j) => { s += frayTongue([p[0], p[1] + 4], v2.nrm([-0.35 * Math.sign(B.sy || 1) * 0.4, 1]), 12 + hh(j + 7) * 10, j); });
  s += shaded(smoothD(outline, true, 0.18), pal.mant, pal.mantS, { side, off: 2.2, rim, rimCol: st.rimCol, ink: 1 });
  // lining + gold trim on the cuff mouth
  const mouth = []; for (let q = 0; q < 14; q++) { const th = (q / 14) * TAU; mouth.push([C[0] + nLow[0] * cw * Math.cos(th) + u[0] * 2.4 * Math.sin(th), C[1] + nLow[1] * cw * Math.cos(th) + u[1] * 2.4 * Math.sin(th)]); }
  s += `<path d="${poly(mouth)}" fill="${COL.lining}" stroke="${pal.trim}" stroke-width="1.2" stroke-linejoin="round"/>`;
  s += strokeP(poly([Cl, D0], false), 1.2, pal.trim);
  // bare forearm from the cuff to the wrist over the lining
  const bare = ribbon([[C[0], C[1]], [lerp(C[0], W[0], 0.5), lerp(C[1], W[1], 0.5)], [W[0], W[1]]], [4.0, 3.5, 3.0]);
  s += shaded(poly(bare), pal.skin, pal.skinS, { side, off: 1.0, rim, rimCol: st.rimCol, ink: 1 });
  return s;
}

// torso stations: [h, half-width (lateral), half-depth]
const TORSO = [[209.5, 5.2, 4], [206, 10.5, 5.2], [202.5, 16.2, 6.2], [192, 15.6, 6.8], [176, 13.8, 6.6], [160, 12.6, 6.2], [150, 12.2, 6]];
function torsoSvg(B, pal, st, side) {
  const cen = TORSO.map(([h]) => B.P(0, h, 0)), Lp = [], Rp = [];
  TORSO.forEach(([h, a, b], i) => {
    const c = cen[i], p = cen[Math.max(0, i - 1)], q = cen[Math.min(TORSO.length - 1, i + 1)], t = v2.nrm([q[0] - p[0], q[1] - p[1]]), nx = -t[1], ny = t[0], w = Math.hypot(a * B.cy, b * B.sy) + (i === 0 ? 0 : 0.0);
    Lp.push([c[0] + nx * w, c[1] + ny * w]); Rp.push([c[0] - nx * w, c[1] - ny * w]);
  });
  const outline = Lp.concat(Rp.reverse());
  let s = shaded(smoothD(outline, true, 0.3), pal.mant, pal.mantS, { side, off: 4.2, rim: st.rimW ?? 1.0, rimCol: st.rimCol, ink: 1 });
  // three long fold strokes, the lining V at the front, the clasp
  for (const u of [-0.55, 0.05, 0.6]) { const pts = cen.slice(2).map((c, i) => { const j = i + 2, p = cen[j - 1], q = cen[Math.min(TORSO.length - 1, j + 1)], t = v2.nrm([q[0] - p[0], q[1] - p[1]]), w = Math.hypot(TORSO[j][1] * B.cy, TORSO[j][2] * B.sy); return [c[0] - t[1] * w * u, c[1] + t[0] * w * u]; }); s += strokeP(poly(pts, false), 0.45, pal.mantS); }
  if (B.cy > 0.25) {
    const c0 = cen[1], tip = B.P(0, 168, 3), wv = 5.6 * B.cy;
    s += `<path d="${poly([[c0[0] - wv, c0[1] + 1], [c0[0] + wv, c0[1] + 1], [tip[0], tip[1]]])}" fill="${COL.lining}" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"/>` + strokeP(poly([[c0[0] - wv, c0[1] + 1], [tip[0], tip[1]], [c0[0] + wv, c0[1] + 1]], false), 1.2, pal.trim);
    s += `<circle cx="${F(c0[0])}" cy="${F(c0[1] + 3)}" r="1.4" fill="${pal.trim}" stroke="${INK}" stroke-width="0.4"/>`;
  }
  return s;
}
// the stand collar behind the head, to h 230: lining inside (seen from the front), mantle outside (seen from behind), gold edge
function collarSvg(B, pal, st, side) {
  const top = [], bot = [];
  for (let q = 0; q <= 10; q++) { const th = (q / 10) * Math.PI; top.push(B.P(-12 * Math.cos(th), 230, -6.5 * Math.sin(th) + 1.2)); bot.push(B.P(-8.2 * Math.cos(th), 206.5, -4.2 * Math.sin(th) + 0.8)); }
  const outline = top.map((p) => [p[0], p[1]]).concat(bot.reverse().map((p) => [p[0], p[1]])), inside = B.cy > -0.05;
  return `<path d="${poly(outline)}" fill="${inside ? COL.lining : pal.mant}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>` + strokeP(poly(top.map((p) => [p[0], p[1]]), false), 1.2, pal.trim);
}

// ================================================================ EK.king
export function king(st = {}, t = 0) {
  const x = st.x ?? 540, y = st.y ?? 1700, k = st.k ?? 3, pal = palette(st), B = bodyFrame(st), side = st.rim ?? 1, uid0 = UID;
  const cold = pal.cold, crane = st.crane ?? cl((st.lean ?? 0) / 28), tilt = st.tilt ?? 0, S3 = { ...st, rim: side };
  const hc = { z: lerp(0, 33.5, crane), h: SH_H + lerp(34, 15.9, crane) };
  const HC = B.P(0, hc.h, hc.z), Hd = [HC[0], HC[1]];
  const hyaw = (st.yaw ?? 40) + (st.headYaw ?? 0), pitch = st.pitch ?? 45 * crane;
  const hst = { ...S3, hyaw, yaw: hyaw, pitch, tilt, halo: st.halo ?? 1, cold, night: pal.night };
  const H = headLocal(hst, pal, t), F_ = H.F_, cr = crownParts(F_, pal, { night: pal.night, side, seed: st.seed ?? 0 });
  const waistY = -PH, sgn = B.sy >= 0 ? 1 : -1;
  const locks = hairLocks({ ...hst, hairDrift: (st.hairDrift ?? 5) * -sgn, trainSign: -sgn, flow: st.flow ?? 1, tilt }, pal, F_, Hd, waistY + (st.hairEndDy ?? 6), t);
  const lockBack = locks.filter((L) => L.depth < 0.1).map((L) => lockSvg(L, pal, side)).join(""), lockFront = locks.filter((L) => L.depth >= 0.1).map((L) => lockSvg(L, pal, side)).join("");
  // arms
  const sdR = -1, sdL = 1, aR = solveArm(B, st, sdR, st.armR ?? {}, x, y, k), aL = solveArm(B, st, sdL, st.armL ?? { pose: "hang" }, x, y, k);
  const arms = [[aR, sdR, "R"], [aL, sdL, "L"]].map(([A, sd, who]) => {
    const pose = A.pose, hpar = { pose, skin: pal.skin, skinS: pal.skinS, gripR: A.spec.gripR ?? 4, flip: A.flip, side, rim: st.rimW ?? 1.0, rimCol: st.rimCol, ink: 1, tipCol: A.spec.tipCol };
    const hs = handShape(hpar);
    const halo = st.halo === 0 ? "" : [22, 16].map((r) => `<circle cx="${F(A.W[0] + fs0(A.fs)[0] * 12)}" cy="${F(A.W[1] + fs0(A.fs)[1] * 12)}" r="${r}" fill="${COL.halo}" opacity="0.05"/>`).join("");
    const hand = `<g transform="translate(${F(A.W[0])} ${F(A.W[1])}) rotate(${F(A.ang)})">${handSvg(hs, hpar, pal)}</g>`;
    const arm = halo + armSvg(B, st, A, sd, pal, side, who) + hand;
    const a = A.ang * D, at = (p) => [A.W[0] + p[0] * Math.cos(a) - p[1] * Math.sin(a), A.W[1] + p[0] * Math.sin(a) + p[1] * Math.cos(a)], px = (p) => [x + p[0] * k, y + p[1] * k];
    A.tip = at(hs.tip); A.grip = at(hs.grip);
    if (st.log !== 0) {
      const midX = x + B.P(0, SH_H, 0)[0] * k, e = logArm({ owner: "king." + who, shoulder: px(A.S), elbow: px(A.E), wrist: px(A.W), k: 1, headH: 28 * k, headW: 19 * k, handLen: 30 * k, sleeveW: 9 * k, cuff: px(A.W), glove: px(A.W), midX, side: Math.abs(B.sy) > 0.7, fore: 1 });
      if (e && A.depth < 0 - 0.5 && false) e.under = true;
      logHand({ owner: "king." + who, wrist: px(A.W), tip: px(A.tip), grip: px(A.grip), pose, k: 1, o: [0, 0], headH: 28 * k, arm: true, holds: A.spec.holds, reach: A.spec.reach, touch: A.spec.touch });
    }
    return { A, svg: arm, who };
  });
  const far = arms.filter((a) => a.A.depth < -0.3), near = arms.filter((a) => a.A.depth >= -0.3);
  // neck: base at the collar to the chin; head transform = translate + tilt
  const ch = F_.T(0, 13.4, 2.4), a = tilt * D, chin = [Hd[0] + ch[0] * Math.cos(a) - ch[1] * Math.sin(a), Hd[1] + ch[0] * Math.sin(a) + ch[1] * Math.cos(a)], base = B.P(0, 207.5, 1.2);
  const headO = { x: chin[0] + Math.sin(a) * 13, y: chin[1] - Math.cos(a) * 13 };
  const neck = attachedNeck({ base: { x: base[0], y: base[1] }, head: headO, rot: tilt, scale: 1, jaw: 13, wTop: 2.5, wBot: 3.4, skin: pal.skin, skinS: pal.skinS, lw: 0.9 });
  const np = neckPoints({ base: { x: base[0], y: base[1] }, head: headO, rot: tilt, scale: 1, jaw: 13 });
  const tendons = [-1, 1].map((q) => strokeP(`M${F(base[0] + q * 1.3)},${F(base[1])}L${F(np.tx + q * 1.2)},${F(np.ty)}`, 0.45, pal.hollow)).join("");
  if (st.log !== 0) logHead({ owner: "king", head: [x + Hd[0] * k, y + Hd[1] * k], rot: tilt, headH: 28 * k, headW: 19 * k, jaw: [x + chin[0] * k, y + chin[1] * k], neckTop: [x + np.tx * k, y + np.ty * k], neckBase: [x + base[0] * k, y + base[1] * k], k: 1, view: Math.abs(F_.sy) > 0.7 ? "side" : F_.cy < -0.5 ? "back" : "front", hidden: false });
  const hcap = hairCap(F_, pal, hst);
  const headG = `<g transform="translate(${F(Hd[0])} ${F(Hd[1])}) rotate(${F(tilt)})">${H.under}${cr.back}${H.skin}${hcap}${H.outline}${H.feat}${cr.front}</g>`;
  const tongueOrder = [6, 5, 4, 2], frontT = [3, 1, 0];
  const solidParts = () => `${lockBack}${collarSvg(B, pal, st, side)}${torsoSvg(B, pal, st, side)}`;
  const bandsK = cl(st.bands ?? 0);
  let backS = tongueOrder.map((i) => tongueSvg(B, st, i, t, pal)).join("");
  let body = far.map((a) => a.svg).join("") + solidParts() + frontT.map((i) => tongueSvg(B, st, i, t, pal)).join("") + neck + tendons + lockFront + near.map((a) => a.svg).join("");
  if (bandsK > 0) {
    // shot 35 / 38: the solid zone parts into 5 horizontal fog bands (the face stays whole); band i slides sideways, gaps get fog
    const ys = [-262, -222, -192, -172, -158, -145], dx = (st.bandsDx ?? 18) * bandsK, pieces = [];
    for (let i = 0; i < 5; i++) {
      const id = `ek${UID++}`, y0 = ys[i] + (i === 0 ? -80 : 0), y1 = ys[i + 1] - bandsK * 7 * (i < 4 ? 1 : 0), off = (i % 2 ? 1 : -1) * dx * (0.5 + 0.2 * i);
      pieces.push(`<clipPath id="${id}"><rect x="-400" y="${F(y0)}" width="800" height="${F(Math.max(1, y1 - y0))}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${F(off)} 0)">${body}</g></g>`);
      if (i < 4) pieces.push(`<path d="${poly([[-26 + off, y1], [26 + off, y1], [32 + off, y1 + bandsK * 7], [-20 + off, y1 + bandsK * 7]])}" fill="${COL.fog[i % 3]}"/>`);
    }
    body = pieces.join("");
  }
  const svg = `<g transform="translate(${F(x)} ${F(y)}) scale(${F(k)})">${backS}${body}${headG}${lockFrontOver(lockFront, 0)}</g>`;
  const toPx = (p) => [F(x + p[0] * k), F(y + p[1] * k)];
  const tip = Math.min(...[0, 1, 2, 3, 4, 5, 6].map((i) => 0)), crownTop = (() => { const q = F_.T(0, -14, 0); return Hd[1] - (14 + 40 * lerp(1, 58 / 40, pal.night)) * Math.cos(pitch * D) * 1; })();
  const m = { head: toPx(Hd), chin: toPx(chin), crownTip: [F(x + Hd[0] * k), F(y + crownTop * k)], shR: toPx(aR.S), shL: toPx(aL.S), elbowR: toPx(aR.E), elbowL: toPx(aL.E), wristR: toPx(aR.W), wristL: toPx(aL.W), tipR: toPx(aR.tip), tipL: toPx(aL.tip), gripR: toPx(aR.grip), gripL: toPx(aL.grip), hem: toPx(B.P(0, 20, 0)), ground: [x, y], waist: toPx(B.P(0, PH, 0)), k };
  return { svg, m, parts: { back: backS, body, head: headG }, A: { R: aR, L: aL } };
}
const fs0 = (v) => v;
const lockFrontOver = () => "";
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
// the king's mist seam along a px segment a -> b: 3-4 fog wisps inside him lapping 4-8 u over the other thing (flat tones)
export function mistSeam(a, b, o = {}) {
  const k = o.k ?? 3, n = o.n ?? 4, nrm = v2.nrm([b[0] - a[0], b[1] - a[1]]), nx = -nrm[1] * (o.side ?? 1), ny = nrm[0] * (o.side ?? 1);
  return Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n, p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], lap = (4 + hh((o.seed ?? 0) + i * 3.1) * 4) * k, len = (b[0] - a[0] === 0 && b[1] - a[1] === 0 ? 1 : v2.len(v2.sub(b, a))) / n * 0.9;
    const pts = [[p[0] - nrm[0] * len / 2 - nx * 10 * k, p[1] - nrm[1] * len / 2 - ny * 10 * k], [p[0] + nx * lap, p[1] + ny * lap], [p[0] + nrm[0] * len / 2 - nx * 10 * k, p[1] + nrm[1] * len / 2 - ny * 10 * k]];
    return COL.fog.slice().reverse().map((c, q) => `<path d="${smoothD(pts.map(([px, py]) => [px - nx * q * 1.6 * k, py - ny * q * 1.6 * k]), true, 0.5)}" fill="${c}"/>`).join("");
  }).join("");
}
