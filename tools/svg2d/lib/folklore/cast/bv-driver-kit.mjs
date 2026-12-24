// The driver's painter's kit (bv-driver*.mjs only): tubes with a hand-cut shadow side, his way of moving. Usage: bv-driver.mjs header.
import * as BV from "../../legend-bv-look.mjs";
const { hash, clamp, lerp } = BV;
export const f1 = (v) => (Math.round(v * 10) / 10).toString();
// closed or open Catmull-Rom path, one decimal (light svg)
export function sp(p, closed = true, ten = 0.5) {
  const N = p.length, P = (i) => closed ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))]; let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2), q = ten / 3;
    d += `C${f1(b[0] + (c[0] - a[0]) * q)} ${f1(b[1] + (c[1] - a[1]) * q)} ${f1(c[0] - (e[0] - b[0]) * q)} ${f1(c[1] - (e[1] - b[1]) * q)} ${f1(c[0])} ${f1(c[1])}`; }
  return d + (closed ? "Z" : "");
}
// the strip between two open lines: its edges are exactly the lines sp(a) and sp(b), so ink on them never misses the paint
export const between = (a, b, ten = 0.8) => sp(a, false, ten) + "L" + sp(b.slice().reverse(), false, ten).slice(1) + "Z";
export const fill = (p, col, a = 1, ten = 1) => `<path d="${typeof p === "string" ? p : sp(p, true, ten)}" fill="${col}"${a < 1 ? ` opacity="${f1(a * 10) / 10}"` : ""}/>`;
// ink that swells and thins: one path, used twice
export function inkP(d, w, seed = 1, col = BV.INK, k = 1) {
  const id = BV.uid("k"), da = Array.from({ length: 6 }, (_, i) => f1((8 + hash(seed * 7 + i) * 34) * k)).join(" ");
  return `<g fill="none" stroke="${col}" stroke-linecap="round" stroke-linejoin="round"><path id="${id}" d="${d}" stroke-width="${f1(w)}"/><use href="#${id}" stroke-width="${f1(w * 1.75)}" stroke-dasharray="${da}"/></g>`;
}
// a stroke of the brush: a line that is thick in the middle or at the start and ends in a point. w0 -> w1, belly
export function brush(p, w0, w1, col, a = 1, belly = 0) {
  const N = p.length, L = [], R = [];
  p.forEach((q, i) => { const A = p[Math.max(0, i - 1)], B = p[Math.min(N - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, s = i / (N - 1), w = Math.max(0.15, (lerp(w0, w1, s) + belly * Math.sin(Math.PI * s)) / 2); L.push([q[0] - dy / l * w, q[1] + dx / l * w]); R.push([q[0] + dy / l * w, q[1] - dx / l * w]); });
  return `<path d="${sp(L.concat(R.reverse()), true, 0.9)}" fill="${col}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`;
}
// a tube along points c with half widths h[i]. side(v0, v1) gives the closed strip between two cross positions (-1 left edge .. 1 right edge; left = counter-clockwise of the direction on screen)
export function tube(c, h, light = [-0.6, -0.8]) {
  const N = c.length, nm = c.map((q, i) => { const A = c[Math.max(0, i - 1)], B = c[Math.min(N - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });   // nm = the left hand side when going along
  const at = (i, v) => [c[i][0] - nm[i][0] * h[i] * v, c[i][1] - nm[i][1] * h[i] * v];
  const q = nm.map((m) => m[0] * light[0] + m[1] * light[1]);   // > 0: the light is on the left edge (v = -1)
  return { N, c, h, nm, at, q, edge: (v, i0 = 0, i1 = N - 1) => { const o = []; for (let i = i0; i <= i1; i++) o.push(at(i, typeof v === "function" ? v(i) : v)); return o; } };
}
// HIS way: n small even steps, each move 55 % of its slot, no ease, no overshoot
export function step(u, n = 8) { const x = clamp(u) * n, i = Math.floor(x); return clamp((i + clamp((x - i) / 0.55)) / n); }
export function each(u, i, n = 4, lap = 0.35) { const d = 1 / (1 + (n - 1) * (1 - lap)), s = i * d * (1 - lap); return clamp((clamp(u) - s) / d); }
export const list = (v, n, d = 0) => Array.from({ length: n }, (_, i) => Array.isArray(v) ? v[i] ?? d : v ?? d);
