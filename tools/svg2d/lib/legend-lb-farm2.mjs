// Count the brothers (Lobizón): THE FARM KIT: the hand-cut parts legend-lb-farm.mjs and legend-lb-barn.mjs are built from. D, 24 Dec 2026. Scene writers use farm() / barn(), not this file.
// Everything is a pure function of its numbers; colours only from LB.M / LB.E; points [x, y] in screen px.
//   cut(pts, seed, amp, per) straight hand-cut polygon path | soft(pts, closed, ten) smooth path | fill(d, col, a, extra) | line(pts, w, seed, col, a) one tapered ink stroke | edge(d, w, seed) outline
//   strip(top, bot) -> S(x, v): a wall whose verticals stay vertical: top / bot = [[x, y], [x, y]] lines, v 0 top .. 1 bottom | hom([TL, TR, BR, BL]) -> (u, v) => [x, y] in true perspective
//   planks(map, us, o) | knot | claws(list, o) | tuft | straw | sky | moon | clouds | palm | treeline | earth | pebbles | fence | house | oven | wheel | trough | horse | hoop | bucket | wash | cross | mudWall
import * as LB from "./legend-lb-look.mjs";
const { M, E, hash, lerp, clamp, mix } = LB;
export const r1 = (v) => Math.round(v * 10) / 10;
const pt = (p) => `${r1(p[0] ?? p.x)},${r1(p[1] ?? p.y)}`;
export const poly = (pts, close = true) => "M" + pts.map(pt).join("L") + (close ? "Z" : "");
export const cut = (pts, seed = 1, amp = 3, per = 90) => poly(LB.wob(pts, seed, amp, per).map((p) => [p.x, p.y]));
export const soft = (pts, closed = true, ten = 0.95) => {
  const N = pts.length, P = (i) => (closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]); let d = `M${pt(pts[0])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2), k = ten / 6; d += `C${pt([b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k])} ${pt([c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k])} ${pt(c)}`; }
  return d + (closed ? "Z" : "");
};
export const fill = (d, col, a = 1, x = "") => `<path d="${d}" fill="${col}"${a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}${x}/>`;
export const MUL = ` style="mix-blend-mode:multiply"`, SCR = ` style="mix-blend-mode:screen"`;
export const edge = (d, w = 6, seed = 1, col = M.ink) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w * 1.7)}" stroke-dasharray="${[0, 1, 2, 3, 4, 5].map((i) => Math.round(30 + hash(seed * 7 + i) * 170)).join(" ")}" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`;
export function line(pts, w = 4, seed = 1, col = M.ink, a = 1) {      // swells in the middle, runs out to nothing
  const N = pts.length, L = [], R = [];
  for (let i = 0; i < N; i++) { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(N - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, s = i / (N - 1), h = (w / 2) * (0.18 + 0.82 * Math.sin(Math.PI * (0.08 + 0.84 * s))) * (0.75 + 0.5 * hash(seed + i * 3.3)); L.push([pts[i][0] - (dy / l) * h, pts[i][1] + (dx / l) * h]); R.unshift([pts[i][0] + (dy / l) * h, pts[i][1] - (dx / l) * h]); }
  return fill(soft(L.concat(R)), col, a);
}
export const clip = (d, body) => { const id = LB.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
const at = (L, x) => L[0][1] + ((L[1][1] - L[0][1]) * (x - L[0][0])) / (L[1][0] - L[0][0]);
export const strip = (top, bot) => (x, v) => [x, lerp(at(top, x), at(bot, x), v)];
export function hom([A, B, C, D]) {      // unit square -> quad, true perspective
  const dx1 = B[0] - C[0], dx2 = D[0] - C[0], dx3 = A[0] - B[0] + C[0] - D[0], dy1 = B[1] - C[1], dy2 = D[1] - C[1], dy3 = A[1] - B[1] + C[1] - D[1], det = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / det, h = (dx1 * dy3 - dx3 * dy1) / det;
  return (u, v) => { const w = g * u + h * v + 1; return [((B[0] - A[0] + g * B[0]) * u + (D[0] - A[0] + h * D[0]) * v + A[0]) / w, ((B[1] - A[1] + g * B[1]) * u + (D[1] - A[1] + h * D[1]) * v + A[1]) / w]; };
}
// ---------------------------------------------------------------- wood
export function knot(x, y, w, h, seed, col = M.woodDD, a = 0.8) {      // an eye in the wood, the grain flows round it
  let s = fill(soft([[x - w * 0.5, y + h * 0.05], [x - w * 0.2, y - h * 0.48], [x + w * 0.3, y - h * 0.38], [x + w * 0.5, y + h * 0.08], [x + w * 0.18, y + h * 0.5], [x - w * 0.28, y + h * 0.4]]), col, a);
  for (const k of [1.7, 2.5]) for (const g of [-1, 1]) s += line([[x + g * w * 0.08 * k, y - h * 0.78 * k], [x + g * w * 0.46 * k, y - h * 0.3 * k], [x + g * w * 0.5 * k, y + h * 0.22 * k], [x + g * w * 0.06 * k, y + h * 0.8 * k]], Math.max(2, w * 0.14), seed + k * 3 + g, col, a * 0.75);
  return s;
}
// planks between the columns us; map(u, v) -> px. o: seed, tones (per plank, cycled), light, dark, w (ink), grain (strokes per plank), knots [[plank, v, size]], nails [v], rag (px, uneven lower ends), v0, v1, bright (0..1 of the lit edge)
export function planks(map, us, o = {}) {
  const sd = o.seed ?? 1, T = o.tones ?? [M.wood, mix(M.wood, M.woodD, 0.35), mix(M.wood, M.woodL, 0.18), mix(M.wood, M.woodD, 0.55)], v0 = o.v0 ?? 0, v1 = o.v1 ?? 1, w = o.w ?? 5, L = o.light ?? M.woodL, D = o.dark ?? M.woodDD, G = o.grain ?? 3, vs = o.long ?? 4; let s = "", lines = "";
  for (let i = 0; i < us.length - 1; i++) {
    const a = us[i], b = us[i + 1], du = b - a, h = (k) => hash(sd * 13.7 + i * 5.31 + k), rag = (o.rag ?? 0) * (h(1) - 0.3), col = T[Math.floor(h(9) * 97 + i) % T.length];
    const P = (q, v) => map(a + du * q, lerp(v0, v1, v)), side = (q, sg) => Array.from({ length: vs + 1 }, (_, j) => { const p = P(q, j / vs); return [p[0] + sg * (h(20 + j + q * 9) - 0.5) * w * 0.9, p[1]]; });
    const l = side(0, 1), rr = side(1, 1), bl = l[vs], br = rr[vs]; bl[1] += rag; br[1] += rag * 0.4;
    s += fill(poly([...l, ...rr.slice().reverse()]), col);
    const wd = Math.abs(P(1, 0.5)[0] - P(0, 0.5)[0]);
    s += fill(poly([P(0.05, 0), P(0.05 + 0.1 * h(3), 0.3), P(0.07 + 0.12 * h(4), 0.62), P(0.05, 1), P(0, 1), P(0, 0)]), L, 0.5 * (o.bright ?? 1));
    s += fill(poly([P(1, 0), P(1, 1), P(0.9 - 0.06 * h(5), 1), P(0.86 + 0.06 * h(6), 0.55), P(0.91, 0.2), P(0.93, 0)]), M.woodD, 0.55);
    if (h(7) > 0.45) { const c = h(8) * 0.55; s += fill(soft([P(0.22, c), P(0.6, c + 0.04), P(0.74, c + 0.22), P(0.52, c + 0.42), P(0.26, c + 0.3)]), h(9) > 0.5 ? L : M.woodD, 0.2); }
    for (let g = 0; g < G; g++) { const q = 0.17 + (0.66 * (g + 0.3 + 0.5 * h(30 + g))) / G, c = h(40 + g) * 0.5, e = Math.min(1, c + 0.22 + 0.45 * h(50 + g)); s += line([P(q, c), P(q + 0.05 * (h(60 + g) - 0.5), lerp(c, e, 0.35)), P(q + 0.1 * (h(70 + g) - 0.5), lerp(c, e, 0.7)), P(q, e)], Math.min(7, Math.max(2, wd * 0.035)), sd + g + i * 7, g % 3 === 2 ? L : D, g % 3 === 2 ? 0.35 : 0.42); }
    if (i) lines += line([l[0], ...l.slice(1, -1), l[vs]].map((p) => [p[0], p[1]]), w * 1.5, sd + i, M.ink);
    for (const v of o.nails ?? []) for (const q of wd > 60 ? [0.25, 0.75] : [0.5]) { const p = P(q, v), z = Math.min(6, Math.max(2.4, wd * 0.035)); s += `<ellipse cx="${r1(p[0])}" cy="${r1(p[1])}" rx="${r1(z)}" ry="${r1(z * 0.85)}" fill="${M.ink}"/><path d="M${r1(p[0] - z * 0.7)},${r1(p[1] - z * 0.5)}q${r1(z * 0.6)},${r1(-z * 0.6)} ${r1(z * 1.2)},0" stroke="${M.ironL}" stroke-width="1.6" fill="none"/>`; }
  }
  for (const [i, v, z = 1] of o.knots ?? []) { const p = map(lerp(us[i], us[i + 1], 0.3 + 0.4 * hash(sd + i + v * 9)), lerp(v0, v1, v)), wd = Math.abs(map(us[i + 1], v)[0] - map(us[i], v)[0]); s += knot(p[0], p[1], wd * 0.2 * z, wd * 0.34 * z, sd + i); }
  return s + lines;
}
// a squared beam lying / standing: quad of 4 points, lit on its first edge (0-1), dark on the opposite one
export function beam(q, o = {}) {
  const [A, B, C, D] = q, sd = o.seed ?? 1, m = (u, v) => [lerp(lerp(A[0], B[0], u), lerp(D[0], C[0], u), v), lerp(lerp(A[1], B[1], u), lerp(D[1], C[1], u), v)], w = o.w ?? 6, c = o.col ?? M.wood, d = cut([A, B, C, D], sd, o.amp ?? 2.5, 80); let s = fill(d, c);
  s += clip(d, fill(poly([m(0, 0), m(1, 0), m(1, 0.16), m(0.7, 0.24), m(0.4, 0.15), m(0, 0.22)]), o.light ?? M.woodL, 0.75) + fill(poly([m(0, 1), m(1, 1), m(1, 0.74), m(0.62, 0.66), m(0.3, 0.75), m(0, 0.68)]), o.dark ?? M.woodD, 0.85)
    + [0, 1, 2, 3].slice(0, o.grain ?? 3).map((g) => { const a = hash(sd + g * 3) * 0.55, b = a + 0.25 + 0.2 * hash(sd + g), v = 0.28 + 0.15 * g; return line([m(a, v), m((a + b) / 2, v + 0.05), m(b, v)], 3.4, sd + g, M.woodDD, 0.7); }).join(""));
  return s + edge(d, w, sd);
}
// THREE CLAW MARKS: each { c: [[x, y] centre points], w: [[left, right] half widths at them] } hand typed, torn edges, fresh pale wood, splinters
export function claws(list, o = {}) {
  const w = o.w ?? 6; let s = "";
  list.forEach((q, i) => {
    const n0 = q.c.length; q = { ...q, c: [], w: [], spl: (q.spl ?? []).map(([j, ...r]) => [j * 2, ...r]), src: q }; for (let j = 0; j < n0; j++) { const a = q.src.c[j], wa = q.src.w[j]; q.c.push(a); q.w.push(wa); if (j < n0 - 1) { const b = q.src.c[j + 1], wb = q.src.w[j + 1], h = (k) => hash(i * 17 + j * 3.1 + k), u = 0.35 + 0.3 * h(1); q.c.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); q.w.push([lerp(wa[0], wb[0], u) * (0.72 + 0.42 * h(2)), lerp(wa[1], wb[1], u) * (0.72 + 0.42 * h(3)), (wa[2] ?? 0) * -0.6]); } }
    const n = q.c.length, L = q.c.map((c, j) => [c[0] - q.w[j][0], c[1] + (q.w[j][2] ?? 0)]), R = q.c.map((c, j) => [c[0] + q.w[j][1], c[1] - (q.w[j][2] ?? 0)]), out = poly([...L, ...R.slice().reverse()]);
    const inL = q.c.map((c, j) => [c[0] - q.w[j][0] * 0.62, c[1]]), inR = q.c.map((c, j) => [c[0] + q.w[j][1] * 0.8, c[1]]);
    // torn lips of dark wood round the wound
    s += fill(poly([...L.map((p, j) => [p[0] - (j % 2 ? 7 : 3) * w / 6, p[1] + 3]), ...R.map((p, j) => [p[0] + (j % 2 ? 3 : 7) * w / 6, p[1] + 2]).reverse()]), M.woodDD, 0.9) + fill(out, M.scarD);
    s += fill(poly([...inL, ...inR.reverse()]), M.scar) + fill(poly([...q.c.slice(1, n - 1).map((c, j) => [c[0] + q.w[j + 1][1] * 0.15, c[1]]), ...q.c.slice(1, n - 1).map((c, j) => [c[0] + q.w[j + 1][1] * (j % 2 ? 0.62 : 0.42), c[1]]).reverse()]), M.scarL);
    for (let g = 0; g < 13; g++) { const j = 1 + Math.floor(hash(i * 9 + g * 1.7) * (n - 3)), a = q.c[j], b = q.c[j + 1], f = (hash(g * 5 + i) - 0.5) * 1.1, wa = f < 0 ? q.w[j][0] : q.w[j][1], wb = f < 0 ? q.w[j + 1][0] : q.w[j + 1][1]; s += line([[a[0] + f * wa, a[1]], [lerp(a[0], b[0], 0.5) + f * Math.min(wa, wb), lerp(a[1], b[1], 0.5)], [b[0] + f * wb, b[1]]], w * 0.55, g + i * 11, M.scarD, 0.85); }
    s += edge(out, w, i + 3);
    for (const [j, sg, len, dy] of q.spl ?? []) { const E1 = sg < 0 ? L : R, p = E1[j], z = E1[Math.min(n - 1, j + 1)], e = [p[0] + sg * len * 0.5, p[1] + dy * 1.3], d = poly([p, e, [lerp(p[0], z[0], 0.42) - sg * 3, lerp(p[1], z[1], 0.42)]]); s += fill(d, M.scarL) + edge(d, w * 0.6, j + i); }
  });
  return s;
}
// ---------------------------------------------------------------- ground
export function blade(x, y, h, lean, w, col) { const X = x + lean * h; return `<path d="M${r1(x - w)},${r1(y)}Q${r1(x - w * 0.4 + lean * h * 0.25)},${r1(y - h * 0.62)} ${r1(X)},${r1(y - h)}Q${r1(x + w + lean * h * 0.35)},${r1(y - h * 0.5)} ${r1(x + w)},${r1(y)}Z" fill="${col}"/>`; }
// a tuft of dry grass: hand-fanned blades, some with seed heads; sways with t
export function tuft(x, y, h, o = {}) {
  const N = Math.round((o.n ?? 11) * 1.6), sd = o.seed ?? 1, sp = o.spread ?? 0.5, cols = (o.cols ?? [M.grassD, M.grass, M.grassL]).map((c, i) => mix(c, [M.strawDD, M.strawD, M.strawD][i % 3], 0.5)), t = o.t ?? 0; let a = "", b = "", d = "";
  const sway = (k) => 0.05 * Math.sin(t * 1.5 + sd + k * 0.7) + 0.025 * Math.sin(t * 2.7 + sd * 2 + k);
  for (let i = 0; i < N; i++) { const q = (i + 0.5) / N - 0.5, hh = h * (0.5 + 0.55 * hash(sd + i * 3.1)) * (1 - 0.7 * Math.abs(q)), le = q * sp * 2 + 0.16 * (hash(sd + i) - 0.5) * 2 + sway(i), X = x + q * h * 0.55, w = h * (0.009 + 0.011 * hash(sd + i * 7)); const s = blade(X, y + hash(sd + i * 5) * h * 0.05, hh, le, w, cols[i % cols.length]); if (i % 3) b += s; else a += s; }
  for (let i = 0; i < (o.ears ?? 0); i++) { const q = (i + 0.5) / o.ears - 0.5, H = h * (0.95 + 0.4 * hash(sd + i * 2.2)), le = q * sp * 1.7 + 0.1 + sway(i + 3), X0 = x + q * h * 0.3, tip = [X0 + le * H, y - H], c = o.ear ?? mix(M.grassL, M.straw, 0.4); d += `<path d="M${pt([X0, y])}Q${pt([X0 + le * H * 0.3, y - H * 0.6])} ${pt(tip)}" stroke="${c}" stroke-width="${r1(h * 0.014)}" fill="none"/>`; for (let j = 0; j < 7; j++) { const p = [lerp(tip[0], X0 + le * H * 0.62, j * 0.09), y - H + j * h * 0.045], g = j % 2 ? 1 : -1, z = h * 0.05; d += `<path d="M${pt(p)}q${r1(g * z * 0.7)},${r1(-z * 0.2)} ${r1(g * z * 0.62 + le * z)},${r1(-z * 1.15)}q${r1(-g * z * 0.6)},${r1(z * 0.2)} ${r1(-g * z * 0.62 - le * z)},${r1(z * 1.15)}Z" fill="${c}"/>`; } }
  return a + d + b;
}
// loose straw in a box [x0, y0, x1, y1]; more in the middle (heap 0..1)
export function straw(box, N, o = {}) {
  const sd = o.seed ?? 1, len = o.len ?? 70, w = o.w ?? 5, cols = o.cols ?? [M.strawD, M.straw, M.strawL, M.straw], an = o.an ?? 0.5; const g = cols.map(() => "");
  for (let i = 0; i < N; i++) {
    const h = (k) => hash(sd + i * 2.37 + k * 11.3), q = (h(1) + h(2)) / 2, u = o.even ? h(1) : q, x = lerp(box[0], box[2], u), y = lerp(box[1], box[3], h(3)), A = (h(4) - 0.5) * 2 * an + (h(5) > 0.8 ? 0.9 : 0), L = len * (0.45 + 0.75 * h(6)), dx = Math.cos(A) * L, dy = Math.sin(A) * L * (o.flat ?? 0.6), bow = (h(7) - 0.5) * L * 0.3, ww = w * (0.6 + 0.6 * h(8));
    g[i % cols.length] += `M${pt([x, y])}Q${pt([x + dx * 0.5 + bow * 0.3, y + dy * 0.5 - bow])} ${pt([x + dx, y + dy])}Q${pt([x + dx * 0.5 + bow * 0.3, y + dy * 0.5 - bow + ww * 1.5])} ${pt([x, y + ww])}Z`;
  }
  return cols.map((c, i) => (g[i] ? fill(g[i], c) : "")).join("");
}
// a heap / bed of straw: a hand-cut body with a ragged crown, two tones, strands; top = [[x, y] ...] left to right, bot = y of the ground
export function heap(top, bot, o = {}) {
  const sd = o.seed ?? 1, len = o.len ?? 60, rag = []; top.forEach((p, i) => { rag.push(p); const q = top[i + 1]; if (q) { const k = Math.max(1, Math.round((q[0] - p[0]) / (len * 0.55))); for (let j = 0; j < k; j++) { const u = (j + 0.5) / k, x = lerp(p[0], q[0], u), y = lerp(p[1], q[1], u), h = hash(sd + i * 7 + j); rag.push([x - 6, y + 4], [x + (h - 0.5) * len * 0.8, y - len * (0.15 + 0.4 * hash(sd + i * 3 + j * 5))], [x + 7, y + 5]); } } });
  const b = [[top[top.length - 1][0], bot], [top[0][0], bot]], d = poly([...rag, ...b]), low = top.map((p, i) => [p[0], lerp(p[1], bot, 0.42 + 0.16 * hash(sd + i))]), xs = [top[0][0], top[top.length - 1][0]], y0 = Math.min(...top.map((p) => p[1]));
  const cl = clip(d, fill(poly([...low, ...b]), M.strawD, 0.75) + straw([xs[0] - 20, y0 + len * 0.3, xs[1], bot], o.n ?? 90, { seed: sd + 3, len, w: o.sw ?? 5, an: 0.9, even: true, cols: [M.strawDD, M.strawD, M.straw, M.strawL, M.strawD, M.strawL] }));
  return fill(d, M.straw) + cl + (o.w === 0 ? "" : edge(poly(rag, false), o.w ?? 4, sd, M.strawDD)) + straw([xs[0], y0 + 6, xs[1], y0 + len * 1.1], o.loose ?? 12, { seed: sd + 9, len, w: o.sw ?? 5, an: 1.1 });
}
// red earth: base + long flat light / dark tongues + cracks; pts = the outline
export function earth(pts, o = {}) {
  const sd = o.seed ?? 1, d = o.hard ? poly(pts) : cut(pts, sd, 5, 160), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); let b = "";
  for (let i = 0; i < (o.n ?? 9); i++) { const v = Math.pow((i + 0.6) / (o.n ?? 9), 1.5), y = lerp(y0, y1, v), x = lerp(x0, x1, hash(sd + i * 3.7)), L = (x1 - x0) * (0.16 + 0.22 * hash(sd + i)) * (0.5 + v), h = (y1 - y0) * (0.016 + 0.05 * v); b += fill(soft([[x - L, y], [x - L * 0.4, y - h * 0.8], [x + L * 0.3, y - h * 0.4], [x + L, y - h * 0.1], [x + L * 0.5, y + h * 0.7], [x - L * 0.3, y + h * 0.5]]), i % 3 === 0 ? M.earthD : M.earthL, i % 3 === 0 ? 0.5 : 0.42); }
  for (let i = 0; i < (o.cracks ?? 6); i++) { const v = 0.15 + 0.8 * hash(sd + i * 9.1), y = lerp(y0, y1, v), x = lerp(x0, x1, hash(sd + i * 5.3)), L = 30 + 90 * v; b += line([[x, y], [x + L * 0.4, y + 5 * v], [x + L * 0.7, y - 3], [x + L, y + 6 * v]], 2 + 3 * v, sd + i, M.earthDD, 0.6); }
  return fill(d, M.earth) + clip(d, b);
}
export function pebbles(list, seed = 1) { return list.map(([x, y, z], i) => { const h = (k) => hash(seed + i * 3 + k), p = [[x - z, y], [x - z * 0.6, y - z * (0.5 + 0.2 * h(1))], [x + z * 0.2, y - z * (0.62 + 0.2 * h(2))], [x + z * 0.95, y - z * 0.18], [x + z * 0.6, y + z * 0.24], [x - z * 0.5, y + z * 0.26]]; return fill(soft(p.map((q) => [q[0] + z * 0.25, q[1] + z * 0.22])), M.earthDD, 0.55) + fill(soft(p), M.stone) + fill(soft([[x - z * 0.5, y - z * 0.32], [x + z * 0.15, y - z * 0.56], [x + z * 0.6, y - z * 0.22], [x, y - z * 0.18]]), M.pathL, 0.6) + edge(soft(p), Math.max(2, z * 0.13), i); }).join(""); }
// ---------------------------------------------------------------- sky
export function sky(y1, o = {}) {
  const id = LB.uid("s"), st = o.stops ?? [[0, M.night], [0.5, M.night2], [1, M.violet]]; let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${st.map(([a, c]) => `<stop offset="${a}" stop-color="${c}"/>`).join("")}</linearGradient><rect x="-60" y="-60" width="1200" height="${r1(y1 + 64)}" fill="url(#${id})"/>`;
  for (let i = 0; i < (o.stars ?? 0); i++) { const x = hash(i * 3.1 + 2) * 1080, y = Math.pow(hash(i * 5.7 + 1), 1.3) * y1 * 0.86, z = 1.6 + 2.6 * hash(i * 7.7), tw = 0.6 + 0.3 * Math.sin((o.t ?? 0) * (1 + hash(i)) + i); s += z > 3.5 ? `<path d="M${r1(x - z * 2)},${r1(y)}L${r1(x)},${r1(y - z * 0.5)}L${r1(x + z * 2)},${r1(y)}L${r1(x)},${r1(y + z * 0.5)}ZM${r1(x)},${r1(y - z * 2)}L${r1(x + z * 0.5)},${r1(y)}L${r1(x)},${r1(y + z * 2)}L${r1(x - z * 0.5)},${r1(y)}Z" fill="${M.star}" opacity="${r1(tw * 10) / 10}"/>` : `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(z * 0.7)}" fill="${M.star}" opacity="${r1(tw * 8) / 10}"/>`; }
  return s;
}
export function moon(x, y, r, a = 1) {
  const c = (k, sd, am) => soft(Array.from({ length: 14 }, (_, i) => { const an = (i / 14) * Math.PI * 2, q = r * k * (1 + (hash(sd + i) - 0.5) * am); return [x + Math.cos(an) * q, y + Math.sin(an) * q]; }));
  const d = c(1, 3, 0.022), sp = (dx, dy, w, h, o) => fill(soft([[x + (dx - w) * r, y + dy * r], [x + (dx - w * 0.3) * r, y + (dy - h) * r], [x + (dx + w) * r, y + (dy - h * 0.2) * r], [x + (dx + w * 0.4) * r, y + (dy + h) * r]]), M.moonD, o);
  return fill(c(1.62, 9, 0.05), M.moonDisc, 0.05 * a) + fill(c(1.27, 5, 0.03), M.moonDisc, 0.09 * a) + fill(d, M.moonDisc) + clip(d, fill(soft([[x + r * 0.25, y - r * 1.1], [x + r * 1.2, y - r * 0.6], [x + r * 1.2, y + r * 0.8], [x + r * 0.05, y + r * 1.1], [x + r * 0.62, y + r * 0.5], [x + r * 0.72, y - r * 0.25]]), M.moonD, 0.55) + sp(-0.32, -0.28, 0.2, 0.15, 0.6) + sp(-0.1, 0.3, 0.26, 0.17, 0.5) + sp(0.3, -0.02, 0.12, 0.1, 0.5) + sp(-0.55, 0.16, 0.1, 0.08, 0.5) + sp(0.1, -0.6, 0.13, 0.07, 0.4)) + edge(d, r * 0.03, 2, M.moonD);
}
// long flat hand-cut cloud bands: [x, y, half length, height]
export const clouds = (list, col = M.cloud, a = 0.7, seed = 1) => list.map(([x, y, L, h], i) => fill(soft([[x - L, y + h * 0.1], [x - L * 0.62, y - h * 0.34], [x - L * 0.36, y - h * 0.24], [x - L * 0.12, y - h * (0.8 + 0.3 * hash(seed + i))], [x + L * 0.2, y - h * 0.62], [x + L * 0.42, y - h * 0.3], [x + L * 0.7, y - h * 0.42], [x + L, y - h * 0.05], [x + L * 0.6, y + h * 0.22], [x + L * 0.1, y + h * 0.12], [x - L * 0.4, y + h * 0.3]]), col, a)).join("");
export function treeline(y, h, seed, col = M.hill, x0 = -20, x1 = 1100) { const p = [[x0, y + 6]]; for (let x = x0, i = 0; x < x1; i++) { const w = h * (1.2 + 2.6 * hash(seed + i)), q = h * (0.2 + 0.85 * hash(seed + i * 3.3)); p.push([x + w * 0.25, y - q * 0.8], [x + w * 0.55, y - q], [x + w * 0.85, y - q * 0.55]); x += w; } p.push([x1, y + 6]); return fill(soft(p), col); }
// a thin wind-bent palm: foot (x, y), height h; every frond a cut comb
export function palm(x, y, h, o = {}) {
  const sd = o.seed ?? 1, le = o.lean ?? 0.06, t = o.t ?? 0, c = o.col ?? M.palm, cD = o.dark ?? M.palmD, w = o.wide ?? 0.034, sw = Math.sin(t * 0.9 + sd) * 0.012, tx = x + (le + sw) * h, ty = y - h, T = (u) => [x + (le + sw) * h * u * u, y - h * u]; const L = [], R = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10, p = T(u), q = h * w * (0.62 - 0.26 * u + (i === 0 ? 0.35 : 0) + (i % 2 ? 0.05 : -0.03)); L.push([p[0] - q, p[1]]); R.unshift([p[0] + q, p[1]]); }
  let s = "", f = "", fr = ""; s += fill(soft(L.concat(R)), c) + fill(soft([...L.slice(1).map((p, i) => [p[0] + h * w * 0.5, p[1]]), ...R.slice(0, 10)]), cD, 0.8);
  if (h > 300) for (let i = 1; i < 14; i++) { const p = T(i / 14), q = h * w * 0.42; s += line([[p[0] - q, p[1] - 2], [p[0], p[1] + q * 0.35], [p[0] + q, p[1] - 3]], h * 0.007, i, cD, 0.9); }
  const F = [[-2.95, 0.34], [-2.5, 0.38], [-2.05, 0.35], [-1.62, 0.33], [-1.2, 0.36], [-0.72, 0.39], [-0.25, 0.36], [0.35, 0.28], [2.85, 0.27], [0.95, 0.2], [2.25, 0.21]];
  F.forEach(([an, l], i) => { const a = an + (hash(sd + i) - 0.5) * 0.24 + sw * 3 * Math.sin(t * 1.7 + i), Lh = h * l * (0.9 + 0.25 * hash(sd + i * 2)), N = 8, dr = 0.5 + 0.3 * hash(sd + i * 5), C = (u) => [tx + Math.cos(a) * Lh * u, ty + Math.sin(a) * Lh * u * 0.86 + dr * Lh * u * u * 0.62], up = [], dn = [];
    for (let j = 1; j <= N; j++) { const u = j / N, p = C(u), q = C(u - 0.09), wd = Lh * 0.15 * Math.sin(Math.PI * Math.min(1, u * 0.82 + 0.16)), dx = p[0] - q[0], dy = p[1] - q[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m; up.push([q[0] - nx * wd * 0.2, q[1] - ny * wd * 0.2], [p[0] - nx * wd, p[1] - ny * wd + wd * 0.25]); dn.push([q[0] + nx * wd * 0.22, q[1] + ny * wd * 0.22], [p[0] + nx * wd * 1.1, p[1] + ny * wd * 1.1 + wd * 0.35]); }
    f += fill(poly([[tx, ty], ...up, C(1.08), ...dn.reverse()]), i > 7 || i === 3 ? cD : c); if (h > 260) fr += line([C(0.05), C(0.4), C(0.72), C(1)], h * 0.008, i, cD, 0.8); });
  return s + f + fr + fill(soft([[tx - h * 0.022, ty], [tx, ty - h * 0.022], [tx + h * 0.024, ty + 2], [tx, ty + h * 0.03]]), cD);
}
// ---------------------------------------------------------------- the house. H(mx, my) -> px, metres along the front (0 = its left corner) and up (0 = ground). Door 1.55-2.5, window 4.1-5.3, second window 7-8.
export const HOUSE = { len: 9.2, wall: 2.55, ridge: 4.05, door: [1.55, 2.5, 2.05], win: [4.1, 5.3, 0.95, 1.95], win2: [7, 8.1, 0.95, 1.95] };
export function thatch(q, o = {}) {      // q = [eave left, eave right, ridge right, ridge left]; layers of straw, ragged eave
  const [A, B, C, D] = q, sd = o.seed ?? 1, m = (u, v) => [lerp(lerp(A[0], B[0], u), lerp(D[0], C[0], u), v), lerp(lerp(A[1], B[1], u), lerp(D[1], C[1], u), v) + Math.sin(u * Math.PI) * v * (o.sag ?? 10)], N = o.n ?? 26, px = o.fringe ?? 16; let s = "";
  const row = (v0, col, amp, sh) => { const p = []; for (let i = 0; i <= N * 4; i++) { const u = clamp((i + (i && i < N * 4 ? 0.8 * (hash(sd + i * 1.3 + v0) - 0.5) : 0)) / (N * 4)), a = m(u, v0); p.push([a[0], a[1] + (i % 2 ? amp * (0.12 + 0.75 * Math.pow(hash(sd + i + v0 * 31), 1.6)) : -amp * 0.25 * hash(sd + i))]); } return fill(poly([...p, m(1, Math.min(1, v0 + sh)), m(0.5, Math.min(1, v0 + sh)), m(0, Math.min(1, v0 + sh))]), col); };
  s += row(0, M.thatchD, px * 1.3, 0.4) + row(0.05, M.thatch, px, 1) + row(0.36, M.thatchD, px * 0.8, 0.09) + row(0.4, M.thatch, px * 0.8, 0.6) + row(0.68, M.thatchD, px * 0.7, 0.08) + row(0.715, M.thatch, px * 0.7, 0.3);
  const g = ["", "", ""]; for (let i = 0; i < (o.strokes ?? 110); i++) { const u = hash(sd + i * 1.9), v = hash(sd + i * 4.7) * 0.94, l = 0.07 + 0.13 * hash(sd + i), a = m(u, v), b = m(Math.min(1, u + 0.006 * (hash(i) - 0.5)), Math.min(1, v + l)), w = px * (0.09 + 0.14 * hash(i * 3 + sd)); g[i % 3] += `M${pt(a)}L${pt([b[0] - w, b[1]])}L${pt([b[0] + w, b[1]])}Z`; }
  s += fill(g[0], M.thatchL, 0.8) + fill(g[1], M.thatchD, 0.75) + fill(g[2], M.thatchL, 0.45);
  for (const v of [0.96, 0.8]) s += line([m(0.005, v), m(0.3, v - 0.012), m(0.65, v + 0.01), m(0.995, v)], px * 0.45, sd + v, M.beamD);
  for (let i = 0; i < 9; i++) { const u = 0.05 + i * 0.112, a = m(u, 0.78), b = m(u + 0.006, 1.0); s += line([a, [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2], b], px * 0.3, i, M.beamD); }
  const rim = Array.from({ length: 12 }, (_, i) => m(i / 11, 1)); return s + edge(poly([m(0, 0), ...rim, m(1, 0)], false), o.w ?? 5, sd);
}
export function mudWall(d, box, o = {}) {      // whitewash on mud brick: tones, a bare patch of bricks, cracks, the red splash of the rain at its foot
  const [x0, y0, x1, y1] = box, sd = o.seed ?? 1, W = x1 - x0, Hh = y1 - y0; let b = LB.patches(box, [M.wallL, M.wallD, M.wallL], sd, 4, 0.22);
  for (const [px, py, z] of o.bare ?? []) { const p = [[px - z, py - z * 0.1], [px - z * 0.5, py - z * 0.52], [px + z * 0.25, py - z * 0.42], [px + z * 0.95, py - z * 0.14], [px + z * 0.7, py + z * 0.38], [px - z * 0.1, py + z * 0.5], [px - z * 0.72, py + z * 0.3]], q = soft(p, true, 0.6); let br = ""; for (let r = -2; r < 3; r++) for (let c = -3; c < 3; c++) { const bx = px + (c + (r % 2 ? 0.5 : 0)) * z * 0.42, by = py + r * z * 0.24; br += fill(cut([[bx, by], [bx + z * 0.38, by + 1], [bx + z * 0.38, by + z * 0.19], [bx, by + z * 0.18]], r * 7 + c + sd, 1.6, 30), hash(r * 5 + c + sd) > 0.5 ? M.clay : mix(M.clay, M.clayD, 0.4)); } b += fill(q, M.clayD) + clip(q, br) + edge(q, Math.max(2, z * 0.035), sd) + line(p.slice(3, 7).map((k) => [k[0] - 4, k[1] - 5]), z * 0.05, 2, M.wallL); }
  const st = [[x0 - 5, y1 + 8]]; for (let i = 0; i <= 14; i++) st.push([lerp(x0, x1, i / 14), y1 - Hh * (o.splash ?? 0.1) * (0.5 + 0.8 * hash(sd + i * 3))]); st.push([x1 + 5, y1 + 8]); b += fill(soft(st), M.earth, 0.5) + fill(soft(st.map((p, i) => (i && i < st.length - 1 ? [p[0], lerp(p[1], y1, 0.5)] : p))), M.earthD, 0.55);
  for (const c of o.cracks ?? []) b += line(c, o.cw ?? 4, c[0][0], M.crack);
  return fill(d, M.wall) + clip(d, b + (o.extra ?? ""));
}
// o: lit 0..1 (lamp in the window), behindBars (svg between lamp light and bars), seed, bare, noWin2, px (px per metre, for line widths), roof ([eave left, eave right, ridge right, ridge left] px for a slanted view), x1 (cut the drawing at this metre)
export function house(H, o = {}) {
  const px = o.px ?? 60, w = Math.max(2.6, px * 0.045), h = HOUSE, X1 = o.x1 ?? h.len, lit = o.lit ?? 0, Q = (x0, y0, x1, y1) => [H(x0, y1), H(x1, y1), H(x1, y0), H(x0, y0)], bx = (q) => [Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[0])), Math.max(...q.map((p) => p[1]))]; let s = "";
  const wq = Q(0, 0, X1, h.wall + 0.1), wd = cut(wq, 4, px * 0.018, px * 1.2);
  s += mudWall(wd, bx(wq), { seed: o.seed ?? 5, splash: 0.12, cw: px * 0.035, bare: (o.bare ?? [[3.25, 0.62, 0.42], [6.2, 1.9, 0.3], [0.42, 1.8, 0.26]]).filter((b) => b[0] < X1).map(([a, b, c]) => [...H(a, b), c * px]), cracks: [[[2.75, 2.4], [2.85, 2.0], [2.72, 1.75], [2.86, 1.4]], [[5.6, 0.2], [5.7, 0.6], [5.58, 0.85]], [[0.9, 2.45], [0.82, 2.2], [0.95, 1.95]]].filter((c) => c[0][0] < X1).map((c) => c.map((p) => H(...p))), extra: fill(poly([H(-0.1, h.wall + 0.2), H(X1 + 0.1, h.wall + 0.2), ...[1, 0.82, 0.66, 0.5, 0.3, 0.14, 0].map((u, i) => H(X1 * u, h.wall - (i % 2 ? 0.42 : 0.3)))]), M.wallDD, 0.6) }) + edge(wd, w, 5);
  const win = ([a, b, c, d], lt, slot, sd) => { const q = Q(a, c, b, d), D = poly(q), cx = (a + b) / 2, [gx, gy] = H(a + (b - a) * 0.7, c + (d - c) * 0.35); let g = beamQ(Q(a - 0.14, d, b + 0.14, d + 0.16), sd) + fill(D, M.wallDD);
    g += clip(D, fill(D, mix(M.gap, M.night2, 0.45)) + (lt > 0 ? `<g opacity="${lt}">` + fill(D, M.rwall) + fill(soft([[gx - px * 0.62, gy + px * 0.6], [gx - px * 0.5, gy - px * 0.28], [gx + px * 0.05, gy - px * 0.6], [gx + px * 0.55, gy - px * 0.1], [gx + px * 0.5, gy + px * 0.6]]), M.rwallL) + fill(poly([H(a, c), H(a, d), H(a + 0.2, d), H(a + 0.13, c)]), M.rwallD) + fill(poly([H(a, d), H(b, d), H(b, d - 0.12), H(a, d - 0.18)]), M.rwallD) + "</g>" : fill(poly([H(a + 0.1, c), H(a + 0.45, d), H(a + 0.62, d), H(a + 0.3, c)]), M.night2, 0.6)) + (slot ?? ""));
    g += edge(D, w, sd); for (let i = 1; i < 5; i++) { const x = lerp(a, b, i / 5), A = H(x, c - 0.03), B = H(x, d + 0.03), t = px * 0.028; g += fill(poly([[A[0] - t, A[1]], [B[0] - t, B[1]], [B[0] + t, B[1]], [A[0] + t, A[1]]]), M.ironD) + fill(poly([[A[0] - t, A[1]], [B[0] - t, B[1]], [B[0] - t * 0.3, B[1]], [A[0] - t * 0.3, A[1]]]), lt > 0.5 ? M.brass : M.ironL, 0.8); }
    for (const v of [0.34, 0.7]) { const y = lerp(c, d, v), A = H(a, y), B = H(b, y), t = px * 0.024; g += fill(poly([[A[0], A[1] - t], [B[0], B[1] - t], [B[0], B[1] + t], [A[0], A[1] + t]]), M.ironD); }
    return g + beamQ(Q(a - 0.1, c - 0.13, b + 0.1, c), sd + 2); };
  const beamQ = (q, sd) => beam(q, { seed: sd, w: w * 0.9, col: M.beam, light: M.thatchL, dark: M.beamD, grain: px > 90 ? 3 : 1, amp: px * 0.012 });
  const [d0, d1, dh] = h.door;
  if (!o.noDoor) { const dm = hom(Q(d0, 0.1, d1, dh)); s += fill(poly(Q(d0 - 0.14, 0, d1 + 0.14, dh + 0.17)), M.doorD) + edge(poly(Q(d0 - 0.14, 0, d1 + 0.14, dh + 0.17)), w, 8) + planks(dm, [0, 0.27, 0.51, 0.76, 1], { seed: 6, tones: [M.door, mix(M.door, M.doorD, 0.4), mix(M.door, M.doorL, 0.25)], light: M.doorL, dark: M.doorDD, w: w * 0.7, grain: px > 90 ? 3 : 1, long: 2 }) + edge(poly(Q(d0, 0.1, d1, dh)), w, 9);
    for (const y of [0.45, 1.62]) { const q = Q(d0 + 0.05, y, d1 - 0.05, y + 0.13); s += fill(poly(q), M.doorD) + edge(poly(q), w * 0.6, y * 9); } const rg = H(d1 - 0.16, 1.02); s += `<circle cx="${r1(rg[0])}" cy="${r1(rg[1])}" r="${r1(px * 0.06)}" fill="none" stroke="${M.ironD}" stroke-width="${r1(px * 0.03)}"/>`;
    const sq = Q(d0 - 0.24, -0.04, d1 + 0.24, 0.1); s += fill(cut(sq, 3, 1.5), M.stone) + edge(cut(sq, 3, 1.5), w * 0.8, 4); }
  s += win(h.win, lit, o.behindBars, 11); if (!o.noWin2 && X1 > 8.2) s += win(h.win2, o.lit2 ?? 0, "", 14);
  s += thatch(o.roof ?? [H(-0.4, h.wall - 0.12), H(X1 + 0.4, h.wall - 0.12), H(X1 + 0.12, h.ridge), H(-0.12, h.ridge)], { seed: 3, fringe: px * 0.17, n: Math.round(X1 * 4), strokes: Math.round(X1 * 15), sag: px * 0.14, w });
  for (let x = 0.5; x < X1; x += 1.25) { const q = Q(x, h.wall - 0.36, x + 0.17, h.wall - 0.2); s += fill(cut(q, x, 1.2), M.beam) + edge(cut(q, x, 1.2), w * 0.8, x); }
  return s;
}
// ---------------------------------------------------------------- things of the yard (px = pixels per metre, (x, y) = foot point)
export function oven(x, y, px, o = {}) { const p = (a, b) => [x + a * px, y - b * px], w = Math.max(3, px * 0.04), d = soft([p(-0.86, 0.3), p(-0.8, 0.86), p(-0.42, 1.3), p(0.08, 1.4), p(0.56, 1.18), p(0.86, 0.7), p(0.88, 0.3)]), base = cut([p(-0.98, 0.36), p(1, 0.36), p(0.96, -0.02), p(-0.95, 0)], 3, px * 0.02, px * 0.4), mo = soft([p(-0.52, 0.34), p(-0.52, 0.66), p(-0.32, 0.88), p(-0.08, 0.84), p(0.08, 0.6), p(0.08, 0.34)], true, 0.7);
  return fill(d, M.clay) + clip(d, fill(soft([p(0.3, 1.5), p(1, 1.1), p(1, 0.2), p(0.25, 0.2), p(0.52, 0.7)]), M.clayD, 0.85) + fill(soft([p(-0.7, 0.9), p(-0.4, 1.24), p(0, 1.3), p(-0.3, 1.02)]), M.earthL, 0.7) + line([p(0.18, 1.36), p(0.28, 1.1), p(0.2, 0.92), p(0.33, 0.7)], px * 0.03, 4, M.clayD)) + edge(d, w, 3) + fill(base, M.stoneD) + [[-0.96, -0.5], [-0.46, -0.1], [-0.06, 0.42], [0.46, 0.97]].map(([a, b], i) => { const q = cut([p(a, 0.33), p(b, 0.33), p(b, 0.02), p(a, 0.02)], i + 3, px * 0.03, px * 0.2); return fill(q, i % 2 ? M.stone : mix(M.stone, M.stoneD, 0.4)) + edge(q, w * 0.6, i); }).join("") + fill(mo, M.gap) + edge(mo, w, 5) + fill(soft([p(-0.6, 0.36), p(-0.6, 0.7), p(-0.36, 0.98), p(-0.05, 0.94), p(-0.12, 0.86), p(-0.34, 0.87), p(-0.52, 0.66), p(-0.52, 0.36)]), M.earthL, 0.8) + (o.ember ? fill(soft([p(-0.36, 0.36), p(-0.24, 0.5), p(-0.1, 0.36)]), M.lampG, o.ember) : ""); }
export function wheel(x, y, R, o = {}) { const sq = o.sq ?? 0.36, th = R * 0.12, ang = o.roll ?? 0.2, P = (a, r, dx = 0) => [x + Math.cos(a) * r * sq + dx + Math.sin(a) * r * (o.tilt ?? 0.06), y - R + Math.sin(a) * r], ring = (r, dx) => soft(Array.from({ length: 16 }, (_, i) => P((i / 16) * 6.2832, r * (1 + 0.012 * (hash(i + 3) - 0.5)), dx)), true, 1); let s = `<path d="${ring(R, th * 0.9)}${ring(R * 0.84, th * 0.9)}" fill="${M.postD}" fill-rule="evenodd"/>`, w = Math.max(2.5, R * 0.03);
  for (let i = 0; i < 8; i++) { if (i === (o.broken ?? 5)) continue; const a = ang + (i / 8) * 6.2832, A = P(a, R * 0.12), B = P(a, R * 0.88), n = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = (-(B[1] - A[1]) / n) * R * 0.035, ny = ((B[0] - A[0]) / n) * R * 0.035, d = poly([[A[0] - nx, A[1] - ny], [B[0] - nx, B[1] - ny], [B[0] + nx, B[1] + ny], [A[0] + nx, A[1] + ny]]); s += fill(d, i % 2 ? M.post : mix(M.post, M.woodL, 0.3)) + edge(d, w * 0.6, i); }
  s += `<path d="${ring(R)}${ring(R * 0.84)}" fill="${M.post}" fill-rule="evenodd"/>` + edge(ring(R), w, 2) + edge(ring(R * 0.84), w * 0.7, 3) + line([P(3.5, R * 0.93), P(4, R * 0.94), P(4.6, R * 0.93)], R * 0.04, 2, M.woodL); return s + fill(soft([P(0, R * 0.16), P(1.5, R * 0.16), P(3, R * 0.16), P(4.6, R * 0.16)]), M.postD) + edge(soft([P(0, R * 0.16), P(1.5, R * 0.16), P(3, R * 0.16), P(4.6, R * 0.16)]), w * 0.7, 4); }
export function trough(x, y, px, o = {}) { const p = (a, b) => [x + a * px, y - b * px], w = Math.max(3, px * 0.03), f = cut([p(-0.95, 0.52), p(0.9, 0.48), p(0.78, 0.04), p(-0.84, 0.06)], 4, px * 0.015, px * 0.4), rim = poly([p(-0.95, 0.52), p(-0.72, 0.68), p(1.04, 0.64), p(0.9, 0.48)]), wat = poly([p(-0.82, 0.54), p(-0.67, 0.64), p(0.95, 0.61), p(0.83, 0.51)]);
  return fill(poly([p(-0.86, 0.06), p(1.3, -0.06), p(1.1, 0.12), p(0.7, 0.1)]), M.earthDD, 0.5) + fill(f, M.stone) + clip(f, fill(poly([p(-1, 0.2), p(-0.2, 0.26), p(0.4, 0.18), p(1, 0.25), p(1, 0), p(-1, 0)]), M.stoneD, 0.8) + line([p(-0.3, 0.5), p(-0.24, 0.35), p(-0.33, 0.22)], px * 0.03, 2)) + edge(f, w, 2) + fill(rim, M.stoneD) + fill(wat, M.night2) + fill(poly([p(-0.4, 0.55), p(-0.3, 0.61), p(0.2, 0.6), p(0.1, 0.545)]), o.shine ?? M.moonDisc, 0.75) + edge(rim, w * 0.8, 3); }
export function fence(pts, px, o = {}) {      // pts = feet of the posts [x, y, scale]; two rough rails
  let s = "", w = Math.max(2.4, px * 0.035); const top = (p, v) => [p[0], p[1] - px * p[2] * v];
  for (let i = 0; i < pts.length - 1; i++) for (const v of [0.45, 0.86]) { const a = top(pts[i], v + 0.05 * (hash(i + v) - 0.5)), b = top(pts[i + 1], v + 0.08 * (hash(i * 3 + v) - 0.5)), t0 = px * pts[i][2] * 0.055, t1 = px * pts[i + 1][2] * 0.055; if (o.gone === `${i}:${v}`) continue; const d = cut([[a[0], a[1] - t0], [b[0], b[1] - t1], [b[0], b[1] + t1], [a[0], a[1] + t0]], i + v * 7, 2, 50); s += fill(d, M.post) + clip(d, fill(poly([[a[0], a[1] + t0 * 0.2], [b[0], b[1] + t1 * 0.2], [b[0], b[1] + t1 * 2], [a[0], a[1] + t0 * 2]]), M.postD, 0.9)) + edge(d, w * 0.75, i); }
  for (const [i, p] of pts.entries()) { const t = px * p[2] * 0.075, h = 1.12 + 0.12 * hash(i + 5), le = (hash(i * 7) - 0.5) * t, d = cut([[p[0] - t + le, p[1] - px * p[2] * h], [p[0] + t * 0.8 + le, p[1] - px * p[2] * (h + 0.05)], [p[0] + t, p[1] + 4], [p[0] - t, p[1] + 3]], i + 2, 2, 50); s += fill(d, M.post) + clip(d, fill(poly([[p[0] + t * 0.1, p[1] - px * 2], [p[0] + t * 3, p[1] - px * 2], [p[0] + t * 3, p[1] + 9], [p[0] + t * 0.25, p[1] + 9]]), M.postD, 0.9)) + edge(d, w, i + 1); }
  return s;
}
// the little horse Nico carved: solid wooden toy, peg legs, notched mane; (x, y) = under its feet, h = height, dir 1 = looks right; roll = lies on its side
export function horse(x, y, h, o = {}) { const g = o.dir ?? 1, a = o.roll ?? 0, P = (u, v) => { const X = u * h * g, Y = -v * h; return [x + X * Math.cos(a) - Y * Math.sin(a), y + X * Math.sin(a) + Y * Math.cos(a)]; }, c = o.col ?? M.scar, d = [[-0.5, 0.62], [-0.36, 0.67], [-0.05, 0.6], [0.14, 0.66], [0.2, 0.86], [0.27, 1.0], [0.33, 0.93], [0.52, 0.8], [0.55, 0.7], [0.46, 0.67], [0.36, 0.72], [0.34, 0.5], [0.32, 0.3], [0.34, 0], [0.2, 0], [0.17, 0.3], [-0.2, 0.3], [-0.24, 0], [-0.4, 0.01], [-0.38, 0.3], [-0.46, 0.45], [-0.6, 0.28], [-0.62, 0.4]].map((p) => P(...p)), D = cut(d, 5, h * 0.008, h); return fill(D, c) + clip(D, fill(poly([P(-0.7, 0.42), P(-0.1, 0.44), P(0.3, 0.55), P(0.5, 0.5), P(0.5, -0.1), P(-0.7, -0.1)]), M.scarD, 0.85)) + edge(D, Math.max(2.4, h * 0.045), 3) + [0, 1, 2, 3].map((i) => line([P(0.12 + i * 0.03, 0.72 + i * 0.07), P(0.17 + i * 0.03, 0.71 + i * 0.065), P(0.21 + i * 0.03, 0.72 + i * 0.05)], h * 0.035, i)).join("") + `<circle cx="${r1(P(0.36, 0.84)[0])}" cy="${r1(P(0.36, 0.84)[1])}" r="${r1(h * 0.028)}" fill="${M.ink}"/>`; }
export function hoop(x, y, R, o = {}) { const sq = o.sq ?? 0.3, d = (r) => soft(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.2832; return [x + Math.cos(a) * r * (1 + 0.02 * hash(i)), y + Math.sin(a) * r * sq]; }), true, 1); return `<path d="${d(R)}${d(R * 0.88)}" fill="${M.post}" fill-rule="evenodd"/>` + edge(d(R), Math.max(2, R * 0.04), 1) + edge(d(R * 0.88), Math.max(1.6, R * 0.03), 2); }
export function bucket(x, y, h, o = {}) { const p = (a, b) => [x + a * h, y - b * h], d = cut([p(-0.44, 0.9), p(0.44, 0.92), p(0.34, 0.02), p(0, -0.03), p(-0.33, 0.02)], 3, h * 0.012, h * 0.5), rim = soft([p(-0.46, 0.92), p(0, 1.02), p(0.46, 0.94), p(0, 0.82)]); return fill(d, M.post) + clip(d, fill(poly([p(0.08, 1), p(0.6, 1), p(0.5, -0.1), p(0.1, -0.1)]), M.postD, 0.85) + [-0.22, 0, 0.21].map((q, i) => line([p(q * 1.2, 0.85), p(q * 1.05, 0.45), p(q * 0.95, 0)], h * 0.03, i)).join("") + fill(poly([p(-0.6, 0.68), p(0.6, 0.7), p(0.6, 0.6), p(-0.6, 0.58)]), M.ironL) + fill(poly([p(-0.6, 0.24), p(0.6, 0.25), p(0.6, 0.16), p(-0.6, 0.15)]), M.iron)) + edge(d, Math.max(3, h * 0.04), 2) + fill(rim, M.night2) + fill(soft([p(-0.24, 0.93), p(0.02, 0.98), p(0.2, 0.93), p(0, 0.88)]), M.violet, 0.8) + edge(rim, Math.max(3, h * 0.035), 3) + (o.up ? line([p(-0.42, 0.92), p(-0.3, 1.45), p(0.05, 1.6), p(0.34, 1.42), p(0.42, 0.94)], h * 0.045, 4, M.ironD) : line([p(-0.42, 0.9), p(-0.2, 0.62), p(0.12, 0.55), p(0.42, 0.9)], h * 0.045, 4, M.ironD)); }
// washing on a line from A to B: things = [{ u, w, h, kind "sheet" | "shirt" | "trousers", col, dark }]; swings with the wind
export function wash(A, B, things, o = {}) { const t = o.t ?? 0, sag = o.sag ?? 30, C = (u) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u) + sag * 4 * u * (1 - u)], w = o.w ?? 5; let s = line([C(0), C(0.25), C(0.5), C(0.75), C(1)], w * 0.8, 1, M.rope);
  things.forEach((q, i) => { const a = C(q.u), b = C(q.u + q.w / Math.abs(B[0] - A[0])), wd = b[0] - a[0], ph = t * 1.4 + i * 1.7 + a[0] * 0.01, sw = (v) => (Math.sin(ph - v * 1.4) * 0.09 + 0.06) * q.h * v, P = (u, v) => [lerp(a[0], b[0], u) + sw(v) + Math.sin(ph + u * 4) * q.h * 0.02 * v, lerp(a[1], b[1], u) + q.h * v + Math.sin(ph + u * 5) * q.h * 0.025 * v];
    const K = { sheet: [[0, 0], [0.3, 0.02], [0.7, 0.015], [1, 0], [1.01, 0.5], [0.99, 1], [0.72, 0.965], [0.45, 1.02], [0.2, 0.97], [0, 1.01], [0.01, 0.5]], shirt: [[0.22, 0], [0.38, 0.05], [0.6, 0.05], [0.78, 0], [1, 0.12], [1.08, 0.62], [0.9, 0.64], [0.82, 0.3], [0.84, 1], [0.5, 1.03], [0.17, 0.99], [0.18, 0.32], [0.08, 0.66], [-0.1, 0.62], [0, 0.12]], trousers: [[0.1, 0], [0.9, 0], [0.98, 0.5], [0.96, 1], [0.62, 1.01], [0.52, 0.36], [0.4, 1], [0.04, 0.99], [0.02, 0.5]] }[q.kind ?? "sheet"], d = soft(K.map((p) => P(...p)), true, 0.6);
    s += fill(d, q.col) + clip(d, fill(soft([P(0.55, -0.1), P(1.2, -0.1), P(1.2, 1.1), P(0.7, 1.1), P(0.82, 0.6), P(0.62, 0.3)]), q.dark, 0.7) + [0.24, 0.46, 0.7].map((u, j) => line([P(u, 0.08), P(u + 0.02, 0.4), P(u - 0.03, 0.8)], q.h * 0.02, j, q.dark)).join("")) + edge(d, w, i + 2); for (const u of [0.06, 0.94]) { const p = K === "x" ? a : P(q.kind === "shirt" ? lerp(0.22, 0.78, u) : u, 0); s += fill(poly([[p[0] - 3, p[1] - 9], [p[0] + 4, p[1] - 10], [p[0] + 3, p[1] + 9], [p[0] - 3, p[1] + 9]]), M.scar) + edge(poly([[p[0] - 3, p[1] - 9], [p[0] + 4, p[1] - 10], [p[0] + 3, p[1] + 9], [p[0] - 3, p[1] + 9]]), 2, 1); } });
  return s; }
// the little cross without a name: two hand-hewn whitewashed laths, tied with cord; (x, y) = where it goes into the earth; breath 0..1 = the moon brighter on it
export function cross(x, y, h, o = {}) { const p = (a, b) => [x + a * h, y - b * h], w = Math.max(4, h * 0.018), up = cut([p(-0.066, 0.965), p(-0.012, 1.0), p(0.06, 0.975), p(0.07, 0.5), p(0.078, -0.02), p(-0.074, -0.02), p(-0.064, 0.45)], 4, h * 0.006, h * 0.16), ar = cut([p(-0.345, 0.735), p(-0.1, 0.748), p(0.33, 0.775), p(0.352, 0.71), p(0.34, 0.65), p(0, 0.625), p(-0.34, 0.605), p(-0.36, 0.67)], 7, h * 0.006, h * 0.16), b = clamp(o.breath ?? 0), c = mix(M.cross, E.white, b * 0.85), cD = mix(M.crossD, M.cross, b * 0.5);
  const g = (l, k) => l.map((q, i) => line(q.map((z) => p(...z)), h * 0.009 * k, i + 3, cD)).join("");
  return fill(up, c) + clip(up, fill(poly([p(0.022, 1.1), p(0.2, 1.1), p(0.2, -0.1), p(0.03, -0.1), p(0.016, 0.3), p(0.036, 0.6)]), cD) + g([[[-0.03, 0.55], [-0.02, 0.35], [-0.034, 0.12]], [[-0.01, 0.93], [-0.016, 0.85], [-0.008, 0.8]], [[0.0, 0.42], [0.008, 0.3], [0, 0.2]]], 1) + fill(soft([p(-0.09, 0.09), p(-0.03, 0.13), p(0.04, 0.08), p(0.09, 0.11), p(0.1, -0.05), p(-0.1, -0.05)]), M.earth, 0.75)) + edge(up, w, 2)
    + fill(ar, c) + clip(ar, fill(poly([p(-0.4, 0.645), p(0, 0.66), p(0.4, 0.69), p(0.4, 0.5), p(-0.4, 0.5)]), cD) + g([[[-0.3, 0.7], [-0.2, 0.703], [-0.12, 0.7]], [[0.14, 0.73], [0.22, 0.738], [0.3, 0.735]]], 1)) + edge(ar, w, 3)
    + [0, 1, 2].map((i) => { const d = i * 0.022 - 0.022; return line([p(-0.085, 0.75 + d), p(0, 0.69 + d), p(0.085, 0.63 + d)], h * 0.02, i, M.strawD) + line([p(-0.085, 0.63 + d), p(0, 0.69 + d), p(0.085, 0.755 + d)], h * 0.02, i + 4, M.straw); }).join(""); }
