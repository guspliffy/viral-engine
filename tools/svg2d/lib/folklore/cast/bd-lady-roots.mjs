// THE WHITE LADY'S ROOTS (A1, 23 Dec 2026): the one way every root of her is painted (gap, mouth, curtain, trunk, arms, hands). Used by bd-lady.mjs, bd-lady-hands.mjs, bd-lady-glass.mjs; A5 may use it for the root curtain of the tree.
// ============================== USAGE ==============================
//   import { strand, tie, spl, cr, band } from "./folklore/cast/bd-lady-roots.mjs";     screen px everywhere, deterministic
//   strand(pts, o) -> layers of ONE root through the points (root first, tip last); draw several with tie([...]) : all inks, then all woods, then all lights = they grow into each other without inner lines
//     o  w0, w1 px at root and tip (default w0 * .22); g 0..1 how far it has grown along pts (constant topology, the tip always thin); n samples (8); seed; knots (2) thick places; pow (1 = even taper)
//        tone: near mid far (gap) cur curFar (curtain) bark barkD (trunk, arms) hand pale (28) | [ink, shade, wood, light];  ik ink px each side (0 = none);  L [x, y] unit vector to the light (default up left);  hi: false (no light strokes);  rim: { side: -1 | 1 (screen left / right), col, a, w };  grain 0..3 inner lines;  sharp: true = it starts thin too (its beginning can be seen);  thin: true = the ink is a plain stroke (half the weight; for the many)
//   lay(list, { shadow }) -> svg: the same, but one over the other with ink between them      tie(list, { shadow: [dx, dy, a] }) -> svg       spl(pts) -> { L, at(s px) }       cr(pts, closed, ten) -> short path d       band(pts, widths) -> closed points
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
const { M, E, lerp, clamp, hash, mix } = BD;
const f1 = (v) => { const s = (Math.round(v * 10) / 10).toString(); return s.startsWith("0.") ? s.slice(1) : s.startsWith("-0.") ? "-" + s.slice(2) : s; };
const jn = (a) => { let s = ""; for (const v of a) { const q = f1(v); s += s && q[0] !== "-" ? " " + q : q; } return s; };
const H = (v) => Math.abs(v) >= 12 ? Math.round(v) : v;          // a handle that far out may be off by half a px: nobody sees it, it saves a tenth
export const cr = (P, closed = true, ten = .5) => {
  const N = P.length; if (N < 2) return ""; const at = (i) => closed ? P[(i + N) % N] : P[clamp(i, 0, N - 1)], r = (v) => Math.round(v * 10) / 10; let cx = r(P[0][0]), cy = r(P[0][1]), s = `M${jn([cx, cy])}c`; const m = closed ? N : N - 1; let first = true;
  // the tangent runs straight through every point, so after the first curve the short "s" says the same with a third fewer numbers
  for (let i = 0; i < m; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), ex = r(c[0]), ey = r(c[1]), v = [H(c[0] - (d[0] - b[0]) * ten / 3 - cx), H(c[1] - (d[1] - b[1]) * ten / 3 - cy), ex - cx, ey - cy], q = jn(first ? [b[0] + (c[0] - a[0]) * ten / 3 - cx, b[1] + (c[1] - a[1]) * ten / 3 - cy, ...v] : v); if (i === 1) s += "s"; s += i > 1 && q[0] !== "-" ? " " + q : q; first = false; cx = ex; cy = ey; }
  return s + (closed ? "z" : "");
};
export const poly = (P, closed = true) => { let cx = 0, cy = 0, s = ""; const r = (v) => Math.round(v * 10) / 10; P.forEach((p, i) => { const x = r(p[0]), y = r(p[1]); s += (i ? "l" : "M") + jn([x - cx, y - cy]); cx = x; cy = y; }); return s + (closed ? "z" : ""); };
export function spl(P, per = 5) {
  const q = [], N = P.length; for (let i = 0; i < N - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(N - 1, i + 2)]; for (let j = 0; j < per; j++) { const u = j / per, u2 = u * u, u3 = u2 * u, f = (k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3); q.push([f(0), f(1)]); } }
  q.push(P[N - 1].slice(0, 2)); const l = [0]; for (let i = 1; i < q.length; i++) l.push(l[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const L = l[l.length - 1];
  return { L, at(s) { s = clamp(s, 0, L); let i = 1; while (i < l.length - 1 && l[i] < s) i++; const u = (s - l[i - 1]) / (l[i] - l[i - 1] || 1); return [lerp(q[i - 1][0], q[i][0], u), lerp(q[i - 1][1], q[i][1], u)]; } };
}
const norms = (S) => S.map((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
export const band = (S, a, b, N = norms(S)) => S.map((p, i) => [p[0] + N[i][0] * a[i], p[1] + N[i][1] * a[i]]).concat(S.map((p, i) => [p[0] + N[i][0] * b[i], p[1] + N[i][1] * b[i]]).reverse());
const gr = (c, u = .22) => mix(mix(c, M.trunkS, u), M.chromeS, .16);          // by night her wood is grey-brown, not orange
export const TONE = {
  bark: () => [E.ink, gr(mix(M.trunkS, M.rootS, .5), .1), gr(mix(M.trunk, M.root, .4), .05), gr(mix(M.trunkL, M.rootL, .3), .05)], barkD: () => [E.ink, mix(gr(M.trunkS), M.gap, .45), gr(mix(M.trunk, M.trunkS, .6)), gr(mix(M.trunkL, M.trunk, .5))], hand: () => [E.ink, gr(M.rootS, .1), gr(M.root, .12), gr(M.rootL, .16)],
  near: () => [E.ink, gr(M.rootS), gr(M.root), gr(M.rootL)], mid: () => [E.ink, mix(gr(M.rootS), M.gap, .4), mix(gr(M.root), M.gap, .4), mix(gr(M.rootL), M.rootS, .5)], far: () => [M.gap, mix(M.rootS, M.gap, .62), mix(M.rootS, M.gap, .3), null],
  cur: () => [E.ink, M.curS, M.cur, M.curL], curFar: () => [E.ink, mix(M.curS, M.gap, .5), mix(M.cur, M.curS, .55), null], pale: () => [E.ink, M.root, M.rootL, mix(M.rootL, M.maskL, .5)],
};
let CULL = null, SMALL = 0; export const setCull = (c, small = 0) => { CULL = c ?? null; SMALL = small; };          // the glass in front of her: ladyHead / ladyBody set it for their own roots and take it away again
export function strand(P, o = {}) {
  const { w0 = 10, w1 = w0 * .22, g = 1, seed = 1, knots = 2, pow = 1, ik = 2, L = [-.6, -.8], grain = 0, cap = 0 } = o, [ci, cs, cw, cl] = Array.isArray(o.tone) ? o.tone : TONE[o.tone ?? "near"](), C = spl(P), G = C.L * clamp(g, .02, 1), S = [], W = []; let n = o.n ?? 8; if (SMALL) n = Math.max(4, Math.round(n * (SMALL > 1 ? .5 : .66)));
  const kn = Array.from({ length: knots }, (_, j) => [.12 + .8 * hash(seed * 3.1 + j * 7.7), .1 + .26 * hash(seed * 5.3 + j * 2.9)]);
  for (let i = 0; i <= n; i++) { const s = i / n, a = s * G / C.L; S.push(C.at(s * G)); W.push(lerp(w0, w1, s ** pow) * (1 + kn.reduce((v, [c, h]) => v + h * Math.exp(-(((a - c) / .055) ** 2)), 0)) * (s > .97 && !cap ? .55 : 1) * (o.sharp && s < .2 ? .3 + 3.5 * s : 1)); }
  // only what the glass shows is drawn; the samples themselves never move, so nothing pops
  const c0 = o.cull ?? CULL; if (c0) { const v = S.map(([x, y], i) => { const m = W[i] + 12; return x > c0.x0 - m && x < c0.x1 + m && y > c0.y0 - m && y < c0.y1 + m; }); let a = v.indexOf(true), b = v.lastIndexOf(true); if (a < 0) return null; a = Math.max(0, a - 1); b = Math.min(n, b + 1); if (b - a < 2) { a = Math.max(0, Math.min(a, n - 2)); b = a + 2; } S.splice(b + 1); W.splice(b + 1); S.splice(0, a); W.splice(0, a); n = S.length - 1; }
  const N = norms(S), h = W.map((w) => w / 2), out = { cs, cw, cl, ci };
  if (o.thin) out.sw = ik * 2; else if (ik) out.ink = cr(band(S, h.map((w, i) => w + ik * (.55 + .9 * hash(seed * 11 + i))), h.map((w, i) => -w - ik * (.55 + .9 * hash(seed * 17 + i))), N), true, .5);
  out.body = cr(band(S, h, h.map((w) => -w), N), true, .5);
  const dt = N.map((v) => v[0] * L[0] + v[1] * L[1]), sub = (a, b) => { const i0 = Math.round(a * n), i1 = Math.round(b * n); return [S.slice(i0, i1 + 1), N.slice(i0, i1 + 1), W.slice(i0, i1 + 1), dt.slice(i0, i1 + 1)]; };
  const strip = (a, b, c, wd, sd) => { const [s, q, w, d] = sub(a, b); if (s.length < 3) return ""; const e = s.map((_, i) => Math.sin(Math.PI * (i + .35) / (s.length - .3)) ** .6), m = w.map((v, i) => v * c * clamp(d[i] * 1.6, -1, 1)), z = w.map((v, i) => v * wd * e[i] * (.75 + .5 * hash(sd + i))); return cr(band(s, m.map((v, i) => v + z[i]), m.map((v, i) => v - z[i]), q), true, .5); };
  if (cw && !(SMALL > 1 && w0 < 6)) out.wood = strip(0, .97, .13, .33, seed * 7 + 1);
  if (cl && o.hi !== false && !SMALL) out.lit = strip(.06, .5, .27, .1, seed * 7 + 2) + (n > 7 ? strip(.55, .86, .27, .085, seed * 7 + 3) : "");
  if (grain && !SMALL) { out.grain = ""; for (let j = 0; j < grain; j++) { const a = Math.floor(n * .7 * hash(seed + j * 3.3)), b = Math.min(n, a + 2 + Math.floor(3 * hash(seed + j * 5.9))), c = (j + 1) / (grain + 1) - .5; if (b - a > 1) out.grain += cr(S.slice(a, b + 1).map((p, i) => [p[0] + N[a + i][0] * W[a + i] * c, p[1] + N[a + i][1] * W[a + i] * c]), false); } out.gw = Math.max(1, w0 * .035); }
  if (o.rim) { const r = o.rim, sg = r.side ?? -1, mean = N.reduce((v, q) => v + q[0], 0) * sg > 0 ? 1 : -1, a = Math.floor(n * .08), rw = r.w ?? 2.5; const s = S.slice(a, n), q = N.slice(a, n), hh = h.slice(a, n); out.rim = cr(band(s, hh.map((w) => mean * w), hh.map((w, i) => mean * Math.max(0, w - rw * Math.sin(Math.PI * (i + .4) / s.length) * (.5 + hash(seed * 3 + i)))), q), true, .5); out.rc = r.col ?? E.rimIce; out.ra = r.a ?? .9; }
  out.tip = S[S.length - 1]; out.pts = S; out.w = W; return out;
}
// layers of the same colour go into one path each
export function tie(list, o = {}) {
  list = list.filter(Boolean); if (!list.length) return ""; if (list.length === 1 && list[0].sw) { const q = list[0]; return `<path d="${q.body}" fill="${q.cs}" stroke="${q.ci}" stroke-width="${f1(q.sw)}"/>` + (q.wood ? `<path d="${q.wood}" fill="${q.cw}"/>` : "") + (q.lit ? `<path d="${q.lit}" fill="${q.cl}"/>` : "") + (q.grain ? `<path d="${q.grain}" fill="none" stroke="${q.ci}" stroke-width="${f1(q.gw)}" opacity=".7"/>` : "") + (q.rim ? `<path d="${q.rim}" fill="${q.rc}" opacity="${q.ra}"/>` : ""); }
  const by = (kd, kc, key = kc) => { const m = new Map(); for (const s of list) if (s?.[kd]) m.set(s[key], (m.get(s[key]) ?? "") + s[kd]); return [...m].map(([c, d]) => `<path d="${d}" fill="${c}"/>`).join(""); };
  let s = ""; if (o.shadow) { const [dx, dy, a, c] = o.shadow; s += `<path transform="translate(${f1(dx)} ${f1(dy)})" d="${list.map((q) => q.body).join("")}" fill="${c ?? E.ink}" opacity="${a}"/>`; }
  s += by("ink", "ci") + by("body", "cs") + by("wood", "cw") + by("lit", "cl"); const gr = list.filter((q) => q.grain);
  if (gr.length) s += `<path d="${gr.map((q) => q.grain).join("")}" fill="none" stroke="${gr[0].ci}" stroke-width="${f1(gr.reduce((v, q) => v + q.gw, 0) / gr.length)}" stroke-linecap="round" opacity=".75"/>`;
  const rm = list.filter((q) => q.rim); if (rm.length) s += `<path d="${rm.map((q) => q.rim).join("")}" fill="${rm[0].rc}" opacity="${rm[0].ra}"/>`;
  return s;
}
// every root for itself, one over the other: the ink stays between them (curtain, trunk, bark, the net in the gap)
export const lay = (list, o = {}) => list.filter(Boolean).map((s) => tie([s], o)).join("");
// a root that feels about: its tip slides sideways, slowly, more toward the end (amp px); tr = quick small tremble (talk)
export const feel = (P, t, seed, amp, tr = 0) => { const N = P.length, a = P[0], b = P[N - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return P.map((p, i) => { const s = i / (N - 1), d = s ** 1.6 * amp * (Math.sin(t * (.5 + .4 * hash(seed)) + seed * 2.1 - s * 1.7) + tr * Math.sin(t * (17 + 6 * hash(seed + 4)) + seed - s * 3)); return [p[0] + nx * d, p[1] + ny * d]; }); };
// how far a creeping root has grown at time t: pushes on, hesitates, pushes on; never faster than about sp of its length per second
export const creepAt = (t, seed, lo = .7, hi = 1, sp = .22) => { const p = t * sp * 1.6 + hash(seed * 1.9) * 6.28, v = .5 - .5 * Math.cos(p + .45 * Math.sin(2 * p)); return lerp(lo, hi, v); };
