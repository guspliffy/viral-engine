// LADY MIDDAY: the marks and shapes her parts are made of (geometry, tapered ink, cloth, hair). Internal to midday*.mjs; the shot writer uses legend-lm-lady.mjs only.
import * as LL from "../../legend-lm-look.mjs";
export const { M, E, INK, lerp, clamp, mix, uid } = LL;
export const D2R = Math.PI / 180;
export const f1 = (v) => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };
export const P = (p) => `${f1(p[0])} ${f1(p[1])}`;
export const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 3.7) * 43758.5453; return s - Math.floor(s); };
export const jit = (a, b = 0) => rnd(a, b) * 2 - 1;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s];
export const lp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const rot = (p, deg, c = [0, 0]) => { const s = Math.sin(deg * D2R), k = Math.cos(deg * D2R), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
export const LB = () => mix(M.linen, M.linenS, 0.24); // the linen as it hangs: the sun side is M.linenL, the cut shadows M.linenS / linenD
export const LW = (k) => clamp(k * 0.0185, 2, 7.5);
// short path writing: relative numbers off the last rounded point, so nothing drifts and the frame stays small
const N1 = (i) => { let s = (i / 10).toString(); if (s.startsWith("0.")) s = s.slice(1); else if (s.startsWith("-0.")) s = "-" + s.slice(2); return s; };
let PR = 1; // how fine a mark is written: 1 = .1 px (outlines), 5 = .5 px (folds, hairs, dust)
export const coarse = (fn, q = 5) => { const o = PR; PR = q; try { return fn(); } finally { PR = o; } };
const Q1 = (p) => [Math.round(p[0] * 10 / PR) * PR, Math.round(p[1] * 10 / PR) * PR];
const rel = (cmd, o, list) => { let s = cmd; list.forEach((p, i) => { for (const v of [p[0] - o[0], p[1] - o[1]]) { const t = N1(v); s += (s === cmd || t[0] === "-" ? "" : " ") + t; } void i; }); return s; };
const path = (start, segs, cmd, z = "Z") => { let o = Q1(start), d = `M${N1(o[0])} ${N1(o[1])}`; for (const g of segs) { const q = g.map(Q1); d += rel(cmd, o, q); o = q[q.length - 1]; } return d + z; };
// ---- svg
const op = (a) => (a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : "");
export const fill = (d, c, a = 1) => (d ? `<path d="${d}" fill="${c}"${op(a)}/>` : "");
export const line = (d, w, c = INK, a = 1) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}/>` : "");
export const inked = (d, c, w) => (d ? `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>` : "");
export const clip = (d, inner) => { if (!inner) return ""; const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
export const g = (tr, inner) => `<g transform="${tr}">${inner}</g>`;
// ---- curves
export function curve(p, closed = false, ten = 1 / 6) {
  const N = p.length, q = (i) => (closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]), S = [];
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2); S.push([[b[0] + (c[0] - a[0]) * ten, b[1] + (c[1] - a[1]) * ten], [c[0] - (e[0] - b[0]) * ten, c[1] - (e[1] - b[1]) * ten], c]); }
  return path(p[0], S, "c", closed ? "Z" : "");
}
export const poly = (p) => (p.length ? path(p[0], p.slice(1).map((q) => [q]), "l") : "");
export const blob = (a) => { const m = a.map((p, i) => lp(p, a[(i + 1) % a.length], 0.5)); return path(m[m.length - 1], a.map((p, i) => [p, m[i]]), "q"); };
// one ink mark that swells and thins: from a over the control point c to b, w = its full width in the middle
export const swell = (a, c, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * w, ny = (dx / L) * w; return path(a, [[[c[0] + nx, c[1] + ny], b], [[c[0] - nx, c[1] - ny], a]], "q"); };
// a spike with a broad foot: hair, thread, tooth. a = foot, b = tip, bend = sideways px, w = foot width
export const spike = (a, b, bend, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, m = [a[0] + dx * 0.5 + nx * bend, a[1] + dy * 0.5 + ny * bend], h = w / 2; return path([a[0] + nx * h, a[1] + ny * h], [[[m[0] + nx * h * 0.7, m[1] + ny * h * 0.7], b], [[m[0] - nx * h * 0.7, m[1] - ny * h * 0.7], [a[0] - nx * h, a[1] - ny * h]]], "q"); };
// a long tapered line through many points; w(u) = full width
export function ribbon(pts, w) { const N = pts.length, L = [], R = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], l = dist(a, b) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = w(i / (N - 1)) / 2; L.push([pts[i][0] + nx * h, pts[i][1] + ny * h]); R.push([pts[i][0] - nx * h, pts[i][1] - ny * h]); } return L.concat(R.reverse()); }
export function hull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (q) => { const h = []; for (const v of q) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); } h.pop(); return h; };
  return half(p).concat(half(p.reverse()));
}
// smooth interpolation through knots [x, value]
export const knots = (K) => (x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const a = K[Math.max(0, i - 2)], b = K[i - 1], c = K[i], d = K[Math.min(K.length - 1, i + 1)], u = (x - b[0]) / (c[0] - b[0]), h = c[0] - b[0], m1 = ((c[1] - a[1]) / (c[0] - a[0] || 1)) * h, m2 = ((d[1] - b[1]) / (d[0] - b[0] || 1)) * h; return (2 * u ** 3 - 3 * u * u + 1) * b[1] + (u ** 3 - 2 * u * u + u) * m1 + (-2 * u ** 3 + 3 * u * u) * c[1] + (u ** 3 - u * u) * m2; } return K[K.length - 1][1]; };
// a tube along knots: at(u, v) = the point at arc length u, v -1 (left of the way) .. 1. w = half widths (list or fn)
export function tube(pts, w, N = 40) {
  const q = (i) => pts[clamp(i, 0, pts.length - 1)], R = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 14; j++) { const u = j / 14, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; R.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u ** 3))); }
  R.push(pts[pts.length - 1]); const S = [0]; for (let i = 1; i < R.length; i++) S.push(S[i - 1] + dist(R[i], R[i - 1]));
  const len = S[S.length - 1] || 1, C = []; let j = 0;
  for (let i = 0; i <= N; i++) { const s = (i / N) * len; while (j < R.length - 2 && S[j + 1] < s) j++; C.push(lp(R[j], R[j + 1], clamp((s - S[j]) / (S[j + 1] - S[j] || 1)))); }
  const T = C.map((_, i) => { const a = C[Math.max(0, i - 2)], b = C[Math.min(N, i + 2)], l = dist(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const wf = typeof w === "function" ? w : knots(w.map((v, i) => [i / (w.length - 1), v]));
  const pick = (A, u) => { const s = clamp(u) * N, i = Math.min(N - 1, Math.floor(s)); return lp(A[i], A[i + 1], s - i); };
  const at = (u, v = 0) => { const p = pick(C, u), t = pick(T, u), h = wf(clamp(u)); return [p[0] + t[1] * v * h, p[1] - t[0] * v * h]; };
  return { at, dir: (u) => pick(T, u), w: wf, len, side: (v, m = N, u0 = 0, u1 = 1) => Array.from({ length: m + 1 }, (_, i) => at(lerp(u0, u1, i / m), v)) };
}
// ---- cloth: base in shadow colour, the lit cloth cut out of it (moved toward the light), folds, dirt. ds = list of closed paths that make ONE shape
// worn linen: one small tile of brush hairs, dust and pale rubs, laid over a cloth and fixed to it (at = a point that moves with it, ang = the way its threads run)
export function weave(k, at = [0, 0], ang = 0, seed = 1) {
  const id = uid("w"), z = clamp(k * 0.42, 60, 210), n = (v) => Math.round(v), A = (N, l, w, s0) => { let d = ""; for (let i = 0; i < N; i++) { const x = rnd(seed + i, s0) * z, y = rnd(seed + i, s0 + 1) * z, L = z * l * (0.4 + rnd(i, s0 + 2)), b = w * (0.5 + rnd(i, s0 + 3)), e = jit(i, s0 + 4) * L * 0.25; d += `M${n(x)} ${n(y)}q${f1(e + b)} ${n(L / 2)} ${f1(e)} ${n(L)}q${f1(-b)} ${n(-L / 2)} ${f1(-e)} ${n(-L)}Z`; } return d; };
  const df = `<pattern id="${id}" width="${n(z)}" height="${n(z)}" patternUnits="userSpaceOnUse" patternTransform="translate(${f1(at[0])} ${f1(at[1])}) rotate(${n(ang)})">${fill(A(15, 0.16, 1.5, 3), M.linenD, 0.5)}${fill(A(9, 0.02, 3, 13), M.linenD, 0.55)}${fill(A(8, 0.2, 2.2, 23), M.linenL, 0.6)}</pattern>`; return { def: df, fill: `url(#${id})` };
}
// a shape used several times (outline, base, light, clip) is written once
export const shape = (ds) => { const id = uid("s"), l = Array.isArray(ds) ? ds : [ds]; return { def: `<defs>${l.map((d, i) => `<path id="${id}_${i}" d="${d}"/>`).join("")}</defs>`, use: (attr) => `<g ${attr}>${l.map((_, i) => `<use href="#${id}_${i}"/>`).join("")}</g>`, clip: (inner) => `<clipPath id="${id}c">${l.map((_, i) => `<use href="#${id}_${i}"/>`).join("")}</clipPath><g clip-path="url(#${id}c)">${inner}</g>` }; };
export function clothUnion(ds, o) {
  const { k, lw = LW(k), light = [-0.1, -0.05], col = LB(), shade = M.linenS, inner = "", at, ang } = o, z = shape(ds), wv = k > 90 ? weave(k, at, ang, 3) : null;
  return z.def + (wv ? wv.def : "") + z.use(`fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"`) + z.use(`fill="${shade}"`) + z.clip(z.use(`fill="${col}" transform="translate(${f1(light[0] * k)} ${f1(light[1] * k)})"`) + (wv ? z.use(`fill="${wv.fill}"`) : "") + inner);
}
export function specks(pt, N, r, seed, col, a) { let d = ""; for (let i = 0; i < N; i++) { const p = pt(rnd(seed, i), rnd(seed + 5, i)), q = r * (0.4 + rnd(seed + 9, i)); if (p) d += `M${P([p[0] - q, p[1]])}q${f1(q)} ${f1(-q)} ${f1(q * 2)} 0q${f1(-q)} ${f1(q)} ${f1(-q * 2)} 0Z`; } return fill(d, col, a); }
// dry roots: each { at, ang (deg), len, w, n branches }. They creep a little with sway.
export function roots(list, o = {}) {
  const { sway = 0, col = M.root, colL = M.rootL, ink = true, seed = 1 } = o; let d = "", hi = "";
  list.forEach((r, i) => {
    const q = (h) => rnd(seed * 7 + i * 13.3, h), pts = [r.at]; let ang = r.ang, p = r.at; const N = 6;
    for (let j = 1; j <= N; j++) { ang += jit(seed + i * 3.1, j) * 30 + sway * 3.2 * j / N; p = add(p, [Math.cos(ang * D2R), Math.sin(ang * D2R)], r.len / N); pts.push(p); }
    d += curveRibbon(pts, (u) => r.w * (1 - u * 0.86)); hi += swell(lp(pts[1], pts[2], 0.2), pts[2], pts[3], r.w * 0.12);
    const B = r.n ?? 3; for (let b = 0; b < B; b++) { const j = 1 + Math.floor(q(b) * 4), s = (b + i) % 2 ? 1 : -1, a = Math.atan2(pts[j + 1][1] - pts[j][1], pts[j + 1][0] - pts[j][0]) / D2R + s * (28 + 34 * q(b + 9)) + sway * 4, L = r.len * (0.22 + 0.25 * q(b + 4)), e = add(pts[j], [Math.cos(a * D2R), Math.sin(a * D2R)], L); d += spike(pts[j], e, s * L * 0.12, r.w * (0.6 - j * 0.07)); }
  });
  const lw = o.lw ?? 2;
  return `<path d="${d}" fill="${col}"${ink ? ` stroke="${INK}" stroke-width="${f1(lw)}" stroke-linejoin="round" paint-order="stroke"` : ""}/>` + fill(hi, colL, 0.8);
}
export const curveRibbon = (pts, w) => { const p = ribbon(pts, w), n = p.length / 2; return curve(p.slice(0, n)) + curve(p.slice(n)).replace("M", "L") + "Z"; };
