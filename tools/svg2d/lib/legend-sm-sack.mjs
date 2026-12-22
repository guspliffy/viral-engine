// The Sandman, new version: THE GLASS EYES, THE SACK, INSIDE THE SACK. O1 (Opus), 22 Dec 2026. Truth: key-I5 (marbles, hand, opening), sheet (sack).
// ============================== USAGE ==============================
//@@USAGE@@
// Deterministic: seeds and t only.
import * as SM from "./legend-sm-look.mjs";
const { M, E, hash, mix, clamp, lerp } = SM;
// ---------------------------------------------------------------- tools (shared with owl-children + nest)
export const D = Math.PI / 180, TAU = Math.PI * 2;
export const r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
export const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const g = (v) => { const q = String(r1(v)).replace(/^(-?)0\./, "$1."); return q[0] === "-" ? q : " " + q; };
// a curve through hand-typed points; [x, y, 1] = a cut corner
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`;
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), ex = r1(b[0]), ey = r1(b[1]);
    if (a[2] && b[2]) { d += "l" + (g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey; continue; }
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35, t0 = tan(i, 1), t1 = tan(i + 1, -1);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export const poly = (P, closed = true) => { let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}l`; for (let i = 1; i < P.length; i++) { const x = r1(P[i][0]), y = r1(P[i][1]); d += g(x - cx) + g(y - cy); cx = x; cy = y; } return d + (closed ? "Z" : ""); };
export function sample(P, st = 4) {
  const N = P.length, out = [], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let q = 0; q < st; q++) { const u = q / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((z) => 0.5 * (2 * b[z] + (c[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * u2 + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
// a soft tube round a centre line: w = [root, ..., tip] half widths, or a function of s
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const W = typeof w === "function" ? w : (s) => { const q = s * (w.length - 1), i = Math.min(w.length - 2, Math.floor(q)); return lerp(w[i], w[i + 1], ease(q - i)); };
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = W(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h * 0.97, p[1] + Math.sin(an + v) * h * 0.97]);
  const a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI, fl = (p) => [p[0], p[1], 1];
  if (!tip) { L[N - 1] = fl(L[N - 1]); R[N - 1] = fl(R[N - 1]); } if (!root) { L[0] = fl(L[0]); R[0] = fl(R[0]); }
  return [...L, ...(tip ? cap(C[N - 1], a, W(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, W(0)) : [])];
}
export const line = (d, col, w, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op != null && op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const fill = (d, f, op) => `<path d="${d}" fill="${f}"${op != null && op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const inked = (d, f, w, col = E.ink) => `<path d="${d}" fill="${f}" stroke="${col}" stroke-width="${r1(w)}" stroke-linejoin="round"/>`;
export const clip = (d) => { const id = SM.uid("c"); return [`<clipPath id="${id}"><path d="${d}"/></clipPath>`, `clip-path="url(#${id})"`]; };
export const rot = (p, a, c = [0, 0]) => { const s = Math.sin(a * D), k = Math.cos(a * D), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
const circ = (x, y, r, f, op) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${f}"${op != null && op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export { circ };

// ---------------------------------------------------------------- the marble
// One turn of the look = 62 degrees of the ball; |look| 3 = the back of the ball. The painted eye (almond of milk glass + iris) lies ON the ball and turns with it.
const TURN = 62;
export const RISE = { brown: ["brown", "brownD", "brownL"], blue: ["blue", "blueD", "blueL"], green: ["green", "greenD", "greenL"], grey: ["grey", "greyD", "greyL"] };
export function marble(o = {}) {
  const { x = 540, y = 960, r = 40, col = "brown", fleck = false, glow = 0.5, roll = 0, wide = 0.6, t = 0, seed = 1 } = o;
  let [lx, ly] = o.look ?? [0, 0];
  // the smallest life: tiny seeded darts (0.4 .. 1 s apart), never a slide
  if (o.live !== false) { const q = Math.floor(t * 1.4 + hash(seed) * 5); lx += jit(seed * 7 + q, 0.05); ly += jit(seed * 11 + q, 0.04); }
  const len = Math.hypot(lx, ly), a = Math.min(len, 2.9) * TURN * D, ax = len ? lx / len : 1, ay = len ? ly / len : 0, ca = Math.cos(a), sa = Math.sin(a), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  // eye angles (u right, v down, radians) on the ball -> screen
  const P = (u, v) => { let X = Math.sin(u) * Math.cos(v), Y = Math.sin(v), Z = Math.cos(u) * Math.cos(v); [X, Y] = [X * cr - Y * sr, X * sr + Y * cr];
    const p = X * ax + Y * ay, q = -X * ay + Y * ax, p2 = p * ca + Z * sa, z = Z * ca - p * sa; let X2 = p2 * ax - q * ay, Y2 = p2 * ay + q * ax; if (z < 0) { const l = Math.hypot(X2, Y2) || 1; X2 /= l; Y2 /= l; } return [x + X2 * r, y + Y2 * r, 0, z]; };
  const big = r > 90, midd = r > 26, C = RISE[col] ?? RISE.brown, [iris, irisD, irisL] = C.map((k) => M[k]), lw = Math.max(1.6, Math.min(9, r * 0.06 + 0.8));
  let s = "";
  if (glow > 0) s += [[1.62, 0.1], [1.36, 0.16], [1.16, 0.26]].map(([q, op]) => circ(x, y, r * q * (0.96 + 0.04 * Math.sin(t * 1.7 + seed)), E.glow, op * glow)).join("");
  const [cd, cu] = clip(`M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0`);
  s += circ(x, y, r, M.glass);
  s += cd + `<g ${cu}>`;
  s += circ(x - r * 0.16, y - r * 0.2, r * 1.02, mix(M.glass, M.glassL, 0.22));
  s += `<path fill-rule="evenodd" fill="${M.glassS}" opacity=".75" d="M${r1(x - 2 * r)} ${r1(y - 2 * r)}h${r1(4 * r)}v${r1(4 * r)}h${r1(-4 * r)}ZM${r1(x - 1.12 * r)} ${r1(y - r * 0.16)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0Z"/>`;
  if (big) s += ornament(P, r, M.glassL, seed);
  // the almond
  const wu = 1.12, up = lerp(0.42, 0.86, wide), lo = lerp(0.4, 0.72, wide), cen = P(0, 0), N = big ? 22 : midd ? 14 : 10, al = [];
  const edge = (u, h) => h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u) / wu, 2.1)), 0.72);
  for (let i = 0; i <= N; i++) { const u = lerp(-wu, wu, i / N); al.push(P(u, -edge(u, up) - 0.02)); }
  for (let i = N - 1; i > 0; i--) { const u = lerp(-wu, wu, i / N); al.push(P(u, edge(u, lo))); }
  const seen = al.some((p) => p[3] > 0.04);
  if (seen) {
    const ad = poly(al), [ed, eu] = clip(ad);
    s += fill(ad, M.ball) + ed + `<g ${eu}>`;
    const ring = (ra, n = big ? 30 : midd ? 18 : 12, dv = 0.02) => { const q = []; let vis = false; for (let i = 0; i < n; i++) { const an = i / n * TAU, p = P(Math.cos(an) * ra, Math.sin(an) * ra + dv); if (p[3] > 0) vis = true; q.push(p); } return vis ? poly(q) : ""; };
    const I = 0.6, pu = lerp(0.27, 0.2, o.lightIn ?? 0);
    const iD = ring(I); if (iD) {
      s += fill(iD, irisD) + fill(ring(I * 0.86), iris);
      if (midd) { // the iris: light rays, dark rays, a light lower crescent
        const n = big ? 34 : 14; let a1 = "", a2 = "";
        for (let i = 0; i < n; i++) { const an = (i + jit(seed + i, 0.3)) / n * TAU, r0 = lerp(pu, I, 0.12 + 0.16 * hash(seed + i * 3)), rr = lerp(pu, I, 0.66 + 0.24 * hash(seed + i * 5)), p = P(Math.cos(an) * r0, Math.sin(an) * r0 + 0.02), q = P(Math.cos(an) * rr, Math.sin(an) * rr + 0.02); if (p[3] < 0 || q[3] < 0) continue; const d = `M${r1(p[0])} ${r1(p[1])}L${r1(q[0])} ${r1(q[1])}`; if (i % 2) a1 += d; else a2 += d; }
        const low = []; for (let i = 0; i <= 8; i++) { const an = lerp(0.35, 2.6, i / 8); low.push(P(Math.cos(an) * I * 0.8, Math.sin(an) * I * 0.8 + 0.02)); } for (let i = 8; i >= 0; i--) { const an = lerp(0.35, 2.6, i / 8), q = I * (0.8 - 0.26 * Math.sin(i / 8 * Math.PI)); low.push(P(Math.cos(an) * q, Math.sin(an) * q + 0.02)); }
        s += fill(poly(low), irisL, 0.75) + (a1 ? line(a1, irisL, r * 0.022 + 0.5, 0.9) : "") + (a2 ? line(a2, irisD, r * 0.026 + 0.5, 0.85) : "");
      }
      if (fleck) { const q = [[0.2, 0.3], [0.33, 0.24], [0.45, 0.2], [0.52, 0.29], [0.44, 0.42], [0.32, 0.45], [0.26, 0.38]].map(([u, v]) => P(u, v)); s += fill(r > 14 ? path(q) : poly(q), E.fleck); if (midd) for (const [u, v, q2] of [[-0.3, 0.36, 0.028], [-0.1, 0.44, 0.022], [0.42, -0.14, 0.026], [0.05, 0.38, 0.018]]) { const p = P(u, v); if (p[3] > 0) s += circ(p[0], p[1], r * q2, E.fleck); } }
      s += fill(ring(pu, midd ? 20 : 10), E.pupil);
    }
    // the lid shadow of the almond's upper edge, a hard step
    const lid = al.slice(0, N + 1), lid2 = []; for (let i = N; i >= 0; i--) { const u = lerp(-wu, wu, i / N); lid2.push(P(u, -edge(u, up) * 0.72 + 0.0)); }
    if (midd) s += fill(poly([...lid, ...lid2]), M.glassS, 0.38) + (big ? line(path(al.slice(N + 2, 2 * N - 1), false), M.ballS, r * 0.045, 0.8) : "");
    s += "</g>";
    s += line(ad, E.ink, lw * (big ? 0.72 : 0.8)) + (midd ? line(path(al.slice(0, N + 1), false), E.ink, lw * 1.15) : "");
  }
  // the glass over it: a cool band low right, warm light from its own glow low left
  if (midd) { const arc = (q, a0, a1, w) => { const A = [], B = []; for (let i = 0; i <= 8; i++) { const an = lerp(a0, a1, i / 8) * D; A.push([x + Math.cos(an) * r * q, y + Math.sin(an) * r * q]); B.unshift([x + Math.cos(an) * r * (q - w * Math.sin(i / 8 * Math.PI)), y + Math.sin(an) * r * (q - w * Math.sin(i / 8 * Math.PI))]); } return path([...A, ...B.slice(1, -1)]); };
    s += fill(arc(0.93, 12, 82, 0.09), o.rimCol ?? M.glassL, 0.62) + fill(arc(0.93, 112, 150, 0.06), E.glow, 0.35 + 0.4 * glow); }
  s += "</g>";
  s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="none" stroke="${E.ink}" stroke-width="${r1(lw)}"/>`;
  if (midd) s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r - lw * 0.9)}" fill="none" stroke="${M.glassL}" stroke-width="${r1(lw * 0.5)}" opacity=".45"/>`;
  // light points: a window-shaped streak on the glass (stays put when the eye turns) + one pin in the pupil
  const hx = x - r * 0.5, hy = y - r * 0.56;
  s += `<ellipse cx="${r1(hx)}" cy="${r1(hy)}" rx="${r1(r * 0.24)}" ry="${r1(r * 0.105)}" fill="${E.glint}" transform="rotate(-42 ${r1(hx)} ${r1(hy)})"/>`;
  if (midd) s += circ(x - r * 0.74, y - r * 0.26, r * 0.045, E.glint);
  if (seen && cen[3] > 0.15) { const p = P(-0.1, -0.1); s += circ(p[0], p[1], r * 0.075 + 0.4, E.glint); }
  return s;
}
// a faint painted spray low on the glass, only on the big ones; it lies on the ball and turns with it
function ornament(P, r, col, seed) {
  let s = ""; const leaf = (u, v, an, l) => { const c = Math.cos(an), q = Math.sin(an), w = l * 0.3, p = [[0, 0], [l * 0.5, -w], [l, 0], [l * 0.5, w]].map(([a, b]) => P(u + a * c - b * q, v + a * q + b * c)); return p.every((z) => z[3] > 0.05) ? path(p) : ""; };
  for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const u = sd * (0.16 + i * 0.17), v = 1.12 - i * i * 0.012; s += leaf(u, v, sd > 0 ? -0.9 : -2.24, 0.17) + leaf(u, v, sd > 0 ? 0.6 : 2.54, 0.13); }
  for (let i = 0; i < 5; i++) s += leaf(0, 1.13, -Math.PI / 2 + (i - 2) * 0.62, 0.17);
  return s ? fill(s, col, 0.26) : "";
}
// 13: an eye flies out of the dark: a brown light with a short tail. from, to [x, y], u 0..1; bow = how far the way bends (px); r = 26
export function flyLight({ from = [330, 1000], to = [760, 1100], u = 0.5, bow = -160, r = 26, col = "brown", t = 0, seed = 1, fleck = true } = {}) {
  const at = (v) => { v = clamp(v); const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2 + bow, q = 1 - v; return [q * q * from[0] + 2 * q * v * mx + v * v * to[0], q * q * from[1] + 2 * q * v * my + v * v * to[1]]; };
  const e = u, p = at(e), C = []; for (let i = 0; i <= 7; i++) C.push(at(e - 0.3 * i / 7));
  let s = ""; if (u > 0.02 && Math.hypot(C[7][0] - p[0], C[7][1] - p[1]) > 6) for (const [w, c, op] of [[1.1, E.sandD, 0.35], [0.7, E.glow, 0.55], [0.3, E.sandL, 0.9]]) s += fill(path(tubePts(C, (q) => r * w * (1 - q) + 0.5, { tip: false })), c, op);
  for (let i = 0; i < 5; i++) { const q = at(e - 0.08 - i * 0.06); if (u > 0.1) s += circ(q[0] + jit(seed + i, r), q[1] + jit(seed + i * 3, r), 2.5 + 2 * hash(i), E.sandL, 0.9); }
  return { svg: s + marble({ x: p[0], y: p[1], r, col, fleck, glow: 1, look: [Math.sin(u * 9) * 0.7, Math.cos(u * 7) * 0.5], roll: u * 200, wide: 0.9, t, seed }), at: p };
}
