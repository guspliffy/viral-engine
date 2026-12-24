// The Curupira: BODY, ARMS, HANDS, BACKWARD FEET and its movement. One part of cast/curupira.mjs: the shot writer imports from there and reads the USAGE there.
// Inside: map(s, v) = a piece of skin (s 0..1 along, v -1..1 across) -> screen px; plates() covers any map with burnt bark plates, dark gaps, ember light in the gaps, light from `light`.
// limb() a branch-like piece, joint() a knuckle of bark, foot() a real 3D foot (toe direction in degrees on the ground, so heel and toes can never be mixed up), hand() palm + thumb + three lobes with a thorn each.
import * as CU from "../../legend-cu-look.mjs";
import { logLeg } from "../../limbs.mjs";
const { M, E, INK, clamp, lerp, hash, mix } = CU, PI = Math.PI, RAD = PI / 180;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
export const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const f1 = (v, q = 1) => { const p = q ? Math.round(v * 10) / 10 : Math.round(v); return Object.is(p, -0) ? "0" : String(p).replace(/^(-?)0\./, "$1."); };
const g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
// ---------- paths
export function poly(P, closed = true) { let x = Math.round(P[0][0] * 10) / 10, y = Math.round(P[0][1] * 10) / 10, d = `M${f1(x)}${g(y)}l`; for (let i = 1; i < P.length; i++) { const a = Math.round(P[i][0] * 10) / 10, b = Math.round(P[i][1] * 10) / 10; d += (i === 1 ? f1(a - x) : g(a - x)) + g(b - y); x = a; y = b; } return d + (closed ? "z" : ""); }
export function curve(P, closed = true, k = 1) {   // smooth line through the points; [x, y, 1] = a hard corner
  const m = P.length, at = (i) => closed ? P[(i + m) % m] : P[clamp(i, 0, m - 1)]; let x = Math.round(P[0][0] * 10) / 10, y = Math.round(P[0][1] * 10) / 10, d = `M${f1(x)}${g(y)}c`;
  for (let i = 0, e = closed ? m : m - 1; i < e; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), f = at(i + 2), t = (p, q, r, s) => q[2] ? [(r[0] - q[0]) / 3 * s, (r[1] - q[1]) / 3 * s] : [(r[0] - p[0]) / 6 * k, (r[1] - p[1]) / 6 * k], t0 = t(a, b, c, 1), t1 = c[2] ? [(c[0] - b[0]) / 3, (c[1] - b[1]) / 3] : [(f[0] - b[0]) / 6 * k, (f[1] - b[1]) / 6 * k], ex = Math.round(c[0] * 10) / 10, ey = Math.round(c[1] * 10) / 10; d += g(b[0] + t0[0] - x) + g(b[1] + t0[1] - y) + g(c[0] - t1[0] - x) + g(c[1] - t1[1] - y) + g(ex - x) + g(ey - y); x = ex; y = ey; }
  return d.replace("c ", "c") + (closed ? "z" : "");
}
export function sample(P, N) {   // N + 1 points at even arc length on the smooth line through P
  const m = P.length, at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= m ? [2 * P[m - 1][0] - P[m - 2][0], 2 * P[m - 1][1] - P[m - 2][1]] : P[i], F = [];
  for (let i = 0; i < m - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < 12; j++) { const u = j / 12, u2 = u * u, u3 = u2 * u; F.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  F.push(P[m - 1]); const A = [0]; for (let i = 1; i < F.length; i++) A.push(A[i - 1] + dist(F[i - 1], F[i])); const T = A[A.length - 1] || 1, out = []; let j = 1;
  for (let i = 0; i <= N; i++) { const a = T * i / N; while (j < F.length - 1 && A[j] < a) j++; out.push(L2(F[j - 1], F[j], (a - A[j - 1]) / ((A[j] - A[j - 1]) || 1))); } out.len = T; return out;
}
const pick = (S, s) => { const q = clamp(s) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(q)); return L2(S[i], S[i + 1], q - i); };
const wid = (W) => (s) => { const m = W.length - 1, i = Math.min(m - 1, Math.floor(clamp(s) * m)), v = clamp(s) * m - i; return lerp(W[i], W[i + 1], v * v * (3 - 2 * v)); };
const vnoise = (x, seed) => { const i = Math.floor(x), f = x - i; return lerp(hash(seed + i * 1.7, seed * .37 + 3), hash(seed + (i + 1) * 1.7, seed * .37 + 3), f * f * (3 - 2 * f)) * 2 - 1; };
// a tapered stroke as a filled shape
export function stroke(P, w0, w1 = w0 * .1, swell = 0) { const S = P.length > 2 ? sample(P, Math.max(5, P.length * 3)) : [P[0], L2(P[0], P[1], .5), P[1]], m = S.length - 1, L = [], R = []; for (let i = 0; i <= m; i++) { const a = angOf(S[Math.max(0, i - 1)], S[Math.min(m, i + 1)]), u = i / m, w = (lerp(w0, w1, u) + swell * Math.sin(PI * u)) / 2; L.push([S[i][0] + Math.sin(a) * w, S[i][1] - Math.cos(a) * w]); R.unshift([S[i][0] - Math.sin(a) * w, S[i][1] + Math.cos(a) * w]); } return poly([...L, ...R]); }
const zig = (P, w0, w1, seed, amp) => { const Q = []; for (let i = 0; i < P.length; i++) { const a = angOf(P[Math.max(0, i - 1)], P[Math.min(P.length - 1, i + 1)]), e = i && i < P.length - 1 ? (hash(seed + i * 3.1, 7) - .5) * 2 * amp * (i % 2 ? 1 : -1) : 0; Q.push([P[i][0] - Math.sin(a) * e, P[i][1] + Math.cos(a) * e]); } const L = [], R = [], m = Q.length - 1; for (let i = 0; i <= m; i++) { const a = angOf(Q[Math.max(0, i - 1)], Q[Math.min(m, i + 1)]), w = lerp(w0, w1, i / m) * (.7 + .6 * hash(seed + i, 5)) / 2; L.push([Q[i][0] + Math.sin(a) * w, Q[i][1] - Math.cos(a) * w]); R.unshift([Q[i][0] - Math.sin(a) * w, Q[i][1] + Math.cos(a) * w]); } return poly([...L, ...R]); };
export const breathOf = (t, ph = 0) => .72 + .28 * Math.sin(t * 1.55 + ph);

// ---------- THE SKIN: burnt plates over ember
// o: len px, wid px (half width), lanes, pl (plate length px), seed, light [x, y], reach px, heat (s, v) -> 0..1, t, lw (ink px), k (figure scale), day (0..1 plain light from above instead of its own fire), cover [v0, v1], s0, s1
export function plates(map, o) {
  const { len, seed = 1, t = 0, k = 1 } = o, m = o.lanes ?? 4, pl = o.pl ?? 74 * k, v0 = o.cover?.[0] ?? -1, v1 = o.cover?.[1] ?? 1, s0 = o.s0 ?? 0, s1 = o.s1 ?? 1, W = o.wid ?? 30 * k, light = o.light, day = o.day ?? 0, dim = o.dim ?? 0;
  const heat = o.heat ?? (() => 0), T = [[], [], [], [], []], hi = [], fib = [], H1 = [], H2 = [], hiHot = [];
  const knot = [0, 1].map((i) => [hash(seed, 91 + i), hash(seed, 95 + i) * 1.4 - .7, .05 + .05 * hash(seed, 97 + i)]);
  const lane = (j, s) => { if (j === 0) return v0; if (j === m) return v1; const b = j / m * 2 - 1, r = Math.sign(b) * Math.abs(b) ** .85; let v = lerp(v0, v1, (r + 1) / 2) + (v1 - v0) / m * .42 * vnoise(s * len / (62 * k) + j * 9.3, seed + j * 5.1); for (const q of knot) { const d = (v - q[1]) || .01, a = Math.exp(-(((s - q[0]) / q[2]) ** 2)); v += Math.sign(d) * a * .16 * Math.exp(-Math.abs(d) * 2); } return clamp(v, v0, v1); };
  const base = [mix(M.barkD, M.barkS, .5), mix(M.barkS, M.bark, .62), mix(M.bark, M.barkL, .5), mix(M.barkL, M.ash, .26), mix(M.barkL, M.barkR, .5)].map((c) => dim ? mix(c, M.barkD, dim) : c);
  for (let j = 0; j < m; j++) {
    let s = s0 - hash(seed + j * 7.7, 11) * pl / len * .8, i = 0;
    while (s < s1 && i < 60) {
      const L = pl * (.55 + .95 * hash(seed + j * 3.3 + i * 1.9, 13)) / len, a = Math.max(s0, s), b = Math.min(s1, s + L); s += L; i++; if (b - a < 6 * k / len) continue;
      const sm = (a + b) / 2, vm = (lane(j, sm) + lane(j + 1, sm)) / 2, h = clamp(heat(sm, vm)), gp = (1.3 + 3.4 * h) * k, gv = gp / W, gs = gp / len * 1.3, A = a + (a > s0 ? gs : 0), B = b - (b < s1 ? gs : 0), sp = [A, lerp(A, B, .33), lerp(A, B, .68), B], r1 = hash(seed + i * 5.3, j + 31), r2 = hash(seed + i * 2.9, j + 37), lo = (x) => lane(j, x) + (j ? gv : 0), up = (x) => lane(j + 1, x) - (j < m - 1 ? gv : 0);
      if (up(sm) - lo(sm) < .02) continue;
      const sk = (r1 - .5) * 16 * k / len, tip = (4 + 13 * r2) * k / len, S = [], mid = (x) => lerp(lo(x), up(x), .3 + .4 * r1);
      S.push([A + sk * .6, lo(A)], [sp[1], lo(sp[1])], [sp[2], lo(sp[2])], [B + sk, lo(B)]); if (b < s1) S.push([B + tip, mid(B)]); S.push([B - sk, up(B)], [sp[2], up(sp[2])], [sp[1], up(sp[1])], [A - sk * .6, up(A)]); if (a > s0) S.push([A + tip * .7, mid(A)]);
      const C = S.map((q) => map(q[0], q[1])), p = map(sm, vm), q = map(sm, vm + .06), n = dist(p, q) || 1, dv = [(q[0] - p[0]) / n, (q[1] - p[1]) / n];
      let lam = .3 * Math.sqrt(Math.max(0, 1 - vm * vm)) + (hash(seed + i * 11, j + 41) - .5) * .3, near = 0, side = 1;
      if (light) { const d = dist(p, light) || 1, c = ((light[0] - p[0]) * dv[0] + (light[1] - p[1]) * dv[1]) / d; near = clamp(1.15 - d / (o.reach ?? 900 * k)); side = c > 0 ? 1 : -1; lam += vm * c * .72 + near * .22; }
      else { side = dv[1] < 0 ? 1 : -1; lam += -vm * dv[1] * .7 + .16; }
      const tone = lam > .52 ? (near > .42 && light ? 4 : 3) : lam > .2 ? 2 : lam > -.12 ? 1 : 0; T[tone].push(poly(C));
      if (tone >= 1) { const e = side > 0 ? up : lo, ed = e(sm) - side * .035; (tone === 4 ? hiHot : hi).push(poly([map(sp[1] - (B - A) * .2 * r1, lerp(ed, e(sp[1]) - side * .035, .8)), map(sm, ed), map(sp[2] + (B - A) * .16 * r2, lerp(ed, e(sp[2]) - side * .035, .8))], false)); }
      if (!o.plain) for (let q = 0, c = (B - A) * len > 40 * k ? 2 : 1; q < c; q++) { const x0 = lerp(A, B, .14 + .3 * hash(seed + i + q * 7, 43)), x1 = lerp(A, B, .55 + .35 * hash(seed + i + q * 5, 47)), f = .25 + .5 * hash(seed + i * 3 + q * 9, j + 53); fib.push(poly([map(x0, lerp(lo(x0), up(x0), f)), map((x0 + x1) / 2, lerp(lo(sm), up(sm), f + .07)), map(x1, lerp(lo(x1), up(x1), f - .03))], false)); }
      if (h > .16) { const X = h > .5 ? H2 : H1; if (j) X.push(poly([a, sm, b].map((x) => map(x, lane(j, x))), false)); if (b < s1) X.push(poly([map(b, lane(j, b)), map(b + tip * .6, mid(b)), map(b, lane(j + 1, b))], false)); }
    }
  }
  const w = (v) => f1(v * k), br = breathOf(t, seed), hot = o.hot ?? 1; let z = "";
  if (H1.length + H2.length && hot > .02) { const a = H1.join("") + H2.join("");
    z += `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${a}" stroke="${E.emberD}" stroke-width="${w(11)}" opacity="${f1(hot * br)}"/>`;
    if (H1.length) z += `<path d="${H1.join("")}" stroke="${E.ember}" stroke-width="${w(4)}" opacity="${f1(hot * br * .85)}"/>`;
    if (H2.length) z += `<path d="${H2.join("")}" stroke="${E.ember}" stroke-width="${w(8.5)}" opacity="${f1(hot)}"/><path d="${H2.join("")}" stroke="${E.emberCore}" stroke-width="${w(2.4 + 1.6 * br)}" opacity="${f1(hot * br)}"/>`; z += `</g>`; }
  T.forEach((d, i) => { if (d.length) z += `<path d="${d.join("")}" fill="${base[i]}"/>`; });
  if (fib.length) z += `<path d="${fib.join("")}" fill="none" stroke="${M.barkD}" stroke-width="${w(1.7)}" opacity=".75"/>`;
  if (hi.length) z += `<path d="${hi.join("")}" fill="none" stroke="${day ? M.ash : mix(M.barkL, M.ash, .55)}" stroke-width="${w(2)}" stroke-linecap="round" opacity="${dim ? .4 : .8}"/>`;
  if (hiHot.length) z += `<path d="${hiHot.join("")}" fill="none" stroke="${mix(M.barkR, E.emberL, .35)}" stroke-width="${w(2.8)}" stroke-linecap="round"/>`;
  return z;
}
// lightning-shaped open cracks on top of the plates (the ones that read on a phone). list = [[ [s, v], ... ], ...]
export function cracks(map, list, o) {
  const k = o.k ?? 1, t = o.t ?? 0, sd = o.seed ?? 1, w = (o.w ?? 7) * k, hot = o.hot ?? 1; if (!list.length) return ""; const A = [], B = [], C = [];
  list.forEach((P, i) => { const Q = P.length > 2 ? P : [P[0], L2(P[0], P[1], .3), L2(P[0], P[1], .62), P[1]], S = Q.map((p) => map(p[0], p[1])), am = (o.amp ?? 5) * k, big = i % 3 ? .7 : 1; A.push(zig(S, (w + 5.5 * k) * big, 2.6 * k, sd + i * 5, am)); B.push(zig(S, w * big, 1 * k, sd + i * 5, am)); C.push(zig(S, w * .42 * big, .4 * k, sd + i * 5, am)); });
  const br = breathOf(t, sd * .7);
  return `<path d="${A.join("")}" fill="${M.barkD}"/><path d="${B.join("")}" fill="${mix(E.emberD, E.ember, clamp(hot * (.45 + .55 * br)))}"/><path d="${C.join("")}" fill="${E.emberCore}" opacity="${f1(hot * br)}"/>`;
}
// ---------- a branch: P centre points, W half widths (px)
export function limb(P, W, o = {}) {
  const k = o.k ?? 1, seed = o.seed ?? 1, S = sample(P, 24), len = S.len, w = wid(W), wa = W.reduce((a, b) => a + b) / W.length, rough = o.rough ?? .13;
  const edge = (s, d) => { const x = s * len / (46 * k) + d * 7.1 + seed, i = Math.floor(x), f = x - i, r = hash(i * 1.3 + seed, d * 3 + 17); return 1 + rough * (r > .35 ? (f - .4) * r : 0) * 1.7 + rough * .5 * vnoise(x * .7, seed + d * 13); };
  const nor = (s) => { const a = angOf(pick(S, s - .06), pick(S, s + .06)); return [-Math.sin(a), Math.cos(a)]; };
  const map = (s, v) => { const c = pick(S, s), n = nor(s), h = v * w(s) * (Math.abs(v) > .5 ? lerp(1, edge(s, Math.sign(v)), (Math.abs(v) - .5) * 2) : 1), e = s < 0 ? s * len : s > 1 ? (s - 1) * len : 0; return [c[0] + n[0] * h + n[1] * e, c[1] + n[1] * h - n[0] * e]; };
  const N = Math.max(6, Math.round(len / (13 * k))), out = []; for (let i = 0; i <= N; i++) out.push(map(i / N, -1)); if (o.cap !== 0) { const a = angOf(S[S.length - 2], S[S.length - 1]), r = w(1); for (const q of [-.8, 0, .8]) out.push([S[24][0] + Math.cos(a + q) * r * .8, S[24][1] + Math.sin(a + q) * r * .8]); } for (let i = N; i >= 0; i--) out.push(map(i / N, 1)); if (o.root !== 0) { const a = angOf(S[1], S[0]), r = w(0); for (const q of [-.8, 0, .8]) out.push([S[0][0] + Math.cos(a + q) * r * .8, S[0][1] + Math.sin(a + q) * r * .8]); }
  const d = poly(out), lw = o.lw ?? 6 * k, h0 = o.h0 ?? .9, h1 = o.h1 ?? .9, heat = o.heat ?? ((s, v) => Math.max(h0 * Math.exp(-((s / .13) ** 2)), h1 * Math.exp(-(((s - 1) / .13) ** 2)), .75 * ss(.18, .62, vnoise(s * len / (95 * k), seed + 3) * .7 + vnoise(v * 2 + 4, seed + 5) * .35)));
  let fill = `<path d="${d}" fill="${M.barkD}"/>` + plates(map, { len, wid: wa, lanes: o.lanes ?? clamp(Math.round(wa / (8.5 * k)), 3, 6), pl: o.pl ?? 80 * k, seed, light: o.light, reach: o.reach, heat, t: o.t, k, day: o.day, hot: o.hot, dim: o.dim, plain: o.plain });
  // light of its own fire along the edge that looks at the head
  if (o.light) { const L = [], c = pick(S, .5), n = nor(.5), sd = (o.light[0] - c[0]) * n[0] + (o.light[1] - c[1]) * n[1] > 0 ? 1 : -1; for (const [a, b] of [[.03, .4], [.44, .72], [.76, .97]]) { const I = [], J = []; for (let i = 0; i <= 6; i++) { const u = i / 6, s = lerp(a, b, u); I.push(map(s, sd * .985)); J.unshift(map(s, sd * (.985 - .2 * Math.sin(PI * u) ** .7))); } L.push(poly([...I, ...J])); } const nr = clamp(1.2 - dist(c, o.light) / (o.reach ?? 900 * k)); fill += `<path d="${L.join("")}" fill="${mix(M.barkR, E.ember, .5 * nr)}" opacity="${f1(lerp(.45, 1, nr) * (1 - (o.dim ?? 0)))}"/>`; }
  if (o.cr !== 0) { const c = o.cr ?? 2, C = []; for (let i = 0; i < c; i++) { const a = (i + .15 + .3 * hash(seed + i, 61)) / c, l = (70 + 70 * hash(seed + i, 63)) * k / len, v = (hash(seed + i, 65) - .5) * 1.1, e = Math.min(.97, a + l); C.push([[a, v], [lerp(a, e, .25), v + .24], [lerp(a, e, .5), v + .05], [lerp(a, e, .78), v + .3], [e, v + .1]]); C.push([[lerp(a, e, .25), v + .24], [lerp(a, e, .42), v + .5], [lerp(a, e, .6), v + .62]]); C.push([[lerp(a, e, .5), v + .05], [lerp(a, e, .66), v - .3], [lerp(a, e, .72), v - .5]]); } fill += cracks((s, v) => map(s, clamp(v, -.92, .92)), C, { k, t: o.t, seed: seed + 2, hot: o.hot ?? 1, w: o.cw }); }
  return { d, ink: `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>`, fill, map, len };
}
// splinters: [[x, y, angle rad, length, width], ...]
export function shards(L, o = {}) { const k = o.k ?? 1, A = [], B = [], C = []; for (const [x, y, a, l, w] of L) { const c = Math.cos(a), s = Math.sin(a), p = (u, v) => [x + c * u * l - s * v * w, y + s * u * l + c * v * w], P = [p(-.25, -.5), p(.35, -.36), p(.62, -.3), p(1, .06), p(.7, .1), p(.55, .34), p(-.25, .5)]; A.push(poly(P)); B.push(poly([p(-.1, .1), p(.5, .02), p(.96, .05), p(.68, .1), p(.52, .32), p(-.2, .46)])); C.push(poly([p(0, -.36), p(.34, -.26), p(.6, -.2), p(.86, 0)], false)); } return `<path d="${A.join("")}" fill="${mix(M.bark, M.barkL, .4)}" stroke="${INK}" stroke-width="${f1(7 * k)}" stroke-linejoin="round" paint-order="stroke"/><path d="${B.join("")}" fill="${M.barkS}"/><path d="${C.join("")}" fill="none" stroke="${o.rim ?? mix(M.barkL, M.ash, .4)}" stroke-width="${f1(2.2 * k)}"/>`; }
// a knuckle of bark where two pieces meet: hot ring inside, plates like petals round it
export function joint(p, r, o = {}) {
  const k = o.k ?? 1, sd = o.seed ?? 1, N = 7, a0 = o.a ?? 0, P = [], T = [[], [], []], hi = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; P.push([p[0] + Math.cos(a) * r * (1 + .1 * vnoise(i * .9, sd)), p[1] + Math.sin(a) * r * (1 + .1 * vnoise(i * .9, sd))]); }
  for (let i = 0; i < N; i++) { const a = a0 + (i + .5 * hash(sd, i)) / N * 2 * PI, b = a + 2 * PI / N * .8, q = (e, rr) => [p[0] + Math.cos(e) * r * rr, p[1] + Math.sin(e) * r * rr], C = [q(a, .98), q((a + b) / 2, 1.04), q(b, .98), q(b - .1, .5), q((a + b) / 2 + .1, .3), q(a + .15, .52)], m = q((a + b) / 2, .7); let lam = .1; if (o.light) { const d = angOf(p, o.light); lam = Math.cos(d - (a + b) / 2); } else lam = -Math.sin((a + b) / 2); lam += (hash(sd, i + 9) - .5) * .5; T[lam > .35 ? 2 : lam > -.3 ? 1 : 0].push(poly(C)); if (lam > .1) hi.push(poly([q(a + .12, .9), q((a + b) / 2, .95), q(b - .15, .9)], false)); void m; }
  const br = breathOf(o.t ?? 0, sd), hot = o.hot ?? 1, d = curve(P), dim = o.dim ?? 0, col = [mix(M.barkS, M.bark, .4), mix(M.bark, M.barkL, .45), o.light ? mix(M.barkL, M.barkR, .4) : mix(M.barkL, M.ash, .25)].map((c) => mix(c, M.barkD, dim));
  return { d, ink: `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(12 * k)}"/>`, fill: `<path d="${d}" fill="${mix(M.barkD, E.emberD, .75 * hot)}"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * .8)}" fill="${E.ember}" opacity="${f1(hot * (.55 + .4 * br))}"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * .42)}" fill="${E.emberCore}" opacity="${f1(hot * br)}"/>` + T.map((q, i) => q.length ? `<path d="${q.join("")}" fill="${col[i]}"/>` : "").join("") + (hi.length ? `<path d="${hi.join("")}" fill="none" stroke="${o.light ? M.barkR : M.ash}" stroke-width="${f1(2.2 * k)}"/>` : "") };
}

// ---------- THE FOOT, in 3D. u 0 = back of the heel .. 1 = tip of the big toe, w + = inside (big toe side), z up; all in foot lengths.
// x, y = middle of the sole on the screen (like print's flat.x / .y), len px, toes = degrees ON THE GROUND where the TOES point (0 = screen right, 90 = away from us, 270 = to us), inner 1 / -1 = the big toe is left / right of that direction,
// q = squash of the ground (.42), heelUp deg (it peels off, the toes stay last), toeUp deg (only the heel touches), lift (foot lengths)
const HW = [.055, .095, .1, .088, .07, .066, .078, .105, .13, .125], UU = [.005, .05, .12, .2, .3, .42, .52, .62, .7, .76], TOP = [.05, .14, .2, .235, .215, .17, .135, .105, .08, .055];
const TOES = [[.7, .088, 1.0, .13, .05, .04], [.725, .034, .985, .042, .038, .029], [.725, -.016, .945, -.045, .036, .027], [.71, -.062, .89, -.125, .034, .026], [.685, -.1, .82, -.195, .033, .025]];
export function footMap(o) {
  const a = o.toes * RAD, inn = o.inner ?? 1, q = o.q ?? .42, cz = Math.sqrt(1 - q * q), L = o.len, A = [Math.cos(a), Math.sin(a)], B = [-Math.sin(a) * inn, Math.cos(a) * inn], hu = (o.heelUp ?? 0) * RAD, tu = (o.toeUp ?? 0) * RAD, lf = o.lift ?? 0;
  const p3 = (u, w, z) => { if (hu && u < .74) { const d = .74 - u, c = Math.cos(hu), s = Math.sin(hu); [u, z] = [.74 - d * c + z * s, d * s + z * c]; } if (tu) { const d = u - .05, c = Math.cos(tu), s = Math.sin(tu); [u, z] = [.05 + d * c - z * s, d * s + z * c]; } u -= .5; z += lf; return [o.x + (A[0] * u + B[0] * w) * L, o.y - ((A[1] * u + B[1] * w) * q + z * cz) * L]; };
  return { p3, A, B, q, cz };
}
export function foot(o) {
  const F = footMap(o), { p3, A, B, q, cz } = F, L = o.len, k = o.k ?? L / 225, t = o.t ?? 0, seed = o.seed ?? 1, light = o.light, lw = o.lw ?? 6 * k, big = L > 380;
  const at = { heel: p3(.03, 0, .03), toe: p3(.98, .05, .02), mid: p3(.45, 0, 0), ankle: p3(.2, 0, .2), ball: p3(.72, 0, 0) };
  const ring = (i, n = 14) => Array.from({ length: n }, (_, j) => { const f = j / n * 2 * PI, s = Math.sin(f); return p3(UU[i], -Math.cos(f) * HW[i], s > 0 ? s * TOP[i] : s * .012); });
  const hull = (P) => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), h = (Q) => { const S = []; for (const p of Q) { while (S.length > 1 && cr(S[S.length - 2], S[S.length - 1], p) <= 0) S.pop(); S.push(p); } S.pop(); return S; }; return [...h(P), ...h(P.reverse())]; };
  const R = UU.map((_, i) => ring(i)), main = R.slice(1).map((r, i) => poly(hull([...r, ...R[i]]))).join("");
  // the skin of the foot that we see: across the back of the foot from the near edge over the top
  const K1 = -B[1] * -1 * cz, inter = (Y, u) => { let i = 0; while (i < UU.length - 2 && UU[i + 1] < u) i++; return lerp(Y[i], Y[i + 1], clamp((u - UU[i]) / (UU[i + 1] - UU[i]))); };
  const skin = (s, v) => { const u = lerp(.02, .755, s), hw = inter(HW, u), tp = inter(TOP, u), k1 = K1 / hw * -1, k2 = q / tp, fm = Math.atan2(k2, k1), f0 = clamp(fm - PI / 2, 0, PI), f1_ = clamp(fm + PI / 2, 0, PI), f = lerp(f0, f1_, (v + 1) / 2); return p3(u, -Math.cos(f) * hw, Math.sin(f) * tp); };
  const heat = (s, v) => Math.max(.95 * Math.exp(-(((s - .3) / .14) ** 2)) * (v > -.3 ? 1 : .6), .8 * ss(.1, .5, vnoise(s * 5, seed) * .6 + vnoise(v * 2, seed + 4) * .5));
  const sole = [...UU.map((u, i) => p3(u, HW[i] * 1.03, 0)), ...UU.map((u, i) => p3(u, -HW[i] * 1.03, 0)).reverse()], sd = curve(sole);
  // toes: long, like roots, five of them, far ones first
  const Z = TOES.map(([u0, w0, u1, w1, r0, r1], i) => { const sp = o.splay ?? 1.12, kn = (.055 + .02 * hash(seed, i + 71)), P = [[u0 - .05, w0 * .95, .05], [lerp(u0, u1, .32), lerp(w0, w1 * sp, .3), kn + .028], [lerp(u0, u1, .66), lerp(w0, w1 * sp, .68), kn], [u1 - .02, w1 * sp, .022]].map((p) => p3(...p)), S = sample(P, 10), W = wid([r0, r0 * 1.02, r1 * .92, r1 * 1.12, r1 * .85]), Lf = [], Rt = []; S.forEach((c, j) => { const a = angOf(S[Math.max(0, j - 1)], S[Math.min(10, j + 1)]), r = W(j / 10) * L; Lf.push([c[0] + Math.sin(a) * r, c[1] - Math.cos(a) * r]); Rt.unshift([c[0] - Math.sin(a) * r, c[1] + Math.cos(a) * r]); }); const a = angOf(S[9], S[10]), r = W(1) * L, cap = [-.8, 0, .8].map((v) => [S[10][0] + Math.cos(a + v) * r, S[10][1] + Math.sin(a + v) * r]); return { i, y: S[7][1], d: curve([...Lf, ...cap, ...Rt]), S, W, a, r }; }).sort((a, b) => a.y - b.y);
  const toeAway = A[1] > .35, col = [mix(M.barkS, M.bark, .7), mix(M.bark, M.barkL, .6), light ? mix(M.barkL, M.barkR, .3) : mix(M.barkL, M.ash, .2)];
  let ts = "", tb = Z.map((z) => z.d).join("");
  for (const z of Z) { const hi = [], cr = [], S = z.S, off = (j, v) => { const a = angOf(S[Math.max(0, j - 1)], S[Math.min(10, j + 1)]), r = z.W(j / 10) * L * v; return [S[j][0] + Math.sin(a) * r * (Math.cos(a) >= 0 ? 1 : -1), S[j][1] - Math.abs(Math.cos(a)) * r]; };
    const up = [2, 4, 6, 8, 10].map((j) => off(j, .55)), dn = [1, 3, 5, 7, 9, 10].map((j) => off(j, -.2)), bt = [10, 8, 6, 4, 2].map((j) => off(j, -.98));
    hi.push(poly(up.slice(0, 4), false)); for (const j of [3, 6]) cr.push(poly([off(j, .95), off(j + (z.i % 2 ? .0 : 0), .1), off(j, -.8)], false));
    ts += `<path d="${z.d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 1.5)}"/><path d="${z.d}" fill="${col[1]}"/><path d="${poly([...dn, ...bt])}" fill="${col[0]}"/><path d="${poly([off(3, .8), off(5, .85), off(6, .3), off(4, .15)])}" fill="${col[2]}"/><path d="${cr.join("")}" fill="none" stroke="${M.barkD}" stroke-width="${f1(3.4 * k)}"/>` + (z.i % 2 ? "" : `<path d="${cr[1]}" fill="none" stroke="${E.ember}" stroke-width="${f1(1.9 * k)}" opacity="${f1(breathOf(t, z.i))}"/>`) + `<path d="${hi.join("")}" fill="none" stroke="${light ? M.barkR : M.ash}" stroke-width="${f1(2 * k)}" stroke-linecap="round" opacity=".85"/>`;
    const c = Math.cos(z.a), s = Math.sin(z.a), e = S[10], h = z.r; ts += `<path d="${poly([[e[0] - c * h * .2 + s * h * .8, e[1] - s * h * .2 - c * h * .8], [e[0] + c * h * 1.75, e[1] + s * h * 1.6 + h * .25], [e[0] - c * h * .1 - s * h * .75, e[1] - s * h * .1 + c * h * .75]])}" fill="${M.barkD}" stroke="${INK}" stroke-width="${f1(lw * .5)}" stroke-linejoin="round"/>`; }
  const cl = CU.uid("f"), under = o.noEmber ? "" : `<path d="${sd}${tb}" transform="translate(0 ${f1(lw * .9)})" fill="${E.ember}" stroke="${E.ember}" stroke-width="${f1(lw * 2 + 7 * k)}" stroke-linejoin="round" opacity="${f1(.75 + .25 * breathOf(t, 2))}"/><path d="${sd}" transform="translate(0 ${f1(lw * .5)})" fill="none" stroke="${E.emberCore}" stroke-width="${f1(lw * 2 + 2 * k)}" stroke-linejoin="round" opacity=".55"/>`;
  const ink = `<path d="${main}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>`, sh = `<path d="${main}" fill="${M.barkD}"/>` + plates(skin, { len: L * .75, wid: L * .14, lanes: o.lanes ?? 5, pl: L * .2, seed, light, reach: o.reach ?? L * 5, heat, t, k, day: o.day, hot: o.hot }) + cracks(skin, [[[.12, .1], [.2, .35], [.3, .1], [.42, .3], [.52, .1]], [[.3, .1], [.36, -.35], [.46, -.55]], [[.6, .5], [.7, .2], [.82, .4]]], { k, t, seed: seed + 3, hot: o.hot, w: 6 });
  // no shin yet: the leg is drawn over the ankle by the caller
  const body = ink + sh;
  void cl; void big;
  return { under, svg: toeAway ? ts + body : body + ts, ink, d: main + tb, at, p3 };
}

// ---------- THE HAND: palm, thumb, three lobes, a black thorn on each. w = wrist [x, y], ang rad = where the lobes point, S = length px, side 1 | -1 thumb side, open 0..1
export function hand(w, ang, S, o = {}) {
  const k = o.k ?? S / 150, t = o.t ?? 0, open = clamp(o.open ?? .6), sd = o.side ?? 1, c = Math.cos(ang), s = Math.sin(ang), sq = o.sq ?? 1, T = (x, y) => [w[0] + (c * x * sq - s * y) * S, w[1] + (s * x * sq + c * y) * S], lw = o.lw ?? 6 * k, seed = o.seed ?? 1, light = o.light;
  const palm = [[-.06, -.115], [.1, -.15], [.26, -.215], [.42, -.235], [.52, -.19], [.545, 0], [.52, .19], [.42, .225], [.26, .2], [.1, .145], [-.06, .115]].map((p) => T(p[0], p[1] * sd));
  const curl = (1 - open) * (o.curl ?? .85), lobe = (x, y, a, l, w0, w1, cu) => { const P = [[x - .1, y]]; let px = x, py = y, q = a; P.push([px, py]); for (let i = 0; i < 3; i++) { px += Math.cos(q) * l / 3; py += Math.sin(q) * l / 3; P.push([px, py]); q += cu; } const C = P.map((p) => T(p[0], p[1] * sd)), S_ = sample(C, 9), W = wid([w0, w0, w1 * 1.05, w1]), L = [], R = []; S_.forEach((p, i) => { const b = angOf(S_[Math.max(0, i - 1)], S_[Math.min(9, i + 1)]), r = W(i / 9) * S; L.push([p[0] + Math.sin(b) * r, p[1] - Math.cos(b) * r]); R.unshift([p[0] - Math.sin(b) * r, p[1] + Math.cos(b) * r]); }); const b = angOf(S_[8], S_[9]), r = w1 * S, e = S_[9], cap = [-.9, 0, .9].map((v) => [e[0] + Math.cos(b + v) * r, e[1] + Math.sin(b + v) * r]), th = (o.thorn ?? .17) * S * (.85 + .3 * hash(seed, x * 9 + y)), nb = b + cu * sd * .5, N = (u, v) => [e[0] + Math.cos(nb) * u - Math.sin(nb) * v, e[1] + Math.sin(nb) * u + Math.cos(nb) * v]; return { d: curve([...L, ...cap, ...R]), S: S_, W, tip: N(th, 0), thorn: curve([[...N(-r * .1, -r * .82), 1], N(th * .5, -r * .5), [...N(th, r * .15 * sd), 1], N(th * .42, r * .55), [...N(-r * .1, r * .82), 1]]) }; };
  const sp = o.spread ?? lerp(.35, 1, open), LB = [lobe(.47, -.15, -.3 * sp, .4 * lerp(.8, 1, open), .083, .055, curl * .5), lobe(.5, .01, .02, .46 * lerp(.8, 1, open), .088, .058, curl * .5), lobe(.46, .16, .34 * sp, .37 * lerp(.8, 1, open), .08, .053, curl * .4)], TH = lobe(.16, .15, lerp(.55, 1.0, open), .35, .078, .052, lerp(-.05, -.3, open) - (o.tuck ?? 0));
  const all = [LB[0], LB[2], LB[1], TH], pd = curve(palm), dd = pd + all.map((q) => q.d).join("");
  const ink = `<path d="${all.map((q) => q.thorn).join("")}" fill="${M.barkD}" stroke="${INK}" stroke-width="${f1(lw * 1.1)}" stroke-linejoin="round"/><path d="${dd}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>`;
  const col = [mix(M.barkS, M.bark, .7), mix(M.bark, M.barkL, .55), light ? mix(M.barkL, M.barkR, .35) : mix(M.barkL, M.ash, .22)]; let f = `<path d="${dd}" fill="${col[1]}"/>`, A = [], B = [], C = [];
  const lit = light ? angOf(w, light) : -PI / 2;
  for (const q of all) { const off = (i, v) => { const b = angOf(q.S[Math.max(0, i - 1)], q.S[Math.min(9, i + 1)]), n = Math.sin(lit - b) > 0 ? 1 : -1, r = q.W(i / 9) * S * v * n; return [q.S[i][0] - Math.sin(b) * r, q.S[i][1] + Math.cos(b) * r]; }; A.push(poly([...[2, 4, 6, 8, 9].map((i) => off(i, -.15)), ...[9, 7, 5, 3].map((i) => off(i, -.97))])); B.push(poly([3, 5, 7, 8].map((i) => off(i, .6)), false)); C.push(poly([off(5, .95), off(6, .1), off(5, -.9)], false)); }
  const pm = (u, v) => T(lerp(-.05, .54, u), v * .2 * (u < .25 ? lerp(.6, 1, u * 4) : 1));
  f += `<path d="${A.join("")}" fill="${col[0]}"/><path d="${pd}" fill="${M.barkD}"/>` + plates(pm, { len: S * .6, wid: S * .2, lanes: 4, pl: S * .3, seed, light, reach: o.reach, k, t, day: o.day, hot: o.hot, heat: (u, v) => .9 * Math.exp(-(((u - .05) / .22) ** 2)) + .35 * hash(Math.round(u * 5) + seed, Math.round(v * 3)) }) + `<path d="${B.join("")}" fill="none" stroke="${light ? M.barkR : M.ash}" stroke-width="${f1(2.4 * k)}" stroke-linecap="round" opacity=".9"/><path d="${C.join("")}" fill="none" stroke="${M.barkD}" stroke-width="${f1(3 * k)}" opacity=".8"/>`;
  return { ink, fill: f, svg: ink + f, d: dd + all.map((q) => q.thorn).join(""), lobes: LB, thumb: TH, palm: T(.32, 0), tip: LB[1].tip, T, col };
}

// ---------- the forest that grows out of it
export function fern(x, y, l, a, o = {}) {   // a rad, bend + curls to the right
  const t = o.t ?? 0, sd = o.seed ?? 1, k = o.k ?? 1, b = (o.bend ?? .7) + .035 * Math.sin(t * .9 + sd), N = o.n ?? 11, P = []; let px = x, py = y, q = a; for (let i = 0; i <= N; i++) { P.push([px, py, q]); px += Math.cos(q) * l / N; py += Math.sin(q) * l / N; q += b / N; }
  const L = [[], []], v = []; for (let i = 1; i <= N; i++) for (const sg of [-1, 1]) { const [cx, cy, c] = P[i], w = l * .34 * Math.sin(PI * (i / N * .82 + .16)) ** .8, e = c + sg * (1.08 - .4 * i / N), n = e + sg * -.35, tip = [cx + Math.cos(e) * w, cy + Math.sin(e) * w], m = [cx + Math.cos(e) * w * .5, cy + Math.sin(e) * w * .5], h = l * .042; L[sg > 0 ? 1 : 0].push(`M${f1(cx)}${g(cy)}Q${f1(m[0] - Math.sin(e) * h * 1.5)}${g(m[1] + Math.cos(e) * h * 1.5)}${g(tip[0])}${g(tip[1])}Q${f1(m[0] + Math.sin(e) * h)}${g(m[1] - Math.cos(e) * h)}${g(cx)}${g(cy)}`); void n; if (i % 2) v.push(poly([[cx, cy], L2([cx, cy], tip, .7)], false)); }
  const up = Math.cos(a + b / 2) > 0 ? 0 : 1, rib = stroke(P, 5 * k, 1.5 * k), all = L[0].join("") + L[1].join("");
  return `<path d="${all}${rib}" fill="${INK}" stroke="${INK}" stroke-width="${f1(7 * k)}" stroke-linejoin="round"/><path d="${L[1 - up].join("")}" fill="${mix(M.cfernD, M.cfern, .45)}"/><path d="${L[up].join("")}" fill="${M.cfern}"/><path d="${v.join("")}" fill="none" stroke="${M.cfernL}" stroke-width="${f1(1.8 * k)}" opacity=".9"/><path d="${rib}" fill="${M.cfernL}"/>`;
}
export function orchid(x, y, r, o = {}) {   // x, y = where its stem grows out of the bark; the flower stands above it
  const t = o.t ?? 0, k = o.k ?? r / 34, sw = .04 * Math.sin(t * .8 + 1), h = o.stem ?? r * 1.7, a = (o.lean ?? .25) + sw, fx = x + Math.sin(a) * h, fy = y - Math.cos(a) * h, rot = (o.rot ?? .15) + sw, P = (an, l, w) => { const e = an + rot - PI / 2, c = Math.cos(e), s = Math.sin(e), q = (u, v) => [fx + c * u * l * r - s * v * w * r, fy + s * u * l * r + c * v * w * r]; return curve([[...q(.05, 0), 1], q(.4, -.42), q(.78, -.46), q(1, -.05), q(.82, .42), q(.4, .4)]); };
  const lf = (an, l) => { const c = Math.cos(an), s = Math.sin(an), q = (u, v) => [x + c * u * l * r - s * v * r, y + s * u * l * r + c * v * r]; return curve([[...q(-.1, 0), 1], q(.35, -.26), [...q(1, .1), 1], q(.4, .2)]); }, seps = [P(0, 1, .62), P(2.15, 1, .6), P(-2.15, 1, .6)], pets = [P(1.2, 1.05, 1.02), P(-1.2, 1.05, 1.02)], ln = [-.25, .1, .4].flatMap((v) => [1.2, -1.2].map((an) => { const e = an + rot - PI / 2 + v * .5; return poly([[fx + Math.cos(e) * r * .3, fy + Math.sin(e) * r * .3], [fx + Math.cos(e) * r * .74, fy + Math.sin(e) * r * .74]], false); })).join(""), st = stroke([[x, y], [lerp(x, fx, .4) - r * .12, lerp(y, fy, .5)], [fx, fy]], 6 * k, 4 * k), lv = lf(-.35, 1.5) + lf(-2.7, 1.35), e = rot + PI / 2, lip = curve([[-.2, -.06], [-.34, .2], [-.1, .34], [0, .62], [.1, .34], [.34, .2], [.2, -.06]].map(([a, b]) => [fx + (Math.cos(rot) * a - Math.sin(rot) * b) * r, fy + (Math.sin(rot) * a + Math.cos(rot) * b) * r])); void e;
  return `<path d="${lv}${st}" fill="${M.cfern}" stroke="${INK}" stroke-width="${f1(7 * k)}" stroke-linejoin="round" paint-order="stroke"/><path d="${seps.join("")}${pets.join("")}" fill="${INK}" stroke="${INK}" stroke-width="${f1(8 * k)}" stroke-linejoin="round"/><path d="${seps.join("")}" fill="${mix(M.orch, M.orchS, .45)}"/><path d="${pets.join("")}" fill="${M.orch}" stroke="${mix(M.orchS, INK, .3)}" stroke-width="${f1(1.6 * k)}"/><path d="${ln}" fill="none" stroke="${M.orchS}" stroke-width="${f1(2 * k)}"/><path d="${lip}" fill="${M.orchY}" stroke="${mix(M.orchY, INK, .6)}" stroke-width="${f1(2 * k)}"/><circle cx="${f1(fx)}" cy="${f1(fy)}" r="${f1(r * .12)}" fill="${M.orch}"/>`;
}
export function moss(P, h, o = {}) {   // a cushion of moss that lies along the points P, h thick
  const k = o.k ?? 1, sd = o.seed ?? 1, S = sample(P, Math.max(8, Math.round(sample(P, 8).len / (7 * k)))), m = S.length - 1, up = [], hi = []; S.forEach((p, i) => { const a = angOf(S[Math.max(0, i - 1)], S[Math.min(m, i + 1)]) - PI / 2, e = Math.sin(PI * clamp(i / m * .94 + .03)) ** .5, r = h * e * (i % 2 ? .55 : 1) * (.75 + .5 * hash(sd, i)); up.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]); if (i % 3 === 1) hi.push(poly([[p[0] + Math.cos(a) * r * .2, p[1] + Math.sin(a) * r * .2], [p[0] + Math.cos(a) * r * 1.1, p[1] + Math.sin(a) * r * 1.1]], false)); });
  const dn = S.map((p, i) => { const a = angOf(S[Math.max(0, i - 1)], S[Math.min(m, i + 1)]) + PI / 2, r = h * (.35 + .75 * hash(sd + 3, i)) * Math.sin(PI * clamp(i / m * .94 + .03)); return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; }).reverse(), d = poly([...up, ...dn]);
  return `<path d="${d}" fill="${M.cfernD}" stroke="${INK}" stroke-width="${f1(6 * k)}" stroke-linejoin="round" paint-order="stroke"/><path d="${poly([...up, ...S.map((p, i) => L2(p, dn[m - i], .25)).reverse()])}" fill="${mix(M.cfernD, M.cfern, .75)}"/><path d="${hi.join("")}" stroke="${M.cfernL}" stroke-width="${f1(2.6 * k)}" stroke-linecap="round" fill="none"/>`;
}

// ---------- chains
export function ik(a, b, l1, l2, bend) { let d = dist(a, b); const m = (l1 + l2) * .995; if (d > m) d = m; const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), e = angOf(a, b) + bend * Math.acos(c); return [a[0] + Math.cos(e) * l1, a[1] + Math.sin(e) * l1]; }
// an arm of three pieces: J = [shoulder, elbow, elbow, wrist], W = half widths at the four
export function arm3(J, W, o = {}) {
  const k = o.k ?? 1, sd = o.seed ?? 1, seg = [0, 1, 2].map((i) => { const a = J[i], b = J[i + 1], n = angOf(a, b) + PI / 2, bow = (o.bow ?? [.05, -.04, .04])[i] * dist(a, b), m = L2(a, b, .45); return limb([a, [m[0] + Math.cos(n) * bow, m[1] + Math.sin(n) * bow], b], [W[i] * (i ? .92 : 1), lerp(W[i], W[i + 1], .4) * (i ? 1.02 : 1.06), W[i + 1] * .82], { ...o, seed: sd + i * 7, h0: i ? .95 : .3, h1: .95 }); });
  const js = [1, 2].map((i) => joint(J[i], W[i] * 1.12, { ...o, seed: sd + i * 3 })), sh = [];
  for (const i of [1, 2]) { const a = angOf(J[i - 1], J[i]), b = angOf(J[i], J[i + 1]), out = Math.atan2(Math.sin(a) - Math.sin(b), Math.cos(a) - Math.cos(b)); for (const [q, l] of i === 1 ? [[-.25, 1.9], [.35, 1.25]] : [[.1, 1.7]]) sh.push([J[i][0] + Math.cos(out + q) * W[i] * .8, J[i][1] + Math.sin(out + q) * W[i] * .8, out + q * .7, W[i] * l, W[i] * .8]); }
  return { ink: seg.map((q) => q.ink).join("") + js.map((q) => q.ink).join(""), under: shards(sh, { k, rim: o.light ? M.barkR : undefined }), fill: seg[2].fill + js[1].fill + seg[1].fill + js[0].fill + seg[0].fill, d: seg.map((q) => q.d).join("") + js.map((q) => q.d).join(""), seg };
}
// a leg: hip, knee, ankle + the foot
export function leg(H, K, A, W, ft, o = {}) {
  const k = o.k ?? 1, sd = o.seed ?? 1, F = foot(ft), a = limb([H, L2(H, K, .5), K], [W[0], W[1], W[2] * .85], { ...o, seed: sd, h0: .2, h1: .95 }), d = angOf(A, K), low = [A[0] + Math.cos(d + PI) * W[3] * .5, A[1] + Math.sin(d + PI) * W[3] * .5], b = limb([K, L2(K, A, .3), low], [W[2] * .9, W[2] * 1.02, W[3] * .86, W[3] * 1.05], { ...o, seed: sd + 4, h0: .95, h1: 1 }), kn = joint(K, W[2] * 1.2, { ...o, seed: sd + 2 }), n = Math.atan2(K[1] - (H[1] + A[1]) / 2, K[0] - (H[0] + A[0]) / 2), sh = shards([[K[0] + Math.cos(n) * W[2] * .8, K[1] + Math.sin(n) * W[2] * .8, n - .4, W[2] * 1.3, W[2] * .8]], { k, rim: o.light ? M.barkR : undefined });
  return { under: F.under, svg: F.svg + b.ink + sh + a.ink + kn.ink + b.fill + a.fill + kn.fill, foot: F, d: a.d + b.d + kn.d + F.d, over: a, low: b };
}
export { f1, vnoise, wid, pick, angOf, zig, logLeg };
