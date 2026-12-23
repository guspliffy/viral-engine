// Don't take the cross (Santa Compana): THE LANE, every view with place "lane" in legend-sc-plan.mjs, and the chalk line of the whole film. Brief A3, 23 Dec 2026. Typed from key-I1-A-v2 / I3-v2 / I5-v1.
// ============================== USAGE ==============================
//   import { lane, chalkLine, chalkAt, skyOf, boneLight, warmHands, mirror } from "./legend-sc-lane.mjs";      per frame: SC.resetIds(); SC.mood(...) FIRST
//
//   chalkLine(o) -> svg   chalk on wet earth (also floor boards, flour): broken grain, crumbs, dust. Lies flat on the ground: put it over the place's back, under feet and cloth.
//     the way:  { c: [x, y], rx, ry, a0 }          a ring. a0 = where the drawing starts in deg (0 = right, 90 = near us, default 60), it runs clockwise; dir -1 = the other way round
//               { through: [[x, y], [x, y], ...] }  a line through three or more points (GRAB, HEEL, SNIFF, POST)
//     u 0..1    how much of it is drawn (default 1), grows steadily, nothing jumps            thick = px of the stroke where it runs straight away from us (default rx * .1, or 34)
//     flat      how flat the ground lies, 0..1: a stroke that runs across the picture is that much thinner (ring: ry / rx, line: default .55; 1 = seen straight from above or a wall)
//     double    0..1: how much of the SECOND, thicker round is drawn over the first (shot 18; true = 1)
//     runs      [{ at 0..1, u 0..1, len }]: a drop dissolves the chalk at `at`: the place washes thin, a white thread runs out (ring: outward) len px (default thick * 5)
//     rub 0..1  rubbed: more holes, a smear, still one closed line          seed, col (default SC.M.chalk), wet false = no dark damp edge (flour, wood)
//   chalkAt(o, s) -> { x, y, a }   the point at s 0..1 of the same way and its direction in deg: the hand with the stump sits at chalkAt(o, o.u)
import * as SC from "./legend-sc-look.mjs";
import * as SP from "./legend-sc-plan.mjs";
import * as WX from "./folklore/elements/weather.mjs";
import { rings } from "./folklore/elements/water.mjs";
const { M, E, hash, lerp, clamp, mix, uid, INK } = SC, { sin, cos, PI, hypot, max, min, abs, floor, round, atan2, exp } = Math;
// ---------------------------------------------------------------- small marks
const f = (v) => round(v * 10) / 10, jit = (s, a = 1) => (hash(s) * 2 - 1) * a, ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const noise = (x, s) => { const i = floor(x), u = x - i, v = u * u * (3 - 2 * u); return lerp(hash(i * 1.31 + s * 7.7), hash((i + 1) * 1.31 + s * 7.7), v) * 2 - 1; };
export const F = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${round(a * 100) / 100}"` : ""}/>` : "");
export const S = (d, c, w, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${round(a * 100) / 100}"` : ""}/>` : "");
export const poly = (p, z = "Z") => "M" + p.map((q) => `${f(q[0])} ${f(q[1])}`).join("L") + z;
export const mid = (p) => { const N = p.length, m = p.map((a, i) => { const b = p[(i + 1) % N]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }); return `M${f(m[N - 1][0])} ${f(m[N - 1][1])}` + p.map((a, i) => `Q${f(a[0])} ${f(a[1])} ${f(m[i][0])} ${f(m[i][1])}`).join("") + "Z"; };   // closed, round corners, cheap
export const run = (p) => { let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 1; i < p.length - 1; i++) d += `Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0] + p[i + 1][0]) / 2)} ${f((p[i][1] + p[i + 1][1]) / 2)}`; const l = p[p.length - 1]; return d + `L${f(l[0])} ${f(l[1])}`; };
export const blob = (x, y, rx, ry, seed = 1, amp = 0.16, N = 9, rot = 0) => mid(Array.from({ length: N }, (_, i) => { const a = i / N * PI * 2 + rot, r = 1.06 + jit(seed + i * 1.7, amp); return [x + cos(a) * rx * r, y + sin(a) * ry * r]; }));

// ================================================================ THE CHALK
function wayOf(o) {
  if (o.c) {
    const ry = o.ry ?? o.rx * 0.3, a0 = ((o.a0 ?? 60) * PI) / 180, dir = o.dir ?? 1, k = ry / o.rx, len = PI * (3 * (o.rx + ry) - Math.sqrt((3 * o.rx + ry) * (o.rx + 3 * ry)));
    return { ring: true, len, thick: o.thick ?? o.rx * 0.1, at: (s, off = 0) => { const a = a0 + dir * s * PI * 2, z = 1 + 0.22 * sin(a); return [o.c[0] + cos(a) * (o.rx + off * z), o.c[1] + sin(a) * (ry + off * k * z)]; } };
  }
  const Q = [], N = 14; let P = o.through; if (P.length === 3) { const [a, b, c] = P, la = hypot(b[0] - a[0], b[1] - a[1]), lb = hypot(c[0] - b[0], c[1] - b[1]), m = la / (la + lb), g = [0, 1].map((i) => (b[i] - (1 - m) ** 2 * a[i] - m * m * c[i]) / (2 * m * (1 - m))); P = Array.from({ length: 9 }, (_, i) => { const v = i / 8; return [0, 1].map((j) => (1 - v) ** 2 * a[j] + 2 * v * (1 - v) * g[j] + v * v * c[j]); }); }
   for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < N; j++) { const p0 = P[max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[min(P.length - 1, i + 2)], u = j / N, c = (a, b, q, d) => 0.5 * (2 * b + (q - a) * u + (2 * a - 5 * b + 4 * q - d) * u * u + (3 * b - a - 3 * q + d) * u * u * u); Q.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]); }
  Q.push(P[P.length - 1]); const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const len = L[L.length - 1], fl = o.flat ?? 0.55;
  return { len, thick: o.thick ?? 34, at: (s, off = 0) => { const q = s * len; let i = 1; while (i < L.length - 1 && L[i] < q) i++; const v = (q - L[i - 1]) / (L[i] - L[i - 1] || 1), a = Q[i - 1], b = Q[i], p = [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; if (!off) return p;
    const n0 = Q[max(0, i - 2)], n1 = Q[min(Q.length - 1, i + 1)], dx = n1[0] - n0[0], dy = n1[1] - n0[1], l = hypot(dx, dy) || 1; return [p[0] + (-dy / l) * -off, p[1] + (dx / l) * -off * fl]; } };
}
export function chalkAt(o, s = o.u ?? 1) { const w = wayOf(o), p = w.at(clamp(s)), a = w.at(max(0, s - 0.01)), b = w.at(min(1, s + 0.01)); return { x: p[0], y: p[1], a: (atan2(b[1] - a[1], b[0] - a[0]) * 180) / PI }; }
function chalkRound(w, o, u, seed, T) {   // one round: ragged band with holes that show the earth, side streaks, crumbs
  if (u <= 0.002) return ""; const rub = clamp(o.rub ?? 0), col = o.col ?? M.chalk, st = clamp(T * 0.24, 4, 13), N = max(10, min(300, round(w.len / st))), n = max(2, Math.ceil(N * u)), end = u * N, runs = (o.runs ?? []).filter((r) => (r.u ?? 0) > 0);
  const wash = (s) => { let k = 0; for (const r of runs) { let d = abs(s - r.at); if (w.ring) d = min(d, 1 - d); k = max(k, ss(1 - (d * w.len) / (T * (0.6 + 1.5 * ss(r.u))))* ss(r.u * 1.6)); } return k; };
  const half = (i, k) => { const s = i / N, e = min(1, (end - i) / 1.6 + 0.35) * (w.ring ? 1 : 1), g = 0.5 * T * (1 + 0.2 * noise(s * w.len / (T * 3.2), seed + k) + (T > 40 ? 0.13 : 0.26) * jit(seed + k * 91 + i * 1.37) + 0.12 * noise(i * 0.31, seed + k * 7)); return g * e * (1 - 0.8 * wash(s)) * (1 - 0.14 * rub); };
  const drift = (i) => 0.12 * T * noise((i / N) * w.len / (T * 7), seed + 5); const A = [], B = [];
  for (let i = 0; i <= n; i++) { const q = min(i, end), s = q / N; A.push(w.at(s, drift(q) + half(i, 1))); B.push(w.at(s, drift(q) - half(i, 2))); }
  let band = poly(A.concat(B.reverse())), dust = "", crumb = "", side = "", under = "";
  // holes: slivers along the stroke, wound the other way round, so the earth shows through (evenodd)
  const H = min(520, round((w.len / T) * (T > 40 ? 8 : 3.4) * (1 + 1.3 * rub))); for (let i = 0; i < H; i++) { const s = hash(seed + i * 3.17), tooth = i % 4 === 0, q0 = jit(seed + i * 7.1), L = (T / w.len) * (tooth ? 0.05 + 0.1 * hash(seed + i * 5.3) : 0.3 + 1.1 * hash(seed + i * 5.3)) * (1 + 0.6 * rub), off = drift(s * N) + T * 0.5 * Math.sign(q0) * abs(q0) ** (rub > 0.3 ? 0.9 : 0.55), h = T * (tooth ? 0.022 : 0.012 + 0.026 * hash(seed + i * 2.3)) * (1 + 1.2 * rub); if (s + L > u) continue; const m = s + L / 2; band += poly([w.at(s, off), w.at(m, off + h), w.at(s + L, off + h * 0.2), w.at(m, off - h)]); }
  const K = round(w.len / (T * 0.42)); for (let i = 0; i < K; i++) { const s = hash(seed + 400 + i * 1.93), side1 = hash(seed + i * 4.7) > 0.5 ? 1 : -1; if (s > u) continue; const near = hash(seed + i * 6.1), off = side1 * T * (0.56 + 0.75 * near ** 2.2), p = w.at(s, off), r = T * (0.03 + 0.07 * hash(seed + i * 8.3)) * (1 - near * 0.4);
    if (i % 3 !== 1) { const L = (T / w.len) * (0.6 + 1.6 * hash(seed + i * 9.7)), o2 = drift(s * N) + side1 * T * (0.47 + 0.17 * near), h = T * 0.028; if (s + L < u) side += poly([w.at(s, o2), w.at(s + L * 0.5, o2 + h), w.at(s + L, o2)]) + ""; }
    crumb += poly([[p[0] - r, p[1] + r * 0.3], [p[0] - r * 0.3, p[1] - r * 0.7], [p[0] + r, p[1] - r * 0.25], [p[0] + r * 0.6, p[1] + r * 0.6]]); }
  const wide = (k, ex) => { const a = [], b = [], m = max(3, round(n / 3)); for (let i = 0; i <= m; i++) { const q = min(end, (i / m) * n), s = q / N; a.push(w.at(s, drift(q) + T * (0.5 + ex + 0.16 * noise(q * st / T / 2, seed + k)))); b.push(w.at(s, drift(q) - T * (0.5 + ex + 0.16 * noise(q * st / T / 2, seed + k + 9)))); } return poly(a.concat(b.reverse())); };
  dust = wide(20, 0.22 + 0.45 * rub); if (o.wet !== false) under = F(wide(30, 0.1), M.mudD, 0.55);
  // grey grain on the shade side
  let gr = ""; const G = round(w.len / (T * 0.5)); for (let i = 0; i < G; i++) { const s = hash(seed + 900 + i * 2.7), L = (T / w.len) * (0.2 + 0.5 * hash(seed + i)), off = drift(s * N) - T * (0.12 + 0.28 * hash(seed + i * 3.9)), h = T * 0.03; if (s + L > u || wash(s) > 0.3) continue; gr += poly([w.at(s, off), w.at(s + L / 2, off + h), w.at(s + L, off), w.at(s + L / 2, off - h)]); }
  return F(dust, col, 0.09 + 0.07 * rub) + under + `<path d="${band}" fill="${col}" fill-rule="evenodd"${rub ? ` opacity="${f(1 - 0.15 * rub)}"` : ""}/>` + F(gr, M.chalkD, 0.75) + F(side, col, 0.85) + F(crumb, col, 0.9);
}
export function chalkLine(o) {
  const w = wayOf(o), T = w.thick, sd = o.seed ?? 3, u = clamp(o.u ?? 1); let s = chalkRound(w, o, u, sd, T);
  const du = o.double === true ? 1 : clamp(o.double ?? 0); if (du > 0) s += chalkRound({ ...w, at: (q, off = 0) => w.at(q, off + T * 0.14 * sin(q * PI * 4 + 1)) }, { ...o, wet: false }, du, sd + 50, T * 1.45);
  for (const [i, r] of (o.runs ?? []).entries()) { const v = clamp(r.u ?? 0); if (v <= 0) continue; const L = (r.len ?? T * 5) * ss(v), P = [], p0 = w.at(r.at), sg = w.ring ? 1 : (r.side ?? -1), p1 = w.at(r.at, sg * T), dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = hypot(dx, dy) || 1, X = dx / l, Y = dy / l, m = 9;
    for (let j = 0; j <= m; j++) { const q = j / m, e = q * L, wv = T * 0.28 * noise(e / (T * 1.1), sd + i * 13) * min(1, q * 3); P.push([p0[0] + X * e - Y * wv, p0[1] + Y * e + X * wv * 0.6 + e * 0.06]); }
    const wd = (q) => T * (0.42 * (1 - q) ** 1.5 + 0.13 + (q > 0.86 ? 0.1 : 0)) * min(1, v * 3), a = P.map((p, j) => [p[0] + Y * wd(j / m) / 2, p[1] - X * wd(j / m) / 2 - (abs(X) > 0.5 ? wd(j / m) * 0.25 : 0)]), b = P.map((p, j) => [p[0] - Y * wd(j / m) / 2, p[1] + X * wd(j / m) / 2 + (abs(X) > 0.5 ? wd(j / m) * 0.25 : 0)]);
    const pool = blob(p0[0], p0[1], T * 0.75 * ss(v * 2), T * 0.42 * ss(v * 2), sd + i, 0.2, 10), d = mid(a.concat(b.reverse()));
    s += F(pool, mix(M.puddle, M.chalk, 0.35), 0.75) + S(d, mix(M.mudD, INK, 0.3), T * 0.1, 0.8) + F(d, mix(M.chalk, M.puddleLit, 0.12), 0.95) + S(run(P.map((p, j) => [p[0] + T * 0.03, p[1] + wd(j / m) * 0.2])), M.chalkD, T * 0.05, 0.7) + F(blob(p0[0] - T * 0.2, p0[1] - T * 0.08, T * 0.2 * ss(v * 2), T * 0.05, 7, 0.1, 7), "#ffffff", 0.9); }
  return s;
}
