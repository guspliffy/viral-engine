// The driver's hand. Usage: bv-driver.mjs header. Four very long, thin, smooth fingers + thumb, one soft bend too many, blunt bluish tips; no nails, no knuckles.
import * as BV from "../../legend-bv-look.mjs";
import { logHand, logArm } from "../../limbs.mjs";
import { sp, fill, inkP, brush, tube, list, f1 } from "./bv-driver-kit.mjs";
const { mix, clamp, lerp, hash } = BV, RAD = Math.PI / 180;
// ---- the skeleton: everything in hand lengths (wrist -> middle fingertip = 1); +x = where the fingers point, +y = the thumb's side.
// a finger: [base x, base y, base angle, length, three bends (deg)]   order: index, middle, ring, little, thumb.   cs = which way it rolls in
const FREE = {
  hang:   { cs: -1, palm: [0.35, 0.106], f: [[0.32, 0.075, 5, 0.62, 5, -9, -10], [0.35, 0.024, 0, 0.66, 4, -9, -12], [0.34, -0.03, -5, 0.62, 2, -10, -14], [0.29, -0.08, -13, 0.52, 0, -12, -16], [0.12, 0.066, 25, 0.44, -8, -12, -10]] },
  still:  { cs: 1, palm: [0.35, 0.118], f: [[0.31, 0.084, -4, 0.62, 13, 20, 24], [0.35, 0.028, -20, 0.67, 15, 21, 26], [0.34, -0.032, -34, 0.64, 16, 24, 27], [0.28, -0.09, -51, 0.55, 17, 25, 30], [0.12, 0.07, 46, 0.46, -5, -15, -22]] },
  unroll: { cs: -1, palm: [0.35, 0.112], f: [[0.32, 0.08, 9, 0.62, -5, 9, -14], [0.35, 0.026, 1, 0.67, -6, 9, -14], [0.34, -0.03, -8, 0.63, -7, 8, -15], [0.29, -0.084, -19, 0.54, -8, 8, -16], [0.12, 0.066, 38, 0.44, -10, -12, -8]] },
  feel:   { cs: 1, palm: [0.35, 0.11], f: [[0.32, 0.08, 6, 0.62, 8, 12, 15], [0.35, 0.026, -3, 0.66, 12, 18, 20], [0.34, -0.03, -12, 0.62, 16, 24, 26], [0.29, -0.084, -22, 0.53, 20, 30, 30], [0.12, 0.066, 34, 0.44, -4, -10, -14]] },
  tap:    { cs: 1, palm: [0.35, 0.108], f: [[0.32, 0.08, 0, 0.63, 6, 12, 26], [0.35, 0.026, -8, 0.66, 28, 46, 40], [0.34, -0.03, -14, 0.62, 36, 60, 48], [0.29, -0.084, -22, 0.53, 40, 66, 52], [0.12, 0.066, 30, 0.42, 4, 4, 8]] },
  pinch:  { cs: 1, palm: [0.35, 0.108], pinch: true, f: [[0.32, 0.08, -8, 0.62, 16, 30, 26], [0.35, 0.026, -24, 0.66, 14, 24, 28], [0.34, -0.03, -36, 0.62, 16, 26, 30], [0.29, -0.084, -50, 0.53, 18, 28, 32], [0.12, 0.07, 42, 0.5, -10, -16, -14]] },
  push:   { cs: 1, palm: [0.35, 0.108], f: [[0.32, 0.08, 5, 0.63, -4, 6, 10], [0.35, 0.026, -3, 0.66, -4, 6, 12], [0.34, -0.03, -8, 0.56, 50, 84, 60], [0.29, -0.084, -14, 0.48, 56, 90, 64], [0.12, 0.066, 34, 0.4, -10, 10, 20]] },
  trail:  { cs: 1, palm: [0.35, 0.09], f: [[0.32, 0.06, 6, 0.62, -6, -7, -8], [0.35, 0.02, 1, 0.67, -5, -8, -9], [0.34, -0.024, -4, 0.63, -5, -8, -10], [0.3, -0.064, -10, 0.54, -4, -8, -12], [0.12, 0.055, 20, 0.42, -8, -10, -6]] },
};
FREE.tapGlass = FREE.tap;
const NP = 12, HB = 0.037, HT = 0.0225;
const sm = (a, b, x) => { const q = clamp((x - a) / (b - a)); return q * q * (3 - 2 * q); };
// a chain in units of L from its base: angle bends softly at three places, curl rolls it in like a fern
function chain(x0, y0, a, len, b, curl, cs, n = NP) {
  const p = [[x0, y0]], ds = len * (1 - 0.1 * curl) / n; let x = x0, y = y0;
  for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, th = (a + b[0] * sm(0.12, 0.42, s) + b[1] * sm(0.42, 0.7, s) + b[2] * sm(0.7, 0.96, s) + cs * curl * 300 * Math.pow(s, 1.35)) * RAD; x += Math.cos(th) * ds; y += Math.sin(th) * ds; p.push([x, y]); }
  return p;
}
const halfs = (n, w0 = HB, w1 = HT) => Array.from({ length: n + 1 }, (_, i) => { const s = i / n; return lerp(w0, w1, Math.pow(s, 0.85)) + 0.0042 * (Math.exp(-(((s - 0.3) / 0.07) ** 2)) + 0.9 * Math.exp(-(((s - 0.57) / 0.07) ** 2)) + 0.8 * Math.exp(-(((s - 0.82) / 0.06) ** 2))); });
// move a finger so that its tip meets a point (about its base; the scale stays near 1)
function aim(c, to) { const [bx, by] = c[0], e = c[c.length - 1], a = Math.atan2(to[1] - by, to[0] - bx) - Math.atan2(e[1] - by, e[0] - bx), k = Math.hypot(to[0] - bx, to[1] - by) / Math.hypot(e[0] - bx, e[1] - by), C = Math.cos(a) * k, S = Math.sin(a) * k; return c.map(([x, y]) => [bx + (x - bx) * C - (y - by) * S, by + (x - bx) * S + (y - by) * C]); }
const tone = (dark) => { const M = BV.M, D = (c) => dark > 0 ? mix(c, M.hole, dark) : c; return { b: D(M.wax), l: D(M.waxL), d: D(M.waxD), dd: D(M.waxDD), tip: D(mix(M.wax, M.waxB, 0.6)), tipD: D(mix(M.waxD, M.waxB, 0.42)), rim: D(BV.E.ice) }; };
// ---- one finger: outline with a blunt end, shadow side, light, rim, blue tip; `open` = no ink across the base, so it grows out of the hand
export function finger(c, h, { light = [-0.6, -0.8], ink = 4, dark = 0, seed = 1, open = true, tip = true, lod = 0, endInk = true } = {}) {
  const T = tube(c, h, light), N = T.N, C = tone(dark), e = c[N - 1], p = c[N - 2], dl = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, ux = (e[0] - p[0]) / dl, uy = (e[1] - p[1]) / dl, he = h[N - 1];
  const capP = tip ? [[-0.86, 0.62], [-0.42, 1.0], [0.42, 1.02], [0.88, 0.6]].map(([v, f]) => { const a = T.at(N - 1, v); return [a[0] + ux * he * f, a[1] + uy * he * f]; }) : [[-0.7, 0.35], [0.7, 0.35]].map(([v, f]) => { const a = T.at(N - 1, v); return [a[0] + ux * he * f, a[1] + uy * he * f]; });
  const O = [...T.edge(-1), ...capP, ...T.edge(1).reverse()], d = sp(O, false, 0.95);
  const jag = (i) => 0.08 * (hash(seed * 5 + i * 3.3) - 0.5), sR = (k) => (i) => 1 - k * clamp(0.42 + 0.85 * T.q[i] + jag(i), 0, 1.3), sL = (k) => (i) => -1 + k * clamp(0.36 - 0.85 * T.q[i] + jag(i + 9), 0, 1.3), strip = (f, v, col, a) => fill([...T.edge(f), ...(v > 0 ? capP.slice(2) : capP.slice(0, 2).reverse()), ...T.edge(v).reverse()], col, a, 0.95);
  let s = `<path d="${d}Z" fill="${C.b}"/>`;
  if (tip) { const k = Math.round((N - 1) * 0.8); s += fill([...T.edge(-1, k), ...capP, ...T.edge(1, k).reverse()], C.tip, 0.55, 0.9) + fill([...T.edge(-1, k + 1), ...capP, ...T.edge(1, k + 1).reverse()], C.tip, 0.8, 0.9); }
  if (lod) return s + strip(sR(1), 1, C.d) + strip(sL(1), -1, C.d) + `<path d="${d}" fill="none" stroke="${BV.INK}" stroke-width="${f1(ink)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += strip(sR(1), 1, C.d) + strip(sL(1), -1, C.d) + strip(sR(0.5), 1, C.dd, 0.8) + strip(sL(0.5), -1, C.dd, 0.8);
  // light runs down the lit side and breaks at every bend
  const lv = (i) => -0.42 * clamp(T.q[i] * 1.6, -1, 1); for (const [a, b] of [[0.06, 0.27], [0.34, 0.54], [0.61, 0.78], [0.86, 0.98]]) { const i0 = Math.round(a * (N - 1)), i1 = Math.max(i0 + 2, Math.round(b * (N - 1))); if (i1 < N) s += brush(T.edge(lv, i0, i1), 0.5, 0.5, C.l, 1, h[i0] * 0.5); }
  // the rim of the snow
  const r = (i) => (T.q[i] > 0 ? -1 : 1) * (1 - 0.1); const rm = T.edge(r, 1); if (T.q.slice(1).every((q) => q > 0.05) || T.q.slice(1).every((q) => q < -0.05)) s += brush(rm, 0.6, 1.2, C.rim, 0.85, h[0] * 0.18);
  return s + inkP(open ? d : d + "Z", ink, seed, BV.INK, 0.8);
}
// the back of the hand; K = the four knuckle points (screen), w = wrist, wh = half width of the wrist, tb = thumb root
function palm(w, ax, ay, K, L, { side, wh, light, ink, dark, seed = 3, lod, hb = HB }) {
  const C = tone(dark), P = (x, y) => [w[0] + (ax[0] * x + ay[0] * y * side) * L, w[1] + (ax[1] * x + ay[1] * y * side) * L], e = hb * 0.9 * L;
  const I = K[0], Q = K[3], out = (p, sg) => [p[0] + ay[0] * side * sg * e, p[1] + ay[1] * side * sg * e];
  const top = [P(-0.05, wh), P(0.06, wh * 1.04), P(0.17, 0.088), out(I, 0.92)], bot = [out(Q, -0.92), P(0.17, -0.09), P(0.07, -wh * 1.02), P(-0.05, -wh)];
  const O = [...top, K[1], K[2], ...bot], d = sp(O, true, 0.8), id = BV.uid("p"), lt = (ay[0] * side * light[0] + ay[1] * side * light[1]) > 0 ? 1 : -1;   // which side is lit
  const Y = (x, v) => P(x, v * lt); let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.b}"/><g clip-path="url(#${id})">`;
  s += fill([Y(-0.1, -0.02), Y(0.1, -0.03), Y(0.24, -0.045), Y(0.5, -0.03), Y(0.5, -0.3), Y(-0.1, -0.3)], C.d) + fill([Y(-0.1, -0.045), Y(0.1, -0.062), Y(0.26, -0.082), Y(0.5, -0.09), Y(0.5, -0.3), Y(-0.1, -0.3)], C.dd, 0.8);
  if (!lod) for (const [i, k] of K.entries()) { const a = P(0.03, (1.5 - i) * 0.02), m = P(0.19, (1.5 - i) * 0.038), g = [k[0] + ay[0] * side * hb * L * 0.8, k[1] + ay[1] * side * hb * L * 0.8]; s += brush([a, [m[0] + ay[0] * side * 0.014 * L, m[1] + ay[1] * side * 0.014 * L], g], 0.6, 0.012 * L, C.d, 1, 0.017 * L) + brush([P(0.09, (1.5 - i) * 0.026), P(0.21, (1.5 - i) * 0.042), [k[0] - ax[0] * 0.01 * L, k[1] - ax[1] * 0.01 * L]], 0.5, 0.5, C.l, i * lt * side > 1.5 * lt * side ? 0.5 : 1, 0.018 * L); }
  s += `</g>`;
  return { svg: s + inkP(sp(top, false, 0.8), ink, seed, BV.INK, 0.8) + inkP(sp(bot, false, 0.8), ink, seed + 1, BV.INK, 0.8), P, d };
}
// a bare forearm that sinks into the black
function stub(from, w, L, wh, { light, ink, dark = 0.9, side = 1 }) {
  const mid = [lerp(from[0], w[0], 0.5) + (from[1] - w[1]) * 0.05, lerp(from[1], w[1], 0.5) - (from[0] - w[0]) * 0.05], c = [from, [lerp(from[0], mid[0], 0.5), lerp(from[1], mid[1], 0.5)], mid, [lerp(mid[0], w[0], 0.55), lerp(mid[1], w[1], 0.55)], w], h = [0.064, 0.062, 0.06, 0.057, wh].map((v) => v * L), T = tube(c, h, light); let s = "";
  const seg = (a, b, dk) => { const C = tone(dk), q = T.q[2] > 0 ? 1 : -1; return fill([...T.edge(-1, a, b), ...T.edge(1, a, b).reverse()], C.b, 1, 0.8) + fill([...T.edge(q, a, b), ...T.edge(q * 0.1, a, b).reverse()], C.d, 1, 0.8) + brush(T.edge(-q * 0.5, a, b), 1, 1, C.l, 0.8, h[2] * 0.3) + brush(T.edge(-q * 0.93, a, b), 1, 1, C.rim, 0.7, h[2] * 0.12); };
  s += seg(0, 2, dark) + seg(1, 3, lerp(0, dark, 0.62)) + seg(2, 4, lerp(0, dark, 0.28));
  return s + inkP(sp(T.edge(-1), false, 0.8), ink, 2, BV.INK, 0.8) + inkP(sp(T.edge(1), false, 0.8), ink, 5, BV.INK, 0.8);
}
const specOf = (p) => FREE[p] || (() => { throw new Error(`bv hand: no pose "${p}" (have ${Object.keys(FREE).join(", ")}, over, ring, edge, lay)`); })();
function build({ pose = "hang", to = null, u = 0, x = 540, y = 960, L = 250, ang = 90, side = 1, curl = 0, tap = 0, tipAt = null }) {
  const A = specOf(pose), B = to ? specOf(to) : A, v = clamp(u), cu = list(curl, 5), tp = list(tap, 5), pw = A.palm.map((q, i) => lerp(q, B.palm[i], v)), cs = lerp(A.cs, B.cs, v);
  let F = A.f.map((f, i) => { const g = f.map((q, j) => lerp(q, B.f[i][j], v)); return chain(g[0], g[1], g[2] - (i < 4 ? 16 : 0) * tp[i], g[3] * (1 - 0.05 * tp[i]), g.slice(4), cu[i], i === 4 ? -0.4 * Math.sign(cs || 1) : cs); });
  const pk = lerp(A.pinch ? 1 : 0, B.pinch ? 1 : 0, v); let pin = null;
  if (pk > 0) { const a = F[0][NP], b = F[4][NP], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], wd = HT * 1.0; F[0] = aim(F[0], [lerp(a[0], m[0], pk), lerp(a[1], m[1] - wd, pk)]); F[4] = aim(F[4], [lerp(b[0], m[0], pk), lerp(b[1], m[1] + wd, pk)]); pin = m; }
  const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD), ax = [c, s], ay = [-s, c]; let o = [x, y]; const Q = ([a, b]) => [o[0] + (ax[0] * a + ay[0] * b * side) * L, o[1] + (ax[1] * a + ay[1] * b * side) * L];
  if (tipAt) { const l = tipAt.f === "pinch" ? pin ?? F[0][NP] : F[tipAt.f ?? 0][NP], q = Q(l); o = [x + tipAt.x - q[0], y + tipAt.y - q[1]]; }
  return { F: F.map((f) => f.map(Q)), K: [0, 1, 2, 3].map((i) => Q([A.f[i][0], lerp(A.f[i][1], B.f[i][1], v)])), w: o, ax, ay, pw, pin: pin ? Q(pin) : null };
}
const log = (owner, w, tip, L, pose, extra = {}) => logHand({ owner: owner + ".R", wrist: w, tip, grip: tip, pose, big: true, headH: 545, arm: true, ...extra });
export function hand(o = {}) {
  const { pose = "hang", L = 250, ang = 90, side = 1, light = [-0.6, -0.8], lod = 0, from = null, dark = 0.9, owner = "driver" } = o, ink = o.ink ?? Math.max(lod ? 2 : 3.2, L * 0.0165);
  if (pose === "over") return over({ ...o, light, ink, owner }); if (pose === "ring") return ring({ ...o, light, owner }); if (pose === "edge") return edge({ ...o, light, owner }); if (pose === "lay") return lay({ ...o, light, owner });
  const G = build(o), H = halfs(NP).map((v) => v * L), HT2 = halfs(NP, 0.042, 0.026).map((v) => v * L), wh = 0.054, opt = { light, ink, lod };
  log(owner, G.w, G.F[1][NP], L, pose);
  const Pm = palm(G.w, G.ax, G.ay, G.K, L, { side, wh, light, ink, dark: 0, lod });
  let front = Pm.svg; for (const i of [3, 2, 1, 0]) front += finger(G.F[i], H, { ...opt, seed: i + 2 }); 
  // the thumb grows out of the hand's side: its root is covered with the hand's own tone
  front += finger(G.F[4], HT2, { ...opt, seed: 9 });
  return { back: from ? stub(from, G.w, L, wh, { light, ink, dark, side }) : "", front: `<g>${front}</g>`, at: { wrist: G.w, palm: G.K[1], tips: G.F.map((f) => f[NP]), pinch: G.pin, ang } };
}
// ---- over a glass edge
function over({ x = 400, y = 777, w = 150, L = 280, curl = 0, tap = 0, ang = 90, side = -1, rise = null, from = undefined, dark = 0.86, light, ink, owner, lod = 0 }) {
  const cu = list(curl, 4), tp = list(tap, 4), R = rise ?? 0.17 * L, H = halfs(NP + 2).map((v) => v * L), sg = -side;   // sg 1: the hand comes from the left
  const w0 = [x - sg * (w * 0.5 + 0.2 * L), y - R * 0.95], F = [], K = [];
  for (let i = 0; i < 4; i++) { const u = (i - 1.5) / 3, kx = x + u * w - sg * 0.055 * L, ky = y - R * (0.62 - 0.1 * Math.abs(u) * 2) , a0 = 90 - sg * (62 - 6 * i), len = [0.6, 0.68, 0.66, 0.56][sg > 0 ? 3 - i : i], n = NP + 2, p = [[kx, ky]], ds = len * L * (1 - 0.08 * cu[i]) / n; let px = kx, py = ky; const ae = ang + (u * -9) * 1;
    for (let j = 0; j < n; j++) { const s = (j + 0.5) / n, th = (lerp(a0, ae, sm(0.0, 0.3, s)) + sg * (10 - 3 * i) * sm(0.34, 0.6, s) * (i % 2 ? 0.7 : 1) - sg * 7 * sm(0.62, 0.78, s) + sg * 15 * sm(0.78, 0.98, s) - sg * tp[i] * 20 * sm(0, 0.4, s) * (1 - 0.4 * s) - sg * cu[i] * 300 * Math.pow(s, 1.6)) * RAD; px += Math.cos(th) * ds; py += Math.sin(th) * ds; p.push([px, py]); }
    F.push(p); K.push([kx, ky]); }
  const ax = [sg * 0.98, 0.18], ay = [-ax[1], ax[0]], C = tone(0); log(owner, w0, F[1][NP + 2], L, "over", { holds: "glass" });
  // the back of the hand arches up out of the dark
  const e = H[0], bk = [[w0[0] - sg * 4, w0[1] - 0.062 * L], [w0[0] + sg * 0.09 * L, w0[1] - 0.085 * L], [K[sg > 0 ? 0 : 3][0] + sg * 0.02 * L, y - R * 1.28], [x, y - R * 1.3], [K[sg > 0 ? 3 : 0][0] - sg * 0.02 * L, y - R * 1.16], [K[sg > 0 ? 3 : 0][0] + sg * e * 1.0, y - R * 0.72], [K[sg > 0 ? 3 : 0][0] + sg * e * 0.4, y + 2], [K[sg > 0 ? 0 : 3][0] - sg * e, y + 2], [w0[0] + sg * 0.1 * L, w0[1] + 0.085 * L], [w0[0] - sg * 4, w0[1] + 0.05 * L]], id = BV.uid("p"), d = sp(bk, true, 0.8);
  let b = from === null ? "" : stub(from || [w0[0] - sg * 0.55 * L, w0[1] + 0.1 * L], w0, L, 0.056, { light, ink, dark });
  b += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.b}"/><g clip-path="url(#${id})">` + fill([[w0[0] - sg * 30, w0[1] + 0.02 * L], [x - sg * w * 0.3, y - R * 0.5], [x + sg * w * 0.7, y - R * 0.34], [x + sg * w, y + 30], [w0[0] - sg * 30, y + 30]], C.d, 1, 0.8);
  for (let i = 0; i < 4; i++) b += brush([[w0[0] + sg * 0.02 * L, w0[1] - 0.03 * L + i * 0.018 * L], [lerp(w0[0], K[i][0], 0.6), y - R * 1.02 + i * 3], [K[i][0] + sg * 2, K[i][1] - e * 0.6]], 1, 2, C.d, 1, 0.022 * L) + brush([[w0[0] + sg * 0.1 * L, w0[1] - 0.05 * L + i * 0.018 * L], [lerp(w0[0], K[i][0], 0.7), y - R * 1.12 + i * 3], [K[i][0] + sg * e * 0.5, K[i][1] - e * 1.1]], 0.6, 0.6, C.l, 1, 0.02 * L);
  b += brush(bk.slice(0, 5).map(([a, c]) => [a, c + 3]), 1, 1, C.rim, 0.8, 0.018 * L) + `</g>` + inkP(sp(bk.slice(0, 7), false, 0.8), ink, 4, BV.INK, 0.8);
  let f = ""; const ord = sg > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
  // where they press on the edge a dark line lies under them
  for (const i of ord) f += brush([[F[i][3][0] - e * 1.5, y + 7], [F[i][3][0], y + 12], [F[i][3][0] + e * 1.6, y + 7]], 1, 1, BV.INK, 0.45, 9 * L / 280) + finger(F[i], H, { light, ink, seed: i + 2, lod });
  return { back: b, front: f, at: { wrist: w0, palm: [x, y - R], tips: F.map((p) => p[p.length - 1]), ang } };
}
// ---- round a wrist: every finger is a straight line that winds itself round a cylinder
function ring({ x = 560, y = 1080, rot = 12, R = 95, L = null, close = 1, off = null, thumb = null, light, owner, from = undefined, dark = 0.75 }) {
  L = L ?? R * 7.6; const cl = list(close, 4), th = thumb ?? cl.reduce((a, b) => a + b, 0) / 4, of = off || [-2.05, -1.42, 1.42, 2.02].map((v) => v * R * 1.18), c = Math.cos(rot * RAD), s = Math.sin(rot * RAD), Q = (u, v) => [x + c * u - s * v, y + s * u + c * v], ink = Math.max(3.4, L * 0.0088), n = 26, hb = 0.036 * L, R2 = R + hb * 0.72, f0 = 48 * RAD, len = [0.56, 0.62, 0.62, 0.55].map((v) => v * L), lead = 0.95 * R;
  let bk = "", fr = ""; const tips = [], K = [];
  of.forEach((u0, i) => { const total = len[i] + lead * 0.4, wrapL = total - lead, fw = f0 + clamp(cl[i]) * wrapL / R2, v0 = -R2 * Math.cos(f0), p = [], z = [], kx = u0 * 0.74, dr = (i - 1.5) * 5; K.push(Q(kx, v0 - lead));
    for (let j = 0; j <= n; j++) { const d = total * j / n; let u, v, zz; if (d < lead) { const q = d / lead; u = lerp(kx, u0, Math.sin(q * Math.PI / 2)); v = v0 - lead * (1 - q); zz = 0.7; } else { const a = f0 + (d - lead) / R2, m = Math.min(a, fw), rest = Math.max(0, d - lead - (m - f0) * R2); u = u0 + dr * (m - f0) * 1.4 + rest * 0.05 * (i - 1.5) + Math.sin(rest / R * 1.6 + i) * rest * 0.045; v = -R2 * Math.cos(m) + rest * Math.sin(m) * 0.96; zz = Math.sin(m) * R2 + rest * Math.cos(m) * 0.9; } p.push(Q(u, v)); z.push(zz); }
    const H = halfs(n).map((q) => q * L * 0.98); let cut = z.findIndex((q, j) => j > 3 && q < -hb * 0.3); if (cut < 0) cut = n + 1; tips.push(p[n]);
    if (cut <= n && n - cut >= 2) bk += finger(p.slice(cut - 2), H.slice(cut - 2), { light, ink, seed: i + 2, dark: 0.28 });
    const pf = p.slice(0, Math.min(n + 1, cut)), hf = H.slice(0, pf.length);
    // the shadow it throws on the wrist, only where it lies on it
    const on = p.filter((q, j) => j < pf.length && Math.abs((q[1] - y) * c - (q[0] - x) * s) < R * 0.92); if (on.length > 2) fr += brush(on.map(([a, b]) => [a + hb * 0.55, b + hb * 0.18]), hb * 1.7, hb * 1.7, BV.INK, 0.3);
    fr += finger(pf, hf, { light, ink, seed: i + 2, tip: cut > n }); });
  // palm and thumb: the hand stands over the wrist, its thumb goes behind
  const wr = Q(-0.1 * R, -R2 - lead - 0.36 * L), kn = K, ax = [-s * -1 * 0 + s * -1, c], ay = [-c, -s], wh = 0.056, C = tone(0);
  const tb = chain(0, 0, 0, 1, [0, 0, 0], 0, 1), tp = tb.map((_, j) => { const q = j / NP, a = f0 + q * clamp(th) * 2.7; return Q(lerp(-0.95 * R, -0.35 * R, q), lerp(-R2 - lead * 1.35, th > 0.02 ? -R2 * Math.cos(Math.min(a, 2.9)) + (1 - th) * q * 0.2 * L : -R2, Math.min(1, q * 1.25))); });
  bk += finger(tp, halfs(NP, 0.042, 0.027).map((v) => v * L), { light, ink, seed: 9, dark: 0.12 });
  const e = hb * 1.02, O = [wr, Q(-1.02 * R, -R2 - lead - 0.2 * L), [kn[0][0] - c * e, kn[0][1] - s * e], kn[1], kn[2], [kn[3][0] + c * e, kn[3][1] + s * e], Q(1.1 * R, -R2 - lead - 0.19 * L), Q(0.62 * R, -R2 - lead - 0.36 * L)], wl = Q(-0.52 * R, -R2 - lead - 0.36 * L); O[0] = wl; const d = sp(O, true, 0.8), id = BV.uid("p"), top = -R2 - lead;
  let pm = stub(from || Q(-0.9 * R, top - 1.0 * L), Q(0.05 * R, top - 0.34 * L), L, 0.075, { light, ink, dark });
  pm += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.b}"/><g clip-path="url(#${id})">` + fill([Q(0.35 * R, top - 0.5 * L), Q(0.5 * R, top - 0.2 * L), Q(0.9 * R, top - 0.02 * L), Q(1.4 * R, top + 60), Q(3 * R, top), Q(2 * R, top - 0.5 * L)], C.d) + fill([Q(0.52 * R, top - 0.5 * L), Q(0.84 * R, top - 0.2 * L), Q(1.4 * R, top + 20), Q(3 * R, top), Q(2 * R, top - 0.5 * L)], C.dd, 0.75);
  kn.forEach((k, i) => { pm += brush([Q((-0.3 + i * 0.22) * R, top - 0.32 * L), Q((-0.6 + i * 0.44) * R, top - 0.15 * L), [k[0] + hb * 0.8, k[1]]], 1, 3, C.d, 1, 0.02 * L) + brush([Q((-0.36 + i * 0.22) * R, top - 0.3 * L), Q((-0.7 + i * 0.44) * R, top - 0.15 * L), [k[0] - hb * 0.1, k[1]]], 1, 1, C.l, i > 2 ? 0.4 : 1, 0.02 * L); });
  pm += `</g>` + inkP(sp([wl, O[1], O[2]], false, 0.8), ink, 4) + inkP(sp([O[5], O[6], O[7]], false, 0.8), ink, 5);
  log(owner, wr, tips[1], L, "ring", { holds: "her wrist" });
  return { back: bk, front: pm + fr, at: { wrist: wr, palm: K[1], tips, ang: 90 + rot } };
}
// ---- round a door edge
function edge({ x = 230, y = 830, dir = 1, L = 300, out = 1, gap = null, light, owner, tap = 0 }) {
  const ou = list(out, 4), tp = list(tap, 4), g = gap ?? L * 0.105, ink = Math.max(3.2, L * 0.0145), n = NP, C = tone(0.62); let fr = "", bk = ""; const tips = [];
  const Hw = [x - dir * 0.3 * L, y + g * 0.3], any = Math.max(...ou);
  if (any > 0.01) { const P = (a, b) => [x + dir * a * L, y + b * L], O = [P(-0.36, -0.07), P(-0.2, -0.1), P(0.02, -0.2), P(0.03, 0.24), P(-0.18, 0.16), P(-0.36, 0.07)], d = sp(O, true, 0.8); bk += stub(P(-1.05, 0.12), P(-0.33, 0), L, 0.06, { light, ink, dark: 0.95 }) + fill(d, C.b) + fill([P(-0.36, 0.01), P(-0.15, 0.02), P(0.03, 0.06), P(0.03, 0.24), P(-0.18, 0.16), P(-0.36, 0.07)], C.d, 1, 0.8); for (let i = 0; i < 4; i++) bk += brush([P(-0.34, -0.03 + i * 0.02), P(-0.18, -0.05 + i * 0.05), P(0.02, -0.14 + i * 0.105)], 1, 3, i < 2 ? C.l : C.dd, 0.6, 0.016 * L); bk += inkP(sp(O.slice(0, 3), false, 0.8), ink, 3) + inkP(sp(O.slice(3), false, 0.8), ink, 4); }
  const len = [0.55, 0.64, 0.62, 0.52], sl = [-13, -4, 5, 15];
  for (const i of [3, 2, 1, 0]) { const l = len[i] * L * clamp(ou[i]) , y0 = y + (i - 1.35) * g; if (l < 3) { tips[i] = [x, y0]; continue; }
    const p = [[x - dir * 0.012 * L, y0]], z = 0.6 * L / 40; let px = p[0][0], py = p[0][1]; const m = Math.max(4, Math.ceil(n * clamp(ou[i], 0.3, 1))), ds = l / m;
    for (let j = 0; j < m; j++) { const s = (j + 0.5) * ds / (len[i] * L), a = (sl[i] - 34 * (1 - sm(0, 0.2, s)) + 17 * sm(0.24, 0.42, s) - 20 * sm(0.5, 0.66, s) + 24 * sm(0.76, 0.95, s) - 14 * tp[i] * sm(0.1, 0.5, s)) * RAD, f = lerp(0.62, 1, sm(0, 0.16, s)); px += dir * Math.cos(a) * ds * f; py += Math.sin(a) * ds * f; p.push([px, py]); }
    const H = p.map((_, j) => { const dt = (m - j) * ds / (len[i] * L); return lerp(HT, HB * 1.05, Math.pow(clamp(dt), 0.7)) * L; });
    fr += brush(p.map(([a, b], j) => [a + 0.012 * L, b + (0.02 + 0.025 * Math.sin(Math.PI * clamp(j / m * 1.4))) * L]), H[0] * 1.9, H[m] * 1.7, BV.INK, 0.34) + finger(p, H, { light, ink, seed: i + 2 });
    // it comes out of the dark: the first piece is in the door's shadow
    fr += fill([[x - dir * 0.03 * L, y0 - H[0] * 0.95], [x + dir * 0.012 * L, y0 - H[0]], [x + dir * 0.034 * L, y0 - H[0] * 0.1], [x + dir * 0.02 * L, y0 + H[0] * 0.92], [x - dir * 0.03 * L, y0 + H[0] * 0.95]], BV.M.hole, 0.6, 0.7); tips[i] = p[m]; }
  log(owner, Hw, tips[1], L, "edge", { holds: "door" });
  return { back: bk, front: fr, at: { wrist: Hw, palm: Hw, tips, ang: dir > 0 ? 0 : 180 } };
}
// ---- one fingertip, huge
function lay({ x = 480, y = 1020, w = 280, ang = 38, press = 1, light, owner, len = 1500 }) {
  const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD), up = 1 - clamp(press), h0 = w / 2, C = tone(0), M = BV.M, E = BV.E, ink = Math.max(4, w * 0.03);
  const cx = x - up * w * 0.34, cy = y - up * w * 0.42, P = (a, b) => [cx + c * a - s * b, cy + s * a + c * b], drop = (a) => -h0 * 0.36 + (a < -w * 0.5 ? (a + w * 0.5) * 0.12 : 0) - up * 0.1 * Math.max(0, -a);
  const n = 16, pts = [], hs = []; for (let i = 0; i <= n; i++) { const a = lerp(-len, h0 * 0.18, Math.pow(i / n, 0.62)); pts.push(P(a, drop(a) * 0.4)); const q = -a / w; hs.push(h0 * (0.86 + 0.1 * press * Math.exp(-((q / 0.5) ** 2)) + 0.12 * Math.exp(-(((q - 1.45) / 0.34) ** 2)) + 0.1 * Math.exp(-(((q - 3.3) / 0.4) ** 2)) + 0.02 * q)); }
  let sh = brush(pts.map(([a, b]) => [a + w * (0.06 + 0.32 * up), b + w * (0.1 + 0.42 * up)]), h0 * 1.7, h0 * 1.5, BV.INK, lerp(0.16, 0.34, press));
  const T = tube(pts, hs, light), id = BV.uid("y"), e = pts[n], he = hs[n], cap = [[-0.9, 0.5], [-0.5, 0.92], [0.05, 1.0], [0.58, 0.86], [0.92, 0.44]].map(([v, f]) => { const a = T.at(n, v); return [a[0] + c * he * f, a[1] + s * he * f]; }), O = [...T.edge(-1), ...cap, ...T.edge(1).reverse()], d = sp(O, false, 0.95);
  let o = `<clipPath id="${id}"><path d="${d}Z"/></clipPath><path d="${d}Z" fill="${C.b}"/><g clip-path="url(#${id})">`;
  const B = (a, b) => P(a * w, b * w);
  o += fill([B(-0.62, -0.7), B(-0.52, -0.2), B(-0.6, 0.12), B(-0.5, 0.7), B(1, 0.7), B(1, -0.7)], C.tip, 0.4) + fill([B(-0.24, -0.7), B(-0.16, -0.2), B(-0.26, 0.1), B(-0.12, 0.7), B(1, 0.7), B(1, -0.7)], C.tip, 0.6) + fill([B(0.18, -0.6), B(0.26, -0.1), B(0.2, 0.2), B(0.16, 0.6), B(1, 0.6), B(1, -0.6)], mix(C.tip, E.iceL, 0.35), 0.8);
  const wv = (v, k) => (i) => v + k * Math.sin(i * 1.7) + 0.05 * (hash(i + 3) - 0.5);
  o += fill([...T.edge(wv(0.18, 0.05)), B(0.5, 0.2), B(0.7, 0.8), ...T.edge(1.3).reverse()], mix(C.b, C.d, 0.7), 1, 0.9) + fill([...T.edge(wv(0.48, 0.05)), B(0.42, 0.34), B(0.5, 0.9), ...T.edge(1.3).reverse()], C.d, 1, 0.9) + fill([...T.edge(wv(0.78, 0.04)), B(0.3, 0.46), B(0.3, 0.9), ...T.edge(1.3).reverse()], C.dd, 0.9, 0.9);
  for (const [a, b] of [[0, 5], [6, 10], [11, 15]]) o += brush(T.edge(-0.5, a, b), 2, 2, C.l, 1, w * 0.17);
  // loose skin gathers at the bends; tiny pores
  for (const [a0, k] of [[-1.45, 1], [-3.2, 1.1]]) for (let i = 0; i < 4; i++) o += brush([B(a0 + i * 0.13, -0.46), B(a0 + 0.06 + i * 0.14, -0.2), B(a0 + 0.03 + i * 0.13, 0.12), B(a0 - 0.03 + i * 0.11, 0.4)], 1, 1, i % 2 ? C.d : C.dd, 0.75, w * 0.03 * k);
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
export { tone, logArm };
