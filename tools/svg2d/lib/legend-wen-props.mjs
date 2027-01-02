// The Wendigo: THE PROPS: bowl, pot, candles, spoon, knife, steam, the pour, the lump of ice and the plain things of a trapper's cabin. D2, 22 Dec 2026. Colours only from legend-wen-look.mjs (call WL.mood() first).
// ============================== USAGE ==============================
//   import * as WX from "./legend-wen-props.mjs";
//   Every prop: WX.<name>({ x, y, k, ang = 0, flip, light = 1, ...own keys }) -> { svg, under, over, at }.   x, y = screen px of its ORIGIN, k = px per CM (a hand at px-per-hh K holds things at k = K / 24 for Josie, K / 23 brother, K / 27 Dad), ang = degrees clockwise.
//     svg = whole prop. under + over = the same in two layers for a hand (or a spoon) in between: draw under, hand, over. at = named screen points { x, y } that follow x, y, k, ang.   light 1 = lit from screen right, -1 = from the left.
//     shadow: true = also a flat contact shadow (standing things only; leave it off in a hand).   tilt = how far we look down on it: 0 = straight from the side, .25 = across a table, .45 = the close-ups, 1 = from above.
//   bowl({ tilt = .28, fill = 1, bean = true, growl u, rings: [u, u, u], t, light, shadow })   plain turned wood, 16 cm wide, 5.6 high. ORIGIN = centre of its base. BOWL close-up: k 47.5, tilt .3 -> 760 px wide.
//        growl 0..1 = one whole growl (about 1.2 s): three rings run out one after the other, the bean bobs, all still at 0 and 1. rings overrides: u of each ring by hand (0 = none yet, 1 = gone at the wall). fill 0 = empty, bean false = none. in: "stew" = golden broth.
//        at: rim (middle of the opening), water, bean, rimL, rimR, front (near lip), base.   under = inside + water, over = the front wall (a spoon dips in between).
//   bowlShot({ t, u 0..1 through the shot, growl, bean, bowl: {...more bowl keys} }) -> the WHOLE frame of shots 3 and 32 (SB for SA too: one camera to the pixel): wall, table, checked cloth, bowl k 47.5 tilt .3 at (540, 1190), 4 % push. Colours by mood.
//   pot({ tilt = .22, lid = 0, in: "broth" | "fat" | null, full = .7, steam 0..1, t, dir, clean, blanket, ears, shadow })   black iron, 26 cm wide, 17 high, two ears. ORIGIN = base centre.
//        lid 1 = closed, 1 -> .02 = lifted up and tipped (toward dir), 0 = no lid (then draw potLid in her hand). clean = licked clean (empty, shining). blanket = wrapped in the plain grey wool blanket. ang turns the whole pot: pour at ang 75..100 (flip sign for the other side), the fat runs to the low lip.
//        at: mouth (for steam / burst), lip (the lowest rim point, for pourStream), rimL, rimR, earL, earR, knob, base, front.   under = back ear, inside, lid; over = front wall, blanket.
//   potLid({}) the lid alone, ORIGIN = its knob (the grip).
//   potTop({ fat 0..1, wicks: n 0..5, melt 0..1, gap 0..1, t })   the pot from above on the stove (k 30 -> 780 px). ORIGIN = centre. n wicks float; melt = candle number n + 1: 0 lies whole on the fat, 1 = gone, only its wick left (then say wicks: n + 1, melt: 0 / none: leave it out).
//   candleDrop({ x, y, k, u, i })   same x, y, k as potTop, drawn OVER it: u 0..1 (.35 s) candle i + 1 falls from above, lands at u .6, hiss ring + drops; at u = 1 it lies exactly where potTop({ wicks: i, melt: 0 }) draws it.
//   candle({ len: "long" | "short" | "stump" | cm, lit 0..1, duck 0..1, wind -1..1, t, seed, saucer = true, halo = true, smoke 0..1 })   tallow with drips on a small iron saucer. ORIGIN = saucer base. at: flame, wick, base. duck = the flame bends down in a draught.
//   flame({ lit, duck, wind, t, seed })  ORIGIN = the wick.   wick({ curl })  3.4 cm, ORIGIN = its middle (between two fingers).
//   spoon({ full })   wooden, 17 cm, ORIGIN = grip on the handle, the spoon bowl to the LEFT (flip: right). at: tip (in the mouth), grip.   knife({})  plain work knife 22 cm, ORIGIN = grip, blade to the RIGHT, edge down (flip: left). at: tip, blade (middle), heel.
//   cup({ tilt }) enamel, 8 cm, handle right.   lardTin({ open 0..1, side, tilt })  11 x 12 cm; side = empty, lying, mouth to the right.   ORIGIN = base centre.
//   blanket({ w = 60, h = 9 }) folded grey wool.   pillow({ w = 46, dent })   ORIGIN = base centre.   snowshoe({}) 75 cm, trap({}) 22 cm: hang from ORIGIN = the nail.
//   steam({ x, y, k, t, amount = 1, h = 34, dir -1..1, curl = 1, n = 3, seed, a = 1 })   golden ribbons out of ORIGIN (at.mouth of a pot), h cm high, dir leans it. Returns { svg }. WX.steam before a face = over it, after = behind.
//   steamBurst({ from: [x, y], to: [x, y], w = 420, u, t })   px. 25B: the lid comes off: gold rolls up from the pot over the huge face. u 0..1 = about 1.2 s; at .55 it covers w px round `to`, then thins to nothing at 1. { svg }
//   pourStream({ from: [x, y], to: [x, y], u, w = 26, t, steam = 1 })   px. u 0 -> .18 the head falls, holds, .82 -> 1 the tail runs out. { svg }
//   iceHeart({ steam 0..1, rock -1..1, t })   the lump of dull lake ice, 10 cm. ORIGIN = where it rests on the snow.
//   Tools for sets: loc, lathe, grainLines, ribbon.   Deterministic: seeds and t only.
import * as WL from "./legend-wen-look.mjs";
const { M, E, hash, mix, clamp, lerp, smoothPath } = WL;
const r1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180, TAU = Math.PI * 2;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, j = (s, a = 1) => (hash(s) * 2 - 1) * a;
// ---------------------------------------------------------------- tools
export function loc({ x = 0, y = 0, k = 1, ang = 0, flip = false } = {}) {
  const c = Math.cos(ang * D2R) * k, s = Math.sin(ang * D2R) * k, m = flip ? -1 : 1;
  const P = (u, v) => [r1(x + u * m * c - v * s), r1(y + u * m * s + v * c)];
  const T = (d) => d.replace(/(-?[\d.]+)\s*,\s*(-?[\d.]+)/g, (_, a, b) => P(+a, +b).join(","));
  const at = (u, v) => { const p = P(u, v); return { x: p[0], y: p[1] }; };
  const S = (pts, closed = true, ten = 0.5) => trim(smoothPath(pts.map((p) => P(p[0], p[1])), closed, ten));
  const el = (cx, cy, rx, ry, N = 12, wob = 0, sd = 1) => S(Array.from({ length: N }, (_, i) => { const a = i / N * TAU, w = 1 + j(sd * 9 + i, wob); return [cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]; }), true, 0.53);
  return { P, T, at, S, el, k, W: Math.min(13, Math.max(3.2, 1.9 * Math.sqrt(k))) };
}
const trim = (d) => d.replace(/-?\d+\.\d+/g, (v) => r1(+v));
export const fill = (d, f, a) => `<path d="${d}" fill="${f}"${a != null ? ` opacity="${r1(a * 10) / 10}"` : ""}/>`;
export const line = (d, c, w, a) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a != null ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`;
export const clip = (d, inner) => { const id = WL.uid("p"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// the violet line that swells: long soft dashes 1.3 x over the plain line
export const inkL = (d, w, seed = 1) => { const da = Array.from({ length: 4 }, (_, i) => r1(w * (12 + 26 * hash(seed * 7 + i)))).join(" "), id = WL.uid("i"); return `<g fill="none" stroke="${WL.INK}" stroke-linejoin="round" stroke-linecap="round"><path id="${id}" d="${d}" stroke-width="${r1(w)}"/><use href="#${id}" stroke-width="${r1(w * 1.3)}" stroke-dasharray="${da}"/></g>`; };
// a turned thing: prof = [[radius, height], ...] in cm, tilt 0..1 -> its outline and its rings
export function lathe(prof, tilt) {
  const C = Math.cos(tilt * Math.PI / 2), S = Math.sin(tilt * Math.PI / 2), R = Math.max(...prof.map((p) => p[0])), N = 22, lo = [], hi = [];
  const dense = []; for (let i = 0; i < prof.length - 1; i++) for (let q = 0; q < 5; q++) dense.push([lerp(prof[i][0], prof[i + 1][0], q / 5), lerp(prof[i][1], prof[i + 1][1], q / 5)]); dense.push(prof[prof.length - 1]);
  for (let i = 0; i <= N; i++) { const X = -R * Math.cos(Math.PI * i / N) * 0.9995; let a = -1e9, b = 1e9; for (const [r, h] of dense) if (r >= Math.abs(X)) { const q = S * Math.sqrt(r * r - X * X); a = Math.max(a, -h * C + q); b = Math.min(b, -h * C - q); } lo.push([X, a]); hi.push([X, b]); }
  const top = prof[prof.length - 1], arc = (r, h, a0, a1, m = 12) => Array.from({ length: m + 1 }, (_, i) => { const a = lerp(a0, a1, i / m); return [Math.cos(a) * r, -h * C + Math.sin(a) * r * S]; });
  return { C, S, R, lo, hi, out: lo.concat(hi.slice(1, -1).reverse()), top, arc, y: (h) => -h * C };
}
// long flowing wood grain: lines y(x) that bend round knots [x, y, wide, high]; f(i, x) = the undisturbed line
export function grainLines(L, f, count, x0, x1, knots = [], m = 9) {
  let d = "";
  for (let i = 0; i < count; i++) { const pts = []; const a = x0 + (x1 - x0) * 0.16 * hash(i * 3.1 + x1), b = x1 - (x1 - x0) * 0.2 * hash(i * 5.3 + x0);
    for (let q = 0; q <= m; q++) { const X = lerp(a, b, q / m); let y = f(i, X); for (const [kx, ky, kw, kh] of knots) { const dy = y - ky; y += (dy >= 0 ? 1 : -1) * kh * Math.exp(-Math.abs(dy) / (kh * 1.6)) * Math.exp(-(((X - kx) / kw) ** 2)); } pts.push([X, y]); }
    d += L.S(pts, false); }
  for (const [kx, ky, kw, kh] of knots) d += L.el(kx, ky, kw * 0.5, kh * 0.5, 8) + L.el(kx + kw * 0.06, ky, kw * 0.2, kh * 0.18, 6);
  return d;
}
// a flat ribbon along pts with half-widths ws: { d, inner } (inner = the lit half)
export function ribbon(pts, ws, k0 = -0.1, k1 = 0.62) {
  const A = [], B = [], C = [], D = [], N = pts.length;
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = ws[i], p = (q) => [pts[i][0] + nx * w * q, pts[i][1] + ny * w * q]; A.push(p(-1)); B.push(p(1)); C.push(p(k0)); D.push(p(k1)); }
  return { d: trim(smoothPath(A.concat(B.reverse()), true, 0.5)), inner: trim(smoothPath(C.concat(D.reverse()), true, 0.5)) };
}
const out = (under, over, at) => ({ svg: under + over, under, over, at });
const contact = (L, o, rx, ry) => (o.shadow ? fill(L.el(-(o.light ?? 1) * rx * 0.16, ry * 0.25, rx * 1.14, ry), WL.INK, 0.42) : "");

// ---------------------------------------------------------------- the bowl
const BOWL = [[4.3, 0], [5.5, 0.7], [6.8, 2.1], [7.6, 3.9], [8, 5.6]];
export function bowl(o = {}) {
  const L = loc(o), { k, W, S } = L, li = o.light ?? 1, g = clamp(o.growl ?? 0), q = lathe(BOWL, o.tilt ?? 0.28), yT = q.y(5.6), RI = 7.28, full = o.fill ?? 1, hw = lerp(1.2, 4.35, clamp(full)), rw = lerp(5.4, 7.15, clamp(full)), yw = q.y(hw), s = q.S;
  const rings = o.rings ?? [0, 1, 2].map((i) => (g <= 0 || g >= 1 ? 0 : clamp((g - i * 0.17) / 0.62)));
  let bn = [0, 0]; const stew = o.in === "stew";
  // the inside: far wall in shadow, one lit side, long arcs of grain
  const mouth = L.el(0, yT, RI, RI * s), rim = L.el(0, yT, 8, 8 * s);
  let ins = fill(mouth, M.bowlD) + clip(mouth, fill(S([[li * 7.6, yT - RI * s * 1.1], [li * 2.2, yT - RI * s * 1.2], [li * 2.9, yT + 1], [li * 4.4, yT + RI * s], [li * 8.4, yT + RI * s]], true, 0.3), M.bowl, 0.75)
    + line([1, 2, 3].map((i) => S(q.arc(RI - 0.3 * i, 5.4 - 0.7 * i, Math.PI * (1.06 + 0.03 * i), Math.PI * (1.94 - 0.05 * i), 8), false)).join(""), WL.INK, W * 0.32, 0.6)
    + (full > 0.02 ? water() : ""));
  function water() {
    const surf = L.el(0, yw, rw, Math.max(0.05, rw * s)); let w = fill(surf, stew ? M.steam : M.water);
    w += clip(surf, fill(L.el(0, yw - rw * s * 0.34, rw * 1.02, rw * s * 0.86), stew ? mix(M.steam, M.bowlD, 0.35) : mix(M.water, M.winD, 0.42), 0.8)
      // the skin of light: one hand-cut slab from the lit side
      + fill(S([[li * 0.7, yw - rw * s * 1.1], [li * 4.9, yw - rw * s * 1.1], [li * 5.9, yw - rw * s * 0.2], [li * 4.2, yw + rw * s * 1.1], [li * 0.1, yw + rw * s * 1.1], [li * 1.1, yw + rw * s * 0.1]], true, 0.25), stew ? M.steamL : M.waterL, 0.34)
      + fill(S([[li * 5.5, yw - rw * s], [li * 6.1, yw - rw * s], [li * 6.9, yw + 0.1 * s], [li * 5.2, yw + rw * s], [li * 4.75, yw + rw * s], [li * 6.2, yw]], true, 0.25), stew ? M.steamL : M.waterL, 0.4)
      + rings.map((u, i) => ring(u, i)).join("") + (o.bean === false || stew ? "" : beanD()));
    return w + line(surf, stew ? M.steamL : M.waterL, W * 0.42, 0.8);
  }
  function ring(u, i) { if (u <= 0.01 || u >= 0.995) return ""; const r = 0.75 + (rw - 0.9) * (1 - (1 - u) ** 1.35), a = Math.min(1, u * 7) * Math.min(1, (1 - u) * 4), hgt = 0.2 * a * (1 - 0.4 * u);
    const up = L.el(0, yw - hgt * q.C, r, r * s, 14, 0.012, i + 3), dn = L.el(0, yw + 0.12, r + 0.24, (r + 0.24) * s, 14, 0.012, i + 3), dn2 = L.el(0, yw + 0.1, Math.max(0.2, r - 0.3), Math.max(0.2, r - 0.3) * s, 14, 0.012, i + 3);
    return line(dn, mix(M.water, WL.INK, 0.62), W * 0.62 * (1 - 0.35 * u), a * 0.85) + line(dn2, mix(M.water, WL.INK, 0.4), W * 0.3, a * 0.6) + line(up, stew ? M.steamL : mix(M.waterL, "#ffffff", 0.35), W * 0.66 * (1 - 0.45 * u), a); }
  function beanD() {   // it rides on every ring that passes under it
    const bx = -1.7, by = 0.9; let up = 0, sway = 0; const rb = Math.hypot(bx, by);
    rings.forEach((u) => { if (u > 0 && u < 1) { const r = 0.75 + (rw - 0.9) * (1 - (1 - u) ** 1.35), d = r - rb, a = Math.exp(-((d / 1.1) ** 2)) * (1 - 0.4 * u); up += a * 0.42; sway += a * Math.sign(d) * 9; } });
    const t = o.t ?? 0, cx = bx + 0.05 * Math.sin(t * 0.9), cy = yw + by * s - up * q.C * 0.9 + 0.03 * Math.sin(t * 1.7), a = (-14 + sway + 2 * Math.sin(t * 1.1)) * D2R, c = Math.cos(a), sn = Math.sin(a), v = lerp(0.72, 1, s), G = (p) => p.map(([X, Y]) => [cx + (X * c - Y * v * sn) * 1.12, cy + (X * sn + Y * v * c) * 1.12]);
    bn = [cx, cy];
    const d = S(G([[-1.12, 0.05], [-0.92, -0.48], [-0.3, -0.62], [0.35, -0.6], [0.95, -0.44], [1.14, 0.08], [0.85, 0.52], [0.36, 0.46], [0, 0.3], [-0.4, 0.45], [-0.85, 0.5]]));
    return line(L.el(cx, cy + 0.22, 1.75 + up, 0.95 * v + up * 0.4, 10, 0.04, 5), M.waterL, W * 0.34, 0.75) + fill(L.el(cx - li * 0.25, cy + 0.42, 1.35, 0.6 * v, 10), WL.INK, 0.42)
      + fill(d, M.candleD) + clip(d, fill(S(G([[-1.3, -0.1], [-0.9, -0.9], [0.5, -0.9], [1.3, -0.3], [0.9, 0.12], [0.2, 0.02], [-0.6, 0.16]])), M.candle) + fill(S(G([[-0.62, -0.26], [-0.2, -0.42], [0.42, -0.38], [0.1, -0.24], [-0.3, -0.18]])), E.flameCore)) + inkL(d, W * 0.62, 4);
  }
  const under = contact(L, o, 7.2, Math.max(0.7, 6.4 * s)) + fill(rim, M.bowlL) + ins + inkL(mouth, W * 0.5, 2) + line(S(q.arc(8, 5.6, -Math.PI, 0), false), WL.INK, W);
  // the front: outside wall below the near lip
  const wall = S(q.lo.concat(q.arc(8, 5.6, 0, Math.PI).slice(1, -1)), true, 0.5), lipD = S(q.arc(8, 5.6, -0.12, Math.PI + 0.12).concat(q.arc(RI, 5.6, Math.PI, 0)), true, 0.5), bot = q.y(0) + 4.3 * s;
  const gr = grainLines(L, (i, X) => { const h = 5 - i * 0.72, r = 7.9 - 0.55 * i; return q.y(h) + s * Math.sqrt(Math.max(0, 64 - X * X)) * lerp(1, 0.75, i / 7) + 0.12 * Math.sin(X * 0.9 + i) + (Math.abs(X) > r ? -(Math.abs(X) - r) * 0.8 : 0); }, 8, -7.9, 7.9, [[-1.7 * li, lerp(yT + 8 * s, bot, 0.52), 2.7, 1.05 * Math.max(0.15, q.C)], [4.7 * li, lerp(yT + 7 * s, bot, 0.4), 1.7, 0.7 * Math.max(0.15, q.C)]]);
  const over = q.C > 0.06 ? fill(wall, M.bowl) + clip(wall, fill(S([[-li * 9, yT - 1], [-li * 5.9, yT + 5 * s], [-li * 5.2, yT + 3.6], [-li * 2.6, bot - 1.1], [li * 2.4, bot - 0.75], [li * 5.4, bot - 1.1], [li * 6, bot + 1.5], [-li * 9, bot + 1.5]], true, 0.35), M.bowlD, 0.8)
      + fill(S([[li * 3.4, yT + 7.2 * s + 0.35], [li * 6.9, yT + 4.2 * s + 0.3], [li * 7.1, yT + 3 * s + 1.3], [li * 5.6, yT + 5 * s + 2.5], [li * 4.4, yT + 6 * s + 2.4]], true, 0.4), M.bowlL, 0.8) + line(gr, mix(M.bowlD, WL.INK, 0.45), W * 0.5, 0.95)) + inkL(S(q.lo, false), W, 5) : "";
  const lip = fill(lipD, M.bowlL) + line(S(q.arc(RI, 5.6, -0.3, Math.PI + 0.3, 16), false), WL.INK, W * 0.5) + line(S(q.arc(8, 5.6, -0.2, 0.25, 4), false) + S(q.arc(8, 5.6, Math.PI - 0.25, Math.PI + 0.2, 4), false), WL.INK, W) + inkL(S(q.arc(8, 5.6, 0, Math.PI), false), W * (q.C > 0.06 ? 0.55 : 1), 6);
 
  return out(under, over + lip, { rim: L.at(0, yT), water: L.at(0, yw), bean: L.at(...bn), rimL: L.at(-7.8, yT), rimR: L.at(7.8, yT), front: L.at(0, yT + 8 * s), base: L.at(0, 0) });
}

// ---------------------------------------------------------------- the black pot
const POT = [[9.6, 0], [11.2, 0.8], [12.6, 4.5], [13, 8.5], [12.5, 12.6], [11.5, 15.2], [12.2, 16.4], [12.4, 17]];
function lidShape(L, cx, cy, tilt, a = 0, li = 1) {   // domed iron lid, centre of its rim at cx, cy; a = its own tip in degrees
  const s = Math.max(0.07, Math.sin(tilt * Math.PI / 2)), c = Math.cos(tilt * Math.PI / 2), R = 12.7, ca = Math.cos(a * D2R), sa = Math.sin(a * D2R), G = (p) => p.map(([X, Y]) => [cx + X * ca - Y * sa, cy + X * sa + Y * ca]), W = L.W, S = L.S;
  const arc = (r, y, a0, a1, m = 10) => Array.from({ length: m + 1 }, (_, i) => { const q = lerp(a0, a1, i / m); return [Math.cos(q) * r, y + Math.sin(q) * r * s]; });
  const dome = [[-R, 0]].concat([[-10.6, -1.9 * c - 5.6 * s], [-6, -3.3 * c - 10 * s], [0, -3.8 * c - 11.9 * s], [6, -3.3 * c - 10 * s], [10.6, -1.9 * c - 5.6 * s]], arc(R, 0, 0, Math.PI, 10).slice(0, -1)), d = S(G(dome), true, 0.5), ky = -3.7 * c - 0.2;
  const knob = S(G([[-1, ky + 0.5], [-0.85, ky - 0.7 * c], [-1.9, ky - 1.5 * c - 0.3 * s], [-1.7, ky - 2.7 * c - 0.7 * s], [0, ky - 3.2 * c - 1 * s], [1.7, ky - 2.7 * c - 0.7 * s], [1.9, ky - 1.5 * c - 0.3 * s], [0.85, ky - 0.7 * c], [1, ky + 0.5]]));
  const svg = fill(d, M.pot) + clip(d, fill(S(G([[li * 3, -14 * s - 4 * c], [li * 8.6, -8 * s - 3 * c], [li * 10.6, 2 * s - 0.6], [li * 7.6, 3 * s - 0.7], [li * 6.2, -5 * s - 1.6 * c]]), true, 0.4), M.potL, 0.9) + fill(S(G([[-li * 14, -5], [-li * 9, -3 * c], [-li * 5, 6 * s], [li * 2, 12 * s + 0.2], [-li * 14, 14 * s + 1]]), true, 0.4), M.potD, 0.9) + line(S(G(arc(11.4, -0.35, 0.1, Math.PI - 0.1)), false), M.potL, W * 0.4, 0.8)) + inkL(d, W, 8)
    + fill(knob, M.pot) + clip(knob, fill(S(G([[li * 0.2, ky - 4], [li * 2.4, ky - 3], [li * 2, ky - 1.2 * c], [li * 0.7, ky - 1.7 * c]])), M.potL)) + inkL(knob, W * 0.8, 9);
  return { svg, knob: G([[0, ky - 1.6 * c]])[0] };
}
export function potLid(o = {}) { const L = loc(o), t = o.tilt ?? 0.2, c = Math.cos(t * Math.PI / 2), q = lidShape(L, 0, 3.9 * c + 1.6 * c, t, 0, o.light ?? 1); return out(q.svg, "", { knob: L.at(0, 0), rimL: L.at(-12.7, 5.5 * c), rimR: L.at(12.7, 5.5 * c) }); }
export function pot(o = {}) {
  const L = loc(o), { W, S } = L, li = o.light ?? 1, q = lathe(POT, o.tilt ?? 0.22), s = q.S, yT = q.y(17), RI = 11.7, full = clamp(o.full ?? 0.7), inn = o.clean ? null : o.in === undefined ? null : o.in, lid = clamp(o.lid ?? 0), dir = o.dir ?? 1, t = o.t ?? 0;
  const mouth = L.el(0, yT, RI, RI * s), rim = L.el(0, yT, 12.4, 12.4 * s), low = Math.sin((o.ang ?? 0) * D2R) * (o.flip ? -1 : 1), run = clamp(Math.abs(low) * 1.1);   // low > 0: the right lip is the low one
  let ins = fill(mouth, M.potD) + clip(mouth, fill(S([[li * 12, yT - RI * s * 1.2], [li * 4, yT - RI * s * 1.2], [li * 5.4, yT], [li * 8, yT + RI * s], [li * 13, yT + RI * s]], true, 0.3), M.pot)
    + (inn ? (() => { const r = lerp(8.5, 11.2, full) * lerp(1, 0.72, run), cx = Math.sign(low) * run * (RI - r) * 1.02, cy = lerp(q.y(lerp(4, 15.6, full)), yT, run), d = L.el(cx, cy, r, r * s, 12, 0.012, 3); return fill(d, M.steam) + clip(d, fill(L.el(cx - li * 2, cy - r * s * 0.5, r, r * s * 0.8), mix(M.steam, M.bowlD, 0.32), 0.75) + fill(L.el(cx + li * r * 0.42, cy + r * s * 0.12, r * 0.42, r * s * 0.4, 9, 0.06, 4), M.steamL, 0.85)) + line(d, M.steamL, W * 0.4, 0.9); })() : "")
    + (o.clean ? fill(S(q.arc(RI - 1.3, 15.4, Math.PI * 1.12, Math.PI * 1.88, 8).concat(q.arc(RI - 2.6, 14.2, Math.PI * 1.84, Math.PI * 1.2, 8))), M.potL, 0.9) + line(S(q.arc(RI - 3.4, 12, Math.PI * 1.2, Math.PI * 1.6, 6), false) + S(q.arc(RI - 3.4, 12, Math.PI * 1.68, Math.PI * 1.78, 4), false), M.tinL, W * 0.6, 0.9) + fill(L.el(li * 2.5, q.y(4) + 1.5 * s, 4.6, 4 * s, 9, 0.08, 6), M.potL, 0.75) : ""));
  const ear = (m) => { const y = q.y(14.2), d = S([[m * 11.4, y - 1.5], [m * 13.6, y - 2.5], [m * 15.9, y - 1.5], [m * 16, y + 1.1], [m * 14.4, y + 2.6], [m * 12.3, y + 2.2]], false, 0.5); return line(d, WL.INK, 1.5 * L.k + W * 1.6) + line(d, M.pot, 1.5 * L.k) + (m === li ? line(d, M.potL, 0.5 * L.k, 0.9) : ""); };
  const ears = o.ears === false ? "" : ear(-1) + ear(1), rimBack = S(q.arc(12.4, 17, -Math.PI, 0), false);
  let under = contact(L, o, 13, Math.max(1.2, 11 * s)) + ears + fill(rim, M.potL) + ins + inkL(mouth, W * 0.5, 2) + line(rimBack, WL.INK, W);
  const front = q.arc(12.4, 17, 0, Math.PI), wall = S(q.lo.concat(front.slice(1, -1)), true, 0.5), bot = q.y(0) + 9.6 * s;
  // cel bands down the belly (key-I3): one broad cold panel on the far side, one thin on the lit side
  const strip = (a, b) => S([0, 1, 2, 3, 4].map((i) => { const h = 14.6 - i * 3.2, r = [11.6, 12.7, 13, 12.6, 11.5][i]; return [a * r, q.y(h) + s * r * Math.sqrt(1 - a * a)]; }).concat([4, 3, 2, 1, 0].map((i) => { const h = 14.6 - i * 3.2, r = [11.6, 12.7, 13, 12.6, 11.5][i]; return [b * r, q.y(h) + s * r * Math.sqrt(1 - b * b)]; })), true, 0.4);
  let over = fill(wall, M.pot) + clip(wall, fill(S([[-li * 14, yT], [-li * 11.3, yT + 3], [-li * 10.2, bot - 4], [-li * 6, bot - 1.6], [li * 7, bot - 1.2], [li * 14, bot - 3], [li * 14, bot + 2], [-li * 14, bot + 2]], true, 0.3), M.potD) + fill(strip(li * 0.42, li * 0.76), M.potL, 0.8) + fill(strip(li * 0.83, li * 0.9), M.potL, 0.9) + fill(strip(-li * 0.72, -li * 0.62), M.potL, 0.5)
    + line(S(q.arc(11.9, 15.2, 0.12, Math.PI - 0.12), false), WL.INK, W * 0.5, 0.9)) + inkL(S([front[0]].concat(q.lo.slice().reverse(), [front[front.length - 1]]), false, 0.4), W, 5);
  over += fill(S(q.arc(12.4, 17, 0, Math.PI).concat(q.arc(RI, 17, Math.PI, 0)), true, 0.5), M.potL) + line(S(q.arc(RI, 17, 0, Math.PI), false), WL.INK, W * 0.5) + inkL(S(front, false), W * 0.6, 7);
  if (o.blanket) over += wrap();
  function wrap() {   // plain grey wool, pulled up round the belly, gathered in front, one corner hangs
    const top = [], N = 12, hg = 1 - run; for (let i = 0; i <= N; i++) { const a = Math.PI * i / N; top.push([Math.cos(a) * (14.2 + 0.35 * Math.sin(i * 2.4)), q.y(13.6) + Math.sin(a) * 12.4 * s + 0.55 * Math.sin(i * 1.9) + 0.7 * Math.sin(a)]); }
    const b = [[-14.6, q.y(9)], [-15, q.y(4.5)], [-13, q.y(0.4) + 3 * s], [-10, bot + 0.9], [-7.6, bot + 1.2 + 2.6 * hg], [-4.6, bot + 1.4 + 5.2 * hg], [-3.4, bot + 1.4 + 2 * hg], [-0.5, bot + 1.5], [5, bot + 1.3], [10.4, bot + 0.2], [14, q.y(1.6) + 3 * s], [15.2, q.y(5)], [14.9, q.y(9.6)]], d = S(top.concat(b), true, 0.45);
    const roll = S(top.concat(top.slice().reverse().map(([X, Y], i) => [X * 0.985, Y + 1.7 + 0.35 * Math.sin(i * 1.7)])), true, 0.45), y9 = q.y(9), fold = (a) => S(a, false);
    return fill(d, M.blanket) + clip(d, fill(S([[-li * 17, y9 - 6], [-li * 11, y9], [-li * 9.6, bot - 4], [-li * 3, bot - 1.6], [li * 4, bot - 2.4], [li * 9, bot - 2.6], [li * 16, bot - 5], [li * 16, bot + 8], [-li * 17, bot + 8]], true, 0.4), M.blanketD) + fill(S([[li * 6.6, y9 - 2], [li * 8.4, y9 - 2.4], [li * 6.8, y9 + 3.4], [li * 3.4, bot - 3.4], [li * 3, bot - 4]], true, 0.4), M.blanketD, 0.85)
      + line(fold([[-9, y9 - 1], [-7.6, y9 + 3], [-7.4, bot + 1]]) + fold([[-3.2, y9 + 0.4], [-4.6, y9 + 4], [-6, bot + 2.8]]) + fold([[2, y9 + 0.5], [0.4, y9 + 4.4], [-3.4, bot + 1.4]]) + fold([[8, y9 - 1.6], [7.2, y9 + 2.4], [3.4, bot - 1]]) + fold([[12.2, y9 - 1.8], [12.2, y9 + 3], [10, bot - 2.4]]), WL.INK, W * 0.5, 0.9))
      + fill(roll, mix(M.blanket, M.rim, 0.22)) + inkL(roll, W * 0.55, 12) + inkL(d, W, 11);
  }
  let knob = L.at(0, yT - 5.3 * q.C);
  if (lid > 0.02) { const up = 1 - ease(lid), cx = dir * up * 7.5, cy = yT - 0.35 * q.C - up * 8.5, r = lidShape(L, cx, cy, o.tilt ?? 0.22, dir * up * 34, li); knob = L.at(...r.knob); over += r.svg; }
  const lx = low >= 0 ? 12.3 : -12.3, at = { mouth: L.at(0, yT), lip: Math.abs(low) < 0.05 ? L.at(0, yT + 12.4 * s) : L.at(lx, yT), rimL: L.at(-12.3, yT), rimR: L.at(12.3, yT), earL: L.at(-15, q.y(14)), earR: L.at(15, q.y(14)), knob, base: L.at(0, 0), front: L.at(0, yT + 12.4 * s) };
  if ((o.steam ?? 0) > 0.01) over += steam({ x: at.mouth.x, y: at.mouth.y + 3 * s * L.k, k: L.k, t, amount: o.steam, dir: o.lean ?? 0.25 * dir, h: 34, w: 1.5, seed: o.seed ?? 3 }).svg;
  return out(under, over, at);
}

// ---------------------------------------------------------------- the pot from above: fat, wicks, the last candles
const FLOAT = [[-3.4, -2.2, 24], [3.9, 1.6, -38], [-1.6, 4.5, 8], [2.6, -5, 62], [-6, 2.6, -70]];   // where each candle lies: cm, deg
const wickD = (cx, cy, a, sz = 1) => { const c = Math.cos(a * D2R) * sz, s = Math.sin(a * D2R) * sz; return [[-1.5, 0.25], [-0.7, -0.35], [0.2, 0.2], [1, -0.15], [1.55, -0.6]].map(([X, Y]) => [cx + X * c - Y * s, cy + X * s + Y * c]); };
function lying(L, cx, cy, a, m = 0, sz = 1) {   // a stump on its side seen from above; m = melted away
  const len = 3.3 * (1 - 0.75 * m) * sz, r = 1.45 * (1 - 0.35 * m) * sz, c = Math.cos(a * D2R), s = Math.sin(a * D2R), G = (p) => p.map(([X, Y]) => [cx + X * c - Y * s, cy + X * s + Y * c]), W = L.W * Math.min(1.1, sz) * (1 - 0.4 * m);
  const d = L.S(G([[-len, -r * 0.85], [-len * 0.4, -r], [len * 0.4, -r * 0.94], [len * 0.92, -r * 0.8], [len * 1.06, 0], [len * 0.92, r * 0.85], [len * 0.3, r * 1.08], [-len * 0.4, r * 0.94], [-len, r * 0.86], [-len * 1.1, 0]]), true, 0.5), wk = G(wickD(len + 1.1, 0, -8, 0.9 * sz));
  return line(L.S(wk, false), WL.INK, W * 1.15) + fill(d, M.candle) + clip(d, fill(L.S(G([[-len * 1.3, r * 0.25], [-len * 0.2, r * 0.05], [len * 0.5, r * 0.4], [len * 1.3, r * 0.1], [len * 1.3, r * 2], [-len * 1.3, r * 2]]), true, 0.4), M.candleD) + fill(L.S(G([[-len * 0.7, -r * 0.65], [len * 0.4, -r * 0.7], [len * 0.5, -r * 0.42], [-len * 0.6, -r * 0.35]]), true, 0.4), E.flameCore)) + inkL(d, W * 0.8, 4);
}
export function potTop(o = {}) {
  const L = loc(o), { W, S } = L, li = o.light ?? 1, f = clamp(o.fat ?? 1), t = o.t ?? 0, nW = Math.min(5, o.wicks ?? 0), rf = lerp(7.4, 11, f), ear = (m) => { const d = S([[m * 12, -2.6], [m * 14.6, -3], [m * 16.3, -1.6], [m * 16.3, 1.6], [m * 14.6, 3], [m * 12, 2.6]], false); return line(d, WL.INK, 1.5 * L.k + W * 1.7) + line(d, M.pot, 1.5 * L.k) + line(d, M.potL, 0.4 * L.k, 0.8); };
  const rim = L.el(0, 0, 13, 13, 14, 0.006), mouth = L.el(0, 0, 11.8, 11.8, 14, 0.006, 2), fat = L.el(0, 0, rf, rf, 14, 0.02, 3);
  let s = ear(-1) + ear(1) + fill(rim, M.pot) + clip(rim, fill(S([[li * 2, -14], [li * 12, -11], [li * 14, 3], [li * 11.6, 6], [li * 10, -4], [li * 4, -11]], true, 0.4), M.potL)) + inkL(rim, W, 3) + fill(mouth, M.potD) + clip(mouth, line(S(Array.from({ length: 7 }, (_, i) => { const a = lerp(0.15, 0.75, i / 6) * Math.PI; return [-li * Math.cos(a) * 11.2, Math.sin(a) * 11.2]; }), false), M.potL, 0.7 * L.k, 0.5));
  if (f > 0.01) { const gold = M.steam, deep = mix(M.steam, M.bowlD, 0.5);
    s += fill(fat, deep) + clip(fat, fill(L.el(li * 0.8, 0.7, rf * 0.93, rf * 0.92, 11, 0.05, 6), mix(gold, M.bowlD, 0.16)) + fill(S([[li * 1.6, -8.6], [li * 6.4, -6.4], [li * 8, -1.4], [li * 6.8, 0.6], [li * 5.6, -3.4], [li * 2.4, -6.4]], true, 0.5), M.steamL, 0.85) + fill(L.el(li * 7, 3.4, 0.9, 1.5, 8, 0.05), M.steamL, 0.8) + fill(S([[-li * 9, 1], [-li * 7, 6.6], [-li * 2.4, 9], [-li * 5.6, 6], [-li * 7.2, 2.6]], true, 0.5), deep, 0.8)
      + Array.from({ length: 6 }, (_, i) => { const a = hash(i * 3.3) * TAU, r = rf * (0.35 + 0.5 * hash(i * 5.1)), z = 0.28 + 0.4 * hash(i * 2.2); return line(L.el(Math.cos(a) * r + 0.15 * Math.sin(t * 0.8 + i), Math.sin(a) * r, z, z, 7), i % 2 ? M.steamL : deep, W * 0.35, 0.85); }).join("")) + line(fat, M.steamL, W * 0.35, 0.7); }
  s += inkL(mouth, W * 0.7, 6);
  const sway = (i) => [FLOAT[i][0] + 0.18 * Math.sin(t * 0.9 + i * 2), FLOAT[i][1] + 0.14 * Math.sin(t * 0.7 + i * 3.1), FLOAT[i][2] + 4 * Math.sin(t * 0.5 + i)];
  for (let i = 0; i < nW; i++) { const [a, b, c] = sway(i); s += line(L.el(a, b, 2.2, 1.1, 9, 0.06, i + 2), M.steamL, W * 0.35, 0.7) + line(S(wickD(a, b, c, 1), false), WL.INK, W * 0.85) + fill(L.el(...wickD(a, b, c, 1)[4], 0.22, 0.22, 6), E.ember, 0.0); }
  if (o.melt != null && nW < 5) { const m = clamp(o.melt), [a, b, c] = FLOAT[nW], mv = ease(m); s += fill(L.el(a, b, 3.4 + 2.2 * mv, 2 + 1.8 * mv, 11, 0.06, 7), M.candle, 0.55 * (1 - mv * 0.8)) + line(L.el(a, b, 3.9 + 2.4 * mv, 2.4 + 2 * mv, 11, 0.05, 8), M.steamL, W * 0.4, 0.8 * (1 - mv)); if (m < 0.86) s += lying(L, a, b, c, mv); else s += line(S(wickD(a, b, c, 1), false), WL.INK, W * 0.85); }
  return out(s, "", { centre: L.at(0, 0), floats: FLOAT.map((p) => L.at(p[0], p[1])), rimL: L.at(-13, 0), rimR: L.at(13, 0) });
}
export function candleDrop(o = {}) {
  const L = loc(o), u = clamp(o.u ?? 0), i = Math.min(4, o.i ?? 0), [a, b, c] = FLOAT[i], hit = 0.6; let s = "";
  if (u < hit) { const q = (u / hit) ** 1.7, sz = lerp(1.75, 1, q); s = lying(L, a + lerp(5, 0, q), b + lerp(-21, 0, q), c + lerp(-46, 0, q), 0, sz); }
  else { const v = (u - hit) / (1 - hit), e = 1 - (1 - v) ** 2, r = 2.6 + 3.6 * e;
    s = line(L.el(a, b, r * 1.25, r * 0.9, 11, 0.05, 5), M.steamL, L.W * 1.1 * (1 - v) + 0.5, 1 - v) + line(L.el(a, b, r * 0.9, r * 0.62, 11, 0.05, 6), WL.INK, L.W * 0.5, 0.6 * (1 - v)) + lying(L, a, b + 0.35 * Math.sin(v * Math.PI), c + 5 * Math.sin(v * TAU) * (1 - v));
    for (let q = 0; q < 6; q++) { const an = q / 6 * TAU + j(q + i, 0.4), R = 2.4 + e * (2.6 + 1.8 * hash(q * 3 + i)), z = 0.42 * (1 - v) + 0.04, d = L.el(a + Math.cos(an) * R, b + Math.sin(an) * R * 0.8 - 1.8 * Math.sin(v * Math.PI), z, z * 1.3, 7); s += line(d, WL.INK, L.W * 0.5) + fill(d, M.steamL); } }
  return { svg: s, under: s, over: "", at: { land: L.at(a, b) } };
}

// ---------------------------------------------------------------- candles
const LEN = { long: 13.5, short: 7.6, stump: 3.4 };
export function flame(o = {}) {
  const L = loc(o), lit = clamp(o.lit ?? 1), t = o.t ?? 0, sd = o.seed ?? 1, dk = clamp(o.duck ?? 0); if (lit < 0.03) return out("", "", { tip: L.at(0, 0) });
  const fl = 0.5 * Math.sin(t * 7.3 + sd * 2.1) + 0.3 * Math.sin(t * 11.9 + sd) + 0.2 * Math.sin(t * 17 + sd * 3), wd = clamp((o.wind ?? 0) + 0.06 * fl, -1, 1), z = lit * (1 + 0.05 * fl), h = 4.6 * z * (1 - 0.55 * dk), w = 1.05 * Math.sqrt(lit) * (1 + 0.28 * dk), lean = (wd * 1.6 + (wd >= 0 ? 1 : -1) * dk * 2.7) * z, X = (v) => lean * v * v;
  const f = (g, y0) => L.S([[X(0), y0], [-w * g + X(0.25), y0 - h * g * 0.22], [-w * 0.72 * g + X(0.5), y0 - h * g * 0.52], [-w * 0.2 * g + X(0.8), y0 - h * g * 0.82], [X(1.02) + 0.02, y0 - h * g], [w * 0.36 * g + X(0.75), y0 - h * g * 0.72], [w * 0.86 * g + X(0.45), y0 - h * g * 0.44], [w * g + X(0.2), y0 - h * g * 0.2]], true, 0.5);
  const d = f(1, 0.5), W = L.W * 0.55, hr = (3.7 + 0.12 * fl) * Math.sqrt(lit) * (1 - 0.3 * dk), halo = o.halo === false ? "" : fill(L.el(X(0.5), -h * 0.42, hr, hr, 12, 0.02, sd), E.halo, 0.2) + fill(L.el(X(0.5), -h * 0.42, hr * 0.66, hr * 0.7, 12, 0.03, sd + 1), E.flame, 0.18);
  return out(halo + line(d, mix(E.halo, WL.INK, 0.25), W) + fill(d, E.flame) + fill(f(0.58, 0.32), E.flameCore), "", { tip: L.at(lean, -h) });
}
export function candle(o = {}) {
  const L = loc(o), { W, S } = L, li = o.light ?? 1, H = typeof o.len === "number" ? o.len : LEN[o.len ?? "long"], sd = o.seed ?? 1, r = 1.5, y0 = o.saucer === false ? 0 : -0.75, yT = y0 - H; let s = "";
  if (o.saucer !== false) { const d = S([[-4.3, -1.35], [-3.6, -0.3], [-2.4, 0.15], [2.4, 0.15], [3.6, -0.3], [4.3, -1.35], [2.6, -1.95], [-2.6, -1.95]], true, 0.45), h = S([[-4, -1.2], [-5.5, -2.6], [-6.6, -1.7], [-6.1, -0.4], [-4.2, -0.6]], false);
    s += contact(L, o, 4.4, 0.8) + line(h, WL.INK, 0.62 * L.k + W * 1.3) + line(h, M.ironD, 0.62 * L.k) + fill(d, M.iron) + clip(d, fill(S([[-3.6, -1.3], [0, -1.75], [3.6, -1.3], [0, -0.85]], true, 0.5), M.ironD) + line(S([[-3.9, -0.95], [0, -0.42], [3.9, -0.95]], false), mix(M.iron, M.rim, 0.35), W * 0.4)) + inkL(d, W * 0.85, 3); }
  // the tallow: a soft edge on top, drips that stop at different heights
  const b = y0 - 0.55, dl = [0.24, 0.52, 0.34].map((q, i) => yT + 0.5 + Math.min(H * 0.62, 5.6) * (q + 0.35 * hash(sd * 3.3 + i)));
  const d = S([[-r, b], [-r * 1.02, lerp(b, yT, 0.5)], [-r * 0.98, yT + 0.35], [-r * 0.6, yT - 0.12], [0, yT + 0.16], [r * 0.62, yT - 0.18], [r * 1.02, yT + 0.3], [r * 1.02, lerp(b, yT, 0.5)], [r, b], [r * 0.5, b + 0.42], [-r * 0.5, b + 0.42]], true, 0.4), dr = (x, y, w) => S([[x - w, yT + 0.1], [x - w * 0.8, lerp(yT, y, 0.6)], [x - w * 1.05, y - 0.35], [x, y + 0.2], [x + w * 1.05, y - 0.35], [x + w * 0.8, lerp(yT, y, 0.6)], [x + w, yT + 0.1]], true, 0.45);
  const drips = [dr(-1.12, dl[0], 0.42), dr(0.15, dl[1], 0.36), dr(1.2, dl[2], 0.44)];
  s += line(S([[0, yT + 0.2], [0.06, yT - 0.5], [0.24, yT - 1.05]], false), WL.INK, W * 0.85) + line(drips[0] + drips[2], WL.INK, W * 1.6) + fill(d, M.candle) + clip(d, fill(S([[-li * 2, yT - 1], [-li * 0.55, yT + 0.6], [-li * 0.8, lerp(yT, b, 0.5)], [-li * 0.35, b + 1], [-li * 2, b + 1]], true, 0.3), M.candleD) + (o.lit !== 0 ? fill(S([[-1.7, yT - 0.5], [1.7, yT - 0.5], [1.4, yT + 0.8], [0.2, yT + 1.7], [-1.2, yT + 0.9]], true, 0.5), E.flameCore, 0.75 * clamp(o.lit ?? 1)) : "")) + inkL(d, W * 0.85, 5) + drips.map((q, i) => fill(q, i === (li > 0 ? 0 : 2) ? mix(M.candle, M.candleD, 0.4) : mix(M.candle, E.flameCore, 0.45)) + (i === 1 ? line(q, M.candleD, W * 0.4) : "")).join("");
  const w = L.at(0.24, yT - 1), f = flame({ ...o, x: w.x, y: w.y, k: L.k, seed: sd }); s += f.svg;
  if ((o.smoke ?? 0) > 0.01) { const t = o.t ?? 0, u = o.smoke, h = 13 * Math.min(1, u * 2), p = Array.from({ length: 9 }, (_, i) => { const v = i / 8; return L.P(0.24 + Math.sin(v * 6 - t * 2.4) * 1.5 * v, yT - 1.2 - h * v); }), q = ribbon(p, p.map((_, i) => L.k * 0.34 * Math.sin(Math.PI * (0.12 + 0.88 * i / 8)))); s += fill(q.d, M.tinL, 0.7 * Math.min(1, (1 - u) * 2.5)); }
  return out(s, "", { flame: f.at.tip, wick: w, base: L.at(0, 0) });
}
export function wick(o = {}) { const L = loc(o), c = o.curl ?? 0.5, d = L.S([[-1.7, 0.3], [-0.8, -0.1], [0, 0.05], [0.8, -0.2 - c * 0.3], [1.4, -0.9 * c - 0.2], [1.2, -1.5 * c]], false); return out(line(d, WL.INK, 0.36 * L.k + L.W * 1.1) + line(d, M.candle, 0.36 * L.k) + line(L.S([[0.9, -0.3 - c * 0.3], [1.4, -0.9 * c - 0.2], [1.2, -1.5 * c]], false), WL.INK, 0.34 * L.k), "", { tip: L.at(1.2, -1.5 * c), tail: L.at(-1.7, 0.3) }); }

// ---------------------------------------------------------------- spoon, knife, cup, tin
export function spoon(o = {}) {
  const L = loc(o), { W, S } = L, hd = S([[7.6, -0.75], [8, 0.05], [7.5, 0.72], [2, 0.42], [-3.6, 0.5], [-3.7, -0.36], [2, -0.4]], true, 0.4), b = S([[-3.2, -0.36], [-4.8, -1.25], [-7, -1.42], [-8.9, -0.72], [-9.5, 0.12], [-8.8, 0.95], [-7, 1.6], [-4.9, 1.35], [-3.2, 0.52]], true, 0.5), well = L.el(-6.6, -0.18, 2.3, 0.78, 10);
  const handle = fill(hd, M.spoon) + clip(hd, fill(S([[-4, 0.1], [8.6, 0.12], [8.6, 1.4], [-4, 1.4]], true, 0.1), M.bowlD, 0.8)) + inkL(hd, W * 0.85, 3), head = fill(b, M.spoon) + clip(b, fill(S([[-9.8, 0.5], [-7, 0.95], [-3, 0.3], [-3, 2.4], [-9.8, 2.4]], true, 0.4), M.bowlD, 0.8)) + fill(well, o.full ? M.steam : M.bowlD) + (o.full ? fill(L.el(-6.2, -0.3, 1.1, 0.3, 8), M.steamL) : line(L.S([[-8.3, -0.3], [-6.6, 0.25], [-4.9, -0.2]], false), M.bowlL, W * 0.4, 0.8)) + line(well, WL.INK, W * 0.45) + inkL(b, W * 0.85, 4);
  return out(handle + head, "", { tip: L.at(-9.3, 0), grip: L.at(0, 0), butt: L.at(7.6, 0) });
}
export function knife(o = {}) {
  const L = loc(o), { W, S } = L, bl = L.T("M4.2,-1.15 L12,-1.25 C14.4,-1.2 16,-0.5 17.2,0.55 C14.6,1.15 9,1.3 4.2,1.25Z"), hd = S([[4.6, -1.3], [1.6, -1.02], [-1.8, -1.22], [-4.4, -1.15], [-5.2, -0.1], [-4.6, 1.35], [-2, 1.12], [1.6, 1.12], [4.6, 1.4]], true, 0.4);
  const s = fill(bl, M.tin) + clip(bl, fill(L.T("M4,0.35 C9,0.55 14,0.35 18,-0.2 L18,2 L4,2Z"), M.tinL) + line(L.T("M4.4,-0.72 L12,-0.78"), M.tinD, W * 0.4)) + inkL(bl, W * 0.8, 3) + fill(hd, M.bowl) + clip(hd, fill(S([[-6, 0.3], [0, 0.2], [5, 0.4], [5, 2], [-6, 2]], true, 0.2), M.bowlD) + line(S([[-4, -0.6], [0, -0.5], [4, -0.7]], false), M.bowlL, W * 0.4)) + fill(L.el(3, 0, 0.32, 0.32, 7) + L.el(-2.4, 0, 0.32, 0.32, 7), M.tinL) + inkL(hd, W * 0.85, 5);
  return out(s, "", { tip: L.at(17, 0.5), blade: L.at(10, 0.9), heel: L.at(4.6, 0), grip: L.at(0, 0) });
}
// a small turned vessel: outside colour a, shade b, light c, inside i
function vessel(L, o, prof, a, b, c, ins, wall = 0.35) {
  const { W, S } = L, li = o.light ?? 1, q = lathe(prof, o.tilt ?? 0.2), [rt, ht] = q.top, yT = q.y(ht), s = q.S, fr = q.arc(rt, ht, 0, Math.PI), w = S(q.lo.concat(fr.slice(1, -1)), true, 0.45), R = q.R, bot = q.y(0), m = L.el(0, yT, rt - wall, (rt - wall) * s), H = ht;
  return { q, yT, under: contact(L, o, R, Math.max(0.6, R * s)) + fill(L.el(0, yT, rt, rt * s), c) + fill(m, ins) + inkL(m, W * 0.4, 2) + line(S(q.arc(rt, ht, -Math.PI, 0), false), WL.INK, W * 0.9),
    over: fill(w, a) + clip(w, fill(S([[-li * R * 1.2, yT - 2], [-li * R * 0.5, yT + R * s], [-li * R * 0.56, bot + R * s * 0.6], [li * R * 0.2, bot + R * s + 1], [-li * R * 1.2, bot + R * s + 1]], true, 0.25), b) + fill(S([[li * R * 0.52, yT + R * s], [li * R * 0.76, yT + R * s * 0.8], [li * R * 0.72, bot + R * s * 0.3 - H * 0.12], [li * R * 0.5, bot + R * s * 0.5 - H * 0.1]], true, 0.3), c, 0.8)) + (o.art ?? "") + inkL(S([fr[0]].concat(q.lo.slice().reverse(), [fr[fr.length - 1]]), false, 0.4), W * 0.95, 5) + inkL(S(fr, false), W * 0.5, 6) };
}
export function cup(o = {}) {
  const L = loc(o), y = -4 * Math.cos((o.tilt ?? 0.2) * Math.PI / 2), h = L.S([[3.7, y - 2], [5.6, y - 2.3], [6.5, y - 0.6], [5.7, y + 1.4], [3.6, y + 1.7]], false), v = vessel(L, o, [[3.3, 0], [3.9, 0.5], [4, 4], [4.1, 7.6]], M.cup, M.cupD, mix(M.cup, M.waterL, 0.5), M.cupD);
  return out(line(h, WL.INK, 0.8 * L.k + L.W * 1.5) + line(h, M.cup, 0.8 * L.k) + v.under, v.over, { rim: L.at(0, v.yT), rimL: L.at(-4, v.yT), handle: L.at(6.2, y), base: L.at(0, 0) });
}
export function lardTin(o = {}) {
  const L0 = loc(o), prof = [[5.4, 0], [5.6, 0.3], [5.6, 11.4], [5.8, 12]], li = o.light ?? 1;
  if (o.side) {   // it lies: axis to the right, a little toward us; the open black mouth is the point of it
    const L = L0, { W, S } = L, bd = S([[-6, -11.1], [5.6, -11.5], [7.7, -9.6], [8.1, -5.7], [7.4, -1.8], [5.4, 0], [-6, -0.3], [-7.6, -2.4], [-8.1, -5.7], [-7.6, -9.2]], true, 0.35), m = L.el(5.8, -5.75, 2.5, 5.75, 12), mi = L.el(6, -5.75, 2, 5.1, 12);
    const s = contact(L, o, 8.4, 1) + fill(bd, M.tin) + clip(bd, fill(S([[-9, -4.4], [0, -3.8], [6, -4], [6, 1], [-9, 1]], true, 0.2), M.tinD) + fill(S([[-7.4, -9.8], [4, -10.2], [4, -8.9], [-7.6, -8.6]], true, 0.2), M.tinL) + band(L, -4.6, 0.6)) + inkL(bd, W * 0.95, 4) + fill(m, M.tinL) + inkL(m, W * 0.7, 5) + fill(mi, WL.INK) + fill(S([[6.4, -9.4], [7.6, -6.4], [7.2, -3], [6.6, -5.8]], true, 0.4), M.tinD);
    return out(s, "", { mouth: L.at(6, -5.7), base: L.at(0, 0) }); }
  function band(L, a, b) { const d = L.S([[a, -12], [b, -12.2], [b + 0.6, -5.6], [b, 0.8], [a, 0.8], [a + 0.5, -5.6]], true, 0.35); return fill(d, M.check) + line(d, WL.INK, L.W * 0.4, 0.8); }
  const op = clamp(o.open ?? 0), q = lathe(prof, o.tilt ?? 0.2), bd = L0.S(q.arc(5.62, 8.6, 0, Math.PI, 8).concat(q.arc(5.62, 3.4, Math.PI, 0, 8)), true, 0.35);
  const v = vessel(L0, { ...o, art: clip(bd, fill(bd, M.check) + fill(L0.S([[-li * 7, -14], [-li * 2.6, -14], [-li * 3, 4], [-li * 7, 4]], true, 0.2), M.checkD)) + line(bd, WL.INK, L0.W * 0.45) }, prof, M.tin, M.tinD, M.tinL, WL.INK);
  const y = v.yT - op * 6, a = op * 28, lp = (p) => { const c = Math.cos(a * D2R), sn = Math.sin(a * D2R); return p.map(([X, Y]) => [op * 4 + X * c - Y * sn, y + X * sn + Y * c]); }, s = Math.max(0.1, q.S), arc = (r, yy, a0, a1) => Array.from({ length: 9 }, (_, i) => { const t = lerp(a0, a1, i / 8); return [Math.cos(t) * r, yy + Math.sin(t) * r * s]; }), ld = L0.S(lp(arc(6, -0.6, -Math.PI, 0).concat(arc(6, 1.2, 0, Math.PI))), true, 0.4), lid = op >= 0.98 ? "" : fill(ld, M.tin) + clip(ld, fill(L0.S(lp(arc(6, -0.6, 0, TAU))), M.tinL) + line(L0.S(lp(arc(4.4, -0.6, 0, TAU))), M.tinD, L0.W * 0.4)) + inkL(ld, L0.W * 0.9, 8);
  return out(v.under, v.over + lid, { rim: L0.at(0, v.yT), base: L0.at(0, 0) });
}

// ---------------------------------------------------------------- cloth and wall things
export function blanket(o = {}) {
  const L = loc(o), { W, S } = L, w = (o.w ?? 60) / 2, h = o.h ?? 9, N = 3; let s = contact(L, o, w * 1.02, h * 0.2);
  for (let i = 0; i < N; i++) { const a = -h * i / N, b = -h * (i + 1) / N, q = j(i + 3, w * 0.02), d = S([[-w + q, a - 0.2], [-w * 1.03 + q, (a + b) / 2], [-w + q, b], [-w * 0.3, b - 0.35], [w * 0.4, b + 0.1], [w * 0.98 + q, b - 0.1], [w * 1.03 + q, (a + b) / 2], [w + q, a], [w * 0.2, a + 0.25], [-w * 0.5, a]], true, 0.45);
    s += fill(d, M.blanket) + clip(d, fill(S([[-w * 1.2, lerp(a, b, 0.45)], [0, lerp(a, b, 0.3)], [w * 1.2, lerp(a, b, 0.5)], [w * 1.2, a + 1], [-w * 1.2, a + 1]], true, 0.3), M.blanketD)) + inkL(d, W * 0.9, i + 2) + line(S([[-w * 0.93, lerp(a, b, 0.62)], [-w * 0.2, lerp(a, b, 0.7)], [w * 0.5, lerp(a, b, 0.6)]], false), mix(M.blanket, M.rim, 0.3), W * 0.5, 0.8); }
  return out(s, "", { top: L.at(0, -h), L: L.at(-w, -h / 2), R: L.at(w, -h / 2) });
}
export function pillow(o = {}) {
  const L = loc(o), { W, S } = L, w = (o.w ?? 46) / 2, h = w * 0.62, q = (o.dent ?? 0.3) * h * 0.55, d = S([[-w * 1.04, -h * 0.02], [-w * 0.98, -h * 0.5], [-w * 1.02, -h * 0.98], [-w * 0.5, -h * 1.1 + q * 0.4], [0, -h * 1.12 + q], [w * 0.5, -h * 1.1 + q * 0.4], [w * 1.03, -h * 0.95], [w * 0.98, -h * 0.45], [w * 1.02, 0], [w * 0.4, h * 0.07], [-w * 0.4, h * 0.06]], true, 0.5), c = mix(M.check2, M.blanket, 0.35), cd = mix(c, M.blanketD, 0.6);
  return out(fill(d, c) + clip(d, fill(S([[-w * 1.2, -h * 0.34], [-w * 0.3, -h * 0.22], [w * 0.4, -h * 0.3], [w * 1.2, -h * 0.2], [w * 1.2, h * 0.3], [-w * 1.2, h * 0.3]], true, 0.4), cd) + line(S([[-w * 0.9, -h * 0.86], [-w * 0.6, -h * 0.66], [-w * 0.42, -h * 0.62]], false) + S([[w * 0.9, -h * 0.82], [w * 0.62, -h * 0.6], [w * 0.4, -h * 0.58]], false) + S([[-w * 0.2, -h * 0.9 + q], [0, -h * 0.72 + q * 0.6], [w * 0.24, -h * 0.88 + q]], false), WL.INK, W * 0.45, 0.85)) + inkL(d, W, 3), "", { dent: L.at(0, -h * 1.1 + q), base: L.at(0, 0) });
}
export function snowshoe(o = {}) {   // a bent frame, two crossbars, plain straight cords
  const L = loc(o), { W, S, k } = L, f = [[0, 3], [5.5, 4.5], [10, 12], [11, 24], [8.6, 40], [4.4, 56], [1.2, 74], [-1.2, 74], [-4.4, 56], [-8.6, 40], [-11, 24], [-10, 12], [-5.5, 4.5]], d = S(f, true, 0.5); let c = "";
  for (let i = -8; i < 9; i++) c += L.T(`M${i * 4 - 20},0 L${i * 4 + 20},62M${i * 4 + 20},0 L${i * 4 - 20},62`);
  return out(line(L.T("M0,0 L-2.5,4M0,0 L2.5,4"), WL.INK, W * 0.7) + clip(d, line(c, M.sock, Math.max(1, 0.42 * k), 0.85) + line(L.T("M-12,16 L12,16M-12,37 L12,37"), WL.INK, 1.7 * k + W * 1.3) + line(L.T("M-12,16 L12,16M-12,37 L12,37"), M.bowl, 1.7 * k)) + line(d, WL.INK, 1.9 * k + W * 1.5) + line(d, M.bowl, 1.9 * k) + line(d, M.bowlL, 0.5 * k, 0.6), "", { nail: L.at(0, 0) });
}
export function trap(o = {}) {   // shut, smooth jaws, a short chain
  const L = loc(o), { W, S, k } = L, st = (d, w, c = M.iron) => line(d, WL.INK, w * k + W * 1.4) + line(d, c, w * k); let s = "";
  for (let i = 0; i < 4; i++) { const d = L.el(j(i, 0.15), 1.2 + i * 2, i % 2 ? 0.35 : 0.8, 1.25, 8); s += line(d, WL.INK, 0.5 * k + W) + line(d, M.tin, 0.45 * k); }
  s += st(S([[-9, 13.4], [0, 14.6], [9, 13.4]], false), 1.5, M.ironD) + st(S([[-6.6, 13.6], [-6.2, 17.6], [0, 20.6], [6.2, 17.6], [6.6, 13.6]], false), 1.2) + st(S([[-6.6, 13.2], [-5.4, 10], [0, 8.6], [5.4, 10], [6.6, 13.2]], false), 1.2) + fill(L.el(0, 14.2, 2, 1.5, 9), M.tinD) + inkL(L.el(0, 14.2, 2, 1.5, 9), W * 0.7, 2);
  return out(s, "", { nail: L.at(0, 0) });
}

// ---------------------------------------------------------------- golden steam
const ribbonSvg = (q, a, W) => `<g opacity="${Math.round(a * 100) / 100}">${fill(q.d, M.steam, 0.62)}${fill(q.inner, M.steamL, 0.62)}${line(q.d, mix(M.steam, WL.INK, 0.42), W, 0.75)}</g>`;
export function steam(o = {}) {
  const L = loc(o), t = o.t ?? 0, am = clamp(o.amount ?? 1), H = (o.h ?? 34) * (0.45 + 0.55 * am), N = o.n ?? 3, cu = o.curl ?? 1, sd = o.seed ?? 1, dir = o.dir ?? 0.2, w0 = (o.w ?? 1.3) * (0.55 + 0.45 * am); let s = ""; if (am < 0.02) return { svg: "", under: "", over: "", at: {} };
  for (let i = N - 1; i >= 0; i--) { const h = H * (1 - 0.24 * i * (0.7 + 0.6 * hash(sd + i))), ph = sd * 1.7 + i * 2.3, x0 = (i - (N - 1) / 2) * 3.4, m = 14, pts = [], ws = [];
    for (let q = 0; q <= m; q++) { const v = q / m, A = (0.6 + 5.2 * v ** 0.8) * cu, a = v * (5.6 + i * 0.7) - t * 1.25 + ph; pts.push(L.P(x0 * (1 - 0.6 * v) + dir * h * 0.55 * v ** 1.4 + A * (Math.sin(a) - Math.sin(ph - t * 1.25) * (1 - v)) * Math.min(1, v * 2.2), -h * v + 0.9 * Math.sin(a * 1.3) * v));
      ws.push(L.k * w0 * (0.5 + 1.75 * Math.sin(Math.PI * clamp(v * 0.92 + 0.08)) ** 0.8) * (0.55 + 0.45 * Math.sin(a * 0.85 + 1.1 + i)) * Math.min(1, (1 - v) * 4 + 0.03)); }
    s += ribbonSvg(ribbon(pts, ws), (o.a ?? 1) * (1 - 0.16 * i) * Math.min(1, am * 2.5), Math.max(1.6, L.W * 0.34)); }
  return { svg: s, under: s, over: "", at: { top: L.at(dir * H * 0.55, -H) } };
}
// 25B: broad golden ribbons wind up from the pot and spread over the face, the same wave as steam(): long soft tapers, never a hook (hooked tips read as claws)
export function steamBurst(o = {}) {
  const u = clamp(o.u ?? 0), t = o.t ?? u * 1.2, [x0, y0] = o.from, [x1, y1] = o.to, w = o.w ?? 420, N = 9, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len; if (u <= 0.005 || u >= 0.995) return { svg: "" };
  const fade = 1 - ease((u - 0.62) / 0.36), all = [], m = 22;
  for (let i = 0; i < N; i++) {
    const late = 0.1 * hash(i * 2.9), g = 1 - (1 - clamp((u - late) / (0.6 - late))) ** 1.9, tail = 0.7 * ease((u - 0.5) / 0.5); if (g - tail < 0.04) continue;
    const f = (i + 0.5) / N * 2 - 1, far = len * (1.42 - 0.3 * Math.abs(f) + 0.2 * j(i * 3.3)), ph = i * 2.3, fr = 7.4 + 1.8 * hash(i * 1.3), pts = [], ws = [];
    for (let q = 0; q <= m; q++) { const v = lerp(tail, g, q / m), a = v * fr - t * 2.6 + ph, side = f * w * 0.64 * v ** 1.25 + w * 0.17 * v ** 0.8 * (Math.sin(a) - Math.sin(ph - t * 2.6) * (1 - v)), up = far * v + w * 0.05 * Math.sin(a * 1.3) * v;
      pts.push([x0 + nx * side + dx / len * up, y0 + ny * side + dy / len * up - 70 * v * v]);
      ws.push(w * (0.014 + 0.088 * Math.min(1, v / 0.5)) * (0.62 + 0.38 * Math.sin(a * 0.85 + 1.1 + i)) * Math.min(1, ((m - q) / m) ** 0.55 * 1.7 + 0.12) * (tail > 0 ? Math.min(1, q / 6 + 0.03) : 1) * (0.5 + 0.5 * fade)); }
    all.push([Math.abs(f), ribbon(pts, ws)]); }
  all.sort((a, b) => b[0] - a[0]);
  return { svg: `<g opacity="${r1(fade * 10) / 10}">` + all.map((q) => ribbonSvg(q[1], 1, 3)).join("") + "</g>" };
}
export function pourStream(o = {}) {
  const u = clamp(o.u ?? 0.5), t = o.t ?? u * 1.4, [x0, y0] = o.from, [x1, y1] = o.to, w = o.w ?? 26, a = Math.max(0, (u - 0.82) / 0.18) ** 1.5, b = Math.min(1, u / 0.18) ** 1.5, m = 12, pts = [], ws = []; if (b - a < 0.02) return { svg: "" };
  const px = (v) => x0 + (x1 - x0) * (1 - (1 - v) ** 1.9), py = (v) => y0 + (y1 - y0) * v ** 1.6 - (y1 > y0 ? 0.05 * Math.abs(y1 - y0) * Math.sin(Math.PI * Math.min(1, v * 2.4)) * (v < 0.42 ? 1 : 0) : 0);
  for (let q = 0; q <= m; q++) { const v = lerp(a, b, q / m), live = Math.sin(v * 13 - t * 16); pts.push([px(v) + live * 0.05 * w * v, py(v)]); ws.push(w / 2 * lerp(1.15, 0.6, v) * (1 + 0.1 * live) * (b < 1 && q > m - 3 ? [1.25, 1.45, 0.6][q - m + 2] : 1) * (a > 0 && q < 2 ? 0.35 + 0.3 * q : 1)); }
  const r = ribbon(pts, ws, 0.1, 0.6); let s = "", d = "";
  for (let i = 0; i < 3 && (o.steam ?? 1) > 0; i++) { const v = a + (b - a) * (0.25 + 0.3 * i), p = [px(v), py(v)]; s += steam({ x: p[0], y: p[1], k: w / 3.2, t: t + i, amount: 0.55 * (o.steam ?? 1), n: 1, h: 26, dir: (x1 > x0 ? -0.5 : 0.5), seed: i + 4, w: 1.1, a: 0.7 }).svg; }
  for (let i = 0; i < 3; i++) { const v = clamp(lerp(a, b, (0.3 + 0.27 * i + t * 0.9) % 1)), x = px(v) + (i % 2 ? 1 : -1) * w * (0.75 + 0.2 * i), y = py(v), z = w * 0.13; d += `M${r1(x)},${r1(y - z * 1.7)}C${r1(x + z)},${r1(y)} ${r1(x + z)},${r1(y + z)} ${r1(x)},${r1(y + z)}C${r1(x - z)},${r1(y + z)} ${r1(x - z)},${r1(y)} ${r1(x)},${r1(y - z * 1.7)}Z`; }
  return { svg: s + line(r.d, WL.INK, Math.max(5, w * 0.36)) + fill(r.d, M.steam) + fill(r.inner, M.steamL) + line(d, WL.INK, 3.4) + fill(d, M.steam) };
}

// ---------------------------------------------------------------- the lump of lake ice
export function iceHeart(o = {}) {
  const rk = (o.rock ?? 0) * 13, L = loc({ ...o, ang: (o.ang ?? 0) + rk }), { W, S } = L, t = o.t ?? 0, li = o.light ?? 1, dull = mix(mix(E.iceHeart, M.snowD, 0.5), M.tin, 0.35), deep = mix(E.iceHeart, M.printD, 0.58), pale = mix(E.iceHeartL, dull, 0.38);
  const O = [[-4.9, -2.1], [-4.4, -5], [-2.7, -7.1], [-0.4, -7.5], [2, -8], [4.3, -6.2], [5.2, -3.6], [4.5, -1], [2.4, 0.3], [-1.2, 0.5], [-3.9, -0.2]], d = S(O, true, 0.62), pg = (p, c, a) => fill(L.T("M" + p.map((q) => q.join(",")).join("L") + "Z"), c, a);
  let s = fill(d, dull) + clip(d, pg([[-5.5, -8], [-2.7, -7.1], [-2, -4.6], [-3.4, -1.6], [-2.6, 1], [-6, 1]], li > 0 ? deep : pale, 0.7) + pg([[2, -8.4], [4.6, -6.6], [5.6, -3.4], [3.2, -4], [1.4, -6]], li > 0 ? pale : deep, 0.85) + pg([[-2.4, 1], [-1.4, -1], [2.2, -1.2], [5.4, -2.6], [5, 1]], deep, 0.65) + pg([[-2.7, -7.2], [-0.4, -7.7], [1.2, -6.2], [-1.4, -5.7]], pale, 0.7)
    // something round, deep inside: only a paler and a darker curve
    + fill(L.el(0.4, -3.5, 2.15, 2, 11, 0.03), mix(deep, WL.INK, 0.25), 0.55) + line(S([[-1.2, -4.7], [-0.2, -5.4], [1.2, -5.3]], false), pale, W * 0.5, 0.6)
    + line(L.T("M-2.7,-7.1 L-2,-4.6 L-3.4,-1.6 L-3.9,-0.2M-2,-4.6 L-0.2,-3.9 L0.5,-2.1 L2.4,-1.2 L2.6,0.3M2,-8 L1.4,-6 L3.2,-4 L5.2,-3.6M3.2,-4 L2.4,-1.2"), pale, W * 0.42, 0.9) + line(L.T("M-0.2,-3.9 L1,-4.5 L1.4,-6"), WL.INK, W * 0.34, 0.6)
    + [[-3.2, -4, 0.34], [-2.5, -2.9, 0.22], [-3.5, -2.8, 0.18], [3.6, -2.4, 0.3], [2.9, -3, 0.18], [0.2, -6.5, 0.26], [3.4, -5.6, 0.2], [-0.8, -0.8, 0.24]].map(([a, b, r]) => line(L.el(a, b, r, r * 1.15, 7), pale, W * 0.34, 0.95)).join("") + fill(S([[-3.6, -7.6], [0, -8.6], [3.4, -8.2], [4.4, -6.3], [3.3, -6.5], [2.4, -7], [1.2, -6.5], [-0.2, -6.9], [-1.6, -6.3], [-2.8, -6.6]], true, 0.5), M.snowL)) + inkL(d, W, 6);
  if ((o.steam ?? 0) > 0.01) { const p = L.at(0.4, -7.2), g = [M.steam, M.steamL]; M.steam = mix(M.snowL, M.snowD, 0.3); M.steamL = M.snowL; s = steam({ x: p.x, y: p.y, k: L.k, t, amount: o.steam, n: 2, h: 17, dir: 0.15, w: 0.75, seed: 6, a: 0.85 }).svg + s; [M.steam, M.steamL] = g; }
  return out(s, "", { top: L.at(0.4, -7.6), rest: L.at(0, 0) });
}
// ---------------------------------------------------------------- shots 3 and 32: one camera
export function bowlShot(o = {}) {
  const t = o.t ?? 0, u = clamp(o.u ?? 0), z = 1 + 0.04 * u * u * (3 - 2 * u), am = WL.threat() < 0.4, YB = 640, V = -1500, X = (x, y) => 540 + (x - 540) * (y - V) / (1190 - V), q = (pts) => "M" + pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join("L") + "Z";
  // depth rows of the table: rows get closer toward the far edge
  const row = (v) => lerp(YB, 1960, v ** 1.25), wv = (y, sd) => { let d = `M-20,${r1(y)}`; for (let i = 1; i <= 9; i++) d += `L${i * 124 - 20},${r1(y + 5 * Math.sin(i * 1.3 + sd) + 4 * Math.sin(i * 0.57 + sd * 2))}`; return d; };
  let s = `<rect x="-20" y="-20" width="1120" height="1960" fill="${mix(M.log, M.logD, 0.45)}"/>`;
  for (let i = 0; i < 4; i++) { const y = -60 + i * 178; s += fill(q([[-20, y + 118], [360, y + 126], [760, y + 116], [1100, y + 124], [1100, y + 172], [-20, y + 172]]), M.logD, 0.8) + fill(q([[-20, y + 22], [500, y + 30], [1100, y + 20], [1100, y + 40], [480, y + 48], [-20, y + 38]]), M.logL, 0.35) + line(wv(y + 174, i), WL.INK, 8, 0.85) + line(wv(y + 66, i + 4) + wv(y + 98, i + 7), WL.INK, 3, 0.4); }
  // somebody sits behind the table (2 Jan 2027, legend-wen-scene-bowl.mjs): o.wall = the room instead of the logs, o.behind / o.mid = the person behind / over the table, under the bowl, o.dy = the table's edge lower, o.over = hands on the table
  if (o.dy) { s = (o.wall ?? s) + (o.behind ?? "") + `<g transform="translate(0 ${r1(o.dy ?? 0)})">`; }
  s += `<rect x="-20" y="${YB}" width="1120" height="1300" fill="${M.table}"/>`;
  for (let i = 0; i < 6; i++) { const a = row(i / 6), b = row((i + 1) / 6), h = b - a; s += fill(q([[-20, a], [1100, a], [1100, a + h * 0.2], [500, a + h * 0.28], [-20, a + h * 0.16]]), M.tableL, 0.55) + line(wv(a + h * 0.42, i) + wv(a + h * 0.62, i + 3) + wv(a + h * 0.8, i + 8), M.tableD, 3.4, 0.7) + line(wv(b, i + 1), WL.INK, 6); }
  s += line(`M-20,${YB}H1100`, WL.INK, 9);
  const C0 = -330, C1 = 1410, n = 8, w = (C1 - C0) / n, e = (y) => [X(C0, y), X(C1, y)], cd = q([[X(C0 + 130, YB), YB], [X(C1 - 130, YB), YB], [X(C1 - 130, 1960), 1960], [X(C0 + 130, 1960), 1960]]); let ch = "";
  for (let i = 0; i < n; i += 2) ch += fill(q([[X(C0 + i * w, YB), YB], [X(C0 + (i + 1) * w, YB), YB], [X(C0 + (i + 1) * w, 1960), 1960], [X(C0 + i * w, 1960), 1960]]), M.check, 0.55);
  for (let i = 0; i < 10; i += 2) ch += fill(q([[-20, row(i / 10)], [1100, row(i / 10)], [1100, row((i + 1) / 10)], [-20, row((i + 1) / 10)]]), M.check, 0.55);
  s += fill(cd, M.check2) + clip(cd, ch + fill(q([[-20, YB], [1100, YB], [1100, YB + 90], [620, YB + 120], [-20, YB + 70]]), M.checkD, 0.45) + fill(q([[-20, 1560], [300, 1640], [620, 1800], [760, 1960], [-20, 1960]]), M.checkD, 0.5) + line("M120,1420C240,1500 260,1640 220,1800M900,1300C960,1420 930,1560 980,1700M700,1700C760,1760 770,1840 750,1930", WL.INK, 4, 0.5)) + inkL(cd, 8, 4);
  // the light lies from the right; the room behind stays quiet
  s += fill(q([[430, 980], [760, 900], [1100, 930], [1100, 1490], [820, 1520], [520, 1440]]), am ? M.checkD : M.steamL, am ? 0 : 0.16);
  if (o.mid) s += `</g>${o.mid}<g transform="translate(0 ${r1(o.dy ?? 0)})">`;
  s += bowl({ x: 540, y: 1250, k: 47.5, tilt: 0.3, t, light: 1, shadow: true, growl: o.growl ?? 0, bean: o.bean ?? true, ...(o.bowl ?? {}) }).svg;
  if (o.dy) s += "</g>" + (o.over ?? "");
  return `<g transform="translate(${r1(540 - 540 * z)} ${r1(1190 - 1190 * z)}) scale(${Math.round(z * 1e5) / 1e5})">${s}</g>`;
}
