// Jiangshi: THE BREATH. White clouds, threads and ribbons of breath: the lightest thing in every picture. C1 (Opus), 22 Dec 2026. Colours only from legend-js-look.mjs (M.air, airS, airL, E.throat).
// ============================== USAGE ==============================
//   import * as B from "./folklore/cast/js-breath.mjs";     JS.resetIds() + JS.mood(..) first in every frame. SCREEN PX everywhere. All pure: (numbers) -> svg string. Draw it AFTER the people (over faces and hair), before light and grade.
//   dir = degrees on screen the mouth blows to: 0 right, 180 left, -90 up, 90 down. A 3/4 head facing right: -10; a head looking up: -50. The cloud then rises by itself.
//   LIFE: one cloud = 1.2 s (LIFE). u 0..1: 0-0.3 it pours out of the mouth and swells, 0.3-0.6 it hangs and rises, 0.6-1 it tears in pieces and thins out. u <= 0 or >= 1 -> "".
//
//   cloud({ x, y (the mouth), dir = -15, u, size = 220 (px across at its fullest; everyday 180-260, a child close up 300, "huge" 700), seed = 1, op = 1 })
//   breathing({ t (s), x, y, dir, size, period = 3.4, phase = 0 (s: a cloud starts at phase, phase + period, ..), seed, from, to (s: no cloud STARTS outside), pause: [[a, b], ..] (held breath: no cloud starts in there),
//               words: [[t0, t1], ..] (speaking: one small puff at each word start, 0.8 s, 45-60 % size; the big rhythm rests while there are words) })
//        x, y may be FUNCTIONS of time (tt) => px: give those when the head moves, so that a cloud stays where it was breathed out. Numbers = the mouth now (fine while the head moves < 20 px).
//   exhale(t, { period, phase, from, to, pause })  -> 0..1: how far breathed out (0 = lungs full). Use it for shoulders and chest: breath = 1 - exhale.
//   puffs(o)  the list behind breathing: [{ u, born, size, seed }] of all clouds alive at t (for the per-frame count: Mom must have none after shot 27)
//   parts({ ...cloud, round: [x, y, rx, ry?] })   a cloud that breaks on a face and flows round it (12): the inside of that ellipse stays free. Give the face a little smaller than it is.
//   thread({ from, via: [x, y] | [[x, y], ..], to, u, end = 0, thin = 1 (width factor), t, w = 16 (px at thin 1), seed })   the thin line that leaks and climbs (3, 31): u 0..1 how far its tip has come; end 0..1 = its tail lets go of the mouth and follows. t drives the waver.
//   ribbon({ from, to, via, u, end = 0, t, w = 92 (px at its broadest), glow = true, seed })   the broad ribbon that is drunk (27): u the tip travels (it speeds up near `to`), end the tail lets go of her mouth, all thins to nothing at end = 1. glow: throat() at `to`.
//   throat({ x, y, r, u 0..1, t })   the stolen breath far down in his throat: draw INSIDE his mouth, BEHIND his teeth (then ribbon glow: false).
//   gulp({ from: { x, y, dir, size, seed, u = 0.45 } (the hanging cloud as it is), to: [x, y], u })   that cloud sucked into a mouth with one gasp (30): u 0 = the cloud exactly as cloud(from) draws it, u 1 = gone. 0.3-0.5 s.
// Weight: cloud 4-9 KB, thread 5-12, ribbon 12-20, gulp 8.
import * as JS from "../../legend-js-look.mjs";
const { M, E, hash, clamp, lerp } = JS;
export const LIFE = 1.2;
const D = Math.PI / 180, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ss = (a, b, v) => ease((v - a) / (b - a)), f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
const out = (a, k = 3.4) => (1 - Math.exp(-k * a)) / (1 - Math.exp(-k));
const g1 = (v) => { const q = String(f1(v)).replace(/^(-?)0\./, "$1."); return q[0] === "-" ? q : " " + q; };
// ---------------------------------------------------------------- one soft outline round many lobes (a level line of their summed field): lobes melt together and tear apart without a pop
// lobe = [x, y, r (visible radius), stretch = 1, angle = 0]
function loops(F, box, c, iso) {
  const [x0, y0, x1, y1] = box, nx = Math.min(140, Math.ceil((x1 - x0) / c)), ny = Math.min(140, Math.ceil((y1 - y0) / c)), V = [], next = new Map(), P = new Map();
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push(i === 0 || j === 0 || i === nx || j === ny ? -1 : F(x0 + i * c, y0 + j * c) - iso);
  const v = (i, j) => V[j * (nx + 1) + i], H = (i, j) => { const k = j * 200 + i, a = v(i, j), b = v(i + 1, j); if (!P.has(k)) P.set(k, [x0 + (i + a / (a - b)) * c, y0 + j * c]); return k; }, W = (i, j) => { const k = 100000 + j * 200 + i, a = v(i, j), b = v(i, j + 1); if (!P.has(k)) P.set(k, [x0 + i * c, y0 + (j + a / (a - b)) * c]); return k; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = v(i, j) > 0, b = v(i + 1, j) > 0, d = v(i + 1, j + 1) > 0, e = v(i, j + 1) > 0, m = (a ? 8 : 0) + (b ? 4 : 0) + (d ? 2 : 0) + (e ? 1 : 0); if (!m || m === 15) continue;
    const T = () => H(i, j), R = () => W(i + 1, j), O = () => H(i, j + 1), L = () => W(i, j), s = (p, q) => next.set(p, q);
    if (m === 8) s(L(), T()); else if (m === 4) s(T(), R()); else if (m === 2) s(R(), O()); else if (m === 1) s(O(), L()); else if (m === 12) s(L(), R()); else if (m === 6) s(T(), O()); else if (m === 3) s(R(), L()); else if (m === 9) s(O(), T());
    else if (m === 7) s(T(), L()); else if (m === 11) s(R(), T()); else if (m === 13) s(O(), R()); else if (m === 14) s(L(), O()); else if (m === 10) { s(L(), T()); s(R(), O()); } else { s(T(), R()); s(O(), L()); }
  }
  let dd = ""; const seen = new Set();
  for (const s of next.keys()) { if (seen.has(s)) continue; const L = []; let k = s; while (k !== undefined && !seen.has(k)) { seen.add(k); L.push(P.get(k)); k = next.get(k); } if (L.length < 4) continue;
    const N = L.length, mid = (i) => [(L[i % N][0] + L[(i + 1) % N][0]) / 2, (L[i % N][1] + L[(i + 1) % N][1]) / 2]; let [cx, cy] = mid(N - 1).map(f1); dd += `M${cx} ${cy}q`; let q = "";
    for (let i = 0; i < N; i++) { const p = L[i], [ex, ey] = mid(i).map(f1); q += g1(p[0] - cx) + g1(p[1] - cy) + g1(ex - cx) + g1(ey - cy); cx = ex; cy = ey; } dd += q.trimStart() + "z"; }
  return dd;
}
// o { S (size, sets grid and light offset), tear 0..1, warp 0..1, seed, op, cut: [x, y, rx, ry] }
function mass(LB, o) {
  const S = o.S, sd = o.seed ?? 1, L = LB.filter((l) => l[2] > S * 0.008).map(([x, y, r, st = 1, a = 0]) => [x, y, Math.cos(a), Math.sin(a), 1 / (r * 1.414 * st) ** 2, 1 / (r * 1.414 / Math.sqrt(st)) ** 2, r * 1.5 * Math.max(st, 1)]); if (!L.length || (o.op ?? 1) < 0.02) return "";
  const pad = S * 0.12, box = [Math.min(...L.map((l) => l[0] - l[6])) - pad, Math.min(...L.map((l) => l[1] - l[6])) - pad, Math.max(...L.map((l) => l[0] + l[6])) + pad, Math.max(...L.map((l) => l[1] + l[6])) + pad];
  const c = Math.max(S / 26, (box[2] - box[0]) / 120, (box[3] - box[1]) / 120), wa = S * 0.05 * (o.warp ?? 0.4), fr = 6.283 / (S * 0.42), p1 = hash(sd) * 6, p2 = hash(sd + 3) * 6, tr = (o.tear ?? 0) * 0.62, C = o.cut;
  const ox = Math.floor(box[0] / c) * c; box[0] = ox; box[1] = Math.floor(box[1] / c) * c;
  const F0 = (x, y) => { const X = x + wa * Math.sin(y * fr + p1), Y = y + wa * Math.sin(x * fr * 0.9 + p2); let f = 0; for (const l of L) { const dx = X - l[0], dy = Y - l[1], a = dx * l[2] + dy * l[3], b = dy * l[2] - dx * l[3], q = a * a * l[4] + b * b * l[5]; if (q < 1) f += (1 - q) * (1 - q); }
    if (tr) f -= tr * (0.5 + 0.5 * Math.sin(x * fr * 0.8 + y * fr * 0.55 + p1) * Math.cos(y * fr * 1.15 - x * fr * 0.3 + p2));
    if (C) { const q = ((x - C[0]) / C[2]) ** 2 + ((y - C[1]) / C[3]) ** 2; if (q < 1.25) f -= 3 * (1.25 - q); } return f; };
  const e = S * 0.05, d1 = loops(F0, box, c, 0.09), d2 = loops(F0, box, c, 0.25), d3 = loops((x, y) => Math.min(F0(x, y) - 0.02, F0(x + e, y + e * 1.25)), box, c, 0.25), d4 = loops((x, y) => F0(x + e * 0.9, y + e * 1.3), box, c, 0.8);
  const P = (d, f, a) => d ? `<path d="${d}" fill="${f}" fill-rule="evenodd"${a < 1 ? ` opacity="${a}"` : ""}/>` : "";
  return `<g opacity="${Math.round((o.op ?? 1) * 100) / 100}">${P(d1, M.airS, 0.34)}${P(d2, M.airS, 0.94)}${P(d3, M.air, 1)}${P(d4, M.airL, 1)}${o.arcs ?? ""}</g>`;
}
// ---------------------------------------------------------------- the lobes of one cloud at u:  [along, across, radius, born, tears off at] in sizes
const LOBES = [[0.98, -0.1, 0.185, 0, 0.93], [0.8, 0.2, 0.15, 0.03, 0.8], [0.74, -0.28, 0.19, 0.05, 1], [0.6, 0.05, 0.17, 0.08, 0.9], [0.48, -0.2, 0.125, 0.12, 0.95], [0.44, 0.16, 0.105, 0.14, 0.72], [0.28, 0.0, 0.085, 0.19, 0.7], [0.08, -0.03, 0.055, 0.24, 0.62]];
const LOBES2 = [...LOBES, ...LOBES.slice(0, 7).map(([a, b, r, c, d], i) => [a * 0.8 - 0.02, -b * 0.8, r * 0.85, c + 0.03, d])];
function lobes({ x, y, dir = -15, u, size = 220, seed = 1, round }) {
  const a = dir * D, c = Math.cos(a), s = Math.sin(a), side = c >= 0 ? 1 : -1;
  return (round ? LOBES2 : LOBES).map(([al, ac, r, b, end], i) => {
    const q = clamp((u - b) / (1 - b)); if (q <= 0) return [x, y, 0];
    const h = (j) => hash(seed * 3.7 + i * 5.1 + j) * 2 - 1, go = out(q, 4.2), L = (al * 1.02 + 0.04 * h(1)) * go * size, A = (ac + 0.03 * h(2)) * side * (0.25 + 0.75 * out(q, 3)) * size * 1.02;
    const up = (round ? 0.4 : 1) * size * (0.1 * q + 0.34 * q * q) * (1 + 0.2 * h(3) - (ac > 0.1 ? 0.35 : 0)), rr = size * r * (0.46 + 0.54 * out(q, 5)) * (1 + 0.14 * h(4)) * (1 + 0.16 * q) * (1 - 0.86 * ss(0.5, end + 0.08, u)) * (al < 0.25 ? 1 - ss(0.28, 0.6, u) : 1);
    let X = L, Y = A, ang = -0.5 * side + h(5) * 0.4;
    if (round) {                                                 // the way round a face: across is pushed out while along passes it, most lobes go over the top
      const [fx, fy, rx, ry = rx] = round, dx = fx - x, dy = fy - y, S0 = dx * c + dy * s, T0 = -dx * s + dy * c, R = Math.max(rx, ry) * 1.02 + rr * 0.55, t = A - T0, w = clamp(1 - ((L * 1.25 - S0) / R) ** 2), sg = i % 3 === 1 ? side : -side;
      X = L * 1.25; Y = T0 + sg * Math.sqrt(Math.max(0, t * t * (1 - w)) + R * R * w) * (w > 0 ? 1 : 1); if (w === 0) Y = X < S0 ? lerp(A, T0 + sg * Math.abs(t), ss(S0 - 2 * R, S0 - R, X)) : T0 + sg * Math.max(Math.abs(t), R * 0.5); ang += w * 0.6;
    }
    return [x + X * c - Y * s, y + X * s + Y * c - up, rr, 1 + 0.8 * ss(0.5, 1, u), ang];
  });
}
const fade = (u) => ss(0, 0.05, u) * (1 - ss(0.62, 1, u) * 0.75) * (1 - ss(0.9, 1, u));
export function cloud(o = {}) {
  const u = o.u ?? 0.45, S = o.size ?? 220; if (u <= 0 || u >= 1) return "";
  const L = lobes({ ...o, u, size: S });
  return mass(L, { arcs: o.round ? "" : arcs(L, u, S), S, seed: o.seed ?? 1, tear: ss(0.5, 1, u), warp: 0.12 + 0.6 * u, op: 0.96 * fade(u) * (o.op ?? 1), cut: o.round && [o.round[0], o.round[1], o.round[2], o.round[3] ?? o.round[2]] });
}
// two or three hand-cut crescents inside: the lobes roll over one another
const arcs = (L, u, S) => [2, 0, 3].map((i) => { const [x, y, r] = L[i], a = ss(0.12, 0.34, u) * (1 - ss(0.5, 0.72, u)); if (a < 0.05 || r < S * 0.05) return ""; const a0 = [0.5, 0.75, 0.2][i % 3] + 0.5, P = Array.from({ length: 7 }, (_, j) => { const v = a0 - 0.9 + j * 0.3; return [x - S * 0.02 + Math.cos(v) * r * 0.86, y - S * 0.02 + Math.sin(v) * r * 0.86]; }), q = P.map((p, j) => { const h = Math.sin(j / 6 * Math.PI) * S * 0.03 * a; return [p[0] - Math.cos(a0 - 0.9 + j * 0.3) * h, p[1] - Math.sin(a0 - 0.9 + j * 0.3) * h]; }); return `<path d="${JS.smoothPath([...P, ...q.reverse()], true, 0.8)}" fill="${M.airS}" opacity="${Math.round(a * 85) / 100}"/>`; }).join("");
export const parts = (o) => cloud(o);
const inside = (t, L) => (L ?? []).some(([a, b]) => t >= a && t < b);
export function puffs(o) {
  const { t, period = 3.4, phase = 0, from = -1e9, to = 1e9, pause, words, size = 220, seed = 1 } = o, L = [];
  for (let i = Math.floor((t - LIFE - phase) / period); i <= Math.floor((t - phase) / period); i++) { const b = phase + i * period, u = (t - b) / LIFE; if (u > 0 && u < 1 && b >= from && b <= to && !inside(b, pause) && !(words ?? []).some(([p, q]) => b > p - 0.5 && b < q + 0.3)) L.push({ u, born: b, size: size * (0.94 + 0.12 * hash(seed + i * 2.3)), seed: seed + i * 1.37 }); }
  (words ?? []).forEach(([b], i) => { const u = (t - b) / 0.8; if (u > 0 && u < 1 && b >= from && b <= to) L.push({ u, born: b, size: size * (0.45 + 0.15 * hash(seed + i * 4.1)), seed: seed + 50 + i * 1.7, dir: (hash(seed + i * 7.7) - 0.5) * 24 }); });
  return L;
}
export const breathing = (o) => puffs(o).map((p) => cloud({ x: typeof o.x === "function" ? o.x(p.born) : o.x, y: typeof o.y === "function" ? o.y(p.born) : o.y, dir: (o.dir ?? -15) + (p.dir ?? 0), u: p.u, size: p.size, seed: p.seed, op: o.op })).join("");
export function exhale(t, { period = 3.4, phase = 0, from = -1e9, to = 1e9, pause } = {}) { const i = Math.floor((t - phase) / period), b = phase + i * period, v = t - b; if (b < from || b > to || inside(b, pause)) return 0; return ss(0, 0.75, v) * (1 - ss(1.5, period, v)); }
// ---------------------------------------------------------------- lines of breath
const spine = (o, N) => { const V = !o.via ? [] : Array.isArray(o.via[0]) ? o.via : [o.via], P = [o.from, ...V, o.to], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= P.length ? [2 * P[P.length - 1][0] - P[P.length - 2][0], 2 * P[P.length - 1][1] - P[P.length - 2][1]] : P[i], Q = [], n = 24;
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const u = j / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; Q.push([0, 1].map((z) => 0.5 * (2 * b[z] + (c[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * u * u + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * u ** 3))); }
  Q.push(P[P.length - 1]); const A = [0]; for (let i = 1; i < Q.length; i++) A.push(A[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const T = A[A.length - 1];
  const pt = (s) => { const d = clamp(s) * T; let i = 1; while (i < Q.length - 1 && A[i] < d) i++; const v = (d - A[i - 1]) / (A[i] - A[i - 1] || 1), a = Q[i - 1], b = Q[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v), (b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }; return { pt, T }; };
// a tapering band along S between s0 and s1: off(s) = sideways px, w(s) = half width px
function band(S, s0, s1, off, w, N = 26) { const L = [], R = []; for (let i = 0; i <= N; i++) { const s = lerp(s0, s1, i / N), [x, y, nx, ny] = S.pt(s), o = off(s), h = w(s); L.push([x + nx * (o + h), y + ny * (o + h)]); R.push([x + nx * (o - h), y + ny * (o - h)]); } return JS.smoothPath([...L, ...R.reverse()], true, 0.8); }
const P1 = (d, f, a = 1) => `<path d="${d}" fill="${f}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`;
export function thread(o = {}) {
  const { u = 1, end = 0, thin = 1, t = 0, seed = 1 } = o, S = spine(o), W = (o.w ?? 16) * thin, a = clamp(u), b = clamp(end); if (a <= 0.01 || b >= a) return "";
  const wv = S.T / 190, am = Math.min(26, S.T * 0.05), off = (s) => am * Math.sin(ease(s) * Math.PI) ** 0.5 * (Math.sin(s * wv * 6.283 - t * 3.1 + seed) * 0.75 + 0.4 * Math.sin(s * wv * 11 - t * 4.3 + seed * 2)), tip = (s) => ss(0, 0.1 * a, a - s) * (b > 0 ? ss(0, 0.16, s - b) : ss(-0.03, 0.05, s)), wd = (s) => W * 0.5 * tip(s) * (0.82 + 0.36 * Math.sin(s * wv * 7.7 - t * 5 + seed * 3)) + 0.3;
  const off2 = (s) => off(s) + W * 1.05 * Math.sin(s * wv * 5.1 - t * 2.6 + seed);
  let s = P1(band(S, b, a, off, (v) => wd(v) * 2.3), M.airS, 0.36) + P1(band(S, lerp(b, a, 0.12), a, off2, (v) => wd(v) * 0.45), M.airS, 0.85) + P1(band(S, b, a, off, wd), M.air) + P1(band(S, b, a, (v) => off(v) + W * 0.1, (v) => wd(v) * 0.45), M.airL);
  if (b < 0.05) { const [x, y] = o.from, r = W * 1.25 * ss(0, 0.12, a); s = mass([[x, y, r * 0.8], [x + W * 0.8, y - W * 0.5, r * (0.8 + 0.12 * Math.sin(t * 7))], [x + W * 0.2, y - W * 1.1, r * 0.6]], { S: W * 6, seed, op: 0.95 }) + s; }
  return `<g>${s}</g>`;
}
export function throat({ x, y, r = 60, u = 1, t = 0 }) {
  if (u <= 0) return ""; const R = r * (0.35 + 0.65 * ease(u)) * (1 + 0.05 * Math.sin(t * 17)), b = (q, f) => JS.smoothPath(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, w = q * R * (1 + 0.1 * Math.sin(i * 2.4 + t * 9 + f)); return [x + Math.cos(a) * w, y + Math.sin(a) * w * 1.12]; }), true, 1);
  return P1(b(1, 0), E.throat, 0.22 * u) + P1(b(0.7, 1), E.throat, 0.42 * u) + P1(b(0.4, 2), E.throat, 0.95 * u) + P1(b(0.2, 3), M.airL, u);
}
export function ribbon(o = {}) {
  const { t = 0, seed = 1 } = o, S = spine(o), W = o.w ?? 92, fast = (v) => { v = clamp(v); return 0.45 * v + 0.55 * v ** 2.6; }, a = fast(o.u ?? 1), e = clamp(o.end ?? 0), b = fast(e), thin = 1 - 0.75 * ss(0.3, 1, e); if (a <= 0.01 || b >= a - 0.004) return "";
  const flow = (s) => s ** 1.7 * 15 - t * 11, shape = (s) => (0.3 + 0.7 * Math.sin(clamp(s * 1.05 + 0.03) * Math.PI) ** 0.7) * (1 - 0.6 * ss(0.68, 1, s)), tip = (s) => (a < 0.999 ? 0.3 + 0.7 * ss(0, 0.12, a - s) : 1) * (e > 0 ? 0.25 + 0.75 * ss(0, 0.2, s - b) : 1);
  const off = (s) => W * 0.5 * Math.sin(Math.PI * clamp(s)) * Math.sin(s * 8 - t * 3.6 + seed), wd = (s) => W * 0.5 * thin * shape(s) * tip(s), L = [], N = 34;
  for (let i = 0; i <= N; i++) { const s = lerp(b, a, i / N), [x, y, nx, ny] = S.pt(s), h = wd(s), sd = Math.sin(flow(s) + (i % 2 ? 2.4 : 0)), d = off(s) + (i % 2 ? 1 : -1) * h * 0.42; L.push([x + nx * d, y + ny * d, h * (0.62 + 0.2 * sd), 1.35 + 0.5 * s, Math.atan2(nx, -ny)]); }
  for (let i = 0; i < 6; i++) { const ph = (t * 0.9 + hash(seed + i * 3.1)) % 1, s = lerp(0.1, 0.92, fast(ph)); if (s > a - 0.05 || s < b + 0.05) continue; const [x, y, nx, ny] = S.pt(s), d = off(s) + (i % 2 ? 1 : -1) * (wd(s) * 1.2 + W * 0.2 * (1 - ph)); L.push([x + nx * d, y + ny * d, W * 0.11 * Math.sin(ph * Math.PI) * thin, 2 + 1.5 * ph, Math.atan2(nx, -ny)]); }
  let ar = ""; if (a - b > 0.12) for (const q of [0.3, -0.35]) { const s0 = lerp(b, a, 0.08), s1 = lerp(b, a, 0.94); ar += P1(band(S, s0, s1, (v) => off(v) + wd(v) * (q + 0.3 * Math.sin(flow(v) * 0.4 + q * 9)), (v) => wd(v) * 0.075 * (0.6 + 0.4 * Math.sin(flow(v) * 0.6 + q * 5)) * Math.min(1, (v - s0) * 14, (s1 - v) * 14) + 0.2, 28), M.airS, 0.9); }
  const [x, y] = o.to; return `<g>${o.glow === false ? "" : throat({ x, y, r: W * 0.62, u: ss(0.9, 1, a) * (1 - 0.6 * ss(0.8, 1, e)), t })}${mass(L, { S: W * 2.3, seed, warp: 0.35, op: 0.97, arcs: ar })}</g>`;
}
export function gulp({ from, to, u = 0 }) {
  if (u >= 1) return ""; const c = { u: 0.45, size: 220, seed: 1, ...from }, S = c.size, L = lobes(c); if (u <= 0) return cloud(c);
  const ds = L.map((l) => Math.hypot(l[0] - to[0], l[1] - to[1])), dm = Math.min(...ds), dM = Math.max(...ds) + 1, Q = [];
  L.forEach((l, i) => { const lag = 0.34 * (ds[i] - dm) / (dM - dm); for (let j = 0; j < 4; j++) { const st = lag + j * 0.075, q = clamp((u - st + 0.225 * (1 - ss(0, 0.2, u)) * 0) / (1 - 0.34 - 0.225)), g = q * q * (1.35 - 0.35 * q), r = l[2] * (j ? 0.62 + 0.1 * j : 0.7) * lerp(1, 0.2, g) * (1 - ss(0.86, 1, g)), nx = (l[1] - to[1]) / ds[i], ny = -(l[0] - to[0]) / ds[i], bow = Math.sin(Math.PI * g) * S * 0.13 * (hash(c.seed + i * 3) * 2 - 1);
      if (j === 0) { Q.push([lerp(l[0], to[0], g) + nx * bow, lerp(l[1], to[1], g) + ny * bow, l[2] * lerp(1, 0.2, g) * (1 - ss(0.86, 1, g)), lerp(l[3], 2.4, ss(0, 0.5, g)), lerp(l[4], Math.atan2(to[1] - l[1], to[0] - l[0]), ss(0, 0.25, g))]); continue; }
      Q.push([lerp(l[0], to[0], g) + nx * bow, lerp(l[1], to[1], g) + ny * bow, r * ss(0, 0.12, u) * 0.8, 1 + 1.5 * ss(0, 0.5, g), Math.atan2(to[1] - l[1], to[0] - l[0])]); } });
  return mass(Q, { S, seed: c.seed, tear: ss(0.5, 1, c.u) * (1 - u), warp: (0.12 + 0.6 * c.u) * (1 - 0.6 * u), op: 0.96 });
}
