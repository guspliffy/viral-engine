// Only in the mirror: THE SMALL THINGS (and the paint kit of the taxi). A4 (Opus 5.6), 23 Dec 2026. Colours = legend-bd-look.mjs, numbers = legend-bd-plan.mjs.
// WORK IN PROGRESS: see the USAGE block once it is here.
import * as BD from "./legend-bd-look.mjs";
const { M, E, hash, mix, lerp, clamp } = BD;
export const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, D = Math.PI / 180, jj = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const F = (d, f, a = 1, x = "") => (d && a > 0.004 ? `<path d="${d}" fill="${f}"${a < 1 ? ` opacity="${r2(a)}"` : ""}${x}/>` : "");
export const L = (d, c, w, a = 1, x = "") => (d && a > 0.004 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${r2(a)}"` : ""}${x}/>` : "");
export const C = (d, inner, x = "") => { if (!d || !inner) return ""; const id = BD.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${x}>${inner}</g>`; };
export const G = (tr, s) => (s ? `<g transform="${tr}">${s}</g>` : "");
export const sp = (pts, closed = true, ten = 0.5) => BD.smoothPath(pts, closed, ten).replace(/-?\d+\.\d+/g, (v) => r1(+v));
export const po = (pts, closed = true) => "M" + pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join("L") + (closed ? "Z" : "");
// ink that swells and thins
export const I = (d, w = 8, seed = 1, a = 1) => { if (!d) return ""; const id = BD.uid("i"), da = Array.from({ length: 4 }, (_, i) => r1(w * (12 + 30 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${BD.INK}" stroke-linejoin="round" stroke-linecap="round"${a < 1 ? ` opacity="${a}"` : ""}><g stroke-width="${r1(w * 0.86)}"><path id="${id}" d="${d}"/></g><use href="#${id}" stroke-width="${r1(w * 1.34)}" stroke-dasharray="${da}"/></g>`; };
// polygon with rounded corners: r one number or one per point
export function rp(pts, r = 20) {
  const N = pts.length; let d = "";
  for (let i = 0; i < N; i++) {
    const p = pts[i], a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], q = Array.isArray(r) ? r[i] : r, la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, ka = Math.min(q, la * 0.48) / la, kb = Math.min(q, lb * 0.48) / lb;
    d += `${i ? "L" : "M"}${r1(p[0] + (a[0] - p[0]) * ka)},${r1(p[1] + (a[1] - p[1]) * ka)}Q${r1(p[0])},${r1(p[1])} ${r1(p[0] + (b[0] - p[0]) * kb)},${r1(p[1] + (b[1] - p[1]) * kb)}`;
  }
  return d + "Z";
}
// the same as closed points (glass outlines for a clip)
export function rpPts(pts, r = 20, k = 5) {
  const N = pts.length, out = [];
  for (let i = 0; i < N; i++) {
    const p = pts[i], a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], q = Array.isArray(r) ? r[i] : r, la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, ka = Math.min(q, la * 0.48) / la, kb = Math.min(q, lb * 0.48) / lb, A = [p[0] + (a[0] - p[0]) * ka, p[1] + (a[1] - p[1]) * ka], B = [p[0] + (b[0] - p[0]) * kb, p[1] + (b[1] - p[1]) * kb];
    for (let j = 0; j <= k; j++) { const u = j / k, v = 1 - u; out.push([v * v * A[0] + 2 * v * u * p[0] + u * u * B[0], v * v * A[1] + 2 * v * u * p[1] + u * u * B[1]]); }
  }
  return out;
}
export const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const oval = (x, y, rx, ry, seed = 1, N = 12, j = 0.03, rot = 0) => { const c = Math.cos(rot * D), s = Math.sin(rot * D); return sp(Array.from({ length: N }, (_, i) => { const a = (i / N) * 2 * Math.PI, k = 1 + jj(seed + i * 1.7, j), u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k; return [x + u * c - v * s, y + u * s + v * c]; }), true, 1); };
// a painted form: base, hand-cut tones inside, swelling ink
export const T = (d, base, inside = "", w = 8, seed = 1) => F(d, base) + C(d, inside) + (w ? I(d, w, seed) : "");
// a brush stroke that swells: pts, widest px
export const stroke = (pts, w, c, a = 1, w1 = 0.6, seed = 1) => F(BD.taper(pts, 0.6, w1, w * 1.25, seed).replace(/-?\d+\.\d+/g, (v) => r1(+v)), c, a);
// light on the clear cover: a stroke with one clean and one torn edge, broken by the creases of the film
export function sheen(pts, w, seed = 1, a = 0.75, col = M.plastic) {
  const up = [], lo = [], n = pts.length - 1, N = Math.max(8, Math.round(n * 5)); let d = "";
  const P = (u) => { const q = Math.min(n - 1, Math.floor(u * n)), v = u * n - q; return [lerp(pts[q][0], pts[q + 1][0], v), lerp(pts[q][1], pts[q + 1][1], v)]; };
  const run = () => { if (up.length > 2) d += po(up.concat(lo.reverse())); up.length = 0; lo.length = 0; };
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = P(u), e = Math.sin(Math.PI * clamp(u * 1.02 + 0.01)) ** 0.6, h = hash(seed + i * 2.3); if (h < 0.1 && i > 2 && i < N - 2) { up.push(p); lo.push(p); run(); continue; }
    up.push([p[0], p[1] - w * 0.12 * e]); lo.push([p[0] + jj(seed + i, w * 0.3), p[1] + w * e * (0.18 + 0.95 * h * h + (h > 0.86 ? 0.5 : 0))]);
  }
  run(); return F(d, col, a);
}
// one pattern of paint dabs per frame (paper tooth): call texDefs once, then tex(d)
let TEX = "bdtex";
export const texDefs = () => { TEX = BD.uid("tex"); let a = "", b = ""; for (let i = 0; i < 34; i++) { const x = hash(i * 3.1) * 130, y = hash(i * 5.7 + 2) * 130, l = 3 + 9 * hash(i + 60), q = jj(i + 9, 0.5); const s = `M${r1(x)},${r1(y)}l${r1(l)},${r1(l * q)}`; if (i % 2) a += s; else b += s; } return `<pattern id="${TEX}" width="130" height="130" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">${L(a, "#04090c", 2.6, 0.3)}${L(b, "#cfeadf", 2, 0.13)}</pattern>`; };
export const tex = (d, a = 1) => F(d, `url(#${TEX})`, a);
export const teardrop = (x, y, r, l = 1.9) => `M${r1(x)},${r1(y - r * l)}Q${r1(x + r * 0.25)},${r1(y - r * 0.8)} ${r1(x + r * 0.9)},${r1(y)}Q${r1(x + r)},${r1(y + r)} ${r1(x)},${r1(y + r)}Q${r1(x - r)},${r1(y + r)} ${r1(x - r * 0.9)},${r1(y)}Q${r1(x - r * 0.25)},${r1(y - r * 0.8)} ${r1(x)},${r1(y - r * l)}Z`;
