// Manananggal: THE PARTS of the yard (plants, house, ladder, jar, washing, rooster, earth). Scenes never call this file: they use legend-mnn-yard.mjs. D4, 22 Dec 2026, typed off key-I1 / I7 / I8.
// Every part: screen px in, svg string out, colours from M / E only, seeded, pure in (t, wind). u = size of the ink and the grain (1 = key-I8, where a house post is 74 px wide).
import * as MN from "./legend-mnn-look.mjs";
import { path, poly, sample, tubePts, f1 } from "./folklore/cast/re-hands.mjs";
const { M, E, hash, lerp, clamp, mix, uid } = MN;
export { path, poly, sample, tubePts, f1 };
const D = Math.PI / 180;
export const J = (s, a = 1) => (hash(s) - 0.5) * 2 * a;
export const F = (d, c, op = 1) => op <= 0.01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const S = (d, w, c = E.ink, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const FI = (d, c, w, col = E.ink) => `<path d="${d}" fill="${c}" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
export const tl = (P, w, c = E.ink, a = 0.3, b = 0.3) => F(path(tubePts(sample(P, 2), (s) => w / 2 * Math.max(0.1, Math.min(1, 0.1 + s / a, 0.1 + (1 - s) / b)), { tip: false })), c);
export const iw = (u) => Math.max(3.5, 6.2 * u);
export const sway = (t, seed) => (Math.sin(t * 1.15 + seed * 1.7) + 0.55 * Math.sin(t * 2.1 + seed * 2.9) + 0.25 * Math.sin(t * 3.7 + seed)) / 1.8;
export const clip = (d, inner) => { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };

// ================================================================= PLANTS
// one banana leaf: { x, y (stem end), len, ang (deg, 0 right, -90 up), bend (deg over its length, + = clockwise), w (half width), seed, cuts, stem, dark 0..1 (turned from the light), black: true (a silhouette) }
export function leaf(o, t = 0, wind = 0.3, shake = 0) {
  const { x, y, len, seed = 1, stem = 0.1, dark = 0 } = o, W = o.w ?? len * 0.17, u = o.u ?? clamp(len / 420, 0.55, 1.5);
  const sw = sway(t, seed) * (1.2 + 5 * wind) + shake * 4.5 * Math.sin(t * 15 + seed), a0 = o.ang + sw * 0.6, bend = o.bend + sw * 1.6, N = 16, C = [[x, y]], A = [a0 * D];
  for (let i = 1; i <= N; i++) { const s = i / N, a = (a0 + bend * s ** 1.35) * D; A.push(a); C.push([C[i - 1][0] + Math.cos(a) * len / N, C[i - 1][1] + Math.sin(a) * len / N]); }
  const at = (s) => { const v = clamp(s) * N, i = Math.min(N - 1, Math.floor(v)), r = v - i; return [lerp(C[i][0], C[i + 1][0], r), lerp(C[i][1], C[i + 1][1], r), lerp(A[i], A[i + 1], r)]; };
  const pw = (s) => { const q = clamp((s - stem) / (1 - stem)); return W * Math.sin(Math.PI * q ** 0.72) ** 0.62; };
  const edge = (s, g, k = 1) => { const [px, py, a] = at(s), w = pw(s) * k, fw = w * 0.42; return [px - Math.sin(a) * g * w + Math.cos(a) * fw, py + Math.cos(a) * g * w + Math.sin(a) * fw]; };
  const top = Math.cos(A[8]) >= 0 ? -1 : 1, nc = o.cuts ?? 4, cols = o.black ? [mix(M.leafD, M.ink, 0.62), mix(M.leafD, M.ink, 0.8), mix(M.leafD, M.ink, 0.35)] : [mix(M.leaf, M.leafD, dark), mix(M.leafD, M.palm, dark * 0.5), mix(M.leafL, M.leaf, dark)];
  let s = "", inkD = "", veins = "", lit = "";
  for (const g of [-top, top]) {
    const cs = []; for (let i = 0; i < nc; i++) cs.push(stem + (1 - stem) * clamp(0.16 + (i + 0.5 + J(seed * 3 + i * 7 + g, 0.36)) / nc * 0.8, 0.12, 0.93));
    const P = [[...at(stem * 0.9).slice(0, 2), 1]]; let last = stem;
    for (let i = 0; i <= nc; i++) {
      const e = i < nc ? cs[i] : 1, n = i < nc ? 3 : 4; for (let j = i ? 0 : 1; j < n; j++) { const q = edge(lerp(last, e, j / n), g); P.push(j === 0 ? [...q, 1] : q); }
      if (i < nc) { const dp = 0.25 + 0.5 * hash(seed + i * 5 + g * 3); P.push([...edge(e - 0.006, g), 1], [...edge(e - 0.03 * dp, g, 1 - dp), 1]); last = e + 0.028; if ((i + (g > 0 ? 1 : 0) + seed) % 3 === 0) lit += lobe(at, edge, i ? cs[i - 1] + 0.03 : stem + 0.05, e - 0.01, g); }
    }
    P.push([...at(1).slice(0, 2), 1]); for (let i = 7; i >= 1; i--) P.push(at(lerp(stem, 1, i / 8)).slice(0, 2));
    const d = path(P); s += F(d, g === top ? cols[0] : cols[1]); inkD += d;
    for (let i = 1; i < 13; i++) { const v = stem + (1 - stem) * i / 13.5, p = at(v), q = edge(v, g, 0.84 - 0.2 * hash(i + seed)); veins += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }
  }
  const rib = path(tubePts(C, (q) => lerp(0.024, 0.004, q) * len ** 0.86 * 2.1, { tip: false }));
  return S(inkD, iw(u)) + s + F(lit, cols[2], 0.75) + S(veins, 1.8 * u, o.black ? cols[2] : M.leafD, o.black ? 0.7 : 0.55) + (o.black ? F(rib, mix(M.leaf, M.ink, 0.35)) : FI(rib, mix(M.leafRib, M.leaf, dark * 0.6), 1.6 * u, M.leafD));
}
function lobe(at, edge, a, b, g) { const P = [at(a + 0.01).slice(0, 2)]; for (let i = 0; i <= 3; i++) P.push(edge(lerp(a, b, i / 3), g, 0.93)); P.push(at(b - 0.01).slice(0, 2)); return poly(P); }
// a stem of a banana tree
export function trunk(x, y0, y1, w, u = 1) {
  const L = [[x - w * 0.1, y0, 1], [x - w * 0.34, y0 + w * 0.8], [x - w * 0.46, lerp(y0, y1, 0.5)], [x - w * 0.62, y1, 1]], R = [[x + w * 0.62, y1, 1], [x + w * 0.44, lerp(y0, y1, 0.5)], [x + w * 0.32, y0 + w * 0.8], [x + w * 0.1, y0, 1]], d = path([...L, ...R]);
  return FI(d, M.leafD, iw(u)) + F(path([[x - w * 0.06, y0 + w * 0.2, 1], [x - w * 0.32, y0 + w], [x - w * 0.42, lerp(y0, y1, 0.5)], [x - w * 0.55, y1, 1], [x - w * 0.12, y1, 1], [x - w * 0.02, y0 + w]]), M.leaf) + tl([[x + w * 0.1, y0 + w * 0.7], [x + w * 0.16, y1 - w * 0.2]], 5 * u, M.leafRib) + tl([[x - w * 0.25, lerp(y0, y1, 0.2)], [x - w * 0.3, y1]], 4 * u, M.leafD);
}
// palms: one crown per frame as a symbol, trunks by hand
export function palmCrown(seed) {
  let s = "", hi = "";
  for (let i = 0; i < 10; i++) {
    const a0 = (-205 + i * 26 + J(seed + i, 7)) * D, L = 50 + 10 * hash(seed + i * 3), dir = Math.cos(a0) >= 0 ? 1 : -1, C = [[0, 0]];
    for (let j = 1; j <= 9; j++) { const a = a0 + dir * (j / 9) ** 1.5 * (0.75 + 0.35 * Math.abs(Math.sin(a0))); C.push([C[j - 1][0] + Math.cos(a) * L / 9, C[j - 1][1] + Math.sin(a) * L / 9]); }
    const P = C.map((c) => [c[0], c[1] - 1]);
    for (let j = 9; j >= 1; j--) { const c = C[j], l = 15 * Math.sin(Math.PI * clamp(j / 10 + 0.08)) + 3; P.push([c[0] + dir * l * 0.35, c[1] + l], [c[0] - dir * 1.2, c[1] + 1.8]); }
    s += poly(P); if (i % 2) hi += poly(C.slice(1, 8), false);
  }
  return F(s, M.palm) + S(hi, 1.4, M.palmL, 0.8) + F(path([[-5, -2], [0, -5], [5, -1], [3, 5], [-4, 4]]), M.palm);
}
export function palm(id, x, y, h, lean, t, wind, seed) {
  const X = x + lean + sway(t, seed) * h * 0.012 * (0.4 + wind), Y = y - h, C = sample([[x, y], [x + lean * 0.25, y - h * 0.4], [X, Y]], 5), w = h * 0.03;
  return F(path(tubePts(C, (s) => lerp(w, w * 0.55, s), { tip: false })), M.palm) + `<use href="#${id}" transform="translate(${f1(X)} ${f1(Y)}) rotate(${f1(sway(t + 1, seed) * (1 + 4 * wind))}) scale(${Math.round(h * 0.0085 * 1000) / 1000 * (seed % 2 ? -1 : 1)} ${Math.round(h * 0.0085 * 1000) / 1000})"/>`;
}
// a dark band of trees and bushes: bumps with leaf points on the upper edge
export function treeline(x0, x1, yt, yb, seed, c, pt = 26) {
  const P = [[x0, yb, 1]], N = Math.max(6, Math.round((x1 - x0) / pt));
  for (let i = 0; i <= N; i++) { const q = i / N, x = lerp(x0, x1, q), b = Math.sin(q * 9 + seed) * 0.3 + Math.sin(q * 23 + seed * 2) * 0.22 + hash(seed + i) * 0.3, y = yt + (0.5 - b) * (yb - yt) * 0.32; P.push([x - pt * 0.3, y + pt * 0.5, 1], [x + J(seed + i * 3, pt * 0.3), y - pt * 0.45, 1]); }
  P.push([x1, yb, 1]); return F(poly(P), c);
}
const flower = (x, y, r, seed) => { let a = "", b = ""; const a0 = hash(seed) * 6; for (let i = 0; i < 5; i++) { const q = a0 + i * 1.2566, e = [x + Math.cos(q) * r, y + Math.sin(q) * r * 0.9], n = [-Math.sin(q), Math.cos(q)]; a += path([[x, y, 1], [lerp(x, e[0], 0.6) + n[0] * r * 0.42, lerp(y, e[1], 0.6) + n[1] * r * 0.42], [e[0] + n[0] * r * 0.16, e[1] + n[1] * r * 0.16], [e[0] - n[0] * r * 0.2, e[1] - n[1] * r * 0.2], [lerp(x, e[0], 0.6) - n[0] * r * 0.42, lerp(y, e[1], 0.6) - n[1] * r * 0.42]]); b += `M${f1(x)} ${f1(y)}L${f1(lerp(x, e[0], 0.7))} ${f1(lerp(y, e[1], 0.7))}`; }
  return FI(a, M.flower, Math.max(2.4, r * 0.09)) + S(b, r * 0.09, M.flowerD) + S(`M${f1(x)} ${f1(y)}l${f1(r * 0.5)} ${f1(-r * 0.5)}`, r * 0.13, M.leafRib) + `<path d="M${f1(x + r * 0.5)} ${f1(y - r * 0.55)}h0.1" stroke="${M.band}" stroke-width="${f1(r * 0.28)}" stroke-linecap="round"/>`; };
// shrubs: kind "blade" (long arching straps) | "broad" (oval leaves; fl = number of hibiscus flowers)
export function shrub(o, t = 0, wind = 0.3) {
  const { x, y, s = 100, seed = 1, kind = "blade", fl = 0, n = 9 } = o, u = o.u ?? clamp(s / 220, 0.45, 1.4), it = [];
  for (let i = 0; i < n; i++) {
    const q = n > 1 ? i / (n - 1) : 0.5, sw = sway(t, seed + i * 0.6) * (0.02 + 0.09 * wind), a = kind === "blade" ? (-168 + 156 * q + J(seed + i, 9)) * D : (-165 + 150 * ((i * 0.618) % 1) + J(seed + i, 14)) * D, L = s * (0.7 + 0.45 * hash(seed + i * 3)) * (kind === "blade" ? 1 : 0.35 + 0.75 * hash(seed + i * 9));
    const dir = Math.cos(a) >= 0 ? 1 : -1, z = Math.abs(q - 0.5);
    if (kind === "blade") {
      const C = sample([[x + (q - 0.5) * s * 0.3, y], [x + (q - 0.5) * s * 0.3 + Math.cos(a) * L * 0.55, y + Math.sin(a) * L * 0.66 - s * 0.03], [x + (q - 0.5) * s * 0.3 + Math.cos(a) * L * 1.1 + dir * L * 0.07 + sw * L * 2, y + Math.sin(a) * L * (1 - 0.35 * Math.abs(Math.cos(a))) + Math.cos(a) ** 2 * L * 0.12]], 4), w = s * 0.075;
      const T = tubePts(C, (v) => w * Math.sin(Math.PI * clamp(v * 0.86 + 0.12)) ** 0.8 + 0.6, { tip: false }), H = C.length;
      it.push([-z, FI(path(T), i % 3 ? M.grass : M.grassD, iw(u) * 0.75) + F(path([...T.slice(0, H), ...C.slice().reverse()]), i % 3 ? mix(M.grass, M.leafL, 0.55) : M.grass, 0.9)]);
    } else {
      const px = x + Math.cos(a) * L + sw * L, py = y + Math.sin(a) * L, b = a + J(seed + i * 5, 0.8), l = s * (0.36 + 0.12 * hash(seed + i)), c = Math.cos(b), n2 = Math.sin(b), P = (f, g) => [px + c * l * f - n2 * l * g, py + n2 * l * f + c * l * g];
      const d = path([[...P(-0.5, 0), 1], P(-0.2, -0.3), P(0.22, -0.26), [...P(0.62, 0), 1], P(0.22, 0.28), P(-0.2, 0.3)]);
      it.push([Math.sin(a) * L, FI(d, i % 2 ? M.leaf : M.grass, iw(u) * 0.75) + F(path([[...P(-0.5, 0), 1], P(-0.2, -0.27), P(0.22, -0.24), [...P(0.6, 0), 1]]), i % 2 ? M.leafL : mix(M.grass, M.leafL, 0.5), 0.85)]);
    }
  }
  it.sort((a, b) => a[0] - b[0]); let r = kind === "broad" ? FI(path([[x - s * 0.8, y, 1], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const a = (-176 + i * 21.5) * D, k = s * (0.82 + J(seed + i * 3, 0.1)) * (i % 2 ? 1.06 : 0.9); return [x + Math.cos(a) * k, y + Math.sin(a) * k * 0.95]; }), [x + s * 0.8, y, 1]]), M.leafD, iw(u) * 0.75) : ""; r += it.map((q) => q[1]).join("");
  for (let i = 0; i < fl; i++) { const a = (-150 + 120 * (i + 0.5) / fl) * D; r += flower(x + Math.cos(a) * s * 0.62 + sway(t, seed + i) * 3 * wind, y + Math.sin(a) * s * (0.55 + 0.25 * hash(seed + i)), s * 0.17, seed + i); }
  return r;
}
export function tuft(x, y, s, seed, t = 0, wind = 0.3) { let a = "", b = ""; for (let i = 0; i < 7; i++) { const q = i / 6 - 0.5, h = s * (0.55 + 0.55 * hash(seed + i)), l = q * s * 0.9 + sway(t, seed + i) * s * 0.09 * wind, d = poly([[x + q * s * 0.5 - s * 0.05, y], [x + q * s * 0.5 + l * 0.35 - s * 0.02, y - h * 0.6], [x + q * s * 0.5 + l, y - h], [x + q * s * 0.5 + l * 0.4 + s * 0.05, y - h * 0.5], [x + q * s * 0.5 + s * 0.06, y]]); if (i % 2) a += d; else b += d; } return F(b, M.grassD) + F(a, M.grass); }

// ================================================================= WOOD, BAMBOO, THATCH
export function post(x, y0, y1, w, o = {}) {
  const u = o.u ?? w / 74, sd = o.seed ?? 1, L = [], R = []; for (let i = 0; i <= 5; i++) { const y = lerp(y0, y1, i / 5); L.push([x - w / 2 + J(sd + i, w * 0.025), y]); R.push([x + w / 2 + J(sd + i + 9, w * 0.025), y]); }
  L[0][2] = L[5][2] = R[0][2] = R[5][2] = 1; const d = path([...L, ...R.slice().reverse()]);
  let s = F(d, o.dark ? mix(M.post, M.postD, 0.55) : M.post) + F(path([...R.map((p, i) => [p[0] - w * (0.34 + J(sd + i * 3, 0.07)), p[1], p[2]]), ...R.slice().reverse()]), M.postD, 0.75), g = "";
  if (!o.dark) s += F(path([...L.map((p) => [p[0] + w * 0.06, p[1], p[2]]), ...L.map((p, i) => [p[0] + w * (0.17 + J(sd + i * 5, 0.05)), p[1], p[2]]).reverse()]), mix(M.post, M.bam, 0.4), 0.8);
  for (let i = 0; i < Math.min(16, (y1 - y0) / (w * 0.75)); i++) { const gx = x + J(sd + i * 7, w * 0.36), gy = lerp(y0, y1, hash(sd + i * 11)), l = w * (0.5 + hash(sd + i)); g += `M${f1(gx)} ${f1(gy)}q${f1(J(i + sd, w * 0.06))} ${f1(l / 2)} 0 ${f1(l)}`; }
  s += S(g, 2.2 * u, M.postD, 0.7);
  for (const y of o.bands ?? []) s += bands(x, y, w, u);
  if (o.orn) s += ornament(x, o.orn, w);
  return s + S(d, iw(u));
}
function bands(x, y, w, u) { let s = ""; for (const [dy, h] of [[-0.3, 0.13], [-0.09, 0.17], [0.16, 0.13]]) { const a = y + dy * w, b = a + h * w, c = w * 0.06; const q = path([[x - w / 2, a, 1], [x, a + c], [x + w / 2, a, 1], [x + w / 2, b, 1], [x, b + c], [x - w / 2, b, 1]]); s += FI(q, M.band, 2.6 * u) + F(path([[x + w * 0.2, a + c * 0.7, 1], [x + w / 2, a, 1], [x + w / 2, b, 1], [x + w * 0.16, b + c * 0.7, 1]]), M.bamD, 0.7); } return s; }
function ornament(x, y, w) { let d = ""; const P = (a, r0, r1, g) => { const c = Math.cos(a * D), n = Math.sin(a * D), q = (r, t) => [x + (c * r - n * t) * w, y + (n * r + c * t) * w]; return path([[...q(r0, 0), 1], q(lerp(r0, r1, 0.55), -g), [...q(r1, 0), 1], q(lerp(r0, r1, 0.55), g)]); }; for (const a of [-90, -48, -132, -12, -168]) d += P(a, 0.1, a === -90 ? 0.56 : 0.42, 0.075); for (const a of [-70, -110]) d += P(a, 0.42, 0.62, 0.035); d += path([[x - w * 0.16, y + w * 0.05], [x, y - w * 0.01], [x + w * 0.16, y + w * 0.05], [x, y + w * 0.11]]); return F(d, M.band); }
export function beam(x0, x1, y, h, o = {}) {
  const u = o.u ?? 1, sd = o.seed ?? 3, dy = o.dy ?? 0, d = path([[x0, y, 1], [(x0 + x1) / 2, y + dy / 2 - h * 0.03], [x1, y + dy, 1], [x1, y + dy + h, 1], [(x0 + x1) / 2, y + dy / 2 + h * 1.02], [x0, y + h, 1]]); let g = "";
  for (let i = 0; i < Math.min(14, (x1 - x0) / (h * 1.6)); i++) { const gx = lerp(x0 + h * 0.3, x1 - h, hash(sd + i * 3)), l = h * (0.6 + 1.4 * hash(sd + i * 5)); g += `M${f1(gx)} ${f1(y + dy * (gx - x0) / (x1 - x0) + h * (0.25 + 0.55 * hash(sd + i)))}q${f1(l / 2)} ${f1(h * 0.08)} ${f1(l)} 0`; }
  return F(d, o.dark ? mix(M.post, M.postD, 0.6) : M.post) + F(poly([[x0, y + h * 0.66], [x1, y + dy + h * 0.6], [x1, y + dy + h], [x0, y + h]]), M.postD, 0.8) + (o.dark ? "" : F(poly([[x0, y + h * 0.05], [x1, y + dy + h * 0.05], [x1, y + dy + h * 0.2], [x0, y + h * 0.17]]), mix(M.post, M.bam, 0.5), 0.8)) + S(g, 2 * u, M.postD, 0.8) + S(d, iw(u));
}
// a bamboo pole from A to B: nodes, a light and a dark side
export function pole(A, B, w, o = {}) {
  const u = o.u ?? w / 40, l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, c = (B[0] - A[0]) / l, s = (B[1] - A[1]) / l, sd = o.seed ?? 1, P = (v, g) => [A[0] + c * v - s * g * w, A[1] + s * v + c * g * w], hor = Math.abs(c) > 0.7, up = hor ? (c > 0 ? -1 : 1) : (s > 0 ? 1 : -1);
  const step = o.step ?? w * 3.6, ns = []; for (let v = step * (0.3 + 0.5 * hash(sd)); v < l - w * 0.4; v += step * (0.85 + 0.3 * hash(sd + v))) ns.push(v);
  const side = (g) => { const q = [[...P(0, g), 1]]; for (const v of ns) q.push(P(v - w * 0.32, g * 0.96), P(v, g * 1.13), P(v + w * 0.32, g * 0.96)); q.push([...P(l, g), 1]); return q; };
  const d = path([...side(-0.5), ...side(0.5).reverse()]), base = o.dark ? mix(M.bam, M.bamD, 0.6) : M.bam; let n1 = "", n2 = "";
  for (const v of ns) { const a = P(v, -0.52), b = P(v, 0.52), m = P(v + w * 0.1, 0); n1 += `M${f1(a[0])} ${f1(a[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(b[0])} ${f1(b[1])}`; const a2 = P(v + w * 0.2, -0.46), b2 = P(v + w * 0.2, 0.46), m2 = P(v + w * 0.3, 0); n2 += `M${f1(a2[0])} ${f1(a2[1])}Q${f1(m2[0])} ${f1(m2[1])} ${f1(b2[0])} ${f1(b2[1])}`; }
  let g = ""; for (let i = 0; i < Math.min(9, l / (w * 2.4)); i++) { const a = P(l * hash(sd + i * 3), J(sd + i, 0.2)), k = w * (0.5 + 0.7 * hash(i + sd)); g += `M${f1(a[0])} ${f1(a[1])}l${f1(c * k)} ${f1(s * k)}`; }
  return F(d, base) + F(poly([P(0, -up * 0.16), P(l * 0.5, -up * 0.22), P(l, -up * 0.14), P(l, -up * 0.5), P(0, -up * 0.5)]), M.bamD, 0.62) + (o.dark ? "" : F(poly([P(0, up * 0.38), P(l, up * 0.38), P(l, up * 0.18), P(l * 0.5, up * 0.24), P(0, up * 0.14)]), M.bamL, 0.85)) + S(g, 1.8 * u, M.bamD, 0.6) + S(n2, 2 * u, M.bamD) + S(n1, 3.4 * u) + S(d, iw(u) * 0.85);
}
const lash = (x, y, w, ang, u) => { const c = Math.cos(ang * D), s = Math.sin(ang * D); let d = ""; for (let i = -1; i <= 1; i++) d += `M${f1(x + c * -w * 0.62 - s * i * w * 0.2)} ${f1(y + s * -w * 0.62 + c * i * w * 0.2)}L${f1(x + c * w * 0.62 - s * i * w * 0.2)} ${f1(y + s * w * 0.62 + c * i * w * 0.2)}`; return S(d, w * 0.24) + S(d, w * 0.15, M.sack); };
// the ladder: { tl, bl, tr, br (rail ends), w, n } -> steps[i] = [xLeft, xRight, y] counted from the BOTTOM (0 = lowest)
export function steps(o) { const r = []; for (let i = 0; i < o.n; i++) { const v = 1 - (i + 0.55) / o.n; r.push([lerp(o.tl[0], o.bl[0], v), lerp(o.tr[0], o.br[0], v), lerp(o.tl[1], o.bl[1], v), lerp(o.tr[1], o.br[1], v)]); } return r; }
export function ladder(o) {
  const w = o.w, u = o.u ?? w / 40, ex = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] - (b[0] - a[0]) / l * w * 1.1, a[1] - (b[1] - a[1]) / l * w * 1.1]; }; let s = "", la = "";
  steps(o).forEach(([a, b, ya, yb], i) => { s += F(poly([[a, ya + w * 0.4], [b, yb + w * 0.4], [b, yb + w * 0.8], [a, ya + w * 0.7]]), M.under, 0.35) + pole([a - w * 0.75, ya], [b + w * 0.75, yb], w * 0.82, { u, seed: i + 3, step: w * 5 }); la += lash(a, ya, w, 28, u) + lash(b, yb, w, -28, u); });
  return s + pole(ex(o.tl, o.bl), o.bl, w, { u, seed: 5 }) + pole(ex(o.tr, o.br), o.br, w, { u, seed: 8 }) + la;
}
// the weave: a herringbone of split bamboo as ONE <pattern> (w = strip width px). pale 0..1 = lighter (the shadow wall)
export function weave(w, pale = 0) {
  const id = uid("w"), L = 5, q = w * Math.SQRT1_2, tw = 2 * q * 4, th = 2 * q * L, base = mix(M.wall, M.wallL, pale), hi = mix(base, M.wallL, 0.42), lo = mix(base, M.wallD, 0.16 * (1 - pale * 0.5)); let a = "", b = "", c = "", ln = "";
  const rot = (x, y) => [(x + y) * q, (y - x) * q];      // the strips lie on the diagonals
  for (let n = -1; n < 2; n++) for (let j = -L - 1; j < L + 6; j++) {
    const k = ((j % 4) + 4) % 4, R = (x, y, dx, dy) => poly([rot(x, y), rot(x + dx, y), rot(x + dx, y + dy), rot(x, y + dy)]), h = R(j + 2 * L * n - n * L, j - n * L, L, 1), v = R(j - 1 + 2 * L * n - n * L, j - n * L, 1, L);
    ln += h + v; if (k === 1) c += h; else a += h; if (k === 2) c += v; else b += v;
  }
  const s = `<pattern id="${id}" width="${f1(tw)}" height="${f1(th)}" patternUnits="userSpaceOnUse"><rect width="${f1(tw)}" height="${f1(th)}" fill="${base}"/>${F(a, base)}${F(b, hi)}${F(c, lo)}${S(ln, Math.max(1.6, w * 0.13), M.wallD)}</pattern>`;
  return { id, def: s };
}
export function wall(o, wv) {
  const [x0, y0, x1, y1] = o.box, u = o.u ?? 1, w = 30 * u; let s = `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(x1 - x0)}" height="${f1(y1 - y0)}" fill="url(#${wv.id})"/>`;
  if (o.shade !== 0) s += F(path([[x0, y0, 1], [x1, y0, 1], [x1, lerp(y0, y1, 0.2), 1], [lerp(x0, x1, 0.6), lerp(y0, y1, 0.26)], [lerp(x0, x1, 0.25), lerp(y0, y1, 0.34)], [x0, lerp(y0, y1, 0.46), 1]]), M.wallD, 0.42);
  if (o.win) { const [a, b, c, d] = o.win; let g = ""; for (let i = 1; i < 6; i++) g += `M${f1(lerp(a, c, i / 6))} ${f1(b)}V${f1(d)}`; for (let i = 1; i < 8; i++) g += `M${f1(a)} ${f1(lerp(b, d, i / 8))}H${f1(c)}`; s += FI(poly([[a, b], [c, b], [c, d], [a, d]]), M.under, iw(u)) + S(g, 11 * u) + S(g, 6 * u, M.wall); }
  for (const x of o.ups ?? []) s += pole([x, y0], [x, y1], w * 0.85, { u, seed: x | 0 });
  s += pole([x0 - w * 0.3, y0], [x1, y0 + (o.dy ?? 0)], w, { u, seed: 4 }) + pole([x0 - w * 0.3, y1], [x1, y1 + (o.dy ?? 0)], w, { u, seed: 7 }) + (o.left === 0 ? "" : pole([x0 + w * 0.3, y0], [x0 + w * 0.3, y1], w, { u, seed: 2 }));
  return s;
}
const sliver = ([a, b, c], w) => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, x = -(c[1] - a[1]) / l * w * 0.5, y = (c[0] - a[0]) / l * w * 0.5; return poly([a, [b[0] + x, b[1] + y], c, [b[0] - x, b[1] - y]]); };
// thatch: a = the low corner of the eave, a -> b = the hanging edge, a -> c = the upper edge of what we see
export function thatch(o) {
  const { a, b, c, u = 1, fall = 118, seed = 2, rows = 4 } = o, fx = Math.cos(fall * D), fy = Math.sin(fall * D); let s = FI(poly([a, b, c]), M.thatchD, iw(u));
  for (let r = 0; r < rows; r++) {
    const e = [lerp(b[0], c[0], r / rows), lerp(b[1], c[1], r / rows)], e2 = [lerp(b[0], c[0], (r + 1.1) / rows), lerp(b[1], c[1], (r + 1.1) / rows)], l = Math.hypot(e[0] - a[0], e[1] - a[1]), N = Math.max(5, Math.round(l / (25 * u))), P = [], hi = [], lo = [];
    for (let i = 0; i <= N; i++) {
      const v = i / N, x = lerp(a[0], e[0], v), y = lerp(a[1], e[1], v), h = u * (r ? 30 : 48) * (0.6 + 0.8 * hash(seed + r * 31 + i)), xx = x + fx * h, yy = y + fy * h; P.push([x + (r ? 0 : 0), y + u * 4], [xx, yy]);
      if (i % 2) { const k = Math.min(0.9, v), tx = lerp(a[0], e2[0], k), ty = lerp(a[1], e2[1], k), q = [[lerp(xx, tx, 0.9), lerp(yy, ty, 0.9)], [lerp(xx, tx, 0.45) + J(i, 3 * u), lerp(yy, ty, 0.45)], [xx, yy]]; (hash(seed + i * 3 + r) > 0.45 ? hi : lo).push(q); }
    }
    s += FI(poly([...P, e, e2, a]), r % 2 ? M.thatch : mix(M.thatch, M.thatchD, 0.3), r ? 2.6 * u : iw(u)) + F(lo.map((q) => sliver(q, 5 * u)).join(""), M.thatchD) + F(hi.map((q) => sliver(q, 6 * u)).join(""), M.thatchL);
  }
  return s;
}

// ================================================================= THINGS
export function jar(x, y, w) {
  const h = [[0.29, -1.13], [0.35, -1.1], [0.35, -1.05], [0.27, -1.0], [0.29, -0.95], [0.43, -0.83], [0.5, -0.6], [0.47, -0.34], [0.37, -0.1], [0.31, -0.01]], u = w / 230, P = (a, b) => [x + a * w, y + b * w], d = path([...h.map((p) => P(...p)), ...h.slice().reverse().map((p) => P(-p[0], p[1]))]), arc = (yy, r) => `M${P(-r, yy).map(f1).join(" ")}Q${P(0, yy + 0.13).map(f1).join(" ")} ${P(r, yy).map(f1).join(" ")}`; let dots = "", zz = "", dia = "";
  for (let i = -7; i <= 7; i++) { const a = i / 7.4, q = (yy, r) => P(Math.sin(a * 1.5) * r, yy + 0.065 * Math.cos(a * 1.5)); dots += `M${q(-0.79, 0.47).map(f1).join(" ")}h.1M${q(-0.26, 0.45).map(f1).join(" ")}h.1`; zz += (i === -7 ? "M" : "L") + q(i % 2 ? -0.41 : -0.32, 0.48).map(f1).join(" "); if (i % 2 === 0) { const m = q(-0.6, 0.51), k = 0.055 * w * Math.max(0.25, Math.cos(a * 1.4)); dia += `M${f1(m[0] - k)} ${f1(m[1])}l${f1(k)} ${f1(-w * 0.075)}l${f1(k)} ${f1(w * 0.075)}l${f1(-k)} ${f1(w * 0.075)}Z`; } }
  const inner = F(path([P(0.12, -1.2), P(0.26, -0.8), P(0.3, -0.5), P(0.16, -0.1), P(0.1, 0.1), P(0.7, 0.1), P(0.7, -1.2)]), M.jarD, 0.7) + F(path([P(-0.4, -0.76), P(-0.33, -0.8), P(-0.36, -0.55), P(-0.36, -0.36), P(-0.43, -0.5)]), M.jarL, 0.9) + S(arc(-0.73, 0.5) + arc(-0.48, 0.52), 4.5 * u, M.jarL) + S(arc(-0.88, 0.42), 4 * u, M.jarD) + S(dots, 9 * u, M.jarL) + S(zz, 5 * u, M.jarL) + F(dia, M.jarL);
  return F(path([P(-0.5, 0.0), P(-0.2, -0.05), P(0.4, -0.04), P(0.62, 0.02), P(0.3, 0.07), P(-0.3, 0.06)]), M.groundDD, 0.6) + F(d, M.jar) + clip(d, inner) + F(path([P(-0.25, -1.09), P(0, -1.115), P(0.25, -1.09), P(0, -1.055)]), M.under) + S(d, iw(u));
}
export function stump(x, y0, y1, w) {
  const u = w / 230, d = path([[x - w * 0.46, y0, 1], [x - w * 0.42, lerp(y0, y1, 0.5)], [x - w * 0.52, y1 - w * 0.06], [x - w * 0.6, y1, 1], [x + w * 0.6, y1, 1], [x + w * 0.5, y1 - w * 0.08], [x + w * 0.43, lerp(y0, y1, 0.5)], [x + w * 0.46, y0, 1]]), top = path([[x - w * 0.48, y0], [x, y0 - w * 0.085], [x + w * 0.48, y0], [x, y0 + w * 0.09]]); let g = "";
  for (let i = 0; i < 8; i++) { const gx = x + (i / 7 - 0.5) * w * 0.78; g += `M${f1(gx)} ${f1(lerp(y0, y1, 0.14 + 0.2 * hash(i)))}q${f1(J(i, 9 * u))} ${f1((y1 - y0) * 0.25)} ${f1(J(i + 4, 6 * u))} ${f1((y1 - y0) * (0.4 + 0.2 * hash(i + 2)))}`; }
  return FI(d, M.post, iw(u)) + F(path([[x + w * 0.1, y0, 1], [x + w * 0.16, lerp(y0, y1, 0.5)], [x + w * 0.06, y1, 1], [x + w * 0.56, y1 - 3, 1], [x + w * 0.4, lerp(y0, y1, 0.5)], [x + w * 0.44, y0, 1]]), M.postD, 0.7) + S(g, 3.4 * u, M.postD) + FI(top, mix(M.bam, M.post, 0.35), iw(u) * 0.8) + S(path([[x - w * 0.3, y0], [x, y0 - w * 0.05], [x + w * 0.3, y0], [x, y0 + w * 0.055]]) + path([[x - w * 0.13, y0], [x, y0 - w * 0.02], [x + w * 0.14, y0], [x, y0 + w * 0.025]]), 2.4 * u, M.postD);
}
// washing on a line from a to b. items: [[u 0..1, width px, drop px, "A" | "B" | "S" (skirt) ]]; sw 0..1
export function washing(o, t, wind, sw = 0.5) {
  const { a, b, u = 0.6 } = o, sag = (v) => lerp(a[1], b[1], v) + Math.sin(Math.PI * v) * 34 * u, X = (v) => lerp(a[0], b[0], v), l = b[0] - a[0]; let s = S(path([0, 0.25, 0.5, 0.75, 1].map((v) => [X(v), sag(v)]), false), 5 * u) + S(path([0, 0.25, 0.5, 0.75, 1].map((v) => [X(v), sag(v)]), false), 2.4 * u, M.sack);
  o.items.forEach(([v, w, h, k], i) => {
    const amp = (0.25 + 0.9 * wind) * sw, m = (q, lag) => sway(t * 1.25 - lag, i * 2.3 + q * 1.4) * amp * h * 0.16 + amp * h * 0.05, x0 = X(v) - w / 2, x1 = X(v) + w / 2, y0 = sag(v - w / 2 / l), y1 = sag(v + w / 2 / l), fl = k === "S" ? 0.16 : 0.03, col = k === "B" ? M.washB : k === "S" ? M.skirt : M.washA, lo = k === "B" ? mix(M.washB, M.ink, 0.35) : k === "S" ? M.skirtS : mix(M.washA, M.blouse, 0.35);
    const B = [0, 0.25, 0.5, 0.75, 1].map((q) => [lerp(x0 - w * fl, x1 + w * fl, q) + m(q, 0.35), lerp(y0, y1, q) + h + (q === 0.25 || q === 0.75 ? 1 : -1) * h * 0.035 + m(q + 0.6, 0.35) * 0.35]), mid = (g) => [g ? x1 + w * fl * 0.4 + m(1, 0.15) * 0.45 : x0 - w * fl * 0.4 + m(0, 0.15) * 0.45, lerp(y0, y1, g) + h * 0.5], d = path([[x0, y0, 1], [(x0 + x1) / 2, (y0 + y1) / 2 + h * 0.035], [x1, y1, 1], mid(1), [...B[4], 1], B[3], B[2], B[1], [...B[0], 1], mid(0)]);
    s += F(d, col) + F(path([[lerp(x0, x1, 0.62), y1, 1], [x1, y1, 1], mid(1), [...B[4], 1], [...B[3], 1], [lerp(mid(0)[0], mid(1)[0], 0.72), mid(1)[1]]]), lo, 0.75);
    for (const q of [0.25, 0.5]) s += tl([[lerp(x0, x1, q + 0.04), y0 + h * 0.07], [lerp(mid(0)[0], mid(1)[0], q), mid(0)[1]], [lerp(B[0][0], B[4][0], q), B[2][1] - h * 0.06]], 5 * u, lo);
    if (k !== "B") s += S(path(B.map((p) => [p[0], p[1] - h * 0.09]), false), 6 * u, k === "S" ? M.check : M.washB, 0.8);
    s += S(d, iw(u) * 0.8); for (const x of [x0 + w * 0.08, x1 - w * 0.08]) s += FI(`M${f1(x - 4 * u)} ${f1(sag((x - a[0]) / l) - 12 * u)}h${f1(8 * u)}v${f1(26 * u)}h${f1(-8 * u)}Z`, M.bamL, 2.4 * u);
  });
  return s;
}
export function fence(x0, x1, y, h, u = 0.5) { let s = ""; const n = Math.max(2, Math.round((x1 - x0) / (h * 0.5))); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); s += pole([x + J(i, 5 * u), y - h * (0.86 + 0.16 * hash(i))], [x, y], h * 0.13, { u, seed: i, dark: i % 2, step: h * 0.6 }); } for (const v of [0.68, 0.3]) s += pole([x0 - h * 0.2, y - h * v], [x1 + h * 0.2, y - h * (v + 0.03)], h * 0.11, { u, seed: v * 10, step: h * 0.8 }); return s; }
// the rooster, feet at (x, y), h px tall, faces right (dir 1). call 0..1: asleep with his head drawn in -> stretched up, crowing
export function rooster(x, y, h, call = 0, t = 0, dir = 1) {
  const sl = [[0.02, -0.2], [0.24, -0.27], [0.36, -0.45], [0.36, -0.6], [0.35, -0.68], [0.33, -0.76], [0.25, -0.83], [0.14, -0.81], [0.06, -0.72], [0, -0.63], [-0.12, -0.55], [-0.24, -0.5], [-0.3, -0.36], [-0.16, -0.23]], ca = [[0.02, -0.2], [0.24, -0.29], [0.35, -0.48], [0.31, -0.68], [0.34, -0.86], [0.41, -0.98], [0.33, -1.08], [0.22, -1.05], [0.15, -0.9], [0.08, -0.7], [-0.1, -0.56], [-0.24, -0.52], [-0.3, -0.36], [-0.16, -0.23]];
  const c = clamp(call), br = Math.sin(t * 1.9) * 0.008 * (1 - c), q = (p) => [x + dir * p[0] * h, y + p[1] * h], B = sl.map((p, i) => q([lerp(p[0], ca[i][0], c), lerp(p[1], ca[i][1], c) + (p[1] < -0.4 ? br : 0)])), u = h / 220, w = Math.max(2.6, 5 * u), at = (a, b) => q([lerp(a[0], b[0], c), lerp(a[1], b[1], c)]), op = c * (0.8 + 0.2 * Math.sin(t * 30)); let s = "";
  s += S(poly([q([0.06, -0.22]), q([0.07, 0]), q([0.14, 0])], false) + poly([q([-0.05, -0.22]), q([-0.04, 0]), q([0.03, 0])], false), w * 1.5, M.bamD);
  for (let i = 4; i >= 0; i--) { const a = q([-0.2, -0.45]), m = q([-0.34 - 0.05 * i, -0.86 + 0.13 * i]), e = q([-0.58 + 0.02 * i, -0.66 + 0.17 * i + Math.sin(t * 1.4 + i) * 0.01]); s += FI(path(tubePts(sample([a, m, e], 4), (v) => h * 0.055 * Math.sin(Math.PI * clamp(v * 0.8 + 0.2)) + 1, { tip: false })), i % 2 ? M.crowD : mix(M.crowD, M.washB, 0.35), w * 0.7); }
  s += FI(path([at([0.2, -0.8], [0.22, -1.03]), at([0.16, -0.92], [0.17, -1.17]), at([0.23, -0.9], [0.24, -1.14]), at([0.26, -0.96], [0.28, -1.21]), at([0.31, -0.88], [0.32, -1.14]), at([0.38, -0.88], [0.4, -1.14]), at([0.33, -0.76], [0.37, -1.04])]), M.comb, w * 0.7);
  s += FI(path(B), M.crow, w) + F(path([q([-0.24, -0.46]), q([-0.05, -0.5]), q([0.14, -0.42]), q([0.04, -0.28]), q([-0.14, -0.27])]), M.crowD) + F(path([at([0.1, -0.76], [0.18, -0.98]), at([0.26, -0.7], [0.3, -0.84]), at([0.3, -0.52], [0.27, -0.6]), at([0.16, -0.46], [0.12, -0.48]), at([0.08, -0.6], [0.1, -0.68])]), M.band, 0.85);
  const hd = at([0.33, -0.72], [0.39, -1.0]), t1 = at([0.44, -0.63], [0.56, -1.1 - 0.02 * op]), t2 = at([0.42, -0.62], [0.53, -0.97 + 0.03 * op]), b0 = at([0.36, -0.76], [0.38, -1.05]), b1 = at([0.33, -0.66], [0.37, -0.95]);
  s += FI(poly([b0, t1, hd]), M.bamL, w * 0.6) + FI(poly([hd, t2, b1]), M.bam, w * 0.6) + FI(path([at([0.33, -0.66], [0.36, -0.95]), at([0.39, -0.58], [0.42, -0.86]), at([0.32, -0.55], [0.35, -0.83])]), M.comb, w * 0.6);
  const ey = at([0.27, -0.74], [0.31, -1.0]); return s + S(`M${f1(ey[0] - h * 0.025)} ${f1(ey[1])}q${f1(h * 0.025)} ${f1(h * 0.018)} ${f1(h * 0.05)} 0`, w * 0.9);
}
export function slippers(x, y, s, ang = -12) { let r = ""; for (const [dx, dy, a] of [[0, 0, ang], [0.5, 0.07, ang + 5]]) { const c = Math.cos(a * D), n = Math.sin(a * D), P = (p, q) => [x + dx * s + p * s * c * 0.5 - q * s * n, y + dy * s + (p * n * 0.5 + q * c) * s], sole = [P(-0.36, 0.42), P(0.0, 0.5), P(0.36, 0.42), P(0.36, 0.05), P(0.46, -0.3), P(0.2, -0.56), P(-0.24, -0.54), P(-0.46, -0.28), P(-0.34, 0.05)].map((p) => [p[0], y + (p[1] - y) * 0.52]), u = s / 150; r += F(path(sole.map((p) => [p[0] + s * 0.05, p[1] + s * 0.07])), M.groundDD, 0.75) + FI(path(sole), M.bam, iw(u) * 0.8) + F(path(sole.map((p, i) => [lerp(p[0], x + dx * s, 0.24), lerp(p[1], y + dy * s, 0.24)])), M.bamD, 0.6); const e = (p, q) => { const z = P(p, q); return [z[0], y + (z[1] - y) * 0.52]; }; r += FI(path([e(-0.46, -0.22), e(-0.1, -0.44), e(0.14, -0.42), e(0.46, -0.22), e(0.44, 0.02), e(0.1, -0.16), e(-0.12, -0.16), e(-0.42, 0.02)]), M.sackR, iw(u) * 0.8); } return r; }
export function broom(x, y, l, ang = -70) { const c = Math.cos(ang * D), n = Math.sin(ang * D), P = (v, g) => [x + c * v * l - n * g * l, y + n * v * l + c * g * l], u = l / 360; let a = "", s = ""; for (let i = 0; i < 15; i++) { const g = i / 14 - 0.5, p = P(0.44, g * 0.07), q = P(J(i, 0.05), g * 0.36 + J(i + 3, 0.02)); a += `M${p.map(f1).join(" ")}L${q.map(f1).join(" ")}`; } s += S(a, 9 * u) + S(a, 4.6 * u, M.bam) + pole(P(0.36, 0), P(1, 0), l * 0.055, { u, seed: 3 }); return s + S(`M${P(0.4, -0.05).map(f1).join(" ")}L${P(0.4, 0.05).map(f1).join(" ")}M${P(0.44, -0.045).map(f1).join(" ")}L${P(0.44, 0.045).map(f1).join(" ")}`, 11 * u) + S(`M${P(0.4, -0.045).map(f1).join(" ")}L${P(0.4, 0.045).map(f1).join(" ")}M${P(0.44, -0.04).map(f1).join(" ")}L${P(0.44, 0.04).map(f1).join(" ")}`, 6 * u, M.sackR); }
// her dry wreath of the day before, hung on wood
export function wreath(x, y, r) { let lv = "", s = ""; const w = Math.max(2.4, r * 0.06); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.3, p = [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r], c = Math.cos(a + 1.1), n = Math.sin(a + 1.1), l = r * 0.42; lv += path([[...p, 1], [p[0] + c * l * 0.5 - n * l * 0.2, p[1] + n * l * 0.5 + c * l * 0.2], [p[0] + c * l, p[1] + n * l, 1], [p[0] + c * l * 0.5 + n * l * 0.2, p[1] + n * l * 0.5 - c * l * 0.2]]); } s += S(path([0, 1, 2, 3, 4, 5].map((i) => [x + Math.cos(i * 1.047) * r * 0.8, y + Math.sin(i * 1.047) * r])), r * 0.16) + S(path([0, 1, 2, 3, 4, 5].map((i) => [x + Math.cos(i * 1.047) * r * 0.8, y + Math.sin(i * 1.047) * r])), r * 0.08, M.wleafD) + FI(lv, M.wleaf, w); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.7, cx = x + Math.cos(a) * r * 0.8, cy = y + Math.sin(a) * r; let f = ""; for (let j = 0; j < 5; j++) { const b = j * 1.2566 + i, z = r * 0.3; f += path([[cx, cy, 1], [cx + Math.cos(b - 0.45) * z * 0.8, cy + Math.sin(b - 0.45) * z * 0.8], [cx + Math.cos(b) * z, cy + Math.sin(b) * z], [cx + Math.cos(b + 0.45) * z * 0.8, cy + Math.sin(b + 0.45) * z * 0.8]]); } s += FI(f, i % 2 ? M.wreath : M.wreathS, w * 0.8) + S(`M${f1(cx)} ${f1(cy)}h.1`, r * 0.13, M.wleafD); } return s; }

// ================================================================= THE EARTH
// ground from y down; s = how close (1 = a standing person's yard, 2.5 = the camera on the ground); keep = [[x, y, rx, ry], ...] no pebbles there
export function earth(y, s, seed, o = {}) {
  const H = 1920 - y, per = (v) => y + H * v, id = uid("g"), P = [[-20, 1940, 1], [-20, y, 1]]; for (let i = 0; i <= 10; i++) P.push([i * 108, y + J(seed + i, 7 * s)]); P.push([1100, y, 1], [1100, 1940, 1]); const d = path(P);
  let a = "", b = "", c = "", r = ""; const lens = (cx, cy, w, h, sd) => path([[cx - w, cy + J(sd, h * 0.3), 1], [cx - w * 0.45, cy - h * (0.5 + 0.4 * hash(sd + 1))], [cx + w * 0.3, cy - h * (0.4 + 0.5 * hash(sd + 2))], [cx + w, cy + J(sd + 3, h * 0.4), 1], [cx + w * 0.4, cy + h * (0.4 + 0.4 * hash(sd + 4))], [cx - w * 0.3, cy + h * (0.5 + 0.4 * hash(sd + 5))]]);
  for (let i = 0; i < 30; i++) { const v = hash(seed + i * 3.1) ** 1.3, q = lens(hash(seed + i * 5.3) * 1080, per(v * 0.98 + 0.02), (70 + 190 * hash(seed + i)) * (0.35 + v) * Math.sqrt(s), (5 + 15 * hash(seed + i * 7)) * (0.3 + v) * s, seed + i * 11); if (i % 3 === 0) a += q; else if (i % 3 === 1) b += q; else c += q; }
  let g = F(d, M.ground) + F(path([[-20, y, 1], [1100, y, 1], [1100, per(0.12), 1], [820, per(0.17)], [560, per(0.1)], [300, per(0.15)], [-20, per(0.09), 1]]), M.groundD, 0.8) + F(b, M.groundL, 0.55) + F(a, M.groundD, 0.55) + F(c, mix(M.ground, M.groundL, 0.5), 0.6);
  let dt = ""; for (let i = 0; i < 46; i++) { const v = hash(seed + i * 2.3), w = (5 + 9 * hash(i)) * (0.4 + v) * s * 0.7; dt += `M${f1(hash(seed + i * 9.1) * 1080)} ${f1(per(v))}h${f1(w)}`; } g += S(dt, 3.4 * Math.sqrt(s), M.groundD, 0.6);
  for (let i = 0; i < (o.pebbles ?? 9); i++) { const v = 0.1 + 0.88 * hash(seed + i * 4.7), px = hash(seed + i * 8.3) * 1080, py = per(v), w = (12 + 26 * hash(seed + i * 2)) * (0.45 + v) * s * 0.8; if ((o.keep ?? []).some((k) => ((px - k[0]) / k[2]) ** 2 + ((py - k[1]) / k[3]) ** 2 < 1)) continue; r += pebble(px, py, w, seed + i); }
  return g + r;
}
export function pebble(x, y, w, seed) { const h = w * (0.42 + 0.2 * hash(seed)), P = [[-1, 0.1], [-0.6, -0.7], [0.1, -1], [0.75, -0.6], [1, 0.15], [0.5, 0.55], [-0.6, 0.55]].map((p, i) => [x + p[0] * w * (1 + J(seed + i, 0.1)), y + p[1] * h]); return F(path(P.map((p) => [p[0] + w * 0.3, p[1] * 0.4 + (y + h * 0.5) * 0.6])), M.groundDD, 0.6) + FI(path(P), M.pebble, Math.max(2.6, w * 0.07)) + F(path([[x - w * 0.8, y - h * 0.1], [x - w * 0.5, y - h * 0.6], [x + w * 0.1, y - h * 0.85], [x + w * 0.3, y - h * 0.5], [x - w * 0.3, y - h * 0.2]]), M.groundL, 0.75); }
// bare footprints in the dust, walking from a to b
export function prints(a, b, n, s) { let d = ""; const an = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < n; i++) { const v = (i + 0.5) / n, g = i % 2 ? 1 : -1, cx = lerp(a[0], b[0], v) - Math.sin(an) * g * s * 0.34, cy = lerp(a[1], b[1], v) + Math.cos(an) * g * s * 0.2, c = Math.cos(an), q = Math.sin(an), P = (f, h) => [cx + (c * f - q * h * g) * s, cy + (q * f + c * h * g) * s * 0.55]; d += path([P(-0.5, 0), P(-0.38, -0.16), P(0, -0.1), P(0.28, -0.22), P(0.42, -0.02), P(0.28, 0.2), P(0, 0.12), P(-0.38, 0.15)]); for (let j = 0; j < 5; j++) { const e = P(0.52 - j * 0.045, -0.17 + j * 0.095); d += `M${f1(e[0])} ${f1(e[1])}m${f1(-s * 0.05)} 0q${f1(s * 0.05)} ${f1(-s * 0.09)} ${f1(s * 0.1)} 0q${f1(-s * 0.05)} ${f1(s * 0.09)} ${f1(-s * 0.1)} 0Z`; } } return F(d, M.groundD, 0.75); }
// what lies on the earth: a dry fallen banana-leaf strip or a fallen hibiscus
export function fallen(x, y, s, kind, seed = 1) { if (kind === "flower") return F(path([[x - s * 0.5, y + s * 0.2], [x, y + s * 0.05], [x + s * 0.7, y + s * 0.24], [x, y + s * 0.42]]), M.groundDD, 0.6) + `<g transform="translate(${f1(x)} ${f1(y)}) scale(1 0.62)">${flower(0, 0, s * 0.5, seed)}</g>`; const P = [[x - s, y + s * 0.1, 1], [x - s * 0.55, y - s * 0.2], [x + s * 0.1, y - s * 0.24], [x + s * 0.25, y - s * 0.08, 1], [x + s * 0.36, y - s * 0.2, 1], [x + s, y - s * 0.06, 1], [x + s * 0.5, y + s * 0.13], [x + s * 0.1, y + s * 0.1, 1], [x - s * 0.02, y + s * 0.2, 1], [x - s * 0.5, y + s * 0.2]], u = s / 130; return F(path(P.map((p) => [p[0] + s * 0.05, p[1] + s * 0.1, p[2]])), M.groundDD, 0.6) + FI(path(P), M.wleaf, iw(u) * 0.75) + F(path([[x - s, y + s * 0.1, 1], [x - s * 0.5, y + s * 0.2], [x - s * 0.02, y + s * 0.18], [x + s * 0.5, y + s * 0.12], [x + s, y - s * 0.06, 1], [x, y]]), M.wleafD, 0.8) + tl([[x - s * 1.12, y + s * 0.13], [x, y], [x + s * 0.96, y - s * 0.06]], 6 * u, M.leafRib); }
