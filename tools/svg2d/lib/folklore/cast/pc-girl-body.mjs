// Pesta, the plague child: THE GIRL'S BODY AND CLOTHES (M1, 28 Dec 2026). Shot writers use LIB/legend-pc-girl.mjs.
// ============================== USAGE ==============================
//   bodyView({ x, y (head centre), k, yaw, lean (deg, about the feet), dx, sway }) -> B      a small 3-D body in head heights (y .66 = neck, 3.55 = hem, 4.1 = floor); turns through all angles
//   dress(B, o) | gown(B, o) | shawl(B, o) | feet(B, o) | neck(B, H, o) | seat(B, o) -> svg
//   gownHem({ at: (u, v) => [x, y], n, k, from, to, see: (u) => 0..1 }) -> svg      THE RED HEM (also for Elsa's nightgown): u 0..1 along the hem, v 0 = the edge .. 1 = top of the flowers; k = px per head height
//   gownCollar(B) ruffle; cloth({ x, y, w, t, press, wrap }) the nightgown pressed to a face
// ===================================================================
import * as PC from "../../legend-pc-look.mjs";
import * as K from "./pc-girl-head.mjs";
import { logLeg } from "../../limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = PC, { r1, sm, curve, poly, tube, fill, line, blob, clip, swell, rowAt, grainFill, frostBranch, drop } = K, D = Math.PI / 180, { sin, cos, abs, max, min, PI, sqrt } = Math;
const DRESS = [[.62, .1, .1], [.7, .19, .15], [.77, .31, .18], [.88, .365, .2], [1.2, .355, .21], [1.6, .365, .23], [2.2, .43, .29], [2.9, .505, .355], [3.6, .57, .41]];
const GOWN = [[.62, .1, .1], [.7, .2, .16], [.77, .31, .19], [.9, .365, .22], [1.3, .39, .25], [1.8, .44, .3], [2.4, .51, .36], [3.0, .575, .415], [3.6, .63, .46]];
const SHAW = [[.6, .115, .115], [.68, .19, .16], [.75, .32, .2], [.84, .42, .235], [1.0, .475, .26], [1.3, .465, .27], [1.7, .45, .285], [2.3, .48, .33]];
export const HEM = 3.55, FLOOR = 4.1;
export function bodyView({ x, y, k, yaw = 0, lean = 0, dx = 0, sway = 0, tilt = .13, squash = 1, pivot = FLOOR }) {
  const c = cos(yaw * D), s = sin(yaw * D), cl = cos(lean * D), sl = sin(lean * D), nx = x + dx * k, B = { x, y, k, c, s, yaw, lean, sway };
  B.scr = (x1, Y, z1 = 0) => { let Y2 = Y + tilt * z1 * sm(.6, 3.4, Y); Y2 = Y2 > .7 ? .7 + (Y2 - .7) * squash : Y2; const h = pivot - .66, X0 = x1 + sway * sm(1.4, 3.6, Y) * .1, u = clamp((Y2 - .66) / h); return [nx + k * (X0 * 1 + sl * h * (1 - u) * 0 - sl * h * u), y + k * (.66 + (Y2 - .66) * lerp(1, cl, .8))]; };
  B.p = ([X, Y, Z]) => B.scr(X * c + Z * s, Y, -X * s + Z * c);
  // th (deg): 0 = her front, 90 = her left side. t = seen angle, -90..90 = the side we see
  B.t = (th, R, Y) => { const r = rowAt(R, Y), d = Math.atan2(r[2] * s, r[1] * c) / D; let t = th + d; t = ((t + 180) % 360 + 360) % 360 - 180; return { t, W: sqrt((r[1] * c) ** 2 + (r[2] * s) ** 2) }; };
  B.on = (th, Y, R, g = 0) => { const q = B.t(th, R, Y), t = clamp(q.t, -90, 90); return [...B.scr((q.W + g) * sin(t * D), Y, .4 * (q.W + g) * cos(t * D)), 90 - abs(q.t)]; };   // [2] > 0: we see it
  B.seen = (t, Y, R, g = 0) => { const q = B.t(0, R, Y); return B.scr((q.W + g) * sin(t * D), Y, .4 * (q.W + g) * cos(t * D)); };
  B.thOf = (t, R, Y) => t - B.t(0, R, Y).t;
  B.runs = (f, R, n = 24) => { const out = []; let cur = null; for (let i = 0; i <= n; i++) { const u = i / n, [th, Y] = f(u), v = 90 - abs(B.t(th, R, Y).t); if (v > -2) (cur ??= []).push(u); else if (cur) { out.push(cur); cur = null; } } if (cur) out.push(cur); return out.filter((q) => q.length > 1).map((q) => [q[0], q[q.length - 1]]); };
  B.path = (f, R, m = 6) => B.runs(f, R).map(([a, b]) => Array.from({ length: m }, (_, i) => { const [th, Y] = f(lerp(a, b, i / (m - 1))); return B.on(th, Y, R); }));
  return B;
}
const LW = (k) => max(2.4, .0135 * k);
function skirtShape(B, R, y0, y1, o = {}) { const ys = [], n = 7; for (let i = 0; i <= n; i++) ys.push(lerp(y0, y1, (i / n) ** .8)); const wave = (t) => .028 * cos((t + B.yaw) * 5.2 * D * 2) * cos(t * D), L = ys.map((Y) => B.seen(-90, Y, R)), Q = ys.map((Y) => B.seen(90, Y, R)), hem = []; for (let i = 1; i < 12; i++) { const t = 90 - i * 15; hem.push(B.seen(t, y1 + wave(t), R)); } return { d: curve([...Q, ...hem, ...L.reverse()]), wave }; }
function folds(B, R, y0, y1, C, k, n = 22, seed = 3) {
  let dk = "", li = "", s = ""; const lod = k > 150;
  for (let j = 0; j < n; j++) { const th = j / n * 360 + 7 * (hash(j + seed) - .5), a = y0 + (.15 + .9 * hash(j * 3 + seed)) * (j % 2 ? .55 : .12), P = [a, lerp(a, y1, .5), y1 - .01].map((Y, i) => B.on(th + (i - 1) * 2, Y, R)); if (P[2][2] < 3) continue;
    const q = [a + .1, lerp(a, y1, .6), y1].map((Y) => B.on(th + 6.5, Y, R)); s += fill(curve([P[0], P[1], P[2], [lerp(P[2][0], q[2][0], 1), q[2][1]], q[1]]), C[2], .5); dk += curve(P, false); if (lod && j % 2 === 0) { const w = [a + .25, lerp(a, y1, .55), y1 - .12].map((Y) => B.on(th - 4, Y, R)); if (w[2][2] > 5) li += curve(w, false); } }
  return s + line(dk, mix(C[2], INK, .55), max(1.2, .0075 * k), .9) + line(li, C[1], max(1.2, .011 * k), .6);
}
const lightG = (o, B) => (o.L ? o.L : () => "");
export function dress(B, o = {}) {   // grey linen, wet at the hem
  const { k } = B, C = [M.grey, M.greyL, M.greyS], y1 = o.to ?? HEM, { d } = skirtShape(B, DRESS, .7, y1), sd = o.dark ?? 1; let s = "", a = "";
  if (y1 >= HEM) s += fill(curve([-80, -40, 0, 40, 80].map((t) => B.seen(t, y1 - .02, DRESS)).concat([80, 40, 0, -40, -80].map((t) => { const p = B.seen(t, y1 - .02, DRESS); return [p[0], p[1] - .1 * k * cos(t * D)]; }))), mix(C[2], INK, .6));
  a += folds(B, DRESS, 1.35, y1 + .03, C, k); if (y1 >= HEM) { const w = []; for (let i = 0; i <= 14; i++) { const t = -90 + i * 180 / 14; w.push(B.seen(t, y1 - .34 - .16 * hash(Math.round(i * 1.7) + 3) - (i % 3 ? 0 : .12), DRESS)); } a += fill(curve([...w, ...[90, 45, 0, -45, -90].map((t) => B.seen(t, y1 + .1, DRESS))]), mix(C[2], M.waxD, .35), .55); }
  if (k > 150) for (let i = 0; i < 7; i++) { const p = B.seen(-70 + 140 * hash(i * 5 + 2), 1.7 + 1.5 * hash(i * 7 + 1), DRESS); a += fill(curve([[p[0] - .05 * k, p[1]], [p[0], p[1] - .035 * k], [p[0] + .06 * k, p[1] + .01 * k], [p[0] + .01 * k, p[1] + .07 * k]]), C[2], .3); }
  a += fill(curve([[1, .8], [.55, 1.3], [.6, 2.2], [.5, 3], [.62, 3.8], [1.2, 3.8], [1.3, .8]].map(([q, Y]) => { const r = B.seen(90, clamp((Y - 0)) ? Y : Y, DRESS), l = B.seen(-90, Y, DRESS), f = sd > 0 ? q : 1 - q; return [lerp(l[0], r[0], sd > 0 ? .28 + .72 * f : f - .28 * (1 - q) * 0), r[1]]; })), C[2], sd > 0 ? .38 : 0);
  return s + blob(d, C[0], LW(k)) + clip(d, a + grainFill(K.RECT) + lightG(o)(K.RECT));
}
// ---- the red hem
export function gownHem({ at, n = 10, k = 300, from = 0, to = 1, see = () => 1, lite = false }) {
  const R = M.RED, w = max(1.4, .013 * k), span = to - from; let d1 = "", d2 = "", lf = ""; const L = (v, f0 = from, f1 = to, m = 22) => { let out = "", cur = []; for (let i = 0; i <= m; i++) { const u = lerp(f0, f1, i / m); if (see(u) > .02) cur.push(at(u, v)); else { if (cur.length > 2) out += curve(cur, false); cur = []; } } return cur.length > 2 ? out + curve(cur, false) : out; };
  d1 += L(.3); d2 += L(.05);
  if (!lite) { let cur = "", m = n * 8; let pts = []; for (let i = 0; i <= m; i++) { const u = lerp(from, to, i / m); if (see(u) > .05) pts.push(at(u, .175 + .055 * sin(i / m * n * 2 * PI))); else { if (pts.length > 2) cur += curve(pts, false); pts = []; } } if (pts.length > 2) cur += curve(pts, false); d1 += cur; }
  for (let j = 0; j < n; j++) { const u0 = from + (j + .5) / n * span, f = see(u0); if (f < .06) continue; const h = .27 / n * span, P = (a, v) => at(u0 + a * h, v), sc = j % 2 ? .82 : 1, V = (v) => .3 + v * .66 * sc;
    d1 += curve([P(0, .3), P(0, V(.5)), P(0, V(.82))], false); const leaf = (a0, v0, a1, v1, t) => { const p = P(a0, v0), q = P(a1, v1), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = -(q[1] - p[1]) * t, ny = (q[0] - p[0]) * t; return curve([p, [mx + nx, my + ny], q, [mx - nx, my - ny]]); };
    lf += leaf(0, V(.72), 0, V(1.1), .3); if (lite) { lf += leaf(0, V(.3), .8, V(.75), .25) + leaf(0, V(.3), -.8, V(.75), .25); continue; }
    for (const g of [-1, 1]) for (const [v, a, b, t] of [[.06, 1.18, .36, .26], [.3, 1.02, .66, .26], [.54, .68, .95, .27]]) { d2 += curve([P(0, V(v)), P(g * a * .5, V(v + .03)), P(g * a * .8, V(b - .16))], false); lf += leaf(g * a * .62, V(b - .22), g * a, V(b), t); } }
  return line(d1, R, w) + line(d2, R, w * .72) + fill(lf, R) + (k > 260 && !lite ? line(d1, M.redL, w * .28, .55) : "");
}
export function gown(B, o = {}) {   // Elsa's second nightgown: cream, gathered, red hem
  const { k } = B, C = [M.gown, M.gownL, M.gownS], y1 = o.to ?? HEM, { d, wave } = skirtShape(B, GOWN, .7, y1); let s = "", a = "";
  if (y1 >= HEM) s += fill(curve([-80, -40, 0, 40, 80].map((t) => B.seen(t, y1 - .02, GOWN)).concat([80, 40, 0, -40, -80].map((t) => { const p = B.seen(t, y1 - .02, GOWN); return [p[0], p[1] - .1 * k * cos(t * D)]; }))), mix(C[2], INK, .55));
  a += folds(B, GOWN, .95, y1 + .03, C, k, 24, 5);
  if (y1 >= HEM) a += gownHem({ at: (u, v) => { const th = u * 360, Y = y1 - .03 - v * .62, q = B.on(th, Y, GOWN); return [q[0], q[1] + wave(B.t(th, GOWN, Y).t) * k * (1 - v)]; }, see: (u) => clamp((90 - abs(B.t(u * 360, GOWN, y1 - .2).t)) / 60), n: 16, k, lite: k < 150 });
  a += fill(curve([[.72, .8], [.66, 1.4], [.8, 2.2], [.72, 3], [.8, 3.8], [1.2, 3.8], [1.2, .8]].map(([q, Y]) => { const r = B.seen(90, Y, GOWN), l = B.seen(-90, Y, GOWN); return [lerp(l[0], r[0], (o.dark ?? 1) > 0 ? q : 1 - q), r[1]]; })), mix(C[2], M.waxD, .3), .42);
  return s + blob(d, C[0], LW(k)) + clip(d, a + grainFill(K.RECT) + lightG(o)(K.RECT));
}
export function gownCollar(B, o = {}) { const { k } = B, P = [], Q = []; for (let i = 0; i <= 14; i++) { const t = -90 + i * 180 / 14, z = i % 2 ? .02 : -.012; P.push(B.seen(t, .755 + z, GOWN, -.05)); Q.push(B.seen(t, .665, GOWN, .0)); } const d = curve([...P, ...Q.reverse()]); return blob(d, M.gownL, LW(k) * .8) + clip(d, Array.from({ length: 13 }, (_, i) => swell([B.seen(-84 + i * 14, .66, GOWN), B.seen(-84 + i * 14, .75, GOWN, -.05)], .009 * k, mix(M.gownS, INK, .3), .8)).join("") + lightG(o)(K.RECT)); }

// ---- the crossed shawl, charcoal brown wool with a fringe
const yl = (th) => { const a = abs(((th + 180) % 360 + 360) % 360 - 180); return a > 90 ? 1.42 + .85 * sm(95, 180, a) : 1.42 + .16 * sm(90, 30, a) - .12 * sm(26, 0, a); }, ytop = (th) => { const a = abs(((th + 180) % 360 + 360) % 360 - 180); return a > 100 ? .6 : lerp(.96, .64, sm(0, 58, a)); };
export function shawl(B, o = {}) {
  const { k } = B, lw = LW(k), t = o.t ?? 0, C = [M.shaw, M.shawL, M.shawS], bot = [], top = []; for (let i = 0; i <= 24; i++) { const q = -90 + i * 7.5, th = B.thOf(q, SHAW, 1.5); bot.push(B.seen(q, yl(th), SHAW)); top.push(B.seen(q, ytop(B.thOf(q, SHAW, .8)), SHAW)); }
  const sideR = [.84, 1.0, 1.2].map((Y) => B.seen(90, Y, SHAW)), sideL = [1.2, 1.0, .84].map((Y) => B.seen(-90, Y, SHAW)), d = curve([...top.filter((_, i) => i % 2 === 0), ...sideR, ...bot.filter((_, i) => i % 2 === 0).reverse(), ...sideL]);
  let s = "", fr = "", fr2 = ""; const n = k > 150 ? 54 : 30;   // fringe: each tassel has its own place, the ends always move
  for (let j = 0; j < n; j++) { const th = j / n * 360, y0 = yl(th), p = B.on(th, y0 - .02, SHAW); if (p[2] < 4) continue; const l = (.17 + .05 * hash(j)) * k, w = sin(t * (1.1 + .4 * hash(j + 5)) + j * .7) * .012 * k; fr += curve(tube([p, [p[0] + w * .4 + .008 * k * (hash(j * 3) - .5), p[1] + l * .55], [p[0] + w * 1.6, p[1] + l]], [.013 * k, .0125 * k, .004 * k], 0, .5)); }
  s += `<path d="${fr}" fill="${C[0]}" stroke="${INK}" stroke-width="${r1(lw * .6)}" stroke-linejoin="round"/>` + blob(d, C[0], lw); let a = "";
  const strip = (f, wd, col, seed, over) => {   // a band of wool laid round her: f(u) = [th, top y], wd(u) its width
    let q = ""; for (const [u0, u1] of B.runs((u) => [f(u)[0], f(u)[1] + .2], SHAW)) { const T = [], L = [], m = 9; for (let i = 0; i <= m; i++) { const u = lerp(u0, u1, i / m), [th, y0] = f(u); T.push(B.on(th, y0, SHAW, over ? .01 : 0)); L.push(B.on(th, y0 + wd(u), SHAW, over ? .01 : 0)); } const e = curve([...T, ...L.reverse()]); let b = fill(curve([...T.slice(0, m + 1).map((p, i) => [lerp(p[0], L[m - i][0], .62), lerp(p[1], L[m - i][1], .62)]), ...L]), C[2], .6);
      for (const v of [.17, .34, .52, .7, .86]) { const P = Array.from({ length: 7 }, (_, i) => { const p = T[Math.round(i * m / 6)], r = L[m - Math.round(i * m / 6)], g = v + .035 * sin(i * 1.7 + v * 20 + seed); return [lerp(p[0], r[0], g), lerp(p[1], r[1], g)]; }); b += swell(P, .013 * k, mix(C[2], INK, .5), .95, .3, .3); if (k > 150) b += line(curve(P.slice(1, 6).map(([x, y]) => [x, y - .017 * k]), false), C[1], .008 * k, .65); }
      q += fill(curve([...T.map((p) => [p[0], p[1] + .02 * k]), ...L.map((p) => [p[0], p[1] + .055 * k])]), mix(C[2], INK, .4), .7) + blob(e, col, lw * .85) + clip(e, b + grainFill(K.RECT) + lightG(o)(K.RECT)); } return q; };
  // her back: one big wet corner, folds that run down into the point
  for (const g of [-1, 1]) for (let j = 0; j < 6; j++) for (const P of B.path((u) => [g * lerp(92, 178, u), lerp(.74 + j * .11, 1.05 + j * .19, u ** 1.3)], SHAW, 6)) a += swell(P, .014 * k, mix(C[2], INK, .45), .9, .2, .3) + (k > 150 ? line(curve(P.map(([x, y]) => [x, y - .018 * k]), false), C[1], .008 * k, .5) : "");
  for (const P of B.path((u) => [lerp(95, 265, u), yl(lerp(95, 265, u)) - .1], SHAW, 9)) a += line(curve(P, false), C[1], .014 * k, .55) + line(curve(P.map(([x, y]) => [x, y - .045 * k]), false), C[1], .006 * k, .5);
  a += fill(curve([...bot.filter((_, i) => i % 3 === 0), ...bot.filter((_, i) => i % 3 === 0).reverse().map((p) => [p[0], p[1] - .16 * k])]), C[2], .55);
  s += clip(d, a + grainFill(K.RECT) + lightG(o)(K.RECT));
  const bandF = (g) => (u) => [g * lerp(86, -80, u), lerp(.665, 1.3, u ** .95) + .03 * sin(u * PI)], wdF = (u) => lerp(.24, .42, sm(0, .6, u)) - .06 * sm(.75, 1, u);
  s += strip(bandF(-1), wdF, mix(C[0], C[2], .22), 2) + strip(bandF(1), wdF, C[0], 5, true); return s;
}
// the piece of the shawl that lies over a shoulder and the start of the arm
export function shoulderCap(B, S, E0, o = {}) { const { k } = B, dx = E0[0] - S[0], dy = E0[1] - S[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, g = S[0] < B.x ? -1 : 1, C = [M.shaw, M.shawL, M.shawS], P = (a, n) => [S[0] + ux * a * k - uy * n * k * g, S[1] + uy * a * k + ux * n * k * g], N = [S[0] - g * .17 * k, S[1] - .1 * k], out = [N, P(-.04, -.15), P(.16, -.172), P(.3, -.16), P(.34, 0), P(.29, .155), P(.12, .16)], d = curve([...out, [S[0] - g * .16 * k, S[1] + .14 * k]]);
  let a = ""; for (const f of [.08, .18, .27]) a += swell([P(f - .04, -.18), P(f + .03, 0), P(f - .05, .17)], .013 * k, mix(C[2], INK, .45), .9); a += fill(curve([P(.22, -.2), P(.27, 0), P(.2, .2), P(.4, .2), P(.4, -.2)]), C[2], .5);
  let fr = ""; if (o.fringe !== 0) for (let i = 0; i < 7; i++) { const p = P(.31, -.13 + i * .043), w = sin((o.t ?? 0) * 1.3 + i * .8) * .008 * k; fr += curve(tube([p, [p[0] + ux * .05 * k + w * .4, p[1] + .06 * k], [p[0] + ux * .06 * k + w, p[1] + .13 * k]], [.012 * k, .011 * k, .004 * k], 0, .5)); }
  return (fr ? `<path d="${fr}" fill="${C[0]}" stroke="${INK}" stroke-width="${r1(LW(k) * .6)}"/>` : "") + fill(d, C[0]) + clip(d, a + grainFill(K.RECT) + lightG(o)(K.RECT)) + line(curve(out.slice(0), false), INK, LW(k) * .9); }

// the nightgown over the start of a sleeve: no ring at the shoulder, only creases
export function gownShoulder(B, S, E0, o = {}) { const { k } = B, g = S[0] < B.x ? -1 : 1, dx = E0[0] - S[0], dy = E0[1] - S[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, d = curve([[S[0] - g * .2 * k, S[1] - .085 * k], [S[0] - g * .05 * k, S[1] - .118 * k], [S[0] + ux * .09 * k, S[1] + uy * .09 * k - .02 * k], [S[0] + ux * .1 * k - g * .06 * k, S[1] + uy * .1 * k + .06 * k], [S[0] - g * .12 * k, S[1] + .2 * k], [S[0] - g * .24 * k, S[1] + .1 * k]]); return fill(d, M.gown) + clip(d, lightG(o)(K.RECT) + grainFill(K.RECT)) + swell([[S[0] - g * .08 * k, S[1] - .06 * k], [S[0] - g * .02 * k, S[1] + .04 * k], [S[0] - g * .055 * k, S[1] + .17 * k]], .012 * k, mix(M.gownS, INK, .4), .85) + swell([[S[0] - g * .02 * k, S[1] - .03 * k], [S[0] + ux * .1 * k, S[1] + uy * .1 * k], [S[0] + ux * .2 * k, S[1] + uy * .2 * k]], .009 * k, mix(M.gownS, INK, .4), .6); }

// ---- neck: a thin child's neck; twist 0..1 = wrung like a wet cloth
export function neck(B, H, o = {}) {
  const { k } = B, tw = o.twist ?? 0, base = B.scr(.02 * B.s, .72), top = H, bend = tw * .1 * k, m = [lerp(base[0], top[0], .5) + bend * 1.1, lerp(base[1], top[1], .5)], P = tw > .01 ? [base, [lerp(base[0], m[0], .7) + bend * .1, lerp(base[1], m[1], .55)], m, [lerp(m[0], top[0], .55) + bend * .2, lerp(m[1], top[1], .5)], top] : [base, m, top], wB = .125, wM = lerp(.1, .062, tw), W = tw > .01 ? [wB * k, lerp(.108, .078, tw) * k, wM * k, lerp(.1, .072, tw) * k, .098 * k] : [wB * k, wM * k, .098 * k], d = curve(tube(P, W, .3, .3)), c1 = mix(M.wax, M.ash, .55); let s = "", a = "";
  if (o.chest !== false && B.c > .15) { const q = curve([B.scr(-.22 * B.c, .74), B.scr(-.09 * B.c, .67), B.scr(.09 * B.c + .02 * B.s, .67), B.scr(.22 * B.c + .06 * B.s, .74), B.scr(.12 * B.c + .16 * B.s, .98), B.scr(.17 * B.s, 1.1), B.scr(-.12 * B.c + .12 * B.s, .98)]); s += fill(q, mix(c1, M.waxS, .2)) + clip(q, swell([B.scr(-.16 * B.c, .8), B.scr(-.07 * B.c + .1 * B.s, .845), B.scr(-.02 + .14 * B.s, .87)], .012 * k, M.waxD, .8) + swell([B.scr(.16 * B.c + .05 * B.s, .8), B.scr(.08 * B.c + .13 * B.s, .845), B.scr(.02 + .14 * B.s, .87)], .012 * k, M.waxD, .8) + lightG(o)(K.RECT)); }
  a += fill(curve([[top[0] - .3 * k, top[1] - .1 * k], [top[0] + .3 * k, top[1] - .1 * k], [top[0] + .2 * k, lerp(top[1], base[1], .55)], [top[0], lerp(top[1], base[1], .72)], [top[0] - .2 * k, lerp(top[1], base[1], .5)]]), mix(M.waxS, M.waxD, .5), .85 * (1 - .5 * tw));
  if (tw < .5) a += swell([[lerp(base[0], top[0], .8) + .055 * k * (B.c < 0 ? 0 : 1), lerp(base[1], top[1], .7)], [lerp(base[0], top[0], .3) + .05 * k, lerp(base[1], top[1], .3)], [base[0] + .025 * k, base[1] + .02 * k]], .01 * k, M.waxD, .7 * (1 - 2 * tw));
  if (tw > .01) { const n = 9, at = (f, e) => { const q = clamp(f) * (P.length - 1), i = min(P.length - 2, Math.floor(q)), v = q - i, a0 = P[i], a1 = P[i + 1], w = lerp(W[i], W[i + 1], v); return [lerp(a0[0], a1[0], v) + e * w, lerp(a0[1], a1[1], v)]; }; for (let i = -2; i < n; i++) { const f = (i + .2) / n, sl = .2 * tw + .02, q = [at(f, -1.1), at(f + sl * .35, -.3), at(f + sl * .75, .45), at(f + sl, 1.1)]; a += fill(curve([q[0], q[1], q[2], q[3], at(f + sl + .045, 1.1), at(f + sl * .7 + .055, .3), at(f + sl * .3 + .03, -.45)]), M.waxD, .7 * tw) + swell(q, .013 * k, mix(M.waxD, INK, .6), tw); } }
  if (o.bulge != null && o.bulge > 0 && o.bulge < 1) { const u = o.bulge, h = sin(PI * clamp(u * 1.02)) ** .6, q = [lerp(top[0], base[0], u * 1.05), lerp(top[1] + .02 * k, base[1] + .06 * k, u)], r = .15 * k * h, e = curve(Array.from({ length: 10 }, (_, i) => { const g = i / 10 * 2 * PI; return [q[0] + cos(g) * r * 1.08, q[1] + sin(g) * r * .92]; })); return s + blob(d, c1, LW(k)) + clip(d, a) + blob(e, c1, LW(k)) + clip(e, fill(curve([[q[0] - r, q[1] + r * .2], [q[0], q[1] + r * .5], [q[0] + r * 1.2, q[1] - r * .1], [q[0] + r * 1.2, q[1] + r * 1.3], [q[0] - r, q[1] + r * 1.3]]), M.waxS, .8) + line(curve([[q[0] - r * .6, q[1] - r * .3], [q[0] - r * .1, q[1] - r * .62], [q[0] + r * .4, q[1] - r * .5]], false), M.waxL, r * .13, .8)) + fill(curve(tube([[q[0], q[1] - r * .9], [q[0], q[1] - r * 1.4]], [.085 * k, .09 * k], 0, 0)), c1); }
  const m0 = P.length; return s + fill(d, c1) + clip(d, a + grainFill(K.RECT) + lightG(o)(K.RECT)) + line(curve(P.map((p, i) => [p[0] - W[i], p[1]]), false), INK, LW(k)) + line(curve(P.map((p, i) => [p[0] + W[i], p[1]]), false), INK, LW(k));
}

// ---- bare feet like soot
export function foot(B, X, o = {}) {
  const { k } = B, c = B.c, s = B.s, lift = o.lift ?? 0, back = o.back ?? 0, F = [[-.055, 0], [-.088, .13], [-.092, .22], [-.045, .262], [.045, .262], [.092, .22], [.088, .13], [.055, 0]], S1 = [[-.055, 0], [-.1, .13], [-.085, .225], [.05, .235], [.255, .24], [.262, .175], [.14, .1], [.058, 0]], a = min(1, abs(s) * 1.15), g = s >= 0 ? 1 : -1, zf = X * -s * B.k * .13, A = B.p([X, 3.84, 0]), up = -lift * k, cz = c < 0 ? .84 : 1;
  const Sx = g > 0 ? S1 : [...S1].reverse().map(([p, q]) => [-p, q]), P = F.map((f, i) => [A[0] + k * lerp(f[0], Sx[i][0], a), A[1] + zf * 0 + up + k * lerp(f[1] * cz, Sx[i][1], a) - back * .1 * k * (i > 1 && i < 6 ? 1 : .4)]), d = curve(P), hip = B.p([X, 3.2, 0]), leg = curve(tube([[lerp(hip[0], A[0], .3), hip[1]], [lerp(hip[0], A[0], .8), A[1] - .2 * k + up * .7], [A[0], A[1] + .03 * k + up]], [.085 * k, .072 * k, .058 * k], 0, .2)), lw = LW(k);
  const c1 = mix(M.wax, M.ash, .4), g2 = (y) => A[1] + up + y * k; let q = `<path d="${leg}${d}" fill="${c1}" stroke="${INK}" stroke-width="${r1(lw * 2)}" stroke-linejoin="round" paint-order="stroke"/>`, i1 = fill(poly([[A[0] + .012 * k, g2(-.7)], [A[0] + .3 * k, g2(-.7)], [A[0] + .3 * k, g2(.3)], [A[0] + .02 * k, g2(.05)]]), M.waxS, .7);
  i1 += fill(curve([[-.4, .3], [-.4, .02], [-.09, -.03], [-.045, .06], [-.01, -.06], [.03, .05], [.07, -.02], [.42, .04], [.42, .3]].map(([u, v]) => [A[0] + u * k, g2(v)])), M.sootH);
  q += clip(leg + d, i1 + lightG(o)(K.RECT).replace(/fill=/g, 'opacity=".4" fill=')) + (k > 120 ? frostBranch(A[0] - .01 * k, g2(.03), -92, .26 * k, 5 + Math.round(X * 10), max(1.1, .008 * k), .9) + frostBranch(A[0] + .03 * k, g2(.02), -78, .16 * k, 9, max(1, .006 * k), .8) : "");
  if (k > 150) { const T = P.slice(2, 6), at = (f) => { const v = f * 3, i = min(2, Math.floor(v)), e = v - i; return [lerp(T[i][0], T[i + 1][0], e), lerp(T[i][1], T[i + 1][1], e)]; }; for (const f of [.24, .42, .6, .78]) { const p = at(f); if (c > -.3) q += line(poly([[p[0], p[1] - .012 * k], [p[0] - (p[0] - A[0]) * .1, p[1] - .055 * k]], false), M.sootL, .009 * k, .8); } }
  logLeg({ owner: `girl.${X < 0 ? "R" : "L"}`, fig: "girl", hip, knee: [lerp(hip[0], A[0], .8), A[1] - .2 * k + up * .7], ankle: [A[0], A[1] + up], heel: [A[0], P[2][1]], toe: P[4], headH: k, fwd: [s, 0], planted: lift < .02, creature: true });
  return q;
}
export const feet = (B, o = {}) => { const a = [[-.135, o.lR ?? 0, o.bR ?? 0], [.135, o.lL ?? 0, o.bL ?? 0]].sort((p, q) => -p[0] * B.s + q[0] * B.s); return a.map(([X, l, b]) => foot(B, X, { ...o, lift: l, back: b })).join(""); };

// ---- sitting on a stool (10, k3-bun): lap towards us and to the side
export function seat(B, o = {}) {
  const { k } = B, g = B.s >= 0 ? 1 : -1, C = [M.grey, M.greyL, M.greyS], P = (a, Y) => [B.x + g * a * k, B.y + Y * k], d = curve([P(-.3, 1.2), P(-.37, 1.5), P(-.42, 1.75), P(-.44, 2.02), P(-.3, 2.14), P(-.13, 2.25), P(-.14, 2.7), P(-.2, 3.2), P(-.16, 3.36), P(.12, 3.43), P(.42, 3.42), P(.72, 3.36), P(.77, 3.2), P(.72, 2.6), P(.74, 2.1), P(.7, 1.84), P(.55, 1.69), P(.36, 1.6), P(.32, 1.4), P(.3, 1.2)]); let a = "";
  a += fill(curve([P(-.5, 1.9), P(-.1, 2.0), P(.3, 1.96), P(.6, 1.92), P(.66, 2.3), P(.55, 2.7), P(.6, 3.5), P(-.3, 3.5), P(-.2, 2.2)]), C[2], .5);
  for (const [q, w] of [[[P(.58, 1.8), P(.46, 2.3), P(.44, 2.8), P(.5, 3.4)], 1], [[P(.3, 1.92), P(.2, 2.4), P(.18, 2.9), P(.2, 3.4)], 1], [[P(.68, 1.95), P(.62, 2.5), P(.66, 3.3)], .8], [[P(.05, 2.05), P(-.02, 2.6), P(-.04, 3.3)], .9], [[P(-.3, 1.72), P(0, 1.84), P(.3, 1.8), P(.5, 1.74)], 1], [[P(-.36, 1.9), P(-.1, 2.02), P(.2, 1.99)], .8]]) a += swell(q, .016 * k * w, mix(C[2], INK, .5), .9) + line(curve(q.map(([x, y]) => [x - .028 * k, y]), false), C[1], .01 * k, .5);
  a += fill(curve([P(-.4, 3.05), P(-.1, 3.12), P(.1, 2.98), P(.3, 3.13), P(.5, 3.0), P(.9, 3.08), P(.9, 3.6), P(-.4, 3.6)]), mix(C[2], M.waxD, .35), .55);
  const B2 = { ...B, p: ([X, Y, Z]) => { const q = P(.2 + (X < 0 ? -.12 : .22) + (Z ?? 0) * .5, Y); return q; } }; return { feet: foot(B2, -.135, o) + foot(B2, .135, o), svg: blob(d, C[0], LW(k)) + clip(d, a + grainFill(K.RECT) + lightG(o)(K.RECT)) };
}
// ---- the nightgown pressed to her face (24): a bundle with folds; press 0..1 from the arms up to the face
export function cloth({ x, y, w, t = 0, u = 1, L = null }) { const q = w / 100, P = (a) => a.map(([X, Y]) => [x + X * q, y + Y * q]), d = curve(P([[-52, -8], [-38, -26], [-14, -31], [8, -25], [30, -30], [50, -14], [55, 10], [46, 32], [36, 66], [28, 96], [10, 104], [-8, 98], [-24, 104], [-38, 88], [-44, 50], [-56, 22]])), C = [M.gown, M.gownL, M.gownS]; let a = fill(curve(P([[-60, 20], [-20, 30], [20, 22], [60, 12], [60, 110], [30, 100], [22, 60], [-10, 56], [-34, 70], [-50, 110]])), C[2], .5);
  for (const f of [[[-46, -6], [-20, 6], [6, 0], [30, 8], [50, 4]], [[-36, -20], [-12, -14], [10, -16], [38, -20]], [[-42, 22], [-14, 26], [16, 18], [44, 24]], [[-30, 34], [-26, 62], [-32, 96]], [[-4, 32], [0, 66], [-6, 98]], [[24, 30], [20, 60], [24, 92]]]) a += swell(P(f), 2.6 * q, mix(C[2], INK, .4), .9) + line(curve(P(f.map(([X, Y]) => [X - 1, Y - 3.4])), false), C[1], 1.8 * q, .8);
  a += gownHem({ at: (U, v) => [x + q * (-46 + 94 * U), y + q * (94 - 26 * v + 5 * sin(U * 9))], n: 5, k: w * 1.1 }); return blob(d, C[0], max(3, 2.2 * q)) + clip(d, a + grainFill(K.RECT) + (L ? L(K.RECT) : "")); }
