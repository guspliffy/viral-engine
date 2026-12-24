// Clara's drawing marks (Nobody touches her neck): shared by clara-*.mjs, legend-gb-scarf.mjs, legend-gb-grip.mjs. Opus, 24 Dec 2026.
// USAGE: curve(pts, closed) smooth path | poly | fill(d, col, a) | line(d, w, col, a) | shape(d, { col, w, inner, rims }) = filled + clipped inner + rim light + swelling ink
//   spl(pts)(u) point on a spline | taper(pts, widths[]) ribbon outline | union(ds, { col, w, inner }) many outlines as ONE silhouette | rim(d, [dx, dy], col, a) crescent (inside a clip) | LW(k) the ink width
//   rims = [{ d: [dx, dy] px, col, a }]: the crescent lies on the side AWAY from d (d = [-9, 4] lights the right edge).
import * as GB from "../../legend-gb-look.mjs";
export const { M, E, INK, lerp, clamp, mix, uid } = GB;
export const f1 = (v) => Math.round(v * 10) / 10, P = (p) => `${f1(p[0])} ${f1(p[1])}`;
export const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const D2R = Math.PI / 180, LW = (k) => Math.max(3.5, k * 0.02);
export const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s], lp = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export function curve(p, closed = false, ten = 1 / 6) {
  const N = p.length, g = (i) => (closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]); let d = "M" + P(p[0]);
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${P([b[0] + (c[0] - a[0]) * ten, b[1] + (c[1] - a[1]) * ten])} ${P([c[0] - (e[0] - b[0]) * ten, c[1] - (e[1] - b[1]) * ten])} ${P(c)}`; }
  return d + (closed ? "Z" : "");
}
export const poly = (p, closed = true) => "M" + p.map(P).join("L") + (closed ? "Z" : "");
export const fill = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
export const line = (d, w, c = INK, a = 1) => (d && a > 0.01 && w > 0.05 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
export const clip = (d, inner) => { if (!inner) return ""; const id = uid("c"); return `<clipPath id="${id}">${(Array.isArray(d) ? d : [d]).map((q) => `<path d="${q}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${inner}</g>`; };
export const rim = (d, [dx, dy], col, a = 1) => (a > 0.01 ? `<path transform="translate(${f1(dx)} ${f1(dy)})" fill-rule="evenodd" d="M-4000-4000H6000V7000H-4000Z${d}" fill="${col}" opacity="${f1(a * 10) / 10}"/>` : "");
export const ink = (d, w, seed = 1) => GB.ink(d, w, seed, 0.9);
export function shape(d, o = {}) { return fill(d, o.col) + clip(d, (o.inner ?? "") + (o.rims ?? []).map((r) => rim(d, r.d, r.col, r.a)).join("")) + (o.w === 0 ? "" : ink(d, o.w ?? 5, o.seed ?? 1)); }
// many outlines -> one silhouette: ink under all, colour over all, then the inner marks clipped to the union
export function union(ds, o = {}) { const w = (o.w ?? 5) * 2; return (w ? `<path d="${ds.join("")}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>` : "") + ds.map((d) => fill(d, o.col)).join("") + clip(ds, o.inner ?? ""); }
export function spl(pts) {
  const n = pts.length - 1, g = (i) => pts[clamp(i, 0, n)];
  return (u) => { const q = clamp(u) * n, i = Math.min(n - 1, Math.floor(q)), v = q - i, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * v + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * v * v + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v ** 3)); };
}
export const wid = (w, u) => { const q = clamp(u) * (w.length - 1), i = Math.min(w.length - 2, Math.floor(q)); return lerp(w[i], w[i + 1], q - i); };
export const nrm = (pts) => pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
export function taperPts(pts, w) { const N = nrm(pts), n = pts.length - 1; return pts.map((p, i) => add(p, N[i], wid(w, i / n))).concat(pts.map((p, i) => add(p, N[i], -wid(w, i / n))).reverse()); }
export const taper = (pts, w) => curve(taperPts(pts, w), true);
