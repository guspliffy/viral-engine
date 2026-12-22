// The Unquiet Grave: ROSE'S HAIR. Heavy, wet, brown-red; big hand-cut locks rooted along a parting on a real skull (turns with the head at any yaw), white roots, clods and leaves woven in. R1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { hair } from "./folklore/cast/rose-hair.mjs";   UG.mood() first, UG.resetIds() once per frame.
//   roseHead(o) CALLS THIS ITSELF (o.hair = { mode, len, ... }): ONE of you draws the hair, never both. The body (R2) calls it only for a head it does not draw, (the body itself needs no hair).
//   const h = hair(mode, { x, y, k, yaw, roll, pitch, t, seed, stage, len, past, ... }) -> { back, cap, front, strand, rim, at }    x, y = head centre, k = px per hh, same numbers as the head
//     order: back, body, neck, cap (the dark hair of the skull), face, front, strand, rim (roseHead does this). back = behind the head, neck and body; front = over the face edge, shoulders and chest. at.locks = [{ q, tip: [x, y], mid: [x, y] }] , at.over = the point where the strand lies on the cheek
//   mode  "hang"      falls by gravity on screen from the skull at any roll (stage 2, 3 standing, sitting in bed, bent, 24C: with a big roll it falls over the face by itself). len = hh below the ears (default 1.1 / 3.6 / 3.6)
//         "curtains"  LOW (18A): two heavy curtains left and right of the face, open in the middle. open 0..1.4 = how far apart (1)
//         "lie"       on the grass, seen from the side (SIDE, TWO, CUT 5): yaw 45..120 either way = the hair of key-I1, traced, spread over the ground; a lock loops over the jaw (it goes when strand > 0). ground = the screen y it lies on (default y + .6 k)
//                     nearer the front (SINK) it is built from fan = [a, b, c] screen angles in deg (0 right, 90 down, 270 up) for the far curtain, the back of the head, the near curtain. Do not turn her across 45 deg inside one "lie" shot
//         "sun"       TOP, UNDER, CUT 15: long soft locks lying spread, bent over to one side (fall 1 = screen right, -1 left, 0 both), the front ones over her shoulders. up 1 (default with fall -1: TOP) = above the crown the locks fan up and outward, each on its own side, nothing across the parting. "pillow" the same, shorter, for BEDTOP
//         "none"      only the hair on the skull
//   over: "R" | "L"   (hang) most of the hair is pulled over HER right / left shoulder to the front, neck and back stay free: 22 = hair: { over: "R" }. overU 0..1 = how far (1)
//   options  len, wind (hh, + right), sway (1), strand 0..1 (a lock slides over the cheek hole), deco 0 | 1 (roots, clods, leaves), rim 1 | { a, side: -1 | 1, col } (cold light edge), simple 1 (small k: fewer strokes; automatic under k 230)
//            a lock lies in front or behind by its place on the skull: from behind (|yaw| > 100) the back of the hair is in `front`
//   past: (t) => ({ x, y, yaw, roll }) = the head at an earlier time: tails lag 2-9 f behind it and settle. Leave out = a slow sway only (0 in the earth: sway: 0)
// ===================================================================
import * as UG from "../../legend-ug-look.mjs";
import { smooth, brush, rootPath, ss } from "./rose-clay.mjs";
const { M, E, lerp, clamp, hash, mix } = UG;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180, J = (s) => hash(s) * 2 - 1;
export const SKULL = { ax: .415, ay: .485, az: .455, z0: -.085 };
// head frame (X her left, y down, Z front) -> screen
export function projector(o) {
  const k = o.k, a = (o.yaw ?? 0) * D2R, cy = Math.cos(a), sy = Math.sin(a), p = (o.pitch ?? 0) * D2R, cp = Math.cos(p), sp = Math.sin(p), r = (o.roll ?? 0) * D2R, cr = Math.cos(r), sr = Math.sin(r);
  return ([X, y, Z]) => { const x = X * cy + Z * sy, z = Z * cy - X * sy, yy = y * cp + z * sp, zz = z * cp - y * sp; return [o.x + (x * cr - yy * sr) * k, o.y + (x * sr + yy * cr) * k, zz]; };
}
const surf = (th, y, up = 0) => { const f = y < 0 ? Math.sqrt(Math.max(.02, 1 - (y / SKULL.ay) ** 2)) : 1 - .05 * Math.min(1, y / .3), a = th * D2R; return [(SKULL.ax + up) * f * Math.sin(a), y, (SKULL.az + up) * f * Math.cos(a) + SKULL.z0]; };
const partY = (Z) => -SKULL.ay * Math.sqrt(Math.max(.05, 1 - ((Z - SKULL.z0) / SKULL.az) ** 2)) * 1.0;
//  one side, front to back: root Z on the parting, th at y -.33 / -.16 / .06, up = how far it stands off the skull at the four skull points (uneven: the outline is waves, not a bell),
//  w width, l length, A swing round the head (deg), R swing in and out (hh), lam wave length (hh), ph its own bend, lay = over (+) or under (-) its neighbours, q place on the fan
const LOCKS = [   // th = front view, tn = the same lock when its side is turned to us (key-I1: the hairline runs from the parting back over the temple to the ear)
  { z: .13, th: [27, 65, 63], tn: [56, 88, 99], up: [.035, .055, .05, .03], w: .18, l: 1, A: 23, R: .1, lam: 1.25, ph: 2.9, over: 1, q: 1, lay: .05 },
  { z: .08, th: [60, 72, 101], tn: [84, 96, 128], up: [.075, .085, .055, .075], w: .21, l: .82, A: 24, R: .1, lam: 1.5, ph: .5, over: 1, q: .82, lay: .1 },
  { z: 0, th: [70, 112, 108], tn: [92, 134, 128], up: [.05, .07, .11, .05], w: .22, l: 1.12, A: 27, R: .085, lam: 1.35, ph: 4.3, over: 1, q: .6, lay: .0 },
  { z: -.12, th: [116, 116, 148], tn: [122, 128, 154], up: [.09, .1, .06, .09], w: .21, l: .9, A: 22, R: .11, lam: 1.6, ph: 1.7, over: 1, q: .4, lay: .08 },
  { z: -.23, th: [130, 160, 154], tn: [134, 164, 158], up: [.06, .065, .1, .055], w: .22, l: 1.07, A: 25, R: .08, lam: 1.3, ph: 5.4, over: 1, q: .17, lay: -.02 },
  { z: .05, th: [66, 88, 94], tn: [86, 112, 118], up: [.02, .03, .03, .04], w: .33, l: .84, A: 12, R: .07, lam: 1.7, ph: 3.6, over: 0, q: .9 },
  { z: -.05, th: [100, 124, 130], tn: [106, 132, 138], up: [.03, .04, .04, .05], w: .36, l: .96, A: 14, R: .08, lam: 1.4, ph: .9, over: 0, q: .5 },
  { z: -.2, th: [142, 156, 164], tn: [142, 156, 164], up: [.03, .04, .04, .04], w: .36, l: .86, A: 12, R: .07, lam: 1.6, ph: 2.2, over: 0, q: .14 },
  // thin loose strands that leave the outline
  { z: .1, th: [44, 80, 86], tn: [66, 104, 104], up: [.07, .1, .1, .12], w: .05, l: .72, A: 20, R: .08, lam: 1.45, ph: 5.2, over: 2, q: .95 },
  { z: -.07, th: [96, 118, 140], tn: [108, 128, 146], up: [.13, .13, .13, .14], w: .055, l: .94, A: 22, R: .1, lam: 1.7, ph: 2.4, over: 2, q: .34 },
];
// hair pulled over one shoulder: where in the bundle a lock lies (hh, - = toward the neck), [its own side, the side it was pulled over from]; ow = how wide it still is: six real locks with dark between them, the rest thin
const OVER = [[.2, -.2], [.27, -.1], [.08, -.27], [-.05, .02], [-.16, .13], [.14, -.14], [0, 0], [-.1, .1], [.33, -.3], [.03, -.06]], OW = [[.74, .5], [.82, .62], [.8, .5], [.78, .42], [.74, .46], [.6, .5], [.6, .5], [.6, .5], [1, 1], [1, 1]];
const FAN = { sun: [172, 270, 368], pillow: [150, 270, 390], lie: [130, 20, 124] };
const angOf = (fan, q) => q < 0 ? lerp(fan[1], fan[0], -q) : lerp(fan[1], fan[2], q);

function wide(p, ws) { const N = p.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2; A.push([p[i][0] - dy / l * w, p[i][1] + dx / l * w]); B.push([p[i][0] + dy / l * w, p[i][1] - dx / l * w]); } return [A, B]; }
const off = (p, ws, u) => { const [A, B] = wide(p, ws); return p.map((_, i) => [lerp(A[i][0], B[i][0], u), lerp(A[i][1], B[i][1], u)]); };
function lockSvg(p, ws, c, k, lwv, seed, simple, under = 0) {   // one hand-cut lock: the shape, one hard shadow along part of one side, one or two short light strokes
  const [A, B] = wide(p, ws), N = p.length, d = smooth(A, false) + smooth(B.slice().reverse(), false).replace("M", "L") + "Z"; let s = `<path d="${d}" fill="${c.base}" stroke="${E.ink}" stroke-width="${R1(lwv)}" stroke-linejoin="round"/>`;
  if (under) return s;
  const sd = hash(seed) > .5 ? 1 : 0, run = (u, a, b, f, col, op = 1, add = 0) => { a = Math.max(0, a); b = Math.min(N, b); if (b - a < 3) return ""; const q = off(p, ws, u).slice(a, b), n = b - a; return brush(q, q.map((_, i) => ws[a + i] * f * Math.sin(Math.PI * (.04 + .92 * i / (n - 1))) + add), col, op); };
  const h = hash(seed + 1), m = Math.round(N * lerp(.5, .72, h));
  s += run(sd ? .84 : .16, 1, m, .3, c.dark) + (k < 130 ? "" : run(sd ? .16 : .84, m - 1, N, .3, c.dark));   // the shadow changes sides where the lock turns over
  if (k < 130) return s;
  const a = 2 + Math.floor(hash(seed + 5) * 2); s += run(sd ? .3 : .7, a, a + Math.max(3, Math.round(N * .27)), .055, c.light, .9, k * .003);
  if (simple) return s;
  s += run(sd ? .68 : .32, m, m + Math.max(4, Math.round(N * .3)), .05, c.light, .85, k * .003);
  if (hash(seed + 11) > .45) s += run(.52, m - 2, m + Math.round(N * .25), .035, E.ink, .85, k * .004);
  return s;
}
export function clod([x, y], r, seed = 1, k = 300) {
  const P = (q, dx = 0, dy = 0) => smooth(Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283, z = q * (1 + J(seed + i * 2.9) * .24); return [x + dx + Math.cos(a) * z, y + dy + Math.sin(a) * z * 1.15]; }));
  return `<path d="${P(r)}" fill="${M.dirtD}" stroke="${E.ink}" stroke-width="${R1(Math.max(1.6, k * .011))}"/><path d="${P(r * .72, -r * .14, -r * .16)}" fill="${mix(M.dirt, M.clayS, .18)}"/><path d="${P(r * .26, r * .3, r * .25)}" fill="${mix(M.dirt, M.clayS, .3)}"/>`;
}
export function leaf([x, y], len, ang, k = 300, dark = 0) {
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), T = (a, b) => [x + (a * c - b * s) * len, y + (a * s + b * c) * len], d = smooth([[0, 0], [.3, -.17], [.65, -.15], [1, .02], [.65, .15], [.3, .13]].map((p) => T(...p)), true, .8);
  return `<path d="${d}" fill="${dark ? E.leafD : E.leaf}" stroke="${E.ink}" stroke-width="${R1(Math.max(1.6, k * .012))}" stroke-linejoin="round"/>` + `<path d="${smooth([[.1, .04], [.35, .1], [.65, .11], [.92, .03], [.5, .01]].map((p) => T(...p)), true, .8)}" fill="${E.leafD}"/>` + brush([T(-.12, .02), T(.4, -.01), T(.85, .01)], [.03, .025, .01].map((v) => v * len), E.ink);
}

// ---------- frame 0: her hair on the turf, seen from the side, traced lock by lock off key-I1. [x, y, width] in half key pixels (the crop 540,860 x 2: 880 = 1 hh); hung on the skull in space, so it turns with her from 45 to 120 deg
const G0 = [442, 580], CG = Math.cos(39 * D2R), SG = Math.sin(39 * D2R);
const TURF = {
  far: [[540, 220], [400, 262], [300, 350], [238, 428], [214, 408], [228, 320], [290, 262], [400, 212], [480, 145], [550, 116], [612, 132], [645, 165], [610, 212]],
  farL: [[632, 172, 10], [562, 140, 44], [482, 172, 52], [400, 232, 44], [312, 280, 46], [247, 350, 42], [226, 420, 10]],
  under: [[420, 820], [250, 860], [90, 850], [-40, 830], [-170, 900], [-250, 1040], [-120, 1090], [40, 1060], [200, 1040], [420, 1000]],
  mass: [[545, 212], [640, 156], [700, 150], [790, 184], [868, 222], [945, 246], [1000, 312], [1090, 342], [1190, 420], [1270, 440], [1330, 560], [1330, 680], [1420, 740], [1500, 860], [1380, 880], [1400, 960], [1240, 950], [1180, 1040], [1060, 1000], [940, 1070], [820, 1050], [700, 1130], [560, 1090], [420, 1130], [300, 1080], [160, 1130], [20, 1090], [-80, 1120], [-40, 1040], [60, 1000], [190, 975], [300, 900], [400, 862], [470, 806], [520, 726], [540, 640], [532, 560], [545, 430], [556, 320]],
  back: [[[250, 890, 10], [140, 906, 50], [30, 936, 62], [-80, 1000, 56], [-190, 1050, 40], [-290, 1080, 5]], [[200, 860, 10], [80, 868, 34], [-40, 890, 40], [-150, 950, 34], [-260, 975, 4]]],
  front: [   // under -> over
    [[850, 470, 12], [960, 560, 62], [1066, 660, 92], [1090, 800, 92], [1190, 900, 74], [1300, 906, 56], [1400, 1000, 42], [1540, 990, 5]],
    [[640, 222, 14], [740, 256, 52], [840, 338, 62], [920, 430, 72], [1040, 484, 86], [1170, 570, 92], [1210, 710, 84], [1330, 800, 64], [1450, 800, 46], [1560, 900, 5]],
    [[585, 690, 10], [634, 790, 46], [604, 900, 58], [510, 990, 62], [420, 1062, 56], [300, 1076, 44], [180, 1130, 30], [60, 1120, 5]],
    [[606, 205, 40], [690, 182, 58], [784, 208, 66], [872, 274, 60], [976, 322, 62], [1080, 390, 80], [1220, 440, 90], [1290, 580, 78], [1420, 650, 56], [1480, 770, 40], [1610, 800, 5]],
    [[562, 216, 34], [640, 262, 70], [708, 352, 92], [758, 462, 88], [840, 560, 74], [950, 630, 62], [1000, 780, 56], [1110, 880, 40], [1130, 1000, 5]],
    [[420, 842, 10], [318, 886, 50], [238, 938, 40], [150, 985, 34], [60, 1000, 5]],
    [[400, 972, 12], [270, 984, 42], [140, 1006, 54], [20, 1034, 62], [-90, 1100, 48], [-240, 1080, 5]],
    [[551, 600, 40], [566, 700, 66], [528, 802, 88], [456, 892, 94], [368, 962, 86], [272, 1048, 74], [150, 1086, 54], [40, 1150, 36], [-80, 1150, 5]],
    "loop",
    [[546, 400, 26], [548, 560, 54], [588, 676, 76], [676, 764, 86], [742, 870, 104], [752, 980, 88], [840, 1066, 62], [980, 1050, 42], [1080, 1120, 5]],
    [[554, 216, 44], [574, 330, 84], [608, 440, 112], [690, 540, 112], [800, 632, 126], [896, 744, 140], [926, 866, 124], [1010, 960, 88], [1130, 984, 62], [1220, 1080, 44], [1350, 1080, 5]]],
  loop: [[552, 566, 34], [474, 642, 38], [408, 722, 42], [385, 815, 42], [392, 895, 40], [430, 950, 20]],
  thin: [[[660, 160, 8], [760, 146, 14], [860, 176, 15], [950, 208, 13], [1040, 290, 12], [1130, 300, 3]], [[330, 1010, 6], [210, 1004, 13], [90, 1060, 14], [-30, 1050, 12], [-130, 1070, 3]], [[600, 560, 6], [720, 650, 14], [770, 760, 15], [850, 860, 13], [860, 960, 12], [920, 1020, 3]]],
  roots: [[[690, 740], [684, 800], [640, 862], [566, 906], [520, 975], [462, 1036]], [[852, 352], [880, 440], [955, 500], [1000, 560], [1050, 655]]], clods: [[722, 688, .046], [1180, 700, .04], [300, 1010, .036]], leaves: [[686, 392, .235, -14, 0], [824, 220, .2, 246, 0], [1220, 470, .17, 20, 1]],
};
function turfHair(o, c) {
  const { k, t, yaw, roll, P, sway, pastAt, simple } = c, lwv = c.lwv * .82, g = yaw < 0 ? 1 : -1, ye = -90 * g + (yaw + 90 * g) * .3, Pn = projector({ ...o, k, yaw: ye }), Pf = projector({ ...o, k, yaw: lerp(yaw, ye, .6) }), P0 = projector({ ...o, k, yaw: ye, roll: 39 * g, pitch: 0 }), base = { base: M.rhair, dark: M.rhairD, light: M.rhairL }, locks = [], drop = ((o.ground ?? 0) ? (o.ground - o.y) / k - .6 : 0);
  // key pixel -> the skull in space (profile: Z = in front, X = towards us) -> screen; far from the head it lies on the ground and does not turn with the roll
  const pt = (x, y, ph, dep) => { const dx = (x - G0[0]) / 880, dy = (y - G0[1]) / 880, hx = -(dx * CG + dy * SG), hy = -dx * SG + dy * CG, r = Math.hypot(hx - SKULL.z0, hy * .94), X = dep ?? SKULL.ax * Math.sqrt(Math.max(0, 1 - (r / .5) ** 2)) + .02, q3 = [X * g, hy, hx], a0 = Pn(q3), a1 = dep === undefined ? a0 : Pf(q3), m = dep === undefined ? 1 : clamp((x - 530) / 80) * clamp((400 - y) / 100), a = [lerp(a1[0], a0[0], m), lerp(a1[1], a0[1], m)], b = P0(q3), w = ss(.42, .95, r), z = [lerp(a[0], b[0], w), lerp(a[1], b[1], w) + drop * k * w];
    if (w > 0) { z[0] += sway * k * .012 * w * Math.sin(t * .9 + ph); z[1] += sway * k * .006 * w * Math.sin(t * .7 + ph * 1.7); const pa = pastAt(.06 + .2 * w + .05 * hash(ph)); if (pa) { z[0] += pa.x * w; z[1] += pa.y * w; } } return z; };
  const one = (L, i, col = base, dep, lw1 = 1) => { const ph = i * 1.31 + 2, p = L.map(([x, y], j) => pt(x, y, ph + j * .5, dep)), ws = L.map((q) => q[2] / 880 * k); locks.push({ i, sd: g, q: 0, p, z: 1, front: dep === undefined, mid: p[3], tip: p[p.length - 1], w: Math.max(...ws), ws, big: true }); return lockSvg(p, ws, col, k, lwv * lw1, i * 7 + 3, simple); };
  const shape = (L, col, dep) => `<path d="${smooth(L.map(([x, y], j) => pt(x, y, j * .4, dep)))}" fill="${col}" stroke="${E.ink}" stroke-width="${R1(lwv)}" stroke-linejoin="round"/>`, dk = { base: mix(M.rhair, M.rhairD, .35), dark: mix(M.rhairD, E.ink, .3), light: M.rhair };
  let back = shape(TURF.under, M.rhairD, -.1) + TURF.back.map((L, i) => one(L, 20 + i, i ? dk : base, -.1)).join("") + shape(TURF.far, M.rhairD, -.16) + one(TURF.farL, 24, base, -.16, .7);
  let front = shape(TURF.mass, M.rhairD); const TH = TURF.thin.map((L, i) => thinSvg(L.map(([x, y], j) => pt(x, y, i * 2 + j * .6)), L.map((q) => q[2] / 880 * k * 1.1), base, lwv * .7, i * 5 + 1));
  TURF.front.forEach((L, i) => { if (L === "loop") { const v = 1 - ss(0, .5, o.strand ?? 0); if (v > .02) front += one(TURF.loop.map(([x, y, w]) => [lerp(545, x, v), y, w * v]), 30, base, undefined, .9); } else front += one(L, i); if (k >= 130 && (i === 2 || i === 6 || i === 8)) front += TH[i === 2 ? 0 : i === 6 ? 1 : 2]; });
  if ((o.deco ?? 1) > 0) { const n = k < 130 ? 1 : 9; TURF.clods.slice(0, n).forEach(([x, y, r], i) => { front += clod(pt(x, y, i), r * k, i * 7 + 2, k); }); TURF.roots.slice(0, n).forEach((L, i) => { front += rootPath(L.map(([x, y], j) => pt(x, y, 3 + j * .3)), { k, w: .017, seed: i * 5 + 1, branch: 2 }); }); TURF.leaves.slice(0, n).forEach(([x, y, l, a, d], i) => { const q = pt(x, y, i); front += g > 0 ? leaf(q, l * k, a + (roll - 39) * .6, k, d) : leaf(q, l * k, 180 - a + (roll + 39) * .6, k, d); }); }
  return { back, front, locks };
}

export function hair(mode = "hang", o = {}) {
  const k = o.k ?? 300, t = o.t ?? 0, seed = o.seed ?? 1, stage = o.stage ?? 2, yaw = ((((o.yaw ?? 0) + 540) % 360) + 360) % 360 - 180, simple = o.simple ?? (k < 230 ? 1 : 0), roll = o.roll ?? 0;
  const len = o.len ?? (mode === "hang" || mode === "curtains" ? [1.1, 1.1, 3.6, 3.6][stage] : mode === "pillow" ? 1.35 : mode === "sun" ? 1.6 : mode === "lie" ? 1.35 : 1.1), P = projector({ ...o, k, yaw }), sway = o.sway ?? 1, lwv = clamp(k * .018, 2, 8), lie = mode === "lie" || mode === "sun" || mode === "pillow";
  const ov = o.over === "R" ? -(o.overU ?? 1) : o.over === "L" ? o.overU ?? 1 : 0, ground = o.ground ?? o.y + .66 * k, fan = o.fan ?? (mode === "lie" && yaw > 0 ? [56, 160, 50] : FAN[mode]), sideS = Math.sin(yaw * D2R), out = [], locks = [];
  const pastAt = (lag) => { if (!o.past) return null; const h = o.past(t - lag); return h ? { x: (h.x ?? o.x) - o.x, y: (h.y ?? o.y) - o.y, yaw: h.yaw ?? yaw, roll: h.roll ?? roll } : null; };
  const down = [-Math.sin(roll * D2R), Math.cos(roll * D2R)];   // the head's own "down" on screen
  const turf = mode === "lie" && Math.abs(yaw) > 45 && Math.abs(yaw) < 120 ? turfHair(o, { k, t, yaw, roll, P, sway, pastAt, lwv, simple }) : null; if (turf) locks.push(...turf.locks);
  if (!turf) for (const sd of [1, -1]) LOCKS.forEach((L, i) => {
    const thin = L.over === 2; if (thin && (k < 130 || mode === "none" || simple && i % 2)) return;
    const id = i * 2 + (sd > 0 ? 0 : 1), sN = seed * 13 + id * 7.3, far = clamp(sideS * sd, 0, 1), near = clamp(-sideS * sd, 0, 1) ** 1.6, fwd = L.q > .6 ? 34 * far * ((L.q - .6) / .4) : 0, g0 = sd > 0 ? (o.gapL ?? 0) * clamp((L.q - .5) * 3) : 0, gone = g0 * (8 + 26 * near), push = g0 * (1 - near) * .15, lay = lie ? near * (mode !== "lie" ? 9 : L.q > .95 ? 4 : 7 + 12 * L.q) : 0;   // the far curtain shows in front of the far cheek
    const ths = L.th.map((v, j) => sd * (lerp(v, L.tn[j], near) + J(sN + j) * 5 - fwd * [.55, .8, .2][j] + gone * [.35, .8, 1][j] + lay * j)), Zr = L.z + .02 * J(sN + 4), U = L.up.map((v, j) => v * (1 + .35 * J(sN + 20 + j)));
    const root = [sd * .012, partY(Zr) + (L.over ? .0 : .1), Zr], calm = i === 8 ? 1 - ss(28, 44, Math.abs(roll)) : 1; if (calm < .05) return; const r0 = P(root), sk = [surf(ths[0] * .8, L.over ? -.425 : -.39, U[0]), surf(ths[0] * .5 + ths[1] * .5, -.27, U[1] + push * .5), surf(ths[1] * .75 + ths[2] * .25, -.09, U[2] + push), surf(ths[2], .1, U[3] + push)], pr = sk.map(P), zM = pr[2][2] * .6 + pr[1][2] * .4;
    let p = [r0, ...pr].map((q) => [q[0], q[1]]), W = thin ? [.5, .8, 1, 1, 1] : [L.over === 1 ? lerp(.1, .4, clamp(zM * 4 + .5)) : .2, L.over ? .74 : .5, .96, 1.06, .96], face1 = clamp(Math.abs(zM + .08) / .3), w = L.w * calm * k * (1 + .12 * J(sN + 6) + g0 * .15) * lerp(.72, 1, face1);
    const inFront = zM > -.02, flat = mode === "sun" || mode === "pillow", fanUp = mode === "sun" && !inFront && (o.up ?? ((o.fall ?? 1) < 0 ? 1 : 0));
    if (mode !== "none") {
      const lh = len * L.l * (1 + .12 * J(sN + 8)) * (fanUp ? .66 : 1), n = lie ? (thin || simple ? 6 : flat ? 8 : 7) : clamp(Math.round(lh * (simple ? 2.6 : 3.6)) + 2, 5, simple ? 9 : 14), l = lh * k, e = p[4], q0 = [e[0] - p[3][0], e[1] - p[3][1]], ql = Math.hypot(...q0) || 1; let d = [q0[0] / ql, q0[1] / ql], c = e; const ph = L.ph + (sd < 0 ? 1.9 : 0) + J(sN) * .5, om = 2 * Math.PI / (L.lam * (1 + .32 * clamp(len - 1.2) + .12 * J(sN + 12))), sw = (x) => Math.sin(x) * (1 + .35 * Math.sin(x * .43 + id)) + .28 * Math.sin(x * 1.7 + id * 1.3);
      let tgt = lie ? (angOf(fan, L.q * sd) + J(sN + 9) * 11) * D2R : 0; const ta = Math.atan2(d[1], d[0]); if (lie) { while (tgt - ta > Math.PI) tgt -= 2 * Math.PI; while (tgt - ta < -Math.PI) tgt += 2 * Math.PI; }
      const dn0 = Math.atan2(down[1], down[0]) + (yaw < 0 ? -.35 : .35), dn = tgt + Math.atan2(Math.sin(dn0 - tgt), Math.cos(dn0 - tgt)), yr = yaw * D2R, latAt = (s) => { const g = ss(0, .4, s), th = (ths[2] + sd * L.A * (sw(ph + om * s) - sw(ph)) * g) * D2R, r = U[3] + push + (L.R * (sw(ph * 1.7 + 1 + om * s) - sw(ph * 1.7 + 1)) + .04 * Math.min(1.6, s)) * g; let X3 = (SKULL.ax * .95 + r) * Math.sin(th), Z3 = (SKULL.az * .95 + r) * Math.cos(th); if (ov) { const m = Math.abs(ov) * (thin && sd !== Math.sign(ov) ? .45 : .93) * ss(-.05, .8, s); const pl = OVER[i][sd === Math.sign(ov) ? 0 : 1] * (1 + .12 * s) + (L.over ? .055 : .02) * (Math.sin(ph * 2.3 + 5.2 * s) - Math.sin(ph * 2.3) * (1 - m)); if (stage === 3) { X3 = lerp(X3, Math.sign(ov) * (.4 + .04 * Math.min(2, s) + .87 * pl), m); Z3 = lerp(Z3, .16 - .5 * pl, m); } else { X3 = lerp(X3, Math.sign(ov) * (.4 + .05 * Math.min(2, s)) + .17 * J(sN + 40) + .06 * Math.sin(ph + om * s), m); Z3 = lerp(Z3, .16 + .1 * J(sN + 41), m); } } return X3 * Math.cos(yr) + Z3 * Math.sin(yr); }, lat0 = latAt(0);   // the S of a lock lives round her head in space: it turns with her
      let end = 0;   // sun, pillow: where the lock comes to rest: it leaves the head, bends over and lies down along her, most to one side (fall)
      if (flat) { const fall = o.fall ?? 1, base = sd * (Math.cos(yr) < 0 ? -1 : 1); if (!inFront) { const sx = Math.abs(sideS), cx = o.x + SKULL.z0 * sideS * k * Math.cos(roll * D2R); tgt = (270 + base * (18 + 88 * L.q) + J(sN + 9) * 8) * D2R; const right = Math.cos(tgt) + .55 * fall > 0; end = (mode === "pillow" ? (right ? 360 + lerp(66, 92, L.q) : 180 - lerp(66, 92, L.q)) : right ? 360 + lerp(38, 84, L.q) : 180 - lerp(34, 80, L.q)) * D2R; if (!right && end > tgt) end = tgt; if (right && end < tgt) end = tgt;
          if (fanUp) { tgt = (270 + base * (15 + 86 * L.q) + J(sN + 9) * 7) * D2R; end = tgt + base * (52 + 46 * L.q + 14 * J(sN + 15)) * D2R; }   // TOP: over the crown each lock keeps to its own side, runs up and bends outward: never across the parting
          p = [.2, .42, .64, .84, 1].map((f, j) => { const a = tgt + .16 * Math.sin(ph + j), R = f * (Math.abs(Math.sin(a - roll * D2R)) * SKULL.ay + (1 - Math.abs(Math.sin(a - roll * D2R))) * lerp(SKULL.ax, SKULL.az, sx)) * k; return [cx + Math.cos(a) * R, o.y + Math.sin(a) * R]; }); W = [.4, .6, .85, 1.0, 1.1]; c = p[4]; w = L.w * k * (fanUp ? (thin ? 1.1 : L.over ? .78 : .5) : 1.1); }
        else { tgt = ta; end = Math.atan2(Math.sin(ta), Math.cos(ta)); const e1 = (90 - base * lerp(38, 6, L.q)) * D2R; end = tgt + Math.atan2(Math.sin(e1 - tgt), Math.cos(e1 - tgt)); } }
      for (let j = 1; j <= n; j++) {
        const u = j / n, sl = l / n; let z;
        if (flat) { const a = lerp(tgt, end, inFront ? ss(-.05, .6, u) : mode === "pillow" ? ss(-.6, .3, u) : fanUp ? ss(-.05, .95, u) : ss(-.42, .52, u)) + (Math.sin(ph + u * lh * om * .8) - Math.sin(ph) * (1 - u)) * (mode === "pillow" ? .42 : fanUp ? .46 : .62) * ss(0, .4, u) + sway * .02 * Math.sin(t * .9 + ph); c = [c[0] + Math.cos(a) * sl, c[1] + Math.sin(a) * sl]; z = [c[0], c[1]]; }
        else if (lie) { const a = lerp(lerp(ta, dn, far * ss(.4, .8, L.q)), tgt, lerp(Math.min(1, u * 1.5 + .1), ss(.2, .9, u), far)) + (Math.sin(ph + u * lh * om * 1.05) - Math.sin(ph) * (1 - u)) * .72 * ss(0, .35, u) + sway * .02 * Math.sin(t * .9 + ph), side = Math.cos(tgt) > (yaw < 0 ? -.3 : .3) ? 0 : Math.PI, a2 = lerp(a, a + Math.atan2(Math.sin(side - a), Math.cos(side - a)), .92 * ss(ground - .34 * k, ground + .02 * k, c[1])); c = [c[0] + Math.cos(a2) * sl, c[1] + Math.sin(a2) * sl]; z = [c[0], c[1]]; }
        else {
          const g = ss(0, .3 + .25 / Math.max(1, len), u), dx = lerp(lerp(d[0], down[0], .6), 0, g), dy = lerp(lerp(d[1], down[1], .6), 1, g); c = [c[0] + dx * sl, c[1] + dy * sl]; z = [c[0] + (latAt(u * lh) - lat0) * k, c[1]];
          if (mode === "curtains") z[0] += sd * (L.q > .5 ? .14 : -.05) * (o.open ?? 1) * k * ss(0, .5, u);
        }
        if (!lie) { z[0] += sway * k * .035 * u * u * Math.sin(t * 1.05 + ph * .7 - u * 1.4) + (o.wind ?? 0) * k * u * u; const pa = pastAt(.05 + .25 * u + .05 * hash(sN + 30)); if (pa) { const g = Math.min(1, u * 1.15), dy2 = (((pa.yaw - yaw) % 360) + 540) % 360 - 180; z[0] += pa.x * g + Math.sin(clamp(dy2, -60, 60) * D2R) * Math.cos((ths[2] + yaw) * D2R) * .42 * k * g; z[1] += pa.y * g * .5; } }
        if (mode === "lie") { const G = ground - .1 * k, y = z[1] - G; if (y > 0) z[1] = G + .26 * k * (1 - Math.exp(-y / (.26 * k))); }   // it reaches the ground and runs out along it
        p.push(z); W.push((thin ? 1 - .5 * u : (1 - .25 * u) * (1 + .2 * Math.sin(ph * 2 + u * lh * om * .8))) * (1 - u ** (lh > 2 ? 5 : 2.6)) * (ov && stage === 3 ? lerp(1, OW[i][sd === Math.sign(ov) ? 0 : 1], Math.abs(ov) * ss(0, .5, u * lh)) : 1) + .02);
      }
    } else { p.push([p[4][0] + down[0] * k * .12, p[4][1] + down[1] * k * .12]); W.push(.1); }
    // the strand: her LEFT front lock is drawn once more, thinner, and slides over the cheek
    const dk = L.over ? clamp(-zM * 1.1, 0, .6) * (Math.abs(yaw) > 100 || lie ? .4 : 1) : 1, c = { base: mix(M.rhair, M.rhairD, dk), dark: mix(M.rhairD, E.ink, .12 + dk * .45), light: mix(M.rhairL, M.rhairD, dk * .9) };
    out.push({ z: zM + (thin ? .24 : L.over ? .16 + L.lay : -.2) - Math.abs(L.q - .5) * .001, front: inFront, svg: thin ? thinSvg(p, W.map((v) => v * w), c, lwv * .75, sN) : lockSvg(p, W.map((v) => v * w), c, k, lwv * lerp(.55, 1, face1) * (L.over ? 1 : .6), sN, simple || face1 < .4, !L.over) + (o.simpleTips || simple || !L.over || mode === "none" ? "" : wisp(p, W, w, c, k, lwv, sN)) });
    locks.push({ i, sd, q: L.q * sd, p, z: zM, front: inFront, mid: p[5] ?? p[4], tip: p[p.length - 1], w, big: L.over === 1, ws: W.map((v) => v * w) });
  });
  // the lock that loops over the edge of her jaw (key-I1), on the side that is turned to us
  if (!turf && mode !== "none" && k >= 130) for (const sd of [1, -1]) { const near = clamp(-sideS * sd, 0, 1), v = ss(.3, .75, near) * (1 - clamp((o.gapL ?? 0) * (sd > 0 ? 1 : 0))) * (sd > 0 ? 1 - (o.strand ?? 0) : 1); if (v < .03 || Math.abs(yaw) > 128) continue;
    const Z = (th, y, u) => P(surf(sd * th, y, u)), th = [112, 105, 99, 100, 111, 122], ys = [-.2, -.06, .08, .2, .31, .39], q = ys.map((y, i) => { const a = Z(lerp(114, th[i], v), y, i < 1 ? .0 : .035); return [a[0], a[1]]; }), L = locks.find((z) => z.i === 1 && z.sd === sd), g = q[5], G = L.p.slice(-4), ex = lie ? [lerp(g[0], G[1][0], .45), lerp(g[1], G[1][1], .45)] : [g[0] + (yaw < 0 ? 1 : -1) * .05 * k, g[1] + .22 * k], tp = lie ? [lerp(g[0], G[2][0], .9), lerp(g[1], G[2][1], .9)] : [g[0] + (yaw < 0 ? -1 : 1) * .03 * k + sway * .02 * k * Math.sin(t * 1.05), g[1] + .5 * k];
    const pp = [...q, ex, tp], ws = [.1, .5, .85, 1, 1, .95, .8, .05].map((z) => z * .085 * k * lerp(.4, 1, v)); const L0 = locks.find((z) => z.i === 0 && z.sd === sd); out.push({ z: L0.z + .1, front: true, svg: lockSvg(pp, ws, { base: M.rhair, dark: M.rhairD, light: M.rhairL }, k, lwv * .9, 7, 1) }); }
  out.sort((a, b) => a.z - b.z);
  // ---- woven in: roots, clods, leaves: they belong to a lock and turn with it
  const deco = turf ? 0 : o.deco ?? 1, DE = deco <= 0 ? [] : [[0, 1, .52, "root", .34], [1, -1, .36, "root", .42], [2, 1, .4, "clod", .05], [1, -1, .56, "clod", .042], [2, -1, .16, "leaf", 205], [4, 1, .44, "clod", .046], [3, 1, .22, "leaf", -28], [4, -1, .3, "root", .4], [3, 1, .5, "root", .36], [1, 1, .62, "root", .3], [3, -1, .6, "clod", .05], [0, -1, .74, "leaf", 118], [4, 1, .7, "root", .44], [3, -1, .8, "root", .34], [2, 1, .78, "clod", .04]].slice(0, k < 130 ? 4 : simple ? 9 : 15);   // lock, side, place along it
  let dF = "", dB = "";
  DE.forEach(([i, sd, j, what, v], n) => {
    const L = locks.find((q) => q.i === i && q.sd === sd); if (!L) return; const jj = Math.min(L.p.length - 2, 1 + Math.round(j * (L.p.length - 2))), a = L.p[jj], b = L.p[jj + 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); let s = "";
    if (what === "clod") s = clod([a[0] + J(n) * L.w * .2, a[1]], v * k, n * 7 + 2, k);
    else if (what === "leaf") s = leaf(a, .17 * k, v + roll * .5, k, n % 2);
    else { const l = v * k, sw = Math.sin(t * .9 + n) * .04 * sway, f = (u, c) => [a[0] + Math.cos(ang + c + sw) * l * u, a[1] + Math.sin(ang + c + sw) * l * u], g = n % 2 ? 1 : -1; s = rootPath([a, f(.28, .5 * g), f(.55, .22 * g), f(.8, .42 * g), f(1.05, .25 * g)], { k, w: .012, seed: n * 5 + 1, branch: 2 }); }
    if (L.front) dF += s; else if (L.z > -.25 || lie) dB += s;
  });
  let back = out.filter((q) => !q.front).map((q) => q.svg).join("") + dB, front = out.filter((q) => q.front).map((q) => q.svg).join("");
  if (turf) { back = turf.back; front = turf.front; }
  // ---- the parting's dark line, new hair at the root
  const pl = [.13, .06, -.03, -.15, -.27].map((Z) => P([0, partY(Z) - .012, Z])); const vis = pl.filter((q) => q[2] > -.2); if (vis.length > 2 && !turf) front += brush(vis, vis.map((_, i) => k * (i === 0 || i === vis.length - 1 ? .004 : .014)), E.ink);
  front += dF;
  let over = null, strandSvg = "";
  if ((o.strand ?? 0) > 0 && o.strandPts) { const S = o.strandPts, g = S[S.length - 1], bk = yaw < 0 ? 1 : -1, q = turf ? [[-.1 * bk, .16], [-.3 * bk, .27], [-.52 * bk, .28]] : lie ? [[.05, .2], [.02, .42], [.1, .62]] : [[.035 * bk, .2], [-.01 * bk, .46], [.05 * bk, .74], [.02 * bk, 1.0]], p = S.concat(q.map(([a, b], i) => [g[0] + a * k + .012 * k * (i + 1) * Math.sin(t * 1.05 - i * .5) * sway, g[1] + b * k])); strandSvg = lockSvg(p, [.3, .7, .95, 1, 1.08, .95, .82, .9, .6, .04].slice(0, p.length).map((v, i, r) => (i === r.length - 1 ? .04 : v) * .105 * k), { base: M.rhair, dark: M.rhairD, light: M.rhairL }, k, lwv * .9, 5, simple); over = S[3]; }   // the head gives the points: they ride on her cheek
  // ---- cold light on the outer edge
  let rim = ""; const rm = o.rim ? (typeof o.rim === "object" ? { a: 1, side: 1, ...o.rim } : { a: +o.rim || 1, side: 1 }) : null;
  if (rm && mode !== "none") {   // short pieces, each on the edge of the lock that is outermost there
    const sg = rm.side, up0 = o.y - .12 * k, key = ([x, y]) => y < up0 ? ["a" + Math.round(Math.atan2((x - o.x) * sg, up0 - y) / .22), Math.hypot(x - o.x, y - up0)] : ["y" + Math.round((y - up0) / (.17 * k)), (x - o.x) * sg], best = {}, E2 = [];
    for (const q of locks) { if (!q.big || !q.p) continue; const pr = wide(q.p, q.ws), e = q.p.map((_, i) => { const a = pr[0][i], b = pr[1][i]; return key(a)[1] > key(b)[1] ? a : b; }), f = []; for (let i = 0; i < e.length - 1; i++) for (const u of [0, .5]) f.push([lerp(e[i][0], e[i + 1][0], u), lerp(e[i][1], e[i + 1][1], u)]); E2.push([q, f]); for (const z of f) { const [b, v] = key(z); if (!(best[b]?.[0] >= v)) best[b] = [v, q]; } }
    for (const [q, f] of E2) { let run = []; const flush = () => { if (run.length > 2) rim += brush(run, run.map((_, i) => k * (.003 + .016 * Math.sin(Math.PI * i / (run.length - 1)))), rm.col ?? E.moonRim, rm.a); run = []; };
      f.forEach((z, i) => { const [b, v] = key(z), on = best[b][1] === q && v > best[b][0] - .05 * k && (z[1] > up0 ? v > .2 * k : (z[0] - o.x) * sg > -.24 * k); if (on && run.length < 7) run.push(z); else flush(); }); flush(); } }
  // the skull's own dark hair, behind the face
  const pr2 = yaw * D2R, rx = Math.hypot((SKULL.ax + .02) * Math.cos(pr2), (SKULL.az + .02) * Math.sin(pr2)), cx = SKULL.z0 * Math.sin(pr2), rr = roll * D2R, bot = .3, CP = [[0, -.49], [.38, -.44], [.74, -.3], [.96, -.06], [.9, .12], [.5, bot], [0, bot + .05], [-.5, bot], [-.9, .12], [-.96, -.06], [-.74, -.3], [-.38, -.44]].map(([a, y]) => { const x = (a * Math.sin(pr2) > 0 ? cx + a * lerp(rx, .33, Math.abs(Math.sin(pr2)) ** 2) : cx + a * rx); return [o.x + (x * Math.cos(rr) - y * Math.sin(rr)) * k, o.y + (x * Math.sin(rr) + y * Math.cos(rr)) * k]; });
  const cap = `<path d="${smooth(CP)}" fill="${mix(mix(M.rhairD, E.ink, .35), M.hole, clamp(o.gapL ?? 0))}" stroke="${E.ink}" stroke-width="${R1(lwv)}"/>`;
  // the mass behind the neck: what is seen between the locks
  if (!lie && mode !== "none") { const B = [0, 1, 2, 3, 4].map((i) => locks.filter((q) => q.i === 5 || q.i === 6 || q.i === 7).map((q) => q.p[Math.min(4 + i, q.p.length - 1)])), L0 = B.slice(0, 3).map((q) => q.reduce((a, b) => b[0] < a[0] ? b : a)), R0 = B.slice(0, 3).map((q) => q.reduce((a, b) => b[0] > a[0] ? b : a)); if (R0[0][0] - L0[0][0] > .2 * k) back = `<path d="${smooth([...L0, ...R0.slice().reverse()].map((q) => [q[0], q[1]]))}" fill="${mix(M.rhairD, E.ink, .55)}"/>` + back; }
  return { back, cap, front, strand: strandSvg, rim, at: { locks, over } };
}
function thinSvg(p, ws, c, lwv, seed) { const [A, B] = wide(p, ws); return `<path d="${smooth(A, false) + smooth(B.reverse(), false).replace("M", "L")}Z" fill="${hash(seed + 4) > .5 ? mix(c.base, c.light, .35) : mix(c.base, c.dark, .45)}" stroke="${E.ink}" stroke-width="${R1(lwv)}" stroke-linejoin="round"/>` + brush(off(p, ws, .32).filter((_, i) => i > 1 && i % 2 === 0), off(p, ws, .32).filter((_, i) => i > 1 && i % 2 === 0).map((_, i, q) => (i && i < q.length - 1 ? .22 : .05) * ws[3]), c.light, .9); }
function wisp(p, W, w, c, k, lwv, seed) {   // a thinner end that leaves the lock
  const N = p.length, i0 = Math.max(4, Math.floor(N * .5)), g = hash(seed + 7) > .5 ? 1 : -1, q = []; for (let i = i0; i < N; i++) { const u = (i - i0) / (N - 1 - i0), a = p[i - 1], b = p[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; q.push([p[i][0] - dy / l * g * w * (.0 + .95 * u), p[i][1] + dx / l * g * w * (.0 + .95 * u) - u * k * .05]); }
  const ws = q.map((_, i) => (i ? w * .46 * (1 - i / (q.length - .8)) : 0) + 1); const [A, B] = wide(q, ws), d = smooth(A, false) + smooth(B.reverse(), false).replace("M", "L") + "Z";
  return `<path d="${d}" fill="${c.base}" stroke="${E.ink}" stroke-width="${R1(lwv * .8)}" stroke-linejoin="round"/>` + brush(q.slice(0, -1), q.slice(0, -1).map(() => k * .008), c.light, .9);
}
