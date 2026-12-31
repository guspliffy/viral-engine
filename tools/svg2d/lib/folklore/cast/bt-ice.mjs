// After you (Betobeto-san): THE ICE KIT (A1, 23 Dec 2026). Truth: ref/crop-head.jpg, crop-body.jpg. Used by bt-thing.mjs (the thing) and bt-mice.mjs (Mio of ice).
// ============================== USAGE ==============================
//   import * as I from "./bt-ice.mjs";   colours come from BT.M: call BT.mood() first, BT.resetIds() per frame. Everything is SCREEN px; k = px per hh of the owner. Every function is pure.
//   Every o may have: k, seed (FIX it per shape: the facets hang on the shape, not on the picture), warm 0..1 + from [x, y] (amber lantern light from that point), ink (1 = the owner's line, 0 = none: draw it yourself with inkOf).
//   facets(outline, o) -> svg   any closed outline [[x, y], ...] filled with clear cracked ice: 4 cel tones, bevelled white edges, slabs of reflection, hairlines, blue lower side.
//        o = { k, seed, at: [x, y] + ang (deg): the frame the cracks are fixed to (pass the part's own anchor and angle if it moves or turns; default the middle, 0), size .19 (hh per facet), asp 1.45 (facets longer than wide, along ang), gap 0..1 (share of facets that are BLACK HOLES
//        with a thick edge), holes: [outline, ...] (cut out; the caller has drawn what is behind), tone -.5..5 (darker / lighter), deep 0..1 (blue lower side, .5), clear 0..1 (1 = you look through it: only edges, for frost hands and almost-gone ice),
//        inside: svg (things frozen in, drawn in the ice: under cracks and glints), warm, from, ink, white 0..1 (white broken outer edge, 1), fine 0..1 (hairlines + slabs, 1; 0 for small far figures) }
//   iceTube(C, w, o) -> { svg, outline, d }   a bending part (neck, arm, finger) round a centre line C (>= 3 points) with half width w(s) px, s 0..1. Cracks run along with it. o as facets + { len: its length in hh (pass a constant if it stretches), chips .1 (how broken the sides are), tip: true = ends in a point }
//   shell(parts, o) -> svg   several tubes / outlines as ONE body without lines at the joints: parts = [{ outline, svg }] (svg made with ink: 0), first = back. All ink first, then all fills.
//   icicles(points, o) -> svg   points = [{ x, y, len (px), w (px, root), ang (deg, 0 = straight down) }, ...]; rowOfIcicles(line, o) makes such points along an edge: o = { n, len: [min, max] px, seed, w }
//   snowCap(line, o) -> svg   heavy snow on a top edge; line = [[x, y], ...] left to right; o = { h (px, thickness), over (px, how far it hangs over the edge, .45 h), melt 0..1 (thinner, wet drips), seed, k }
//   mask(kind, o) -> { back, svg, at: { eyeL, eyeR, mouth, chin, crown } }   a thin frozen face: kind "man" | "woman" (old) | "girl"; o = { x, y (centre), k (px per MASK height), yaw -50..50, roll, eyes 0..1 (real eyes come up behind the holes) + look [-1..1, -1..1],
//        crack 0..1 (one long split), tears 1, warm, from, detail 1 (0 = far away), shine }   A mask's mouth never moves. `own: { outline, hair(F, o) }` = a face of your own (see KIND below) on the same plate.
//   claw(o) -> { svg, under, over, arm: [x, y], at: { wrist, tips: [thumb, 1, 2, 3], palm } }   one broad palm, thumb + three lobes, each runs out into one long icicle. o = { x, y (WRIST), ang (deg, 0 = works toward screen right, 180 left, 90 down), side 1 | -1 (thumb above | below seen along the hand;
//        at ang 180 use -1 for thumb up), k, open 0..1 (a C that opens), grip 0..1 (closes to a fist round something), spread 0..1, view "side" | "front" (lobes fan out) , long 1 (icicle length), lobes: [g, g, g, g] own grip per lobe (thumb first), warm, from, owner, log false }
//        under = the thumb (behind a held thing), over = palm + lobes; svg = both.
//   arm(o) -> { svg, outlines, back, wrist, elbow, dir, at }   shoulder to claw in two parts, hollow, straw + icicles hanging. o = { from: [x, y], to: [x, y] (wrist), bend 1 | -1 (elbow side), k, w (half width hh, .13), claw: { ...claw options } | null, snow 1, straw 1, gap .3, seed, warm, from2 (light point), owner }
//   hole(o) -> svg   the black inside: o = { outline | x, y, rx, ry, light: [x, y] (THE one cold light), r (px, its size), t, talk 0..1 (the snow in it trembles), k, seed, lights 1 (0 = no light), amber 0..1 }
//   inhale(o) -> svg   flakes that curve INTO a hole: o = { to: [x, y], from: [[x, y], ...] (start points), t, k, n 10, a }
//   straw(outline, o) -> svg   frozen straw cape (one tier or a whole back): o = { k, seed, tiers 4, long 1 (length of the loose ends: 2 = shaggy), dir (deg the straw hangs, 90 = down), quills 0..1 (ice-coated strands sticking out), ice 0..1, drain 0..1 + grips [[x, y], ...] (the ice leaves from there, the straw gets dry and soft), warm, from }
//   burst(t, o) -> svg   pieces of ice + snow thrown out at t = 0..1 s: o = { x, y, r (px reach), n 14, k, seed, dir (deg) + cone (deg, 360), g (px / s2) }
//   landed(svg, u, o) -> svg   makes any drawing ARRIVE out of flakes (u 0 -> 1) or, with gust 0..1, stream off to the right: o = { box: [x0, y0, x1, y1], seed, cell px, gust, outline: [polygon, ...] (the figure: white flakes only there) }
//   item(name, o) -> svg   things frozen in: "mitten" | "sandal" | "leaf" | "hair" | "comb" | "bell"; o = { x, y, ang, k }
//   Tools: chip(outline, o) cuts a soft outline into straight broken edges; inkOf(outline | d, k); poly(P) -> path d; frame(x, y, ang, k) -> (local hh) => screen.
import * as BT from "../../legend-bt-look.mjs";
import { sample, path } from "./kun-hands.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, mix } = BT;
export const D = Math.PI / 180, TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, u) => a + (b - a) * u, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const h2 = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 1.3) * 43758.5453; return s - Math.floor(s); };
const r1 = (v) => Math.round(v * 10) / 10;
const g1 = (v) => { const q = r1(v); return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
export const num = g1;
// compact relative polygon
export function poly(P, closed = true) {
  if (P.length < 2) return "";
  let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}l`, first = true;
  for (let i = 1; i < P.length; i++) { const x = r1(P[i][0]), y = r1(P[i][1]), a = g1(x - cx), b = g1(y - cy); if (a === "0" && b === "0") continue; d += (first || a[0] === "-" ? "" : " ") + a + (b[0] === "-" ? "" : " ") + b; cx = x; cy = y; first = false; }
  return first ? "" : d + (closed ? "z" : "");
}
export const frame = (x, y, ang = 0, k = 1, sx = 1) => { const c = Math.cos(ang * D), s = Math.sin(ang * D); return (p, q) => { const a = (q === undefined ? p[0] : p) * k * sx, b = (q === undefined ? p[1] : q) * k; return [x + a * c - b * s, y + a * s + b * c]; }; };
export const lineW = (k) => Math.max(3.2, Math.min(9, 0.02 * k));
const bbox = (P) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of P) { if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0]; if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1]; } return [a, b, c, d]; };
const inPoly = (p, P) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
const area = (P) => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s / 2; };
const mid = (P) => { let x = 0, y = 0; for (const p of P) { x += p[0]; y += p[1]; } return [x / P.length, y / P.length]; };
const shift = (P, dx, dy) => P.map((p) => [p[0] + dx, p[1] + dy]);
const pth = (d, fill, op = 1, more = "") => d ? `<path d="${d}" fill="${fill}"${op < 1 ? ` opacity="${g1(op * 10) / 10}"` : ""}${more}/>` : "";
const strk = (d, col, w, op = 1, more = "") => d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${g1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}${more}/>` : "";
export const clipTo = (d, inner, rule = "") => { if (!inner) return ""; const id = BT.uid("c"); return `<clipPath id="${id}"><path d="${d}"${rule ? ` clip-rule="${rule}"` : ""}/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
export function inkOf(P, k, o = {}) {   // the swelling line: one even stroke + one pushed to the lower right
  const d = typeof P === "string" ? P : poly(P), w = (o.w ?? lineW(k)), id = BT.uid("i"), q = g1(w * 0.24), c = o.col ?? E.ink;
  return `<path id="${id}" d="${d}" fill="none" stroke="${c}" stroke-width="${g1(w)}" stroke-linejoin="round" stroke-linecap="round"/><use href="#${id}" x="${q}" y="${q}"/>`;
}
// a soft outline cut into straight broken edges, seeded per edge
export function chip(P, { seed = 1, k = 100, a = 0.018, n = 2 } = {}) {
  const N = P.length, out = [];
  for (let i = 0; i < N; i++) { const p = P[i], q = P[(i + 1) % N], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; out.push([p[0], p[1]]);
    for (let j = 1; j < n; j++) { const s = (j + 0.5 * (h2(seed, i, j) - 0.5)) / n, h = (h2(seed + 7, i, j) - 0.42) * a * 2 * k * Math.min(1, L / (0.12 * k)); out.push([p[0] + dx * s + dy / L * h, p[1] + dy * s - dx / L * h]); } }
  return out;
}

// ---------- the cells: a hashed lattice, each cell cut by its neighbours. Never depends on the outline, so nothing swims.
const CELL = new Map();
function cell(i, j, seed) {
  const key = i * 4099 + j * 131 + seed * 1e7; let c = CELL.get(key); if (c) return c;
  const at = (a, b) => [a + 0.5 + 0.86 * (h2(a, b, seed) - 0.5) + (b & 1 ? 0.22 : -0.22), b + 0.5 + 0.8 * (h2(b, a, seed + 9) - 0.5)], p = at(i, j), wt = (a, b) => 0.62 * h2(a, b, seed + 77) ** 1.5, w0 = wt(i, j);
  let P = [[p[0] - 2, p[1] - 2], [p[0] + 2, p[1] - 2], [p[0] + 2, p[1] + 2], [p[0] - 2, p[1] + 2]];
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { if (!a && !b) continue; const q = at(i + a, j + b), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[0] - p[0], ny = q[1] - p[1], dw = (w0 - wt(i + a, j + b)) / 2, f = (v) => (v[0] - mx) * nx + (v[1] - my) * ny - dw, O = [];
    for (let e = 0; e < P.length; e++) { const u = P[e], v = P[(e + 1) % P.length], fu = f(u), fv = f(v); if (fu <= 0) O.push(u); if ((fu < 0 && fv > 0) || (fu > 0 && fv < 0)) { const s = fu / (fu - fv); O.push([u[0] + (v[0] - u[0]) * s, u[1] + (v[1] - u[1]) * s]); } }
    P = O; if (!P.length) break; }
  P = P.filter((v, e) => { const w = P[(e + 1) % P.length]; return Math.hypot(v[0] - w[0], v[1] - w[1]) > 0.09; });
  c = { P, c: mid(P), r: [0, 1, 2, 3, 4, 5].map((q) => h2(i + q * 17, j, seed + 31 * q)) };
  if (CELL.size > 60000) CELL.clear(); CELL.set(key, c); return c;
}
function inset(P, d) {   // a convex polygon a bit smaller; keeps its corner count
  const N = P.length, s = area(P) > 0 ? 1 : -1, c = mid(P);
  return P.map((p, i) => { const a = P[(i + N - 1) % N], b = P[(i + 1) % N], l1 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, l2 = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, n1 = [-(p[1] - a[1]) / l1 * s, (p[0] - a[0]) / l1 * s], n2 = [-(b[1] - p[1]) / l2 * s, (b[0] - p[0]) / l2 * s];
    let bx = n1[0] + n2[0], by = n1[1] + n2[1]; const q = Math.max(0.5, (bx * bx + by * by) / 2); bx = bx / q * d; by = by / q * d; const room = Math.hypot(c[0] - p[0], c[1] - p[1]) * 0.8, l = Math.hypot(bx, by), f = l > room ? room / l : 1; return [p[0] + bx * f, p[1] + by * f]; });
}
const half = (P, m, a) => { const nx = Math.cos(a), ny = Math.sin(a), f = (v) => (v[0] - m[0]) * nx + (v[1] - m[1]) * ny, O = []; for (let e = 0; e < P.length; e++) { const u = P[e], v = P[(e + 1) % P.length], fu = f(u), fv = f(v); if (fu <= 0) O.push(u); if (fu * fv < 0) { const s = fu / (fu - fv); O.push([u[0] + (v[0] - u[0]) * s, u[1] + (v[1] - u[1]) * s]); } } return O; };
const ramp = (C, t) => { t = clamp(t, 0, 0.999) * (C.length - 1); const i = Math.floor(t); return mix(C[i], C[i + 1], t - i); };
const step4 = (t) => { const x = clamp(t) * 4, i = Math.floor(x), f = x - i; return (i + ease(clamp((f - 0.3) / 0.4))) / 4; };   // four cel tones with a soft hand-over
export const cold = () => [M.iceDD, M.iceD, M.ice, M.iceL, mix(M.iceL, M.iceLL, 0.55)], amber = () => [mix(M.iceDD, M.iceW, 0.35), mix(M.iceD, M.iceW, 0.7), M.iceW, mix(M.iceW, M.iceWL, 0.65), M.iceWL];
const LX = -0.42, LY = -0.9;   // the moon: from above, a little left
// the painter: cells of a lattice (size s hh) mapped to the screen by map(x, y) -> [px, py, shade -1..1]
function cells(P, map, rng, s, o) {
  const k = o.k, seed = o.seed ?? 1, [x0, y0, x1, y1] = rng, bb = bbox(P), warm = o.warm ?? 0, from = o.from, C = cold(), A = amber(), T = new Map(), fine = o.fine ?? 1, clear = o.clear ?? 0;
  let bl = "", bd = "", bw = "", slab = "", streak = "", hair = "", ln = "", gw = "", gl = "", gb = "", ge = "", bub = "", gs = "";
  const R = (o.reach ?? 1.5) * k, bev = (o.bevel ?? 0.012) * k, asp = o.asp ?? 1.45, sx = s * asp, sy = s / Math.sqrt(asp); let ridge = "";
  for (let j = Math.floor(y0 / sy) - 1; j <= Math.ceil(y1 / sy); j++) for (let i = Math.floor(x0 / sx) - 1; i <= Math.ceil(x1 / sx); i++) {
    const c = cell(i, j, seed); if (c.P.length < 3) continue; const Q = c.P.map((p) => map(p[0] * sx, p[1] * sy)); if (Q.some((p) => !p)) continue; const b = bbox(Q);
    if (b[2] < bb[0] || b[0] > bb[2] || b[3] < bb[1] || b[1] > bb[3]) continue; const m = map(c.c[0] * sx, c.c[1] * sy); if (!m) continue; const inn = inPoly(m, P); if (!inn && !Q.some((p) => inPoly(p, P))) continue;
    const r = c.r; if (o.skip && o.skip(m, r)) continue;
    let q = 0.5 + 0.3 * (m[2] ?? 0) + (r[0] - 0.5) * 0.62 + (o.tone ?? 0); let w = 0;
    if (warm > 0) { const dx = from ? from[0] - m[0] : 0, dy = from ? from[1] - m[1] : 1, l = Math.hypot(dx, dy) || 1; w = warm * clamp(1.15 - l / R) * clamp(0.75 + 0.55 * (r[1] - 0.3)); }
    if (inn && r[2] < (o.gap ?? 0) && !clear) {   // a black hole with a thick edge
      const I2 = inset(Q, bev * (2.2 + 2 * r[3])), n = Q.length; gw += poly(Q);
      for (let e = 0; e < n; e++) { const a = Q[e], b2 = Q[(e + 1) % n], nx = b2[1] - a[1], ny = -(b2[0] - a[0]), l = Math.hypot(nx, ny) || 1, sg = area(Q) > 0 ? 1 : -1, f = (nx * LX + ny * LY) / l * sg; if (f < -0.2) gl += poly([a, b2, I2[(e + 1) % n], I2[e]]); }
      const J = []; I2.forEach((p, e) => { const z = I2[(e + 1) % n]; J.push(p); if (h2(e, r[4]) > 0.35) { const c2 = m, u = 0.3 + 0.4 * h2(e, r[5]), pp = [lerp(p[0], z[0], u), lerp(p[1], z[1], u)]; J.push([lerp(pp[0], c2[0], 0.16), lerp(pp[1], c2[1], 0.16)]); } });
      gb += poly(J); ge += poly(J); if (r[4] > 0.3) gs += poly(half(half(J, [m[0] + bev, m[1]], 0.9 + r[5]), [m[0] - bev * 1.6, m[1]], 4 + r[5])); continue;
    }
    const w8 = Math.round(w * 6) / 6, put = (dq, X) => { const qq = Math.round(step4(q + dq + w8 * 0.12) * 12) / 12, key = w8 * 100 + qq; T.set(key, (T.get(key) ?? "") + poly(X)); };
    if (r[4] > 0.24 && Q.length > 3) { const N = Q.length, a = Math.floor(r[5] * N) % N, b2 = (a + 1 + Math.floor(r[1] * (N - 2))) % N === a ? (a + 2) % N : (a + 2 + Math.floor(r[1] * (N - 3))) % N, A2 = [m[0] + (r[0] - 0.5) * 0.35 * s * k, m[1] + (r[3] - 0.5) * 0.35 * s * k], X = [], Y = []; for (let e = a; ; e = (e + 1) % N) { X.push(Q[e]); if (e === b2) break; } for (let e = b2; ; e = (e + 1) % N) { Y.push(Q[e]); if (e === a) break; }
      const up = (mid(X)[1] + mid(X)[0] * 0.4) < (mid(Y)[1] + mid(Y)[0] * 0.4) ? 1 : -1; put(0.13 * up, [...X, A2]); put(-0.15 * up, [...Y, A2]); ridge += poly([Q[a], A2, Q[b2]], false); } else put(0, Q);
    ln += poly(Q); const n = Q.length, I1 = inset(Q, bev * (0.7 + 0.9 * r[3])), sg = area(Q) > 0 ? 1 : -1;
    for (let e = 0; e < n; e++) { const a = Q[e], b2 = Q[(e + 1) % n], nx = (b2[1] - a[1]) * sg, ny = -(b2[0] - a[0]) * sg, l = Math.hypot(nx, ny) || 1, f = (nx * LX + ny * LY) / l, z = [a, b2, I1[(e + 1) % n], I1[e]]; if (f > 0.35) bl += poly(z); else if (f < -0.35) { if (w8 > 0.3) bw += poly(z); else bd += poly(z); } }
    if (fine && r[1] > 0.32) { const a = -0.62 + 0.5 * r[5], off = [m[0] + (r[3] - 0.5) * s * k * 0.5, m[1]], H = half(I1, off, a); if (H.length > 2) slab += poly(H); if (r[4] > 0.55) { const w2 = s * k * 0.1, S = half(half(I1, [off[0] + w2 * 3.2, off[1]], a), [off[0] + w2 * 1.9, off[1]], a + Math.PI); if (S.length > 2) streak += poly(S); } }
    if (fine && r[5] > 0.5 && k > 260) { const v = Q[Math.floor(r[2] * n) % n], e = [lerp(v[0], m[0], 1.25), lerp(v[1], m[1], 1.25)], z = [lerp(v[0], m[0], 0.55) + (r[3] - 0.5) * s * k * 0.22, lerp(v[1], m[1], 0.55) + (r[4] - 0.5) * s * k * 0.22]; hair += poly([v, z, e], false); if (r[3] > 0.5) hair += poly([z, [z[0] + (r[0] - 0.5) * s * k * 0.7, z[1] + s * k * 0.3 * r[1]]], false); }
    if (fine && r[3] > 0.86 && k > 220) { const q2 = 0.008 * k * (0.6 + r[1]); bub += `M${g1(m[0] - q2)} ${g1(m[1])}a${g1(q2)} ${g1(q2 * 1.2)} 0 1 0 ${g1(q2 * 2)} 0a${g1(q2)} ${g1(q2 * 1.2)} 0 1 0 ${g1(-q2 * 2)} 0`; }
  }
  const body = 1 - 0.72 * clear, lw = Math.max(1.1, 0.0052 * k); let s2 = "";
  for (const [key, d] of [...T].sort((a, b) => a[0] - b[0])) { const w = Math.floor(key / 16.6) / 6, q = key - Math.round(key / 100 * 6) / 6 * 100; const wv = Math.round(key / 100 * 6) / 6; s2 += pth(d, wv > 0 ? mix(ramp(C, q), ramp(A, q), wv) : ramp(C, q)); }
  s2 = body < 1 ? `<g opacity="${g1(body)}">${s2}</g>` : s2;
  if (o.inside) s2 += o.inside + pth(poly(P), M.ice, 0.16);
  s2 += pth(slab, M.iceLL, 0.2) + pth(streak, M.iceLL, 0.42) + pth(bd, M.iceDD, 0.62) + pth(bw, mix(M.iceWL, M.lit, 0.45), 0.95) + strk(ridge, M.iceLL, lw * 0.8, 0.6) + strk(ln, mix(M.iceDD, E.ink, 0.28), lw * 0.9, 0.8) + pth(bl, M.iceLL, 0.95) + strk(hair, M.iceLL, Math.max(1, lw * 0.62), 0.75) + strk(bub, M.iceLL, Math.max(1, lw * 0.6), 0.7);
  if (gw) s2 += pth(gw, M.iceDD) + pth(gl, warm > 0.3 ? mix(M.iceL, mix(M.iceWL, M.lit, 0.5), warm) : M.iceL) + pth(gb, M.gap) + pth(gs, M.iceDD, 0.38) + strk(ge, M.iceLL, lw * 0.8, 0.55);
  return s2;
}
function finish(P, body, o) {   // clip, lower blue side, white rim, ink
  const k = o.k, d = poly(P), hd = (o.holes ?? []).map((h) => poly(h)).join(""), all = d + hd, dp = (o.deep ?? 0.5), q = 0.045 * k * (o.deepW ?? 1), wh = o.white ?? 1, lw = lineW(k);
  let inn = (o.under ?? "") + body;
  if (dp > 0) inn += `<path d="${d + poly(shift(P, -q * 0.45, -q))}" fill="${(o.warm ?? 0) > 0.55 ? mix(M.iceDD, M.iceW, 0.4) : M.iceDD}" fill-rule="evenodd" opacity="${g1(dp)}"/>`;
  if (wh > 0) inn += strk(d, M.iceLL, lw * 1.0 + 0.014 * k, 0.9 * wh);
  for (const h of o.holes ?? []) { const id = BT.uid("c"), hp = poly(h); inn += strk(hp, M.iceDD, 0.075 * k, 0.9) + `<path d="${hp + poly(shift(h, 0.02 * k, 0.03 * k))}" fill="none" stroke="${M.iceL}" stroke-width="${g1(0.012 * k)}" opacity=".7"/>` + strk(hp, M.iceLL, lw * 0.9 + 0.012 * k, 0.95); }
  return clipTo(all, inn, hd ? "evenodd" : "") + ((o.ink ?? 1) ? inkOf(all, k, { w: lw * (o.ink ?? 1) }) : "");
}
export function facets(P, o = {}) {
  o = { k: 100, ...o }; const k = o.k, c = o.at ?? mid(P), F = frame(c[0], c[1], o.ang ?? 0, k), cs = Math.cos((o.ang ?? 0) * D), sn = Math.sin((o.ang ?? 0) * D), L = P.map((p) => { const x = (p[0] - c[0]) / k, y = (p[1] - c[1]) / k; return [x * cs + y * sn, -x * sn + y * cs]; }), r = bbox(L), cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2, hx = (r[2] - r[0]) / 2 || 1, hy = (r[3] - r[1]) / 2 || 1;
  const map = (x, y) => { const p = F([x, y]), u = clamp((x - cx) / hx, -1, 1), v = clamp((y - cy) / hy, -1, 1); return [p[0], p[1], ((u * cs - v * sn) * LX + (u * sn + v * cs) * LY) * 0.9]; };
  const base = o.clear ? "" : pth(poly(P), M.iceD);
  return finish(P, base + cells(P, map, r, (o.size ?? 0.19) * (k < 360 ? 1.24 : 1), o), o);
}
// ---------- bending parts
export function spine(C, st = 6) { const S = C.length > 12 ? C : sample(C, st), L = [0]; for (let i = 1; i < S.length; i++) L.push(L[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1])); const len = L[L.length - 1] || 1;
  const at = (s) => { const v = clamp(s) * len; let i = 1; while (i < S.length - 1 && L[i] < v) i++; const u = (v - L[i - 1]) / ((L[i] - L[i - 1]) || 1), a = S[i - 1], b = S[i], p0 = S[Math.max(0, i - 2)], p1 = S[Math.min(S.length - 1, i + 1)], t0 = [b[0] - p0[0], b[1] - p0[1]], t1 = [p1[0] - a[0], p1[1] - a[1]], tx = lerp(t0[0], t1[0], u), ty = lerp(t0[1], t1[1], u), l = Math.hypot(tx, ty) || 1; return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), tx: tx / l, ty: ty / l, nx: ty / l, ny: -tx / l }; };
  return { at, len, S }; }
export function iceTube(C, w, o = {}) {
  o = { k: 100, seed: 1, ...o }; const k = o.k, Z = spine(C), len = o.len ?? Z.len / k, ch = o.chips ?? 0.1, st = o.step ?? 0.13, N = Math.max(3, Math.round(len / st)), A = [], B = [];
  for (let i = 0; i <= N; i++) { const s0 = i / N, s1 = clamp(s0 + (i && i < N ? (h2(o.seed, i) - 0.5) * 0.7 / N : 0)), s2 = clamp(s0 + (i && i < N ? (h2(o.seed + 3, i) - 0.5) * 0.7 / N : 0)), p = Z.at(s1), q = Z.at(s2), a = w(s1) * (1 + ch * 2 * (h2(o.seed + 5, i) - 0.45)), b = w(s2) * (1 + ch * 2 * (h2(o.seed + 6, i) - 0.45));
    if (i === N && o.tip) { const e = Z.at(1); A.push([e.x, e.y]); break; } A.push([p.x + p.nx * a, p.y + p.ny * a]); B.push([q.x - q.nx * b, q.y - q.ny * b]); }
  const P = [...A, ...B.reverse()], wr = o.wRef ?? w(0.4) / k, map = (x, y) => { const s = x / len; if (s < -0.12 || s > 1.12) return null; const p = Z.at(s), over = s < 0 ? s * Z.len : s > 1 ? (s - 1) * Z.len : 0, v = clamp(y / wr, -1.6, 1.6), h = w(clamp(s)) * 1.08 * (Math.abs(v) <= 1 ? Math.sin(v * Math.PI / 2) * 0.4 + v * 0.6 : v); return [p.x + p.nx * h + p.tx * over, p.y + p.ny * h + p.ty * over, clamp((p.nx * v * LX + p.ny * v * LY) * 1.1, -1, 1)]; };
  return { svg: finish(P, pth(poly(P), M.iceD) + cells(P, map, [0, -wr * 1.3, len, wr * 1.3], (o.size ?? 0.16) * (k < 360 ? 1.24 : 1), o), o), outline: P, d: poly(P), at: Z.at, len: Z.len };
}
export function shell(parts, o = {}) { const k = o.k ?? 100; parts = parts.filter(Boolean); return parts.map((p) => inkOf(p.d ?? p.outline, k, { w: lineW(k) * 1.9 })).join("") + parts.map((p) => p.svg).join(""); }

// ---------- icicles, snow
export function icicles(L, o = {}) {
  const k = o.k ?? 200; let body = "", dark = "", white = "", ln = "", wm = "", tip = ""; const lw = Math.max(1.6, lineW(k) * 0.55), warm = o.warm ?? 0;
  L.forEach((q, i) => { const sd = (o.seed ?? 1) + i * 3.1, a = (q.ang ?? 0) * D, F = (u, v) => [q.x + (Math.cos(a) * v - Math.sin(a) * u), q.y + (Math.sin(a) * v + Math.cos(a) * u)], l = q.len, w = q.w ?? l * 0.13, bend = (h2(sd, 5) - 0.5) * l * 0.06;
    const hw = [1, 0.7 + 0.16 * h2(sd, 1), 0.56, 0.4 + 0.12 * h2(sd, 2), 0.2, 0], us = [-0.03, 0.17, 0.36, 0.5, 0.78, 1], R = us.map((u, e) => F(u * l, w * hw[e] + bend * u * u)), B = us.map((u, e) => F(u * l, -w * hw[e] * (e === 2 ? 1.15 : 1) + bend * u * u));
    const P = [...R, ...B.slice(0, -1).reverse()], d = poly(P); body += d; ln += d; const D2 = [...R, ...us.slice(0, -1).map((u, e) => F(u * l, w * hw[e] * 0.25 + bend * u * u)).reverse()]; (warm > 0.4 ? (wm += poly(D2)) : (dark += poly(D2)));
    white += poly(us.slice(0, 5).map((u, e) => F(u * l + l * 0.02, -w * hw[e] * 0.55 + bend * u * u)), false); if (l > 0.1 * k) tip += poly([F(l * 0.45, w * 0.1), F(l * 0.53, -w * 0.18), F(l * 0.62, w * 0.12)], false); });
  return strk(ln, E.ink, lw * 2) + pth(body, warm > 0.4 ? mix(M.iceL, M.iceWL, warm * 0.6) : M.iceL) + pth(dark, M.iceD) + pth(wm, mix(M.iceD, M.iceWL, warm)) + strk(white, M.iceLL, Math.max(1.2, 0.007 * k), 0.95) + strk(tip, M.iceD, Math.max(1, 0.004 * k), 0.8);
}
export function rowOfIcicles(line, o = {}) { const Z = spine(line, 4), n = o.n ?? 6, [a, b] = o.len ?? [30, 90], sd = o.seed ?? 1, out = []; for (let i = 0; i < n; i++) { const u = clamp((i + 0.5 + (h2(sd, i) - 0.5) * 0.9) / n), p = Z.at(u), r = h2(sd + 2, i), l = lerp(a, b, r * r); out.push({ x: p.x, y: p.y - 2, len: l, w: o.w ?? Math.max(3, l * (0.1 + 0.05 * h2(sd, i, 4))), ang: (o.ang ?? 0) + (h2(sd, i, 7) - 0.5) * 7 }); } return out; }
export function snowCap(line, o = {}) {
  const k = o.k ?? 200, melt = o.melt ?? 0, h = (o.h ?? 0.1 * k) * (1 - 0.55 * melt), ov = o.over ?? h * 0.45, sd = o.seed ?? 1, Z = spine(line, 6), n = o.n ?? Math.max(5, Math.round(Z.len / (0.13 * k))), up = [], lo = [], in1 = [], lw = lineW(k);
  for (let i = 0; i <= n; i++) { const u = i / n, p = Z.at(u), e = Math.pow(Math.sin(Math.PI * clamp(u * 0.94 + 0.03)), 0.42), b = 0.78 + 0.5 * h2(sd, i); up.push([p.x + p.nx * h * e * b, p.y - Math.abs(p.ny) * h * e * b]); }
  const m2 = Math.round(n * 1.5); for (let i = 0; i <= m2; i++) { const u = i / m2, p = Z.at(u), e = Math.sin(Math.PI * u) ** 0.5, z = h2(sd + 4, i), b = z > 0.8 ? 1.9 : 0.25 + 0.95 * h2(sd + 2, i) ** 1.4; lo.push([p.x + (h2(sd + 3, i) - 0.5) * h * 0.25, p.y + ov * e * b * (1 + melt * (i % 2))]); if (z > 0.8 && i && i < m2) lo.push([p.x + 0.05 * k * (h2(sd, i, 6) > 0.5 ? 1 : -1) * 0.8 + 0.02 * k, p.y + ov * e * b * 0.72]); }
  lo.sort((a, b) => a[0] - b[0]); if (up[0][0] > up[n][0]) lo.reverse();
  const P = [...up, ...lo.slice().reverse()], d = path(P);   // soft: snow has no corners
  const sh = path([...lo.map((p, i) => [p[0], p[1] - h * (0.26 + 0.3 * h2(sd + 6, i))]), ...lo.slice().reverse().map((p) => [p[0], p[1] + h])]), rim = path([...up.map((p, i) => [p[0], p[1] - 4]), ...up.slice().reverse().map((p, i) => [p[0] - h * 0.02, p[1] + h * (0.13 + 0.16 * h2(sd + 8, i))])]);
  let dents = "", spark = ""; for (let i = 0; i < Math.round(n * 0.9); i++) { const u = 0.1 + 0.8 * h2(sd + 11, i), p = Z.at(u), v = h * (0.1 + 0.55 * h2(sd + 12, i)), r = h * (0.05 + 0.09 * h2(sd + 13, i)); const x = p.x + p.nx * v * 0.5, y = p.y - v * 0.75; if (i % 3) dents += `M${g1(x - r)} ${g1(y)}q${g1(r)} ${g1(r * 0.9)} ${g1(r * 2)} ${g1(-r * 0.2)}`; else spark += `M${g1(x - r * 0.5)} ${g1(y)}h${g1(r)}`; }
  const top = mix(M.snowL, "#ffffff", 0.85), bodyC = mix(mix(M.snowL, M.iceL, 0.35), "#ffffff", 0.5), shC = mix(M.snow, M.iceL, 0.55), w = o.warm ?? 0;
  return inkOf(d, k, { w: lw * 1.6 }) + pth(d, bodyC) + clipTo(d, pth(sh, w > 0.3 ? mix(shC, M.snowW, w * 0.8) : shC) + pth(rim, top) + strk(dents, shC, Math.max(1.4, 0.008 * k), 0.8) + strk(spark, "#ffffff", Math.max(2, 0.012 * k)) + strk(path(lo, false), w > 0.3 ? M.snowWL : mix(M.snowD, M.ice, 0.6), lw * 0.9, 0.7));
}

// ---------- the inside
export function hole(o) {
  const k = o.k ?? 300, sd = o.seed ?? 1, t = o.t ?? 0, tk = o.talk ?? 0, P = o.outline ?? Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, r = 0.88 + 0.24 * h2(sd, i); return [o.x + Math.cos(a) * o.rx * r, o.y + Math.sin(a) * o.ry * r]; });
  const b = bbox(P), c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], W = b[2] - b[0], H = b[3] - b[1], L = o.light ?? [c[0], c[1]], am = o.amber ?? 0; let wall = "", edge = "";
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, r0 = 0.62 + 0.12 * h2(sd + 20, i), f = (q, r) => [c[0] + Math.cos(q) * W * r * 0.62, c[1] + Math.sin(q) * H * r * 0.62]; wall += poly([f(a, 1.1), f(a + 0.34, 1.1), f(a + 0.3 * h2(sd, i, 3), r0), f(a - 0.1, r0 + 0.12)]); edge += poly([f(a, 1.05), f(a - 0.1, r0 + 0.12), f(a + 0.3 * h2(sd, i, 3), r0)], false); }
  let fl = "", fs = ""; const n = o.n ?? Math.round(16 + W * H / (k * k) * 60);
  for (let i = 0; i < n; i++) { const u = ((t * (0.22 + 0.2 * h2(sd + 30, i)) + h2(sd + 31, i)) % 1), a = h2(sd + 32, i) * TAU + u * 1.5, r = (1 - u) ** 0.8, sh = tk * 0.022 * k, x = L[0] + Math.cos(a) * W * 0.6 * r + sh * Math.sin(t * 71 + i * 2.1), y = L[1] + Math.sin(a) * H * 0.55 * r + sh * Math.cos(t * 83 + i * 3.7), q = 0.0095 * k * (0.35 + 0.8 * r) * (1 + 0.7 * tk * h2(i, 3)); const p = `M${g1(x - q)} ${g1(y)}l${g1(q)} ${g1(-q)} ${g1(q * 1.1)} ${g1(q * 0.8)} ${g1(-q * 0.7)} ${g1(q)}z`; if (r > 0.45) fs += p; else fl += p; }
  const r = o.r ?? 0.03 * k, star = (q, s) => poly(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU + 0.2, z = q * (0.86 + 0.26 * h2(s, i)); return [L[0] + Math.cos(a) * z, L[1] + Math.sin(a) * z]; }));
  const puls = 1 + 0.06 * Math.sin(t * 2.1) + 0.16 * tk;
  return pth(poly(P), M.gap) + clipTo(poly(P), pth(wall, am > 0 ? mix(M.iceDD, M.iceW, am) : M.iceDD, 0.3 + 0.3 * am) + strk(edge, am > 0 ? M.iceWL : M.iceD, Math.max(1.4, 0.007 * k), 0.4 + 0.3 * am) + pth(fs, M.iceL, 0.6) + ((o.lights ?? 1) ? pth(star(r * 4.4 * puls, 3), M.iceD, 0.17) + pth(star(r * 2.5 * puls, 5), M.iceL, 0.3) + pth(star(r * 1.05 * puls, 7), E.cold) : "") + pth(fl, E.cold, 0.95));
}
export function inhale(o) {
  const k = o.k ?? 300, t = o.t ?? 0, n = o.n ?? 10, F = o.from; let s = "", tr = "", fl = ""; for (let i = 0; i < n; i++) { const f = F[i % F.length], u = ((t * (0.35 + 0.18 * h2(i, 2)) + h2(i, 9)) % 1), e = u * u * (0.6 + 0.4 * u), a = [f[0] + (h2(i, 3) - 0.5) * 0.35 * k, f[1] + (h2(i, 4) - 0.5) * 0.35 * k], sw = (i % 2 ? 1 : -1) * 0.62 * k * (0.5 + h2(i, 5)), at = (e) => { const dx = o.to[0] - a[0], dy = o.to[1] - a[1], l = Math.hypot(dx, dy) || 1, b = Math.sin(Math.PI * e) * sw; return [a[0] + dx * e - dy / l * b, a[1] + dy * e + dx / l * b]; }, p = at(e), q = 0.0095 * k * (0.6 + 0.8 * h2(i, 6)) * (1 - 0.5 * e) * Math.min(1, u * 6); s += `M${g1(p[0] - q)} ${g1(p[1])}l${g1(q)} ${g1(-q)} ${g1(q)} ${g1(q)} ${g1(-q * 0.9)} ${g1(q * 0.8)}z`; if (e > 0.06) { const T = [0.2, 0.15, 0.1, 0.05, 0].map((v) => at(Math.max(0, e - v))); tr += path(T, false); fl += poly([T[1], T[2]], false); } }
  return strk(tr, E.cold, Math.max(1, 0.0045 * k), 0.28 * (o.a ?? 1)) + strk(fl, E.cold, Math.max(1.2, 0.007 * k), 0.6 * (o.a ?? 1)) + pth(s, "#ffffff", 0.95 * (o.a ?? 1));
}

// ---------- claw + arm
const LOBE = { T: { b: [0.13, -0.12], a: [-22, -74], c: [[30, 22, 12], [16, 14, 8]], l: [0.13, 0.1, 0.34], w: [0.066, 0.05, 0.034] }, 1: { b: [0.36, -0.1], a: [0, -16], c: [[14, 12, 8], [4, 6, 4]], l: [0.16, 0.12, 0.42], w: [0.066, 0.054, 0.036] }, 2: { b: [0.4, 0.015], a: [10, 8], c: [[-16, -12, -8], [-6, -8, -6]], l: [0.17, 0.13, 0.46], w: [0.07, 0.056, 0.038] }, 3: { b: [0.33, 0.12], a: [24, 33], c: [[-26, -20, -12], [-10, -12, -8]], l: [0.15, 0.12, 0.4], w: [0.064, 0.05, 0.034] } };
const PALM = [[-0.1, -0.085], [0.02, -0.115], [0.12, -0.18], [0.27, -0.185], [0.4, -0.13], [0.455, -0.03], [0.45, 0.075], [0.385, 0.165], [0.25, 0.185], [0.1, 0.145], [-0.1, 0.09]];
export function claw(o) {
  const k = o.k ?? 300, side = o.side ?? 1, op = clamp(o.open ?? 0.6), long = o.long ?? 1, sd = o.seed ?? 5, F = frame(o.x, o.y, o.ang ?? 0, k), S = (p) => F(p[0], p[1] * side), fan = o.view === "front" ? 1.25 : 1, sp = o.spread ?? 0, tips = [], par = (o.k ?? 300);
  const fing = (n, i) => { const L = LOBE[n], g = clamp(o.lobes?.[i] ?? o.grip ?? 0), a0 = lerp(L.a[0], L.a[1], op) * fan + sp * [-14, -8, 2, 12][i], C = [L.b]; let a = a0 + (n === "T" ? 26 : -4) * g, [x, y] = L.b; const cv = L.c[0].map((v, e) => lerp(v, L.c[1][e], op) + g * (n === "T" ? [34, 40, 26][e] : [-52, -62, -34][e]));
    const q = [L.b]; [[0.55, 0], [0.45, 0], [0.5, 1], [0.5, 1], [0.34, 2], [0.33, 2], [0.33, 2]].forEach(([f, e]) => { a += cv[e] * f; const l = L.l[e] * f * (e === 2 ? long * (1 - 0.25 * g) : 1); x += Math.cos(a * D) * l; y += Math.sin(a * D) * l; q.push([x, y]); });
    const root = [L.b[0] - Math.cos(a0 * D) * 0.09, L.b[1] - Math.sin(a0 * D) * 0.09], pts = [root, ...q].map(S), tl = L.l[0] + L.l[1] + L.l[2] * long + 0.09, s1 = (L.l[0] + L.l[1] + 0.09) / tl;
    const w = (s) => k * (s < s1 ? lerp(L.w[0], L.w[1], s / s1) * (1 + 0.1 * Math.sin(s / s1 * 9)) : L.w[2] * Math.pow(1 - (s - s1) / (1 - s1), 0.8) + 0.002) ; tips[i] = pts[pts.length - 1];
    const T = iceTube(pts, w, { k, seed: sd + i * 7, len: tl, step: 0.07, chips: 0.09, size: k < 360 ? 0.17 : 0.1, asp: 1.9, wRef: 0.055, tip: true, ink: 0, gap: 0, deepW: 0.45, bevel: 0.009, warm: o.warm, from: o.from, fine: o.fine, white: o.white ?? 1 }); const z = T.at, b1 = [z(s1 * 1.04), z(lerp(s1, 1, 0.4)), z(lerp(s1, 1, 0.75))].map((p) => [p.x - p.nx * w(0.8) * 0.2 * side, p.y - p.ny * w(0.8) * 0.2 * side]);
    const e = z(s1), ew = w(s1 - 0.02) * 0.98, ring = poly([[e.x + e.nx * ew, e.y + e.ny * ew], [e.x + e.tx * ew * 0.7, e.y + e.ty * ew * 0.7], [e.x - e.nx * ew, e.y - e.ny * ew]], false);
    return { ...T, svg: T.svg + strk(poly(b1, false), "#ffffff", 0.009 * k, 0.9) + strk(ring, M.iceLL, 0.011 * k, 0.9) + strk(ring, M.iceDD, 0.005 * k, 0.8) }; };
  const Pm = chip(PALM.map(S), { seed: sd, k, a: 0.01 }), palm = { outline: Pm, svg: facets(Pm, { k, seed: sd + 2, at: [o.x, o.y], ang: (o.ang ?? 0), size: k < 360 ? 0.2 : 0.15, asp: 1.7, ink: 0, gap: o.gap ?? 0.1, deepW: 0.8, warm: o.warm, from: o.from, fine: o.fine, white: 0.7 }) };
  const T = fing("T", 0), A = [fing("3", 3), fing("2", 2), fing("1", 1)], under = shell([T], { k }), over = shell([...A, palm], { k }), wr = [o.x, o.y];
  if (o.log !== false) logHand({ owner: o.owner ?? "thing.R", wrist: wr, tip: S([0.7, 0]), grip: S([0.5, -0.06]), pose: "open", big: true, headH: k, arm: !o.noArm });
  return { svg: over && shell([T, ...A, palm], { k }), under, over, parts: [T, ...A, palm], at: { wrist: wr, tips, palm: S([0.26, 0]) } };
}
export function strands(L, o = {}) { const k = o.k ?? 200; let a = "", b = ""; L.forEach((q, i) => { const sd = (o.seed ?? 1) + i, n = q.n ?? 5; for (let j = 0; j < n; j++) { const an = ((q.ang ?? 90) + (h2(sd, j) - 0.5) * (q.fan ?? 40)) * D, l = q.len * (0.55 + 0.6 * h2(sd + 3, j)), x = q.x + (h2(sd + 5, j) - 0.5) * (q.w ?? 0.08 * k), e = [x + Math.cos(an) * l, q.y + Math.sin(an) * l], w = 0.012 * k, z = poly([[x - w, q.y - 4], [x + w, q.y - 4], [(x + e[0]) / 2 + w * 1.1, (q.y + e[1]) / 2], e, [(x + e[0]) / 2 - w * 0.8, (q.y + e[1]) / 2]]); if (j % 3) a += z; else b += z; } }); return strk(a + b, E.ink, Math.max(2.4, lineW(k) * 0.8)) + pth(a, M.straw) + pth(b, M.strawD); }
export function arm(o) {
  const k = o.k ?? 300, A = o.from, wd = o.w ?? 0.13, sd = o.seed ?? 11, bend = o.bend ?? 1; let B = o.to, dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, l1 = o.l?.[0] * k || d * 0.54, l2 = o.l?.[1] * k || d * 0.54; if (d > (l1 + l2) * 0.985) { const f = (l1 + l2) * 0.985 / d; if (o.l) B = [A[0] + dx * f, A[1] + dy * f]; dx = B[0] - A[0]; dy = B[1] - A[1]; d = Math.hypot(dx, dy); }
  const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), a = Math.atan2(dy, dx) - bend * Math.acos(c), E1 = [A[0] + Math.cos(a) * l1, A[1] + Math.sin(a) * l1], dir = Math.atan2(B[1] - E1[1], B[0] - E1[0]) / D, L = (p, q, u, v = 0) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [p[0] + x * u - y / l * v, p[1] + y * u + x / l * v]; };
  const lit = { warm: o.warm, from: o.from2, fine: o.fine }, up = iceTube([A, L(A, E1, 0.35, -0.02 * k * bend), L(A, E1, 0.7, -0.015 * k * bend), L(A, E1, 1.06)], (s) => k * wd * (1.05 - 0.32 * s + 0.1 * Math.sin(s * 6)), { k, seed: sd, gap: o.gap ?? 0.3, ink: 0, size: 0.15, chips: 0.09, inside: o.inside, len: l1 / k, wRef: wd * 0.9, ...lit });
  const fo = iceTube([L(E1, B, -0.07), L(E1, B, 0.3, 0.012 * k * bend), L(E1, B, 0.7, 0.01 * k * bend), L(E1, B, 1.03)], (s) => k * wd * (0.86 - 0.36 * s + 0.12 * Math.sin(Math.min(1, s * 1.6) * 3)), { k, seed: sd + 1, gap: (o.gap ?? 0.3) * 0.8, ink: 0, size: 0.14, chips: 0.09, len: l2 / k, wRef: wd * 0.75, ...lit });
  const cl = o.claw === null ? null : claw({ x: B[0], y: B[1], ang: dir, k, seed: sd + 20, side: -bend, ...lit, ...(o.claw ?? {}), owner: o.owner, log: o.log });
  const low = (T, n, s0) => rowOfIcicles([0.15, 0.4, 0.65, 0.9].map((s) => { const p = T.at(s), w = k * wd * 0.62, sg = p.ny > 0 ? 1 : -1; return [p.x + p.nx * w * sg, p.y + p.ny * w * sg]; }), { n, len: [0.08 * k, 0.3 * k], seed: s0 });
  const topL = (T, a0, a1) => [0, 0.33, 0.66, 1].map((u) => { const p = T.at(lerp(a0, a1, u)), w = k * wd * 0.6, sg = p.ny < 0 ? 1 : -1; return [p.x + p.nx * w * sg, p.y + p.ny * w * sg]; }), flat = Math.abs(Math.sin(dir * D)) < 0.85;
  const lr = (P) => P[0][0] <= P[3][0] ? P : P.slice().reverse();
  const svg = icicles([...low(up, 3, sd), ...low(fo, 5, sd + 3)], { k, warm: o.warm }) + shell([up, fo, ...(cl ? cl.parts : [])], { k }) + ((o.snow ?? 1) && flat ? snowCap(lr(topL(fo, 0.06, 0.5)), { k, h: 0.07 * k, seed: sd }) : "") + ((o.straw ?? 1) ? strands([{ ...(({ x, y }) => ({ x, y }))(up.at(0.45)), len: 0.32 * k, n: 6, fan: 34 }], { k, seed: sd }) : "");
  if (o.log !== false) logArm({ owner: o.owner ?? "thing.R", shoulder: A, elbow: E1, wrist: B, k: 1, headH: k, sleeveW: 2 * wd * k, side: true, edge: !!o.edge });
  return { svg, outlines: [up.outline, fo.outline, ...(cl ? cl.parts.map((q) => q.outline) : [])], back: "", wrist: B, elbow: E1, dir, at: cl?.at ?? { wrist: B } , claw: cl };
}

// ---------- straw
export function straw(P, o = {}) {
  const LG = o.long ?? 1, k = o.k ?? 300, sd = o.seed ?? 3, T = o.tiers ?? 4, b = bbox(P), W = b[2] - b[0], H = b[3] - b[1], cx = (b[0] + b[2]) / 2, ic = o.ice ?? 1, dr = o.drain ?? 0, G = o.grips ?? [], R = Math.hypot(W, H) * 1.05 * dr, d0 = path(P); let s = "", quill = "", qk = "", drip = [];
  const dryAt = (x, y) => dr <= 0 ? 0 : dr >= 1 ? 1 : G.length ? clamp((R - Math.min(...G.map((g) => Math.hypot(g[0] - x, g[1] - y)))) / (0.25 * k)) : dr, spanAt = (y) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) { const x = p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]); lo = Math.min(lo, x); hi = Math.max(hi, x); } } return hi > lo ? [lo, hi] : null; };
  const st = (k < 330 ? 0.045 : 0.036) * k, lean = Math.tan(((o.dir ?? 90) - 90) * D);
  for (let j = T - 1; j >= 0; j--) {
    const y0 = b[1] + H * (j / T) * 0.93 - 0.02 * k, y1 = b[1] + H * ((j + 1) / T) * 0.93 + 0.04 * k, sp0 = spanAt(clamp(y0 + 0.02 * H, b[1] + 2, b[3] - 2)) ?? [cx - W * 0.2, cx + W * 0.2], sp1 = spanAt(clamp(y1 - 0.03 * H, b[1] + 2, b[3] - 2)) ?? sp0, n = Math.max(6, Math.round((sp1[1] - sp1[0]) / st)), E0 = [], lines = ["", "", ""], ice1 = [], ax = (u) => lerp(sp0[0], sp0[1], u);
    for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(sp1[0], sp1[1], u), out = (u - 0.5) * 2, l = (0.05 + 0.16 * h2(sd + j, i) ** (LG > 1 ? 1.7 : 1) * LG) * k, y = y1 - 0.03 * k * out * out, tx = x + out * l * 0.55 + (h2(sd + 40 + j, i) - 0.5) * 0.05 * k - l * lean, ty = y + l; E0.push([x - st * 0.45, y - 0.05 * k * h2(sd + 9, i, j)], [tx, ty]);
      const a = [ax(u), y0 + 0.02 * k], m = [lerp(a[0], tx, 0.5) + out * 0.03 * k, lerp(a[1], ty, 0.5)], q = i % 3; lines[q] += poly([[lerp(a[0], m[0], 0.25 * h2(i, j)), lerp(a[1], m[1], 0.4 * h2(i, j))], m, [lerp(m[0], tx, 0.92), lerp(m[1], ty, 0.92)]], false);
      const dry = dryAt(m[0], m[1]); if (ic * (1 - dry) > 0.4 && h2(sd + 60, i, j) < 0.42) { ice1.push([m, [tx, ty], i]); if (h2(sd + 61, i, j) < 0.3) drip.push({ x: tx, y: ty - 6, len: (0.06 + 0.13 * h2(sd + 62, i, j)) * k, w: 0.014 * k }); } }
    const O = [...E0, [sp0[1] + 0.02 * k, y0 - 0.02 * k], ...[0.75, 0.5, 0.25].map((u) => [ax(u), y0 - 0.03 * k]), [sp0[0] - 0.02 * k, y0 - 0.02 * k]], d = poly(O), dry = dryAt(cx, (y0 + y1) / 2), w = o.warm ?? 0, base = mix(mix(M.straw, M.iceD, 0.18 * ic * (1 - dry)), M.strawL, 0.25 * dry);
    s += inkOf(d, k, { w: lineW(k) * 1.5 }) + pth(d, base) + clipTo(d, pth(poly([[b[0] - 0.3 * k, y0 - 0.1 * k], [b[2] + 0.3 * k, y0 - 0.1 * k], ...Array.from({ length: 9 }, (_, i) => [lerp(b[2] + 0.1 * k, b[0] - 0.1 * k, i / 8), y0 + (i % 2 ? 0.11 : 0.05) * k + 0.04 * k * h2(sd, i, j)])]), M.strawDD, 0.72) + strk(lines[0], M.strawD, 0.013 * k, 0.9) + strk(lines[1], M.strawL, 0.0085 * k, 0.85) + strk(lines[2], M.strawDD, 0.006 * k, 0.75) + strk(ice1.map(([m, t]) => poly([m, t], false)).join(""), M.iceL, 0.017 * k, 0.75) + strk(ice1.map(([m, t]) => poly([[m[0] - 2, m[1]], [lerp(m[0], t[0], 0.8) - 2, lerp(m[1], t[1], 0.8)]], false)).join(""), M.iceLL, 0.006 * k, 0.95));
  }
  const nq = Math.round((o.quills ?? 0.6) * 22); for (let i = 0; i < nq; i++) { const y = b[1] + H * (0.06 + 0.78 * h2(sd + 80, i)), sp = spanAt(y); if (!sp) continue; const sg = i % 2 ? 1 : -1, x = sg > 0 ? sp[1] : sp[0], a = (-18 - 34 * h2(sd + 81, i) + 40 * (y - b[1]) / H) * D, l = (0.16 + 0.3 * h2(sd + 82, i)) * k, p = [x - sg * 0.1 * k, y + 0.05 * k], e = [x + sg * Math.cos(a) * l, y + Math.sin(a) * l], dry = dryAt(x, y); quill += poly([p, e], false); if (ic * (1 - dry) > 0.4) { const m = [lerp(p[0], e[0], 0.62), lerp(p[1], e[1], 0.62)]; qk += poly([m, e], false); if (i % 3 === 0) drip.push({ x: lerp(m[0], e[0], 0.7), y: lerp(m[1], e[1], 0.7), len: 0.09 * k * (0.5 + h2(i, 4)), w: 0.012 * k }); } }
  const Q = strk(quill, E.ink, 0.024 * k) + strk(quill, M.straw, 0.012 * k) + strk(qk, E.ink, 0.026 * k) + strk(qk, M.iceL, 0.015 * k) + strk(qk, "#ffffff", 0.006 * k, 0.9);
  return Q + s + (drip.length ? icicles(drip, { k, warm: o.warm, seed: sd }) : "");
}

// ---------- pieces, flakes, things
export function shard(x, y, r, a, sd, o = {}) { const n = 5 + Math.floor(h2(sd, 1) * 3), P = Array.from({ length: n }, (_, i) => { const q = a + i / n * TAU, z = r * (0.55 + 0.65 * h2(sd, i, 5)); return [x + Math.cos(q) * z * 1.15, y + Math.sin(q) * z * 0.85]; }), c = [x + r * 0.12, y + r * 0.1], C = cold(), t = Math.floor(sd * 7) % 3; return `<path d="${poly(P)}" fill="${C[3 - t]}" stroke="${E.ink}" stroke-width="${g1(Math.max(2, r * 0.09))}" stroke-linejoin="round"/>` + pth(poly([P[0], P[1], P[2], c]), C[4], 0.9) + pth(poly([P[n - 1], P[n - 2], c]), C[1], 0.7) + strk(poly([P[0], c, P[2]], false) + poly([c, P[n - 1]], false), M.iceLL, Math.max(1, r * 0.05)); }
export function burst(t, o) {
  if (t <= 0 || t > 1.4) return ""; const k = o.k ?? 300, R = o.r ?? k, sd = o.seed ?? 1, g = o.g ?? 1500, cone = (o.cone ?? 360) * D, dir = (o.dir ?? -90) * D; let s = "", sn = "", puff = "";
  const nP = 9, pu = ease(t / 0.5), fade = clamp(1.3 - t * 1.9); if (fade > 0) for (let i = 0; i < nP; i++) { const a = dir + (i / (nP - 1) - 0.5) * Math.min(cone, TAU * 0.9), r = R * 0.55 * pu * (0.6 + 0.6 * h2(sd, i)), q = R * (0.1 + 0.13 * h2(sd + 1, i)) * (0.5 + pu) * fade; puff += path(Array.from({ length: 7 }, (_, e) => { const b = e / 7 * TAU, z = q * (0.75 + 0.45 * h2(sd + 2, i, e)); return [o.x + Math.cos(a) * r + Math.cos(b) * z, o.y + Math.sin(a) * r + Math.sin(b) * z * 0.8]; })); }
  const n = o.n ?? 14; for (let i = 0; i < n; i++) { const a = dir + (h2(sd + 3, i) - 0.5) * cone, v = R * (1.2 + 1.9 * h2(sd + 4, i)), x = o.x + Math.cos(a) * v * t * (1 - 0.3 * t), y = o.y + Math.sin(a) * v * t * (1 - 0.3 * t) + g * t * t / 2, r = k * (0.03 + 0.07 * h2(sd + 5, i) ** 2) * clamp(3.4 - t * 2.6); if (r > 1) s += shard(x, y, r, i + t * 9 * (h2(sd, i) - 0.5), sd + i * 0.37); }
  for (let i = 0; i < n * 4; i++) { const a = dir + (h2(sd + 6, i) - 0.5) * cone, v = R * (0.7 + 2.6 * h2(sd + 7, i)), x = o.x + Math.cos(a) * v * t * (1 - 0.4 * t), y = o.y + Math.sin(a) * v * t * (1 - 0.4 * t) + g * 0.6 * t * t / 2, q = k * 0.013 * (0.5 + h2(i, 8)) * clamp(2.6 - t * 2); if (q > 0.6) sn += `M${g1(x - q)} ${g1(y)}l${g1(q)} ${g1(-q)} ${g1(q)} ${g1(q)} ${g1(-q)} ${g1(q)}z`; }
  return pth(puff, mix(M.snowL, "#ffffff", 0.4), 0.8 * fade) + s + pth(sn, "#ffffff");
}
export function landed(svg, u, o) {
  const gu = o.gust ?? 0; if (u >= 1 && gu <= 0) return svg; if (u <= 0 && gu <= 0) return ""; if (gu >= 1) return ""; const [x0, y0, x1, y1] = o.box, c = o.cell ?? 60, sd = o.seed ?? 40, id = BT.uid("l"); let d = "", fl = "", ed = "", sh = "";
  for (let j = Math.floor(y0 / c); j <= y1 / c; j++) for (let i = Math.floor(x0 / c); i <= x1 / c; i++) { const q = cell(i, j, sd), m = [q.c[0] * c, q.c[1] * c]; let v; if (gu > 0) { const st = (m[0] - x0) / (x1 - x0) * 0.55 + 0.2 * q.r[0]; v = 1 - clamp((gu - st) / 0.16); if (v < 1) { const e = clamp((gu - st) / 0.4); if (e > 0 && e < 1 && q.r[1] > 0.45) { const X = m[0] + 900 * e * e + 60 * e, Y = m[1] - 130 * e + 50 * Math.sin(e * 5 + i), r = c * 0.3 * (1 - e) * (0.4 + q.r[2]); if (inside(o, m)) (q.r[3] > 0.6 ? (sh += poly([[X - r, Y], [X, Y - r * 0.8], [X + r * 1.3, Y], [X, Y + r * 0.7]])) : (fl += poly([[X - r * 1.8, Y + 1], [X, Y - r * 0.45], [X + r * 0.7, Y], [X, Y + r * 0.45]]))); } } } else v = clamp((u - q.r[0] * 0.8) / 0.2);
    if (v <= 0) continue; const P = v >= 1 ? q.P.map((p) => [m[0] + (p[0] * c - m[0]) * 1.04, m[1] + (p[1] * c - m[1]) * 1.04]) : q.P.map((p) => [m[0] + (p[0] * c - m[0]) * v, m[1] + (p[1] * c - m[1]) * v]); d += poly(P); if (v < 1 && inside(o, m)) ed += poly(P); }
  if (!d) return pth(sh, M.iceL) + pth(fl, "#ffffff"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${svg}${pth(ed, M.iceLL, 0.55)}${strk(ed, "#ffffff", c * 0.07, 0.95)}</g>` + pth(sh, M.iceL) + pth(fl, "#ffffff", 0.95);
}
const inside = (o, m) => !o.outline || o.outline.some((P) => inPoly(m, P));
export function item(name, o) {
  const k = o.k ?? 300, F = frame(o.x, o.y, o.ang ?? 0, k, o.flip ? -1 : 1), P = (L) => L.map((p) => F(p)), lw = Math.max(1.8, lineW(k) * 0.55); const sh = (L, f, soft = 1) => { const d = soft ? path(P(L)) : poly(P(L)); return `<path d="${d}" fill="${f}" stroke="${E.ink}" stroke-width="${g1(lw)}" stroke-linejoin="round"/>`; }, ln = (L, c, w) => strk(path(P(L), false), c, w * k);
  if (name === "mitten") return sh([[-0.07, -0.1], [0.06, -0.11], [0.085, 0.0], [0.08, 0.09], [0.03, 0.14], [-0.045, 0.13], [-0.08, 0.05]], M.jacket) + sh([[0.07, -0.03], [0.125, -0.06], [0.155, -0.02], [0.12, 0.045], [0.08, 0.06]], M.jacket) + sh([[-0.085, -0.13], [0.07, -0.145], [0.08, -0.085], [-0.08, -0.07]], M.jacketL) + ln([[-0.05, 0.02], [-0.03, 0.08], [0.0, 0.1]], M.jacketD, 0.014) + ln([[-0.04, -0.13], [-0.038, -0.08]], M.jacketD, 0.008) + ln([[0.02, -0.135], [0.022, -0.085]], M.jacketD, 0.008);
  if (name === "sandal") return sh([[-0.07, -0.17], [0.0, -0.21], [0.07, -0.17], [0.08, 0.0], [0.065, 0.17], [0, 0.2], [-0.065, 0.17], [-0.08, 0.0]], M.sandal) + [-0.14, -0.08, -0.02, 0.04, 0.1, 0.15].map((y) => ln([[-0.06, y], [0, y + 0.012], [0.06, y]], M.strawD, 0.007)).join("") + ln([[0, -0.12], [-0.05, -0.02], [-0.07, 0.05]], M.jacketD, 0.026) + ln([[0, -0.12], [0.05, -0.02], [0.07, 0.05]], M.jacketD, 0.026) + ln([[0, -0.15], [0, -0.11]], M.jacketD, 0.026);
  if (name === "leaf") return sh([[0, -0.14], [0.03, -0.07], [0.1, -0.1], [0.08, -0.03], [0.14, 0.0], [0.07, 0.03], [0.07, 0.09], [0.012, 0.05], [0, 0.07], [-0.012, 0.05], [-0.07, 0.09], [-0.07, 0.03], [-0.14, 0.0], [-0.08, -0.03], [-0.1, -0.1], [-0.03, -0.07]], M.leaf, 0) + ln([[0, -0.1], [0, 0.03], [0.02, 0.14]], M.leafD, 0.01) + ln([[0, 0.02], [0.08, -0.05]], M.leafD, 0.006) + ln([[0, 0.02], [-0.08, -0.05]], M.leafD, 0.006);
  if (name === "comb") return sh([[-0.1, -0.03], [0, -0.07], [0.1, -0.03], [0.1, 0.01], [-0.1, 0.01]], M.jacketD) + [-0.08, -0.05, -0.02, 0.01, 0.04, 0.07].map((x) => ln([[x, 0.01], [x, 0.07]], M.jacketD, 0.013)).join("");
  if (name === "bell") return sh([[-0.05, 0], [0, -0.055], [0.05, 0], [0, 0.055]], M.brass) + ln([[-0.04, 0.012], [0, 0.022], [0.04, 0.012]], M.brassD, 0.01);
  const sd = o.seed ?? 2; let s = "", hi = ""; for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.018, l = (o.len ?? 0.7) * (0.65 + 0.4 * h2(sd, i)), q = (h2(sd + 3, i) - 0.5) * 0.12; const p = path(P([[x, 0], [x + q * 0.6, l * 0.35], [x - q * 0.5, l * 0.7], [x + q, l]]), false); s += p; if (i % 3 === 1) hi += p; } return strk(s, M.hairI, 0.022 * k) + strk(hi, M.sheen, 0.005 * k, 0.8);
}

// ---------- the frozen faces. Typed from the front, 1 = the mask's height (top rim -.5, chin .5); F(x, y, dz) turns them round the face's own bulge.
export const KIND = {
  man: { w: 0.33, outline: [[-0.1, -0.47], [-0.055, -0.37, 1], [-0.01, -0.45], [0.03, -0.5], [0.13, -0.46], [0.24, -0.41], [0.31, -0.29], [0.325, -0.12], [0.335, 0.0], [0.29, 0.06], [0.315, 0.13], [0.275, 0.24], [0.2, 0.38], [0.11, 0.475], [0.02, 0.5], [-0.08, 0.485], [-0.17, 0.4], [-0.245, 0.27], [-0.29, 0.12], [-0.325, 0.02], [-0.33, -0.13], [-0.305, -0.27], [-0.28, -0.39], [-0.22, -0.43], [-0.16, -0.4]],
    eye: { x: 0.15, y: -0.105, w: 0.088, h: 0.05, tilt: 8 }, brow: [[0.045, -0.215], [0.1, -0.205], [0.17, -0.18], [0.255, -0.15]], bw: 0.026, nose: { l: 0.13, w: 0.065 }, mouth: [[-0.115, 0.29], [-0.05, 0.225], [0.0, 0.232], [0.055, 0.222], [0.115, 0.275], [0.1, 0.32], [0.045, 0.335], [-0.03, 0.345], [-0.095, 0.33]] },
  woman: { w: 0.325, outline: [[-0.12, -0.44], [0.0, -0.47], [0.06, -0.5], [0.16, -0.47], [0.26, -0.39], [0.325, -0.27], [0.315, -0.17], [0.34, -0.08], [0.335, 0.05], [0.285, 0.1], [0.32, 0.16], [0.3, 0.27], [0.23, 0.38], [0.13, 0.46], [0.03, 0.49], [-0.07, 0.485], [-0.17, 0.43], [-0.26, 0.32], [-0.31, 0.18], [-0.325, 0.02], [-0.33, -0.14], [-0.31, -0.28], [-0.24, -0.39]],
    eye: { x: 0.145, y: -0.07, w: 0.08, h: 0.045, tilt: 12 }, brow: [[0.05, -0.185], [0.1, -0.18], [0.17, -0.15], [0.24, -0.115]], bw: 0.018, nose: { l: 0.13, w: 0.075 }, mouth: [[-0.1, 0.3], [-0.045, 0.245], [0.0, 0.25], [0.05, 0.243], [0.1, 0.295], [0.085, 0.33], [0.03, 0.342], [-0.03, 0.345], [-0.08, 0.335]] },
  girl: { w: 0.36, outline: [[-0.16, -0.46], [-0.05, -0.49], [0.07, -0.5], [0.19, -0.45], [0.29, -0.36], [0.35, -0.23], [0.365, -0.07], [0.36, 0.08], [0.33, 0.2], [0.26, 0.32], [0.17, 0.42], [0.06, 0.485], [-0.03, 0.49], [-0.13, 0.45], [-0.19, 0.4], [-0.21, 0.33, 1], [-0.27, 0.31], [-0.335, 0.18], [-0.36, 0.05], [-0.355, -0.1], [-0.345, -0.25], [-0.27, -0.38]],
    eye: { x: 0.165, y: -0.01, w: 0.095, h: 0.068, tilt: 6 }, brow: [[0.06, -0.135], [0.11, -0.14], [0.18, -0.115], [0.25, -0.08]], bw: 0.02, nose: { l: 0.09, w: 0.045 }, mouth: [[-0.07, 0.275], [-0.03, 0.225], [0.0, 0.23], [0.03, 0.224], [0.07, 0.27], [0.06, 0.31], [0.02, 0.33], [-0.02, 0.332], [-0.055, 0.315]] },
};
export function mask(kind, o) {
  const K = o.own ?? KIND[kind], k = o.k ?? 400, yaw = clamp(o.yaw ?? 0, -72, 72), cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), R = frame(o.x, o.y, o.roll ?? 0, k), det = o.detail ?? 1, lw = Math.max(2.6, Math.min(8.5, 0.0145 * k)), W = K.w, wm = o.warm ?? 0, wc = (c, q = 1) => wm > 0 ? mix(c, M.iceWL, clamp(wm * q)) : c;
  const F = (x, y, dz = 0) => { const q = clamp(1 - (x / W) ** 2 * 0.86 - (y / 0.62) ** 2 * 0.45), z = 0.27 * Math.sqrt(q) + dz; return R(x * cy + (z - 0.13) * sy, y); }, P = (L) => L.map((p) => { const q = F(p[0], p[1], p[3] ?? 0); return p[2] ? [q[0], q[1], 1] : q; }), pa = (L) => path(P(L)), li = (L, c, w, op = 1) => strk(path(P(L), false), c, w * k, op);
  const tl = (L, w, c, op = 1) => { const S = sample(P(L), 4), N = S.length, A = [], B = []; S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = w * k / 2 * Math.max(0.12, Math.sin(Math.PI * clamp(0.1 + 0.86 * i / (N - 1))) ** 0.7); A.push([p[0] + (b[1] - a[1]) / l * h, p[1] - (b[0] - a[0]) / l * h]); B.push([p[0] - (b[1] - a[1]) / l * h, p[1] + (b[0] - a[0]) / l * h]); }); return pth(poly([...A, ...B.reverse()]), c, op); };
  const out = chip(P(K.outline), { seed: kind.length * 3 + 1, k, a: 0.004 }), d = poly(out), th = [-sy * 0.055 * k + 0.012 * k, 0.016 * k], line = mix(M.maskDD, E.ink, 0.6), blk = M.gap;
  let s = "";
  // planes: the shadow side, the hollows, the lit forehead and cheeks (flat, straight-cut: it is ice)
  const sg = 1; s += pth(d, wc(M.mask, 0.3));
  s += pth(poly(P([[0.02, -0.52], [0.36, -0.44], [0.4, 0.1], [0.3, 0.3], [0.14, 0.52], [0.05, 0.5], [0.12, 0.3], [0.2, 0.16], [0.17, 0.02], [0.24, -0.14], [0.14, -0.3]])), M.maskD, 0.6);
  s += pth(poly(P([[-0.33, 0.04], [-0.24, 0.07], [-0.15, 0.24], [-0.14, 0.42], [-0.24, 0.34]])), M.maskD, 0.55) + pth(poly(P([[-0.28, -0.36], [-0.12, -0.42], [0.02, -0.36], [0.07, -0.28], [-0.05, -0.24], [-0.23, -0.27]])), wc(M.maskL, 0.4), 0.85) + pth(poly(P([[-0.25, 0.0], [-0.12, 0.03], [-0.085, 0.13], [-0.15, 0.19], [-0.22, 0.12]])), wc(M.maskL, 0.6), 0.9) + pth(poly(P([[0.1, 0.05], [0.2, 0.02], [0.23, 0.09], [0.16, 0.17]])), M.maskL, 0.75) + pth(poly(P([[-0.09, 0.4], [0.03, 0.385], [0.07, 0.44], [0.0, 0.475], [-0.07, 0.455]])), wc(M.maskL, 0.8), 0.8);
  // facets of the plate: a few long straight cuts + white hairlines
  const SD = kind === "man" ? 1 : kind === "woman" ? 2 : kind === "girl" ? 3 : 4; let cut = "", hr = ""; if (det > 0.3) for (let i = 0; i < 9; i++) { const a = [(h2(SD, i) - 0.5) * 0.66, (h2(SD + 5, i) - 0.5) * 0.95], b = [a[0] + (h2(SD + 6, i) - 0.3) * 0.2, a[1] + 0.1 + 0.16 * h2(SD + 7, i)], c = [b[0] + (h2(SD + 8, i) - 0.6) * 0.16, b[1] + 0.05]; cut += poly(P([a, b, c]), false); if (i % 2) hr += poly(P([b, [b[0] + 0.07, b[1] - 0.03], [b[0] + 0.1, b[1] + 0.03]]), false); }
  s += strk(cut, M.maskL, 0.006 * k, 0.9) + strk(cut, M.maskDD, 0.0025 * k, 0.5, ` transform="translate(${g1(0.005 * k)} 0)"`) + strk(hr, "#ffffff", 0.0035 * k, 0.8);
  s += pth(poly(P([[-0.2, -0.33], [-0.16, -0.36], [-0.07, -0.08], [-0.1, -0.06]])) + poly(P([[0.2, 0.2], [0.23, 0.18], [0.14, 0.42], [0.11, 0.43]])), M.iceLL, 0.3);
  const e = K.eye, at = {}; const Ey = (sd) => { const c = Math.cos(e.tilt * D), q = Math.sin(e.tilt * D), L = [[-1, 0.3], [-0.72, -0.45], [-0.1, -1], [0.6, -0.72], [1, 0.22], [0.62, 0.78], [0, 0.98], [-0.62, 0.8]]; return L.map(([a, b]) => { const x = a * e.w, y = b * e.h; return [sd * (e.x + x * c - y * q), e.y + x * q + y * c]; }); };
  // nose first, then the deep sockets
  const n = K.nose, ny = e.y + 0.06 + n.l, nt = F(0.0, ny - 0.012, 0.1), nb = F(0, e.y - 0.01, 0.02);
  s += pth(poly([F(0.012, e.y - 0.05, 0.01), nb, F(0.012, e.y + n.l * 0.6, 0.075), nt, F(0.03, ny + 0.018, 0.05), F(n.w * 1.05, ny + 0.01, 0.0), F(n.w * 0.95, ny - 0.04, 0.0), F(0.055, e.y + 0.05, 0.0)]), M.maskD, 0.95) + pth(poly([F(-0.012, e.y - 0.03, 0.02), F(0.006, e.y, 0.03), F(0.008, e.y + n.l * 0.6, 0.08), nt, F(-0.022, ny - 0.03, 0.07)]), wc(M.iceLL, 0.5), 0.95);
  s += tl([[-n.w, ny - 0.035, 0, 0], [-n.w * 1.12, ny + 0.0, 0, 0.0], [-n.w * 0.6, ny + 0.022, 0, 0.03], [0, ny + 0.012, 0, 0.09], [n.w * 0.6, ny + 0.022, 0, 0.03], [n.w * 1.12, ny + 0.0, 0, 0], [n.w, ny - 0.035]], 0.013, line) + pth(pa([[-n.w * 0.72, ny + 0.012, 0, 0.02], [-n.w * 0.35, ny + 0.0, 0, 0.06], [-n.w * 0.2, ny + 0.014, 0, 0.06]]) + pa([[n.w * 0.72, ny + 0.012, 0, 0.02], [n.w * 0.35, ny + 0.0, 0, 0.06], [n.w * 0.2, ny + 0.014, 0, 0.06]]), blk, 0.9);
  for (const sd of [-1, 1]) {
    const E0 = Ey(sd), big = E0.map(([x, y]) => [sd * (e.x + (sd * x - e.x) * 1.42), e.y - 0.006 + (y - e.y) * 1.62]), eo = pa(E0), c = F(sd * e.x, e.y); at[sd < 0 ? "eyeL" : "eyeR"] = c;
    s += pth(pa(big), M.maskDD, 0.62) + pth(pa(E0.map(([x, y]) => [x + 0.004, y + 0.012])), wc(M.maskL, 0.9)) + pth(eo, blk);
    const ev = clamp(o.eyes ?? 0); let ball = ""; if (ev > 0.01) { const rx = e.w * 1.02 * k * (0.35 + 0.65 * cy), ry = e.w * 0.98 * k, lk = o.look ?? [0, 0], rise = (1 - ease(ev * 1.7)) * e.h * 2.4 * k, roll = (1 - ease((ev - 0.35) / 0.65)) * e.h * 1.9 * k, bx = c[0], by = c[1] + rise + 0.01 * k, ix = bx + lk[0] * e.w * 0.42 * k * cy, iy = by - roll + lk[1] * e.h * 0.4 * k, r = e.h * 0.8 * k, el = (x, y, a, b, f) => `<ellipse cx="${g1(x)}" cy="${g1(y)}" rx="${g1(a)}" ry="${g1(b)}" fill="${f}"/>`;
      ball = el(bx, by, rx, ry, mix(E.eyeW, M.maskD, 0.2)) + strk(`M${g1(bx - rx)} ${g1(by)}q${g1(rx * 0.35)} ${g1(-ry * 0.1)} ${g1(rx * 0.5)} ${g1(ry * 0.08)}M${g1(bx + rx * 0.95)} ${g1(by + ry * 0.12)}q${g1(-rx * 0.3)} ${g1(-ry * 0.16)} ${g1(-rx * 0.45)} ${g1(ry * 0.02)}`, "#b0626a", 0.0045 * k, 0.7) + el(ix, iy, r * 0.94 * (0.6 + 0.4 * cy), r, E.ink) + el(ix, iy + r * 0.08, r * 0.72 * (0.6 + 0.4 * cy), r * 0.78, E.iris) + el(ix, iy, r * 0.36, r * 0.4, "#05050d") + el(ix - r * 0.32, iy - r * 0.36, r * 0.2, r * 0.22, "#ffffff"); ball += pth(pa(E0.map(([x, y]) => [x, y - e.h * 1.35])), E.ink, 0.55); }
    s += clipTo(eo, ball || pth(pa(E0.map(([x, y]) => [x + sd * 0.012, y + e.h * 1.3])), M.maskDD, 0.35)) + strk(eo, line, 0.011 * k) + tl(E0.slice(0, 5), 0.02, E.ink);
    // lids and bags, frozen lashes, frozen tears that hang from the rim
    s += tl([[sd * (e.x - e.w * 0.9), e.y + e.h * 1.15], [sd * e.x, e.y + e.h * 1.75], [sd * (e.x + e.w * 0.95), e.y + e.h * 1.1]], 0.008, line, 0.75) + tl([[sd * (e.x - e.w * 0.95), e.y - e.h * 0.9], [sd * e.x, e.y - e.h * 1.65], [sd * (e.x + e.w * 1.1), e.y - e.h * 0.55]], 0.008, line, 0.7);
    if (det > 0.5) { let la = ""; for (let i = 0; i < 7; i++) { const u = i / 6, a = E0[Math.min(4, Math.floor(u * 4))], b = E0[Math.min(4, Math.floor(u * 4) + 1)], f = u * 4 % 1, x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), l = 0.02 + 0.012 * h2(SD, i), dx = sd * (u - 0.35) * 0.03; la += poly([F(x - 0.005, y), F(x + 0.006, y), F(x + dx, y - l)]); } s += pth(la, "#ffffff", 0.95, ` stroke="${M.maskDD}" stroke-width="${g1(0.0025 * k)}"`); }
    if ((o.tears ?? 1) && det > 0.2) { const q = [], x0 = sd * (e.x + (kind === "man" ? -0.02 : 0.01)), tr2 = [[x0, e.y + e.h * 0.9], [x0 + sd * 0.012, e.y + 0.14], [x0 - sd * 0.004, e.y + 0.24]]; s += tl(tr2, 0.02, wc(M.iceLL, 0.6), 0.9) + tl(tr2.map(([x, y]) => [x + 0.009, y]), 0.004, M.maskDD, 0.6); [[-0.35, 0.05], [0.05, 0.085], [0.42, 0.045]].forEach(([u, l], i) => { const p = F(sd * (e.x + u * e.w), e.y + e.h * (0.93 - 0.12 * Math.abs(u))); q.push({ x: p[0], y: p[1], len: l * k * (0.8 + 0.5 * h2(SD, i, sd)), w: 0.008 * k }); }); s += icicles(q, { k: k * 0.55, warm: wm, seed: SD }); }
    const B = K.brow.map(([x, y]) => [sd * x, y]); s += pth(poly(P([...B.map(([x, y]) => [x, y + 0.012]), [sd * (e.x + 0.1), e.y - e.h * 1.3], [sd * 0.06, e.y - e.h * 1.2]])), M.maskD, 0.7) + tl(B, K.bw * 1.7, M.iceLL, 0.9) + tl(B, K.bw, line);
  }
  // mouth: open, dead, black; threads of ice hang across it
  const mo = pa(K.mouth), mc = F(0, 0.29), up = K.mouth.slice(0, 5), lo = K.mouth.slice(4).concat([K.mouth[0]]); at.mouth = mc; at.chin = F(0, 0.5); at.crown = F(0, -0.48);
  s += pth(pa(K.mouth.map(([x, y]) => [x * 1.16, 0.285 + (y - 0.285) * 1.36])), M.maskD, 0.9) + pth(mo, blk) + clipTo(mo, pth(pa(lo.map(([x, y]) => [x, y - 0.02]).concat([[0, 0.4]])), M.maskDD, 0.8)) + strk(mo, line, 0.011 * k) + tl(up, 0.018, E.ink) + tl(lo.slice(1, 5).map(([x, y]) => [x * 0.9, y + 0.022]), 0.012, wc(M.maskL, 0.9)) + tl([[-0.045, K.mouth[7][1] + 0.05], [0, K.mouth[7][1] + 0.058], [0.05, K.mouth[7][1] + 0.05]], 0.01, line, 0.7);
  if (det > 0.5) { const q = [SD % 2 ? -0.42 : 0.38].map((u, i) => { const x = u * Math.abs(K.mouth[0][0]), p = F(x, 0.243 + Math.abs(u) * 0.022, 0.0); return { x: p[0], y: p[1], len: 0.1 * k, w: 0.0042 * k, ang: 0 }; }); s += icicles(q, { k: k * 0.5, seed: SD + 4, warm: wm }); }
  // the person
  if (kind === "man") { s += [[-0.315, 0.11], [-0.29, 0.1], [-0.265, 0.09]].map(([y, a], i) => tl([[-a - 0.03, y + 0.012], [-0.03, y - 0.004 + i * 0.004], [0.03, y + 0.004], [a + 0.04, y + 0.016]], 0.007, line, 0.75)).join("") + tl([[-0.085, 0.13], [-0.135, 0.2], [-0.15, 0.29]], 0.012, line, 0.85) + tl([[0.085, 0.13], [0.135, 0.2], [0.15, 0.29]], 0.012, line, 0.85) + tl([[-0.25, 0.08], [-0.2, 0.17], [-0.19, 0.27]], 0.02, M.maskDD, 0.6) + tl([[0.26, 0.06], [0.215, 0.17], [0.2, 0.29]], 0.022, M.maskDD, 0.7);
    if (det > 0.5) { let st = ""; for (let i = 0; i < 46; i++) { const a = (h2(i, 71) - 0.5) * 2, x = a * 0.17, y = 0.36 + 0.11 * h2(i, 72) - Math.abs(a) * 0.05; if (Math.abs(x) < 0.12 && y < 0.36) continue; st += poly(P([[x, y], [x + 0.004, y + 0.013]]), false); } for (let i = 0; i < 14; i++) { const x = (h2(i, 75) - 0.5) * 0.15; st += poly(P([[x, 0.195 + 0.012 * h2(i, 76)], [x + 0.002, 0.21 + 0.01 * h2(i, 76)]]), false); } s += strk(st, line, 0.004 * k, 0.6); } }
  if (kind === "woman") { const H = [[0.0, -0.4], [-0.1, -0.36], [-0.2, -0.26], [-0.27, -0.12], [-0.3, 0.02], [-0.4, 0.02], [-0.4, -0.55], [0.4, -0.55], [0.4, 0.02], [0.315, 0.0], [0.275, -0.13], [0.2, -0.27], [0.1, -0.36]]; s += pth(pa(H), M.maskL) + clipTo(pa(H), pth(pa([[0.02, -0.55], [0.4, -0.55], [0.4, 0.1], [0.28, 0.0], [0.24, -0.2], [0.1, -0.38]]), M.maskD, 0.55)); for (const sd of [-1, 1]) s += [[0.02, -0.46, 0.18, -0.4, 0.31, -0.2], [0.015, -0.43, 0.15, -0.36, 0.285, -0.12], [0.05, -0.48, 0.22, -0.42, 0.33, -0.25], [0.02, -0.41, 0.12, -0.34, 0.24, -0.2], [0.06, -0.38, 0.17, -0.29, 0.29, -0.05]].map((c, i) => tl([[sd * c[0], c[1]], [sd * c[2], c[3]], [sd * c[4], c[5]]], i % 2 ? 0.012 : 0.008, i % 2 ? M.maskD : line, 0.85)).join(""); s += tl([[0, -0.49], [0.004, -0.43], [0, -0.395]], 0.012, line) + li(H.slice(8).concat(H.slice(0, 5)), line, 0.009);
    s += [[-0.33, 0.075], [-0.3, 0.06]].map(([y, a]) => tl([[-a - 0.03, y + 0.02], [0, y], [a + 0.03, y + 0.02]], 0.006, line, 0.7)).join(""); for (const sd of [-1, 1]) s += tl([[sd * 0.085, 0.13], [sd * 0.14, 0.2], [sd * 0.155, 0.32]], 0.014, line, 0.9) + tl([[sd * 0.1, 0.33], [sd * 0.125, 0.37], [sd * 0.12, 0.42]], 0.009, line, 0.8) + tl([[sd * 0.09, 0.035], [sd * 0.15, 0.065], [sd * 0.23, 0.03]], 0.008, line, 0.75) + [[0.25, -0.1, 0.3, -0.13], [0.255, -0.075, 0.31, -0.08], [0.25, -0.05, 0.3, -0.03]].map((c) => tl([[sd * c[0], c[1]], [sd * (c[0] + c[2]) / 2, (c[1] + c[3]) / 2 - 0.004], [sd * c[2], c[3]]], 0.006, line, 0.7)).join("") + tl([[sd * 0.22, 0.1], [sd * 0.24, 0.18], [sd * 0.21, 0.26]], 0.008, line, 0.6); s += [-0.05, -0.02, 0.015, 0.045].map((x) => tl([[x, 0.205], [x * 1.1, 0.222], [x * 1.12, 0.238]], 0.005, line, 0.7)).join(""); }
  if (kind === "girl") { const H = [[-0.45, -0.6], [0.45, -0.6], [0.42, 0.1], [0.345, 0.16], [0.315, -0.02], [0.285, -0.16], [0.21, -0.175, 1], [0.185, -0.21, 1], [0.12, -0.17, 1], [0.05, -0.185, 1], [0.03, -0.225, 1], [-0.03, -0.175, 1], [-0.1, -0.19, 1], [-0.12, -0.23, 1], [-0.18, -0.175, 1], [-0.28, -0.165, 1], [-0.31, -0.02], [-0.345, 0.14], [-0.43, 0.1]]; const hd = pa(H); s += pth(hd, M.maskD) + clipTo(hd, pth(pa([[-0.4, -0.55], [0.1, -0.56], [0.03, -0.35], [-0.2, -0.32], [-0.35, -0.2]]), wc(M.mask, 0.4)) + [-0.33, -0.27, -0.21, -0.15, -0.08, -0.02, 0.05, 0.11, 0.17, 0.23, 0.29, 0.34].map((x, i) => tl([[x * 0.35, -0.52], [x * 0.85, -0.36], [x, -0.14]], i % 3 ? 0.008 : 0.016, i % 3 ? line : M.maskL, 0.85)).join("")) + strk(path(P(H.slice(3, 18)), false), line, 0.012 * k) + strk(path(P(H.slice(5, 17).map((p) => [p[0], p[1] + 0.012, p[2]])), false), M.iceLL, 0.006 * k, 0.8) + tl([[-0.24, 0.13], [-0.19, 0.155], [-0.15, 0.14]], 0.006, line, 0.4); }
  if (K.hair) s += K.hair(F, { P, pa, tl, li, line, k, at });
  if ((o.crack ?? 0) > 0.01) { const C0 = [[0.02, -0.52], [0.045, -0.4], [0.0, -0.3], [0.05, -0.17], [0.02, -0.05], [0.07, 0.06], [0.035, 0.17], [0.085, 0.27], [0.04, 0.38], [0.07, 0.53]], u = ease(o.crack) * (C0.length - 1), i = Math.floor(u), L = C0.slice(0, i + 1); if (i < C0.length - 1) L.push([lerp(C0[i][0], C0[i + 1][0], u - i), lerp(C0[i][1], C0[i + 1][1], u - i)]); if (L.length > 1) { const wv = 0.012 + 0.022 * o.crack, br = L.filter((_, q) => q % 2 === 1).map(([x, y], q) => poly(P([[x, y], [x + (q % 2 ? -0.09 : 0.08), y + 0.04], [x + (q % 2 ? -0.12 : 0.15), y + 0.1]]), false)).join(""), J = [...L.map(([x, y], q) => [x - wv * (q === L.length - 1 ? 0.1 : 0.5 + 0.3 * (q % 2)), y]), ...L.slice().reverse().map(([x, y], q) => [x + wv * (q ? 0.5 + 0.3 * (q % 2) : 0.1), y])]; s += strk(br, "#ffffff", 0.009 * k) + strk(br, E.ink, 0.004 * k) + pth(poly(P(J)), blk, 1, ` stroke="#ffffff" stroke-width="${g1(0.009 * k)}" stroke-linejoin="round"`); } }
  // the rim: broken, thick, white
  s += strk(d, M.maskDD, 0.05 * k, 0.35) + strk(d, wm > 0.25 ? mix("#ffffff", M.iceWL, wm) : "#ffffff", 0.018 * k + lw * 0.6);
  const edge = shift(out, th[0], th[1]);
  const back = inkOf(edge, k, { w: lw * 1.5 }) + pth(poly(edge), wc(M.maskD, 0.7)) + strk(poly(edge), wc(M.iceL, 0.8), 0.006 * k);
  return { back, svg: back + pth(d, M.mask) + clipTo(d, s) + inkOf(d, k, { w: lw }), at, outline: out, F };
}
