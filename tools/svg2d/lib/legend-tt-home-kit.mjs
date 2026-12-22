// Teke Teke, home: THE KIT (A4): pens, colours, wood, quilt, small loved things. Used by legend-tt-home-hall / -room / -under; scene writers read ONLY legend-tt-home.mjs.
// Every drawing function takes X = { s (scale of the group it is drawn in: line widths are divided by it), t } and returns svg. Colours: K (TT.palette, follows TT.mood).
import * as TT from "./legend-tt-look.mjs";
const { INK, E, mix, hash, lerp, clamp } = TT;
export { TT, INK, E, mix, hash, lerp, clamp };
export const K = TT.palette({
  wall: { room: "#98523a", hall: "#47417f", under: "#7a3428" }, wallL: { room: "#b8693c", hall: "#5a55a0", under: "#9a4630" }, wallLL: { room: "#d98b42", hall: "#7a78c4" }, wallD: { room: "#713635", hall: "#322e66" },
  wood: { room: "#74332d", hall: "#54354f", under: "#6a2a26" }, woodD: { room: "#4a1e2a", hall: "#341f3e", under: "#45182a" }, woodL: { room: "#9c4e35", hall: "#7c5270", under: "#b8502a" }, woodLL: { room: "#d08448", hall: "#a07ca4", under: "#e97a30" }, grain: { room: "#4a1e27", hall: "#271a40", under: "#3a1226" },
  floor: { room: "#8f4a32", hall: "#644263" }, floorL: { room: "#b4683c", hall: "#8a74b8" }, floorD: { room: "#67302c", hall: "#3f2b58" }, stone: { room: "#6f6a78", hall: "#4c5290" }, stoneD: { room: "#4d4858", hall: "#343868" }, stoneL: { room: "#9a93a0", hall: "#7f92d4" },
  mat: { room: "#bd7233", under: "#d2602b" }, matL: { room: "#d99848", under: "#ee8438" }, matD: { room: "#98562f", under: "#8c3426" }, matLine: { room: "#7f4229", under: "#8a2d1c" }, bord: { room: "#42203a", under: "#3c1428" }, bordP: { room: "#6d3c54", under: "#6e2834" },
  paper: { room: "#f2ae5e", hall: "#8a86c0" }, paperL: { room: "#ffd68a", hall: "#a9a8d8" }, paperD: { room: "#d98a4c" }, shade: { room: "#5a2a34" }, top: { room: "#ac5836" }, topL: { room: "#cf7c42" }, topD: { room: "#85402f" },
  qMar: { room: "#7c2640", under: "#7c2132" }, qOr: { room: "#d6782f", under: "#d2622a" }, qPur: { room: "#5c2c56", under: "#4e1f3c" }, qTan: { room: "#e2a550", under: "#e88f34" }, qVio: { room: "#46305c", under: "#5a2648" }, qRose: { room: "#a84a48", under: "#a53530" }, thread: { room: "#f0c682", under: "#f39a4a" }, motif: { room: "#eeb25e", under: "#ee8a3a" },
  glass: { hall: "#5a86dc", room: "#5a86dc" }, glassL: { hall: "#a8ccff", room: "#a8ccff" }, glassD: { hall: "#3556ac", room: "#3556ac" }, glassLL: { hall: "#d8eaff", room: "#d8eaff" }, iron: { room: "#4a4450", hall: "#33305c" }, ironL: { room: "#8f8894", hall: "#8f98d0" },
  cream: { room: "#ecd2a2", hall: "#a7a2cc" }, creamD: { room: "#bd9468", hall: "#77719f" }, tang: { room: "#ee7f23", under: "#f07a22" }, tangL: { room: "#ffac44" }, tangD: { room: "#b54c1e" }, leaf: { room: "#5b7038", hall: "#4a5a80" }, leafD: { room: "#37482e", hall: "#30406a" },
  teal: { room: "#7a6a3e", hall: "#4a5a8c" }, tealD: { room: "#4d4132", hall: "#2d3f6e" }, screen: { room: "#3a3438" }, screenL: { room: "#7a6a62" }, wool: { room: "#d9a23c", hall: "#8f82a0" }, woolD: { room: "#a06a2c", hall: "#625a88" }, red: { room: "#b8323a", hall: "#8c2c4e" },
});
export const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, j = (s, a = 1) => (hash(s) * 2 - 1) * a;
// ---------------------------------------------------------------- pens
export const P = (pts, close = true) => { let x = r1(pts[0][0]), y = r1(pts[0][1]), d = `M${x},${y}l`; for (let i = 1; i < pts.length; i++) { const nx = r1(pts[i][0]), ny = r1(pts[i][1]), dx = r1(nx - x), dy = r1(ny - y); d += (i > 1 && dx >= 0 ? " " : "") + dx + (dy < 0 ? "" : ",") + dy; x = nx; y = ny; } return d + (close ? "Z" : ""); };
export const S = (pts, close = true, ten = 0.5) => TT.smoothPath(pts, close, Math.min(ten, 0.54)).replace(/-?\d+\.\d+/g, (v) => r1(+v));
export const R = (x0, y0, x1, y1) => P([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
export const op = (a) => (a != null && a < 1 ? ` opacity="${r2(a)}"` : "");
export const fill = (d, f, a, blend) => (d && (a == null || a > 0.004) ? `<path d="${d}" fill="${f}"${op(a)}${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>` : "");
export const line = (X, d, c, w, a, dash) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r2(w / X.s)}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ""}${op(a)}/>` : "");
export const ink = (X, d, w = 5.5, seed = 1) => { if (!d) return ""; const id = TT.uid("k"), k = w / X.s, da = Array.from({ length: 4 }, (_, i) => r1(k * (14 + 34 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><g stroke-width="${r2(k * 0.88)}"><path id="${id}" d="${d}"/></g><use href="#${id}" stroke-width="${r2(k * 1.28)}" stroke-dasharray="${da}"/></g>`; };
export const clip = (d, inner, extra = "") => { if (!d || !inner) return ""; const id = TT.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${extra}>${inner}</g>`; };
export const oval = (x, y, rx, ry = rx) => `M${r1(x - rx)},${r1(y)}a${r1(rx)},${r1(ry)} 0 1 0 ${r1(2 * rx)},0a${r1(rx)},${r1(ry)} 0 1 0 ${r1(-2 * rx)},0Z`;
// a hand-cut blob (never a perfect circle)
export const blob = (x, y, rx, ry = rx, seed = 1, amp = 0.05, n = 11) => S(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, q = 1 + j(seed + i * 3.7, amp); return [x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]; }), true, 0.95);
export const linear = (X, x0, y0, x1, y1, stops) => { const id = TT.uid("g"); X.defs.s += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x0)}" y1="${r1(y0)}" x2="${r1(x1)}" y2="${r1(y1)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${r2(a)}"/>`).join("")}</linearGradient>`; return `url(#${id})`; };
export const radial = (X, x, y, rx, ry, stops) => { const id = TT.uid("g"); X.defs.s += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${r1(x)} ${r1(y)}) scale(${r1(rx)} ${r1(ry)})">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${r2(a)}"/>`).join("")}</radialGradient>`; return `url(#${id})`; };
// four corners TL TR BR BL -> f(u, v), u v in 0..1, true perspective
export function face(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, a1 = x1 - x2, a2 = x3 - x2, b1 = y1 - y2, b2 = y3 - y2, D = a1 * b2 - a2 * b1 || 1e-6, g = (sx * b2 - a2 * sy) / D, k = (a1 * sy - sx * b1) / D;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return (u, v) => { const z = g * u + k * v + 1; return [(a * u + b * v + x0) / z, (d * u + e * v + y0) / z]; };
}
// ---------------------------------------------------------------- wood: one squared piece, 4 corners TL TR BR BL; grain along the long side, a cut shadow side, a lit edge
export function wood(X, q, o = {}) {
  const f = face(q), wide = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), at = (a, b) => (wide ? f(b, a) : f(a, b)), sd = o.seed ?? 5, col = o.col ?? K.wood, dk = o.dark ?? K.woodD, lt = o.lit ?? K.woodL, sh = o.sh ?? 0.72;
  let g = ""; const n = o.n ?? 3; for (let i = 0; i < n; i++) { const a = 0.14 + 0.72 * (i + 0.2 + hash(sd + i * 3) * 0.6) / n; let b = 0.02 + 0.14 * hash(sd + i); while (b < 0.93) { const e = Math.min(0.98, b + 0.09 + 0.24 * hash(sd + b * 9 + i)); g += P([at(a, b), at(a + j(sd + b * 7, 0.05), (b + e) / 2), at(a + j(sd + e, 0.02), e)], false); b = e + 0.04 + 0.12 * hash(sd + b * 5); } }
  const lo = o.flip ? [at(0, 0), at(1 - sh, 0), at(1 - sh + 0.03, 0.5), at(1 - sh - 0.03, 1), at(0, 1)] : [at(sh, 0), at(1, 0), at(1, 1), at(sh - 0.03, 1), at(sh + 0.03, 0.5)], e = o.flip ? 0.93 : 0.07;
  return fill(P(q), col) + fill(P(lo), dk, 0.75) + line(X, g, o.grain ?? K.grain, 2.4, 0.75) + line(X, P([at(e, 0.01), at(e, 0.99)], false), lt, 3.2, 0.9) + (o.w === 0 ? "" : ink(X, P(q), o.w ?? 5.5, sd));
}
// boards lying side by side on a face f (0..1): n boards across u, running along v
export function boards(X, f, n, o = {}) {
  const sd = o.seed ?? 9, c = o.col ?? K.floor, l = o.lit ?? K.floorL, d = o.dark ?? K.floorD, T = ["", "", ""]; let gap = "", g = "", h = "";
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; T[Math.floor(hash(sd + i * 7.7) * 3)] += P([f(a, 0), f(b, 0), f(b, 1), f(a, 1)]); gap += P([f(a, 0), f(a, 1)], false);
    for (let q = 0; q < (o.gn ?? 2); q++) { const u = lerp(a, b, 0.25 + 0.5 * q + j(sd + i * 3 + q, 0.12)); let v = 0.03 + 0.2 * hash(sd + i + q * 5); while (v < 0.95) { const e = Math.min(1, v + 0.07 + 0.2 * hash(sd + v * 11 + i)), s = P([f(u, v), f(u + j(sd + v * 3, 0.12 / n), (v + e) / 2), f(u, e)], false); if (hash(sd + v * 5 + i) < 0.25) h += s; else g += s; v = e + 0.05 + 0.15 * hash(sd + v * 13); } }
    if (o.joints) for (let q = 0; q < 2; q++) { const v = (q + hash(sd + i * 5 + q)) / 2; gap += P([f(a, v), f(b, v)], false); } }
  return fill(P([f(0, 0), f(1, 0), f(1, 1), f(0, 1)]), c) + fill(T[1], mix(c, d, 0.35)) + fill(T[2], mix(c, l, 0.22)) + line(X, g, mix(c, K.grain, 0.55), 2.2, 0.8) + line(X, h, l, 2, 0.6) + line(X, gap, K.grain, o.gw ?? 3.6);
}
// straw mats on a floor face f(u, v): cols x rows of mats; weave as fine rows, dark cloth edges with a small pattern. o.vis (v from which rows are drawn)
export function mats(X, f, o = {}) {
  const nu = o.nu ?? 4, nv = o.nv ?? 3, V = o.vs ?? Array.from({ length: nv + 1 }, (_, i) => i / nv), U = o.us ?? Array.from({ length: nu + 1 }, (_, i) => i / nu); let s = fill(P([f(0, 0), f(1, 0), f(1, 1), f(0, 1)]), K.mat), T = "", D = "", rows = "", cols = "", hi = "";
  for (let a = 0; a < U.length - 1; a++) for (let b = 0; b < V.length - 1; b++) { const q = P([f(U[a], V[b]), f(U[a + 1], V[b]), f(U[a + 1], V[b + 1]), f(U[a], V[b + 1])]); const h = (a * 2 + b * 3) % 3; if (h === 1) T += q; else if (h === 2) D += q; }
  s += fill(T, mix(K.mat, K.matL, 0.35)) + fill(D, mix(K.mat, K.matD, 0.3));
  const m = o.rows ?? 64; for (let i = 1; i < m; i++) { const v = i / m, l = P([f(0, v), f(1, v)], false); if (i % 5 === 2) hi += l; else rows += l; }
  const c = o.cols ?? 60; for (let i = 1; i < c; i++) cols += P([f(i / c, 0), f(i / c, 1)], false);
  s += line(X, rows, K.matLine, 2.2 * (o.lw ?? 1), 0.62 * Math.min(1.4, o.lw ?? 1), `${r1(17 / X.s)} ${r1(5 / X.s)} ${r1(29 / X.s)} ${r1(6 / X.s)}`) + line(X, hi, K.matL, 2, 0.6, `${r1(40 / X.s)} ${r1(23 / X.s)}`) + line(X, cols, K.matLine, 1.7 * (o.lw ?? 1), 0.4 * (o.lw ?? 1));
  if (o.under) s += o.under;
  const w = o.bw ?? 0.02, wv = o.bv ?? w * 0.8; let B = "", bp = "", bi = ""; for (const u of U) { const q = [f(u - w / 2, 0), f(u + w / 2, 0), f(u + w / 2, 1), f(u - w / 2, 1)]; B += P(q); bi += P([q[0], q[3]], false) + P([q[1], q[2]], false); bp += P([f(u, 0), f(u, 1)], false); } for (const v of V) { const q = [f(0, v - wv / 2), f(1, v - wv / 2), f(1, v + wv / 2), f(0, v + wv / 2)]; B += P(q); bi += P([q[0], q[1]], false) + P([q[3], q[2]], false); bp += P([f(0, v), f(1, v)], false); }
  return s + fill(B, K.bord) + line(X, bi, INK, 2.6) + line(X, bp, K.bordP, 4, 0.9, `${r1(5 / X.s)} ${r1(12 / X.s)}`);
}
// ---------------------------------------------------------------- the patchwork quilt
const leafQ = (c, x, y, a, l, w) => { const tx = x + Math.cos(a) * l, ty = y + Math.sin(a) * l, mx = (x + tx) / 2, my = (y + ty) / 2, nx = -Math.sin(a) * w, ny = Math.cos(a) * w, p = [c(x, y), c(mx + nx, my + ny), c(tx, ty), c(mx - nx, my - ny)].map((q) => q.map(r1)); return `M${p[0]}Q${p[1]} ${p[2]}Q${p[3]} ${p[0]}`; };
export function motif(X, c, kind, col, sd = 1) {
  if (kind === 0) { let l = "", v = hash(sd) < 0.5 ? 1 : -1; const g = (u) => [0.5 + v * (u - 0.5) * 0.45, 0.92 - u * 0.62]; for (const [u, q] of [[0.15, 1], [0.32, -1], [0.5, 1], [0.68, -1], [0.85, 1]]) { const p = g(u); l += leafQ(c, p[0], p[1], -Math.PI / 2 + q * 0.95 + v * 0.3, 0.33, 0.15); } const e = g(1); l += leafQ(c, e[0], e[1], -Math.PI / 2 + v * 0.3, 0.27, 0.14); return fill(l, col) + line(X, P([c(...g(0)), c(...g(0.5)), c(...g(1))], false), col, 3.4); }
  if (kind === 1) { let l = ""; for (let i = 0; i < 4; i++) l += leafQ(c, 0.5, 0.5, i * Math.PI / 2 + 0.3, 0.36, 0.24); return fill(l, col) + fill(leafQ(c, 0.44, 0.5, 0, 0.12, 0.09), K.qMar); }
  if (kind === 2) { let l = ""; const n = 4; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if ((a + b) % 2) l += P([c(a / n, b / n), c((a + 1) / n, b / n), c((a + 1) / n, (b + 1) / n), c(a / n, (b + 1) / n)]); return fill(l, col); }
  if (kind === 3) { let l = ""; for (let i = 1; i < 6; i++) l += P([c(i / 6, 0.06), c(i / 6 + j(sd + i, 0.02), 0.5), c(i / 6, 0.94)], false); return line(X, l, col, 5, 0.85); }
  if (kind === 4) { let l = "", l2 = ""; for (const r of [0.2, 0.42, 0.64, 0.86]) { l += S(Array.from({ length: 9 }, (_, i) => { const a = -Math.PI + i * Math.PI / 8; return c(clamp(0.5 + Math.cos(a) * r, 0.02, 0.98), 1 + Math.sin(a) * r); }), false, 0.95); } return line(X, l, col, 7, 0.9) + l2; }
  if (kind === 5) { let l = ""; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const x = 0.2 + a * 0.3, y = 0.2 + b * 0.3; l += leafQ(c, x - 0.07, y, 0, 0.14, 0.1); } return fill(l, col); }
  return line(X, P([c(0.5, 0.1), c(0.9, 0.5), c(0.5, 0.9), c(0.1, 0.5)]) + P([c(0.5, 0.3), c(0.7, 0.5), c(0.5, 0.7), c(0.3, 0.5)]), col, 3.6, 0.9);
}
const CELL = [["qMar", 0, "qOr"], ["qTan", 5, "qRose"], ["qPur", 1, "motif"], ["qOr", 2, "qTan"], ["qVio", 4, "motif"], ["qRose", 6, "motif"], ["qMar", 1, "motif"], ["qTan", 3, "qOr"], ["qPur", 0, "motif"], ["qOr", 0, "qMar"], ["qVio", 5, "thread"], ["qMar", 2, "qTan"], ["qMar", 4, "motif"], ["qMar", 0, "motif"]];   // 0..13, o.cells picks them by number (row by row)
// map(u, v) in 0..1 -> screen; nu x nv patches; o.edge = the outline path (default round the map), o.shade [[u, w, a]...] dark folds, o.lit [[u, w]...] light folds
export function quilt(X, map, nu, nv, o = {}) {
  const sd = o.seed ?? 3, T = {}; let mo = "", st = "", sm = ""; const e = 3, U = o.us ?? ((a) => a / nu), V = o.vs ?? ((b) => b / nv);
  for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) {
    const u0 = U(a), u1 = U(a + 1), v0 = V(b), v1 = V(b + 1), c = (x, y) => map(lerp(u0, u1, x), lerp(v0, v1, y)), q = []; for (let i = 0; i < e; i++) q.push(c(i / e, 0)); for (let i = 0; i < e; i++) q.push(c(1, i / e)); for (let i = 0; i < e; i++) q.push(c(1 - i / e, 1)); for (let i = 0; i < e; i++) q.push(c(0, 1 - i / e));
    const k = o.cells ? CELL[o.cells[(a + b * nu) % o.cells.length]] : CELL[(a * 3 + b * 7 + sd + Math.floor(hash(a * 5 + b * 11 + sd) * 2)) % CELL.length]; T[k[0]] = (T[k[0]] ?? "") + P(q); mo += motif(X, c, k[1], K[k[2]], sd + a * 3 + b);
    st += P([c(0.07, 0.07), c(0.93, 0.07), c(0.93, 0.93), c(0.07, 0.93)]); sm += P([c(0, 0), c(0.5, 0), c(1, 0)], false) + P([c(0, 0), c(0, 0.5), c(0, 1)], false); }
  const band = (u, w) => { const L = [], Q = []; for (let i = 0; i <= 5; i++) { const v = i / 5, m = Math.sin(Math.PI * (0.15 + v * 0.7)); L.push(map(clamp(u - w * m + j(u * 9 + i, w * 0.2)), v)); Q.push(map(clamp(u + w * 0.6 * m), v)); } return S(L.concat(Q.reverse()), true, 0.8); };
  const out = []; const n = o.res ?? 14; for (let i = 0; i <= n; i++) out.push(map(i / n, 0)); for (let i = 1; i <= 5; i++) out.push(map(1, i / 5)); for (let i = 1; i <= n; i++) out.push(map(1 - i / n, 1)); for (let i = 1; i < 5; i++) out.push(map(0, 1 - i / 5)); const d = o.edge ?? P(out);
  return clip(d, Object.entries(T).map(([k, v]) => fill(v, K[k])).join("") + mo + line(X, sm, mix(K.qMar, INK, 0.6), 3.2, 0.9) + line(X, st, K.thread, 2.8, 0.8, `${r1(13 / X.s)} ${r1(9 / X.s)}`) + (o.lit ?? []).map(([u, w, a]) => fill(band(u, w), K.motif, a ?? 0.22)).join("") + (o.shade ?? []).map(([u, w, a]) => fill(band(u, w), "#6e4058", (a ?? 0.5) * 1.5, "multiply")).join("") + (o.over ?? "")) + ink(X, d, o.w ?? 6, sd);
}
// ---------------------------------------------------------------- small things
// a tangerine: x, y = its middle, k = its width in px, ang = how far it has rolled (degrees). The light stays, the stem and the pores turn. o.leaf
export function tangerine(X, { x, y, k = 90, ang = 0, leaf = false, shadow = true, seed = 1 }) {
  const r = k / 2, a = ang * Math.PI / 180, d = blob(x, y, r, r * 0.9, 4, 0.025, 10), at = (u, v) => { const c = Math.cos(a), s = Math.sin(a); return [x + (u * c - v * s) * r, y + (u * s + v * c) * r * 0.9]; };
  let po = ""; for (let i = 0; i < 11; i++) { const q = i * 2.4 + seed, m = 0.25 + 0.6 * hash(seed + i * 3), p = at(Math.cos(q) * m, Math.sin(q) * m); po += oval(p[0], p[1], r * 0.028, r * 0.022); }
  const st = at(0.1, -0.62), l1 = at(0.62, -1.12), star = []; for (let i = 0; i < 10; i++) { const m = i % 2 ? 0.07 : 0.2, q = i * Math.PI / 5; star.push(at(0.1 + Math.cos(q) * m, -0.62 + Math.sin(q) * m * 0.7)); }
  let s = shadow ? fill(blob(x + r * 0.16, y + r * 0.84, r * 1.02, r * 0.22, 7, 0.05), mix(K.topD, INK, 0.5), 0.55) : "";
  s += fill(d, K.tang) + clip(d, fill(S([[x - r * 1.1, y + r * 0.35], [x - r * 0.4, y + r * 0.62], [x + r * 0.35, y + r * 0.42], [x + r * 0.72, y - r * 0.3], [x + r * 1.2, y - r * 0.8], [x + r * 1.2, y + r * 1.2], [x - r * 1.1, y + r * 1.2]]), K.tangD, 0.8) + fill(blob(x - r * 0.36, y - r * 0.38, r * 0.3, r * 0.2, 3, 0.1), K.tangL) + fill(po, K.tangD, 0.8));
  if (leaf) { const m1 = at(0.62, -0.62), m2 = at(0.18, -1.12), dd = `M${st.map(r1)}Q${m1.map(r1)} ${at(1.15, -1.02).map(r1)}Q${m2.map(r1)} ${st.map(r1)}Z`; s += fill(dd, K.leaf) + line(X, P([st, at(0.6, -0.86), at(1, -1)], false), K.leafD, 2.4) + ink(X, dd, 3.6, seed); void l1; }
  return s + fill(P(star), K.leafD) + ink(X, d, k > 70 / X.s ? 5 : 4, seed + 3);
}
// four mittens in a row on a string: two pairs, the same pattern (Grandma knits for two)
export function mittens(X, x0, x1, y, k, t = 0) {
  const n = 4; let s = line(X, `M${r1(x0)},${r1(y)}Q${r1((x0 + x1) / 2)},${r1(y + k * 0.5)} ${r1(x1)},${r1(y)}`, K.cream, 3);
  for (let i = 0; i < n; i++) { const u = (i + 0.5 + (i % 2 ? -0.12 : 0.12)) / n, x = lerp(x0, x1, u), yy = y + k * 0.5 * 2 * u * (1 - u) * 1, m = i % 2 ? -1 : 1, sw = 0.03 * Math.sin(t * 1.1 + i), V = (a, b) => [x + (a * m + b * sw) * k, yy + b * k];
    const d = S([V(-0.3, 0), V(0.3, 0), V(0.32, 0.4), V(0.52, 0.42), V(0.6, 0.72), V(0.42, 0.84), V(0.34, 0.78), V(0.3, 1.1), V(0, 1.24), V(-0.34, 1.08), V(-0.36, 0.5)], true, 0.75);
    s += fill(d, K.wool) + clip(d, fill(P([V(0.1, -0.1), V(0.8, -0.1), V(0.8, 1.4), V(0, 1.4), V(0.16, 0.7)]), K.woolD, 0.6) + fill(P([V(-0.5, 0.5), V(-0.25, 0.62), V(0, 0.5), V(0.25, 0.62), V(0.5, 0.5), V(0.5, 0.62), V(0.25, 0.76), V(0, 0.64), V(-0.25, 0.76), V(-0.5, 0.64)]), K.cream) + line(X, P([V(-0.4, 0.12), V(0.4, 0.12)], false) + P([V(-0.4, 0.24), V(0.4, 0.24)], false), K.woolD, 3)) + ink(X, d, 4, i) + fill(R(x - k * 0.05, yy - k * 0.12, x + k * 0.05, yy + k * 0.1), K.woodL); }
  return s;
}
// the child's drawing: two girls under ONE red scarf, crayon on paper, held by two bits of tape. x, y = middle, w = width
export function drawing(X, x, y, w, rot = -3) {
  const h = w * 1.18, V = (u, v) => [x + u * w / 2, y + v * h / 2], p = P([V(-1, -0.98), V(1, -1), V(0.98, 0.99), V(-0.98, 1)]), c = mix(K.paperL, "#ffffff", 0.2), wd = w * X.s / 100;
  const girl = (u, hair, m) => { const f = blob(...V(u, -0.18), w * 0.13, w * 0.135, 3 + u, 0.05), b = P([V(u - 0.13, 0.12), V(u + 0.13, 0.12), V(u + 0.25, 0.66), V(u - 0.25, 0.66)]); return line(X, P([V(u - 0.09, 0.66), V(u - 0.1, 0.86)], false) + P([V(u + 0.09, 0.66), V(u + 0.1, 0.86)], false), K.wood, 3.4 * wd) + fill(b, K.qVio) + line(X, P([V(u - 0.16, 0.2), V(u - 0.08, 0.62), V(u, 0.2), V(u + 0.08, 0.62), V(u + 0.16, 0.3)], false), mix(K.qVio, INK, 0.4), 1.6 * wd) + fill(f, TT.M.skinL) + line(X, f, K.wood, 1.8 * wd) + hair + fill(oval(...V(u - 0.09, -0.16), w * 0.014) + oval(...V(u + 0.09, -0.16), w * 0.014), INK) + line(X, `M${V(u - 0.08, -0.04).map(r1)}Q${V(u, 0.05).map(r1)} ${V(u + 0.08, -0.04).map(r1)}`, K.red, 2.2 * wd) + (m ? "" : ""); };
  const cap = (u) => fill(S([V(u - 0.32, 0), V(u - 0.32, -0.34), V(u, -0.52), V(u + 0.32, -0.34), V(u + 0.32, 0), V(u + 0.22, -0.02), V(u + 0.22, -0.26), V(u - 0.22, -0.26), V(u - 0.22, -0.02)], true, 0.6), INK), pl = (u) => fill(S([V(u - 0.28, -0.12), V(u - 0.24, -0.4), V(u, -0.5), V(u + 0.24, -0.4), V(u + 0.28, -0.12), V(u + 0.18, -0.28), V(u, -0.34), V(u - 0.18, -0.28)], true, 0.6), INK) + line(X, P([V(u - 0.3, -0.1), V(u - 0.34, 0.24)], false) + P([V(u + 0.3, -0.1), V(u + 0.34, 0.24)], false), INK, 5 * wd);
  let fl = ""; for (let i = 0; i < 9; i++) fl += oval(...V(-0.85 + 1.7 * hash(i * 3), -0.88 + 0.3 * hash(i * 5)), w * 0.014);
  const s = fill(P([V(-0.95, -0.9), V(1.05, -0.92), V(1.04, 1.06), V(-0.92, 1.07)]), INK, 0.35) + fill(p, c) + fill(P([V(-0.98, 0.84), V(-0.3, 0.8), V(0.4, 0.86), V(0.98, 0.8), V(0.98, 0.99), V(-0.98, 1)]), mix(c, K.glassL, 0.5)) + fill(fl, K.glass) + girl(-0.36, cap(-0.36)) + girl(0.36, pl(0.36)) + line(X, `M${V(-0.56, 0.1).map(r1)}Q${V(0, 0.26).map(r1)} ${V(0.56, 0.1).map(r1)}`, K.red, 9 * wd) + line(X, P([V(-0.5, 0.14), V(-0.54, 0.44)], false), K.red, 7 * wd) + line(X, p, mix(K.wood, INK, 0.4), 3.4) + fill(P([V(-0.24, -1.1), V(0.2, -1.08), V(0.19, -0.9), V(-0.24, -0.92)]), K.cream, 0.85) + line(X, P([V(-0.24, -1.1), V(0.2, -1.08), V(0.19, -0.9), V(-0.24, -0.92)]), K.creamD, 2);
  return `<g transform="rotate(${rot} ${r1(x)} ${r1(y)})">${s}</g>`;
}
// a wall calendar: a cat on a cushion, below it a month of blank squares, one ringed in red. No letters. x0, y0 = top left, w wide
export function calendar(X, x0, y0, w) {
  const h = w * 1.62, V = (u, v) => [x0 + u * w, y0 + v * h], p = P([V(0, 0), V(1, 0), V(1.01, 1), V(0.99, 1.015), V(0.01, 1)]), c = mix(K.cream, K.paperL, 0.4); let sq = ""; for (let a = 0; a < 7; a++) for (let b = 0; b < 5; b++) if (!(b === 0 && a < 2) && !(b === 4 && a > 3)) { const [x, y] = V(0.1 + a * 0.117, 0.62 + b * 0.07); sq += R(x, y, x + w * 0.075, y + w * 0.07); }
  const cat = S([V(0.24, 0.49), V(0.22, 0.4), V(0.33, 0.32), V(0.36, 0.25), V(0.33, 0.14), V(0.4, 0.18), V(0.48, 0.18), V(0.56, 0.14), V(0.55, 0.26), V(0.62, 0.32), V(0.76, 0.38), V(0.78, 0.48), V(0.5, 0.505)], true, 0.75), [rx, ry] = V(0.1 + 4 * 0.117 + 0.037, 0.62 + 2 * 0.07 + 0.022);
  return fill(P([V(0.04, 0.03), V(1.06, 0.03), V(1.06, 1.05), V(0.05, 1.05)]), INK, 0.35) + fill(p, c) + fill(P([V(0.05, 0.05), V(0.95, 0.05), V(0.95, 0.55), V(0.05, 0.55)]), K.teal) + fill(P([V(0.05, 0.42), V(0.95, 0.4), V(0.95, 0.55), V(0.05, 0.55)]), K.tealD) + fill(blob(...V(0.5, 0.49), w * 0.36, w * 0.06, 5), K.wool) + fill(cat, K.cream) + clip(cat, fill(blob(...V(0.7, 0.4), w * 0.12, w * 0.1, 2) + blob(...V(0.36, 0.2), w * 0.07, w * 0.08, 8), K.qOr)) + line(X, cat, INK, 3) + fill(oval(...V(0.4, 0.235), w * 0.016) + oval(...V(0.5, 0.235), w * 0.016), INK) + line(X, P([V(0.43, 0.262), V(0.45, 0.272), V(0.47, 0.262)], false), INK, 2) + fill(sq, mix(K.creamD, K.wood, 0.25), 0.75) + line(X, blob(rx, ry, w * 0.075, w * 0.075, 6, 0.1), K.red, 3.2) + fill(P([V(-0.02, -0.02), V(1.02, -0.02), V(1.02, 0.035), V(-0.02, 0.035)]), K.wood) + ink(X, p, 4.6, 12);
}
// steam: two soft hand-drawn ribbons that rise. x, y = over the cup
export function steam(X, x, y, k, t) { let s = ""; for (let i = 0; i < 2; i++) { const L = [], a = [], T = t * 0.6 + i * 0.5, ph = T % 1; for (let q = 0; q <= 6; q++) { const v = q / 6, w = 0.05 + 0.09 * Math.sin(Math.PI * v), xx = x + (i ? 0.16 : -0.14) * k + Math.sin(v * 5 - t * 2 + i * 2) * 0.13 * k * v; L.push([xx - w * k, y - v * k * (1.1 + 0.2 * i)]); a.push([xx + w * k, y - v * k * (1.1 + 0.2 * i)]); } void ph; s += fill(S(L.concat(a.reverse()), true, 0.8), K.paperL, 0.2); } return s; }
export const grey = (X, d, i) => fill(d, ["#c9c9cf", "#a9a9b3", "#8b8b98", "#6d6d7c", "#efe9c8", "#7f9fd0", "#c98a50"][i]) + line(X, d, "#33333f", 3);
