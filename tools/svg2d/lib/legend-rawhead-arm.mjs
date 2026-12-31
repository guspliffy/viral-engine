// Rawhead and Bloody Bones: RAWHEAD'S LONG ARM + THREE-FINGERED HAND (Fable, 10 Dec 2026). Spec: rawhead/design/DESIGN.md 1.8-1.10,
// DECISIONS.md (set stairs rise 23.6 / going 20; fingers reach 80 cm in shot 3), Codex sheet rawhead-sheet-b (one thumb + THREE long
// lobes, hooked grey nails, wine leaf marks, no knuckles). Everything is real 3D (set plan cm) through cam.project; deterministic (t only).
//
// ============================== USAGE ==============================
// import * as RA from "./legend-rawhead-arm.mjs";    RA.resetIds() once per <svg>.
// arm(LK, cam, t, beat, target = {}) -> { back, front, toString(), S, E, W (world cm), px { S, E, W, tip }, nails [[x, y], ...] px, g }
//   back  = draw BEFORE the door leaf (r.leaf) and BEFORE Tom's leg;  front = draw AFTER the leaf / AFTER Tom's leg (and before r.front).
//   t     = seconds from the start of the beat's shot.   cam = RS.cam(...) (needs project, poly, C, v).
//   beat  "under"   shot 3 (3.7 s) + shot 4 (t 3.7-4.5): 0.2 s the middle nail slides out under the door (4 cm gap) and taps, +4 f index,
//                   +8 f little; three creeping reaches of 26 cm (16 f reach, 6 f nails scratch back 5 cm, 4 f still) toward the stair foot:
//                   fingertips 80 cm out at 3.4 s; 3 pale scratch lines per pull stay; t > 3.7 slides back 16 cm in 0.8 s, nails last.
//                   Everything is in `back`, clipped to what the 4 cm gap shows.  target.exit [x 270], target.reach 80.
//         "nail"    shot 7 (camera inside the cupboard): the hand from inside, three fingertips + nails curled over the door's free edge
//                   at h 55.6 / 60 / 64.4; at target.jug (1.0 s) the index (top) lifts 1 cm (4 f), taps (2 f), slides 2 cm down (10 f),
//                   pale scratch on the edge. All in `front`.
//         "pinch"   shot 6: three fingertips (thumb under, index + middle over) come 10 cm out of the slit, close on target.shard [x, y, h]
//                   (default 9.5 cm out, pinchAt(t, target) -> { sh0, G }) at target.at (0.8 s) in 3 f, jerk it 12.5 cm inward in 4 f
//                   (pinchShard(t, target) = the shard's offset). back = slitMask'd part in the gap, front = the part outside the door.
//         "strike"  shot 20 (1.2 s): f0-13 nails, then fingers, creep out of window 4 lengthwise (130 deg, 1.4 cm / f), f13-18 THE STRIKE
//                   (elbow out to E, forearm swings ~80 deg down onto the ankle; the only ARM_POP), f18-25 close (index, middle, little,
//                   thumb, 1 f apart), f24-28 tug 1 (6 cm down the nosing slope).
//         "drag"    shot 21 (1.3 s): the drag at t 0.5 (target.drag cm down the slope, default 6 = DESIGN tug 2; S fixed, elbow by IK).
//         "hold"    shots 22-24: widths breathe +-4 % on 3.2 s, the four nails lift 1 cm for 3 f at target.lift (s).
//         "release" shot 25 (2.3 s): f12 thumb, f15 little, f18 middle, f21 index open (4 f each), 4 press marks fade in 1 s, f24-40 the
//                   open hand slides 20 cm down the slope (nails over nosing 6), f40-69 elbow first back into window 4 (<= 1.5 cm / f).
//   target ankle [x, y, h] Tom's held ankle joint, world cm, as drawn this frame (default ANKLE0 + tugOffset(beat, t)); fwd 1; r 2.8
//          (shin half width); hh 26; crack / swing (door, under / pinch / nail); rim 0..1 (candle rim on the top edge); mask false.
// hand(LK, cam, t, beat, target) -> the same object with the hand only (no arm drawn, logHand cover "frame").
// handAt(LK, cam, { W, a, b, p }, pose, o) -> { svg, tip, nails }: one free hand at a 3D frame (a = finger axis, b = thumb side, p = palm
//          normal; unit vectors); pose "flat" | "open" | "grip" | "hook" or { curl: [little, middle, index], spread, thumb }.
// tugOffset(beat, t, target) -> [dx, 0, dh]; pinchShard(t, target) -> [dx, dy, dh]; ANKLE0, S0, WINDOW4, BEAT_DUR, BEAT_SHOT, BEATS.
// LOGS   limbs logArm (owner "rawhead.arm", creature, side, screen px) + logHand for every drawn arm; hand pieces log cover "door" /
//        "door edge" / "crack". The strike (t 0.43-0.6) is the one intended ARM_POP / HAND_POP.
// STAIRS (x east, h up, in the plane y = ankle y): nosing n = (106 + 20 n, 23.6 n); window 4 = (188.5, 84.5); grip: Achilles (224.2, 151),
//        W (217.9, 141.3), E (177.8, 94), S0 (224.2, 52.8). Tugs keep S fixed; the elbow is solved on the side cross(W-S, E-S) > 0.
import { hash, INK } from "./legend.mjs";
import { logArm, logHand } from "./limbs.mjs";
import { slitMask, GEO } from "./legend-rawhead-sets.mjs";
import { RH } from "./legend-rawhead-look.mjs";

let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `ra${p}${UID++}`;
export const BEATS = ["under", "nail", "pinch", "strike", "drag", "hold", "release"];
export const BEAT_DUR = { under: 4.5, nail: 2.0, pinch: 1.6, strike: 1.2, drag: 1.3, hold: 3.2, release: 2.0 };
export const BEAT_SHOT = { under: 3, nail: 7, pinch: 6, strike: 20, drag: 21, hold: 22, release: 25 };
export const ANKLE0 = [227, 62, 148.6], S0 = [224.2, 52.8], WINDOW4 = [188.5, 84.5];
const SLOPE = [20 / Math.hypot(20, 23.6), 23.6 / Math.hypot(20, 23.6)], UP = 62, FORE = 62, HAND = 30;

// ---------------------------------------------------------------- helpers
const D2R = Math.PI / 180, FR = 1 / 30;
const F2 = (v) => Math.round(v * 100) / 100, pt = (p) => `${F2(p[0])},${F2(p[1])}`;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => cl((t - a) / (b - a));
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], len3 = (a) => Math.hypot(a[0], a[1], a[2]), nrm = (a) => mul(a, 1 / (len3(a) || 1));
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const n2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const dir2 = (deg) => [Math.cos(deg * D2R), Math.sin(deg * D2R)], ang2 = (v) => Math.atan2(v[1], v[0]) / D2R;
function smoothD(P, closed = true, k = 0.5) {
  const n = P.length; if (n < 3) return "M" + P.map(pt).join("L") + (closed ? "Z" : "");
  const g = (i) => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pt(P[0])}`; const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += `C${pt([p1[0] + (p2[0] - p0[0]) * k / 3, p1[1] + (p2[1] - p0[1]) * k / 3])} ${pt([p2[0] - (p3[0] - p1[0]) * k / 3, p2[1] - (p3[1] - p1[1]) * k / 3])} ${pt(p2)}`; }
  return d + (closed ? "Z" : "");
}
// Catmull-Rom through 3D points, m samples per span; W = a width (cm) per input point, interpolated the same way
function curve3(P, W, m = 5) {
  const n = P.length, g = (A, i) => A[Math.max(0, Math.min(n - 1, i))], out = [], w = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < (i === n - 2 ? m + 1 : m); j++) { const u = j / m, u2 = u * u, u3 = u2 * u;
    const f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (3 * b - a - 3 * c + d) * u3);
    const p0 = g(P, i - 1), p1 = g(P, i), p2 = g(P, i + 1), p3 = g(P, i + 2);
    out.push([0, 1, 2].map((q) => f(p0[q], p1[q], p2[q], p3[q]))); w.push(lerp(g(W, i), g(W, i + 1), sm(u))); }
  return { P: out, W: w };
}
// a tube: 3D centre line + diameters (cm) -> screen outline. o.point: the end tapers to a point (nails); o.cap0: round the start too
function tube(c, P, W, o = {}) {
  const q = P.map((p) => c.project(p)), sp = q.map((z) => [z.x, z.y]), n = sp.length, hw = q.map((z, i) => Math.max(0.3, W[i] * z.s * 0.5 * (o.wk ?? 1))), L = [], R = [];
  for (let i = 0; i < n; i++) { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(n - 1, i + 1)], d = n2([b[0] - a[0], b[1] - a[1]]), nl = [d[1], -d[0]];
    L.push([sp[i][0] + nl[0] * hw[i], sp[i][1] + nl[1] * hw[i]]); R.push([sp[i][0] - nl[0] * hw[i], sp[i][1] - nl[1] * hw[i]]); }
  const cap = (i, j, s) => { const d = n2([sp[i][0] - sp[j][0], sp[i][1] - sp[j][1]]), h = hw[i], nl = [d[1], -d[0]], e = sp[i];
    return o.point && s > 0 ? [[e[0] + d[0] * h * 0.5, e[1] + d[1] * h * 0.5]] : [-1, 0, 1].map((v) => [e[0] + d[0] * h * (v ? 0.62 : 0.95) + nl[0] * h * 0.66 * v * s, e[1] + d[1] * h * (v ? 0.62 : 0.95) + nl[1] * h * 0.66 * v * s]); };
  const poly = L.concat(cap(n - 1, n - 2, -1).reverse().map((p) => p), R.slice().reverse(), o.cap0 ? cap(0, 1, -1).reverse() : []);
  const z = q.reduce((a, b) => a + b.z, 0) / n, k = q.reduce((a, b) => a + b.s, 0) / n, low = R.reduce((a, p) => a + p[1], 0) > L.reduce((a, p) => a + p[1], 0) ? R : L;
  return { sp, hw, L, R, low, hi: low === R ? L : R, d: smoothD(poly), z, k, q };
}
const lwOf = (k) => cl(0.13 * k, 0.9, 3.2);
function palette(LK, suf = "") {
  const i = { "": 0, F: 1, M: 2, E: 3 }[suf] ?? 0, M = LK?.M ?? {}, o = {};
  for (const b of Object.keys(RH)) { const has = RH[b].length > i, key = "rh" + b + (has ? suf : ""); o[b] = typeof M[key] === "string" ? M[key] : RH[b][has ? i : 0]; }
  o.scratch = "#c9b99a"; o.press = "#f9e3d2"; o.shadow = "#0d0714";
  return o;
}
// a leaf mark (pointed oval) at screen c, along unit d, length l, width w
const leaf = (c, d, l, w, fill, op = 1) => { const a = [c[0] - d[0] * l / 2, c[1] - d[1] * l / 2], b = [c[0] + d[0] * l / 2, c[1] + d[1] * l / 2], nl = [d[1] * w, -d[0] * w];
  return `<path d="M${pt(a)}Q${pt([c[0] + nl[0], c[1] + nl[1]])} ${pt(b)}Q${pt([c[0] - nl[0], c[1] - nl[1]])} ${pt(a)}Z" fill="${fill}"${op < 1 ? ` opacity="${F2(op)}"` : ""}/>`; };
// skin (FABLE-CHECK 7): ink line, base red, shade patch on the lower 40 % of the width, light patch on the top third, wine leaf marks
// (2.5-4 x 0.5 cm) in 2 staggered rows of o.leaves each, glint dashes + the candle rim on the top edge (paper 4: pattern, never rendering)
function skin(tb, pal, o = {}) {
  const lw = lwOf(tb.k), n = tb.sp.length, seed = o.seed ?? 1, band = (E, f0, f1) => smoothD(E.map((p, i) => [lerp(p[0], tb.sp[i][0], f0), lerp(p[1], tb.sp[i][1], f0)]).concat(E.map((p, i) => [lerp(p[0], tb.sp[i][0], f1), lerp(p[1], tb.sp[i][1], f1)]).reverse()));
  let s = `<path d="${tb.d}" fill="${pal.Skin}"/><path d="${band(tb.low, 0.03, 0.8)}" fill="${pal.SkinS}"/>`;
  const i0 = Math.round(n * 0.08), i1 = Math.round(n * 0.92), top = (f) => tb.hi.slice(i0, i1).map((p, i) => [lerp(p[0], tb.sp[i + i0][0], f), lerp(p[1], tb.sp[i + i0][1], f)]);
  if (i1 - i0 > 2) s += `<path d="${smoothD(top(0.12).concat(top(0.66).reverse()))}" fill="${pal.SkinL}" opacity="0.6"/>`;
  const nL = o.leaves ?? 0, kk = (o.leafL ?? 1), hiS = tb.hi === tb.L ? 1 : -1;
  for (let row = 0; row < 2; row++) for (let i = 0; i < nL; i++) { const u = (i + 0.45 + 0.5 * row) / (nL + 0.4), x = u * (n - 1), j = Math.min(n - 2, Math.max(1, Math.round(x))), d = n2([tb.sp[j + 1][0] - tb.sp[j - 1][0], tb.sp[j + 1][1] - tb.sp[j - 1][1]]), sd = (row ? -1 : 1) * hiS, h = tb.hw[j], kj = tb.q[j].s;
    const off = sd * h * (0.4 + 0.08 * hash(seed * 31 + i + row * 57)), a = (13 + 8 * hash(seed * 17 + i + row * 91)) * sd * D2R, dd = [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a)];
    s += leaf([tb.sp[j][0] + d[1] * off, tb.sp[j][1] - d[0] * off], dd, Math.min(h * 1.9, kj * kk * (2.5 + 1.5 * hash(seed * 7 + i + row * 13))), Math.max(1.1, Math.min(h * 0.42, kj * 0.62)), row ? pal.SkinD : pal.SkinS); }
  for (let i = 0; i < (o.glints ?? 0); i++) { const u = (i + 0.5 + 0.3 * Math.sin(seed + i * 2.1 + (o.crawl ?? 0))) / o.glints, j = Math.min(n - 3, Math.max(0, Math.round(u * (n - 1)))), q = (e) => [lerp(tb.hi[j + e][0], tb.sp[j + e][0], 0.24), lerp(tb.hi[j + e][1], tb.sp[j + e][1], 0.24)];
    s += `<path d="M${pt(q(0))}L${pt(q(1))}L${pt(q(2))}" fill="none" stroke="${pal.Glint ?? "#ffc9b8"}" stroke-width="${F2(lw * 1.3)}" stroke-linecap="round" opacity="0.85"/>`; }
  if (o.rim > 0 && n > 4) s += `<path d="${smoothD(tb.hi.slice(1, n - 1).map((p, i) => [lerp(p[0], tb.sp[i + 1][0], 0.1), lerp(p[1], tb.sp[i + 1][1], 0.1)]), false)}" fill="none" stroke="${pal.Rim}" stroke-width="3.5" stroke-linecap="round" opacity="${F2(o.rim)}"/>`;
  return { ink: `<path d="${tb.d}" fill="${INK}" stroke="${INK}" stroke-width="${F2(2 * lw)}" stroke-linejoin="round"/>`, s };
}
// a nail (FABLE-CHECK 5): ONE sabre curve, base w0 (<= 75 % of the fingertip) tapering to a 0.3 cm point, shade on the lower side, dark
// tip (the last 1.2 of 6 cm), one glint. No cuff, no ring: it is drawn UNDER the fingertip's fill, so it grows straight out of the skin.
function nailSvg(c, P, pal, w0 = 1.65) {
  const cv = curve3(P, P.map((_, i) => (w0 - 0.3) * Math.pow(1 - i / (P.length - 1), 0.85) + 0.3), 4), tb = tube(c, cv.P, cv.W, { point: true }), n = tb.sp.length, lw = lwOf(tb.k) * 0.8, i0 = Math.round((n - 1) * 0.8);
  const tip = tb.L.slice(i0).concat([tb.sp[n - 1]], tb.R.slice(i0).reverse()), sh = tb.low.map((p, i) => [lerp(p[0], tb.sp[i][0], 0.7), lerp(p[1], tb.sp[i][1], 0.7)]);
  let s = `<path d="${tb.d}" fill="${pal.Nail}" stroke="${INK}" stroke-width="${F2(lw)}" stroke-linejoin="round"/>`;
  s += `<path d="${smoothD(tb.low.concat(sh.reverse()))}" fill="${pal.NailS}"/><path d="M${tip.map(pt).join("L")}Z" fill="${pal.NailTip}"/>`;
  const g = (i) => [lerp(tb.hi[i][0], tb.sp[i][0], 0.45), lerp(tb.hi[i][1], tb.sp[i][1], 0.45)], j = Math.round(n * 0.3);
  s += `<path d="M${pt(g(j))}L${pt(g(Math.min(n - 1, j + 4)))}" stroke="${pal.NailGlint}" stroke-width="${F2(lw * 1.2)}" stroke-linecap="round" fill="none"/>`;
  return { svg: s, tip: tb.sp[n - 1], z: tb.z };
}

// ---------------------------------------------------------------- the hand (1.8): palm 12 x 9.5, lobes 15 / 18 / 17, thumb 10, nails 6
const FING = [{ b: -3.0, len: 15, sp: -1 }, { b: 0, len: 18, sp: 0 }, { b: 3.0, len: 17, sp: 1 }];   // little, middle, index (thumb side = +b)
const POSE = { flat: { curl: [0, 0, 0], spread: 15, thumb: 0.05 }, open: { curl: [0.25, 0.25, 0.25], spread: 12, thumb: 0.2 }, hook: { curl: [0.55, 0.6, 0.55], spread: 8, thumb: 0.4 },
  slim: { curl: [0.06, 0.04, 0.06], spread: 4, thumb: 0.1, tin: 0.75 }, grip: { curl: [1.1, 1.1, 1.1], spread: 6, thumb: 0.9 } };
const mixPose = (A, B, u) => ({ curl: A.curl.map((v, i) => lerp(v, B.curl[i], u)), spread: lerp(A.spread, B.spread, u), thumb: lerp(A.thumb, B.thumb, u), tin: lerp(A.tin ?? 0, B.tin ?? 0, u) });
const poseOf = (p) => (typeof p === "string" ? POSE[p] ?? POSE.open : { ...POSE.open, ...p });
// a lobe: n steps from root along d, bending toward pn by curl * 100 deg (more toward the tip), then its nail (hooks 60 deg more)
function lobe(root, d, pn, len, curl, nailLen = 6, n = 7, floor = null) {
  const P = [root], st = len / n; let p = root, dd = d, pp = pn;
  const turn = (a) => { const c = Math.cos(a), s = Math.sin(a), d2 = add(mul(dd, c), mul(pp, s)); pp = sub(mul(pp, c), mul(dd, s)); dd = d2; };
  const fl = (q) => (floor == null ? q : [q[0], q[1], Math.max(floor, q[2])]);
  for (let i = 1; i <= n; i++) { turn(curl * 100 * D2R * (0.5 + i / n) / (n * 0.5 + (n + 1) / 2)); p = add(p, mul(dd, st)); P.push(fl(p)); }
  const N = [fl(sub(p, mul(dd, 0.9)))]; let q = add(p, mul(dd, 0.1));
  for (let i = 1; i <= 5; i++) { turn((floor == null ? 13 : 5) * D2R); q = add(q, mul(dd, (nailLen + 0.6) / 5)); N.push(floor == null ? q : [q[0], q[1], Math.max(floor - 0.9, q[2])]); }
  return { P, N };
}
// the free hand's parts in 3D. fr = { W, a, b, p }
function handParts(fr, pose, o = {}) {
  const { W, a, b, p } = fr, at = (x, y, z = 0) => add(add(add(W, mul(a, x)), mul(b, y)), mul(p, z)), parts = [];
  const palm = [[-0.8, -2.1], [1.5, -3.5], [4, -4.4], [8, -4.75], [11.6, -4.75], [12.6, -2.5], [12.9, 0], [12.6, 2.5], [11.6, 4.75], [8, 4.75], [4, 4.6], [1.5, 3.6], [-0.8, 2.1]].map(([x, y]) => at(x, y));
  FING.forEach((f, i) => { const sa = f.sp * pose.spread * 1.35 * D2R, d = nrm(add(mul(a, Math.cos(sa)), mul(b, Math.sin(sa))));
    parts.push({ id: ["little", "middle", "index"][i], ...lobe(at(10.6, f.b), d, p, f.len + 0.9, pose.curl[i], 6, 7, o.floor), w0: 3.0, w1: 2.2, leaves: 5, seed: 11 + i }); });
  const ta = lerp(46, 12, pose.tin ?? 0) * D2R, td = nrm(add(add(mul(a, Math.cos(ta)), mul(b, Math.sin(ta))), mul(p, 0.25 * pose.thumb)));
  parts.push({ id: "thumb", ...lobe(at(4, 3.4), td, nrm(add(p, mul(b, -0.6))), 10, pose.thumb * 0.9, 5, 5, o.floor), w0: 3.2, w1: 2.1, leaves: 3, seed: 15 });
  return { palm, parts, tip: at(HAND, 0), at };
}
function lobeSvg(c, pt3, pal, o = {}) {
  const cv = curve3(pt3.P, pt3.P.map((_, i) => lerp(pt3.w0, pt3.w1, i / (pt3.P.length - 1))), 4), tb = tube(c, cv.P, cv.W.map((w, i, A) => w * lerp(1, 0.84, sm(seg(i / (A.length - 1), 0.86, 1)))), { wk: o.wk, cap0: o.cap0 ?? pt3.cap0 }), sk = skin(tb, pal, { leaves: pt3.leaves, seed: pt3.seed, glints: 1, rim: o.rim, leafL: 0.75 });
  const nl = o.nail === false ? { svg: "", tip: tb.sp[tb.sp.length - 1] } : nailSvg(c, pt3.N, pal, pt3.nw ?? (pt3.id === "thumb" ? 1.6 : 1.75));
  const sh = o.shadow ? `<path d="${tb.d}" transform="translate(${F2(o.shadow[0] * tb.k)} ${F2(o.shadow[1] * tb.k)})" fill="${pal.shadow}" opacity="0.4"/>` : "";
  return { ink: sh + sk.ink, s: sk.s + nl.svg, svg: sh + sk.ink + sk.s + nl.svg, z: tb.z, tip: tb.sp[tb.sp.length - 1], nail: nl.tip, k: tb.k };
}
function palmSvg(c, H, pal, seed = 3) {
  const q = H.palm.map((p) => c.project(p)), P = q.map((z) => [z.x, z.y]), k = q.reduce((a, z) => a + z.s, 0) / q.length, lw = lwOf(k), d = smoothD(P), S = (x, y) => { const z = c.project(H.at(x, y)); return [z.x, z.y]; };
  let s = `<path d="${d}" fill="${pal.Skin}"/>`;
  for (const y of [-1.1, 1.3]) s += `<path d="M${pt(S(2.5, y * 0.7))}Q${pt(S(6.5, y * 1.5))} ${pt(S(10.4, y * 1.9))}" fill="none" stroke="${pal.SkinS}" stroke-width="${F2(lw * 1.5)}" stroke-linecap="round"/>`;
  for (let i = 0; i < 8; i++) { const x = 1.6 + 1.35 * i + 0.4 * hash(seed + i), y = [-2.6, 2.7, -0.9, 1.0][i % 4] * (0.55 + 0.45 * Math.min(1, x / 5)), a = S(x, y), b2 = S(x + 1, y * 1.06), dd = n2([b2[0] - a[0], b2[1] - a[1]]);
    s += leaf(a, dd, k * (2.5 + hash(seed * 5 + i)), k * 0.6, i % 2 ? pal.SkinD : pal.SkinS); }
  return { ink: `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${F2(2 * lw)}" stroke-linejoin="round"/>`, s, z: q.reduce((a, z) => a + z.z, 0) / q.length, k };
}
// free hand, painter-sorted (all ink first, so the lobes join the palm with no inner line)
export function handAt(LK, c, fr, pose = "open", o = {}) {
  const pal = o.pal ?? palette(LK, o.light ?? ""), H = handParts(fr, poseOf(pose), o), pm = palmSvg(c, H, pal);
  const L = H.parts.map((q) => ({ id: q.id, ...lobeSvg(c, q, pal, { rim: o.rim, shadow: o.shadow, wk: o.wk }) })).sort((x, y) => y.z - x.z), tp = c.project(H.tip);
  const far = L.filter((x) => x.z >= pm.z), near = L.filter((x) => x.z < pm.z);
  return { svg: far.map((x) => x.ink).join("") + pm.ink + far.map((x) => x.s).join("") + pm.s + near.map((x) => x.svg).join(""), tip: [tp.x, tp.y], nails: L.map((x) => x.nail), H, k: pm.k };
}

// ---------------------------------------------------------------- the arm (1.10): one tapering outline S -> E -> W
function armSvg(c, S, E, W, pal, o = {}) {
  const u1 = nrm(sub(E, S)), u2 = nrm(sub(W, E)), out = sub(u1, u2), bend = len3(out), oo = nrm(out);
  const P = [S, lerp3(S, E, 0.5), sub(E, mul(u1, 8)), add(E, mul(oo, 1.6 * cl(bend))), add(E, mul(u2, 8)), lerp3(E, W, 0.25), lerp3(E, W, 0.65), W];
  const cv = curve3(P, [7.4, 6.0, 4.9, 5.4, 4.8, 5.0, 4.2, 3.4], 6), tb = tube(c, cv.P, cv.W, { wk: o.wk, cap0: true }), sk = skin(tb, pal, { leaves: 22, seed: 5, glints: 4, rim: o.rim, crawl: o.crawl, leafL: 1 });
  const e = c.project(add(E, mul(oo, 2.2))), k = e.s, lw = lwOf(k); let ink = sk.ink, s = sk.s;
  if (bend > 0.5) {   // the bony point on the outside of the elbow + 3 scallops round it
    const tp = c.project(add(E, mul(oo, 5.4))), b0 = c.project(add(E, mul(u1, -3.2))), b1 = c.project(add(E, mul(u2, 3.2))), d = `M${pt([b0.x, b0.y])}Q${pt([e.x, e.y])} ${pt([tp.x, tp.y])}Q${pt([e.x, e.y])} ${pt([b1.x, b1.y])}Z`;
    ink += `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${F2(2 * lw)}" stroke-linejoin="round"/>`; s = `<path d="${d}" fill="${pal.SkinS}"/>` + s;
    for (let i = 0; i < 3; i++) { const r = (2.2 + 1.5 * i) * k, a0 = ang2([e.x - c.project(E).x, e.y - c.project(E).y]), A = (da) => { const q = dir2(a0 + 180 + da); return [e.x + (tp.x - e.x) * 0.9 + q[0] * r, e.y + (tp.y - e.y) * 0.9 + q[1] * r]; };
      s += `<path d="M${pt(A(-38))}Q${pt(A(0))} ${pt(A(38))}" fill="none" stroke="${pal.SkinD}" stroke-width="${F2(lw * 1.2)}" stroke-linecap="round"/>`; } }
  const w = c.project(W); ink += `<circle cx="${F2(w.x)}" cy="${F2(w.y)}" r="${F2(2.1 * w.s + lw)}" fill="${INK}"/>`; s += `<circle cx="${F2(w.x)}" cy="${F2(w.y)}" r="${F2(2.1 * w.s)}" fill="${pal.Skin}"/><circle cx="${F2(w.x)}" cy="${F2(w.y + 0.5 * w.s)}" r="${F2(1.1 * w.s)}" fill="${pal.SkinS}"/>`;
  return { ink, s };
}
// 2-bone IK in the x-h plane: the elbow on the side where cross(W - S, E - S) > 0
function elbow(S, W) {
  const dx = W[0] - S[0], dh = W[1] - S[1], d = Math.min(UP + FORE - 0.01, Math.hypot(dx, dh)), a = (UP * UP - FORE * FORE + d * d) / (2 * d), h = Math.sqrt(Math.max(0, UP * UP - a * a)), ux = dx / d, uh = dh / d;
  return [S[0] + ux * a - uh * h, S[1] + uh * a + ux * h];
}
export function tugOffset(beat, t, target = {}) {
  const d1 = 6, d2 = target.drag ?? 6, dr = d2 / 1.4 * FR;   // the drag at <= 1.4 cm / f
  const d = beat === "strike" ? d1 * sm(seg(t, 24 * FR, 28 * FR)) : beat === "drag" ? d1 + d2 * sm(seg(t, 0.5, 0.5 + Math.max(15 * FR, dr * 1.5))) : beat === "hold" || beat === "release" ? d1 + d2 : 0;
  return [-SLOPE[0] * d, 0, -SLOPE[1] * d];
}
export function pinchShard(t, target = {}) { const at = target.at ?? 0.8, u = sm(seg(t, at + 3 * FR, at + 7 * FR)); return [0.5 * u, -12.5 * u, 0.3 * u]; }

// occluders between the camera and the arm plane y = ya on the stairs: side profile (with its open slots) + the near part of each tread
function stairMask(c, ya, svg) {
  if (!svg) return "";
  const id = uid("s"), south = c.C[1] > 82, P = (pts) => c.poly(pts, 2), d = (q) => (q.length > 2 ? `<path d="M${q.map(pt).join("L")}Z"/>` : "");
  let blk = "", wht = "";
  if (south) { const prof = [[100, 82, -40], [126, 82, -40]]; for (let i = 1; i <= 9; i++) { const tr = GEO.tread(i); prof.push([tr.x0, 82, tr.top - (i === 1 ? 40 : 23.6)], [tr.x0, 82, tr.top]); } prof.push([330, 82, 212.4], [330, 82, -40]);
    blk += d(P(prof)); for (let i = 1; i <= 8; i++) wht += d(P(GEO.slotRect(i))); }
  let near = "";
  for (let i = 1; i <= 9; i++) { const tr = GEO.tread(i), y0 = south ? ya + 1.5 : 4, y1 = south ? 80 : ya - 1.5, h0 = tr.top - 4.5, h1 = tr.top;
    for (const f of [[[tr.x0, y0, h1], [tr.x1, y0, h1], [tr.x1, y1, h1], [tr.x0, y1, h1]], [[tr.x0, y0, h0], [tr.x1, y0, h0], [tr.x1, y1, h0], [tr.x0, y1, h0]], [[tr.x0, y0, h0], [tr.x1, y0, h0], [tr.x1, y0, h1], [tr.x0, y0, h1]], [[tr.x0, y1, h0], [tr.x1, y1, h0], [tr.x1, y1, h1], [tr.x0, y1, h1]], [[tr.x0, y0, h0], [tr.x0, y1, h0], [tr.x0, y1, h1], [tr.x0, y0, h1]]]) near += d(P(f)); }
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="2320"><rect x="-200" y="-200" width="1480" height="2320" fill="#fff"/><g fill="#000">${blk}</g><g fill="#fff">${wht}</g><g fill="#000">${near}</g></mask><g mask="url(#${id})">${svg}</g>`;
}

// ---------------------------------------------------------------- beats on the stairs: joints in the plane y = ankle y
function stairPose(beat, t, target, c) {
  const f = t / FR, A0 = target.ankle ?? add(ANKLE0, tugOffset(beat, t, target)), ya = A0[1], fw = target.fwd ?? 1, r = target.r ?? 2.8, hh = target.hh ?? 26;
  const sole = A0[2] - 7, ach = [A0[0] - fw * r, sole + 0.36 * hh], Wg = [ach[0] - 6.3 * fw, ach[1] - 9.7], Eg = elbow(S0, Wg);
  const d130 = dir2(130), onLine = (a) => [WINDOW4[0] + d130[0] * a, WINDOW4[1] + d130[1] * a];
  const free = (Ef, th, tu) => ({ E: Ef, W: [Ef[0] + FORE * Math.cos(th * D2R), Ef[1] + FORE * Math.sin(th * D2R)], S: [Ef[0] + UP * Math.cos(tu * D2R), Ef[1] + UP * Math.sin(tu * D2R)] });
  const thG = ang2([Wg[0] - Eg[0], Wg[1] - Eg[1]]), tuG = ang2([S0[0] - Eg[0], S0[1] - Eg[1]]);
  let J, g = [1, 1, 1, 1], pose = POSE.grip, roll = 0, hb = 0, lift = 0, press = 0;   // g: little, middle, index, thumb closed 0..1; hb = hand angle off the forearm
  const gripHb = ang2([ach[0] - Wg[0], ach[1] - Wg[1]]) - thG;
  if (beat === "strike") {
    const a0 = lerp(-28, -9, f < 13 ? f / 13 * 0.985 + 0.015 * sm(f / 13) : 1), q = Math.pow(seg(f, 13, 18), 1.6), E1 = onLine(-9 - FORE);
    J = f < 18 ? free([lerp(onLine(a0 - FORE)[0], 0, 0) * (1 - q) + Eg[0] * q, onLine(a0 - FORE)[1] * (1 - q) + Eg[1] * q], lerp(130, thG, q), lerp(-27, tuG, q)) : { S: S0, E: Eg, W: Wg };
    void E1; const cl0 = (k) => sm(seg(f, 18 + k, 22 + k)); g = [cl0(2), cl0(1), cl0(0), cl0(3)];
    const op = sm(seg(f, 8, 15)); pose = mixPose(mixPose(POSE.slim, POSE.open, op), { curl: [0.3, 0.3, 0.3], spread: 14, thumb: 0.1 }, sm(seg(f, 13, 17)));
    roll = lerp(62, 0, sm(seg(f, 13, 18))); hb = lerp(lerp(0, -14, op), gripHb, sm(seg(f, 14, 18)));
  } else if (beat === "release") {
    const op = (k) => 1 - sm(seg(f, k, k + 4)); g = [op(15), op(18), op(21), op(12)]; press = f < 12 ? 0 : cl(1 - (f - 24) / 30) * sm(seg(f, 12, 16));
    const sl = 20 * seg(f, 24, 40), W1 = [Wg[0] - SLOPE[0] * sl, Wg[1] - SLOPE[1] * sl];
    if (f <= 40) J = { S: S0, E: elbow(S0, W1), W: W1 };
    else { const W40 = [Wg[0] - SLOPE[0] * 20, Wg[1] - SLOPE[1] * 20], E40 = elbow(S0, W40), q = seg(f, 40, 69), qs = sm(q), Ee = [191.1, 54.6];   // FABLE-CHECK 15: the forearm sinks through window 4 at 95 deg (no swing to 130: it folded over itself)
      J = free(lerp3([...E40, 0], [...Ee, 0], qs).slice(0, 2), lerp(ang2([W40[0] - E40[0], W40[1] - E40[1]]), 95, sm(q)), lerp(ang2([S0[0] - E40[0], S0[1] - E40[1]]), -27, sm(q))); }
    const o2 = sm(seg(f, 21, 27)); pose = mixPose(POSE.open, POSE.hook, sm(seg(f, 56, 66))); roll = lerp(0, 50, sm(seg(f, 30, 50))); hb = lerp(gripHb, lerp(0, -20, sm(seg(f, 44, 64))), o2);
  } else {   // drag, hold: gripped, S fixed
    J = { S: S0, E: Eg, W: Wg };
    if (beat === "hold" && target.lift != null) lift = Math.sin(Math.PI * seg(t, target.lift, target.lift + 5 * FR));
  }
  const th = ang2([J.W[0] - J.E[0], J.W[1] - J.E[1]]), ha = dir2(th + hb), side = c.C[1] >= ya ? 1 : -1;
  const a = [ha[0], 0, ha[1]], p0 = [ha[1], 0, -ha[0]], b0 = [0, side, 0], cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R);
  const fr = { W: [J.W[0], ya, J.W[1]], a, b: add(mul(b0, cr), mul(p0, sr)), p: sub(mul(p0, cr), mul(b0, sr)) };
  return { S: [J.S[0], ya, J.S[1]], E: [J.E[0], ya, J.E[1]], W: fr.W, fr, g, pose, lift, press, ya, side, shin: { x: A0[0], y: ya, sole, r, fw, hh } };
}
// the wrapped lobes (FABLE-CHECK 6). Tom's leg is a flat drawn shape, so the wrap is a FLAT ring round it (x radius r + 1.25, y radius 1.4,
// y only sorts back / front): from the palm behind the Achilles (phi 180) round the FAR side to the front edge, 3 bands at v 0.24 / 0.36 /
// 0.47, 30 deg past the edge; each nail then hooks down and back over the near face of the shin. The thumb crosses the near face, rising
// to meet the index nail.
function wrapLobe(i, sh, side, n, lift) {
  const R = sh.r + 1.25, V = [0.24, 0.36, 0.47, 0.5][i], thumb = i === 3, P = [], N = [];
  const at = (phi, h, rr = R) => [sh.x + sh.fw * rr * Math.cos(phi), sh.y + side * 1.4 * (rr / R) * Math.sin(phi), h];
  const pe = thumb ? 78 * D2R : 388 * D2R, h0 = sh.sole + (thumb ? 0.2 : 0.36) * sh.hh + (thumb ? 0 : (i - 1) * 2.4), h1 = sh.sole + V * sh.hh;
  for (let j = 0; j <= n; j++) { const u = j / n; P.push(at(lerp(Math.PI, pe, u), lerp(h0, h1, thumb ? u : sm(Math.min(1, u * 1.5))), (thumb ? R + 1.6 * (1 - u) : R) + (j === n ? lift : 0))); }
  for (let j = 0; j <= 5; j++) { const u = j / 5; N.push(thumb ? at(pe - (u * 44 - 6) * D2R, h1 + 2.2 * u - 0.9 * u * u, R - 0.3 + lift * (0.4 + u)) : at(pe + (u * 96 - 8) * D2R, h1 + 0.6 * u - 5.0 * u * u, R - 0.2 * u + lift * (0.4 + u))); }
  return { P, N };
}

function stairBeat(LK, c, t, beat, target, only) {
  const pal = palette(LK, target.light ?? ""), ps = stairPose(beat, t, target, c), filmT = t + ({ strike: 53.9, drag: 55.1, hold: 56.4, release: 68.3 }[beat] ?? 0);
  const wk = beat === "strike" ? 1 : 1 + 0.04 * Math.sin(2 * Math.PI * filmT / 3.2), rim = target.rim ?? 0;
  const H = handParts(ps.fr, ps.pose), ids = ["little", "middle", "index", "thumb"];
  let back = "", front = "", nails = [];
  const A = only ? { ink: "", s: "" } : armSvg(c, ps.S, ps.E, ps.W, pal, { wk, rim, crawl: filmT * 0.8 }), pm = palmSvg(c, H, pal);
  const lobes = H.parts.map((fp, i) => { const g = ps.g[i], w = wrapLobe(i, ps.shin, ps.side, fp.P.length - 1, ps.lift), mix = (X, Y) => X.map((p, j) => lerp3(p, Y[j], g));
    return { ...fp, P: g > 0 ? mix(fp.P, w.P) : fp.P, N: g > 0 ? mix(fp.N, w.N) : fp.N, g, w, nw: lerp(1.75, 2.0, g), ...(i === 3 ? { cap0: true, w0: lerp(3.2, 2.7, g), w1: lerp(2.1, 1.9, g) } : {}) }; });
  const drawn = lobes.map((l) => lobeSvg(c, l, pal, { rim, wk }));
  const fing = [0, 1, 2], bInk = fing.map((i) => drawn[i].ink).join(""), bS = fing.map((i) => (lobes[i].g > 0.6 ? lobeSvg(c, lobes[i], pal, { nail: false, wk }).s : drawn[i].s)).join("");
  back = A.ink + bInk + pm.ink + A.s + bS + pm.s;
  // the bands that came round the shin's front edge (clipped at that edge: never a square cut), then the nails over the shin
  const sh0 = ps.shin, eg = (dx, h) => { const z = c.project([sh0.x + sh0.fw * (sh0.r + dx), sh0.y, h]); return [z.x, z.y]; }, cid = uid("g");
  const edge = [eg(-0.15, sh0.sole - 12), eg(-0.15, sh0.sole + sh0.hh + 12), eg(14, sh0.sole + sh0.hh + 12), eg(14, sh0.sole - 12)], wrapd = fing.filter((i) => lobes[i].g > 0.6).map((i) => ({ f: lobeSvg(c, lobes[i], pal, { nail: false, rim, wk }), nl: nailSvg(c, lobes[i].N, pal, lobes[i].nw) }));
  if (wrapd.length) front += `<clipPath id="${cid}"><path d="M${edge.map(pt).join("L")}Z"/></clipPath><g clip-path="url(#${cid})">${wrapd.map((x) => x.f.ink).join("")}${wrapd.map((x) => x.f.s).join("")}</g>${wrapd.map((x) => x.nl.svg).join("")}`;
  front += drawn[3].svg;
  const gm = Math.min(...ps.g), sh = ps.shin, q = (dx, v) => { const z = c.project([sh.x + sh.fw * dx, sh.y + ps.side * sh.r, sh.sole + v * sh.hh]); return [z.x, z.y]; }, k = c.project(ps.W).s, lw = lwOf(k);
  if (gm > 0.3) for (const [v, sg] of [[0.6, 1], [0.13, -1]]) front += `<path d="M${pt(q(-1.9, v))}Q${pt(q(0, v - 0.025 * sg))} ${pt(q(1.9, v))}" fill="none" stroke="${target.dent ?? "#7a6a66"}" stroke-width="${F2(lw)}" stroke-linecap="round" opacity="${F2(0.7 * gm)}"/>`;
  if (ps.press > 0) for (const [dx, v] of [[1.6, 0.47], [1.9, 0.36], [1.6, 0.25], [-0.3, 0.4]]) { const z = q(dx, v); front += `<ellipse cx="${F2(z[0])}" cy="${F2(z[1])}" rx="${F2(1.3 * k)}" ry="${F2(0.7 * k)}" fill="${pal.press}" opacity="${F2(0.75 * ps.press)}"/>`; }
  nails = drawn.map((x) => x.nail);
  const P2 = (p) => { const z = c.project(p); return [z.x, z.y, z.s]; }, S = P2(ps.S), E = P2(ps.E), W = P2(ps.W), gp = gm > 0.5, tip = P2(gm > 0 ? lerp3(lobes[1].P[lobes[1].P.length - 1], H.tip, gm) : lobes[1].P[lobes[1].P.length - 1]);   // a wrapped hand logs its true length
  if (!only) logArm({ owner: "rawhead.arm", shoulder: S.slice(0, 2), elbow: E.slice(0, 2), wrist: W.slice(0, 2), k: 1, headH: 30 * W[2], handLen: HAND * W[2], creature: true, side: true, cuff: W.slice(0, 2), glove: W.slice(0, 2), holding: gp });
  logHand({ owner: "rawhead.arm", wrist: W.slice(0, 2), tip: tip.slice(0, 2), grip: P2(H.at(11.5, 0)).slice(0, 2), pose: gp ? "grip" : "open", headH: 30 * W[2], ...(only ? { cover: "frame" } : {}), ...(gp ? { touch: { id: "tom.ankle", at: W.slice(0, 2) } } : {}) });
  back = target.mask === false ? back : stairMask(c, ps.ya, back);
  return out(back, front, ps, { S, E, W, tip }, nails, gm);
}
const out = (back, front, ps, px, nails, g = 0) => ({ back, front, S: ps.S, E: ps.E, W: ps.W, px, nails, g, toString() { return back + front; } });

// ---------------------------------------------------------------- shot 3: under the door, along the floor toward the stair foot
function underPose(t, target) {
  const X0 = [target.exit ?? 270, 83], R = target.reach ?? 80, uf = n2([-0.45, 0.89]), uh = n2([-0.5, 0.87]), step = (R - 2) / 3, c0 = 0.8, cyc = 26 * FR;
  let r = lerp(-5, 2, sm(seg(t, 0.2, 0.2 + 8 * FR))), curl = [0, 0, 0], dig = 0;
  const st = (k) => sm(seg(t, 0.2 + k * FR, 0.2 + (k + 8) * FR)); curl = [0.5 * (1 - st(8)), 0, 0.5 * (1 - st(4))];
  const tap = (k) => Math.sin(Math.PI * seg(t, 0.2 + (k + 8) * FR, 0.2 + (k + 12) * FR)); let up = [tap(8), tap(0), tap(4)].map((v) => 0.5 * v);
  for (let i = 0; i < 3; i++) { const tc = t - c0 - i * cyc; if (tc <= 0) break;
    const reach = seg(tc, 0, 16 * FR), pull = sm(seg(tc, 16 * FR, 22 * FR)); r = 2 + step * (i + reach * 0.9 + 0.1 * sm(reach));
    const lf = Math.sin(Math.PI * reach); up = [0, 1, 2].map((j) => 0.9 * lf * (1 + 0.3 * Math.sin(j * 2 + i))); curl = [0, 1, 2].map(() => 0.3 * pull + 0.06 * lf); dig = pull; }
  if (t > 3.7) { const b = seg(t, 3.7, 4.5); r -= 16 * b; curl = [0.05, 0.05, 0.05]; }
  const a = r - HAND, W2 = [X0[0] + uf[0] * a, X0[1] + uf[1] * a], E2 = [W2[0] - uf[0] * FORE, W2[1] - uf[1] * FORE], us = n2([0.62, -0.78]);
  return { W: [W2[0], W2[1], 1.9], E: [E2[0], E2[1], 2.7], S: [E2[0] + us[0] * UP, E2[1] + us[1] * UP, 12], uh, curl, up, dig, r };
}
function underBeat(LK, c, t, target, only) {
  const pal = palette(LK, target.light ?? ""), handOf = (tt) => { const u = underPose(tt, target), a = nrm([u.uh[0], u.uh[1], 0.02 + 0.05 * Math.max(...u.up)]), p = [0, 0, -1], b = nrm(cross3(a, p));
    return { u, H: handParts({ W: add(u.W, [0, 0, 0.6 * Math.max(...u.up)]), a, b, p: nrm(cross3(b, a)) }, { curl: u.curl, spread: 7, thumb: 0.15, tin: 0.45 }, { floor: 1.25 }) }; };
  const { u, H } = handOf(t), pm = palmSvg(c, H, pal), A = only ? { ink: "", s: "" } : armSvg(c, u.S, u.E, u.W, pal, {});
  // scratches: 3 pale lines per pull, from where the nails dug in to where they are (they stay)
  let scr = "";
  for (let i = 0; i < 3; i++) { const t0 = 0.8 + i * 26 * FR + 16 * FR; if (t <= t0) break; const h0 = handOf(t0).H, h1 = handOf(Math.min(t, t0 + 6 * FR)).H;
    for (let j = 0; j < 3; j++) { const a = c.project([h0.parts[j].N[5][0], h0.parts[j].N[5][1], 0]), b = c.project([h1.parts[j].N[5][0], h1.parts[j].N[5][1], 0]); scr += `<path d="M${pt([a.x, a.y])}L${pt([b.x, b.y])}" stroke="${pal.scratch}" stroke-width="${F2(Math.max(3, 0.42 * a.s))}" stroke-linecap="round" opacity="0.55" fill="none"/>`; } }
  const L = H.parts.map((q) => lobeSvg(c, q, pal, { shadow: [-0.5, 0.8] })).sort((x, y) => y.z - x.z);
  const body = A.ink + L.map((x) => x.ink).join("") + pm.ink + A.s + pm.s + L.map((x) => x.s).join("");
  const id = uid("u"), clip = c.poly([[60, 83, 0], [250, 83, 0], [250, 83, 4], [298, 83, 4], [298, 83, 0], [470, 83, 0], [470, 420, -300], [60, 420, -300]], 2);
  const back = scr + (target.mask === false ? body : `<clipPath id="${id}"><path d="M${clip.map(pt).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${body}</g>`);
  const P2 = (p) => { const z = c.project(p); return [z.x, z.y, z.s]; }, S = P2(u.S), E = P2(u.E), W = P2(u.W), tip = P2(H.parts[1].P[7]), cov = u.r < HAND + 4 ? { cover: "door" } : {};
  if (!only && u.r > HAND + 4) logArm({ owner: "rawhead.arm", shoulder: S.slice(0, 2), elbow: E.slice(0, 2), wrist: W.slice(0, 2), k: 1, headH: 30 * W[2], handLen: HAND * W[2], creature: true, side: true, cuff: W.slice(0, 2), glove: W.slice(0, 2) });
  logHand({ owner: "rawhead.arm", wrist: W.slice(0, 2), tip: tip.slice(0, 2), pose: "flat", headH: 30 * W[2], ...(only ? { cover: "frame" } : cov) });
  return out(back, "", u, { S, E, W, tip }, L.map((x) => x.nail));
}

// ---------------------------------------------------------------- shot 7 (the nail on the door edge) and shot 6 (the pinch)
function leafEdge(target, h, off = 0) { const th = GEO.leafAngle(target.crack ?? 0.2, target.swing ?? 0) * D2R; return [250 + 48 * Math.cos(th) + off * Math.sin(th), 83 + 48 * Math.sin(th) - off * Math.cos(th), h]; }
function nailBeat(LK, c, t, target) {
  const pal = palette(LK, target.light ?? "E"), at = target.jug ?? 1.0, f = (t - at) / FR;
  const lift = f < 0 ? 0 : f < 4 ? sm(f / 4) : f < 6 ? 1 - (f - 4) / 2 : 0, slide = 2 * sm(seg(f, 6, 16)), h = (target.h ?? 60) - slide;
  const h0 = target.h ?? 60, east = nrm([Math.cos(GEO.leafAngle(target.crack ?? 0.2, 0) * D2R), Math.sin(GEO.leafAngle(target.crack ?? 0.2, 0) * D2R), 0]);
  const ed = nrm(sub(leafEdge(target, h0, 0), leafEdge(target, h0, 3.5))), palmC = add(add(leafEdge(target, h0, 3.5), mul(east, -13.5)), [0, -3.2, -4]), wristP = add(add(palmC, mul(east, -7)), [1, -5, -15]);
  // three fingertips over the free edge (little low, middle, index high); the index is the one that lifts, taps and slides
  const mk = (k, id) => { const idx = k === 1, hk = (idx ? h : h0) + 4.4 * k - (k === -1 ? 0.5 : 0), lf = idx ? lift : 0, e0 = leafEdge(target, hk, 3.5);
    const tipP = add(add(e0, mul(east, 1.3 + lf)), [0, -0.6, 0.4]), root = add(palmC, [0, 0, 1.5 + 3.3 * k]), dirF = nrm(sub(tipP, root)), arch = [0, -2.2, 0.9];
    const P = [root, add(lerp3(root, tipP, 0.35), arch), add(lerp3(root, tipP, 0.7), mul(arch, 0.8)), tipP], N = [sub(tipP, mul(dirF, 1.2))];
    for (let j = 1; j <= 5; j++) { const u = j / 5; N.push(add(add(add(e0, mul(east, 0.75 + lf * (1 - 0.4 * u))), mul(ed, 4.6 * u)), [0, 0, 0.5 - 2.6 * u * u])); }
    return lobeSvg(c, { P, N, w0: 3.0, w1: 2.3, leaves: 3, seed: 12 + k, id }, pal, { cap0: true }); };
  const L3 = [mk(-1, "little"), mk(0, "middle"), mk(1, "index")], lb = L3[2];
  const pcv = curve3([add(add(wristP, mul(east, -5)), [4, -8, -46]), wristP, lerp3(wristP, palmC, 0.6), add(add(palmC, mul(east, 1.5)), [0, 0.4, 2.6])], [6, 5.2, 9, 10.5], 4), ptb = tube(c, pcv.P, pcv.W, { cap0: true }), psk = skin(ptb, pal, { leaves: 9, seed: 3, glints: 1, leafL: 0.5 });
  const handSvg = psk.ink + L3.map((x) => x.ink).join("") + psk.s + L3.map((x) => x.s).join("");
  let scr = ""; if (slide > 0.01) { const a = c.project(add(leafEdge(target, target.h ?? 60, 0.4), [0, 0, -2.1])), b = c.project(add(leafEdge(target, h, 0.4), [0, 0, -2.1])); scr = `<path d="M${pt([a.x, a.y])}L${pt([b.x, b.y])}" stroke="${pal.scratch}" stroke-width="${F2(Math.max(1.5, 0.2 * a.s))}" stroke-linecap="round" opacity="0.45" fill="none"/>`; }
  const w = c.project(wristP), tp = { x: L3[1].tip[0], y: L3[1].tip[1] };
  logHand({ owner: "rawhead.nail", wrist: [w.x, w.y], tip: [tp.x, tp.y], pose: "hook", big: true, cover: "door edge" });
  return out("", scr + handSvg, { S: null, E: null, W: wristP }, { W: [w.x, w.y, w.s], tip: [tp.x, tp.y] }, L3.map((x) => x.nail));
}
// pinchAt(t, target) -> { sh0, G }: the shard's rest point and where it is now (world cm), for the props / stand-in
export function pinchAt(t, target = {}) { const crack = target.crack ?? 0.15, sh0 = target.shard ?? add(leafEdge({ crack }, 12, -0.2), [1.1, 9.5, 0]); return { sh0, G: add(sh0, pinchShard(t, target)) }; }
function pinchBeat(LK, c, t, target) {
  const pal = palette(LK, target.light ?? "E"), at = target.at ?? 0.8, crack = target.crack ?? 0.15, { G: Gs } = pinchAt(t, target);
  const cls = sm(seg(t, at, at + 3 * FR)), creep = 12 * (1 - sm(seg(t, 0.1, at - 0.08))), gap = lerp(2.6, 0.25, cls), inw = nrm([0.07, -1, 0]), outw = mul(inw, -1);
  const G = add(Gs, mul(inw, creep)), th = GEO.leafAngle(crack, target.swing ?? 0) * D2R, outside = (p) => p[1] > 83 + (p[0] - 250) * Math.tan(th) + 0.2;
  // thumb under the shard, index over it, middle above the index: tips 1 cm past the grip point, nails hook back onto the shard
  const mk = (sg, lv, id) => { const off = sg * (gap + 3.6) + lv * 3.5, tipP = add(add(G, mul(outw, 1 - 1.6 * lv)), [0.35 * lv, 0, off]), root = add(tipP, add(mul(inw, 20), [1.2, 0, sg * 2.5 + lv * 1.5])), P = [], N = [];
    for (let j = 0; j <= 8; j++) { const u = j / 8; P.push(add(lerp3(root, tipP, u), [0, 0, sg * 1.3 * Math.sin(Math.PI * u)])); }
    const land = lv ? off - sg * (gap * 0.5 + 3.4) : sg * gap * 0.5;   // where the nail tip ends (h off G): on the shard, the middle's on the index
    for (let j = 0; j <= 5; j++) { const u = j / 5; N.push(add(add(tipP, mul(outw, -1.2 + 1.6 * Math.sin(Math.PI * Math.min(1, u * 1.15)) + 1.2 * u)), [0, 0, (land - off) * Math.pow(u, 1.4)])); }
    return { P, N, w0: 2.9, w1: 2.3, leaves: 4, seed: id === "thumb" ? 15 : id === "index" ? 13 : 12, id }; };
  const lobes = [mk(1, 1, "middle"), mk(-1, 0, "thumb"), mk(1, 0, "index")];
  let back = lobes.map((l) => lobeSvg(c, l, pal, {}).svg).join(""), front = "";
  for (const l of lobes) { const j0 = l.P.findIndex(outside); if (j0 < 0) { if (l.N.some(outside)) front += nailSvg(c, l.N.filter(outside), pal).svg; continue; }
    const P = l.P.slice(Math.max(0, j0 - 1)); if (j0 > 0) { const a = l.P[j0 - 1], b = l.P[j0], lim = (q) => q[1] - (83 + (q[0] - 250) * Math.tan(th) + 0.2), u = lim(a) / (lim(a) - lim(b)); P[0] = lerp3(a, b, u); }
    if (P.length < 2) continue;
    front += lobeSvg(c, { ...l, P, w0: lerp(l.w0, l.w1, Math.max(0, j0 - 1) / 8), leaves: Math.min(4, P.length - 1) }, pal, {}).svg; }
  if (target.mask !== false) back = slitMask(c, crack, target.swing ?? 0).wrap(back);
  const g = c.project(G), w = c.project(lobes[2].P[2]);
  logHand({ owner: "rawhead.pinch", wrist: [w.x, w.y], tip: [g.x, g.y], grip: [g.x, g.y], pose: "pinch", big: true, cover: "crack", holds: cls > 0.9 ? "shard" : undefined });
  return out(back, front, { S: null, E: null, W: lobes[2].P[2] }, { tip: [g.x, g.y], shard: [g.x, g.y] }, [], cls);
}

export function arm(LK, c, t, beat = "strike", target = {}, only = false) {
  if (beat === "under") return underBeat(LK, c, t, target, only);
  if (beat === "nail") return nailBeat(LK, c, t, target);
  if (beat === "pinch") return pinchBeat(LK, c, t, target);
  if (!["strike", "drag", "hold", "release"].includes(beat)) throw new Error(`rawhead arm: unknown beat ${beat} (${BEATS.join(", ")})`);
  return stairBeat(LK, c, t, beat, target, only);
}
export const hand = (LK, c, t, beat, target = {}) => arm(LK, c, t, beat, target, true);
