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
  const alv = onBall(al, x, y, r), seen = alv.length > 2;
  if (seen) {
    const ad = poly(alv), [ed, eu] = clip(ad);
    s += fill(ad, M.ball) + ed + `<g ${eu}>`;
    const ring = (ra, n = big ? 30 : midd ? 18 : 12, dv = 0.02) => { const q = []; let vis = false; for (let i = 0; i < n; i++) { const an = i / n * TAU, p = P(Math.cos(an) * ra, Math.sin(an) * ra + dv); if (p[3] > 0) vis = true; q.push(p); } if (!vis) return ""; const v = onBall(q, x, y, r); return v.length > 2 ? poly(v) : ""; };
    const I = 0.6, pu = lerp(0.27, 0.2, o.lightIn ?? 0);
    const iD = ring(I); if (iD) {
      s += fill(iD, irisD) + fill(ring(I * 0.86), iris);
      if (midd) { // the iris: light rays, dark rays, a light lower crescent
        const n = big ? 34 : 14; let a1 = "", a2 = "";
        for (let i = 0; i < n; i++) { const an = (i + jit(seed + i, 0.3)) / n * TAU, r0 = lerp(pu, I, 0.12 + 0.16 * hash(seed + i * 3)), rr = lerp(pu, I, 0.66 + 0.24 * hash(seed + i * 5)), p = P(Math.cos(an) * r0, Math.sin(an) * r0 + 0.02), q = P(Math.cos(an) * rr, Math.sin(an) * rr + 0.02); if (p[3] < 0 || q[3] < 0) continue; const d = `M${r1(p[0])} ${r1(p[1])}L${r1(q[0])} ${r1(q[1])}`; if (i % 2) a1 += d; else a2 += d; }
        const low = []; for (let i = 0; i <= 8; i++) { const an = lerp(0.35, 2.6, i / 8); low.push(P(Math.cos(an) * I * 0.8, Math.sin(an) * I * 0.8 + 0.02)); } for (let i = 8; i >= 0; i--) { const an = lerp(0.35, 2.6, i / 8), q = I * (0.8 - 0.26 * Math.sin(i / 8 * Math.PI)); low.push(P(Math.cos(an) * q, Math.sin(an) * q + 0.02)); }
        s += fill(poly(low), irisL, 0.75) + (a1 ? line(a1, irisL, r * 0.022 + 0.5, 0.9) : "") + (a2 ? line(a2, irisD, r * 0.026 + 0.5, 0.85) : "");
      }
      if (fleck) { const q = [[0.17, 0.25], [0.3, 0.24], [0.48, 0.29], [0.44, 0.36], [0.38, 0.42], [0.31, 0.46], [0.22, 0.36]].map(([u, v]) => P(u, v)); s += fill(r > 14 ? path(q) : poly(q), E.fleck); if (midd) for (const [u, v, q2] of [[-0.3, 0.36, 0.028], [-0.1, 0.44, 0.022], [0.42, -0.14, 0.026], [0.05, 0.38, 0.018]]) { const p = P(u, v); if (p[3] > 0) s += circ(p[0], p[1], r * q2, E.fleck); } }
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
// the part of a shape on the ball that faces us: cut at the ball's edge, closed along it
function onBall(P, x, y, r) {
  const N = P.length; if (P.every((p) => p[3] >= 0)) return P;
  let st = P.findIndex((p, i) => p[3] >= 0 && P[(i + N - 1) % N][3] < 0); if (st < 0) return [];
  const rim = (a, b) => { const u = a[3] / (a[3] - b[3] || 1), X = lerp(a[0], b[0], u) - x, Y = lerp(a[1], b[1], u) - y, l = Math.hypot(X, Y) || 1; return Math.atan2(Y / l, X / l); };
  const out = []; let i = 0; for (; i < N; i++) { const p = P[(st + i) % N]; if (p[3] < 0) break; out.push(p); }
  const a0 = rim(P[(st + N - 1) % N], P[st]), a1 = rim(P[(st + i - 1) % N], P[(st + i) % N]); let da = a0 - a1; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
  for (let q = 0; q <= 8; q++) { const an = a1 + da * q / 8; out.push([x + Math.cos(an) * r * 1.01, y + Math.sin(an) * r * 1.01, 0, 0]); }
  return out;
}
// a faint painted spray low on the glass, only on the big ones; it lies on the ball and turns with it
function ornament(P, r, col, seed) {
  let s = ""; const leaf = (u, v, an, l) => { const c = Math.cos(an), q = Math.sin(an), w = l * 0.3, p = [[0, 0], [l * 0.5, -w], [l, 0], [l * 0.5, w]].map(([a, b]) => P(u + a * c - b * q, v + a * q + b * c)); return p.every((z) => z[3] > 0.05) ? path(p) : ""; };
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const u = sd * (0.34 + i * 0.24), v = 1.16 - i * 0.07; s += leaf(u, v, sd > 0 ? -0.95 : -2.19, 0.25) + (i < 3 ? leaf(u + sd * 0.06, v + 0.03, sd > 0 ? 0.35 : 2.79, 0.17) : ""); }
  for (let i = 0; i < 6; i++) s += leaf(0, 1.1, i / 6 * TAU + 0.5, 0.18);
  return s ? fill(s, col, 0.3) : "";
}
// 13: an eye flies out of the dark: a brown light with a short tail. from, to [x, y], u 0..1; bow = how far the way bends (px); r = 26
export function flyLight({ from = [330, 1000], to = [760, 1100], u = 0.5, bow = -160, r = 26, col = "brown", t = 0, seed = 1, fleck = true } = {}) {
  const at = (v) => { v = clamp(v); const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2 + bow, q = 1 - v; return [q * q * from[0] + 2 * q * v * mx + v * v * to[0], q * q * from[1] + 2 * q * v * my + v * v * to[1]]; };
  const e = u, p = at(e), C = []; for (let i = 0; i <= 7; i++) C.push(at(e - 0.3 * i / 7));
  let s = ""; if (u > 0.02 && Math.hypot(C[7][0] - p[0], C[7][1] - p[1]) > 6) for (const [w, c, op] of [[1.1, E.sandD, 0.35], [0.7, E.glow, 0.55], [0.3, E.sandL, 0.9]]) s += fill(path(tubePts(C, (q) => r * w * (1 - q) + 0.5, { tip: false })), c, op);
  for (let i = 0; i < 5; i++) { const q = at(e - 0.08 - i * 0.06); if (u > 0.1) s += circ(q[0] + jit(seed + i, r), q[1] + jit(seed + i * 3, r), 2.5 + 2 * hash(i), E.sandL, 0.9); }
  return { svg: s + marble({ x: p[0], y: p[1], r, col, fleck, glow: 1, look: [Math.sin(u * 9) * 0.7, Math.cos(u * 7) * 0.5], roll: u * 200, wide: 0.9, t, seed }), at: p };
}

// ---------------------------------------------------------------- cloth marks
const W0 = SM.W, H0 = SM.H;
// a row of gold dots / a woven check band / little flowers along a curve C (points)
export function dotRow(C, r, gap, col, op = 0.85) { const S = sample(C, 8); let acc = 0, s = ""; for (let i = 1; i < S.length; i++) { const L = Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); let d = gap - acc; while (d <= L) { const u = d / L; s += `M${r1(lerp(S[i - 1][0], S[i][0], u))} ${r1(lerp(S[i - 1][1], S[i][1], u))}h.1`; d += gap; } acc = L - (d - gap); } return line(s, col, r * 2, op); }
export function checkBand(C, w, col, op = 0.8, rows = 2) { const S = sample(C, 6), P = [S[0]]; let acc = 0; for (let i = 1; i < S.length; i++) { acc += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); if (acc >= w) { P.push(S[i]); acc = 0; } }
  const nr = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; }; let s = "";
  for (let i = 0; i < P.length - 1; i++) { const m = nr(i), q = nr(i + 1); for (let j = 0; j < rows; j++) if ((i + j) % 2) s += poly([[P[i][0] + m[0] * j, P[i][1] + m[1] * j], [P[i + 1][0] + q[0] * j, P[i + 1][1] + q[1] * j], [P[i + 1][0] + q[0] * (j + 1), P[i + 1][1] + q[1] * (j + 1)], [P[i][0] + m[0] * (j + 1), P[i][1] + m[1] * (j + 1)]]); } return fill(s, col, op); }
const flower = (x, y, r) => { let s = ""; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; s += circ(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.45, E.sandD); } return s + circ(x, y, r * 0.32, M.sackD); };
const stitch = (d, w, col = M.sackL) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-dasharray="${r1(w * 3.4)} ${r1(w * 3)}" stroke-linecap="round"/>`;

// ---------------------------------------------------------------- the sack (outside)
const GL = [[-0.2, 0.06, 0.1], [0.17, 0.2, 0.115], [0.03, -0.17, 0.075], [-0.27, 0.29, 0.07], [0.33, -0.03, 0.07], [-0.02, 0.38, 0.065], [0.36, 0.24, 0.05]];
export function sack(o = {}) {
  const { x = 540, y = 1000, k = 500, ang = 0, open = 0, string = 0, bulge = 0.3, look = null, hole = null, swing = 0, pull = null, t = 0, seed = 1 } = o;
  const n = clamp(o.glows ?? 3, 0, GL.length), px = pull?.[0] ?? 0, py = pull?.[1] ?? 0, br = Math.sin(t * 1.3 + seed) * 0.006;
  // local -> screen: hangs from its neck; the pull stretches the upper half toward the hand
  const L = (p) => { let [a, b] = p; const u = clamp((0.45 - b) / 1.05); a += px * u * u; b += py * u * u; [a, b] = rot([a, b], swing * (1 - 0), [px, -0.52 + py]); [a, b] = rot([a, b], ang); return [x + a * k, y + b * k, p[2]]; };
  const P = (A) => A.map(L), w = lerp(0.115, 0.36, ease(open)), ry = lerp(0.03, 0.13, ease(open)), ty = lerp(-0.66, -0.6, open), lw = clamp(k * 0.0125, 2.6, 8);
  const b2 = 1 + bulge * 0.06 + br, pl = Math.hypot(px, py) * 0.12;
  const body = [[-w * 0.98, -0.5], [-0.27 - open * 0.12, -0.44 + open * 0.06], [-0.43 * b2, -0.24], [-0.52 * b2 + pl, 0.04], [-0.47 * b2 + pl, 0.31], [-0.27, 0.485], [-0.02, 0.51 + bulge * 0.02], [0.27, 0.48], [0.47 * b2 - pl, 0.29], [0.53 * b2 - pl, 0.03], [0.44 * b2, -0.23], [0.28 + open * 0.12, -0.42 + open * 0.06], [w * 0.98, -0.5]];
  const rimF = [], rimB = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, q = 1 + 0.12 * jit(seed + i * 3) + (i % 2 ? 0.1 : -0.06); rimF.push([Math.cos(a) * -w * 1.12 * q, ty + Math.sin(a) * ry * q]); rimB.push([Math.cos(a) * w * 1.1 * q, ty - Math.sin(a) * ry * q]); }
  // back: far rim and the dark inside
  let back = ""; if (open > 0.02) { back = inked(path(P([[-w, -0.5], ...rimB.slice().reverse(), [w, -0.5]])), M.sackS, lw) + fill(path(P([...rimB.slice(1, -1).map(([a, b]) => [a * 0.92, b + 0.02]), ...rimF.slice(1, -1).map(([a, b]) => [a * 0.92, b])])), M.sackD) + fill(path(P([[-w * 0.8, ty], [0, ty - ry * 0.5], [w * 0.8, ty], [w * 0.8, -0.4], [-w * 0.8, -0.4]])), E.pupil, 0.75);
    if (open > 0.4) for (const [a, b, q] of [[-0.5, 0.02, 0.05], [0.35, 0.05, 0.045], [-0.05, 0.07, 0.055]]) { const c = L([a * w, ty + b + 0.02]); back += circ(c[0], c[1], q * k * 1.5, E.glow, 0.18 * open) + circ(c[0], c[1], q * k * 0.8, E.glow, 0.75 * open) + circ(c[0], c[1], q * k * 0.42, E.sandL, 0.9 * open); } }
  const bd = path(P(body)), [cd, cu] = clip(bd); let s = inked(bd, M.sack, lw * 2) + cd + `<g ${cu}>`;
  // tone: a hard shadow low right, lit shoulder upper left
  s += fill(path(P([[0.6, -0.5], [0.24, -0.46], [0.36, -0.16], [0.4, 0.1], [0.27, 0.31], [0.02, 0.4], [-0.3, 0.385], [-0.6, 0.24], [-0.6, 0.7], [0.7, 0.7]])), M.sackS, 0.92);
  s += fill(path(P([[-0.24, -0.43], [-0.42, -0.2], [-0.49, 0.03], [-0.44, 0.02], [-0.34, -0.2], [-0.17, -0.38]])), M.sackL, 0.6);
  // patches of other cloths, sewn on
  const PT = [[[-0.5, -0.12, 1], [-0.28, -0.22, 1], [-0.12, -0.05, 1], [-0.24, 0.12, 1], [-0.5, 0.08, 1]], [[0.06, -0.36, 1], [0.3, -0.3, 1], [0.27, -0.09, 1], [0.07, -0.12, 1]], [[-0.14, 0.2, 1], [0.08, 0.14, 1], [0.19, 0.33, 1], [0.03, 0.47, 1], [-0.16, 0.4, 1]], [[0.3, 0.05, 1], [0.56, 0.02, 1], [0.5, 0.3, 1], [0.33, 0.25, 1]]];
  PT.forEach((A, i) => { const d = path(P(A)), c = [mix(M.sack, M.sackS, 0.5), mix(M.sack, M.sackL, 0.45), mix(M.sack, M.sackL, 0.3), mix(M.sackS, M.sackD, 0.4)][i], [e, u] = clip(d), m = A.reduce((a, b) => [a[0] + b[0] / A.length, a[1] + b[1] / A.length], [0, 0]); s += fill(d, c) + e + `<g ${u}>`;
    if (i === 1) for (const q of [-0.09, -0.03, 0.03, 0.09]) s += line(poly(P([[m[0] - 0.2, m[1] + q], [m[0] + 0.2, m[1] + q + 0.03]]), false) + poly(P([[m[0] + q, m[1] - 0.2], [m[0] + q - 0.02, m[1] + 0.2]]), false), M.sackS, k * 0.016, 0.5);
    if (i === 2) for (const [a, b] of [[-0.08, 0.27], [0.04, 0.24], [0.08, 0.36], [-0.03, 0.38], [-0.13, 0.36]]) { const f = L([a, b]); s += flower(f[0], f[1], k * 0.024); }
    if (i === 0) s += dotRow(P([[-0.5, -0.02], [-0.3, -0.05], [-0.16, -0.02]]), k * 0.008, k * 0.035, E.sandD, 0.8) + dotRow(P([[-0.5, 0.04], [-0.3, 0.02], [-0.18, 0.05]]), k * 0.008, k * 0.035, E.sandD, 0.8);
    s += "</g>" + line(d, E.ink, lw * 0.55) + stitch(path(P(A.map(([a, b]) => [m[0] + (a - m[0]) * 0.86, m[1] + (b - m[1]) * 0.86]))), k * 0.006); });
  // folds from the neck, creases, darns
  let f = ""; for (const [a, b, c, d] of [[-0.7, -0.32, -0.24, 0.5], [-0.25, -0.12, -0.22, 0.6], [0.2, 0.05, -0.24, 0.4], [0.62, 0.3, -0.27, 0.5]]) f += path(P(tubePts(sample([[a * w, -0.5], [a * w * 1.2 + b * 0.25, -0.4], [b, c]], 4), [0.008 + d * 0.012, 0.002]))); s += fill(f, M.sackD, 0.9);
  s += line(path(P([[-0.4, 0.33], [-0.27, 0.36], [-0.17, 0.44]]), false) + path(P([[0.22, 0.02], [0.27, 0.12], [0.24, 0.2]]), false) + path(P([[-0.1, -0.2], [-0.02, -0.15], [0.03, -0.19]]), false), M.sackD, lw * 0.6);
  for (const [a, b] of [[-0.33, 0.36], [-0.22, 0.4], [0.25, 0.08], [0.255, 0.15]]) s += line(poly(P([[a - 0.018, b + 0.02], [a + 0.018, b - 0.02]]), false), M.sackR, k * 0.006);
  // the eyes inside press round and warm against the cloth; the darker spot is where each one looks
  const at = { glows: [] };
  for (let i = 0; i < n; i++) { const [a, b, q] = GL[i], c0 = L([a, b]); let dx = Math.sin(t * 0.7 + i * 2), dy = Math.cos(t * 0.6 + i); if (look) { const l = Math.hypot(look[0] - c0[0], look[1] - c0[1]) || 1; dx = (look[0] - c0[0]) / l; dy = (look[1] - c0[1]) / l; }
    const c = [c0[0] + dx * k * 0.03, c0[1] + dy * k * 0.03], R = q * k * (0.86 + 0.03 * Math.sin(t * 2.1 + i * 1.7)); at.glows.push(c);
    s += circ(c[0], c[1], R * 1.95, E.halo, 0.14) + circ(c[0], c[1], R * 1.5, E.glow, 0.24) + circ(c[0], c[1], R * 1.08, E.sandD) + circ(c[0], c[1], R * 0.94, E.glow) + circ(c[0] + dx * R * 0.14, c[1] + dy * R * 0.14, R * 0.68, E.sandL) + circ(c[0] + dx * R * 0.36, c[1] + dy * R * 0.36, R * 0.33, M.sack, 0.85) + circ(c[0] + dx * R * 0.4, c[1] + dy * R * 0.4, R * 0.15, M.sackD);
    s += line(path([[c[0] - R * 1.2, c[1] + R * 0.5], [c[0] - R * 0.5, c[1] + R * 1.16], [c[0] + R * 0.5, c[1] + R * 1.14]], false), M.sackD, lw * 0.5, 0.8); }
  s += "</g>";
  // the hole: dark, threads across its edge, an eye rolls into it and looks back
  if (hole) { const c = hole.at ?? [-0.04, 0.06], q = (hole.r ?? 0.16), A = [], O = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, z = q * (1 + 0.1 * jit(seed + i * 7) + (i % 2 ? 0.07 : -0.05)); A.push([c[0] + Math.cos(a) * z, c[1] + Math.sin(a) * z * 0.94, i % 3 ? 0 : 1]); O.push([c[0] + Math.cos(a) * (z + 0.028 + 0.012 * hash(i)), c[1] + Math.sin(a) * (z + 0.028) * 0.94]); }
    const hd = path(P(A)), [e, u] = clip(hd), m = L(c), R = q * k, U = clamp(hole.u ?? 1), bl = clamp(hole.blink ?? 0), sh = (1 - ease(U)) * 1.9; at.hole = m;
    s += fill(path(P(O)), M.sackL) + line(path(P(O)), E.ink, lw * 0.5) + fill(hd, E.pupil) + e + `<g ${u}>`;
    if (U > 0.01) s += marble({ x: m[0] + sh * R + bl * R * 0.16, y: m[1] + R * (0.06 + sh * 0.1), r: R * 0.93, col: hole.eye ?? "brown", fleck: hole.fleck ?? true, glow: 0.8, look: [(1 - ease(U)) * 2.6 + bl * 2.6 + (hole.look?.[0] ?? 0) * (1 - bl), (hole.look?.[1] ?? 0) * (1 - bl)], wide: hole.wide ?? 0.85, t, seed: 5 });
    s += fill(path(P([[c[0] - q * 1.2, c[1] - q * 1.2], [c[0] + q * 1.2, c[1] - q * 1.2], [c[0] + q * 1.1, c[1] - q * 0.7], [c[0], c[1] - q * 0.72], [c[0] - q * 1.1, c[1] - q * 0.4]])), E.pupil, 0.4) + "</g>" + line(hd, E.ink, lw * 0.9);
    let th = ""; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + jit(seed + i, 0.2), l = 0.05 + 0.1 * hash(seed + i * 5), b = a + jit(i + 3, 0.5), sw = Math.sin(t * 2 + i) * 0.008; th += path(P([[c[0] + Math.cos(a) * q * 1.04, c[1] + Math.sin(a) * q], [c[0] + Math.cos(b) * (q - l * 0.5), c[1] + Math.sin(b) * (q - l * 0.5) + 0.012], [c[0] + Math.cos(b + 0.15) * (q - l) + sw, c[1] + Math.sin(b + 0.15) * (q - l) + 0.03]]), false); }
    s += line(th, E.ink, k * 0.013) + line(th, M.sackR, k * 0.007); }
  s += o.rim === "left" ? line(path(P(body.slice(1, 6).map(([a, b]) => [a + 0.012, b])), false), E.moonRim, lw * 0.6, 0.8) : o.rim === "right" ? line(path(P(body.slice(7, 12).map(([a, b]) => [a - 0.012, b])), false), E.moonRim, lw * 0.6, 0.8) : "";
  // the neck: a gathered frill over the rope (or the front lip of the open mouth)
  const frill = open > 0.02 ? [[-w * 1.0, -0.47], ...rimF, [w * 1.0, -0.47], [0, -0.43 + open * 0.02]] : [[-w, -0.5], [-0.17, -0.6], [-0.2, -0.69], [-0.1, -0.665], [-0.045, -0.72], [0.02, -0.67], [0.1, -0.71], [0.14, -0.655], [0.2, -0.66], [0.155, -0.57], [w, -0.5]];
  s += inked(path(P(frill)), open > 0.02 ? M.sack : mix(M.sack, M.sackL, 0.4), lw) + line([-0.6, -0.1, 0.4, 0.7].map((a) => path(P([[a * w, -0.5], [a * w * 1.15, ty + ry * 0.9]]), false)).join(""), M.sackD, lw * 0.7);
  const rp = (dy, h) => path(P(tubePts(sample([[-w * 1.08, -0.5 + dy], [0, -0.472 + dy + open * 0.03], [w * 1.08, -0.5 + dy]], 4), [h, h], { root: true })));
  if (string < 0.98) { const lo = string * 0.03; s += inked(rp(0.012 + lo, 0.016), M.sackR, lw * 0.7) + (string < 0.5 ? inked(rp(-0.02, 0.015), mix(M.sackR, M.sackS, 0.25), lw * 0.7) : ""); }
  // bow + ends; pulled loose it falls open into one long loop that hangs down
  const u = ease(string), dr = Math.sin(t * 1.9) * 0.012, kn = [0.03, -0.49 + u * 0.03], rope = (A, h = 0.012) => { const c = path(P(sample(A, 5)), false); return line(c, E.ink, k * h * 2 + lw) + line(c, M.sackR, k * h * 2) + `<path d="${c}" fill="none" stroke="${M.sackS}" stroke-width="${r1(k * h * 1.6)}" stroke-dasharray="${r1(k * 0.005)} ${r1(k * 0.018)}"/>`; };
  const mx = (a, b) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], hand = o.stringTo ? (() => { const q = rot([(o.stringTo[0] - x) / k, (o.stringTo[1] - y) / k], -ang); return rot(q, -swing, [px, -0.52 + py]); })() : null;
  const e1 = hand ?? mx([-0.13 + dr, -0.26], [-0.32 + dr, -0.02]);
  s += rope([kn, mx([-0.05, -0.42], [-0.2, -0.36]), e1]) + rope([kn, [0.11, -0.42], mx([0.14 + dr, -0.24], [0.2 + dr, -0.08])]);
  if (u < 0.6) s += rope([kn, [0.12, -0.57 + u * 0.1], [0.19, -0.5 + u * 0.12], kn], 0.011) + rope([kn, [-0.08, -0.58 + u * 0.1], [-0.15, -0.52 + u * 0.12], kn], 0.011);
  const kp = L(kn); if (string < 0.98) s += `<ellipse cx="${r1(kp[0])}" cy="${r1(kp[1])}" rx="${r1(k * 0.027)}" ry="${r1(k * 0.022)}" fill="${M.sackR}" stroke="${E.ink}" stroke-width="${r1(lw * 0.8)}"/>`;
  Object.assign(at, { neck: L([0, -0.5]), mouth: L([0, ty]), stringEnd: L(e1), base: L([0, 0.5]), gripTop: L([0, -0.6]), left: L([-0.5, 0.1]), right: L([0.5, 0.1]) });
  return { svg: back + s, back, front: s, at };
}
