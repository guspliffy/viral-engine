// The Doppelgaenger: MAMA'S SHAWL (one shawl, all its states) and the puppet's drawing tools (K3, 21 Dec 2026). Truth: dg-sheet (worn), key-I7b (round the girl). Plum, a stitched zigzag band, a fringe that swings.
// ============================== USAGE ==============================
//   import { shawl, cloth, SHAWL_COL } from "./dg-shawl.mjs";      LD.resetIds(); LD.mood(..) first in every frame. All positions screen px, k = px per hh of MAMA.
//   mamaBody (dg-parents.mjs) draws the shawl by itself (st.shawl, st.pull): call this file only for a shawl without a body, or for an own picture.
//   shawl(state, o) -> { svg, back (what lies behind her body or behind the girl), front, at: {...} }     every state takes { k, t, seed, sway (-1..1 your own lag: the fringe follows), colours: LD.person(SHAWL_COL, where) }
//     "worn"    front or 3/4: { N: [l, r] (cloth at the neck), S: [l, r] shoulders, E: [l, r] elbows, V (where it closes on the chest), C (middle of the hem), pull 0..1 + H (the pulling hand, screen right side) }
//               pull 0 = worn; 0..0.45 the hand drags and the cloth STICKS on the shoulder (it only stretches folds); 0.45..1 it comes free, slides off the shoulder and hangs from the hand. After 1 Mama never wears it again.
//     "back"    worn, from behind: { N: [l, r], S: [l, r], E: [l, r], P (the point of the cloth, low in the middle of the back) }
//     "spread"  held open between two hands like a net: { a: [x, y], b: [x, y] (the two hands), L (hh it hangs, 1.45), sag 0..1 }     at = { mid }
//     "round"   round the girl in the kneeling hug (key-I7b): { T: fn(key px) -> screen } = internal, use hug28 / mamaBody("kneelHug")
//     "empty"   closed round nothing: { p: [x, y] (the middle, between her arms), sink 0..1 (0 = still the shape of a child, 1 = sagged), w }   back = the dark inside, front = the cloth
//   cloth({ out: [[x, y, corner?]..] closed outline, hem: [[x, y]..] the edge with band + fringe, k, n (strands: FIXED per picture, so nothing pops), folds: [[pts, width hh]..], lines: [[pts, width hh]..], band 1|0, fringe hh, ... }) -> svg
//   TOOLS for dg-parents: path sample tubePts tube ink taperLine lens form rig lobes arclen along warps ease ss over mid
// Pure functions, no state, no random.
// ===================================================================
import * as LD from "../../legend-dg-look.mjs";
const { clamp, lerp, hash, mix } = LD, D = Math.PI / 180, TAU = Math.PI * 2;
export const INK = LD.INK;
export const SHAWL_COL = { shawl: "#6d3a5b", shawlS: "#4a2443", shawlL: "#84496c", shawlP: "#dba08c", shawlF: "#7c4367" };

// ---------- tools
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
export const over = (u, amt = 0.08) => { u = clamp(u); return ease(u) + amt * Math.sin(Math.PI * clamp((u - 0.55) / 0.45)); };
export const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const add = (a, x, y) => [a[0] + x, a[1] + y];
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export function path(P, closed = true) {   // soft curve through hand-typed points; [x, y, 1] = a cut corner
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1); const q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  const r1 = (v) => Math.round(v * 10) / 10; let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < last; i++) { const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.34, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey; }
  return d + (closed ? "Z" : "");
}
export function sample(P, st = 4) {
  const N = P.length, out = []; if (N < 2) return P;
  const at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h, f = 0.95) => [-0.6, 0, 0.6].map((v) => [p[0] + Math.cos(an + v) * h * f, p[1] + Math.sin(an + v) * h * f]);
  const a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(C[N - 1], a, w(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, w(0)) : [])];
}
export const tube = (C, w, o) => path(tubePts(C, w, o));
export function ink(d, w, { col = INK, swell = 0.22 } = {}) {   // one even stroke, a second one pushed away from the lamp so it swells there
  const a = `fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
  if (!swell || w < 3) return `<path d="${d}" ${a}/>`;
  const id = LD.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
export function taperLine(P, w, { col = INK, a = 0.12, b = 0.12, op = 1 } = {}) {
  const C = sample(P, 3);
  return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
export function lens(P, w, col, op = 1) { const C = sample(P, 3); return `<path d="${path(tubePts(C, (s) => Math.max(0.3, w / 2 * Math.sin(Math.PI * clamp(0.04 + s * 0.93))), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`; }   // a hand-cut fold
// rig: key px (typed off the art, U px per hh, org = the pose's own point) -> warps -> screen
export function rig(U, org, st, warps = []) {
  const k = st.k, f = st.flip ? -1 : 1, s = k / U, w = (0.0125 * k + 2);
  const W = (p) => { let q = [p[0], p[1]]; for (const g of warps) q = g(q); return q; };
  const T = (p) => { const q = W(p); return [st.x + (q[0] - org[0]) * s * f, st.y + (q[1] - org[1]) * s, ...(p[2] ? [1] : [])]; };
  const P = (L) => L.map(T), rot = (p) => { const a = W(p), b = W([p[0], p[1] - 4]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; };
  const line = (L, ww = 0.7, o = {}) => taperLine(P(L), w * ww, o), fold = (L, wd, col, op) => lens(P(L), wd * s, col, op);
  const stroke = (L, wd, col, op = 1, dash = "") => `<path d="${path(P(L), false)}" fill="none" stroke="${col}" stroke-width="${f1(wd * s)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ""}${dash ? ` stroke-dasharray="${dash.map((v) => f1(v * s)).join(" ")}"` : ""}/>`;
  return { k, f, s, w, T, P, rot, line, fold, stroke, st, small: k < 120 };
}
export const leanW = (px, py, h, deg) => { const a0 = deg * D; return ([x, y]) => { const a = a0 * ss(0, 1, (py - y) / h); if (!a) return [x, y]; const dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; }; };
export const chestW = (cx, cy, r, st, amp = 4) => { const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.5 + (st.seed ?? 1) * 1.7) * amp, sh = (st.sh ?? 0) * 26, tw = st.twist ?? 0; return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)); return [x + (x - cx) * v * b * 0.005 + tw * 14 * v, y - (b + sh) * v]; }; };
export const swayW = (y0, h, st, amp = 1.5) => { const a = (st.sway ?? 0) * 14 + amp * Math.sin(TAU * (st.t ?? 0) / 4.1 + (st.seed ?? 1)); return ([x, y]) => [x + a * ss(0, 1, (y - y0) / h) * 3, y]; };
// a painted form: shade colour, the lit colour pushed toward the lamp, what lies on it (clipped), the ink. o.sh = how wide the shade edge is (hh), o.dir = lamp side
export function form(R, pts, fill, shade, inside = "", o = {}) {
  const id = LD.uid("b"), q = o.sh ?? 0.06, u = (x, y, at) => `<use href="#${id}"${x || y ? ` x="${f1(x)}" y="${f1(y)}"` : ""} ${at}/>`, w = o.w ?? R.w, dir = o.dir ?? -1;
  let s = `<defs><path id="${id}" d="${typeof pts === "string" ? pts : path(pts)}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + u(0, 0, `fill="${shade ?? fill}"`) + `<g clip-path="url(#${id}c)">` + (shade ? u(q * R.k * dir, -q * 0.6 * R.k, `fill="${fill}"`) : "") + inside + `</g>`;
  if (o.ink === 0) return s; if (o.open) return s + ink(path(pts.slice(o.open[0], o.open[1]), false), w);
  const st = `fill="none" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"`; return s + u(0, 0, st) + (w > 3 ? u(w * 0.22, w * 0.22, st) : "");
}
// scallops along corner points: corners stay sharp, each lobe swells by d
export function lobes(C, d, out = 1) { const r = []; C.forEach((c, i) => { r.push([c[0], c[1], 1]); const n = C[i + 1]; if (!n) return; const dx = n[0] - c[0], dy = n[1] - c[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * out, ny = dx / l * out; for (const v of [0.22, 0.5, 0.78]) r.push([c[0] + dx * v + nx * d * (v === 0.5 ? 1 : 0.78), c[1] + dy * v + ny * d * (v === 0.5 ? 1 : 0.78)]); }); return r; }
// n + 1 points evenly along a curve, with the unit normal (left of travel)
export function arclen(P, n, st = 6) {
  const C = sample(P, st), L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const T = L[L.length - 1] || 1, out = []; let j = 0;
  for (let i = 0; i <= n; i++) { const d = T * i / n; while (j < C.length - 2 && L[j + 1] < d) j++; const u = clamp((d - L[j]) / ((L[j + 1] - L[j]) || 1)), p = mid(C[j], C[j + 1], u), a = C[Math.max(0, j - 1)], b = C[Math.min(C.length - 1, j + 2)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; out.push({ p, t: [dx / l, dy / l], n: [dy / l, -dx / l] }); }
  return out;
}

// ---------- the cloth: one drawing for every state
export function cloth(o) {
  const k = o.k, C = { ...SHAWL_COL, ...(o.colours ?? {}) }, w = (0.0125 * k + 2), n = o.n ?? 16, t = o.t ?? 0, sd = o.seed ?? 1, small = k < 120, R = { k, w };
  const H = o.hem ? arclen(o.hem, n * 2) : [], c = o.out.reduce((a, p) => [a[0] + p[0] / o.out.length, a[1] + p[1] / o.out.length], [0, 0]);
  let sg = 0; for (const h of H) sg += h.n[0] * (c[0] - h.p[0]) + h.n[1] * (c[1] - h.p[1]); sg = sg >= 0 ? 1 : -1; if (o.inward) sg = o.inward;
  const off = (d, a = 0, b = H.length) => H.slice(a, b).map((h) => [h.p[0] + h.n[0] * sg * d * k, h.p[1] + h.n[1] * sg * d * k]);
  let fr = "", inside = "";
  if (H.length && o.fringe !== 0) {   // the fringe: hangs down, leans out a little, swings after the cloth
    const len = (o.fringe ?? 0.2) * k; let d = "";
    for (let i = 0; i < n; i++) { const h = H[i * 2 + 1], q = hash(i * 7.3 + sd), sw = ((o.sway ?? 0) * 0.42 + 0.045 * Math.sin(TAU * t / 2.7 + i * 0.55 + sd)), L = len * (0.86 + 0.26 * q), g = [-h.n[0] * sg * 0.32 + sw, 0.94], b = [h.p[0] + h.n[0] * sg * 0.03 * k, h.p[1] + h.n[1] * sg * 0.03 * k];
      d += `M${f1(b[0])} ${f1(b[1])}q${f1(g[0] * L * 0.25)} ${f1(L * 0.5)} ${f1(g[0] * L)} ${f1(g[1] * L)}`; }
    const id = LD.uid("f"); fr = `<path id="${id}" d="${d}" fill="none" stroke="${INK}" stroke-width="${f1(0.052 * k + w * 1.25)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C.shawlF}" stroke-width="${f1(0.052 * k)}" stroke-linecap="round"/>`;
    if (!small) fr += `<path d="${d}" fill="none" stroke="${C.shawlS}" stroke-width="${f1(0.016 * k)}" stroke-linecap="round" transform="translate(${f1(0.013 * k)} ${f1(0.02 * k)})"/>`;
  }
  for (const [P, wd, op] of o.folds ?? []) inside += lens(P, wd * k, C.shawlS, op ?? 0.75);
  for (const [P, wd] of o.lights ?? []) inside += lens(P, wd * k, C.shawlL, 0.6);
  if (H.length && o.band !== 0) {
    const a = 0.085, b = 0.235, zz = arclen(o.hem, n * 2 * (small ? 1 : 1)), Z = zz.map((h, i) => { const d = i % 2 ? b - 0.03 : a + 0.03; return [h.p[0] + h.n[0] * sg * d * k, h.p[1] + h.n[1] * sg * d * k]; });
    inside += `<path d="${path([...off(a), ...off(b).reverse()])}" fill="${C.shawlS}" opacity="0.28"/><path d="${path(off(a), false)}${path(off(b), false)}" fill="none" stroke="${mix(C.shawlS, INK, 0.45)}" stroke-width="${f1(w * 0.55)}"/>`;
    inside += `<path d="M${Z.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}" fill="none" stroke="${C.shawlP}" stroke-width="${f1(Math.max(1.3, 0.017 * k))}" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (!small) inside += `<path d="${zz.map((h, i) => { if (!(i % 2)) return ""; const d = a + 0.045, p = [h.p[0] + h.n[0] * sg * d * k, h.p[1] + h.n[1] * sg * d * k]; return `M${f1(p[0])} ${f1(p[1])}h.1`; }).join("")}" stroke="${C.shawlP}" stroke-width="${f1(0.026 * k)}" stroke-linecap="round" fill="none"/>`;
  }
  let s = fr + form(R, o.out, C.shawl, mix(C.shawl, C.shawlS, 0.72), inside, { sh: 0.05, w: o.w, ink: o.ink, open: o.open });
  for (const [P, wd] of o.lines ?? []) s += taperLine(P, wd * k, { a: 0.3, b: 0.3 });
  return s;
}

// ---------- the states
// one half of the worn shawl as a list of 12 points. o = -1 (screen left) | 1; the cloth lies on the upper arm and follows the elbow
function half(o, N, S, E, V, C, k) {
  const dx = E[0] - S[0], dy = E[1] - S[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [u[1] * o, -u[0] * o], hang = clamp(u[1]), at = (s, a) => [S[0] + dx * s + n[0] * a * k, S[1] + dy * s + n[1] * a * k];
  const q = [lerp(S[0], E[0], 0.8), lerp(S[1], E[1], 0.8)], tip = [lerp(q[0] + o * 0.12 * k, E[0] + o * 0.38 * k, hang), lerp(q[1] + 0.66 * k, E[1] + 0.36 * k, hang)];
  const up = (v, h) => { const p = mid(tip, C, v); return [p[0], p[1] - h * k]; };
  return [N, mid(N, at(0, 0.2), 0.55).map((v, i) => i ? v - 0.02 * k : v), at(0.02, 0.2), at(0.34, 0.23 + 0.04 * hang), at(0.72, 0.22 + 0.11 * hang), [...tip, 1], up(0.22, 0.07), up(0.45, 0.12), up(0.72, 0.1), [...C, 1], mid(C, V, 0.55), [...V, 1]];
}
export function shawl(state, o) {
  const k = o.k, base = { k, t: o.t, seed: o.seed ?? 1, sway: o.sway, colours: o.colours };
  if (state === "worn") {
    const { N, S, E, V, C } = o, pu = clamp(o.pull ?? 0), stick = ss(0, 0.42, pu), go = over(clamp((pu - 0.45) / 0.55), 0.05), f = Math.sign(S[1][0] - S[0][0]) || 1, H = o.H ?? E[1];
    let A = half(-f, N[0], S[0], E[0], add(V, 0.02 * f * k, 0), add(C, 0.05 * f * k, 0), k), B = half(f, N[1], S[1], E[1], add(V, -0.05 * f * k, -0.02 * k), add(C, -0.06 * f * k, 0), k);
    const pullF = [];
    if (pu > 0) {   // the screen-right half is dragged by the hand H
      const d = [H[0] - B[2][0], H[1] - B[2][1]], g = [0, 0.03, 0.05, 0.09, 0.1, 0.05, 0.05, 0.12, 0.1, 0.05, 0.03, 0.02];
      B = B.map((p, i) => [p[0] + d[0] * g[i] * stick, p[1] + d[1] * g[i] * stick, ...(p[2] ? [1] : [])]);
      const Q = [mid(N[0], V, 0.75), mid(V, H, 0.1), mid(V, H, 0.42).map((v, i) => i ? v + 0.02 * k : v), mid(V, H, 0.78), add(H, 0.05 * f * k, -0.07 * k), [...add(H, 0.2 * f * k, 0.86 * k), 1], add(H, 0.02 * f * k, 0.7 * k), add(H, -0.16 * f * k, 0.52 * k), mid(add(H, -0.2 * f * k, 0.45 * k), C, 0.55), [...add(C, 0, 0.02 * k), 1], mid(C, V, 0.55), [...V, 1]];
      const lag = [0, 0.02, 0.06, 0.1, 0.12, 0.3, 0.3, 0.25, 0.18, 0.05, 0, 0];
      B = B.map((p, i) => { const u = over(clamp((clamp((pu - 0.45) / 0.55) * 1.32 - lag[i])), 0.05); return [lerp(p[0], Q[i][0], u), lerp(p[1], Q[i][1], u), ...(p[2] ? [1] : [])]; });
      A = A.map((p, i) => [p[0] + (d[0] * 0.03 * stick + 0.05 * f * k * go) * (i < 4 ? 1 : 0.4), p[1] + 0.05 * k * go * (i > 0 && i < 4 ? 1 : 0), ...(p[2] ? [1] : [])]);
      for (const v of [0.2, 0.5, 0.8]) pullF.push([[mid(B[2], B[1], v), mid(mid(B[2], B[1], v), H, 0.5).map((q, i) => i ? q + 0.04 * k : q), mid(mid(B[2], B[1], v), H, 0.9)], 0.05 * stick * (0.6 + v)]);
    }
    const foldsOf = (P, o2) => [[[mid(P[11], P[1], 0.12), mid(P[10], P[2], 0.55), mid(P[8], P[3], 0.75)], 0.075], [[mid(P[10], P[9], 0.2), mid(P[8], P[4], 0.4), mid(P[7], P[4], 0.8)], 0.06]];
    const fB = cloth({ ...base, out: B, hem: [B[5], B[6], B[7], B[8], B[9]], n: 9, folds: [...foldsOf(B, 1), ...pullF], lines: [[[mid(B[11], B[10], 0.15), mid(B[11], B[2], 0.45), mid(B[11], B[2], 0.8)], 0.02]] });
    const fA = cloth({ ...base, out: A, hem: [A[5], A[6], A[7], A[8], A[9]], n: 9, folds: foldsOf(A, -1), lights: [[[mid(A[2], A[1], 0.1), A[3], A[4]].map((p) => add(p, 0.07 * f * k, 0.02 * k)), 0.035]], lines: [[[mid(A[11], A[10], 0.1), add(mid(A[11], A[2], 0.45), 0, -0.05 * k), add(mid(A[11], A[2], 0.82), 0, -0.04 * k)], 0.024]] });
    return { svg: fB + fA, back: "", front: fB + fA, at: { tipL: A[5], tipR: B[5] } };
  }
  if (state === "back") {
    const { N, S, E, P: Pt } = o, f = Math.sign(S[1][0] - S[0][0]) || 1, A = half(-f, N[0], S[0], E[0], N[0], Pt, k), B = half(f, N[1], S[1], E[1], N[1], Pt, k), top = [mid(N[0], N[1], 0.5)[0], mid(N[0], N[1], 0.5)[1] + 0.05 * k];
    const lo = (T, v, h) => { const p = mid(T, Pt, v); return [p[0], p[1] + h * k]; }, hem = [A[5], lo(A[5], 0.33, 0.045), lo(A[5], 0.7, 0.05), Pt, lo(B[5], 0.7, 0.05), lo(B[5], 0.33, 0.045), B[5]];
    const out = [N[0], ...A.slice(1, 6), ...hem.slice(1, 6), ...B.slice(1, 6).reverse(), N[1], top];
    const F = (T, a, b, c) => [[mid(T[1], top, 0.4), mid(mid(T[1], Pt, 0.42), T[4], a), mid(mid(T[5], Pt, 0.5), T[4], b)].map((p) => p.slice(0, 2)), c];
    const s = cloth({ ...base, out, hem, n: 19, folds: [F(A, 0.35, 0.3, 0.07), F(B, 0.3, 0.25, 0.085), [[add(top, 0.02 * k, 0.12 * k), mid(top, Pt, 0.5), mid(top, Pt, 0.78)], 0.045]], lines: [[[mid(N[0], A[2], 0.35), mid(A[2], Pt, 0.18), mid(A[3], Pt, 0.3)], 0.02], [[mid(N[1], B[2], 0.35), mid(B[2], Pt, 0.18), mid(B[3], Pt, 0.3)], 0.022]] });
    return { svg: s, back: "", front: s, at: { point: Pt } };
  }
  if (state === "spread") {
    const { a, b } = o, L = (o.L ?? 1.45) * k, g = (o.sag ?? 0.45), wv = (i) => 0.035 * k * Math.sin(TAU * (o.t ?? 0) / 2.9 + i * 1.3 + (o.seed ?? 1)), sw = (o.sway ?? 0) * 0.14 * k, w = b[0] - a[0], f = Math.sign(w) || 1, X = (v) => lerp(a[0], b[0], v), Y = (v) => lerp(a[1], b[1], v);
    const top = [0.12, 0.3, 0.5, 0.7, 0.88].map((v) => [X(v), Y(v) + g * 0.62 * k * Math.sin(Math.PI * v) ** 0.8]);
    const hem = [[a[0] - 0.1 * f * k + sw, a[1] + L * 0.94 + wv(0)], [X(0.18) + sw, Y(0.18) + L * 1.02 + wv(1)], [X(0.38) + sw, Y(0.38) + L * 1.1 + wv(2)], [X(0.6) + sw, Y(0.6) + L * 1.1 + wv(3)], [X(0.82) + sw, Y(0.82) + L * 1.02 + wv(4)], [b[0] + 0.1 * f * k + sw, b[1] + L * 0.94 + wv(5)]];
    const out = [[...add(a, 0, -0.05 * k), 1], ...top, [...add(b, 0, -0.05 * k), 1], add(b, 0.1 * f * k + sw * 0.3, L * 0.45), [...hem[5], 1], ...hem.slice(1, 5).reverse(), [...hem[0], 1], add(a, -0.1 * f * k + sw * 0.3, L * 0.45)];
    const fan = (p, vs) => vs.map(([v, q, wd]) => [[add(p, 0, 0.05 * k), [lerp(p[0], X(v), 0.6), p[1] + L * 0.42], [X(v) + sw * 0.7, Y(v) + L * q]], wd]);
    const s = cloth({ ...base, out, hem, n: 20, folds: [...fan(a, [[0.05, 0.8, 0.07], [0.2, 0.74, 0.085], [0.38, 0.6, 0.06]]), ...fan(b, [[0.95, 0.8, 0.07], [0.8, 0.74, 0.085], [0.62, 0.6, 0.06]])], lines: [[[add(a, 0.03 * f * k, 0), mid(add(a, 0, 0.16 * k), top[2], 0.5), add(top[2], 0, 0.12 * k)], 0.022], [[add(b, -0.03 * f * k, 0), mid(add(b, 0, 0.16 * k), top[2], 0.5), add(top[2], 0, 0.12 * k)], 0.022]] });
    return { svg: s, back: s, front: "", at: { mid: add(top[2], 0, L * 0.4) } };
  }
  if (state === "empty") {   // a child's shape with no child in it: a hollow collar on top, a dent where the arms close, the rest hangs
    const p = o.p, g = ease(o.sink ?? 0.5), W = (o.w ?? 1) * k, br = 0.02 * k * Math.sin(TAU * (o.t ?? 0) / 3.5 + 1), X = (x, y) => [p[0] + x * W, p[1] + y * k + br * (y < 0 ? 1 : 0.3)];
    const yT = lerp(-1.0, -0.72, g), hem = [X(-0.66, 1.14), X(-0.4, 1.24), X(0, 1.28), X(0.38, 1.24), X(0.64, 1.12)];
    const rimB = [X(-0.33, yT + 0.03), X(-0.2, yT - 0.12 + g * 0.05), X(0.02, yT - 0.15 + g * 0.09), X(0.22, yT - 0.11 + g * 0.03), X(0.34, yT + 0.05)], rimF = [X(0.24, yT + 0.17 + g * 0.1), X(0.04, yT + 0.26 + g * 0.16), X(-0.18, yT + 0.18 + g * 0.1)];
    const C = { ...SHAWL_COL, ...(o.colours ?? {}) }, R = { k, w: (0.0125 * k + 2) };
    const back = form(R, [...rimB, ...rimF], mix(C.shawlS, INK, 0.38), null, lens([rimF[2], add(rimF[1], 0, -0.05 * k), rimF[0]], 0.12 * k, INK, 0.5));
    const out = [[...rimB[0], 1], ...rimF.slice().reverse(), [...rimB[4], 1], X(0.47, yT + 0.22), X(0.44, -0.28), X(0.36, 0.02), X(0.46, 0.42), X(0.58, 0.82), [...hem[4], 1], hem[3], hem[2], hem[1], [...hem[0], 1], X(-0.58, 0.8), X(-0.45, 0.42), X(-0.36, 0.02), X(-0.45, -0.3), X(-0.46, yT + 0.2)];
    const front = cloth({ ...base, out, hem, n: 17, folds: [[[X(-0.3, yT + 0.2), X(-0.26, -0.3), X(-0.1, -0.02)], 0.07], [[X(0.3, yT + 0.24), X(0.24, -0.3), X(0.06, -0.02)], 0.08], [[X(-0.08, 0.12), X(-0.16, 0.5), X(-0.3, 0.92)], 0.08], [[X(0.1, 0.12), X(0.12, 0.5), X(0.26, 0.9)], 0.09], [[X(0, 0.14), X(0.02, 0.5), X(0, 0.8)], 0.05]], lines: [[[X(-0.2, yT + 0.3), X(-0.06, -0.16), X(0.03, -0.06)], 0.022], [[X(0.22, yT + 0.32), X(0.14, -0.16), X(0.04, -0.06)], 0.02]] });
    const zr = arclen([rimB[0], ...rimF.slice().reverse(), rimB[4]], 22), rim = `<path d="M${zr.slice(1, -1).map((h, i) => f1(h.p[0]) + " " + f1(h.p[1] + (i % 2 ? 0.05 : 0.11) * k)).join("L")}" fill="none" stroke="${C.shawlP}" stroke-width="${f1(Math.max(1.3, 0.017 * k))}" stroke-linejoin="round" stroke-linecap="round"/>`;   // the stitched edge runs round the hollow where a neck should be
    return { svg: back + front + rim, back, front: front + rim, at: { collar: X(0, yT), rim: rimB } };
  }
  throw new Error(`dg-shawl: no state "${state}" (worn back spread empty)`);
}
