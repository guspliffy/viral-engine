// THE BROOM of "Pesta, the plague child" (M2, 28 Dec 2026): the beast of the film. Use it through LIB/legend-pc-tools.mjs (USAGE there).
// DESIGN: everything lives in the broom's own frame: tie = 0, D = away from the foot, N = D turned clockwise (twigs up: N = screen right), unit k.
//   A twig is a CHAIN of 5-6 joints: free pose (angles: fan + kinks + claw curl) and reach pose (a bow that ends straight down on its own floor point),
//   mixed joint by joint; then the drag, the crawl (the last two knuckles lift and tap, one finger after the other), the shiver; last the floor line that
//   nobody passes. Layers: hair-thin twigs, back twigs (dark), dark heart, mid, front, handle, neck, withies, braids.
//   F2 (28 Dec 2026): a twig is a LIVING BRANCH: one smooth line through its joints (limb), thumb-thick to a needle, one-sided knots, spurs (some broken off), side twigs
//   grown together with it in ONE outline (paint-order stroke). Five LEADERS (fan items with lead: true) are the fingers of the hand; all others are 1 : 3 thinner.
import * as PC from "../../legend-pc-look.mjs";
const { M, E, hash, lerp, clamp, mix } = PC;
const r1 = (v) => Math.round(v * 10) / 10, P2 = (p) => `${r1(p[0])} ${r1(p[1])}`;
// path data in relative numbers with one decimal (a third smaller, same picture)
const f1 = (v) => { const q = Math.round(v) / 10; return q === 0 ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
const rel = (a, cmd) => { let x = Math.round(a[0][0] * 10), y = Math.round(a[0][1] * 10), s = `M${f1(x)} ${f1(y)}${cmd}`; for (let i = 1; i < a.length; i++) { const u = Math.round(a[i][0] * 10), v = Math.round(a[i][1] * 10), dx = f1(u - x), dy = f1(v - y); s += (i > 1 && dx[0] !== "-" ? " " : "") + dx + (dy[0] === "-" ? "" : " ") + dy; x = u; y = v; } return s; };
export const poly = (a) => rel(a, "l") + "z";
export const line = (a) => rel(a, "l");
export const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s];
const mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const J = (s, a = 1) => (hash(s) * 2 - 1) * a;
// soft curve through points (Catmull-Rom; low tension: knuckles stay knuckles)
export const curve = (a, closed = true, ten = 0.42) => {
  const N = a.length, G = (i) => (closed ? a[(i + N) % N] : a[clamp(i, 0, N - 1)]), R10 = (v) => Math.round(v * 10); let x = R10(a[0][0]), y = R10(a[0][1]), d = `M${f1(x)} ${f1(y)}c`, first = true;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p0 = G(i - 1), p1 = G(i), p2 = G(i + 1), p3 = G(i + 2); const sl = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 0.36, tq = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Math.min(ten / 3, sl / l); }, ta = tq(p0, p2), tb = tq(p1, p3); for (const p of [[p1[0] + (p2[0] - p0[0]) * ta, p1[1] + (p2[1] - p0[1]) * ta], [p2[0] - (p3[0] - p1[0]) * tb, p2[1] - (p3[1] - p1[1]) * tb], p2]) { const dx = f1(R10(p[0]) - x), dy = f1(R10(p[1]) - y); d += (!first && dx[0] !== "-" ? " " : "") + dx + (dy[0] === "-" ? "" : " ") + dy; first = false; } x = R10(p2[0]); y = R10(p2[1]); }
  return d + (closed ? "z" : "");
};

// ---------- a branch. Smooth path through control points in cheap numbers (uniform b-spline as q + t; the controls sit on even tenths, so nothing drifts)
const ev = (v) => Math.round(v * 5) * 2;
export function bs(a, b = null) {
  let x = ev(a[0][0]), y = ev(a[0][1]), s = `M${f1(x)} ${f1(y)}`;
  const put = (u, v, sep) => { const dx = f1(u - x), dy = f1(v - y); return (sep && dx[0] !== "-" ? " " : "") + dx + (dy[0] === "-" ? "" : " ") + dy; };
  const run = (q) => { const n = q.length; if (!n) return; if (n === 1) { const u = ev(q[0][0]), v = ev(q[0][1]); s += "l" + put(u, v); x = u; y = v; return; }
    for (let i = 0; i < n - 1; i++) { const cx = ev(q[i][0]), cy = ev(q[i][1]), last = i === n - 2, ex = ev(q[i + 1][0]), ey = ev(q[i + 1][1]), mx = last ? ex : (cx + ex) / 2, my = last ? ey : (cy + ey) / 2; s += i === 0 ? "q" + put(cx, cy) + put(mx, my, 1) : (i === 1 ? "t" : "") + put(mx, my, i > 1); x = mx; y = my; } };
  run(a.slice(1)); if (b) { run(b); s += "z"; } return s;
}
const US = { 4: [0, 0.14, 0.5, 0.86], 2: [0, 0.5], 3: [0, 0.3, 0.7] };
// the living line through the joints P (widths w): { C centre, nr normals, hl, hr half widths left / right, s 0..1 }
export function limb(P, w, { m = 4, seed = 1, maxY = null, knot = 0.3, soft = false } = {}) {
  const N = P.length - 1, Tn = [], C = [], W = [], ix = [], U = US[m], cy = (p) => (maxY !== null && p[1] > maxY ? [p[0], maxY] : p);
  for (let i = 0; i <= N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], la = i ? Math.hypot(P[i][0] - a[0], P[i][1] - a[1]) : 1e9, lb = i < N ? Math.hypot(b[0] - P[i][0], b[1] - P[i][1]) : 1e9, d = unit([b[0] - a[0], b[1] - a[1]]), q = Math.min(la, lb) * (!soft && i && i < N && hash(seed + i * 6.1) > 0.4 ? 0.36 : 1.0); Tn.push([d[0] * q, d[1] * q]); }
  for (let i = 0; i < N; i++) for (const u of U) { const v = u * u * (3 - 2 * u), a = u * (1 - u) * (1 - u), b = u * u * (u - 1); C.push(cy([0, 1].map((c) => lerp(P[i][c], P[i + 1][c], v) + a * Tn[i][c] + b * Tn[i + 1][c]))); W.push(lerp(w[i], w[i + 1], u) * (u === 0.5 ? 0.94 : 1) * (1 + J(seed + i * 3.1 + u * 7, 0.07))); ix.push(i + u); }
  C.push(cy(P[N])); W.push(w[N]); ix.push(N); const n = C.length - 1, nr = C.map((_, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], d = unit([b[0] - a[0], b[1] - a[1]]); return [-d[1], d[0]]; }), kn = (i, q) => { const j = Math.round(ix[i]), d = Math.abs(ix[i] - j); if (j < 1 || j >= N || hash(seed + j * 2.7) < 0.42 || (hash(seed + j * 8.3) > 0.5 ? 1 : -1) !== q) return 1; return 1 + knot * (d < 0.05 ? 1 : d < 0.2 ? 0.45 : 0) * (0.6 + 0.8 * hash(seed + j)); };
  return { C, nr, n, hl: W.map((v, i) => v / 2 * kn(i, 1)), hr: W.map((v, i) => v / 2 * kn(i, -1)), s: ix.map((v) => v / N), ix, W, maxY };
}
const off = (B, i, v) => { const h = v >= 0 ? B.hl[i] : B.hr[i], p = add(B.C[i], B.nr[i], v * h); return B.maxY !== null && p[1] > B.maxY ? [p[0], B.maxY] : p; };
// cut: 1 = the end goes on behind something, 2 = the beginning too: round ends there, no needle
const outline = (B, cut) => { const L = [], R = [], e = cut ? B.n : B.n - 1, cap = (i, q) => add(B.C[i], [B.nr[i][1], -B.nr[i][0]], q * B.W[i] * 0.55); for (let i = 0; i <= e; i++) { L.push(off(B, i, 1)); R.push(off(B, i, -1)); } R.reverse(); if (!cut) { L.push(B.C[B.n]); return bs(L, R); } return cut === 2 ? bs([cap(0, -1), ...L, cap(B.n, 1), ...R, cap(0, -1)]) : bs([...L, cap(B.n, 1), ...R]) + "z"; };
// a stripe of light or shadow along one flank: follows the light as the branch turns, swells and thins, never jumps
function flank(B, dir, tau, { from = 0, seed = 1, wav = 0.35, out = 0.95, bias = 0.15, env = null } = {}) {
  let d = ""; const lit = B.C.map((c, i) => { const to = typeof dir === "function" ? dir(c) : dir; return B.nr[i][0] * to[0] + B.nr[i][1] * to[1]; });
  for (const q of [1, -1]) { let A = [], I = []; const end = () => { if (A.length > 2) d += q > 0 ? bs(A, I.reverse()) : bs(I, A.reverse()); A = []; I = []; };
    for (let i = 0; i <= B.n; i++) { const s = B.s[i], e = sm((q * lit[i] + bias) / 0.65) * (env ? env(s) : 1) * Math.min(1, (s - from) * 9 + 0.05) * (i === B.n ? 0 : 1), th = tau * e * (1 + wav * Math.sin(B.ix[i] * 2.3 + seed * 1.7)); if (e > 0.03) { A.push(off(B, i, q * out)); I.push(off(B, i, q * (out - 2 * th))); } else { if (A.length) { A.push(off(B, i, q * out)); I.push(off(B, i, q * out)); } end(); if (i < B.n) { A.push(off(B, i, q * out)); I.push(off(B, i, q * out)); if (e <= 0) { A = []; I = []; } } } }
    end(); }
  return d;
}
// P joints, w = full widths at the joints, o { fill, dark, edge, tip, ink, lw, light: [x, y], det 0..2, seed, rim, under, maxY, spurs, kids: [{ P, w, seed }] (side twigs, grown together with it), cut }
export function drawTwig(P, w, o) {
  const det = o.det ?? 1, seed = o.seed ?? 1, m = o.m ?? (det > 1 ? 4 : det === 1 ? 3 : 2), B = limb(P, w, { m, seed, maxY: o.maxY ?? null, soft: o.soft }), all = [B, ...(o.kids ?? []).map((q) => limb(q.P, q.w, { m: 2, seed: q.seed ?? seed + 9, maxY: q.maxY ?? o.maxY ?? null }))];
  let d = "", stub = ""; const ns = o.spurs ?? 0;
  // spurs: short side shoots, half of them broken off
  for (let q = 0; q < ns; q++) { const i = Math.min(B.n - 2, Math.round((0.16 + 0.66 * (q + hash(seed + q * 4.7)) / ns) * B.n)), sd = hash(seed + q * 3.9) > 0.5 ? 1 : -1, brk = hash(seed + q * 9.7) > 0.5, h = (B.hl[i] + B.hr[i]) / 2, L = h * (brk ? 2.6 + 1.6 * hash(seed + q) : 5 + 5 * hash(seed + q)), a = sd * (0.55 + 0.45 * hash(seed + q * 5.1)), t = [B.nr[i][1], -B.nr[i][0]], dr = (x) => [t[0] * Math.cos(x) - t[1] * Math.sin(x), t[0] * Math.sin(x) + t[1] * Math.cos(x)], d0 = dr(a), d1 = dr(a * 0.45), p1 = add(B.C[i], d0, L * 0.5), p2 = add(p1, d1, L * 0.5), S = limb([B.C[i], p1, p2], [h * 1.15, h * 0.85, brk ? h * 0.66 : h * 0.12], { m: 2, seed: seed + q, maxY: o.maxY ?? null, knot: 0 }); d += outline(S, brk); if (brk && det > 1) stub += poly([off(S, S.n, 0.7), add(off(S, S.n, 0), d1, h * 0.2), off(S, S.n, -0.7), add(off(S, S.n, 0), d1, -h * 0.18)]); else if (!brk) all.push(S); }
  d = all.map((b, i) => (i <= (o.kids ?? []).length ? outline(b, i === 0 ? o.cut : 0) : "")).join("") + d;
  let s = `<path d="${d}" fill="${o.fill}" stroke="${o.ink}" stroke-width="${r1(o.lw * 1.7)}" paint-order="stroke" stroke-linejoin="round"/>`; if (!det) return s;
  const to = o.light ? (c) => unit([o.light[0] - c[0], o.light[1] - c[1]]) : [-0.5, -0.86], away = o.light ? (c) => { const v = to(c); return [-v[0], -v[1]]; } : [0.5, 0.86], F = (dir, tau, x = {}) => all.map((b, i) => flank(b, dir, tau, { seed: seed + i, from: i ? 0.1 : 0, ...x })).join("");
  if (det >= 1) s += `<path d="${F(away, 0.44, { wav: 0.22, out: 0.98, bias: 0.3 })}" fill="${o.dark}"/>`;
  if (det > 1) { let g = ""; all.forEach((b, i) => { for (let j = 0; j < (i ? 1 : 3); j++) { let a = 1 + Math.floor(hash(seed + j * 5 + i) * 4); while (a < b.n * 0.72) { const e = Math.min(Math.floor(b.n * 0.8), a + 4 + Math.floor(hash(seed + a + j) * 6)), v = [-0.1, 0.4, -0.5][j] + J(seed + a * 1.3 + j, 0.16), q = []; if (b.W[a] < o.lw * 2.2) break; for (let c = a; c <= e; c += 1) q.push(off(b, c, v + 0.14 * Math.sin(c * 0.9 + j))); if (q.length > 2) g += bs(q); a = e + 1 + Math.floor(hash(seed + a * 3) * 4); } } });
    // knots: an eye on one side, no ring
    const N = P.length - 1; for (let j = 1; j < N - 1; j++) { if (hash(seed + j * 2.7) < 0.42) continue; const i = B.ix.indexOf(j), q = hash(seed + j * 8.3) > 0.5 ? 1 : -1, h = B.W[i] / 2; if (h < o.lw * 1.3) continue; g += bs([off(B, i - 1, q * 0.75), off(B, i, q * 0.12), off(B, i + 1, q * 0.7)]) + bs([off(B, i - 1, q * 0.98), off(B, i, q * 0.55), off(B, i + 1, q * 0.98)]); }
    if (g) s += `<path d="${g}" fill="none" stroke="${o.grain ?? o.ink}" stroke-width="${r1(Math.max(1, o.lw * 0.3))}" stroke-linecap="round" opacity=".8"/>`; }
  if (o.rim) s += `<path d="${F(away, 0.13, { from: 0.06, out: 0.97, bias: -0.1 })}" fill="${o.rim}"/>`;
  if (o.tip) { const L = [], R = [], i0 = Math.floor(B.n * 0.8); for (let i = i0; i < B.n; i++) { const e = i === i0 ? 0 : 0.94; L.push(off(B, i, e)); R.push(off(B, i, -e)); } if (L.length > 1 && !o.cut) s += `<path d="${bs([...L, B.C[B.n]], R.reverse())}" fill="${o.tip}"/>`; }
  if (o.edge) s += `<path d="${F(to, det > 1 ? 0.22 : det === 1 ? 0.26 : 0.32, { wav: 0.4, bias: 0.25 })}${stub}" fill="${o.edge}"/>`;
  if (o.under) s += `<path d="${F([0, 1], 0.2, { env: (u) => sm((u - 0.45) / 0.3) })}" fill="${o.under}"/>`;
  return s;
}
// a thin twig = one tapered strip, returns path data only (all strips wind the same way: they may share one path)
export const strip = (P, w0) => { const N = P.length - 1, L = [], R = []; for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[i + 1], d = unit([b[0] - a[0], b[1] - a[1]]), h = w0 / 2 * (1 - 0.75 * i / N); L.push([P[i][0] - d[1] * h, P[i][1] + d[0] * h]); R.push([P[i][0] + d[1] * h, P[i][1] - d[0] * h]); } return poly(L.concat([P[N]], R.reverse())); };

// the same, one smooth hair of a twig
export const wisp = (P, w0) => { const N = P.length - 1, L = [], R = []; for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[i + 1], d = unit([b[0] - a[0], b[1] - a[1]]), h = w0 / 2 * (1 - 0.8 * i / N); L.push([P[i][0] - d[1] * h, P[i][1] + d[0] * h]); R.push([P[i][0] + d[1] * h, P[i][1] - d[0] * h]); } return bs(L.concat([P[N]]), R.reverse()); };

// ---------- the pose of the crown
// finger bump: one after the other along the fan; small crawl = few fingers, but whole gestures
export function finger(t, i, b, crawl, seed) {
  if (crawl <= 0) return 0;
  const T = lerp(3.4, 1.7, crawl), x = t / T - b * 0.38 + hash(seed + i * 5.3) * lerp(1, 0.18, crawl) + 7, c = Math.floor(x), f = (x - c) / 0.52;
  if (f >= 1) return 0;
  const on = sm((crawl * 1.5 + 0.06 - hash(seed + i * 13.7 + c * 3.1)) * 5);
  return on * Math.sin(Math.PI * Math.pow(f, 0.72)) ** 2;
}
const bez = (a, b, c, d, u) => { const v = 1 - u; return [0, 1].map((i) => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };
// g { D, N, reach, t, shiver, crawl, drag, floorY, k } c { start, al (angle from D to N), L, n, bend, claw, kink, target, b, i, z, seed }
function chain(g, c) {
  const { D, N, k } = g, dir = (a) => [D[0] * Math.cos(a) + N[0] * Math.sin(a), D[1] * Math.cos(a) + N[1] * Math.sin(a)], n = c.n, P = [c.start.slice()], S = [0]; let sum = 0;
  const ls = Array.from({ length: n }, (_, j) => (1.18 - 0.5 * j / n) * (1 + J(c.seed + j * 2.3, 0.2))); ls.forEach((v) => { sum += v; }); let acc = 0; ls.forEach((v) => { acc += v; S.push(acc / sum); });
  // one long uneven bow with two or three waves of its own; a few joints where it changes its mind; the leaders bend in the knuckles like a finger
  const fr = 5.5 + 4 * hash(c.seed + 16), ph = c.b * 1.5 + J(c.seed, 1.7), jo = (j) => (hash(c.seed + j * 4.1) > 0.62 ? (hash(c.seed + j * 6.7) > 0.5 ? 1 : -1) * (0.8 + 0.8 * hash(c.seed + j)) : J(c.seed + j * 3.3, 0.35)), kc = (s) => (c.lead ? 0.12 * sm(s / 0.3) + 0.34 * sm((s - 0.34) / 0.1) + 0.42 * sm((s - 0.6) / 0.1) + 0.4 * sm((s - 0.8) / 0.1) : Math.pow(s, 1.7) + 0.35 * Math.pow(s, 5));
  for (let j = 0; j < n; j++) { const s = (S[j] + S[j + 1]) / 2; P.push(add(P[j], dir(c.al + c.bend * s + c.claw * kc(s) + c.kink * Math.min(1, 0.3 + 2.2 * s) * ((c.lead ? 1.7 : 2.9) * Math.sin(s * (fr + 2) + ph) + (c.lead ? 1 : 1.7) * jo(j))), c.L * (S[j + 1] - S[j]))); }
  if (g.floorY !== null) { const lim = g.floorY - (c.dz ?? 0) - k * (c.fk ? 0.06 : 0.2) - k * 0.1 * hash(c.seed + 15); let my = -1e9; for (const p of P) my = Math.max(my, p[1]); if (my > lim && lim > c.start[1] + 1) { const q = (lim - c.start[1]) / (my - c.start[1]); for (let j = 1; j <= n; j++) P[j] = [lerp(c.start[0], P[j][0], q), lerp(c.start[1], P[j][1], q)]; } }
  if (g.reach > 0 && c.target) {
    const T = c.target, q = Math.hypot(T[0] - c.start[0], T[1] - c.start[1]), c1 = add(c.start, dir(c.al * (c.fk ? 1 : 0.8)), q * (c.fk ? 0.4 : 0.34)), c2 = [T[0] - (T[0] - c.start[0]) * (0.1 + 0.12 * hash(c.seed + 3)), T[1] - q * (0.24 + 0.08 * hash(c.seed + 4))];
    for (let j = 1; j <= n; j++) {
      let p = bez(c.start, c1, c2, T, S[j]); const a = bez(c.start, c1, c2, T, Math.max(0, S[j] - 0.04)), b = bez(c.start, c1, c2, T, Math.min(1, S[j] + 0.04)), nn = unit([-(b[1] - a[1]), b[0] - a[0]]);
      if (j < n) p = add(p, nn, q * Math.sin(Math.PI * Math.pow(S[j], 0.8)) * ((c.lead ? 0.034 : 0.05) * Math.sin(S[j] * (fr + 2.5) + ph) + 0.036 * jo(j)));
      P[j] = mid(P[j], p, g.reach);
    }
  }
  const sd = c.b >= 0 ? 1 : -1, up = N[0] >= 0 ? 1 : -1;
  // drag: the strokes bend them, the ends most
  if (g.drag) for (let j = 1; j <= n; j++) { const s = Math.pow(S[j], 1.7) * (0.8 + 0.4 * hash(c.seed + 9)); P[j] = add(P[j], g.drag, s); }
  // crawl: the third last joint lifts, the next one follows, last the end taps: one after the other
  const [f, f2, f3] = c.f ?? [0, 0, 0], rot = (m, a) => { const [ox, oy] = P[m], co = Math.cos(a), si = Math.sin(a); for (let j = m + 1; j <= n; j++) { const x = P[j][0] - ox, y = P[j][1] - oy; P[j] = [ox + x * co - y * si, oy + x * si + y * co]; } };
  if ((f || f2 || f3) && n > 2) { rot(n - 3 < 1 ? 1 : n - 3, -sd * up * f * 0.34 * (g.reach > 0.5 ? -1 : 1)); rot(n - 2, -sd * up * f2 * 0.3 * (g.reach > 0.5 ? -1 : 1)); rot(n - 1, sd * up * f3 * 0.75 * (g.reach > 0.5 ? -1 : 1)); }
  if (g.shiver) { const a = g.shiver, w = 46 + 22 * hash(c.seed + 6), ph = hash(c.seed + 7) * 6.3; rot(Math.max(1, n - 3), a * 0.028 * Math.sin(g.t * w + ph)); rot(n - 1, a * 0.075 * Math.sin(g.t * w * 1.31 + ph * 2)); }
  // the floor nobody passes (each finger has its own depth on the floor)
  if (g.floorY !== null) { const fy = g.floorY - (c.dz ?? 0); for (let j = 1; j <= n; j++) { const lim = fy - (j < n ? k * 0.012 * (n - j) : 0); if (P[j][1] > lim) P[j][1] = lim; } }
  return P;
}
// b = -1..1 over the fan (stratified), z 1 front .. 0 back
export function pose(o) {
  const { tie, foot, k, open = 1, claw = 0, lean = 0, reach = 0, floor = null, gap = 0, crawl = 0, shiver = 0, drag = null, seed = 1, t = 0, len = 1.85, wide = 1.25, deep = 0.13, lod = 2 } = o;
  const D = unit([tie[0] - foot[0], tie[1] - foot[1]]), N = [-D[1], D[0]], R = 0.145 * k, g = { D, N, k, reach: sm(reach), t, shiver, crawl, drag, floorY: floor === null ? null : floor - gap };
  const big = [26, 23, 28][lod], fan = [], thin = [], op = 0.1 + 0.9 * open;
  const one = (i, b, z, sd, L, n, fork, short = 0, lead = false) => {
    const bn = Math.tanh(2.3 * (b + lean * 1.25)), start = add(add(tie, N, b * R * 0.94), D, k * (0.02 + 0.03 * z)), dz = k * deep * Math.pow(1 - z, 1.4) * (1 + 0.25 * J(sd + 8));
    const f = [0, 0.14, 0.27].map((q) => finger(t - q, i, b, crawl, seed)), tx = tie[0] + D[0] * k * 0.55 + (Math.abs(N[0]) < 0.02 ? 0.02 : N[0]) * Math.sign(b || 1) * Math.pow(Math.abs(b), 0.86) * k * wide * (0.45 + 0.55 * op) * (0.94 + 0.16 * hash(sd + 11)) + J(sd + 12, k * 0.05), target = g.floorY === null ? null : [tx, g.floorY - dz - k * 0.16 * Math.pow(Math.abs(b), 3)]; if (short && target) { const q = 0.42 + 0.34 * hash(sd + 14); target[0] = lerp(start[0], tx, q); target[1] = lerp(start[1], target[1], q); }
    const c = { start, al: b * (0.1 + 0.96 * op) * (0.94 + 0.12 * hash(sd + 1)), bend: b * 0.42 * open + J(sd + 2, 0.12) * op, claw: claw * bn * (1.75 + 0.35 * hash(sd + 13)) * (short ? 0.45 : 1), kink: 0.17 * (0.35 + 0.65 * open), L: L * k * (short ? 1 - 0.35 * claw : 1 - 0.5 * claw * Math.max(0, Math.min(1, b * lean * 1.3))), n, target, b: b || 0.01, i, z, seed: sd, f, dz, lead };
    const P = chain(g, c), it = { P, b, z, w: 0, forks: [], sd, f, lead, maxY: g.floorY === null ? null : g.floorY - dz };
    if (fork) for (let q = 0; q < fork; q++) {
      const m = 3 + (hash(sd + 21 + q) > 0.5 ? 1 : 0) + (q ? 1 : 0), side = (b > 0 ? 1 : -1) * (hash(sd + 22) > 0.25 ? 1 : -1) * (q ? -1 : 1); if (m >= n) continue;
      const v = [P[m + 1][0] - P[m][0], P[m + 1][1] - P[m][1]], al = Math.atan2(v[0] * N[0] + v[1] * N[1], v[0] * D[0] + v[1] * D[1]), LL = c.L * (0.36 - 0.06 * q) * (1 - 0.3 * claw * (1 - g.reach)) * (0.8 + 0.4 * hash(sd + 23 + q));
      const T2 = target && [P[n][0] + side * (N[0] < 0 ? -1 : 1) * k * (0.06 + 0.07 * hash(sd + 25 + q)), target[1] - k * 0.05 * hash(sd + 26 + q)];
      it.forks.push({ m, P: chain({ ...g, drag: drag && [drag[0] * 0.35, drag[1] * 0.35] }, { start: P[m], fk: 1, al: al + side * 0.42, bend: -side * 0.3, claw: claw * bn * 0.5, kink: 0.2 * (0.35 + 0.65 * open), L: LL, n: 3, target: T2, b, i: i + 40, z, seed: sd + 31 + q, f: f.map((v) => v * 0.6), dz }) });
    }
    return it;
  };
  const LD = [0.09, 0.29, 0.5, 0.71, 0.91].map((v) => Math.floor(v * big)); // the five fingers of the hand
  for (let i = 0; i < big; i++) { const le = LD.indexOf(i), lead = le >= 0, u = (i + 0.5 + J(seed + i * 3.7, lead ? 0.12 : 0.32)) / big * 2 - 1, z = lead ? 1 : ((i % 3) / 2 * 0.8 + 0.2 * hash(seed + i * 9.1)) * 0.96, sd = seed * 17 + i * 41.3; fan.push(one(i, u, z, sd, len * (lead ? 1.12 * [0.9, 1.02, 1.08, 1, 0.84][le] : (0.72 + 0.34 * hash(sd)) * (1 - 0.32 * Math.abs(u * u * u))), lod ? (lead ? 7 : 6 + (hash(sd + 5) > 0.55 ? 1 : 0)) : 4, lod === 0 ? 0 : lead ? 1 : z > 0.35 ? (lod === 2 && hash(sd + 20) > 0.45 ? 2 : 1) : 0, 0, lead)); }
  const tn = [16, 18, 46][lod]; for (let i = 0; i < tn; i++) { const u = (i + 0.5 + J(seed + i * 5.7, 0.45)) / tn * 2 - 1, sd = seed * 23 + i * 29.7 + 500; thin.push(one(100 + i, u, hash(sd + 4) * 0.9, sd, len * (0.34 + 0.3 * hash(sd)), lod ? 4 : 3, 0, 1)); }
  return { D, N, R, fan, thin, g };
}

// ---------- the handle: crooked (three bends that sit at the same places in every shot), tie and foot are exact
export function handleAt(tie, foot, k, u) {
  const L = Math.hypot(foot[0] - tie[0], foot[1] - tie[1]), D = unit([foot[0] - tie[0], foot[1] - tie[1]]), N = [D[1], -D[0]], x = u * L / k, e = Math.min(1, x / 0.45) * Math.min(1, Math.max(0, L / k - x) / 0.35);
  return add(add(tie, D, u * L), N, k * sm(e) * (0.098 * Math.sin(x * 2.9 + 0.7) + 0.036 * Math.sin(x * 6.4 + 2.2)));
}
// barkless, twisted like rope by the wind, knots, thick and thin; worn dark and smooth where hands go (.45 .. 1.75 k from the tie). x = distance from the tie in k: the same wood in every shot
const KNOTS = [[0.6, 1], [1.02, -1], [1.62, 1], [2.05, -1], [2.62, 1], [3.1, -1]], bump = (d, w) => Math.exp(-(d / w) * (d / w));
export function handle(o) {
  const { tie, foot, k, lod = 2, light = null, edge, rim, lw } = o, L = Math.hypot(foot[0] - tie[0], foot[1] - tie[1]) / k, n = Math.max(6, Math.round(L * [2.5, 6, 10][lod])), C = [], nr = [], base = mix(M.twigS, M.twig, 0.75), X = [];
  for (let i = 0; i <= n; i++) { C.push(handleAt(tie, foot, k, i / n)); X.push(i / n * L); }
  for (let i = 0; i <= n; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], d = unit([b[0] - a[0], b[1] - a[1]]); nr.push([-d[1], d[0]]); }
  const GP = 0.31, GL = 0.5, g0 = (j) => 0.12 + j * GP + J(j * 3.7 + 2, 0.05), hw = (x, q) => { let h = 0.053 + 0.007 * Math.sin(x * 3.3 + 1) + 0.004 * Math.sin(x * 8.1 + q * 2); for (const [c, s] of KNOTS) h += (s === q ? 0.017 : -0.004) * bump(x - c, 0.075); for (let j = 0; j * GP < L; j++) h -= 0.007 * bump(x - g0(j) - (q > 0 ? 0 : GL), 0.04); return k * h * (x > L - 0.05 ? 0.8 : 1); };
  const B = { C, nr, n, hl: X.map((x) => hw(x, 1)), hr: X.map((x) => hw(x, -1)), s: X.map((x) => x / L), ix: X.map((x) => x * 5), maxY: null }, body = bs([...C.map((_, i) => off(B, i, 1)), add(C[n], [nr[n][1], -nr[n][0]], k * 0.02)], C.map((_, i) => off(B, n - i, -1)));
  let s = `<path d="${body}" fill="${base}" stroke="${E.ink}" stroke-width="${r1(lw * 1.25)}" stroke-linejoin="round"/>`;
  const to = light ? (c) => unit([light[0] - c[0], light[1] - c[1]]) : [-0.75, -0.66], away = light ? (c) => { const v = to(c); return [-v[0], -v[1]]; } : [0.75, 0.66];
  if (!lod) return s + `<path d="${flank(B, to, 0.3)}" fill="${edge}" opacity=".8"/>`;
  // a point on the wood: x along (k), v across (-1 .. 1)
  const at = (x, v) => { const u = clamp(x / L) * n, i = Math.min(n - 1, Math.floor(u)), f = u - i; return mid(off(B, i, v), off(B, i + 1, v), f); }, patch = (x0, x1, v0, v1, sd, m = 9) => { const a = [], b = []; for (let i = 0; i <= m; i++) { const u = i / m, x = lerp(x0, x1, u), e = Math.sin(Math.PI * u) ** 0.4, c = (v0 + v1) / 2; a.push(at(x, lerp(c, v0, e) + J(sd + i, 0.08))); b.push(at(x, lerp(c, v1, e) + J(sd + i * 3, 0.08))); } return bs(a, b.reverse()); };
  s += `<path d="${flank(B, away, 0.42, { wav: 0.3, out: 0.97, bias: 0.3 })}" fill="${mix(M.twigS, M.twigD, 0.35)}"/>`;
  if (L > 1) s += `<path d="${patch(0.42, Math.min(L * 0.9, 1.8), -0.95, 0.94, 3, 12)}" fill="${mix(M.twigS, M.twigD, 0.6)}"/>`;
  // the twist: grooves that run round the wood, each with its shadow below and a lit lip above
  let gr = "", sh = "", lip = "", fine = ""; const m = lod > 1 ? 7 : 5;
  for (let j = -1; j * GP < L; j++) { const x0 = g0(j), G = [], S = [], I = [], F = []; for (let i = 0; i <= m; i++) { const u = i / m, x = x0 + GL * u, v = 0.99 * Math.cos(Math.PI * u), e = Math.sin(Math.PI * u); if (x < 0 || x > L) continue; G.push([x, v, e]); } if (G.length < 3) continue;
    gr += bs(G.map(([x, v, e]) => at(x - 0.011 * e, v)), G.slice().reverse().map(([x, v, e]) => at(x + 0.011 * e, v))); sh += bs(G.map(([x, v]) => at(x, v)), G.slice().reverse().map(([x, v, e]) => at(x + (0.05 + 0.05 * hash(j + 3)) * e, v)));
    lip += bs(G.map(([x, v, e]) => at(x - 0.02 * e, v)), G.slice().reverse().map(([x, v, e]) => at(x - (0.034 + 0.016 * hash(j + 5)) * e, v))); if (lod > 1) for (const q of [0.33, 0.62]) fine += bs(G.map(([x, v]) => at(Math.min(L, x + GP * q + 0.02 * v), v * 0.86)).slice(1, -1)); }
  s += `<path d="${sh}" fill="${M.twigD}"/><path d="${lip}" fill="${mix(M.twig, M.twigL, 0.45)}"/><path d="${gr}" fill="${E.ink}"/>`; if (fine) s += `<path d="${fine}" fill="none" stroke="${E.ink}" stroke-width="${r1(Math.max(1, lw * 0.3))}" stroke-linecap="round" opacity=".7"/>`;
  if (rim) s += `<path d="${flank(B, away, 0.12)}" fill="${rim}"/>`;
  s += `<path d="${flank(B, to, 0.17, { wav: 0.55 })}" fill="${edge}"/>`;
  for (const [x, q] of KNOTS) { if (x > L - 0.1) continue; const p = at(x, q * 0.42), a = at(x - 0.05, q * 0.42), b = at(x + 0.05, q * 0.42), an = Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3, h = k * 0.052; s += `<g transform="translate(${P2(p)}) rotate(${r1(an + q * 14)})" stroke="${E.ink}" stroke-width="${r1(Math.max(1, lw * 0.36))}"><ellipse rx="${r1(h * 0.86)}" ry="${r1(h * 0.46)}" fill="${M.twigS}"/><ellipse rx="${r1(h * 0.44)}" ry="${r1(h * 0.22)}" fill="${E.black}"/>${lod > 1 ? `<path d="M${r1(-h * 1.3)} ${r1(h * 0.2)}q${r1(h * 0.5)} ${r1(-h * 0.95)} ${r1(h * 1.3)} ${r1(-h * 0.85)}t${r1(h * 1.4)} ${r1(h * 0.7)}" fill="none"/>` : ""}</g>`; }
  return s;
}

// ---------- a small hair braid with a bow
export function braid(o) {
  const { at, ang, L, w, col, rib, lod, lw, sway, seed } = o, C = (s) => { const a = ang + sway * s; return [at[0] + Math.sin(a) * L * s + Math.sin(s * 3 + seed) * w * 0.25, at[1] + Math.cos(a) * L * s]; };
  const lt = mix(col, "#ffffff", 0.32), dk = mix(col, E.ink, 0.42); let s = "";
  if (!lod) return `<path d="${line([C(0), C(0.5), C(1)])}" stroke="${E.ink}" stroke-width="${r1(w * 1.5)}" fill="none"/><path d="${line([C(0), C(0.5), C(1)])}" stroke="${col}" stroke-width="${r1(w * 0.9)}" fill="none"/>${bow(C(0.8), w * 1.9, ang + sway, rib, lw * 0.7, sway, 0)}`;
  const m = Math.round(L * 0.8 / (w * (lod > 1 ? 0.62 : 0.86))), T = (i) => i / m * 0.8;
  // tuft
  const e = C(0.78), a = ang + sway * 1.2, f = [Math.sin(a), Math.cos(a)], g = [f[1], -f[0]], tl = L * 0.3, tp = (u, v) => add(add(e, f, u * tl), g, v * w);
  s += `<path d="${curve([tp(0, -0.3), tp(0.4, -0.52), tp(0.78, -0.28), tp(1.02, -0.36), tp(0.84, 0), tp(1.12, 0.12), tp(0.8, 0.3), tp(0.92, 0.5), tp(0.4, 0.5), tp(0, 0.3)], true, 0.7)}" fill="${col}" stroke="${E.ink}" stroke-width="${r1(lw * 0.8)}" stroke-linejoin="round"/><path d="${line([tp(0.1, 0), tp(0.5, -0.12), tp(0.86, 0.02)])}${line([tp(0.2, 0.2), tp(0.6, 0.24)])}" fill="none" stroke="${dk}" stroke-width="${r1(lw * 0.5)}"/>`;
  let li = "", ds = "";
  for (let i = 0; i < m; i++) {
    const c = C(T(i)), c2 = C(T(i + 1)), d = unit([c2[0] - c[0], c2[1] - c[1]]), q = i % 2 ? 1 : -1, nn = [d[1] * q, -d[0] * q], h = w * (lod > 1 ? 0.62 : 0.86), wd = w * (0.62 - 0.14 * i / m), p = (u, v) => add(add(c, d, u * h), nn, v * wd);
    s += `<path d="${curve([p(-0.25, 0.25), p(0.05, 0.92), p(0.75, 1), p(1.5, 0.3), p(1.85, -0.4), p(1.0, -0.42), p(0.35, -0.1)], true, 0.85)}" fill="${col}" stroke="${E.ink}" stroke-width="${r1(lw * 0.72)}"/>`;
    li += line([p(0.18, 0.62), p(0.7, 0.68), p(1.15, 0.3)]); if (lod > 1) ds += line([p(0.4, 0.2), p(0.95, 0.12), p(1.45, -0.14)]);
  }
  s += `<path d="${li}" fill="none" stroke="${lt}" stroke-width="${r1(w * 0.13)}" stroke-linecap="round" stroke-linejoin="round"/>` + (ds ? `<path d="${ds}" fill="none" stroke="${dk}" stroke-width="${r1(Math.max(1, lw * 0.4))}" stroke-linecap="round"/>` : "");
  return s + bow(C(0.8), w * 1.5, ang + sway, rib, lw, sway, lod);
}
export function bow(c, r, ang, col, lw, sway = 0, lod = 2) {
  const f = [Math.sin(ang * 0.6), Math.cos(ang * 0.6)], g = [f[1], -f[0]], p = (x, y) => add(add(c, g, x * r), f, y * r), dk = mix(col, E.ink, 0.36), lt = mix(col, "#ffffff", 0.35), sw = sway * 1.4, st = `stroke="${E.ink}" stroke-width="${r1(lw * 0.85)}" stroke-linejoin="round"`; let s = "";
  for (const q of [-1, 1]) { const L = q > 0 ? 2.05 : 2.4, x = (v, y) => p(q * v + sw * y * 0.6, y); s += `<path d="${curve([x(0.02, 0), x(0.3, L * 0.35), x(0.3, L * 0.7), x(0.42, L), x(0.62, L * 0.84), x(0.94, L * 0.92), x(0.74, L * 0.55), x(0.52, L * 0.26), x(0.2, -0.05)], true, 0.5)}" fill="${col}" ${st}/>`; if (lod) s += `<path d="${curve([x(0.12, 0.2), x(0.36, L * 0.4), x(0.36, L * 0.72), x(0.46, L * 0.9), x(0.5, L * 0.6), x(0.34, L * 0.25)], true, 0.5)}" fill="${dk}"/>`; }
  for (const q of [-1, 1]) { const x = (v, y) => p(q * v, y - 0.02); s += `<path d="${curve([x(0.05, -0.08), x(0.45, -0.5), x(1.02, -0.58), x(1.18, -0.1), x(0.98, 0.36), x(0.45, 0.24), x(0.05, 0.12)], true, 0.9)}" fill="${col}" ${st}/>`; if (lod) s += `<path d="${curve([x(0.3, 0), x(0.68, -0.22), x(0.92, -0.14), x(0.82, 0.16), x(0.5, 0.12)], true, 0.8)}" fill="${dk}"/><path d="${curve([x(0.4, -0.36), x(0.72, -0.48), x(0.98, -0.42)], false, 0.9)}" fill="none" stroke="${lt}" stroke-width="${r1(r * 0.08)}" stroke-linecap="round"/>`; }
  return s + `<path d="${curve([p(-0.2, -0.16), p(0, -0.22), p(0.2, -0.16), p(0.22, 0.12), p(0, 0.2), p(-0.22, 0.12)], true, 0.9)}" fill="${lod ? mix(col, "#ffffff", 0.1) : col}" ${st}/>`;
}

// ---------- fingers that come down along a line and wind round a wrist: { back, front }
// at = the wrist, r = half its thickness, ang = where the forearm goes (deg, 0 = screen right), from = where they come out, u 0..1, n fingers, w thickness
export function windRound({ at, r, ang = 0, from, u = 0, n = 5, w, k, lw, light = null, edge, t = 0, seed = 3, pitch = 0.62, turns = 1.8, det = 2, shiver = 0 }) {
  const a = ang * Math.PI / 180, ax = [Math.cos(a), Math.sin(a)], pr = [-ax[1], ax[0]], G = { back: "", front: "" }; if (u <= 0) return G;
  const side = (from[0] - at[0]) * pr[0] + (from[1] - at[1]) * pr[1] >= 0 ? 1 : -1, list = [];
  for (let i = 0; i < n; i++) {
    const ui = sm(clamp((u * (1 + 0.5) - 0.5 * i / Math.max(1, n - 1)) / 1)); if (ui <= 0.001) continue;
    const close = sm((ui - 0.72) / 0.28), rr = r * lerp(1.42, 1.06, close), off = (i - (n - 1) / 2) * r * pitch, sg = i % 2 ? -1 : 1, Q = [], tw = turns * (0.86 + 0.28 * hash(seed + i));
    const st = add(at, ax, off + J(seed + i, r * 0.2)), top = add(st, pr, side * rr), f0 = add(from, ax, J(seed + i * 3, r * 0.9) * 0.8), M1 = Math.max(3, Math.round(Math.hypot(top[0] - f0[0], top[1] - f0[1]) / (r * 1.15)));
    for (let j = 0; j < M1; j++) { const v = j / M1, zig = (j % 2 ? 1 : -1) * r * 0.1 * (j ? 1 : 0) * (0.6 + hash(seed + i * 7 + j)); Q.push([...add(mid(f0, top, v), ax, zig + Math.sin(v * Math.PI) * J(seed + i * 5, r * 0.55)), 0.6 * sg * (v > 0.6 ? 1 : 1)]); }
    const steps = Math.round(tw * 7); for (let j = 0; j <= steps; j++) { const ph = j / steps * tw * Math.PI * 2, z = Math.sin(ph) * sg, rk = rr * (1 + 0.05 * (j % 2 ? 1 : -1)); Q.push([...add(add(add(at, ax, off + r * 0.3 * ph / 6.28 + z * r * 0.26 + J(seed + i * 11 + j, r * 0.05)), pr, side * Math.cos(ph) * rk), [0, 0]), j === 0 ? 0.01 * sg : z]); }
    // grown so far
    const len = [0]; for (let j = 1; j < Q.length; j++) len.push(len[j - 1] + Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1])); const tot = len[len.length - 1] * ui, K = [];
    for (let j = 0; j < Q.length; j++) { if (len[j] < tot - 0.5) K.push(Q[j]); else { const v = clamp((tot - len[j - 1]) / (len[j] - len[j - 1] || 1)), p = Q[j - 1]; K.push([lerp(p[0], Q[j][0], v), lerp(p[1], Q[j][1], v), lerp(p[2], Q[j][2], v)]); break; } }
    if (K.length < 2) continue;
    if (shiver) K.forEach((p, j) => { p[0] += Math.sin(t * 51 + i * 2 + j) * shiver * r * 0.02; });
    const wd = K.map((_, j) => w * (0.82 + 0.3 * hash(seed + i * 2)) * Math.min(1, 0.12 + (tot - Math.min(tot, len[j])) / (r * 2.6)));
    // cut where it goes behind / comes in front
    const runs = []; let run = [0], z = K[1][2] >= 0; for (let j = 1; j < K.length; j++) { const zz = (K[j - 1][2] + K[j][2]) / 2 >= 0; if (j > 1 && zz !== z) { runs.push([run, z]); run = [j - 1]; z = zz; } run.push(j); } runs.push([run, z]);
    runs.forEach(([ix, fr], q) => list.push([ix.map((j) => K[j]), ix.map((j) => wd[j]), fr, i, q === runs.length - 1, q > 0]));
  }
  for (const [P, wd, fr, i, end, mid2] of list) { const s = ribbonTwig(P, wd, { fill: fr ? mix(M.twigS, M.twig, 0.75) : mix(M.twigS, M.twigD, 0.5), dark: fr ? mix(M.twigS, M.twigD, 0.5) : M.twigD, soft: true, start: mid2, edge: fr ? edge : mix(edge, M.twigD, 0.55), ink: E.ink, lw, light, seed: seed + i, det, end }); if (fr) G.front += s; else G.back += s; }
  return G;
}
// a twig whose end may be cut (it goes on behind something)
function ribbonTwig(P, w, o) {
  if (o.end) return drawTwig(P, w, { ...o, tip: M.twigD });
  const N = P.length - 1, d = unit([P[N][0] - P[N - 1][0], P[N][1] - P[N - 1][1]]); return drawTwig([...P, add(P[N], d, w[N] * 0.4)], [...w, w[N] * 0.8], { ...o, cut: o.start ? 2 : 1 });
}

// ---------- THE BROOM
const HAIR = () => [[M.hrA, M.brB], [M.hrB, M.brG], [M.wheat, M.RED], [M.hrC, M.brY], [M.hrD, M.brW]];
export function broom(o) {
  const { tie, foot, k, open = 1, braids = 4, t = 0, light = null, rim = null, seed = 1, grab = null, sway = 0, under = 0 } = o, near = o.near ?? k >= 440, lod = near ? 2 : k >= 160 ? 1 : 0;
  const lw = Math.max(lod ? 3 : 1.8, k * 0.0098), p = pose({ ...o, lod, seed }), { D, N, R } = p, edge = o.edge ?? (light ? mix(M.twigL, E.pool, 0.52) : mix(M.twigL, E.rimIce, 0.42)), T = { fill: M.twig, dark: M.twigS, tip: M.twigD, ink: E.ink, light, under: under > 0 ? mix(M.twig, E.pool, 0.75 * under) : null };
  const W = k * (o.thick ?? 1) * (lod ? 0.046 : 0.055), wd = (n, w0) => Array.from({ length: n + 1 }, (_, j) => w0 * (0.07 + 0.93 * Math.pow(1 - j / n, 0.62)));
  let crown = "", tips = [];
  // 1 the thin ones behind   2 back fingers   3 the dark heart   4 thin ones between   5 mid and front fingers
  const thinD = (f) => p.thin.filter(f).map((q) => wisp(q.P, W * (0.3 + 0.4 * hash(q.sd + 6)))).join("");
  crown += `<path d="${thinD((q) => q.z < 0.45)}" fill="${M.twigD}" stroke="${E.ink}" stroke-width="${r1(lw * 0.35)}"/>`;
  const by = p.fan.slice().sort((a, b) => a.z - b.z || Math.abs(b.b) - Math.abs(a.b));
  const warm = (c) => (light ? mix(c, E.flameO, 0.07) : c);
  const fing = (q, tone) => {
    const L = lod === 0 ? 0 : tone === 0 ? (lod > 1 ? 0.5 : 0) : lod > 1 ? (tone === 1 ? 1 : 2) : tone === 1 ? 0.5 : 1, rc = sm(o.reach ?? 0), w0 = W * (q.lead ? lerp(1.5, 1.6, rc) : lerp(0.5, 1.08, hash(q.sd + 2)) * [0.8, 0.95, lerp(1, 1.12, rc)][tone]), F = tone === 0 ? { ...T, fill: mix(M.twigS, M.twigD, 0.35), dark: M.twigD, edge: mix(M.twigS, edge, 0.42), rim: null, under: null } : { ...T, fill: warm(tone === 1 ? mix(M.twigS, M.twig, 0.55) : mix(M.twig, M.twigL, 0.16)), dark: tone === 1 ? mix(M.twigS, M.twigD, 0.4) : M.twigS, edge: tone === 1 ? mix(M.twig, edge, 0.72) : edge, rim: tone === 2 ? rim ?? (light ? mix(M.twig, E.rimIce, 0.26) : mix(M.twig, M.twigL, 0.7)) : null }, ww = wd(q.P.length - 1, w0);
    return drawTwig(q.P, ww, { ...F, det: L, m: lod === 1 && !q.lead ? 2 : undefined, lw: [0.7, 0.85, 1][tone] * lw, seed: q.sd, maxY: q.maxY, spurs: lod > 1 ? (tone ? (q.lead ? 2 : 3) : 1) : tone > 1 ? 1 : 0, kids: tone || lod > 1 ? q.forks.map((f, i) => ({ P: f.P, w: wd(3, ww[f.m] * 0.8), seed: q.sd + 50 + i })) : [] });
  };
  const tone = (q) => (q.z < 0.3 ? 0 : q.z < 0.68 ? 1 : 2);
  if (lod === 0) crown += `<path d="${p.fan.map((q) => wisp(q.P, W * (q.lead ? 1.7 : 0.9))).join("")}" fill="${M.twig}" stroke="${E.ink}" stroke-width="${r1(lw * 0.7)}" stroke-linejoin="round"/><path d="${p.fan.filter((q) => q.z > 0.4).map((q) => bs(q.P.slice(0, -1))).join("")}" fill="none" stroke="${edge}" stroke-width="${r1(W * 0.28)}" opacity=".75"/>`;
  else {
    for (const q of by) if (tone(q) === 0) crown += fing(q, 0);
    const hs = lerp(0.3, 0.42, sm(o.reach ?? 0)), H = p.fan.flatMap((q, i) => { const a = q.P, m = a.length - 1, x = hs * m * (i % 2 ? 1.12 : 0.78) * (1 - (0.62 - 0.4 * sm(o.reach ?? 0)) * Math.abs(q.b)), j = Math.floor(x); return [mid(a[j], a[j + 1], x - j)]; });
    crown += `<path d="${poly([add(tie, N, -R), ...H, add(tie, N, R)])}" fill="${M.twigD}"/>`;
    crown += `<path d="${thinD((q) => q.z >= 0.45)}" fill="${M.twigS}" stroke="${E.ink}" stroke-width="${r1(lw * 0.45)}" stroke-linejoin="round"/><path d="${p.thin.filter((q) => q.z >= 0.45).map((q) => bs(q.P.map((c, i) => { const a = q.P[Math.max(0, i - 1)], b = q.P[Math.min(4, i + 1)] ?? c, d = unit([b[0] - a[0], b[1] - a[1]]), to = light ? unit([light[0] - c[0], light[1] - c[1]]) : [-0.5, -0.86], h = clamp((-d[1] * to[0] + d[0] * to[1]) * 1.6, -1, 1) * W * 0.12; return [c[0] - d[1] * h, c[1] + d[0] * h]; }).slice(0, -1))).join("")}" fill="none" stroke="${mix(M.twig, edge, 0.35)}" stroke-width="${r1(W * 0.1)}"/>`;
    for (const q of by) if (tone(q) === 1) crown += fing(q, 1);
    for (const q of by) if (tone(q) === 2) crown += fing(q, 2);
  }
  for (const q of p.fan) tips.push(q.P[q.P.length - 1], ...q.forks.map((f) => f.P[3]));
  // the handle, the neck: the butt ends grow into the wood like roots
  const at = (v, u) => add(add(tie, N, v), D, u), hd = handle({ tie, foot, k, lod, light, edge, rim, lw }), hx = k * 0.055; let neck = "";
  if (lod) {
    const Lk = Math.hypot(foot[0] - tie[0], foot[1] - tie[1]) / k, hp = (x, q) => add(handleAt(tie, foot, k, Math.min(1, x / Lk)), N, q * hx), nk = [at(-R, 0.05 * k), at(-R * 1.02, -0.1 * k), mid(at(-R * 0.86, -0.3 * k), hp(0.3, -1.2), 0.5), hp(0.5, -1), hp(0.72, -0.4), hp(0.72, 0.4), hp(0.5, 1), mid(at(R * 0.86, -0.3 * k), hp(0.3, 1.2), 0.5), at(R * 1.02, -0.1 * k), at(R, 0.05 * k)];
    neck += `<path d="${curve(nk, true, 0.7)}" fill="${M.twigS}" stroke="${E.ink}" stroke-width="${r1(lw * 1.1)}" stroke-linejoin="round"/>`;
    // the butt ends: twigs that creep up the wood like roots, each one its own length
    const m = lod > 1 ? 11 : 6, ord = Array.from({ length: m }, (_, i) => i).sort((x, y) => hash(x * 3.7 + 1) - hash(y * 3.7 + 1));
    for (const i of ord) { const v = (i + 0.5) / m * 2 - 1, e = 0.42 + 0.5 * hash(seed + i * 3.1) * (1 - 0.5 * Math.abs(v)), tw = clamp(v * 0.75 + 0.45 * J(i * 2.3), -1, 1), w0 = k * lerp(0.03, 0.062, hash(i * 5.3 + 2)); neck += drawTwig([at(v * R * 0.93, 0.03 * k), at(v * R * 0.95, -0.12 * k), mid(at(lerp(v, tw, 0.4) * R * 0.8, -0.3 * k), hp(0.3, tw), 0.45), hp(e * 0.8, tw * 0.9), hp(e, tw * 0.5)], [1, 1, 0.8, 0.5, 0.1].map((q) => q * w0), { ...T, fill: mix(M.twigS, M.twig, 0.4 + 0.5 * hash(i)), dark: mix(M.twigS, M.twigD, 0.5), edge: mix(M.twig, edge, 0.75), tip: null, under: null, det: lod > 1 ? 1 : 0.5, lw: lw * 0.75, seed: i * 7 + 2 }); }
  }
  // two withies, three bands each, bulging towards the ground like a ring seen from a little above
  const sag = D[1] * 0.05 * k, withy = (u, hw, seed2) => { let s = ""; const bs = lod > 1 ? [-1, 1, 0] : lod ? [-1, 0.6] : [0]; for (const b of bs) { const tl = J(seed2 + b * 3, 0.016) * k + b * 0.012 * k, c = [at(-hw * 1.08, u + b * 0.034 * k - tl), at(-hw * 0.6, u + b * 0.032 * k + sag * 0.75 - tl * 0.5), at(0, u + b * 0.034 * k + sag), at(hw * 0.6, u + b * 0.032 * k + sag * 0.75 + tl * 0.5), at(hw * 1.08, u + b * 0.034 * k + tl)], d = curve(c, false, 1), w = (lod ? 0.043 : 0.075) * k; s += `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${E.ink}" stroke-width="${r1(w + lw * 1.7)}"/><path d="${d}" stroke="${mix(M.bind, M.bindL, 0.35)}" stroke-width="${r1(w)}"/>`; if (lod) { let tw = ""; const q = lod > 1 ? 9 : 6; for (let i = 0; i < q; i++) { const v = (i + 0.5) / q * 4, j = Math.floor(v), m = mid(c[j], c[j + 1], v - j), dd = unit([c[j + 1][0] - c[j][0], c[j + 1][1] - c[j][1]]), nn = [-dd[1], dd[0]]; tw += `M${P2(add(add(m, dd, -w * 0.45), nn, w * 0.42))}L${P2(add(add(m, dd, w * 0.45), nn, -w * 0.42))}`; } s += `<path d="${curve(c.map((x) => add(x, [0, 1], w * 0.24)), false, 1)}" stroke="${M.bindS}" stroke-width="${r1(w * 0.4)}"/><path d="${curve(c.map((x) => add(x, [0, -1], w * 0.2)), false, 1)}" stroke="${M.bindL}" stroke-width="${r1(w * 0.26)}" stroke-dasharray="${r1(k * 0.05)} ${r1(k * 0.02)}"/><path d="${tw}" stroke="${E.ink}" stroke-width="${r1(lw * 0.5)}"/>`; } s += "</g>"; } return s; };
  const ring2 = withy(-0.27 * k, R * 0.86, seed + 4), rings = withy(0, R * 1.02, seed + 5);
  // the braids: they always hang, whatever the broom does
  let br = ""; const HR = HAIR(), use = braids === 5 ? [0, 1, 3, 4, 2] : [0, 1, 3, 4], vs = braids === 5 ? [-0.92, -0.42, 0.42, 0.95, 0.02] : [-0.88, -0.3, 0.3, 0.88], dn = clamp(D[1]);
  use.forEach((h, i) => { const v = vs[i], b0 = at(v * R, sag * (1 - v * v) + 0.02 * k * Math.max(-0.2, D[1])), sx = v * N[0], sw = sway + 0.05 * Math.sin(t * 1.3 + i * 1.9) + (o.drag ? clamp(o.drag[0] / k, -0.5, 0.5) * 0.8 : 0); br += braid({ at: b0, ang: sx * (0.16 + 0.44 * dn) + J(i + seed, 0.05), L: k * [0.56, 0.7, 0.62, 0.52, 0.74][h] * (o.braidLen ?? 1), w: k * (h === 2 ? 0.078 : 0.07), col: HR[h][0], rib: HR[h][1], lod, lw, sway: sw, seed: i * 1.7 }); });
  // fingers round a wrist
  let gb = { back: "", front: "" };
  if (grab && grab.u > 0) { const s0 = at(0, D[1] < 0 ? -0.02 * k : -0.02 * k); gb = windRound({ at: grab.at, r: grab.r ?? k * 0.13, ang: grab.ang ?? 0, from: grab.from ?? s0, u: grab.u, n: grab.n ?? 5, w: grab.w ?? k * 0.05, k, lw, light, edge, t, seed: seed + 60, det: lod, shiver: o.shiver ?? 0 }); }
  const back = crown + hd + gb.back + neck + ring2 + br + rings, g = (s) => (s ? `<g>${s}</g>` : "");
  return { back: g(back), front: g(gb.front), svg: g(back + gb.front), parts: { crown: g(crown), handle: g(hd + neck), braids: g(ring2 + br + rings), grabBack: g(gb.back) }, at: { tie, tips, handle: (u) => handleAt(tie, foot, k, u), dir: D } };
}
