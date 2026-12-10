// The Kishi (Angola, Chokwe legend): the PROPS (builder D, 10 Dec 2026, prefix KP). Story props that carry cause and effect + the "love in every frame" detail.
// Painterly like the Adze props (hand-cut outline, flat tone patches, ink), copied geometry helpers, NEVER imports the Adze look.
// EVERY colour comes from LK.M (legend-kishi-look.mjs) after LK.mood(threat); LK.mix of two M keys is the only colour maths. Deterministic: hash seeds + t only.
//
// ============================== USAGE ==============================
// import * as KP from "./legend-kishi-props.mjs"; import * as LK from "./legend-kishi-look.mjs";   LK.resetIds(); LK.mood(th) FIRST in the frame.
// KP.prop(kind, x, y, k, st, t) -> svg string.  x, y = ORIGIN in screen px, k = px per cm (the set's px/cm at that point), +y down; local units cm, y up is NEGATIVE.
// st.seed (every kind) changes the hand-cut wobble.  st.lit = -1 | 1 (warm fire light on the left / right half, st.litA alpha .3) on stool, stool2, threeStones' stones, blackPot, pot,
//   smallPot, honeyGourd, henBasket, mortar.  st.sq (ground squash, plan-flat kinds) = how flat a circle lying on the ground looks (default per kind, .4-.55).
//   kind        origin (0, 0)                  size cm                        st (default)                                              where a hand holds it (local cm)
//   stool       bottom centre of the 3 feet    seat O30, h 24, zigzag rim     -                                                           seat rim (+-15, -24); sits: seat top (0, -24)
//   stool2      bottom centre                  log stool O26, h 22            -                                                           seat rim (+-13, -22)
//   threeStones centre of the 3 stones, ground stones 22x18x16 on r 20, ash r45 fire 0..1 (.6), still false (true: tongues frozen, t = 0), sq .4, ash true, sticks true  no hold; pot sits on the stones at (0, -16)
//   blackPot    bottom centre                  O36, h 30 (sooty)              glow 0..1 (0: warm fire light from below)                   rim (+-10, -29), belly (+-17, -14)
//   honeyGourd  bottom centre                  18 x 26 (bulb O18, neck O5)    honey 0..1 (0: amber drip at the plug), plug true         body (0, -9) (palm), neck pinch (0, -20); leaf plug top (0, -27)
//   henBasket   bottom centre of the base ring dome O60 x 45 (+ stone 6 on top) hens 0..3 (3), headYaw -1..1 | [a, b, c] (0), look [x, y] px (overrides headYaw: each hen turns toward it), stone true   rim (+-30, -8); stone top (0, -50)
//   hens: seat 3 hens inside (back, front-left, front-right); a hen's yaw: -1 = beak left in profile, 0 = to the camera, +1 = beak right in profile
//   hen         belly centre (the carried hen)  ~30 long x 38 tall + legs 12    pose "carried" (dangling legs) | "sit" (no legs), dir 1 | -1 (body faces right | left), headYaw -1..1 (.4), look [x, y] px, s 1 (scale), kind 0 | 1 | 2 (cream, rust, grey)   hold under the arm (0, -4); breast (dir*12, -12)
//   mortar      bottom centre                  O40 (rim) x 55, waist O26      grain true (millet in the hollow)                           rim (+-20, -55)
//   pestle      bottom (pounding) tip          150 long, O9 ends, O5.5 waist  rot 0 (deg, + clockwise about the origin), tip true         hands (0, -95) and (0, -125); top (0, -150)
//   pot         bottom centre of the belly     belly 50, h 55 (zigzag + dots) cover false (open mouth), dipper true (calabash dipper)       dipper handle (-6, -66); rim (+-13, -55)
//   smallPot    bottom centre                  28 x 32                        -                                                           rim (+-8, -32)
//   broom       bottom centre of the bristles  55 tall, tie 8                 -                                                           tie at (0, -36)
//   gourdHang   the peg tip the sling hangs on  gourd 18 x 26, hangs ~38 down  n 1..3 (1: more gourds at +-26, other drops), peg true      the gourd body (0, +22), neck (0, +10)
//   milletBundle the tie of the cord (rafter)  75 long: cord 12 up, bundle heads down  n 7 stalks, cord 12 (cm up)                        the tie (0, +12); heads end (0, +75)
//   grindStone  centre of the stone on ground  lower 55x35x14 (dished) + hand stone 24x9x7  handU -1..1 (0: slide of the hand stone), flour 0..1 (.6), grain true, sq .5   hand stone ends (+-10 + handU*8, -19)
//   winnow      bottom centre                  flat basket O60 x 8            grain 0..1 (.6 millet + flour), tilt 0 (deg about the origin), sq .4   rim (+-28, -7)
//   spindle     bottom tip of the stick        stick 30, whorl O4 clay at -9   rot 0, spin false (true: t wobbles the tilt), thread [dx, dy] cm (curve to [10, -26]), fluff true   stick above the whorl (0, -22)
//   bar         centre of the pole             O6 x 115 rough pole            rot 0 (deg, + clockwise: 0 = "across", 78 = "lean"), state "across" | "lean" (sets rot)   hands (+-25, 0); staples (+-50, 0)
//   beads       worn: the lowest bead of the U; onGround: centre of the spill; rolling: the start of the roll   14 glass beads O1.5, red + white
//               state "worn" (U 26 wide, drop 14, string up to (+-13, -14)) | "onGround" (broken string + scatter +-32 cm) | "rolling" u 0..1 (leader at u*to, trailing, streaks), to [dx, dy] px (default [0, -100*k*sq]), sq .45
//   lusona      centre of the 5 x 4 dot grid    80 x 60 (cell 16 x 15)         draw 0..1 (1, how much of the line is traced), sq .55    no hold
//   footprints  the nearest print               6 bare prints, 24 long, step 55 along the walk   n 6, step 55 (cm), dir "up" (toes screen-up, the default) | "down", sq .5, first "L" | "R" (L)    no hold
//   herbBundle  the tie (cord on the post)      ~34 long, 9 stems, dried grey-green, 2 wilted heads   -                                 the tie (0, 0)
//   wrap        the girl's torn sash tail (screen px, no ground squash: the board passes the points). origin (x, y) = the hip knot (stretched band, "torn") or the jaw point (hang)
//               size: band 0.31 hh wide (hh = 25.5 k px), tail 2.4 hh long; teal #2f8f8a + cream trim #e8dcc0 = the girl's stock sash (hipTail), colours fixed to the girl, not in LK.M
//               state "caught"  pin [px, py] (screen px): band stretched from the origin to the pin, sag .08 of its length, flutter on t | with hang true: the torn piece hangs from the origin
//                               (jagged lower end), len cm (24), sway on t | state "torn": u 0..1 = the rip over 0.4 s, origin = the knot at the rip (hold it fixed), pin = the jaw point, split .6
//                               (the girl's part origin -> split falls to st.floor (px y, default origin y + 130 px) and lies flat; the pinned part split -> pin swings down and hangs from the pin); u >= 1 = lying/hanging at rest
//                               `lie` true or only "girl": ONLY the girl's piece | only "pin": ONLY the pinned part (so the board can world-lock the one and screen-lock the other) | no hold (her hands never hold it)
// resetIds()  clip ids; deterministic.
// IN-HAND PROOF: not done for these props (no hand lib on this file); hold points above are the numbers a gripTarget needs.
// DETAILS OF LOVE (DESIGN-SETS 1): carved zigzag on the girl's stool rim; zigzag-carved gourd neck with leaf plug; the hen basket's flat stone; kaolin dots on the pots; a calabash dipper; the herb charm that did not work.
import * as LK from "./legend-kishi-look.mjs";
import { W, H, n, lerp, clamp, hash, mix, INK } from "./legend-kishi-look.mjs";
const M = LK.M;
let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `kp${p}${UID++}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const cut = (pts, seed, amp = 3, per = 70) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.max(-60, Math.min(...xs)), Math.max(-60, Math.min(...ys)), Math.min(W + 60, Math.max(...xs)), Math.min(H + 60, Math.max(...ys))]; };
const ell = (cx, cy, rx, ry, seed = 1, N = 16, amp = 0.06, rot = 0) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp), x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r, c = Math.cos(rot), s = Math.sin(rot); return [cx + x * c - y * s, cy + x * s + y * c]; });
const blobD = (pts) => LK.smoothPath(pts, true, 0.5);
const px = (k, u, min = 1.5) => Math.max(min, u * k);   // a stroke of u cm, never thinner than min px
const line = (pts, col, w, a = 1, cap = "round") => `<path d="${D(pts, false)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="${cap}" stroke-linejoin="round" opacity="${a}"/>`;
const taperPts = (a, b, w0, w1) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return [[a[0] + nx * w0 / 2, a[1] + ny * w0 / 2], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2], [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2]]; };
// a painted form: hand-cut outline, base fill, hard tone patches clipped inside, ink
function shape(pts, fill, tone, ln, seed, o = {}) {
  const q = o.raw ? pts : cut(pts, seed, o.amp ?? 3, o.per ?? 70), d = o.smooth ? blobD(q) : D(q), cid = uid("c");
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"${o.alpha != null ? ` opacity="${o.alpha}"` : ""}/><g clip-path="url(#${cid})"${o.alpha != null ? ` opacity="${o.alpha}"` : ""}>`;
  if (tone && o.np !== 0) s += LK.patches(bbox(q), [tone, fill], seed + 3, o.np ?? 3, o.pa ?? 0.6);
  s += o.in ?? "";
  s += "</g>";
  if (o.ink !== 0) s += LK.ink(d, o.ink ?? 3, seed, 0.25, ln);
  return s;
}
const mirror = (half) => [...half.slice().reverse().map(([a, b]) => [-a, b]), ...half];
// warm fire light on one half of an object (st.lit -1 left | 1 right), as a clipped patch inside shape(): box = local cm [x0, x1, y0, y1]
const litIn = (x, y, k, st, w, h0, h1) => !st.lit ? "" : `<ellipse cx="${n(x + st.lit * w * 0.95 * k)}" cy="${n(y - (h0 + h1) / 2 * k)}" rx="${n(w * 0.75 * k)}" ry="${n((h0 - h1) * 0.75 * k)}" fill="${M.yardLit}" opacity="${st.litA ?? 0.3}"/>`;
const flame = (cx, by, h, k, t, seed, cols = [M.fire, M.fireHot, M.fireCore], tilt = 0) => {   // nested teardrops, base (cx, by) px, height h px
  const sw = Math.sin(t * 9 + seed) * 0.06 + jit(Math.floor(t * 12) + seed, 0.03), tp = tilt + sw, w = h * 0.34;
  return cols.map((c, i) => { const hh = h * (1 - i * 0.34), ww = w * (1 - i * 0.36), by2 = by - i * h * 0.02, tx = cx + tp * hh;
    return `<path d="M${n(tx)},${n(by2 - hh)} C${n(cx + ww * 0.95)},${n(by2 - hh * 0.4)} ${n(cx + ww * 0.8)},${n(by2)} ${n(cx)},${n(by2)} C${n(cx - ww * 0.8)},${n(by2)} ${n(cx - ww * 0.95)},${n(by2 - hh * 0.4)} ${n(tx)},${n(by2 - hh)}Z" fill="${c}"/>`; }).join("");
};
const PR = {};
const gnd = (x, y, k, rx, ry, a = 0.45) => `<path d="${blobD(ell(x, y, rx * k, ry * k, 7, 14, 0.04))}" fill="${M.yardShadow}" opacity="${a}"/>`;   // contact shadow on the ground

// ---------------------------------------------------------------- stools
PR.stool = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), seed = st.seed ?? 11;
  let s = gnd(x, y, k, 20, 4.5);
  const leg = (a0, b0, a1, b1, sd, w0 = 5.5, w1 = 4) => shape(taperPts(P(a0, b0), P(a1, b1), w0 * k, w1 * k), M.wood, M.woodT, M.woodL, sd, { raw: true, ink: px(k, 0.3, 2), np: 1 });
  s += leg(-10, -22, -14, 0, seed + 1) + leg(10, -22, 14.5, 0, seed + 2);
  const band = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; band.push(P(Math.cos(a) * 15, -24 + Math.sin(a) * 4)); } for (let i = 10; i >= 0; i--) { const a = i / 10 * Math.PI; band.push(P(Math.cos(a) * 15, -19.6 + Math.sin(a) * 4)); }
  let zz = []; for (let i = -10; i <= 10; i++) { const a = (i / 10) * 1.25 + Math.PI / 2, cx = Math.cos(a) * 14.9; zz.push(P(-cx * (i < 0 ? 1 : 1) * 1, -21.6 + Math.sin(a) * 3.6 + (i % 2 ? -1.1 : 1.1))); }
  s += shape(band, M.wood, M.woodT, M.woodL, seed + 3, { raw: true, smooth: false, ink: px(k, 0.3, 2.5), in: litIn(x, y, k, st, 15, 24, 18) + line(zz, M.kaolin, px(k, 0.5, 1.4), 0.85) });
  s += leg(1, -19, 2, 2.5, seed + 4, 5.8, 4.4);
  s += shape(ell(x, y - 24 * k, 15 * k, 4 * k, seed + 5, 18, 0.015), M.wood, M.woodT, M.woodL, seed + 5, { raw: true, smooth: true, ink: px(k, 0.34, 2.5), np: 2, in: `<path d="${blobD(ell(x, y - 24 * k, 10 * k, 2.4 * k, seed + 6, 14, 0.02))}" fill="${M.woodL}" opacity=".25"/>` + litIn(x, y, k, st, 15, 28, 20) });
  return s;
};
PR.stool2 = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), seed = st.seed ?? 21;
  let inn = ""; for (let i = -5; i <= 5; i++) inn += line([P(i * 2.3 + jit(seed + i, 0.5), -21), P(i * 2.3 * 0.9 + jit(seed + i * 3, 0.8), -1)], M.woodL, px(k, 0.22, 1.2), 0.4);
  const half = [[13, -22], [12.2, -20], [10, -14], [9.4, -8], [11.5, -2], [12.5, 0]];
  let s = gnd(x, y, k, 16, 4);
  s += shape(PL(mirror(half)), M.wood, M.woodT, M.woodL, seed, { raw: true, smooth: true, ink: px(k, 0.32, 2.5), in: inn + litIn(x, y, k, st, 13, 22, 0) });
  s += `<path d="M${n(x - 3.5 * k)},${n(y)} Q${n(x)},${n(y - 4 * k)} ${n(x + 3.5 * k)},${n(y)}Z" fill="${M.woodL}" opacity=".7"/>`;
  s += shape(ell(x, y - 22 * k, 13 * k, 3.4 * k, seed + 1, 18, 0.015), M.wood, M.woodT, M.woodL, seed + 1, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), np: 2, in: `<path d="${blobD(ell(x, y - 21.8 * k, 9.5 * k, 2 * k, seed + 2, 14, 0.02))}" fill="${M.woodL}" opacity=".3"/>` });
  return s;
};

// ---------------------------------------------------------------- the cooking fire: three stones, ash ring, sticks, flame; the black pot
PR.threeStones = (x, y, k, st = {}) => {
  const sq = st.sq ?? 0.4, seed = st.seed ?? 31, fl = clamp(st.fire ?? 0.6), t = st.still ? 0 : (st.t ?? 0), G = (a, b) => [x + a * k, y + b * sq * k];
  let s = "";
  if (fl > 0) { const A = LK.alpha.fire(); s += LK.lightBlobs(x, y - 4 * k, [150 * k, 95 * k, 55 * k], M.firePool, [A, A * 1.3, A * 1.7].map((a) => a * fl * 1.1), seed + 9, sq + 0.25); }
  if (st.ash !== false) s += `<path d="${blobD(ell(x, y, 45 * k, 45 * sq * k, seed, 20, 0.07))}" fill="${M.stoneT}" opacity=".6"/><path d="${blobD(ell(x, y, 32 * k, 32 * sq * k, seed + 1, 18, 0.07))}" fill="${M.yardShadow}" opacity=".6"/>`;
  if (st.sticks !== false) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.35 + jit(seed + i, 0.2), l0 = 7, l1 = 26 + hash(seed + i * 3) * 10, p0 = G(Math.cos(a) * l0, Math.sin(a) * l0), p1 = G(Math.cos(a) * l1, Math.sin(a) * l1);
    s += shape(taperPts([p0[0], p0[1] - 2 * k], [p1[0], p1[1] - 2 * k], 2.8 * k, 3.6 * k), M.wood, M.woodT, M.woodL, seed + 20 + i, { raw: true, ink: px(k, 0.2, 1.6), np: 1 }) + (fl > 0 && l1 > 0 ? `<circle cx="${n(p0[0])}" cy="${n(p0[1] - 2 * k)}" r="${n(px(k, 1.4, 2))}" fill="${M.ember}" opacity="${n(0.9 * fl)}"/>` : ""); }
  const SP = [0, 1, 2].map((i) => { const a = Math.PI / 2 + i * Math.PI * 2 / 3 + 0.5; return [Math.cos(a) * 20, Math.sin(a) * 20]; }).sort((a, b) => a[1] - b[1]);
  if (fl > 0) { const base = G(0, 0), h = lerp(35, 50, fl) * k * fl; s += `<ellipse cx="${n(base[0])}" cy="${n(base[1] - k)}" rx="${n(9 * k)}" ry="${n(3 * k)}" fill="${M.ember}" opacity="${n(0.8 * fl)}"/>` + flame(base[0], base[1] - k, h, k, t, seed, [M.fire, M.fireHot, M.fireCore]); }
  SP.forEach(([a, b], i) => { const c = G(a, b), sd = seed + 40 + i, inward = Math.sign(-a) || 1;
    s += gnd(c[0], c[1], k, 14, 3.2, 0.4);
    s += shape(ell(c[0], c[1] - 8 * k, 11 * k, 8.5 * k, sd, 14, 0.07), M.stone, M.stoneT, M.stoneL, sd, { raw: true, smooth: true, ink: px(k, 0.34, 2.5), np: 2, in: litIn(c[0] - 0 * k, c[1], k, st, 11, 17, 0) + (fl > 0 ? `<ellipse cx="${n(c[0] + inward * 7 * k)}" cy="${n(c[1] - 8 * k)}" rx="${n(5 * k)}" ry="${n(7 * k)}" fill="${M.fireHot}" opacity="${n(0.4 * fl)}"/>` : "") });
    s += `<path d="${blobD(ell(c[0] - 1.5 * k, c[1] - 13.5 * k, 6.5 * k, 2.4 * k, sd + 3, 12, 0.05))}" fill="${M.stoneT}" opacity=".5"/>`; });
  return s;
};
PR.blackPot = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), seed = st.seed ?? 41, glow = clamp(st.glow ?? 0);
  const soot = mix(M.pot, INK, 0.58), sootT = mix(M.potT, INK, 0.5), sootL = mix(M.potL, INK, 0.5);
  const half = [[9.5, -30], [10.6, -28.4], [9, -26], [15.5, -21], [18, -12], [15.5, -4.5], [9.5, 0]];
  let inn = "", zp = []; for (let i = -7; i <= 7; i++) zp.push(P(i * 2.4, -20.5 + (i % 2 ? -1.5 : 1.5)));
  inn += line(zp, M.ochre, px(k, 0.5, 1.5), 0.55) + line(zp.map(([a, b]) => [a, b + 4.2 * k]), M.kaolin, px(k, 0.4, 1.4), 0.4);
  inn += `<path d="${D(PL([[-20, -4], [20, -4], [20, 1], [-20, 1]]))}" fill="${M.ember}" opacity="${n(0.25 * glow)}"/>` + litIn(x, y, k, st, 18, 28, 0);
  inn += `<path d="${blobD(ell(x - 6 * k, y - 16 * k, 3 * k, 9 * k, seed + 7, 10, 0.1))}" fill="${M.moon}" opacity=".07"/>`;
  let s = gnd(x, y, k, 18, 3.5);
  s += shape(PL(mirror(half)), soot, sootT, sootL, seed, { raw: true, smooth: true, ink: px(k, 0.34, 3), in: inn, pa: 0.55 });
  s += shape(ell(x, y - 29.6 * k, 10.2 * k, 2.6 * k, seed + 1, 18, 0.015), soot, sootT, sootL, seed + 1, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), np: 0 });
  s += `<path d="${blobD(ell(x, y - 29.4 * k, 8.2 * k, 1.8 * k, seed + 2, 14, 0.02))}" fill="${M.stoneL}"/>`;
  return s;
};

// ---------------------------------------------------------------- gourds
const gourdHalf = [[2.2, -26], [2.8, -23], [3.6, -19.5], [5.5, -16.5], [8, -13], [9, -8], [8, -3], [4.5, -0.4]];
const gourdBody = (x, y, k, seed, st = {}, down = 1) => {   // y = bottom of the bulb; down 1 = standing, -1 = hanging (neck up too; same, kept for the sling)
  const P = (a, b) => [x + a * k, y + b * k], zp = []; for (let i = -3; i <= 3; i++) zp.push(P(i * 1.05, -21.5 + (i % 2 ? -1.1 : 1.1)));
  let inn = line(zp, M.ochre, px(k, 0.38, 1.4), 0.9) + line(zp.map(([a, b]) => [a, b + 2.2 * k]), M.ochreL, px(k, 0.25, 1.2), 0.7);
  inn += `<path d="${blobD(ell(x - 3.2 * k, y - 9.5 * k, 1.8 * k, 4 * k, seed + 5, 10, 0.1, 0.2))}" fill="${mix(M.gourd, M.moon, 0.3)}" opacity=".5"/>` + litIn(x, y, k, st, 9, 26, 0);
  return shape(gourdHalf.length ? mirror(gourdHalf).map(([a, b]) => P(a, b)) : [], M.gourd, M.gourdT, M.gourdL, seed, { raw: true, smooth: true, ink: px(k, 0.28, 2.4), in: inn, pa: 0.5 });
};
PR.honeyGourd = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], seed = st.seed ?? 51; let s = gnd(x, y, k, 10, 2.4);
  s += gourdBody(x, y, k, seed, st);
  s += `<path d="M${n(x - 2.7 * k)},${n(y - 19 * k)} Q${n(x)},${n(y - 17.8 * k)} ${n(x + 3.3 * k)},${n(y - 19.2 * k)}" fill="none" stroke="${M.woodL}" stroke-width="${n(px(k, 0.4, 1.4))}"/>`;   // the cord round the neck
  if (st.plug !== false) s += shape([P(-2, -25.6), P(-2.6, -29.4), P(-0.6, -31.6), P(1.5, -29.8), P(2.9, -26.4)], M.leaf, M.leafT, M.leafL, seed + 2, { raw: true, ink: px(k, 0.2, 1.8), np: 1, in: line([P(0, -26), P(0, -30.6)], M.leafL, px(k, 0.2, 1), 0.6) });
  const hn = st.honey ?? 0; if (hn > 0) { const dc = mix(M.fireHot, M.gourd, 0.35); s += `<path d="M${n(x + 2.6 * k)},${n(y - 24.8 * k)} q${n(0.3 * k)},${n(3.6 * k * hn)} ${n(-0.1 * k)},${n(4.6 * k * hn)} q${n(-0.8 * k)},${n(-2 * k * hn)} ${n(-0.5 * k)},${n(-4.6 * k * hn)}Z" fill="${dc}" opacity=".9"/>`; }
  return s;
};
PR.gourdHang = (x, y, k, st = {}) => {
  const seed = st.seed ?? 61, N = clamp(Math.round(st.n ?? 1), 1, 3), spots = [[0, 8, 1], [-26, 16, 0.9], [26, 4, 0.95]].slice(0, N); let s = "";
  spots.forEach(([dx, drop, sc], i) => {
    const gx = x + dx * k, kk = k * sc, sd = seed + i * 13;
    if (st.peg !== false) s += shape(taperPts([gx - 3 * k, y - 0.5 * k], [gx + 1 * k, y + 0.2 * k], 3.2 * k, 2.4 * k), M.wood, M.woodT, M.woodL, sd, { raw: true, ink: px(k, 0.2, 1.6), np: 1 });
    const by = y + (drop + 26) * kk;   // bottom of the bulb; neck top at drop
    s += line([[gx, y + 1 * k], [gx, y + drop * kk + 1 * kk]], M.woodL, px(kk, 0.5, 1.6));
    s += gourdBody(gx, by, kk, sd + 1, st);
    for (let j = -2; j <= 2; j++) s += `<path d="M${n(gx)},${n(y + (drop + 1) * kk)} Q${n(gx + j * 5.5 * kk)},${n(by - 14 * kk)} ${n(gx + j * 2.2 * kk)},${n(by - 1.5 * kk)}" fill="none" stroke="${M.basket}" stroke-width="${n(px(kk, 0.35, 1.3))}" opacity=".8"/>`;
    for (const yy of [-17, -10]) s += `<path d="M${n(gx - 8.4 * kk)},${n(by + yy * kk)} Q${n(gx)},${n(by + (yy + 2) * kk)} ${n(gx + 8.4 * kk)},${n(by + yy * kk)}" fill="none" stroke="${M.basket}" stroke-width="${n(px(kk, 0.35, 1.3))}" opacity=".8"/>`;
  });
  return s;
};

// ---------------------------------------------------------------- the hens: a real hen, simple. screen yaw: -1 beak left in profile, 0 to the camera, +1 beak right in profile
const henCols = (kind) => kind === 1 ? { b: M.basket, t: M.basketT, l: M.basketL } : kind === 2 ? { b: mix(M.stone, M.kaolin, 0.5), t: M.stoneT, l: M.stoneL } : { b: mix(M.kaolin, M.gourd, 0.32), t: mix(M.gourdT, M.kaolin, 0.3), l: M.gourdL };
function hen(x, y, k, o = {}) {
  const dir = o.dir ?? 1, seed = o.seed ?? 71, sit = o.pose === "sit", C = henCols(o.kind ?? 0), P = (a, b) => [x + a * dir * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b));
  let yaw = clamp(o.yaw ?? 0.4, -1, 1); if (o.look) yaw = clamp((o.look[0] - (x + 8 * dir * k)) / (22 * k), -1, 1);
  yaw = clamp(yaw + 0.05 * Math.sin((o.t ?? 0) * 2 + seed), -1, 1);
  // FX-D item 10: BL = 32 cm. Always a profile head (one side eye); sg = the way the beak points on screen.
  const sg = yaw < 0 ? -1 : 1, car = !sit, hx = x + (8 * dir + yaw * 2.2) * k, hy = y - 33 * k, RED = "#c8402f", REDL = mix(RED, "#1c1216", 0.35);
  const H = (a, b) => [hx + a * sg * k, hy + b * k], HL = (arr) => arr.map(([a, b]) => H(a, b)), lp = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
  let s = sit ? gnd(x, y, k, 17, 3.2, 0.4) : "";
  // legs 0.28 BL = 9 cm: thigh, shin, foot with 3 toes forward + 1 back, never under 3 px
  const lw = px(k, 0.7, 3), leg = (a, b, c) => car ? line([P(a, -2), P(b, 3), P(c, 7.4)], M.gourd, lw) + [[3.4, 7.8], [3.0, 8.7], [1.6, 9.0], [-1.9, 8.4]].map(([u, v]) => line([P(c, 7.4), P(c + u, v)], M.gourd, px(k, 0.5, 3))).join("") : "";
  s += leg(-1, 1.5, 0.5) + leg(4, 6.5, 8);
  // tail: 6 separate feathers, 0.30 BL = 9.6 cm, fanned 35-70 degrees up, behind the body
  [70, 66, 60, 53, 45, 35].forEach((ang, i) => { const th = ang * Math.PI / 180, L = 9.6 - (i % 2) * 0.9, v = [-Math.cos(th), -Math.sin(th)], pp = [Math.sin(th), -Math.cos(th)], B = [-16, -20], M2 = [B[0] + v[0] * L * 0.5, B[1] + v[1] * L * 0.5];
    const f = [[B[0] + pp[0] * 0.5, B[1] + pp[1] * 0.5], [M2[0] + pp[0] * 1.3, M2[1] + pp[1] * 1.3], [B[0] + v[0] * L, B[1] + v[1] * L], [M2[0] - pp[0] * 1.3, M2[1] - pp[1] * 1.3], [B[0] - pp[0] * 0.5, B[1] - pp[1] * 0.5]];
    s += shape(PL(f), i % 2 ? C.t : C.b, C.t, C.l, seed + 20 + i, { raw: true, smooth: true, ink: px(k, 0.16, 1.2), np: 0, in: line([P(B[0] + v[0] * L * 0.3, B[1] + v[1] * L * 0.3), P(B[0] + v[0] * L * 0.9, B[1] + v[1] * L * 0.9)], C.l, px(k, 0.15, 0.8), 0.5) }); });
  const body = PL([[-12, 0], [-17, -7], [-19.5, -15], [-17.5, -22], [-12, -21.5], [-3, -22.5], [4.5, -24.5], [11, -21.5], [14.5, -16], [13.5, -8], [8, -1]]);
  let inn = ""; for (let i = 0; i < 8; i++) { const a = 8.4 + (i % 2) * 2.6, b = -19.5 + i * 1.5; inn += line([P(a, b), P(a + 1.5, b + 0.7)], C.l, px(k, 0.2, 1), 0.65); }   // 8 breast ticks
  s += shape(body, C.b, C.t, C.l, seed, { raw: true, smooth: true, ink: px(k, 0.3, 2.2), in: inn + litIn(x, y, k, { lit: o.lit, litA: 0.25 }, 17, 33, 0), pa: 0.5 });
  // wing: 3 rows of scallops (5 / 4 / 3)
  const wing = [[-10, -15.5], [-3, -19], [5, -16], [7, -10], [2, -6], [-6, -7], [-12, -10]];
  let sc = ""; [[5, 3.0, -15.2, -10], [4, 3.7, -11.8, -9.4], [3, 4.5, -8.6, -8.6]].forEach(([cnt, w, by, a0]) => { for (let i = 0; i < cnt; i++) { const a = a0 + i * w; sc += `<path d="M${n(P(a, by)[0])},${n(P(a, by)[1])} q${n(w / 2 * dir * k)},${n(2.2 * k)} ${n(w * dir * k)},0" fill="none" stroke="${C.l}" stroke-width="${n(px(k, 0.28, 1.1))}" stroke-linecap="round" opacity=".8"/>`; } });
  s += shape(PL(wing), C.t, C.l, C.l, seed + 1, { raw: true, smooth: true, ink: px(k, 0.2, 1.6), np: 0, in: sc });
  // comb (4 round lobes), then ONE outline for neck + head (neck 0.12 BL = 3.8 at the head, 0.22 = 7 at the shoulder; head wedge 5.4 x 4.2)
  [[-1.6, -2.0], [-0.5, -2.5], [0.6, -2.5], [1.6, -1.9]].forEach(([a, b]) => { const c = H(a, b); s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(0.85 * k)}" fill="${RED}" stroke="${REDL}" stroke-width="${n(px(k, 0.12, 0.8))}"/>`; });
  const B0 = P(4, -24.5), F0 = P(10.5, -22), Nb = H(-2.3, 1.8), Th = H(1.4, 2.3), mB = lp(B0, Nb, 0.5), mF = lp(F0, Th, 0.5);
  const open = [B0, mB, Nb, ...HL([[-2.5, -1.0], [-1.0, -2.1], [1.6, -1.5], [3.0, -0.5], [3.0, 0.7], [2.0, 1.5]]), Th, [mF[0] + 0.8 * dir * k, mF[1]], F0];
  let hk = ""; for (let i = 0; i < 6; i++) { const u = 0.12 + i * 0.14, c = lp(lp(B0, F0, 0.5), lp(Nb, Th, 0.5), u); hk += line([[c[0] + 0.5 * dir * k, c[1] - 0.6 * k], [c[0] - 0.7 * dir * k, c[1] + 1.2 * k]], C.l, px(k, 0.22, 1), 0.7); }   // 6 hackle strokes
  s += shape([P(3.2, -19), ...open, P(10, -17)], C.b, C.t, C.l, seed + 2, { raw: true, smooth: true, ink: 0, np: 2, pa: 0.45, in: hk });
  s += `<path d="${LK.smoothPath(open, false, 0.5)}" fill="none" stroke="${C.l}" stroke-width="${n(px(k, 0.28, 1.8))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bl = car ? 1.32 : 2.2;   // beak 0.07 BL, level, at the front (the carried hen is turned 3/4: 60 %)
  s += shape(HL([[2.9, -0.7], [3 + bl, 0.05], [2.9, 0.9]]), M.gourd, M.gourdT, M.gourdL, seed + 4, { raw: true, ink: px(k, 0.12, 1.2), np: 0 });
  [[1.9, 2.1], [1.0, 2.5]].forEach(([a, b]) => { const c = H(a, b); s += `<ellipse cx="${n(c[0])}" cy="${n(c[1] + 0.35 * k)}" rx="${n(0.5 * k)}" ry="${n(0.85 * k)}" fill="${RED}" stroke="${REDL}" stroke-width="${n(px(k, 0.1, 0.7))}"/>`; });   // 2 wattles
  const e = H(0.7, -0.4), er = px(k, 0.38, 1.4);   // ONE side eye r 0.012 BL, 1 px #d9a441 ring, no white
  s += `<circle cx="${n(e[0])}" cy="${n(e[1])}" r="${n(er + 0.5)}" fill="#1c1216" stroke="#d9a441" stroke-width="1"/>`;
  return s;
}
PR.hen = (x, y, k, st = {}) => hen(x, y, k * (st.s ?? 1), { ...st, pose: st.pose ?? "carried" });

// ---------------------------------------------------------------- the hen basket (domed open weave O60 x 45, flat stone on top) with 3 sitting hens seen through the weave
PR.henBasket = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], seed = st.seed ?? 81, nh = clamp(Math.round(st.hens ?? 3), 0, 3), t = st.t ?? 0;
  const half = [[30, -8], [29.5, -22], [24, -34], [13, -41], [0, -43.5]], wAt = (h) => { for (let i = 0; i < half.length - 1; i++) { const a = half[i], b = half[i + 1]; if (h <= a[1] && h >= b[1]) return lerp(a[0], b[0], (a[1] - h) / (a[1] - b[1])); } return 0; };
  let s = gnd(x, y, k, 33, 5);
  s += `<path d="${blobD(PL2(mirror(half).map(([a, b]) => [a, b]), P))}" fill="${M.yardShadow}" opacity=".85"/>`;
  const yaws = Array.isArray(st.headYaw) ? st.headYaw : [st.headYaw ?? 0, st.headYaw ?? 0, st.headYaw ?? 0], HS = [[1, -16, 0.46, 1, 2], [-12.5, -9, 0.55, 1, 0], [12.5, -9, 0.55, -1, 1]].slice(0, nh);
  HS.forEach(([hx, hy, sc, dir, kind], i) => { const o = { pose: "sit", dir, kind, seed: seed + 10 + i * 7, yaw: yaws[i] ?? 0, look: st.look, t, lit: st.lit }; s += hen(x + hx * k, y + (hy + 5 * sc) * k, k * sc, o); });
  // open weave: ribs meridians + hoops, thin so the hens read through
  for (let i = -5; i <= 5; i++) { const bx = i * 5.6; s += `<path d="M${n(x + bx * k)},${n(y - 8 * k)} Q${n(x + bx * 1.06 * k)},${n(y - 30 * k)} ${n(x + bx * 0.1 * k)},${n(y - 43.2 * k)}" fill="none" stroke="${M.basketL}" stroke-width="${n(px(k, 0.8, 1.6))}" opacity=".9"/><path d="M${n(x + bx * k)},${n(y - 8 * k)} Q${n(x + bx * 1.06 * k)},${n(y - 30 * k)} ${n(x + bx * 0.1 * k)},${n(y - 43.2 * k)}" fill="none" stroke="${M.basket}" stroke-width="${n(px(k, 0.45, 1))}"/>`; }
  for (const h of [-17, -26, -34, -40]) { const w = wAt(h) * 0.99; s += `<path d="M${n(x - w * k)},${n(y + h * k)} Q${n(x)},${n(y + (h + 3.2) * k)} ${n(x + w * k)},${n(y + h * k)}" fill="none" stroke="${M.basketL}" stroke-width="${n(px(k, 0.8, 1.6))}" opacity=".9"/><path d="M${n(x - w * k)},${n(y + h * k)} Q${n(x)},${n(y + (h + 3.2) * k)} ${n(x + w * k)},${n(y + h * k)}" fill="none" stroke="${M.basket}" stroke-width="${n(px(k, 0.45, 1))}"/>`; }
  s += shape(PL2([[-30, -9], [-30.4, 0.4], [-20, 1.6], [0, 2.4], [20, 1.6], [30.4, 0.4], [30, -9], [0, -6.4]], P), M.basket, M.basketT, M.basketL, seed + 2, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), in: [1, 3, 5].map((yy) => `<path d="M${n(x - 30 * k)},${n(y - (yy + 1) * k)} Q${n(x)},${n(y - (yy - 2) * k)} ${n(x + 30 * k)},${n(y - (yy + 1) * k)}" fill="none" stroke="${M.ochre}" stroke-width="${n(px(k, 0.35, 1.2))}" opacity=".6"/>`).join("") + litIn(x, y, k, st, 30, 10, 0) });
  if (st.stone !== false) s += shape(ell(x + 1 * k, y - 46.5 * k, 11 * k, 3.6 * k, seed + 3, 14, 0.06), M.stone, M.stoneT, M.stoneL, seed + 3, { raw: true, smooth: true, ink: px(k, 0.3, 2.2), np: 1 }) + `<path d="${blobD(ell(x + 1 * k, y - 44 * k, 10.4 * k, 2.2 * k, seed + 4, 12, 0.05))}" fill="${M.stoneT}" opacity=".9"/>`;
  return s;
};
function PL2(arr, P) { return arr.map(([a, b]) => P(a, b)); }

// ---------------------------------------------------------------- mortar + pestle
PR.mortar = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], seed = st.seed ?? 91, half = [[19.5, -55], [19.8, -52], [16, -45], [12.8, -30], [13.6, -16], [18, -5], [19, 0]];
  let inn = ""; for (let i = -6; i <= 6; i++) inn += line([P(i * 2.9 + jit(seed + i, 0.6), -53), P(i * 2.5 + jit(seed + i * 3, 1.2), -2)], M.woodL, px(k, 0.2, 1.1), 0.35);
  for (let i = 0; i < 5; i++) inn += line([P(-12 + i * 5 + jit(seed + i, 2), -40 + jit(seed + i * 5, 6)), P(-9 + i * 5 + jit(seed + i, 2), -38 + jit(seed + i * 5, 6))], M.woodT, px(k, 0.5, 1.4), 0.6);
  inn += litIn(x, y, k, st, 19, 55, 0);
  let s = gnd(x, y, k, 22, 4.2) + shape(PL2(mirror(half), P), M.wood, M.woodT, M.woodL, seed, { raw: true, smooth: true, ink: px(k, 0.34, 3), in: inn, pa: 0.5 });
  s += shape(ell(x, y - 55 * k, 19.8 * k, 4.4 * k, seed + 1, 20, 0.015), M.wood, M.woodT, M.woodL, seed + 1, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), np: 0 });
  s += `<path d="${blobD(ell(x, y - 55.4 * k, 16.4 * k, 3.2 * k, seed + 2, 18, 0.015))}" fill="${M.woodL}"/>`;
  if (st.grain !== false) for (let i = 0; i < 18; i++) s += `<circle cx="${n(x + jit(seed + i, 12) * k)}" cy="${n(y - 54.4 * k + jit(seed + i * 3, 1.6) * k)}" r="${n(px(k, 0.4, 1.2))}" fill="${M.milletHead}" opacity=".85"/>`;
  return s;
};
PR.pestle = (x, y, k, st = {}) => {
  const seed = st.seed ?? 101, P = (a, b) => [x + a * k, y + b * k], L = [[4.6, 0], [4.2, -12], [3.2, -30], [2.8, -75], [3, -110], [3.6, -138], [3.4, -150]];
  let inn = ""; for (let i = -2; i <= 2; i++) inn += line([P(i * 1.1, -4), P(i * 0.9 + jit(seed + i, 0.4), -146)], M.woodL, px(k, 0.2, 1), 0.3);
  const poly = [...L.map(([a, b]) => P(a, b)), ...L.slice().reverse().map(([a, b]) => P(-a, b))];
  return `<g transform="rotate(${n(st.rot ?? 0)} ${n(x)} ${n(y)})">` + shape(poly, M.wood, M.woodT, M.woodL, seed, { raw: true, ink: px(k, 0.3, 2.2), in: inn, np: 2 }) + (st.tip !== false ? `<path d="${blobD(ell(x, y - 1 * k, 4.6 * k, 1.2 * k, seed + 1, 10, 0.03))}" fill="${M.woodT}"/>` : "") + "</g>";
};

// ---------------------------------------------------------------- pots + broom (copied from the Adze set, Kishi keys)
PR.pot = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), seed = st.seed ?? 111, cx = (a) => x + a * k;
  const half = [[12, -55], [13, -53.4], [10, -50], [19, -42], [24.5, -30], [25, -22], [22, -10], [13.5, 0]];
  let inn = "", zz = (yy, amp, c, w = 1.1) => { const pts = []; for (let i = -6; i <= 6; i++) pts.push(P(i * 4.2, yy + (i % 2 ? -amp : amp))); return line(pts, c, px(k, w, 3)); };
  for (let r of [-45.5, -17.5]) for (let i = -6; i <= 6; i++) inn += `<circle cx="${n(cx(i * 4))}" cy="${n(y + r * k)}" r="${n(px(k, 0.85, 2))}" fill="${M.kaolin}"/>`;
  inn += zz(-34, 3.4, M.ochre) + zz(-27, 3.4, M.kaolin, 0.8) + `<path d="M${n(cx(-30))},${n(y - 40.5 * k)} H${n(cx(30))} M${n(cx(-30))},${n(y - 22 * k)} H${n(cx(30))} M${n(cx(-30))},${n(y - 12.5 * k)} H${n(cx(30))}" stroke="${M.potL}" stroke-width="${n(px(k, 0.5, 2))}" opacity=".7"/>`;
  inn += `<path d="${D(PL([[-30, -56], [-17, -56], [-22, 0], [-30, 0]]))}" fill="${M.potT}" opacity=".5"/>` + litIn(x, y, k, st, 25, 56, 0);
  let s = gnd(x, y, k, 24, 5) + shape(PL(mirror(half)), M.pot, M.potT, M.potL, seed, { raw: true, smooth: true, ink: px(k, 0.34, 3), in: inn, pa: 0.5 });
  if (st.cover) { let wv = ""; for (let i = -6; i <= 6; i++) wv += line([P(i * 2, -58.4), P(i * 2 + 1.2, -53)], i % 2 ? M.basketT : M.basketL, px(k, 0.28, 1.2), 0.7);
    s += shape(ell(x, y - 55.7 * k, 13.2 * k, 3.1 * k, seed + 1, 18, 0.02), M.basket, M.basketT, M.basketL, seed + 1, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), np: 2, in: wv }); }
  else s += shape(ell(x, y - 55 * k, 13 * k, 3 * k, seed + 1, 18, 0.015), M.pot, M.potT, M.potL, seed + 1, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), np: 0 }) + `<path d="${blobD(ell(x, y - 55 * k, 10.6 * k, 2.1 * k, seed + 2, 14, 0.02))}" fill="${M.potL}"/>`;
  if (st.dipper !== false) {   // calabash dipper: half gourd bowl + handle across the rim
    s += shape(taperPts(P(-3, -60.5), P(-8.6, -66.6), 2.2 * k, 1.1 * k), M.gourd, M.gourdT, M.gourdL, seed + 2, { raw: true, ink: px(k, 0.2, 2), np: 1 });
    s += shape(ell(x + 7.3 * k, y - 59.6 * k, 6.4 * k, 3.5 * k, seed + 3, 14, 0.03, -0.18), M.gourd, M.gourdT, M.gourdL, seed + 3, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), np: 2 });
    s += `<path d="${blobD(ell(x + 7.6 * k, y - 60.3 * k, 4.7 * k, 2 * k, seed + 4, 12, 0.03, -0.18))}" fill="${M.gourdL}" opacity=".75"/>`;
  }
  return s;
};
PR.smallPot = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), seed = st.seed ?? 121, half = [[8, -32], [8.6, -30.4], [6.4, -28], [12.5, -22], [14, -14], [11.5, -5], [8, 0]], cl = mix(M.pot, M.mud, 0.3), clT = mix(M.potT, M.mudT, 0.3);
  let inn = ""; for (let i = 0; i < 8; i++) inn += `<circle cx="${n(x + (-9.8 + i * 2.8) * k)}" cy="${n(y - 18 * k)}" r="${n(px(k, 0.5, 1.6))}" fill="${M.kaolin}"/>`;
  const zp = []; for (let i = -5; i <= 5; i++) zp.push(P(i * 2.7, -10 + (i % 2 ? -1.3 : 1.3)));
  inn += line(zp, M.ochre, px(k, 0.6, 2)) + litIn(x, y, k, st, 14, 32, 0);
  return gnd(x, y, k, 14, 3) + shape(PL(mirror(half)), cl, clT, M.potL, seed, { raw: true, smooth: true, ink: px(k, 0.3, 3), in: inn }) + `<path d="${blobD(ell(x, y - 31.6 * k, 7.8 * k, 1.8 * k, seed + 1, 14, 0.02))}" fill="${M.potL}"/>`;
};
PR.broom = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], seed = st.seed ?? 131; let s = "";
  for (let i = 0; i < 16; i++) { const u = i / 15 - 0.5, tx = u * 3.2 + jit(seed + i, 0.3), tt = u * 4.4 + jit(seed + i * 3, 0.3), bx = u * 15 + jit(seed + i * 5, 1.2), a = P(tx, -55 + hash(seed + i * 7) * 3), b = P(tt, -38), c = P(bx * 0.7, -17), d = P(bx, 0 - hash(seed + i * 9) * 1.2);
    const pd = `M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])} Q${n(c[0])},${n(c[1])} ${n(d[0])},${n(d[1])}`;
    s += `<path d="${pd}" fill="none" stroke="${M.basketL}" stroke-width="${n(px(k, 0.95, 3.4))}" stroke-linecap="round"/><path d="${pd}" fill="none" stroke="${i % 3 ? M.basket : M.basketT}" stroke-width="${n(px(k, 0.55, 1.8))}" stroke-linecap="round"/>`; }
  for (let b = 0; b < 3; b++) { const yy = -45 + b * 3.4, pd = `M${n(x - 3.3 * k)},${n(y + yy * k)} Q${n(x)},${n(y + (yy + 0.7) * k)} ${n(x + 3.3 * k)},${n(y + yy * k)}`; s += `<path d="${pd}" fill="none" stroke="${M.ochreL}" stroke-width="${n(px(k, 1.1, 4))}" stroke-linecap="round"/><path d="${pd}" fill="none" stroke="${M.ochre}" stroke-width="${n(px(k, 0.7, 2.4))}" stroke-linecap="round"/>`; }
  return s;
};

// ---------------------------------------------------------------- hung things: millet bundle, herb bundle
PR.milletBundle = (x, y, k, st = {}) => {
  const seed = st.seed ?? 141, N = st.n ?? 7, cord = st.cord ?? 12, P = (a, b) => [x + a * k, y + b * k], gl = mix(M.milletHead, M.kaolin, 0.4); let s = "";
  for (let i = 0; i < N; i++) { const u = N > 1 ? i / (N - 1) - 0.5 : 0, ex = u * 22 + jit(seed + i, 1.5), hy = 46 + hash(seed + i * 3) * 8, len = 20 + hash(seed + i * 5) * 8, droop = (u < 0 ? -1 : 1) * 15 * Math.PI / 180;   // FX-D item 15: tip drooping 15 degrees
    s += `<path d="M${n(x + u * 3 * k)},${n(y + 13 * k)} Q${n(x + u * 14 * k)},${n(y + 30 * k)} ${n(x + ex * k)},${n(y + hy * k)}" fill="none" stroke="${M.milletHeadL}" stroke-width="${n(px(k, 0.5, 1.4))}"/>`;
    const cs = Math.cos(droop), sn = Math.sin(droop), cy = hy + cs * len / 2, cx = ex - sn * len / 2, nd = 10 + Math.floor(hash(seed + i * 9) * 5);   // 10-14 grain dabs in 2 tones
    let gr = ""; for (let j = 0; j < nd; j++) { const t = (j + 0.5) / nd * 2 - 1, ay = t * len / 2 * 0.92, ax = ((j % 3) - 1) * 1.15 * (1 - t * t * 0.55), c = P(cx + ax * cs - ay * sn, cy + ax * sn + ay * cs);
      gr += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(px(k, 0.62, 1.3))}" fill="${j % 2 ? gl : M.milletHeadL}"/>`; }
    s += shape(ell(x + cx * k, y + cy * k, 2.4 * k, len / 2 * k, seed + i, 12, 0.07, droop), M.milletHead, M.milletHeadT, M.milletHeadL, seed + i, { raw: true, smooth: true, ink: px(k, 0.16, 1.4), np: 1, in: gr }); }
  for (let i = 0; i < 6; i++) { const ex = (i / 5 - 0.5) * 6; s += line([P(ex, 5 + hash(seed + i) * 6), P(ex * 1.2, 13)], M.milletHeadT, px(k, 0.5, 1.4)); }
  s += line([P(0, -cord), P(0, 5)], M.woodL, px(k, 0.5, 1.6));
  s += shape([P(-4.4, 11.4), P(4.4, 11.4), P(4.8, 14.6), P(-4.8, 14.6)], M.ochre, M.ochreT, M.ochreL, seed + 20, { raw: true, ink: px(k, 0.15, 1.2), np: 0 });
  return s;
};
// herbBundle: 28 x 14 cm, origin at the tie centre (stems from y -6 up top, to y 22); 2 ties in the top 30 %; paired 3 x 1.2 cm leaves pointing down cover the lower 70 %
PR.herbBundle = (x, y, k, st = {}) => {
  const seed = st.seed ?? 151, P = (a, b) => [x + a * k, y + b * k], hc = M.leaf, hc2 = mix(M.leaf, M.kaolin, 0.2), hcT = M.leafT, hcL = M.leafL, NS = 7; let s = "";
  const stems = Array.from({ length: NS }, (_, i) => { const u = i / (NS - 1) - 0.5; return { u, ex: u * 13 + jit(seed + i, 0.5), ey: 21 + hash(seed + i * 3) * 1.5 }; });
  for (const { u, ex, ey } of stems) s += `<path d="M${n(P(u * 3, -6)[0])},${n(P(u * 3, -6)[1])} Q${n(P(u * 8, 8)[0])},${n(P(u * 8, 8)[1])} ${n(P(ex, ey)[0])},${n(P(ex, ey)[1])}" fill="none" stroke="${hcT}" stroke-width="${n(px(k, 0.6, 1.5))}"/>`;
  stems.forEach(({ u, ex, ey }, i) => { for (let j = 0; j < 9; j++) { const yy = 3.4 + j * 2.1 + (i % 2) * 1.0; if (yy > ey) continue; const f = (yy + 6) / (ey + 6), bx = lerp(u * 3, ex, f) + u * 2 * Math.sin(f * 3);
    for (const sd of [-1, 1]) { const c = P(bx + sd * 0.9, yy + 0.7); s += `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(1.5 * k)}" ry="${n(0.6 * k)}" transform="rotate(${sd * 68} ${n(c[0])} ${n(c[1])})" fill="${(i + j + (sd > 0 ? 1 : 0)) % 2 ? hc : hc2}" stroke="${hcL}" stroke-width="${n(px(k, 0.1, 0.7))}"/>`; } } });
  for (let b = 0; b < 2; b++) { const yy = -3 + b * 2.4, pd = `M${n(x - 4.2 * k)},${n(y + yy * k)} Q${n(x)},${n(y + (yy + 1.1) * k)} ${n(x + 4.2 * k)},${n(y + yy * k)}`; s += `<path d="${pd}" fill="none" stroke="${M.woodL}" stroke-width="${n(px(k, 1.2, 3))}" stroke-linecap="round"/><path d="${pd}" fill="none" stroke="${M.basket}" stroke-width="${n(px(k, 0.7, 1.8))}" stroke-linecap="round"/>`; }
  return s;
};

// ---------------------------------------------------------------- grinding stone, winnowing basket, spindle, bar
PR.grindStone = (x, y, k, st = {}) => {
  const sq = st.sq ?? 0.5, seed = st.seed ?? 161, hu = clamp(st.handU ?? 0, -1, 1), fl = clamp(st.flour ?? 0.6), rx = 27.5, ry = 17.5 * sq;
  let s = gnd(x, y, k, 30, ry + 1.5, 0.45);
  const side = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; side.push([x + Math.cos(a) * rx * k, y - 14 * k + Math.sin(a) * ry * k]); } for (let i = 12; i >= 0; i--) { const a = i / 12 * Math.PI; side.push([x + Math.cos(a) * (rx - 1) * k, y + Math.sin(a) * (ry - 0.3) * k]); }
  s += shape(side, M.stone, M.stoneT, M.stoneL, seed, { raw: true, ink: px(k, 0.3, 2.5), in: litIn(x, y, k, st, 28, 14 + ry, 0) });
  s += shape(ell(x, y - 14 * k, rx * k, ry * k, seed + 1, 18, 0.04), M.stone, M.stoneT, M.stoneL, seed + 1, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), np: 2, in: `<path d="${blobD(ell(x, y - 13.4 * k, 22 * k, ry * 0.75 * k, seed + 2, 16, 0.04))}" fill="${M.stoneT}"/>` });
  if (fl > 0) s += `<path d="${blobD(ell(x - 8 * k, y - 13 * k, 14 * k * fl, ry * 0.5 * k, seed + 3, 12, 0.1))}" fill="${M.kaolin}" opacity="${n(0.85 * fl)}"/>`;
  if (st.grain !== false) for (let i = 0; i < 14; i++) s += `<circle cx="${n(x + (6 + hash(seed + i) * 16) * k)}" cy="${n(y - 14 * k + jit(seed + i * 3, ry * 0.6) * k)}" r="${n(px(k, 0.35, 1.2))}" fill="${M.milletHead}"/>`;
  const hx = x + hu * 8 * k, hy = y - 15.5 * k;
  s += shape([[hx - 12 * k, hy - 1.5 * k], [hx - 10 * k, hy - 7 * k], [hx + 10 * k, hy - 7.4 * k], [hx + 12 * k, hy - 1.5 * k], [hx + 10 * k, hy + 1.6 * k], [hx - 10 * k, hy + 1.4 * k]], M.stone, M.stoneT, M.stoneL, seed + 4, { raw: true, smooth: true, ink: px(k, 0.3, 2.2), np: 1 });
  s += shape(ell(hx, hy - 6 * k, 10 * k, 1.8 * k, seed + 5, 12, 0.04), M.stone, M.stoneT, M.stoneL, seed + 5, { raw: true, smooth: true, ink: px(k, 0.2, 1.6), np: 0 });
  return s;
};
PR.winnow = (x, y, k, st = {}) => {
  const sq = st.sq ?? 0.4, seed = st.seed ?? 171, gr = clamp(st.grain ?? 0.6), ry = 30 * sq; let s = `<g transform="rotate(${n(st.tilt ?? 0)} ${n(x)} ${n(y)})">`;
  s += gnd(x, y, k, 31, ry + 1);
  const side = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; side.push([x + Math.cos(a) * 30 * k, y - 8 * k + Math.sin(a) * ry * k]); } for (let i = 12; i >= 0; i--) { const a = i / 12 * Math.PI; side.push([x + Math.cos(a) * 24 * k, y + Math.sin(a) * ry * 0.8 * k]); }
  let inn = ""; for (let i = 0; i < 16; i++) { const a = Math.PI * (i + 0.5) / 16; inn += line([[x + Math.cos(a) * 28 * k, y - 7 * k + Math.sin(a) * ry * 0.95 * k], [x + Math.cos(a) * 25 * k, y - 1 * k + Math.sin(a) * ry * 0.8 * k]], M.basketL, px(k, 0.2, 1), 0.7); }
  s += shape(side, M.basket, M.basketT, M.basketL, seed, { raw: true, ink: px(k, 0.26, 2.2), in: inn + litIn(x, y, k, st, 30, 8 + ry, 0) });
  s += shape(ell(x, y - 8 * k, 30 * k, ry * k, seed + 1, 22, 0.015), M.basket, M.basketT, M.basketL, seed + 1, { raw: true, smooth: true, ink: px(k, 0.3, 2.2), np: 0 });
  s += `<path d="${blobD(ell(x, y - 7.6 * k, 27.4 * k, ry * 0.86 * k, seed + 2, 20, 0.015))}" fill="${M.basketT}"/>`;
  for (let r = 1; r <= 3; r++) s += `<path d="${blobD(ell(x, y - 7.6 * k, (27.4 - r * 6.5) * k, ry * 0.86 * (1 - r * 0.24) * k, seed + 3 + r, 18, 0.01))}" fill="none" stroke="${r % 2 ? M.ochre : M.basketL}" stroke-width="${n(px(k, 0.35, 1.2))}" opacity=".55"/>`;
  if (gr > 0) { s += `<path d="${blobD(ell(x + 3 * k, y - 8.4 * k, 17 * k * gr, ry * 0.55 * k * gr, seed + 9, 14, 0.12))}" fill="${M.milletHead}" opacity=".95"/><path d="${blobD(ell(x - 9 * k, y - 8.2 * k, 9 * k * gr, ry * 0.4 * k * gr, seed + 10, 12, 0.12))}" fill="${M.kaolin}" opacity=".9"/>`;
    for (let i = 0; i < 12; i++) s += `<circle cx="${n(x + jit(seed + i, 20) * k)}" cy="${n(y - 8 * k + jit(seed + i * 3, ry * 0.6) * k)}" r="${n(px(k, 0.3, 1))}" fill="${M.milletHeadT}"/>`; }
  return s + "</g>";
};
PR.spindle = (x, y, k, st = {}) => {
  const seed = st.seed ?? 181, rot = (st.rot ?? 0) + (st.spin ? 2 * Math.sin((st.t ?? 0) * 6) : 0), P = (a, b) => [x + a * k, y + b * k], th = st.thread ?? [10, -26]; let s = `<g transform="rotate(${n(rot)} ${n(x)} ${n(y)})">`;
  s += `<path d="M${n(x)},${n(y - 30 * k)} Q${n(x + th[0] * 0.2 * k)},${n(y + th[1] * 1.3 * k)} ${n(x + th[0] * k)},${n(y + (th[1] - 22) * k)}" fill="none" stroke="${M.kaolin}" stroke-width="${n(px(k, 0.18, 1.1))}" opacity=".9"/>`;
  s += shape(taperPts(P(0, 0.4), P(0, -31), 0.7 * k, 0.9 * k), M.wood, M.woodT, M.woodL, seed, { raw: true, ink: px(k, 0.15, 1.3), np: 0 });
  s += shape(ell(x, y - 15 * k, 1.5 * k, 6 * k, seed + 1, 10, 0.1), M.kaolin, M.kaolinT, M.kaolinL, seed + 1, { raw: true, smooth: true, ink: px(k, 0.1, 1), np: 0 });   // the wound cop
  s += shape(ell(x, y - 9 * k, 2.3 * k, 1.1 * k, seed + 2, 12, 0.03), M.pot, M.potT, M.potL, seed + 2, { raw: true, smooth: true, ink: px(k, 0.15, 1.4), np: 0 }) + `<path d="M${n(x - 2.3 * k)},${n(y - 9 * k)} q${n(2.3 * k)},${n(1.8 * k)} ${n(4.6 * k)},0" fill="none" stroke="${M.ochre}" stroke-width="${n(px(k, 0.2, 1))}"/>`;
  if (st.fluff !== false) s += `<path d="${blobD(ell(x, y - 31.6 * k, 2.2 * k, 1.6 * k, seed + 3, 10, 0.2))}" fill="${M.kaolin}"/>`;
  return s + "</g>";
};
PR.bar = (x, y, k, st = {}) => {
  const seed = st.seed ?? 191, rot = st.rot ?? (st.state === "lean" ? 78 : 0), L = 57.5; let inn = "";
  for (let i = -3; i <= 3; i++) inn += line([[x - 54 * k, y + i * 0.8 * k], [x + 54 * k, y + (i * 0.8 + jit(seed + i, 0.4)) * k]], M.woodL, px(k, 0.18, 1), 0.35);
  for (const [kx, kr] of [[-22, 1.6], [31, 1.3]]) inn += `<path d="${blobD(ell(x + kx * k, y + 0.4 * k, kr * k * 1.7, kr * k, seed + kx, 8, 0.1))}" fill="${M.woodL}" opacity=".6"/>`;
  inn += `<rect x="${n(x - L * k)}" y="${n(y - 3.2 * k)}" width="${n(115 * k)}" height="${n(1.4 * k)}" fill="${M.yardLit}" opacity="${st.lit ? 0.45 : 0.18}"/>`;
  const top = [], bot = []; for (let i = 0; i <= 10; i++) { const u = i / 10, w = 3 + 0.3 * Math.sin(u * 7 + seed) + (u < 0.06 || u > 0.94 ? -0.4 : 0); top.push([x + (-L + u * 115) * k, y - w * k]); bot.push([x + (-L + u * 115) * k, y + w * k]); }
  return `<g transform="rotate(${n(rot)} ${n(x)} ${n(y)})">` + shape([...top, [x + (L + 0.9) * k, y - 1 * k], [x + (L + 0.9) * k, y + 1.2 * k], ...bot.reverse(), [x - (L + 0.9) * k, y + 1.2 * k], [x - (L + 0.9) * k, y - 1 * k]], M.wood, M.woodT, M.woodL, seed, { raw: true, smooth: false, ink: px(k, 0.26, 2.2), in: inn }) + line([[x + (L - 4) * k, y - 3 * k], [x + L * k, y + 0.5 * k], [x + (L - 5) * k, y + 3 * k]], M.woodL, px(k, 0.2, 1.1), 0.7) + "</g>";
};

// ---------------------------------------------------------------- beads: 14 glass beads O1.5, red + white
const beadAt = (px0, py0, k, i, seed, a = 1, shadow = false) => {
  const col = i % 3 === 2 ? M.kaolin : M.ochre, r = Math.max(1.5, 0.78 * k);
  return (shadow ? `<ellipse cx="${n(px0 + 0.3 * r)}" cy="${n(py0 + 0.7 * r)}" rx="${n(r * 1.1)}" ry="${n(r * 0.5)}" fill="${M.yardShadow}" opacity=".6"/>` : "") + `<circle cx="${n(px0)}" cy="${n(py0)}" r="${n(r)}" fill="${col}" stroke="${INK}" stroke-width="${n(Math.max(0.6, r * 0.28))}" opacity="${a}"/><circle cx="${n(px0 - r * 0.3)}" cy="${n(py0 - r * 0.32)}" r="${n(Math.max(0.5, r * 0.28))}" fill="${M.moon}" opacity="${n(0.8 * a)}"/>`;
};
PR.beads = (x, y, k, st = {}) => {
  const state = st.state ?? "worn", seed = st.seed ?? 201, sq = st.sq ?? 0.45, N = st.count ?? 14; let s = "";
  if (state === "worn") {
    const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40 * 2 - 1; pts.push([x + u * 13 * k, y - 14 * u * u * k]); }
    s += line(pts, M.woodL, px(k, 0.22, 1.1));
    for (let i = 0; i < N; i++) { const u = (i + 0.5) / N * 2 - 1; s += beadAt(x + u * 12.4 * k, y - 14 * u * u * k - 0.2 * k, k, i, seed); }
  } else if (state === "rolling") {
    const u = clamp(st.u ?? 0), to = st.to ?? [0, -100 * k * sq], L = Math.hypot(to[0], to[1]) || 1, d = [to[0] / L, to[1] / L], nr = [-d[1], d[0]];
    for (let i = N - 1; i >= 0; i--) { const lag = i * (1.4 + 4.4 * u * (0.5 + hash(seed + i))) * k * sq, lead = Math.max(0, u * L - lag), side = jit(seed + i * 3, 3 + 7 * u) * k * sq;
      const bx = x + d[0] * lead + nr[0] * side, by = y + d[1] * lead + nr[1] * side, mv = lead > 0 && lead < L * 0.98 ? Math.min(6 * k * sq, 0.6 * lag + 2 * k) : 0;
      if (mv > 0.5) s += `<path d="M${n(bx)},${n(by)} L${n(bx - d[0] * mv)},${n(by - d[1] * mv)}" stroke="${i % 3 === 2 ? M.kaolin : M.ochre}" stroke-width="${n(Math.max(1.2, 0.9 * k))}" stroke-linecap="round" opacity=".35"/>`;
      s += beadAt(bx, by, k, i, seed, 1, true); }
  } else {   // onGround: a broken string curl + the beads scattered round it
    const cl = []; for (let i = 0; i <= 14; i++) { const u = i / 14; cl.push([x + (-10 + u * 22) * k, y + (Math.sin(u * 6 + seed) * 2.2 - u * 2) * sq * k]); }
    s += line(cl, M.woodL, px(k, 0.22, 1.1), 0.9);
    for (let i = 0; i < N; i++) { const onStr = i < 5, p = onStr ? cl[1 + i * 2] : [x + jit(seed + i * 5, 32) * k, y + jit(seed + i * 7, 14) * sq * k]; s += beadAt(p[0], p[1], k, i, seed, 1, true); }
  }
  return s;
};

// ---------------------------------------------------------------- lusona (sona): one line looping round a 5 x 4 dot grid, traced in the swept dust
const sonaPath = (() => {   // bounce a 45 degree line in a 5 x 4 box from (0.5, 0) (never meets a dot or a corner) until it is back at the start; then it is a closed loop
  const w = 5, h = 4, pts = [[0.5, 0]]; let px_ = 0.5, py_ = 0, dx = 1, dy = 1;
  for (let it = 0; it < 80; it++) { const tx = dx > 0 ? (w - px_) : px_, ty = dy > 0 ? (h - py_) : py_, tt = Math.min(tx, ty); px_ += dx * tt; py_ += dy * tt; pts.push([px_, py_]); if (Math.abs(tx - tt) < 1e-9) dx = -dx; if (Math.abs(ty - tt) < 1e-9) dy = -dy; if (Math.abs(px_ - 0.5) < 1e-9 && Math.abs(py_) < 1e-9 && it > 0) break; }
  return pts;
})();
PR.lusona = (x, y, k, st = {}) => {   // FX-D item 15: every corner rounded (radius 0.45 x dot pitch), line 3.5 cm, dots r 2.2 cm
  const sq = st.sq ?? 0.55, seed = st.seed ?? 211, dr = clamp(st.draw ?? 1), cw = 16, ch = 15, G = (a, b) => [x + (a - 2.5) * cw * k, y + (b - 2) * ch * k * sq];
  const V = sonaPath.slice(0, -1), nv = V.length, seg = [], pts = [];   // closed loop: vertex i -> i+1; start at the middle of the first leg
  const along = (p, q, d) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, f = Math.min(d, L * 0.48) / L; return [lerp(p[0], q[0], f), lerp(p[1], q[1], f)]; };
  pts.push(G(...[lerp(V[0][0], V[1][0], 0.5), lerp(V[0][1], V[1][1], 0.5)]));
  for (let i = 1; i <= nv; i++) { const p = V[i - 1], c = V[i % nv], q = V[(i + 1) % nv], a = along(c, p, 0.45), b = along(c, q, 0.45);
    pts.push(G(...a)); for (let u = 1; u < 8; u++) { const t = u / 8; pts.push(G((1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1])); } pts.push(G(...b)); }
  pts.push(pts[0]);
  let tot = 0; const cum = pts.map((p, i) => (tot += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0)), use = pts.filter((_, i) => cum[i] <= tot * dr + 1e-6);
  if (use.length < 2) use.push(pts[1]);
  let s = `<path d="${blobD(ell(x, y, 46 * k, 36 * sq * k, seed, 18, 0.05))}" fill="${M.yardLit}" opacity=".18"/>`;
  const d = "M" + use.map((p) => `${n(p[0])},${n(p[1])}`).join(" L"), lw = px(k, 3.5, 3), up = Math.max(0.8, 0.9 * k);
  s += `<path d="${d}" transform="translate(0 ${n(-up)})" fill="none" stroke="${M.yardLit}" stroke-width="${n(lw)}" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><path d="${d}" fill="none" stroke="${M.yardShadow}" stroke-width="${n(lw)}" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>`;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const c = G(i + 0.5, j + 0.5), r = px(k, 2.2, 3); s += `<ellipse cx="${n(c[0])}" cy="${n(c[1] + 0.4 * r)}" rx="${n(r)}" ry="${n(r * 0.6)}" fill="${M.yardLit}" opacity=".55"/><ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(r)}" ry="${n(r * 0.6)}" fill="${M.yardShadow}"/>`; }
  return s;
};

// ---------------------------------------------------------------- footprints: bare human prints, toes up the screen (his prints point TO the house)
PR.footprints = (x, y, k, st = {}) => {
  const sq = st.sq ?? 0.5, N = st.n ?? 6, step = st.step ?? 55, seed = st.seed ?? 221, up = st.dir !== "down", leftFirst = st.first !== "R"; let s = "";
  for (let i = N - 1; i >= 0; i--) {
    const left = (i % 2 === 0) === leftFirst, sgx = left ? -1 : 1, cx = x + sgx * 8 * k + jit(seed + i * 3, 1.2) * k, cy = y + (up ? -1 : 1) * i * step * sq * k, a = 0.9 - i * 0.05, fy = up ? 1 : -1;
    const Q = (u, v) => [cx + u * sgx * k, cy + v * fy * sq * k];   // u: toward the inside (big toe), v: toward the toes (+ = forward)
    const heel = ell(...Q(0.2, -1.5), 3.4 * k, 4.6 * k * sq, seed + i, 10, 0.05), arch = ell(...Q(0.3, -9), 3 * k, 6.8 * k * sq, seed + i + 1, 10, 0.05), ball = ell(...Q(0, -16.5), 4.3 * k, 3.8 * k * sq, seed + i + 2, 10, 0.05);
    const fix = (e) => e.map(([a, b]) => [a, b]);
    const g = (fn) => [heel, arch, ball].map((e) => `<path d="${blobD(fix(e))}" ${fn}/>`).join("");
    const toes = [[-2.5, -22, 1.7], [-0.4, -22.6, 1.2], [1.3, -21.8, 1.05], [2.7, -20.6, 0.95], [3.8, -19.4, 0.8]].map(([u, v, r]) => [u, -Math.abs(v), r]).map(([u, v, r]) => { const c = Q(u * 1, v), rr = r * k; return [c[0], c[1], rr]; });
    const gy = Math.max(0.6, 0.5 * k * sq);
    s += `<g opacity="${n(a)}"><g transform="translate(0 ${n(gy)})">${g(`fill="${M.yardLit}" opacity=".5"`)}${toes.map(([a_, b_, r_]) => `<ellipse cx="${n(a_)}" cy="${n(b_)}" rx="${n(r_)}" ry="${n(r_ * Math.max(0.6, sq))}" fill="${M.yardLit}" opacity=".5"/>`).join("")}</g>${g(`fill="${M.yardShadow}"`)}${toes.map(([a_, b_, r_]) => `<ellipse cx="${n(a_)}" cy="${n(b_)}" rx="${n(r_)}" ry="${n(r_ * Math.max(0.6, sq))}" fill="${M.yardShadow}"/>`).join("")}</g>`;
  }
  return s;
};

// ---------------------------------------------------------------- wrap: the girl's torn sash tail (SPEC-DECISIONS Part 3 item 3). Screen px; colours = the girl's stock sash (people lib), not LK.M.
const WRAP = { cloth: "#2f8f8a", shade: "#216b6c", cream: "#e8dcc0" };
const wrapBand = (pts, hw, seed, o = {}) => {   // a cloth band along the centre line pts (px), half width hw; o.jag0 / o.jag1 = torn start / end; cream trim on the right edge
  const N = pts.length, nr = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [-ty / l, tx / l, tx / l, ty / l]; };
  const Ls = [], Rs = []; for (let i = 0; i < N; i++) { const [nx, ny] = nr(i), w = hw * (o.taper ? lerp(1, o.taper, i / (N - 1)) : 1); Ls.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); Rs.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); }
  const zig = (a, b, e, j) => { if (!j) return []; const h = Math.hypot(b[0] - a[0], b[1] - a[1]); return [[0.25, 0.8], [0.5, 0.1], [0.75, 1.0]].map(([f, m], q) => [lerp(a[0], b[0], f) + e[0] * h * 0.35 * m * (0.8 + 0.4 * hash(seed + q)), lerp(a[1], b[1], f) + e[1] * h * 0.35 * m * (0.8 + 0.4 * hash(seed + q))]); };
  const e1 = nr(N - 1).slice(2), e0 = nr(0).slice(2).map((v) => -v);
  const poly = [...Ls, ...zig(Ls[N - 1], Rs[N - 1], e1, o.jag1), ...Rs.slice().reverse(), ...zig(Rs[0], Ls[0], e0, o.jag0)];
  const bw = Math.min(hw * 0.75, hw * 0.78), trim = Rs.map((p, i) => { const [nx, ny] = nr(i), w = hw * (o.taper ? lerp(1, o.taper, i / (N - 1)) : 1); return [p[0] + nx * Math.min(bw, w * 0.78), p[1] + ny * Math.min(bw, w * 0.78)]; });
  const lw = Math.max(1, hw * 0.12);
  return `<path d="${D(poly)}" fill="${WRAP.cloth}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"/>`
    + `<path d="${D([...Rs, ...trim.slice().reverse()])}" fill="${WRAP.cream}"/>`
    + `<path d="${D(pts, false)}" fill="none" stroke="${WRAP.shade}" stroke-width="${n(lw * 0.9)}" opacity=".55" stroke-linecap="round"/>`
    + `<path d="${D(poly)}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round" opacity=".9"/>`;
};
// quadratic curve a -> b with a sideways bulge (px) and N samples
const wrapCurve = (a, b, bulge, N = 9) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, c = [(a[0] + b[0]) / 2 + nx * bulge, (a[1] + b[1]) / 2 + ny * bulge];
  return Array.from({ length: N }, (_, i) => { const t = i / (N - 1), u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; }); };
PR.wrap = (x, y, k, st = {}) => {
  const hh = 25.5 * k, hw = 0.155 * hh, t = st.t ?? 0, seed = st.seed ?? 311, state = st.state ?? "caught", ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
  const O = [x, y];
  if (state === "caught" && st.hang) {   // the torn piece hanging from the jaws
    const len = (st.len ?? 24) * k, N = 9, pts = Array.from({ length: N }, (_, i) => { const s = i / (N - 1); return [x + 0.09 * len * Math.sin(t * 5 + s * 2.2) * s * s + 0.04 * len * s, y + len * s]; });
    return wrapBand(pts, hw, seed, { jag1: true, taper: 0.9 });
  }
  if (state === "caught") {
    const P = st.pin ?? [x - 200, y - 50], l = Math.hypot(P[0] - x, P[1] - y);
    return wrapBand(wrapCurve(O, P, 0.08 * l + 0.012 * l * Math.sin(t * 9), 10), hw * 0.92, seed, {});
  }
  // torn
  const u = clamp(st.u ?? 0), P = st.pin ?? [x - 200, y - 50], sp = st.split ?? 0.6, M0 = [lerp(x, P[0], sp), lerp(y, P[1], sp)], e = ease(u);
  const floor = st.floor ?? y + 130 * k / 1.3;
  // the girl's part: origin -> split; it falls: its centre drops to the floor, the line turns flat (width squashed, lying)
  const c0 = [(x + M0[0]) / 2, (y + M0[1]) / 2], Lg = Math.hypot(M0[0] - x, M0[1] - y), a0 = Math.atan2(M0[1] - y, M0[0] - x);
  let s = "";
  if (st.only !== "pin") {
    const af = Math.cos(a0) < 0 ? Math.PI : 0, aa = a0 + (((af - a0 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) * e;   // turn toward horizontal
    const cx = lerp(c0[0], c0[0] - 0.08 * Lg, e), cy = lerp(c0[1], floor, e * e), sq = lerp(1, 0.45, e), half = Lg / 2 * lerp(1, 0.92, e);
    const pts = Array.from({ length: 9 }, (_, i) => { const f = (i / 8 - 0.5) * 2 * half, w = Math.sin(i * 1.3 + 0.5) * 0.05 * Lg * e; return [cx + Math.cos(aa) * f - Math.sin(aa) * w, cy + (Math.sin(aa) * f + Math.cos(aa) * w) * sq]; });
    s += wrapBand(pts, hw * lerp(1, 0.8, e), seed + 5, { jag1: true, taper: 1 });
  }
  if (!st.lie && st.only !== "girl") {   // the pinned part: split -> pin; its free (torn) end swings down about the pin and hangs
    const Lp = Math.hypot(P[0] - M0[0], P[1] - M0[1]), a1 = Math.atan2(M0[1] - P[1], M0[0] - P[0]), down = Math.PI / 2;
    const d = ((down - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI, over = e + 0.12 * Math.sin(Math.PI * clamp(u * 1.25)) , ang = a1 + d * over;
    const N = 9, pts = Array.from({ length: N }, (_, i) => { const f = i / (N - 1), sw = 0.07 * Lp * Math.sin(t * 6 + f * 2.5) * f * f * clamp(u * 3); return [P[0] + Math.cos(ang) * Lp * f + sw, P[1] + Math.sin(ang) * Lp * f]; });
    s += wrapBand(pts.slice().reverse(), hw * 0.92, seed + 9, { jag0: true, taper: 1 });
  }
  return s;
};

export const prop = (kind, x, y, k, st = {}, t = 0) => { if (!PR[kind]) throw new Error(`kishi props: no kind "${kind}" (have: ${Object.keys(PR).join(", ")})`); return PR[kind](x, y, k, { t, ...st }); };
export const PROP_KINDS = Object.keys(PR);
