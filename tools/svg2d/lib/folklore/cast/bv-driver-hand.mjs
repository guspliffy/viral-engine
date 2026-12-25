// The driver's hand. Usage: bv-driver.mjs header. Four very long, thin, smooth fingers + thumb, one soft bend too many, blunt bluish tips; no nails, no knuckles.
import * as BV from "../../legend-bv-look.mjs";
import { logHand, logArm } from "../../limbs.mjs";
import { sp, fill, inkP, brush, tube, list, between, f1 } from "./bv-driver-kit.mjs";
const { mix, clamp, lerp, hash } = BV, RAD = Math.PI / 180;
// ---- the skeleton: everything in hand lengths (wrist -> middle fingertip = 1); +x = where the fingers point, +y = the thumb's side.
// (REACH: the palm is short, the fingers get the rest.)   a finger: [base x, base y, base angle, length, three bends (deg)]   order: index, middle, ring, little, thumb.   cs = which way it rolls in
const FREE = {
  hang:   { cs: -1, palm: [0.35, 0.106], f: [[0.32, 0.075, 5, 0.62, 5, -9, -10], [0.35, 0.024, 0, 0.66, 4, -9, -12], [0.34, -0.03, -5, 0.62, 2, -10, -14], [0.29, -0.08, -13, 0.52, 0, -12, -16], [0.12, 0.066, 25, 0.44, -8, -12, -10]] },
  reach:  { cs: -1, palm: [0.35, 0.115], f: [[0.32, 0.082, 21, 0.62, -9, 4, 13], [0.35, 0.027, 4, 0.67, -7, 5, 12], [0.34, -0.032, -13, 0.63, -5, 6, 13], [0.28, -0.088, -34, 0.55, 2, 9, 15], [0.12, 0.07, 58, 0.47, -14, -16, -4]] },
  still:  { cs: 1, palm: [0.35, 0.118], f: [[0.31, 0.084, -4, 0.62, 13, 20, 24], [0.35, 0.028, -20, 0.67, 15, 21, 26], [0.34, -0.032, -34, 0.64, 16, 24, 27], [0.28, -0.09, -51, 0.55, 17, 25, 30], [0.12, 0.07, 46, 0.46, -5, -15, -22]] },
  unroll: { cs: -1, palm: [0.35, 0.112], f: [[0.32, 0.08, 9, 0.62, -5, 9, -14], [0.35, 0.026, 1, 0.67, -6, 9, -14], [0.34, -0.03, -8, 0.63, -7, 8, -15], [0.29, -0.084, -19, 0.54, -8, 8, -16], [0.12, 0.066, 38, 0.44, -10, -12, -8]] },
  feel:   { cs: 1, palm: [0.35, 0.11], f: [[0.32, 0.08, 6, 0.62, 8, 12, 15], [0.35, 0.026, -3, 0.66, 12, 18, 20], [0.34, -0.03, -12, 0.62, 16, 24, 26], [0.29, -0.084, -22, 0.53, 20, 30, 30], [0.12, 0.066, 34, 0.44, -4, -10, -14]] },
  tap:    { cs: 1, palm: [0.35, 0.108], f: [[0.32, 0.08, 0, 0.63, 6, 12, 26], [0.35, 0.026, -8, 0.66, 28, 46, 40], [0.34, -0.03, -14, 0.62, 36, 60, 48], [0.29, -0.084, -22, 0.53, 40, 66, 52], [0.12, 0.066, 30, 0.42, 4, 4, 8]] },
  pinch:  { cs: 1, palm: [0.35, 0.108], pinch: true, f: [[0.32, 0.08, -8, 0.62, 16, 30, 26], [0.35, 0.026, -24, 0.66, 14, 24, 28], [0.34, -0.03, -36, 0.62, 16, 26, 30], [0.29, -0.084, -50, 0.53, 18, 28, 32], [0.12, 0.07, 42, 0.5, -10, -16, -14]] },
  push:   { cs: 1, palm: [0.35, 0.108], f: [[0.32, 0.08, 5, 0.63, -4, 6, 10], [0.35, 0.026, -3, 0.66, -4, 6, 12], [0.34, -0.03, -8, 0.56, 50, 84, 60], [0.29, -0.084, -14, 0.48, 56, 90, 64], [0.12, 0.066, 34, 0.4, -10, 10, 20]] },
  trail:  { cs: 1, palm: [0.35, 0.09], f: [[0.32, 0.06, 6, 0.62, -6, -7, -8], [0.35, 0.02, 1, 0.67, -5, -8, -9], [0.34, -0.024, -4, 0.63, -5, -8, -10], [0.3, -0.064, -10, 0.54, -4, -8, -12], [0.12, 0.055, 20, 0.42, -8, -10, -6]] },
};
FREE.tapGlass = FREE.tap;
const NP = 12, HB = 0.0345, HT = 0.0195, PX = 0.86, REACH = [1.08, 1.1, 1.05, 1.02, 1.06];   // PX: how short the palm is
const sm = (a, b, x) => { const q = clamp((x - a) / (b - a)); return q * q * (3 - 2 * q); };
// a chain in units of L from its base: angle bends softly at three places, curl rolls it in like a fern
function chain(x0, y0, a, len, b, curl, cs, n = NP) {
  const p = [[x0, y0]], ds = len * (1 - 0.1 * curl) / n; let x = x0, y = y0;
  for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, th = (a + b[0] * sm(0.12, 0.42, s) + b[1] * sm(0.42, 0.7, s) + b[2] * sm(0.7, 0.96, s) + cs * curl * 300 * Math.pow(s, 1.35)) * RAD; x += Math.cos(th) * ds; y += Math.sin(th) * ds; p.push([x, y]); }
  return p;
}
const halfs = (n, w0 = HB, w1 = HT) => Array.from({ length: n + 1 }, (_, i) => { const s = i / n; return lerp(w0, w1, Math.pow(s, 0.8)) + w0 * 0.1 * Math.exp(-((s / 0.16) ** 2)) + 0.003 * (Math.exp(-(((s - 0.36) / 0.09) ** 2)) + 0.8 * Math.exp(-(((s - 0.66) / 0.08) ** 2))); });
// move a finger so that its tip meets a point (about its base; the scale stays near 1)
function aim(c, to) { const [bx, by] = c[0], e = c[c.length - 1], a = Math.atan2(to[1] - by, to[0] - bx) - Math.atan2(e[1] - by, e[0] - bx), k = Math.hypot(to[0] - bx, to[1] - by) / Math.hypot(e[0] - bx, e[1] - by), C = Math.cos(a) * k, S = Math.sin(a) * k; return c.map(([x, y]) => [bx + (x - bx) * C - (y - by) * S, by + (x - bx) * S + (y - by) * C]); }
const tone = (dark) => { const M = BV.M, D = (c) => dark > 0 ? mix(c, M.hole, dark) : c; return { b: D(M.wax), l: D(M.waxL), d: D(M.waxD), dd: D(M.waxDD), tip: D(mix(M.wax, M.waxB, 0.6)), tipD: D(mix(M.waxD, M.waxB, 0.42)), rim: D(BV.E.ice) }; };
// ---- one finger, one piece: thick root, long, thinner and thinner, blunt. The ink is a slightly fatter shape under it that starts as nothing at the root, the shadow grows out of the hand's tone: no line where it begins.
// open: it grows out of a hand; full = the edge (-1 | 1) that carries the hand's outer line on; night = 0..1 how far (part of its length) the root is still in the black
export function finger(c, h, { light = [-0.6, -0.8], ink = 4, dark = 0, seed = 1, open = true, tip = true, lod = 0, full = 0, night = 0, nightW = 2.4, hump = false, plain = false } = {}) {
  const T = tube(c, h, light), N = T.N, C = tone(dark), e = c[N - 1], p = c[N - 2], dl = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, ux = (e[0] - p[0]) / dl, uy = (e[1] - p[1]) / dl, he = h[N - 1];
  const capOf = (g) => (tip ? [-66, -34, 0, 34, 66] : [-50, 50]).map((d) => { const a = d * RAD, v = Math.sin(a), q = T.at(N - 1, v * (1 + g / he)); return [q[0] + ux * (he * (tip ? 1.12 : 0.4) + g) * Math.cos(a), q[1] + uy * (he * (tip ? 1.12 : 0.4) + g) * Math.cos(a)]; }), capP = capOf(0), nc = capP.length >> 1;
  const rp = (i, a = 0, b = 0.3) => open ? sm(a, b, i / (N - 1)) : 1, rc = (g) => hump ? [66, 30, -30, -66].map((q) => { const a = q * RAD, z = T.at(0, Math.sin(a) * (1 + g / h[0])), z1 = T.at(1, Math.sin(a)), z0 = T.at(0, Math.sin(a)), l = Math.hypot(z1[0] - z0[0], z1[1] - z0[1]) || 1, f = (h[0] * 0.8 + g) * Math.cos(a) / l; return [z[0] - (z1[0] - z0[0]) * f, z[1] - (z1[1] - z0[1]) * f]; }) : [], O = [...T.edge(-1), ...capP, ...T.edge(1).reverse(), ...rc(0)], d = sp(O, true, 0.95);
  const iw = (i, v) => ink * (v === full ? rp(i, 0, 0.16) : rp(i, 0.04, 0.3)) * (0.95 + 0.16 * Math.sin(seed * 3 + i * 0.9 + v)) * (T.q[i] * v < 0 ? 0.8 : 1.12), I = [...T.edge((i) => -1 - iw(i, -1) / h[i]), ...capOf(ink), ...T.edge((i) => 1 + iw(i, 1) / h[i]).reverse(), ...rc(ink)];
  let s = `<path d="${sp(I, true, 0.95)}" fill="${BV.INK}"/><path d="${d}" fill="${C.b}"/>`;
  const jag = (i) => 0.07 * (hash(seed * 5 + i * 3.3) - 0.5), sR = (k) => (i) => 1 - k * rp(i) * clamp(0.42 + 0.85 * T.q[i] + jag(i), 0, 1.3), sL = (k) => (i) => -1 + k * rp(i) * clamp(0.36 - 0.85 * T.q[i] + jag(i + 9), 0, 1.3), strip = (f, v, col, a) => fill([...T.edge(f), ...(v > 0 ? capP.slice(nc + 1) : capP.slice(0, nc).reverse()), ...T.edge(v).reverse()], col, a, 0.95);
  // the tip turns blue, in two soft steps
  if (tip) for (const [q, k, a] of [[0.74, 0.35, 0.5], [0.87, 0.7, 0.75]]) { const i = Math.round((N - 1) * q), m = [(c[i][0] + c[i + 1][0]) / 2, (c[i][1] + c[i + 1][1]) / 2]; s += fill([...T.edge(-1, i + 1), ...capP, ...T.edge(1, i + 1).reverse(), T.at(i, 0.4), T.at(Math.max(0, i - 1), -0.1), T.at(i, -0.6)], mix(C.b, C.tip, k + 0.3), a, 0.9); }
  s += strip(sR(1), 1, C.d) + strip(sL(1), -1, C.d);
  if (lod) return s;
  s += strip(sR(0.5), 1, C.dd, 0.8) + strip(sL(0.5), -1, C.dd, 0.8);
  // light runs down the lit side in two long strokes and breaks at the bends
  const lv = (i) => -0.42 * clamp(T.q[i] * 1.6, -1, 1); for (const [a, b, w] of [[0.02, 0.4, 0.5], [0.46, 0.7, 0.46], [0.76, 0.97, 0.4]]) { const i0 = Math.round(a * (N - 1)), i1 = Math.max(i0 + 2, Math.round(b * (N - 1))); if (i1 < N) s += brush(T.edge(lv, i0, i1), 0.5, 0.5, C.l, 1, h[i0] * w); }
  // loose skin at the two bends: a hair line, no joint
  if (!plain) for (const q of [0.37, 0.67]) { const i = Math.round(q * (N - 1)); if (N > 8 && ink > 3) s += brush([T.at(i, -0.55), T.at(i, 0), T.at(i, 0.6)], 0.4, 0.4, C.d, 0.8, ink * 0.55); }
  const r = (i) => (T.q[i] > 0 ? -1 : 1) * 0.9; const rm = T.edge(r, 1); if (T.q.slice(1).every((q) => q > 0.05) || T.q.slice(1).every((q) => q < -0.05)) s += brush(rm, 0.3, 1.2, C.rim, 0.85, h[0] * 0.15);
  // it comes up from behind an edge: the bend itself lies in the hand's shadow
  if (hump) s += fill([...rc(0), T.at(0, -1), T.at(1, -0.9), T.at(1, 0), T.at(2, 0.9), T.at(1, 1), T.at(0, 1)], C.d, 1, 0.8) + fill([...rc(0), T.at(0, -0.9), T.at(0, 0), T.at(1, 0.9), T.at(0, 1)], C.dd, 1, 0.8);
  if (night > 0) for (const [k, a] of [[1, 0.5], [0.72, 0.72], [0.46, 1]]) { const i = Math.max(1, night * k * (N - 1)), i0 = Math.floor(i), z = i - i0, P = (v) => { const a0 = T.at(i0, v), b0 = T.at(Math.min(N - 1, i0 + 1), v); return [lerp(a0[0], b0[0], z), lerp(a0[1], b0[1], z)]; }, g = 1 + ink * nightW / h[0], bx = (v) => { const a0 = T.at(0, v), a1 = T.at(1, v), l = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1, f = (h[0] * 1.5 + ink * 3) / l; return [a0[0] - (a1[0] - a0[0]) * f, a0[1] - (a1[1] - a0[1]) * f]; }; s += fill([bx(-g), ...T.edge(-g, 0, i0), P(-g), P(-0.3 + 0.4 * hash(seed + k)), P(g), ...T.edge(g, 0, i0).reverse(), bx(g)], BV.M.hole, a, 0.6); }
  return s;
}
// the back of the hand; K = the four knuckle points (screen), w = wrist, wh = half width of the wrist, tb = thumb root
function palm(w, ax, ay, K, L, { side, wh, light, ink, dark, seed = 3, lod, hb = HB, br = 1, join = false, plain = false }) {
  const C = tone(dark), P = (x, y) => [w[0] + (ax[0] * x + ay[0] * y * br * side) * L, w[1] + (ax[1] * x + ay[1] * y * br * side) * L], e = hb * (plain ? 0.8 : 0.9) * L;
  const I = K[0], Q = K[3], out = (p, sg) => [p[0] + ay[0] * side * sg * e, p[1] + ay[1] * side * sg * e];
  const top = [P(-0.05, wh), P(0.06, wh * 1.04), P(0.16, 0.086), out(I, 1.13)], bot = [out(Q, -1.13), P(0.16, -0.088), P(0.07, -wh * 1.02), P(-0.05, -wh)];
  const O = [P(-0.085, wh * 0.55), ...top, K[1], K[2], ...bot, P(-0.085, -wh * 0.55)], sm0 = join && plain, tI = join ? [P(0.0, wh), ...top.slice(1)] : top, bI = join ? [...bot.slice(0, -1), P(0.0, -wh)] : bot, d = sm0 ? sp(tI, false, 0.8) + "L" + [K[1], K[2]].map((q) => q.map(f1).join(" ")).join("L") + "L" + sp(bI, false, 0.8).slice(1) + "Z" : sp(O, true, 0.8), id = BV.uid("p"), lt = (ay[0] * side * light[0] + ay[1] * side * light[1]) > 0 ? 1 : -1;   // which side is lit
  // join: the palm melts into the forearm that lies under it (no seam across the wrist)
  const g0 = P(sm0 ? 0.002 : -0.085, 0), g1 = P(sm0 ? 0.012 : 0.0, 0), mk = join ? BV.uid("j") : null, Y = (x, v) => P(x, v * lt); let s = (mk ? `<linearGradient id="${mk}g" gradientUnits="userSpaceOnUse" x1="${f1(g0[0])}" y1="${f1(g0[1])}" x2="${f1(g1[0])}" y2="${f1(g1[1])}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${mk}" maskUnits="userSpaceOnUse" x="${f1(w[0] - L * 1.2)}" y="${f1(w[1] - L * 1.2)}" width="${f1(L * 2.4)}" height="${f1(L * 2.4)}"><rect x="${f1(w[0] - L * 1.2)}" y="${f1(w[1] - L * 1.2)}" width="${f1(L * 2.4)}" height="${f1(L * 2.4)}" fill="url(#${mk}g)"/></mask><g mask="url(#${mk})">` : "<g>") + `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.b}"/><g clip-path="url(#${id})">`;
  const pre = (v) => sm0 ? [Y(-0.4, -0.3), Y(-0.3, v), Y(-0.2, v)] : [];   // sm0: the shades go on straight from the arm's (at the seam 0.26 and 0.7 of its half width)
  s += fill([...pre(-0.012), Y(-0.1, sm0 ? -0.012 : -0.008), Y(0.06, -0.018), Y(0.16, -0.05), Y(0.25, -0.088), Y(0.33, -0.12), Y(0.33, -0.3), Y(-0.1, -0.3)], C.d) + fill([...pre(-0.036), Y(-0.1, sm0 ? -0.036 : -0.03), Y(0.06, -0.044), Y(0.16, -0.076), Y(0.24, -0.108), Y(0.24, -0.3), Y(-0.1, -0.3)], C.dd, 0.8);
  // three valleys run from the wrist into the gaps between the fingers, a sinew runs on into every finger
  if (!lod) { for (let i = 0; i < 3; i++) { const g = [(K[i][0] + K[i + 1][0]) / 2 + ax[0] * 0.03 * L, (K[i][1] + K[i + 1][1]) / 2 + ax[1] * 0.03 * L]; s += brush([P(0.05, (1 - i) * 0.02), P(0.15, (1 - i) * 0.036), g], 0.4, 0.02 * L, C.d, 1, 0.008 * L) + brush([P(0.17, (1 - i) * 0.042), g], 0.3, 0.011 * L, C.dd, 0.9); }
    for (const [i, k] of K.entries()) s += brush([P(0.04, (1.5 - i) * 0.018), P(0.15, (1.5 - i) * 0.038), [k[0] + ax[0] * 0.02 * L, k[1] + ax[1] * 0.02 * L]], 0.4, 0.013 * L, C.l, 1, 0.006 * L); }
  s += `</g></g>`;
  return { edge: [[P(0.0, wh), P(0.05, wh * 1.03)], [P(0.0, -wh), P(0.05, -wh * 1.02)]], svg: s + inkP(sp(tI, false, 0.8), ink, seed, BV.INK, 0.8) + inkP(sp(bI, false, 0.8), ink, seed + 1, BV.INK, 0.8), P, d };
}
// a bare forearm that sinks into the black
function stub(from, w, L, wh, { light, ink, dark = 0.9, near = 0 }) {
  const mid = [lerp(from[0], w[0], 0.5) + (from[1] - w[1]) * 0.05, lerp(from[1], w[1], 0.5) - (from[0] - w[0]) * 0.05], c = [from, [lerp(from[0], mid[0], 0.5), lerp(from[1], mid[1], 0.5)], mid, [lerp(mid[0], w[0], 0.55), lerp(mid[1], w[1], 0.55)], w], h = [0.064, 0.062, 0.06, 0.057, wh].map((v) => v * L), T = tube(c, h, light); let s = "";
  const seg = (a, b, dk) => { const C = tone(dk), q = T.q[2] > 0 ? 1 : -1; return fill([...T.edge(-1, a, b), ...T.edge(1, a, b).reverse()], C.b, 1, 0.8) + fill([...T.edge(q, a, b), ...T.edge(q * 0.1, a, b).reverse()], C.d, 1, 0.8) + brush(T.edge(-q * 0.5, a, b), 1, 1, C.l, 0.8, h[2] * 0.3) + brush(T.edge(-q * 0.93, a, b), 1, 1, C.rim, 0.7, h[2] * 0.12); };
  s += seg(0, 2, dark) + seg(1, 3, lerp(near, dark, 0.62)) + seg(2, 4, lerp(near, dark, 0.28));
  return s + inkP(sp(T.edge(-1), false, 0.8), ink, 2, BV.INK, 0.8) + inkP(sp(T.edge(1), false, 0.8), ink, 5, BV.INK, 0.8);
}
const specOf = (p) => FREE[p] || (() => { throw new Error(`bv hand: no pose "${p}" (have ${Object.keys(FREE).join(", ")}, over, ring, edge, lay)`); })();
function build({ pose = "hang", to = null, u = 0, x = 540, y = 960, L = 250, ang = 90, side = 1, curl = 0, tap = 0, tipAt = null, broad = 1, spread = 1 }) {
  const A = specOf(pose), B = to ? specOf(to) : A, v = clamp(u), cu = list(curl, 5), tp = list(tap, 5), pw = A.palm.map((q, i) => lerp(q, B.palm[i], v)), cs = lerp(A.cs, B.cs, v);
  let F = A.f.map((f, i) => { const g = f.map((q, j) => lerp(q, B.f[i][j], v)); return chain(g[0] * PX - (i === 4 ? 0.03 : 0), g[1] * broad * (i === 4 ? 0.62 : 1), g[2] * spread - (i < 4 ? 16 : 0) * tp[i], g[3] * REACH[i] * (1 - 0.05 * tp[i]), g.slice(4), cu[i], i === 4 ? -0.4 * Math.sign(cs || 1) : cs); });
  const pk = lerp(A.pinch ? 1 : 0, B.pinch ? 1 : 0, v); let pin = null;
  if (pk > 0) { const a = F[0][NP], b = F[4][NP], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], wd = HT * 1.0; F[0] = aim(F[0], [lerp(a[0], m[0], pk), lerp(a[1], m[1] - wd, pk)]); F[4] = aim(F[4], [lerp(b[0], m[0], pk), lerp(b[1], m[1] + wd, pk)]); pin = m; }
  const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD), ax = [c, s], ay = [-s, c]; let o = [x, y]; const Q = ([a, b]) => [o[0] + (ax[0] * a + ay[0] * b * side) * L, o[1] + (ax[1] * a + ay[1] * b * side) * L];
  if (tipAt) { const l = tipAt.f === "pinch" ? pin ?? F[0][NP] : F[tipAt.f ?? 0][NP], q = Q(l); o = [x + tipAt.x - q[0], y + tipAt.y - q[1]]; }
  return { F: F.map((f) => f.map(Q)), K: [0, 1, 2, 3].map((i) => Q([A.f[i][0] * PX, lerp(A.f[i][1], B.f[i][1], v) * broad])), w: o, ax, ay, pw, pin: pin ? Q(pin) : null };
}
const log = (owner, w, tip, L, pose, extra = {}) => logHand({ owner: owner + ".R", wrist: w, tip, grip: tip, pose, big: true, headH: 545, arm: true, ...extra });
// a root reaches back into the palm and starts as thin as a sinew
const root = (f, h, q, m) => [[[lerp(f[0][0], q[0], m), lerp(f[0][1], q[1], m)], [lerp(f[0][0], q[0], m / 2), lerp(f[0][1], q[1], m / 2)], ...f], [h[0] * 0.22, h[0] * 0.6, h[0] * 0.92, ...h.slice(1)]];
export function hand(o = {}) {
  const { pose = "hang", L = 250, ang = 90, side = 1, light = [-0.6, -0.8], lod = 0, from = null, dark = 0.9, owner = "driver", broad = 1, grow = 1 } = o, fat = 1 + (broad - 1) * 0.45, ink = o.ink ?? Math.max(lod ? 2 : 3.2, L * 0.0165);
  if (pose === "over") return over({ ...o, light, ink, owner }); if (pose === "ring") return ring({ ...o, light, owner }); if (pose === "edge") return edge({ ...o, light, owner }); if (pose === "lay") return lay({ ...o, light, owner });
  const gr = (v, i) => v * L * fat * lerp(1, grow, i / NP), G = build(o), H = halfs(NP).map(gr), HT2 = halfs(NP, 0.042, 0.026).map(gr), wh = 0.054, opt = { light, ink, lod, plain: o.plain };
  const tips = G.F.map((f) => f[NP]), few = (l) => o.plain && L < 340 ? l.filter((_, i) => i % 2 === 0) : l; G.F = G.F.map(few);   // a small plain hand needs only half the points
  const Hs = few(H), Ht = few(HT2); log(owner, G.w, tips[1], L, pose);
  const Pm = palm(G.w, G.ax, G.ay, G.K, L, { side, wh, light, ink, dark: 0, lod, br: broad, hb: HB * fat, join: o.join, plain: o.plain });
  const sil = [Pm.d, ...G.F.map((f, i) => { const T = tube(f, i === 4 ? Ht : Hs); return sp([...T.edge(-1), ...T.edge(1).reverse()], true, 0.9); })];
  let front = Pm.svg; for (const i of [3, 2, 1, 0]) front += finger(...root(G.F[i], Hs, G.w, 0.4), { ...opt, seed: i + 2, full: i === 0 ? side : i === 3 ? -side : 0 });
  // the thumb grows out of the hand's side: its root is covered with the hand's own tone
  front += finger(...root(G.F[4], Ht, G.w, 0.8), { ...opt, seed: 9, full: side });
  return { back: from ? stub(from, G.w, L, wh, { light, ink, dark, side }) : "", front: `<g>${front}</g>`, at: { wrist: G.w, palm: G.K[1], tips, pinch: G.pin, ang, wristEdge: Pm.edge }, sil };
}
// ---- over a glass edge: four fingers out of the black, nothing else
function over({ x = 400, y = 777, w = 150, L = 300, curl = 0, tap = 0, ang = 90, side = -1, rise = null, light, ink, owner, lod = 0, black = true }) {
  const cu = list(curl, 4), tp = list(tap, 4), n = NP + 4, sg = -side, R = rise ?? (black ? 0.15 : 0.012) * L, H = halfs(n, 0.037, 0.02).map((v) => v * L), F = [];   // sg 1: the hand comes from the left
  for (let i = 0; i < 4; i++) { const u = (i - 1.5) / 3, g = sg > 0 ? 3 - i : i, len = [0.66, 0.83, 0.78, 0.6][g], drop = [0.02, -0.01, 0, 0.03][g] * L, ae = ang - u * 10, a0 = ang - sg * (black ? 46 - 5 * i : 12), ds = (len * L * (1 - 0.06 * cu[i]) + R) / n; let px = 0, py = 0; const p = [[0, 0]];
    for (let j = 0; j < n; j++) { const s = (j + 0.5) / n, th = (lerp(a0, ae, sm(0.02, 0.3, s)) + sg * (9 - 2 * i) * sm(0.36, 0.58, s) - sg * 10 * sm(0.6, 0.78, s) + sg * 17 * sm(0.8, 0.98, s) - sg * tp[i] * 22 * sm(0.1, 0.4, s) * (1 - 0.4 * s) - sg * cu[i] * 235 * Math.pow(sm(0.26, 1, s), 1.15)) * RAD; px += Math.cos(th) * ds; py += Math.sin(th) * ds; p.push([px, py]); }
    // the finger lies on the edge at x + u w, whatever it does further down
    const k = Math.max(1, p.findIndex(([, b]) => b >= R * 0.92)), o = [x + u * w - p[k][0], y - p[k][1] + drop * 0]; F.push(p.map(([a, b]) => [a + o[0], b + o[1]])); }
  const e = H[0], w0 = [x - sg * (w * 0.5 + 0.2 * L), y - R]; log(owner, w0, F[1][n], L, "over", { holds: "glass" });
  const b = !black ? "" : fill([[x - w * 0.8 - e, y - R * 0.5], [x - w * 0.6, y - R * 1.5], [x, y - R * 1.75], [x + w * 0.62, y - R * 1.5], [x + w * 0.8 + e, y - R * 0.4], [x + w * 0.7, y + 6], [x - w * 0.7, y + 6]], BV.M.hole);
  let f = ""; for (const i of sg > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0]) { const k = F[i].findIndex(([, q]) => q >= y), q = F[i][Math.max(0, k)]; f += brush([[q[0] - e * 1.7, y + 6], [q[0] + e * 0.3, y + 12], [q[0] + e * 2, y + 6]], 1, 1, BV.INK, 0.45, 9 * L / 280) + finger(F[i], H, { light, ink, seed: i + 2, lod, night: black ? 0.24 : 0, open: black, hump: !black }); }
  return { back: b, front: f, at: { wrist: w0, palm: [x, y - R], tips: F.map((p) => p[n]), ang } };
}
// ---- round a wrist: he stands over it; every finger arches over the far side and lies down on the near side, the thumb lies beside them and presses. u along her wrist, v across it, both in R.
// [closed, open]: six points from inside the palm over the knuckle to the tip; index, middle, ring, little, thumb
const RING = [
  [[[-0.2, -3.6], [-0.78, -2.6], [-1.24, -2.02], [-1.56, -1.25], [-1.52, -0.35], [-1.38, 0.62]], [[-0.2, -3.6], [-0.78, -2.6], [-1.34, -1.9], [-1.86, -1.02], [-2.16, -0.02], [-2.2, 1.1]]],
  [[[0.1, -3.7], [0.2, -2.8], [0.7, -2.12], [1.22, -1.36], [1.5, -0.42], [1.4, 0.74]], [[0.1, -3.7], [0.2, -2.8], [0.62, -2.0], [1.12, -1.1], [1.6, 0.0], [1.72, 1.36]]],
  [[[0.34, -3.6], [0.7, -2.72], [1.28, -2.12], [1.88, -1.34], [2.12, -0.38], [2.0, 0.68]], [[0.34, -3.6], [0.7, -2.72], [1.32, -1.98], [1.96, -1.08], [2.4, 0.0], [2.56, 1.22]]],
  [[[0.6, -3.5], [1.16, -2.62], [1.84, -1.94], [2.42, -1.18], [2.66, -0.34], [2.52, 0.44]], [[0.6, -3.5], [1.16, -2.62], [1.92, -1.84], [2.64, -1.0], [3.08, -0.05], [3.26, 0.9]]],
  [[[0.0, -4.35], [-0.78, -3.42], [-1.62, -2.72], [-2.28, -1.72], [-2.42, -0.66], [-2.06, 0.16]], [[0.0, -4.35], [-0.78, -3.42], [-1.78, -2.7], [-2.62, -1.82], [-3.06, -0.9], [-3.12, 0.05]]],
];
function ring({ x = 560, y = 1080, rot = 12, R = 95, L = null, close = 1, thumb = null, creep = 0, light, owner }) {
  L = L ?? R * 7.6; const cl = list(close, 4), th = thumb ?? cl.reduce((a, b) => a + b, 0) / 4, c = Math.cos(rot * RAD), s = Math.sin(rot * RAD), Q = ([u, v]) => [x + (c * u - s * v) * R, y + (s * u + c * v) * R], ink = Math.max(3.4, L * 0.0078), n = 24, prof = (a, b, k) => Array.from({ length: n + 1 }, (_, j) => { const f = j / n, g = Math.max(0, (f - 0.2) / 0.8); return L * (lerp(a, b, Math.pow(g, 0.8)) * lerp(k, 1, sm(0, 0.2, f)) + 0.003 * Math.exp(-(((g - 0.42) / 0.1) ** 2))); }), H = prof(0.0365, 0.02, 0.08), HT2 = prof(0.043, 0.029, 0.1);
  // creep: px every finger has crept on towards the watch, along her wrist and round it
  const line = (i, k) => { const [A, B] = RING[i], z = clamp(k), arc = Math.sin(Math.PI * z) * 0.16, d = creep / R * z, P = A.map((q, j) => [lerp(B[j][0], q[0], z) + (i === 0 || i === 4 ? -arc : arc) * j / 5 + (i === 0 || i === 4 ? 1 : -1) * d * j / 5 * 0.5, lerp(B[j][1], q[1], z) + d * j / 5]);
    return Array.from({ length: n + 1 }, (_, j) => { const f = j / n * 5, a = Math.min(4, Math.floor(f)), w = f - a, g = (b) => P[Math.max(0, Math.min(5, b))]; return Q([0, 1].map((o) => { const [p0, p1, p2, p3] = [g(a - 1)[o], g(a)[o], g(a + 1)[o], g(a + 2)[o]]; return 0.5 * (2 * p1 + (p2 - p0) * w + (2 * p0 - 5 * p1 + 4 * p2 - p3) * w * w + (3 * p1 - p0 - 3 * p2 + p3) * w ** 3); })); }); };
  const F = [0, 1, 2, 3].map((i) => line(i, cl[i])), T5 = line(4, th), K = RING.slice(0, 4).map((q) => Q(q[0][1])), w = Q([0.12, -2.55 - 0.29 * L / R]), ax = [-s, c], ay = [-c, -s], opt = { light, ink, plain: true }, wh = 0.0675;
  // the forearm comes in from the top: one long piece
  const G = (d, o) => [w[0] - ax[0] * d * L + c * o * L, w[1] - ax[1] * d * L + s * o * L], A = tube([G(1.3, 0.16), G(0.8, 0.09), G(0.4, 0.03), G(0.16, 0), G(0, 0), G(-0.05, 0)], [0.07, 0.069, 0.064, 0.062, wh, wh * 1.02].map((v) => v * L), light), C = tone(0), sg = A.q[2] > 0 ? 1 : -1, dn = (a, b) => (i) => sg * lerp(a, b, i / 5), E1 = A.edge(sg);
  let fr = fill(between(A.edge(-1), A.edge(1)), C.b) + fill(between(E1, A.edge(dn(0.12, 0.22))), C.d) + fill(between(E1, A.edge(dn(0.56, 0.62))), C.dd, 0.8) + brush(A.edge(-sg * 0.46), 1, 1, C.l, 1, 0.022 * L) + brush(A.edge(-sg * 0.92), 1, 1, C.rim, 0.9, 0.009 * L) + inkP(sp(A.edge(-1), false, 0.8), ink, 2) + inkP(sp(A.edge(1), false, 0.8), ink, 5);
  fr += palm(w, ax, ay, K, L, { side: 1, wh: wh / 1.35, light, ink, dark: 0, br: 1.35, join: true, plain: true }).svg;
  { const e = [K[0], K[1]], m = [(e[0][0] + e[1][0]) / 2 + ax[0] * 0.003 * L, (e[0][1] + e[1][1]) / 2 + ax[1] * 0.003 * L]; fr += inkP(sp([e[0], m, e[1]], false, 1), ink * 0.9, 8); }   // the web between index and middle finger
  // the shadow on what lies under it: close when the finger lies, far when it is lifted
  const shade = (f, h, k) => brush(f.slice(10).map(([a, b]) => [a + (0.12 + 0.3 * (1 - k)) * R, b + (0.07 + 0.34 * (1 - k)) * R]), h[10] * 2, h[n] * 2.2, BV.INK, lerp(0.16, 0.34, clamp(k)));
  for (const i of [0, 1, 2, 3]) fr += shade(F[i], H, cl[i]); fr += shade(T5, HT2, th);
  // her skin gives way under the thumb
  if (th > 0.6) { const e = Q([-1.86, 0.3]), k = (th - 0.6) / 0.4; for (const [r, a] of [[0.34, 0.5], [0.5, 0.3]]) fr += brush([-10, 35, 80].map((g) => [e[0] - 0.2 * R + Math.cos((g + rot) * RAD) * r * R, e[1] - 0.14 * R + Math.sin((g + rot) * RAD) * r * R]), 0.5, 0.5, BV.INK, a * k, 0.05 * R); }
  for (const i of [3, 2, 1, 0]) fr += finger(F[i], H, { ...opt, seed: i + 2, full: i === 0 ? 1 : i === 3 ? -1 : 0 });
  fr += finger(T5, HT2, { ...opt, seed: 9, full: 1 });
  log(owner, w, F[1][n], L, "ring", { holds: "her wrist" });
  return { back: "", front: fr, at: { wrist: w, palm: K[1], tips: [...F.map((f) => f[n]), T5[n]], ang: 90 + rot } };
}
// ---- round a door edge
function edge({ x = 230, y = 830, dir = 1, L = 300, out = 1, arm = false, gap = null, light, owner, tap = 0 }) {
  const ou = list(out, 4), tp = list(tap, 4), g = gap ?? L * 0.105, ink = Math.max(3.2, L * 0.0145), n = NP, C = tone(arm ? 0.45 : 0.84); let fr = "", bk = ""; const tips = [];
  const Hw = [x - dir * 0.3 * L, y + g * 0.3], any = Math.max(...ou);
  if (any > 0.01) { const P = (a, b) => [x + dir * a * L, y + b * L], O = [P(-0.36, -0.07), P(-0.2, -0.1), P(0.02, -0.2), P(0.03, 0.24), P(-0.18, 0.16), P(-0.36, 0.07)], d = sp(O, true, 0.8); bk += (arm ? "" : stub(P(-1.05, 0.12), P(-0.33, 0), L, 0.06, { light, ink, dark: 0.98, near: 0.8 })) + fill(d, C.b) + fill([P(-0.36, 0.01), P(-0.15, 0.02), P(0.03, 0.06), P(0.03, 0.24), P(-0.18, 0.16), P(-0.36, 0.07)], C.d, 1, 0.8); for (let i = 0; i < 4; i++) bk += brush([P(-0.34, -0.03 + i * 0.02), P(-0.18, -0.05 + i * 0.05), P(0.02, -0.14 + i * 0.105)], 1, 3, i < 2 ? C.l : C.dd, 0.6, 0.016 * L); bk += inkP(sp(O.slice(0, 3), false, 0.8), ink, 3) + inkP(sp(O.slice(3), false, 0.8), ink, 4); }
  const len = [0.55, 0.64, 0.62, 0.52], sl = [-13, -4, 5, 15];
  for (const i of [3, 2, 1, 0]) { const l = len[i] * L * clamp(ou[i]) , y0 = y + (i - 1.35) * g; if (l < 3) { tips[i] = [x, y0]; continue; }
    const p = [[x - dir * 0.012 * L, y0]], z = 0.6 * L / 40; let px = p[0][0], py = p[0][1]; const m = Math.max(4, Math.ceil(n * clamp(ou[i], 0.3, 1))), ds = l / m;
    for (let j = 0; j < m; j++) { const s = (j + 0.5) * ds / (len[i] * L), a = (sl[i] - 34 * (1 - sm(0, 0.2, s)) + 17 * sm(0.24, 0.42, s) - 20 * sm(0.5, 0.66, s) + 24 * sm(0.76, 0.95, s) - 14 * tp[i] * sm(0.1, 0.5, s)) * RAD, f = lerp(0.62, 1, sm(0, 0.16, s)); px += dir * Math.cos(a) * ds * f; py += Math.sin(a) * ds * f; p.push([px, py]); }
    const H = p.map((_, j) => { const dt = (m - j) * ds / (len[i] * L); return lerp(HT, HB * 1.05, Math.pow(clamp(dt), 0.7)) * L; });
    fr += brush(p.map(([a, b], j) => [a + 0.012 * L, b + (0.02 + 0.025 * Math.sin(Math.PI * clamp(j / m * 1.4))) * L]), H[0] * 1.9, H[m] * 1.7, BV.INK, 0.34) + finger(p, H, { light, ink, seed: i + 2, nightW: 0.9, night: (arm ? 0 : 0.13) * Math.min(1, 0.45 / clamp(ou[i], 0.2, 1)) });
    tips[i] = p[m]; }
  log(owner, Hw, tips[1], L, "edge", { holds: "door" });
  return { back: bk, front: fr, at: { wrist: Hw, palm: Hw, tips, ang: dir > 0 ? 0 : 180 } };
}
// ---- one fingertip, huge
function lay({ x = 480, y = 1020, w = 280, ang = 38, press = 1, light, owner, len = 1500 }) {
  const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD), up = 1 - clamp(press), h0 = w / 2, C = tone(0), M = BV.M, E = BV.E, ink = Math.max(4, w * 0.03);
  const cx = x - up * w * 0.34, cy = y - up * w * 0.42, P = (a, b) => [cx + c * a - s * b, cy + s * a + c * b], drop = (a) => -h0 * 0.36 + (a < -w * 0.5 ? (a + w * 0.5) * 0.12 : 0) - up * 0.1 * Math.max(0, -a);
  const n = 16, pts = [], hs = []; for (let i = 0; i <= n; i++) { const a = lerp(-len, h0 * 0.18, Math.pow(i / n, 0.62)); pts.push(P(a, drop(a) * 0.4)); const q = -a / w; hs.push(h0 * (0.86 + 0.1 * press * Math.exp(-((q / 0.5) ** 2)) + 0.12 * Math.exp(-(((q - 1.45) / 0.34) ** 2)) + 0.1 * Math.exp(-(((q - 3.3) / 0.4) ** 2)) + 0.02 * q)); }
  let sh = brush(pts.map(([a, b]) => [a + w * (0.06 + 0.32 * up), b + w * (0.1 + 0.42 * up)]), h0 * 1.7, h0 * 1.5, BV.INK, lerp(0.16, 0.34, press));
  const T = tube(pts, hs, light), id = BV.uid("y"), e = pts[n], he = hs[n], cap = [-72, -48, -24, 0, 24, 48, 72].map((g) => { const a = T.at(n, Math.sin(g * RAD)), f = 0.96 * Math.cos(g * RAD); return [a[0] + c * he * f, a[1] + s * he * f]; }), O = [...T.edge(-1), ...cap, ...T.edge(1).reverse()], d = sp(O, false, 0.95);
  let o = `<clipPath id="${id}"><path d="${d}Z"/></clipPath><path d="${d}Z" fill="${C.b}"/><g clip-path="url(#${id})">`;
  const B = (a, b) => P(a * w, b * w);
  o += fill([B(-0.62, -0.7), B(-0.52, -0.2), B(-0.6, 0.12), B(-0.5, 0.7), B(1, 0.7), B(1, -0.7)], C.tip, 0.4) + fill([B(-0.24, -0.7), B(-0.16, -0.2), B(-0.26, 0.1), B(-0.12, 0.7), B(1, 0.7), B(1, -0.7)], C.tip, 0.6) + fill([B(0.18, -0.6), B(0.26, -0.1), B(0.2, 0.2), B(0.16, 0.6), B(1, 0.6), B(1, -0.6)], mix(C.tip, E.iceL, 0.35), 0.8);
  const wv = (v, k) => (i) => v + k * Math.sin(i * 1.7) + 0.05 * (hash(i + 3) - 0.5);
  o += fill([...T.edge(wv(0.18, 0.05)), B(0.5, 0.2), B(0.7, 0.8), ...T.edge(1.3).reverse()], mix(C.b, C.d, 0.7), 1, 0.9) + fill([...T.edge(wv(0.48, 0.05)), B(0.42, 0.34), B(0.5, 0.9), ...T.edge(1.3).reverse()], C.d, 1, 0.9) + fill([...T.edge(wv(0.78, 0.04)), B(0.3, 0.46), B(0.3, 0.9), ...T.edge(1.3).reverse()], C.dd, 0.9, 0.9);
  for (const [a, b] of [[0, 5], [6, 10], [11, 15]]) o += brush(T.edge(-0.5, a, b), 2, 2, C.l, 1, w * 0.17);
  // loose skin gathers at the bends; tiny pores
  for (const [a0, k, m] of [[-1.42, 1, 2], [-3.2, 1.1, 1]]) for (let i = 0; i < m; i++) o += brush([B(a0 + i * 0.13, -0.46), B(a0 + 0.06 + i * 0.14, -0.2), B(a0 + 0.03 + i * 0.13, 0.12), B(a0 - 0.03 + i * 0.11, 0.4)], 1, 1, i % 2 ? C.d : C.dd, 0.75, w * 0.03 * k);
  for (let i = 0; i < 22; i++) { const a = -1.3 + 1.25 * hash(i + 2), b = -0.3 + 0.6 * hash(i + 40); o += brush([B(a, b), B(a + 0.05 + 0.05 * hash(i), b + 0.012), B(a + 0.14, b)], 0.5, 0.5, i % 3 ? C.d : C.l, 0.55, w * 0.011); }
  for (let i = 0; i < 4; i++) o += brush([B(-0.02 + i * 0.075, -0.24 + i * 0.03), B(0.09 + i * 0.075, 0.0), B(-0.01 + i * 0.07, 0.24 - i * 0.02)], 0.6, 0.6, C.tipD, 0.55, w * 0.014);
  o += brush(T.edge(-0.93), 2, 3, E.ice, 0.95, w * 0.035) + `</g>`;
  log(owner, P(-w * 3, 0), P(h0, 0), w * 3, "point", { reach: "glass" });
  return { back: "", front: sh + o + inkP(d, ink, 5), at: { wrist: pts[0], palm: pts[0], tips: [[x, y]], ang } };
}
// ---- the shadow of the hand: flat, opens finger by finger
export function shadowHand({ x = 540, y = 960, L = 400, ang = -60, side = 1, open = 1, col = null, a = 1 } = {}) {
  const op = list(open, 5), G = build({ pose: "still", to: "unroll", u: 0.55, x, y, L, ang, side, curl: op.map((v) => 0.92 * (1 - clamp(v))) }), H = halfs(NP, 0.041, 0.02).map((v) => v * L), c = col ?? BV.M.wallD;
  const e = 0.036 * L, ay = [G.ay[0] * side, G.ay[1] * side], P = (u, v) => [G.w[0] + G.ax[0] * u * L + ay[0] * v * L, G.w[1] + G.ax[1] * u * L + ay[1] * v * L], O = [P(-0.9, 0.05), P(0, 0.056), P(0.17, 0.1), [G.K[0][0] + ay[0] * e, G.K[0][1] + ay[1] * e], G.K[1], G.K[2], [G.K[3][0] - ay[0] * e, G.K[3][1] - ay[1] * e], P(0.16, -0.095), P(0, -0.056), P(-0.9, -0.06)];
  let s = fill(O, c, 1, 0.7); G.F.forEach((f, i) => { const T = tube(f, i === 4 ? H.map((v) => v * 1.1) : H), q = f[NP], p = f[NP - 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = [q[0] + (q[0] - p[0]) / d * H[NP] * 1.1, q[1] + (q[1] - p[1]) / d * H[NP] * 1.1]; s += fill([...T.edge(-1), t, ...T.edge(1).reverse()], c, 1, 0.95); });
  return `<g${a < 1 ? ` opacity="${a}"` : ""}>${s}</g>`;
}
export { tone };
