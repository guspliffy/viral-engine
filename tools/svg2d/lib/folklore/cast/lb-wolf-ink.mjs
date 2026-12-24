// Count the brothers: the wolf's drawing tools (24 Dec 2026). Pure, no state but LB.uid(); screen px. Used by lb-wolf-*.mjs only.
//   path(P, closed)  curve through hand-typed points, [x, y, 1] = cut corner      sample(P, st)  smooth line -> more points      tube(C, w(s) -> half | [left, right], { tip, root })  -> outline points
//   solid(parts, { w, rim, rx, ry, rw })  parts [{ d, f, in }]: ONE ink round all of them, no line where they overlap (every joint is closed), `in` clipped to its part, rim = moon rim pushed (rx, ry) * w
//   line(P, w, col, { a, b, op })  a swelling line that thins at its ends      fill(d, col, op)      bone(p, q, k, L)  typed profile [[s along, off in hh, corner?]] laid on the bone p -> q
import * as LB from "../../legend-lb-look.mjs";
const { E } = LB;
export const D = Math.PI / 180, clamp = LB.clamp, lerp = LB.lerp, hash = LB.hash, mix = LB.mix;
export const l2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const span = (u, a, b) => clamp((u - a) / (b - a));
export const jit = (s, a = 1) => (hash(s) - 0.5) * 2 * a;
export const pol = (p, deg, r) => [p[0] + Math.cos(deg * D) * r, p[1] + Math.sin(deg * D) * r];
export const angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export const lw = (k) => Math.max(3.5, 0.02 * k);
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)], r1 = (v) => Math.round(v * 10) / 10;
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < last; i++) { const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * .34, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey; }
  return d + (closed ? "Z" : "");
}
export function sample(P, st = 4) {
  const N = P.length, out = []; if (N < 2) return P;
  const at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function tube(C, w, { tip = true, root = false } = {}) {
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const v = w(i / (N - 1)), h = Array.isArray(v) ? v : [v, v], s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h[0], C[i][1] - c * h[0]]); R.push([C[i][0] - s * h[1], C[i][1] + c * h[1]]); }
  const one = (v) => Array.isArray(v) ? (v[0] + v[1]) / 2 : v, cap = (p, an, h) => [-.75, 0, .75].map((v) => [p[0] + Math.cos(an + v) * h, p[1] + Math.sin(an + v) * h]), a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(C[N - 1], a, one(w(1))) : []), ...R.reverse(), ...(root ? cap(C[0], a0, one(w(0))) : [])];
}
export function line(P, w, col = E.ink, { a = .2, b = .2, op = 1, st = 3 } = {}) {
  const C = P.length > 2 ? sample(P, st) : [P[0], l2(P[0], P[1], .33), l2(P[0], P[1], .67), P[1]];
  return `<path d="${path(tube(C, (s) => w / 2 * Math.max(.08, Math.min(1, a > 0 ? .08 + s / a : 1, b > 0 ? .08 + (1 - s) / b : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${f1(op * 10) / 10}"` : ""}/>`;
}
export const fill = (d, f, op = 1) => `<path d="${Array.isArray(d) ? path(d) : d}" fill="${f}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export function solid(parts, { w = 7, rim, rx = 0, ry = -.75, rw = .7, ink = E.ink } = {}) {
  parts = parts.filter(Boolean); const ids = parts.map(() => LB.uid("w")); let s = "<defs>";
  parts.forEach((p, i) => { s += `<path id="${ids[i]}" d="${p.d}"/>`; if (p.in) s += `<clipPath id="${ids[i]}c"><use href="#${ids[i]}"/></clipPath>`; });
  s += "</defs>"; const all = ids.map((i) => `<use href="#${i}"/>`).join(""), g = (c, sw, x = "") => `<g fill="${c}" stroke="${c}" stroke-width="${f1(sw)}" stroke-linejoin="round"${x}>${all}</g>`;
  if (rim) s += g(rim, w * (1 + rw), ` transform="translate(${f1(rx * w)} ${f1(ry * w)})"`);
  s += g(ink, w * 1.7);
  parts.forEach((p, i) => { s += `<use href="#${ids[i]}" fill="${p.f}"/>` + (p.in ? `<g clip-path="url(#${ids[i]}c)">${p.in}</g>` : ""); });
  return s;
}
export function bone(p, q, k, L) { const a = angOf(p, q) * D, c = Math.cos(a), s = Math.sin(a), l = Math.hypot(q[0] - p[0], q[1] - p[1]); return L.map(([u, o, z]) => [p[0] + c * u * l - s * o * k, p[1] + s * u * l + c * o * k, z]); }
