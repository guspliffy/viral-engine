// The wife who never eats: HER HAIR, plus the small drawing kit of the wife. W1, 22 Dec 2026. DESIGN.md section 2; wife-sheet + key-I1/I4/I6 are the truth.
// ============================== USAGE ==============================
//   import * as W from "./folklore/cast/two-mouths.mjs";   TM.mood(...) first. All points are screen px, k = px per hh, t = seconds. Everything is a pure function of its arguments.
// strand(pts, t, o) -> svg   one broad twisted ribbon of hair. pts = 3-7 points [x, y], root first, or what a verb below returns, or a FUNCTION (t) => pts: then the root moves first and the tip o.lag s later (default 8 f).
//   o: k (needed), w root width hh (.42), tip (.12), seed, amp flow size (1), hold: true = the tip stays exactly on the last point (verbs set it themselves), len 0..1 = only this much of the path is out yet (growing, reaching),
//      burn 0..1 (from the tip inward: orange rim, ash thread that curls and falls, smoke), closed: true = ink over the root end too (loose root), dim: true (far away: no thin lines)
// Verbs, each returns pts for strand():
//   hang({ root, k, len hh, lean hh, curl -1..1 })                 falls and ends in a soft hook
//   search({ root, to, k, t, lift 0..1, pat 0..1 })                the end rises over `to`, sways, tastes the air; pat 1 = the pad lies on `to`
//   hold({ root, at, k, via, side 1|-1 })                          tip exactly on `at` (drop under 4 px); via = one point in between
//   press({ root, at, k, u 0..1, from: deg })                      comes from the side `from`, bends flat on `at`; u 0 a hand away, 1 pressed
//   slide({ root, at, k, side })                                   hooks round an edge at `at` (door, box); move `at` with the door
//   scoop({ root, at, k, u 0..1 })                                 0 above, .5 deep in at `at`, 1 lifted out with a full hook
//   along(path)                                                    your own points, unchanged
// wrap({ root, box: { x, y, w, h, rot }, k, t, u 0..1, turns 1.5, w, pitch px, via, from: pts of the search() before it = no jump at u 0 }) -> { back, front, tip }   winds round the thing: draw back, the thing, front. h = the thickness it goes round, w = the length, rot = the axis (0 lying fish, -90 post).
// pour({ path: pts, k, t, u 0..1, n 8, thick 4, spread hh }) -> svg    a flood of hair along a path (door, slope)      fan({ root, k, t, u 0..1, n 9, r hh }) -> svg   all the hair rises behind her (shot 18B)
// Rule: never a whip, never a snake head, never more than 4 working strands in one picture.
// Kit (used by the mouth and the body): path(pts, closed) smooth curve, [x, y, 1] = corner; sample; even; brush(pts, widths, colour) = tapered stroke.
// Weight: one strand 3-5 KB.
// ===================================================================
import * as TM from "../../legend-tm-look.mjs";
const { M, E, lerp, clamp, hash } = TM;
export const TAU = Math.PI * 2, D2R = Math.PI / 180;
const r1 = (v) => Math.round(v * 10) / 10;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
export const mid = (a, b, u = .5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const lwOf = (k) => Math.max(3.5, .026 * k);

// ---- curves
function ctrl(pts, closed) {   // bezier segments [p0, c1, c2, p1]; tangents along the chord of the neighbours, handles a third of the segment
  const N = pts.length, S = [], T = pts.map((p, i) => { if (p[2]) return null; const a = pts[closed ? (i - 1 + N) % N : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % N : Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; });
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = pts[i], q = pts[(i + 1) % N], d = Math.hypot(q[0] - p[0], q[1] - p[1]) * .36, tp = T[i], tq = T[(i + 1) % N], l = d / .36 || 1, ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l;
    S.push([p, tp ? [p[0] + tp[0] * d, p[1] + tp[1] * d] : [p[0] + ux * d, p[1] + uy * d], tq ? [q[0] - tq[0] * d, q[1] - tq[1] * d] : [q[0] - ux * d, q[1] - uy * d], q]);
  }
  return S;
}
export function path(pts, closed = true) {
  const S = ctrl(pts, closed); let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  for (const [, a, b, q] of S) d += `C${r1(a[0])},${r1(a[1])} ${r1(b[0])},${r1(b[1])} ${r1(q[0])},${r1(q[1])}`;
  return d + (closed ? "Z" : "");
}
export function sample(pts, per = 8, closed = false) {
  const out = []; for (const [p, a, b, q] of ctrl(pts, closed)) for (let i = 0; i < per; i++) { const u = i / per, v = 1 - u, c = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; out.push([c[0] * p[0] + c[1] * a[0] + c[2] * b[0] + c[3] * q[0], c[0] * p[1] + c[1] * a[1] + c[2] * b[1] + c[3] * q[1]]); }
  if (!closed) out.push(pts[pts.length - 1].slice(0, 2)); return out;
}
export function even(poly, N) {   // N points at equal distance along a polyline (extra columns are carried along)
  const L = [0]; for (let i = 1; i < poly.length; i++) L.push(L[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
  const T = L[L.length - 1], out = []; let j = 0;
  for (let i = 0; i < N; i++) { const s = T * i / (N - 1); while (j < poly.length - 2 && L[j + 1] < s) j++; const u = (s - L[j]) / ((L[j + 1] - L[j]) || 1); out.push(poly[j].map((v, c) => lerp(v, poly[j + 1][c], u))); }
  out.len = T; return out;
}
export const at1 = (a, u) => { const i = clamp(u) * (a.length - 1), j = Math.min(a.length - 2, Math.floor(i)); return a.length < 2 ? a[0] : lerp(a[j], a[j + 1], i - j); };
export function brush(pts, ws, col, op = 1) {
  const c = pts.length > 7 ? pts : sample(pts, 3), N = c.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = Math.max(.2, at1(ws, i / (N - 1)) / 2); A.push([c[i][0] - dy / l * h, c[i][1] + dx / l * h]); B.push([c[i][0] + dy / l * h, c[i][1] - dx / l * h]); }
  return `<path d="${path(A.concat(B.reverse()))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
export const fill = (pts, col, op = 1) => `<path d="${path(pts)}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
export const line = (pts, w, col = E.ink, closed = false) => `<path d="${path(pts, closed)}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const shape = (pts, col, w, ink = E.ink) => `<path d="${path(pts)}" fill="${col}" stroke="${ink}" stroke-width="${r1(w)}" stroke-linejoin="round"/>`;

// ---- the ribbon
function geom(c, width) {   // centre points + width(u) -> at(u, v) with v -1..1 across; the inner side never folds over itself
  const N = c.length, nrm = [], hs = [], cap = [];
  for (let i = 0; i < N; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; nrm.push([-dy / l, dx / l]); hs.push(width(i / (N - 1)) / 2); }
  for (let i = 0; i < N; i++) { const a = nrm[Math.max(0, i - 1)], b = nrm[Math.min(N - 1, i + 1)], p = c[Math.max(0, i - 1)], q = c[Math.min(N - 1, i + 1)], turn = a[0] * b[1] - a[1] * b[0], kap = turn / (Math.hypot(q[0] - p[0], q[1] - p[1]) || 1); cap.push(kap); }
  const at = (u, v) => { const x = clamp(u) * (N - 1), i = Math.min(N - 2, Math.floor(x)), f = x - i, h = lerp(hs[i], hs[i + 1], f), kp = lerp(cap[i], cap[i + 1], f), nx = lerp(nrm[i][0], nrm[i + 1][0], f), ny = lerp(nrm[i][1], nrm[i + 1][1], f), lim = kp * v > 0 ? Math.min(h, .9 / Math.abs(kp)) : h; return [lerp(c[i][0], c[i + 1][0], f) + nx * v * lim, lerp(c[i][1], c[i + 1][1], f) + ny * v * lim]; };
  return { at, c, N };
}
// facets: long leaf-shaped lights that cross from one edge to the other (the twist of the sheet)
function facets(G, len, W, o, a = 0, b = 1) {
  const step = o.step ?? 2.5 * W, L = o.long ?? 4.9 * W, n = Math.ceil(len / step) + 1, dir = o.dir ?? (hash(o.seed ?? 1, 7) > .5 ? 1 : -1); let s = "";
  for (let j = -1; j < n; j++) {
    const s0 = (j * step + (hash(o.seed ?? 1, j + 3) - .5) * .5 * step) / len + (o.shift ?? 0), s1 = s0 + L * (.85 + .3 * hash(o.seed ?? 1, j + 11)) / len, lo = Math.max(a, s0, o.from ?? 0), hi = Math.min(b, s1);
    if (hi - lo < .04) continue;
    const A = [], B = [], K = Math.max(4, Math.min(8, Math.round((hi - lo) * len / W * 1.6)));
    for (let i = 0; i <= K; i++) { const u = lerp(lo, hi, i / K), q = (u - s0) / (s1 - s0), v = dir * lerp(-.98, .98, .5 * q + .5 * ease(q)), h = .43 * Math.pow(Math.sin(Math.PI * clamp(q, .001, .999)), .75) * (o.fat ?? 1); A.push(G.at(u, clamp(v - h, -.84, .84))); B.push(G.at(u, clamp(v + h, -.84, .84))); }
    s += fill(A.concat(B.reverse()), o.col ?? M.sheen);
  }
  return s;
}
const PROF = (root, tip) => (u) => (tip + (root - tip) * Math.pow(1 - u, .62)) * (u > .86 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - .86) / .14, 2))) * .85 + .15 : 1);
function flow(c, t, o, k) {   // the running wave; 0 at the root, 0 at a held tip
  const N = c.length, amp = .075 * k * (o.amp ?? 1), ph = hash(o.seed ?? 1, 2) * TAU, waves = clamp((c.len ?? 3 * k) / (3.4 * k), .5, 2.2);
  return c.map((p, i) => { const u = i / (N - 1), a = c[Math.max(0, i - 1)], b = c[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, e = o.hold ? Math.sin(Math.PI * Math.min(1, u * 1.02)) * .8 : Math.pow(u, 1.15) * 1.25, d = amp * Math.max(0, e) * Math.sin(TAU * (t / 2.6 - waves * u) + ph); return [p[0] - dy / l * d, p[1] + dx / l * d, ...p.slice(2)]; });
}
const cutPoly = (c, len, N) => { const M0 = Math.max(2, Math.ceil(len * (c.length - 1)) + 1), x = len * (c.length - 1), i = Math.min(c.length - 2, Math.floor(x)); const a = c.slice(0, i + 1); a.push(c[i].map((v, j) => lerp(v, c[i + 1][j], x - i))); return even(a, N ?? M0); };
export function strand(pts, t, o = {}) {
  const k = o.k ?? 200, lag = o.lag ?? 8 / 30, hold = o.hold ?? (typeof pts === "function" ? pts(t).hold : pts.hold);
  let P = pts;
  if (typeof pts === "function") { const now = pts(t), n = now.length; P = now.map((p, j) => { const u = j / (n - 1), back = hold ? lag * Math.sin(Math.PI * u) : lag * u; return back ? pts(t - back)[j] : p; }); }
  const raw = sample(P, 10), N0 = Math.max(14, Math.min(34, Math.round(even(raw, 2).len / (.17 * k)))); let c = flow(even(raw, N0), t, { ...o, hold }, k);
  c = even(c, N0); if (o.len != null && o.len < 1) { if (o.len <= .02) return ""; c = cutPoly(c, o.len, Math.max(8, Math.round(N0 * o.len))); }
  const W = (o.w ?? .42) * k, tip = Math.min(W, (o.tip ?? .12) * k), len = c.len, b = clamp(o.burn ?? 0), width = o.width ? (u) => o.width(u) * k : PROF(W, tip);
  if (b > 0) return burning(c, t, o, k, W, width, b, len);
  return ribbon(c, width, len, W, k, o);
}
function ribbon(c, width, len, W, k, o, blunt = false) {
  const G = geom(c, width), N = c.length, L = [], R = [], lw = Math.min(lwOf(k), Math.max(2.2, W * .13));
  for (let i = 0; i < N; i++) { const u = i / (N - 1); L.push(G.at(u, 1)); R.push(G.at(u, -1)); }
  const tipP = blunt ? [] : [[c[N - 1][0] + (c[N - 1][0] - c[N - 2][0]) * .2, c[N - 1][1] + (c[N - 1][1] - c[N - 2][1]) * .2]], ring = [...L, ...tipP, ...R.slice().reverse()]; ring[0] = [...ring[0], 1]; ring[ring.length - 1] = [...ring[ring.length - 1], 1];
  const d = path(ring, true), e = o.closed ? d : path(ring, false);
  return `<path d="${d}" fill="${M.hair}"/>` + facets(G, len, W, { from: o.closed ? 0 : .06, ...o }) + `<path d="${e}" fill="none" stroke="${E.ink}" stroke-width="${r1(lw)}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
function burning(c, t, o, k, W, width, b, len) {
  const cut = 1 - .5 * ease(b), N = Math.max(8, Math.round(c.length * cut)), kept = cutPoly(c, cut, N), nar = (u) => width(u * cut) * (1 - .5 * ss(.72, 1, u) * clamp(b * 8)), e = kept[N - 1], p = kept[N - 2], dx = e[0] - p[0], dy = e[1] - p[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, wE = Math.max(.1 * k, nar(1)), sd = o.seed ?? 1;
  let s = "";
  // the ash: what the hair was, now a thin grey thread that curls, sinks and lets go
  const drop = Math.pow(clamp((b - .45) / .55), 2) * 2.6 * k, LA = clamp(b * 1.5) * Math.min(1.7 * k, .5 * len), th = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12, sag = u * u * LA * .75, w = Math.sin(u * 9 + t * 3 + sd) * .085 * k * (.4 + u); th.push([e[0] + ux * LA * u * .62 - uy * w, e[1] + uy * LA * u * .62 + ux * w + sag + drop * (.35 + .65 * u)]); }
  const fade = 1 - .55 * clamp((b - .7) / .3);
  s += brush(th, [.1 * k, .13 * k, .07 * k, .11 * k, .05 * k, .02 * k], E.ink, fade) + brush(th, [.055 * k, .085 * k, .035 * k, .07 * k, .025 * k, .01 * k], E.ash, fade);
  for (let i = 0; i < 4; i++) { const u = clamp(b * 1.3 - .2 - i * .12); if (u <= 0) continue; const x = e[0] + (hash(sd, i) - .5) * 1.1 * k + Math.sin(t * 4 + i) * .06 * k, y = e[1] + (.1 + u * u * 2.6) * k, a = t * 2 + i * 2; s += brush([[x - .1 * k * Math.cos(a), y - .05 * k], [x + .03 * k, y + .05 * k], [x + .1 * k * Math.cos(a), y - .03 * k]], [.01 * k, .035 * k, .01 * k], i % 2 ? E.ash : E.ashD, .9 * (1 - u * .7)); }
  s += ribbon(kept, nar, len * cut, W, k, o, true);
  // the burning rim: ragged, orange with a pale core, eats inward
  const heat = b < .92 ? 1 : 1 - (b - .92) / .08, rag = (q, d0, z, d = d0 + .13 * k * (d0 > 0 ? 1 - q * q : .5 * (1 - q * q))) => [e[0] - uy * q * wE * .56 + ux * (d + (hash(sd + z, Math.round(q * 9)) - .5) * .09 * k + .025 * k * Math.sin(t * 17 + q * 5 + z)), e[1] + ux * q * wE * .56 + uy * (d + (hash(sd + z, Math.round(q * 9)) - .5) * .09 * k)];
  const Q = [-1.08, -.6, -.2, .25, .62, 1.08], band = (d0, d1, z) => [...Q.map((q) => rag(q, d1, z)), ...Q.slice().reverse().map((q) => rag(q * .96, d0, z + 4))];
  s += TM.lightBlobs ? `<circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="${r1(.42 * k)}" fill="${E.halo}" opacity="${r1(.18 * heat * 10) / 10}"/>` : "";
  s += fill(band(-.12 * k, .03 * k, 1), E.ink) + (heat > 0 ? fill(band(-.1 * k, .06 * k, 2), E.halo, heat) + fill(band(-.045 * k, .055 * k, 3), E.burn, heat) + fill(band(-.005 * k, .035 * k, 5), E.flameCore, .9 * heat) : "");
  // smoke
  for (let i = 0; i < 2; i++) { const q = (t * .55 + i * .5) % 1, x = e[0] + (i - .5) * .12 * k, y = e[1] - .1 * k - q * .9 * k; s += brush([[x, y + .4 * k], [x + .09 * k * Math.sin(t * 2 + i), y + .2 * k], [x - .08 * k * Math.sin(t * 2 + i + 1), y], [x + .06 * k, y - .22 * k]], [.02 * k, .1 * k, .08 * k, .01 * k], M.smoke, r1(.45 * Math.sin(Math.PI * q) * Math.min(1, b * 5) * 100) / 100); }
  return s;
}

// ---- verbs
const held = (p) => { p.hold = true; return p; };
const sideOf = (a, b, s, d) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l * d * s, dx / l * d * s]; };
export const along = (p) => p;
export function hang({ root: r, k, len = 3, lean = 0, curl = .6 }) { const L = len * k, x = lean * k, c = curl * k; return [r, [r[0] + x * .25 - c * .12, r[1] + L * .3], [r[0] + x * .65 + c * .16, r[1] + L * .62], [r[0] + x - c * .05, r[1] + L * .86], [r[0] + x + c * .3, r[1] + L * .98], [r[0] + x + c * .62, r[1] + L * .9]]; }
export function search({ root: r, to, k, t = 0, lift = 1, pat = 0, arch = .5 }) {
  const s = Math.sign(to[0] - r[0]) || 1, n = sideOf(r, to, s > 0 ? -1 : 1, arch * k), sw = Math.sin(t * 2.3) * .12 * k * lift * (1 - pat), up = lerp(.62 * lift, .02, ease(pat)) * k, m1 = mid(r, to, .38), m2 = mid(r, to, .72);
  return [r, [m1[0] + n[0], m1[1] + n[1]], [m2[0] + n[0] * .5, m2[1] + n[1] * .5 + .12 * k], [to[0] - s * .34 * k, to[1] - lerp(.05, .3, ease(pat)) * k], [to[0] + s * .02 * k + sw * .6, to[1] - lerp(.32, .16, ease(pat)) * lift * k], [to[0] + s * lerp(-.12, .16, ease(pat)) * k + sw, to[1] - up]];
}
export function hold({ root: r, at, k, via, side = 1 }) { const n = sideOf(r, at, side, .45 * k), v = via ?? [mid(r, at, .5)[0] + n[0], mid(r, at, .5)[1] + n[1]]; return held([r, mid(r, v, .55), v, [lerp(v[0], at[0], .7) + n[0] * .1, lerp(v[1], at[1], .7) + n[1] * .1], at]); }
export function press({ root: r, at, k, u = 1, from = -90 }) { const a = from * D2R, d = lerp(.55, .0, ease(u)) * k, f = [Math.cos(a), Math.sin(a)], g = [-f[1], f[0]], e = [at[0] + f[0] * d, at[1] + f[1] * d], b = .22 * k * ease(u); const m = [e[0] + f[0] * .85 * k + g[0] * .1 * k, e[1] + f[1] * .85 * k + g[1] * .1 * k], q = mid(r, m, .5), n = sideOf(r, m, 1, .3 * k); return held([r, [q[0] + n[0], q[1] + n[1]], m, [e[0] + f[0] * .34 * k - g[0] * b, e[1] + f[1] * .34 * k - g[1] * b], [e[0] + f[0] * .08 * k - g[0] * b * .7, e[1] + f[1] * .08 * k - g[1] * b * .7], [e[0] + g[0] * b * .5, e[1] + g[1] * b * .5]]); }
export function slide({ root: r, at, k, side = 1 }) { const s = side, m = mid(r, at, .5), n = sideOf(r, at, 1, .25 * k); return held([r, [m[0] + n[0], m[1] + n[1] - .1 * k], [at[0] - s * .5 * k, at[1] - .22 * k], [at[0] - s * .06 * k, at[1] - .2 * k], [at[0] + s * .1 * k, at[1] - .02 * k], [at[0] + s * .0 * k, at[1] + .16 * k]]); }
export function scoop({ root: r, at, k, u = 0 }) { const s = Math.sign(at[0] - r[0]) || 1, d = Math.sin(Math.PI * clamp(u * 1.15)), out = ss(.55, 1, u), tip = [at[0] + s * lerp(-.1, .1, u) * k, at[1] + lerp(-.5, .2, d) * k - out * .25 * k], top = Math.min(r[1], at[1]) - (.75 + .2 * out) * k; return [r, [lerp(r[0], at[0], .3), lerp(r[1], top, .75)], [lerp(r[0], at[0], .68), top], [at[0] - s * .04 * k, lerp(top, tip[1], .55)], [tip[0] - s * .02 * k, tip[1] - .06 * k + out * .1 * k], [tip[0] + s * (.03 + .27 * out) * k, tip[1] + out * .12 * k], [tip[0] + s * (.05 + .5 * out) * k, tip[1] - out * .12 * k]]; }
export function wrap({ root, box, k, t = 0, u = 1, turns = 1.5, w = .3, pitch, via, tip = .1, seed = 3, amp = .4, start = 0, from, ...o }) {
  const a = (box.rot ?? 0) * D2R, A = [Math.cos(a), Math.sin(a)], P = [-A[1], A[0]], wp = w * k, pt = pitch ?? wp * 1.05, ry = box.h / 2 + .1 * wp, rx = pitch ? Math.min(.32 * wp, .4 * pitch / TAU) : .32 * wp + .1 * box.h, coil = [], n = Math.ceil(turns * 14);
  for (let i = 0; i <= n; i++) { const f = start * D2R + TAU * turns * i / n, ax = pt * turns * (i / n - .5) + rx * Math.sin(f), py = -ry * Math.cos(f); coil.push([box.x + A[0] * ax + P[0] * py, box.y + A[1] * ax + P[1] * py, Math.sin(f)]); }
  const s = coil[0], v = via ?? [lerp(root[0], s[0], .55) - A[0] * .5 * k, lerp(root[1], s[1], .55) - A[1] * .5 * k], pre = [s[0] - A[0] * rx * 1.5 - P[0] * .16 * ry, s[1] - A[1] * rx * 1.5 - P[1] * .16 * ry], ap = sample([root, v, pre, s.slice(0, 2)], 8).slice(0, -1).map((p) => [...p, 1]);
  const tail = 1, all = [...ap, ...coil], len = (q) => even(q, 2).len, la = len(ap), lt = len(all), show = clamp(lerp(.9 * la / lt, 1, ease(u)) * tail), N = Math.max(24, Math.min(64, Math.round(lt / (.1 * k))));
  let c = even(all, N); c = flow(c, t, { amp: amp * .5, seed, hold: true }, k).map((p, i) => { const q = clamp(1 - Math.max(0, i / N * lt - la * .8) / (.3 * la + 1)); return [lerp(c[i][0], p[0], q), lerp(c[i][1], p[1], q), c[i][2]]; });
  c = cutPoly(even(c, N), show, Math.max(12, Math.round(N * show)));
  if (from && u < .3) { const L0 = c.len, f0 = flow(even(sample(from, 10), c.length), t, { seed, amp: 1 }, k), q = ease(u / .3); c = c.map((p, i) => [lerp(f0[i][0], p[0], q), lerp(f0[i][1], p[1], q), lerp(1, p[2], q > .98 ? 1 : 0)]); c.len = L0; }
  const width = PROF(wp, tip * k), G = geom(c, width), Nn = c.length, L = c.len, W = wp, lw = Math.min(lwOf(k), Math.max(2.2, W * .13)), cl = (i) => c[i][2] >= -.02; let back = "", front = "", i = 0;
  while (i < Nn - 1) { let j = i; const f = cl(i + 1); while (j < Nn - 1 && cl(j + 1) === f) j++; const u0 = i / (Nn - 1), u1 = j / (Nn - 1), end = j === Nn - 1, Lp = [], Rp = []; for (let q = i; q <= j; q++) { Lp.push(G.at(q / (Nn - 1), 1)); Rp.push(G.at(q / (Nn - 1), -1)); } const T = end ? [c[Nn - 1].slice(0, 2)] : [], d = path([...Lp, ...T, ...Rp.slice().reverse()].map((p, z, all2) => (z === 0 || z === all2.length - 1 || (!end && (z === Lp.length - 1 || z === Lp.length)) ? [...p, 1] : p))); const inkd = end ? path([...Lp, ...T, ...Rp.slice().reverse()], false) : path(Lp, false) + path(Rp, false); const svg = `<path d="${d}" fill="${M.hair}" stroke="${M.hair}" stroke-width="1"/>` + facets(G, L, W, { seed, from: .05, ...o }, u0, u1) + `<path d="${inkd}" fill="none" stroke="${E.ink}" stroke-width="${r1(lw)}" stroke-linejoin="round" stroke-linecap="butt"/>`; if (f) front += svg; else back += svg; i = j; }
  return { back, front, tip: c[Nn - 1].slice(0, 2) };
}
export function pour({ path: P, k, t, u = 1, n = 8, thick = 4, spread = .8, seed = 5 }) {
  let s = ""; const one = (i, w, sp) => { const o = (hash(seed, i) - .5) * 2 * sp * k, q = clamp(u * 1.25 - hash(seed, i + 31) * .25), pts = P.map((p, j) => { const v = j / (P.length - 1), a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)], m = sideOf(a, b, 1, 1); const d = o * Math.min(1, .15 + v * 1.4) + Math.sin(i * 2.1 + j * 1.9) * .22 * k * v; return [p[0] + m[0] * d, p[1] + m[1] * d]; }); return strand(pts, t, { k, w, tip: w * .25, seed: seed + i, len: q, amp: 1.6 }); };
  for (let i = 0; i < n; i++) s += one(i + 10, .1 + .06 * hash(seed, i), spread * 1.25);
  for (let i = 0; i < thick; i++) s += one(i, .34, spread * .8); return s;
}
export function fan({ root: r, k, t, u = 1, n = 9, r: R = 2.3, w = .4, open = 150 }) {
  const e = ease(u); let s = ""; const order = [...Array(n).keys()].sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
  for (const i of order) { const q = i / (n - 1) * 2 - 1, late = clamp(e * 1.3 - Math.abs(q) * .3), a = (-90 + q * open / 2 * lerp(.3, 1, late)) * D2R, L = R * k * lerp(.35, 1, late) * (.86 + .28 * hash(i, 4)), sx = q >= 0 ? 1 : -1, d = [Math.cos(a), Math.sin(a)], g = [-d[1] * sx, d[0] * sx], P = (l, b) => [r[0] + d[0] * L * l + g[0] * b * k, r[1] + d[1] * L * l + g[1] * b * k + (1 - late) * l * l * 1.2 * k]; s += strand([[r[0] + q * .22 * k, r[1] + .1 * k], P(.35, -.12), P(.68, -.1), P(.92, .1), P(1, .42), P(.9, .66)], t, { k, w, tip: .08, seed: 40 + i, amp: 1.2 }); }
  return s;
}
