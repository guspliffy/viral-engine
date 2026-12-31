// The footprints (Curupira): THE TWO STAMPS and the trail. Director, 24 Dec 2026. The film lives off the DIRECTION of these prints: it is worked out here from the walking direction, never typed by hand.
// ============================== USAGE ==============================
//   import { trail, print, smokeOf } from "./legend-cu-prints.mjs";
//   const T = trail("it" | "nina" | "sandal", path, { cam, step, from, upto, glow, t, seed, wash, off })  -> { svg (lies on the mud: draw before people), smoke (draw after what stands behind it), list: [{ pos, dist, toes (deg), foot, x, y, s }] }
//      path = [[X, Y] ...] metres in WALKING order. "it": HEELS LEAD, so the toes point back along the path; "nina" / "sandal": toes point ahead. Nobody can get it wrong.
//      step = metres between two steps (default it 0.8, nina 0.8 beside it, sandal 0.6); from / upto = metres walked: only steps between them exist (upto grows = a trail being walked, the newest print grows in over 0.12 m)
//      glow = 0..1 or (dist, i) => 0..1 (1 fresh fire edge, .4 going out, 0 only the dark shape); wash = 0..1 or (dist, i) => .. (rain: the print fills up and is gone at 1); off = metres sideways of each foot (default .13 it, .08 nina)
//   print(kind, { pos: [X, Y], toes: deg (0 = +X, 90 = +Y: where the TOES point), foot: "L" | "R", cam, glow, wash, t, seed, len, level (0..1 pressed in), water: 0..1, wide: 1 (sideways factor for low cameras: 1.5 = half as wide again, toes stay five; trail() takes it too), deep: true (big close-ups: more marks inside) }) -> { svg, smoke, at: { heel, toe, mid, ball } screen px }
//      For flat pictures without a camera give map: ([u, w]) => [x, y] instead of cam + pos (u 0 heel .. 1 toe tip, w sideways, both in lengths of the foot), or flat: { x, y (middle, screen), len (px), toes (deg ON THE SCREEN: 0 right, 90 UP), squash (1 from above, .35 low camera) }.
//   smokeOf(x, y, h, t, seed, a) one thin thread of smoke.
//   SIZES (m): it 0.78, nina 0.28, sandal 0.36. Long, narrow, five long toes, burning edge = it. Round, short, five dots, never glows = Nina. Never mix them up.
import * as CU from "./legend-cu-look.mjs";
const { E, hash, n, lerp, clamp } = CU;
export const LEN = { it: 0.78, nina: 0.28, sandal: 0.36 };
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const RAD = Math.PI / 180;
// local shapes: u 0 = back of the heel, 1 = tip of the longest toe; w + = side of the big toe (inside of the foot)
const SOLE = {
  it: [[0, 0], [.02, .075], [.09, .105], [.2, .095], [.36, .055], [.52, .06], [.66, .115], [.755, .135], [.79, .08], [.785, 0], [.765, -.07], [.735, -.125], [.64, -.135], [.48, -.115], [.32, -.1], [.17, -.1], [.06, -.08]],
  nina: [[0, 0], [.03, .13], [.13, .175], [.27, .16], [.42, .13], [.56, .17], [.68, .23], [.76, .19], [.775, .05], [.745, -.1], [.69, -.215], [.58, -.235], [.42, -.2], [.26, -.175], [.12, -.17], [.03, -.12]],
  sandal: [[0, 0], [.03, .1], [.14, .14], [.32, .12], [.5, .12], [.7, .18], [.88, .16], [.98, .06], [.99, -.04], [.92, -.14], [.74, -.19], [.52, -.16], [.3, -.13], [.13, -.13], [.03, -.09]],
};
const TOE = { it: [[.905, .1, .1, .042], [.9, .035, .085, .03], [.872, -.024, .08, .028], [.832, -.08, .072, .026], [.782, -.13, .062, .024]], nina: [[.9, .16, .078, .078], [.93, .045, .054, .05], [.905, -.05, .05, .047], [.86, -.135, .046, .044], [.795, -.21, .042, .04]], sandal: [] };
const closed = (P) => { let d = `M${n(P[0][0])},${n(P[0][1])}`; const m = P.length; for (let i = 0; i < m; i++) { const a = P[(i + m - 1) % m], b = P[i], c = P[(i + 1) % m], e = P[(i + 2) % m]; d += `C${n(b[0] + (c[0] - a[0]) / 6)},${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)},${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])},${n(c[1])}`; } return d + "Z"; };
export function smokeOf(x, y, h, t, seed = 0, a = 0.5) {
  const N = 9, L = [], Q = []; for (let i = 0; i <= N; i++) { const u = i / N, sw = Math.sin(u * 5.2 - t * 1.7 + seed * 2.1) * h * 0.1 * u ** 0.7 + Math.sin(u * 9 - t * 2.6 + seed) * h * 0.035 * u, w = h * (0.012 + 0.05 * Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 1.2) * (1 - 0.5 * u); L.push([x + sw - w, y - h * u]); Q.unshift([x + sw + w, y - h * u]); }
  return `<path d="${closed([...L, ...Q])}" fill="${E.smoke}" opacity="${n(a * 0.55)}"/><path d="${closed([...L.map((p) => [p[0] + h * .008, p[1]]), ...Q.map((p) => [p[0] - h * .018, p[1]])])}" fill="${E.glint}" opacity="${n(a * 0.28)}"/>`;
}
export function print(kind, o) {
  const M = CU.M, len = o.len ?? LEN[kind], foot = o.foot ?? "R", seed = o.seed ?? 1, glow = clamp(o.glow ?? 0), wash = clamp(o.wash ?? 0), lv = clamp(o.level ?? 1), side = foot === "R" ? 1 : -1;   // R: the big toe is on the LEFT of the toe direction
  let map = o.map;
  if (!map && o.flat) { const f = o.flat, a = f.toes * RAD, q = f.squash ?? 1; map = ([u, w]) => { const p = (u - .5) * f.len, r = w * f.len; return [f.x + Math.cos(a) * p - Math.sin(a) * r, f.y - (Math.sin(a) * p + Math.cos(a) * r) * q]; }; }
  if (!map) { const a = o.toes * RAD, c = Math.cos(a), s = Math.sin(a); map = ([u, w]) => { const p = (u - .5) * len, r = w * len, q = o.cam.project([o.pos[0] + c * p - s * r, o.pos[1] + s * p + c * r, 0]); return [q.x, q.y]; }; }
  const wd = side * (o.wide ?? 1), m = ([u, w]) => map([u, w * wd]), at = { heel: m([.08, 0]), toe: m([.95, .06]), mid: m([.5, 0]), ball: m([.7, 0]) };
  const a = m([0, 0]), b = m([1, 0]), c1 = m([.6, .13]), c2 = m([.6, -.13]), px = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), 3.2 * Math.hypot(c1[0] - c2[0], c1[1] - c2[1]));
  if (wash >= 0.995 || lv <= 0.01 || px < 5) return { svg: "", smoke: "", at, px };
  const grow = (P, k, cu, cw) => P.map(([u, w]) => [cu + (u - cu) * k, cw + (w - cw) * k]);
  const wo = (P, amt) => P.map(([u, w], i) => [u + (hash(seed * 7 + i, 3) - .5) * amt, w + (hash(seed * 5 + i, 9) - .5) * amt]);
  const oval = ([u, w, ru, rw], k = 1) => Array.from({ length: 8 }, (_, i) => { const q = i / 8 * 2 * Math.PI; return [u + Math.cos(q) * ru * k, w + Math.sin(q) * rw * k]; });
  const shapes = (k = 1, amt = .012) => [closed(grow(wo(SOLE[kind], amt), k, .42, 0).map(m)), ...TOE[kind].map((q, i) => closed(wo(oval(q, 1 + (k - 1) * 3.2), amt * .6).map(m)))].join("");
  const op = lv * (1 - sm(wash)), S = shapes(1), wk = o.wide > 1.2 ? 0.58 : 1, W = (v, lo = 0) => n(Math.max(lo, v * px)), Wg = (v, lo) => W(v * wk, lo);   // wide = seen from low: thin edges, or the five toes run together
  const deepC = CU.mix(M.mudD, E.hole, kind === "it" ? .62 : .42), rim = CU.mix(M.mudL, M.mudW, .35), id = CU.uid("p");
  const U = (a) => `<use href="#${id}s" ${a}/>`;
  let g = `<g opacity="${n(op)}">`;
  g += `<path d="${shapes(px > 90 ? 1.09 : 1.07)}" fill="${rim}" opacity=".75"/><path id="${id}s" d="${S}" stroke-linejoin="round"/>` + U(`fill="${M.mudD}" stroke="${M.mudD}" stroke-width="${W(.045)}"`);                                     // pushed-up mud round it
  if (glow > .02) g += `<use href="#${id}s" fill="none" stroke="${E.ember}" stroke-width="${Wg(.12)}" opacity="${n(.2 * glow)}"/><use href="#${id}s" fill="none" stroke="${E.ember}" stroke-width="${Wg(.062)}" opacity="${n(.38 * glow)}"/>`;
  g += `<clipPath id="${id}"><use href="#${id}s"/></clipPath><use href="#${id}s" fill="${deepC}"/><g clip-path="url(#${id})">`;
  g += `<path d="${closed(grow(SOLE[kind], .7, .1, 0).map(([u, w]) => m([u * .34 + .02, w * .9])))}" fill="${E.hole}" opacity=".5"/>`;                       // the heel pressed deepest
  if (o.water) g += `<path d="${closed([[.05, -.1], [.3, -.05], [.7, -.1], [.76, .06], [.4, .03], [.1, .08]].map(m))}" fill="${M.mudW}" opacity="${n(.5 * o.water)}"/>`;
  const marks = o.deep ? 26 : px > 90 ? 9 : 0; for (let i = 0; i < marks; i++) { const u = .06 + .68 * hash(seed * 3.1 + i * 17.3, 21), w = (hash(seed * 5.7 + i * 29.9, 61) - .5) * .22, l = .025 + .035 * hash(seed + i * 7.7, 23), p = m([u, w]), q = m([u + l, w + .012]); g += `<path d="M${n(p[0])},${n(p[1])}L${n(q[0])},${n(q[1])}" stroke="${i % 3 ? M.mudD : M.mud}" stroke-width="${W(.011, 1.2)}" stroke-linecap="round" opacity=".8"/>`; }
  if (glow > .02 && px > 60) for (let i = 0; i < (o.deep ? 12 : 5); i++) { const p = m([.05 + .7 * hash(seed * 2.3 + i * 13.7, 31), (hash(seed * 4.1 + i * 23.1, 77) - .5) * .19]), r = px * (.006 + .008 * hash(seed + i, 33)); g += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(r)}" fill="${E.emberL}" opacity="${n(glow * (.45 + .4 * Math.sin((o.t ?? 0) * 3 + i * 2.1)))}"/>`; }
  g += `</g>`;
  if (glow > .02) { const br = .82 + .18 * Math.sin((o.t ?? 0) * 2.3 + seed * 1.7); g += `<use href="#${id}s" fill="none" stroke="${E.ember}" stroke-width="${Wg(.027, 1.8)}" opacity="${n(clamp(glow * 1.25) * br)}"/><use href="#${id}s" fill="none" stroke="${E.emberCore}" stroke-width="${Wg(.0095, .9)}" stroke-dasharray="${W(.2)} ${W(.05)} ${W(.09)} ${W(.07)}" opacity="${n(glow * br)}"/>`; }
  else g += `<use href="#${id}s" fill="none" stroke="${CU.INK}" stroke-width="${W(.02, 1.2)}" opacity=".8"/>`;
  g += `</g>`;
  const h = px * (.75 + .3 * hash(seed, 41)), sx = lerp(at.mid[0], at.ball[0], hash(seed, 42)), sy = lerp(at.mid[1], at.ball[1], .5);
  return { svg: g, smoke: glow > .08 && kind === "it" ? smokeOf(sx, sy, h, o.t ?? 0, seed, .85 * Math.min(1, glow * 1.6) * op) : "", at, px };
}
export function trail(kind, path, o) {
  const back = kind === "it", step = o.step ?? { it: .8, nina: .8, sandal: .6 }[kind], off = o.off ?? { it: .13, nina: .08, sandal: .1 }[kind], D = [0];
  for (let i = 1; i < path.length; i++) D.push(D[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = D[D.length - 1], P = (d) => { d = clamp(d, 0, total); let i = 1; while (i < D.length - 1 && D[i] < d) i++; const u = (d - D[i - 1]) / (D[i] - D[i - 1]), p = path[Math.max(0, i - 2)], a = path[i - 1], b = path[i], q = path[Math.min(path.length - 1, i + 1)], c = (k) => .5 * (2 * a[k] + (b[k] - p[k]) * u + (2 * p[k] - 5 * a[k] + 4 * b[k] - q[k]) * u * u + (3 * a[k] - p[k] - 3 * b[k] + q[k]) * u ** 3); return [c(0), c(1)]; };
  const f = (v, d, i, z) => (typeof v === "function" ? v(d, i) : v ?? z), list = [], out = [], sk = [];
  for (let i = 0; i * step <= total + 1e-9; i++) {
    const d = i * step; if (d < (o.from ?? 0) - 1e-9 || d > (o.upto ?? total) + 1e-9) continue;
    const a = P(d - .15), b = P(d + .15), go = Math.atan2(b[1] - a[1], b[0] - a[0]), left = i % 2 === 0 ? 1 : -1, c = P(d), pos = [c[0] - Math.sin(go) * off * left, c[1] + Math.cos(go) * off * left], toes = (go + (back ? Math.PI : 0)) / RAD, foot = (left > 0) !== back ? "L" : "R";
    const seed = (o.seed ?? 3) * 31 + i, q = o.cam ? o.cam.project([...pos, 0]) : { x: 0, y: 0, s: 1, z: 1 }; if (q.z < 1) continue;
    const r = print(kind, { ...o, pos, toes, foot, seed, glow: f(o.glow, d, i, back ? 1 : 0), wash: f(o.wash, d, i, 0), level: o.upto === undefined ? 1 : sm((o.upto - d) / .12 + .05) });
    list.push({ i, dist: d, pos, toes, foot, x: q.x, y: q.y, s: q.s, px: r.px, at: r.at }); out.push([q.z, r]);
  }
  out.sort((a, b) => b[0] - a[0]); for (const [, r] of out) { sk.push(r.smoke); }
  return { svg: out.map((q) => q[1].svg).join(""), smoke: sk.join(""), list };
}
