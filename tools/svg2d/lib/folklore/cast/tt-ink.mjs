// Teke Teke: drawing tools of the monster files (tt-teke, tt-sheet, tt-half). A1, 22 Dec 2026. Curves, tubes, one shared silhouette ink, torn edges, frost. Same ways as re-hands.mjs.
//   path(P, closed) curve through points ([x, y, 1] = cut corner) · poly · sample · tube(C, w(s), { tip, root }) points · line(P, w, col, { a, b, op }) tapered stroke
//   solid(parts, { w, rim, rx, ry, rw }) -> svg: parts [{ d, f, in }] get ONE outline (ink under all fills) and, with rim, a thin ice edge that peeks out over it; `in` = svg clipped to that part
//   torn(P0, P1, n, amp, seed) jagged cloth edge · needles(P, k, seed, { n, len }) frost spikes standing on a line · tuft(x, y, k, seed) star of frost on the ground · icicle(x, y, len, w) · crackPts(x, y, ang, len, seed) branching crack
import * as TT from "../../legend-tt-look.mjs";
const { M, E, hash, lerp, clamp } = TT;
export const D = Math.PI / 180;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)], r1 = (v) => Math.round(v * 10) / 10, g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`;
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    if (a[2] && b[2]) d += "l" + (g(ex - cx) + g(ey - cy)).trimStart();
    else d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart();
    cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export const poly = (P, closed = true) => { let cx = +f1(P[0][0]), cy = +f1(P[0][1]), d = `M${cx} ${cy}l`; for (let i = 1; i < P.length; i++) { const x = Math.round(P[i][0] * 10) / 10, y = Math.round(P[i][1] * 10) / 10, a = f1(x - cx), b = f1(y - cy); d += (i > 1 && a[0] !== "-" ? " " : "") + a + (b[0] === "-" ? b : " " + b); cx = x; cy = y; } return d + (closed ? "Z" : ""); };
export function sample(P, st = 4) {
  const N = P.length, out = [], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function tube(C, w, { tip = true, root = false } = {}) {
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const v = w(i / (N - 1)), h = Array.isArray(v) ? v : [v, v], s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h[0], C[i][1] - c * h[0]]); R.push([C[i][0] - s * h[1], C[i][1] + c * h[1]]); }
  const one = (v) => Array.isArray(v) ? (v[0] + v[1]) / 2 : v, cap = (p, an, h) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h, p[1] + Math.sin(an + v) * h]), a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(C[N - 1], a, one(w(1))) : []), ...R.reverse(), ...(root ? cap(C[0], a0, one(w(0))) : [])];
}
export function line(P, w, col = E.ink, { a = 0.2, b = 0.2, op = 1, st = 3 } = {}) {
  const C = P.length > 2 ? sample(P, st) : [P[0], l2(P[0], P[1], .33), l2(P[0], P[1], .67), P[1]];
  return `<path d="${path(tube(C, (s) => w / 2 * Math.max(.08, Math.min(1, a > 0 ? .08 + s / a : 1, b > 0 ? .08 + (1 - s) / b : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
export const fill = (d, f, op = 1) => `<path d="${d}" fill="${f}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
export const lw = (k) => Math.max(3.5, 0.02 * k);
export function solid(parts, { w = 7, rim, rx = 0, ry = -0.75, rw = 0.7, op = 1 } = {}) {
  parts = parts.filter(Boolean); const ids = parts.map(() => TT.uid("s")); let s = "<defs>";
  parts.forEach((p, i) => { s += `<path id="${ids[i]}" d="${p.d}"/>`; if (p.in) s += `<clipPath id="${ids[i]}c"><use href="#${ids[i]}"/></clipPath>`; });
  s += "</defs>"; const all = ids.map((i) => `<use href="#${i}"/>`).join(""), g = (c, sw, x = "") => `<g fill="${c}" stroke="${c}" stroke-width="${f1(sw)}" stroke-linejoin="round" stroke-linecap="round"${x}>${all}</g>`;
  if (rim) s += g(rim, w * (1 + rw), ` transform="translate(${f1(rx * w)} ${f1(ry * w)})"`);
  s += g(E.ink, w * 1.7);
  parts.forEach((p, i) => { s += `<use href="#${ids[i]}" fill="${p.f}"/>` + (p.in ? `<g clip-path="url(#${ids[i]}c)">${p.in}</g>` : ""); });
  return op < 1 ? `<g opacity="${op}">${s}</g>` : s;
}
export function torn(a, b, n, amp, seed) {      // from a to b, teeth to the LEFT of the way (screen: rotate -90)
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, out = [[a[0], a[1], 1]];
  for (let i = 1; i < n * 2; i++) { const u = (i + jit(seed + i, .28)) / (n * 2), h = (i % 2 ? .55 + .45 * hash(seed + i * 7) : -.12 * hash(seed + i * 3)) * amp; out.push([a[0] + dx * u + nx * h, a[1] + dy * u + ny * h, 1]); }
  out.push([b[0], b[1], 1]); return out;
}
export function needles(P, k, seed = 1, { n = 14, len = .06, up = [0, -1], col, op = 1 } = {}) {
  let d = ""; const N = P.length - 1;
  for (let i = 0; i < n; i++) { const u = hash(seed + i * 3.1) * N, j = Math.min(N - 1, Math.floor(u)), p = l2(P[j], P[j + 1], u - j), h = len * k * (.35 + .65 * hash(seed + i * 5.7)), a = Math.atan2(up[1], up[0]) + jit(seed + i * 2.3, .8), b = h * .14;
    d += poly([[p[0] - Math.sin(a) * b, p[1] + Math.cos(a) * b], [p[0] + Math.cos(a) * h, p[1] + Math.sin(a) * h], [p[0] + Math.sin(a) * b, p[1] - Math.cos(a) * b]]); }
  return fill(d, col ?? M.frost, op);
}
export function tuft(x, y, k, seed = 1, s = 1) {   // ice grass where something touches the ground
  let d = "", e = ""; for (let i = 0; i < 9; i++) { const a = -90 + (i - 4) * 19 + jit(seed + i, 7), h = k * .13 * s * (.5 + .5 * hash(seed + i * 4)) * (1 - Math.abs(i - 4) * .09), b = h * .09, c = Math.cos(a * D), q = Math.sin(a * D); (i % 2 ? (d += poly([[x - q * b + (i - 4) * k * .012 * s, y + c * b], [x + c * h * 1.25 + (i - 4) * k * .012 * s, y + q * h], [x + q * b + (i - 4) * k * .012 * s, y - c * b]])) : (e += poly([[x - q * b + (i - 4) * k * .012 * s, y + c * b], [x + c * h * 1.25 + (i - 4) * k * .012 * s, y + q * h], [x + q * b + (i - 4) * k * .012 * s, y - c * b]]))); }
  return fill(d, M.ice, .85) + fill(e, M.frostL);
}
export const icicle = (x, y, len, w, lean = 0) => poly([[x, y - w * 3.5], [x + w, y + w], [x + w * .5 + lean * .4, y + len * .45], [x + lean, y + len], [x - w * .55 + lean * .4, y + len * .4], [x - w, y]]);
export function crackPts(x, y, ang, len, seed, depth = 1) {   // [[p, p, ...], ...] main line first
  const n = 4, A = [[x, y]], out = [A]; let a = ang;
  for (let i = 0; i < n; i++) { a += jit(seed + i * 1.7, 38); const q = A[A.length - 1], s = len / n * (.7 + .6 * hash(seed + i * 9)); A.push([q[0] + Math.cos(a * D) * s, q[1] + Math.sin(a * D) * s]); if (depth && i < 3) out.push(...crackPts(q[0], q[1], a + (hash(seed + i) < .5 ? -1 : 1) * (45 + 25 * hash(seed + i * 5)), len * .42, seed + 31 + i * 13, depth - 1)); }
  return out;
}
