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
// paths are written relative, in tenths of a px counted from the rounded absolute place: short, and nothing drifts
let QP = 10; export const grid = (q = 10) => { QP = q; };   // grid(2) = half pixels for things that never move; always set it back
const R10 = (v) => Math.round(v * QP), T10 = (v) => { const q = v / QP, t = String(q); return t.startsWith("0.") ? t.slice(1) : t.startsWith("-0.") ? "-" + t.slice(2) : t; };
const rel = () => { let x = 0, y = 0; return { abs: (p) => { x = R10(p[0]); y = R10(p[1]); return T10(x) + " " + T10(y); }, to: (...ps) => { let s = ""; for (const p of ps) for (const [v, o] of [[R10(p[0]), x], [R10(p[1]), y]]) { const t = T10(v - o); s += (s && t[0] !== "-" ? " " : "") + t; } const e = ps[ps.length - 1]; x = R10(e[0]); y = R10(e[1]); return s; } }; };
export function curve(p, closed = false, ten = 1 / 6) {
  const N = p.length, g = (i) => (closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]), r = rel(); let d = "M" + r.abs(p[0]);
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += "c" + r.to([b[0] + (c[0] - a[0]) * ten, b[1] + (c[1] - a[1]) * ten], [c[0] - (e[0] - b[0]) * ten, c[1] - (e[1] - b[1]) * ten], c); }
  return d + (closed ? "Z" : "");
}
export const poly = (p, closed = true) => { const r = rel(); return "M" + r.abs(p[0]) + p.slice(1).map((q) => "l" + r.to(q)).join("") + (closed ? "Z" : ""); };
export const fill = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
export const line = (d, w, c = INK, a = 1) => (d && a > 0.01 && w > 0.05 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
// line() leaves the round caps to the group round it: every svg that goes OUT of these files passes through wrap()
export const wrap = (s) => (s ? `<g stroke-linecap="round" stroke-linejoin="round">${s}</g>` : "");
export const clip = (d, inner) => { if (!inner) return ""; const id = uid("c"); return `<clipPath id="${id}">${(Array.isArray(d) ? d : [d]).map((q) => `<path d="${q}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${inner}</g>`; };
export const rim = (d, [dx, dy], col, a = 1) => (a > 0.01 ? `<path transform="translate(${f1(dx)} ${f1(dy)})" fill-rule="evenodd" d="M-4000-4000H6000V7000H-4000Z${d}" fill="${col}" opacity="${f1(a * 10) / 10}"/>` : "");
export const ink = (d, w, seed = 1) => GB.ink(d, w, seed, 0.9);
// one outline used again and again: its clip, its fill, its ink
export function form(d) { const id = uid("p"); return { id, defs: `<clipPath id="${id}c"><path id="${id}" d="${d}"/></clipPath>`, fill: (c, a = 1) => `<use href="#${id}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ""}/>`, clip: (inner) => (inner ? `<g clip-path="url(#${id}c)">${inner}</g>` : ""), rim: (r) => rim(d, r.d, r.col, r.a), ink: (w, seed = 1, c = INK) => `<use href="#${id}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round"/><use href="#${id}" fill="none" stroke="${c}" stroke-width="${f1(w * 1.8)}" stroke-dasharray="${Array.from({ length: 6 }, (_, i) => Math.round(7 + rnd(seed, i) * 30)).join(" ")}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>` }; }
export function shape(d, o = {}) { const F = form(d); return F.defs + F.fill(o.col) + F.clip((o.inner ?? "") + (o.rims ?? []).map(F.rim).join("")) + (o.w === 0 ? "" : F.ink(o.w ?? 5, o.seed ?? 1)); }
// many outlines -> one silhouette: ink under all, colour over all, then the inner marks clipped to the union
// rim: { d, col, a } one edge light round the whole silhouette
export function union(ds, o = {}) {
  const w = (o.w ?? 5) * 2, id = uid("u"), D = ds.join(""), u = (at) => `<use href="#${id}" ${at}/>`, R = o.rim;
  return `<clipPath id="${id}c"><path id="${id}" d="${D}"/></clipPath>` + (w ? u(`fill="${INK}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"`) : "") + (R ? u(`fill="${mix(o.col, R.col, clamp(R.a))}"`) + `<g clip-path="url(#${id}c)">` + u(`transform="translate(${f1(R.d[0])} ${f1(R.d[1])})" fill="${o.col}"`) + "</g>" : u(`fill="${o.col}"`)) + (o.inner ? `<g clip-path="url(#${id}c)">${R ? `<g transform="translate(${f1(R.d[0])} ${f1(R.d[1])})">${o.inner}</g>` : o.inner}</g>` : "");
}
// many small round specks in one path per size: list of [x, y, r]
export function specks(list, col, a = 1) { const G = {}; for (const [x, y, r] of list) { const k = Math.max(1, Math.round(r * 2)); (G[k] ??= []).push(`M${f1(x)} ${f1(y)}h.1`); } return Object.entries(G).map(([k, v]) => `<path d="${v.join("")}" stroke="${col}" stroke-width="${k}"${a < 1 ? ` opacity="${a}"` : ""}/>`).join(""); }
// draw once, use again: [first, again]
export const twice = (svg) => { const id = uid("t"); return [`<g id="${id}">${svg}</g>`, `<use href="#${id}"/>`]; };
export function spl(pts) {
  const n = pts.length - 1, g = (i) => pts[clamp(i, 0, n)];
  return (u) => { const q = clamp(u) * n, i = Math.min(n - 1, Math.floor(q)), v = q - i, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * v + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * v * v + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v ** 3)); };
}
export const wid = (w, u) => { const q = clamp(u) * (w.length - 1), i = Math.min(w.length - 2, Math.floor(q)); return lerp(w[i], w[i + 1], q - i); };
export const nrm = (pts) => pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
export function taperPts(pts, w) { const N = nrm(pts), n = pts.length - 1; return pts.map((p, i) => add(p, N[i], wid(w, i / n))).concat(pts.map((p, i) => add(p, N[i], -wid(w, i / n))).reverse()); }
export const taper = (pts, w) => curve(taperPts(pts, w), true);
export function hull(p) { const q = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = (l) => { const r = []; for (const z of l) { while (r.length > 1 && x(r[r.length - 2], r[r.length - 1], z) <= 0) r.pop(); r.push(z); } r.pop(); return r; }; return [...h(q), ...h(q.reverse())]; }
// n points spread evenly along a closed outline (a hull has them bunched at the corners)
export function even(p, n) { const c = [...p, p[0]], S = [0]; for (let i = 1; i < c.length; i++) S.push(S[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); let j = 0; return Array.from({ length: n }, (_, i) => { const s = S[S.length - 1] * i / n; while (S[j + 1] < s) j++; return lp(c[j], c[j + 1], (s - S[j]) / ((S[j + 1] - S[j]) || 1)); }); }
// every part of a union must turn the same way round, or two overlapping parts cancel out
export const turnOne = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; } return a < 0 ? p.slice().reverse() : p; };
