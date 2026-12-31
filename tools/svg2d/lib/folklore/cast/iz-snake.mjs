// Izanami: THE LIGHTNING SNAKE, and the small curve kit of her figure. A2, 22 Dec 2026. izanami-sheet + key-I4 are the truth: a facetted blue body with a pale core, a small calm serpent head, two white diamond eyes.
// ============================== USAGE ==============================
//   import { snake, eight, snakePath } from "./folklore/cast/iz-snake.mjs";   IZ.mood(...) first. Pure function of its numbers.
//   snake(st) -> { back, front, at: { head: [x, y], ang } }      draw back + front together, or something between them (a hole's rim, a sleeve edge: see split)
//     path   [[x, y], ...] 2-9 points, root first (px): the way it takes. The head runs along it, the body follows in the same track; what is not out yet stays hidden at the root
//     coil   [x, y, r]  instead of path: asleep, curled up, head on top (r = outer radius px)
//     out    0..1 how far the head is along the path (0 = nothing to see, 1 = at the end)
//     len    body length px (default the path's length): shorter than the path = the tail leaves the root and follows (crawl)
//     w      body width px (24 at k 200; the head is 1.6 w wide)       fade 0..1 (1)
//     wake   0..1 slow pulse -> alive (sway, brighter core)            eyes 0..1 (default wake): two shut lines -> two white diamonds
//     into   true: at the END of the path it slips into something (a sleeve) head first; out 0..1 then runs until the tail is gone
//     look   [x, y] | null: the head turns toward that point (at most 65 deg)      t, seed (always another seed per snake)
//     smooth true: round loops with a few lightning kinks that travel with the body, thick at the neck, thin at the tail; where the path crosses itself the later part lies over the earlier one (the sleeper in her eye: a pile of loose loops)
//     headK  the head bigger than its neck asks for (1)
//     split  0..1 of the path: the part before it comes back in `back`, the part after it in `front`
//   MOODS   asleep  { coil, wake: 0 }                                  wake   { coil, wake: u }  (u over 8-12 f: the eyes are thin diamonds)
//           rise    { path: snakePath.rise(from, to, { bow }), out: u, look }   out of a sleeve or the hair      home = { path: ground -> cuff, into: true, len, out: u }
//           crawl   { path: points along the rock or over a back, len: 300, out: u }
//           stopAt  { path: snakePath.rear(from, edge, { h, u }), out: 1, look }   u 0 = lies flat at the edge, 1 = reared up, it cannot pass. First out 0 -> 1 with u 0, then u 0 -> 1 in 10-14 f
//   eight({ paths: [...], w, out, wake, look, t, seed, lag: .06 }) -> { back, front, at: { heads } }    out = number or (i) => number; a number is staggered by lag, each its own size and beat
//   Light: the glow is a wide soft stroke, flicker 6 %. Weight: 4-6 KB each, eight = 40 KB.
//   Kit: path(pts, closed) smooth curve through points, [x, y, 1] = a corner; sample(pts, per, closed); brush(pts, widths, colour, op) tapered stroke.
// ===================================================================
import * as IZ from "../../legend-iz-look.mjs";
const { E, clamp, hash, lerp, mix } = IZ;
export const r1 = (v) => Math.round(v * 10) / 10;
export const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const TAU = Math.PI * 2;

// ---- curves
function ctrl(pts, closed) {
  const N = pts.length, T = pts.map((p, i) => { if (p[2]) return null; const a = pts[closed ? (i - 1 + N) % N : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % N : Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }), S = [];
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = pts[i], q = pts[(i + 1) % N], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6, d = l * .36, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], a = T[i] ?? u, b = T[(i + 1) % N] ?? u;
    S.push([p, [p[0] + a[0] * d, p[1] + a[1] * d], [q[0] - b[0] * d, q[1] - b[1] * d], q]);
  }
  return S;
}
export function path(pts, closed = true) { let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`; for (const [, a, b, q] of ctrl(pts, closed)) d += `C${r1(a[0])},${r1(a[1])} ${r1(b[0])},${r1(b[1])} ${r1(q[0])},${r1(q[1])}`; return d + (closed ? "Z" : ""); }
export function sample(pts, per = 8, closed = false) {
  const out = [];
  for (const [p, a, b, q] of ctrl(pts, closed)) for (let i = 0; i < per; i++) { const u = i / per, v = 1 - u, c = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; out.push([0, 1].map((j) => c[0] * p[j] + c[1] * a[j] + c[2] * b[j] + c[3] * q[j])); }
  if (!closed) out.push(pts[pts.length - 1].slice(0, 2));
  return out;
}
export function brush(pts, ws, col, op = 1) {
  const N = pts.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2, c = i === 0 || i === N - 1 ? 1 : 0; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w, c]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w, c]); }
  return `<path d="${path(A.concat(B.reverse()))}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
}
// arc length along a polyline: at(s) -> [x, y, dir x, dir y]
export function ruler(P) {
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const total = S[S.length - 1];
  const at = (s) => { s = clamp(s, 0, total); let i = 1; while (i < P.length - 1 && S[i] < s) i++; const l = S[i] - S[i - 1] || 1e-6, u = (s - S[i - 1]) / l, a = P[i - 1], b = P[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  return { total, at };
}

// ---- the ways it takes
export const snakePath = {
  rise(from, to, { bow = .3, seed = 1 } = {}) { const dx = to[0] - from[0], dy = to[1] - from[1], s = hash(seed, 3) < .5 ? -1 : 1, q = (u, v) => [from[0] + dx * u - dy * v * s, from[1] + dy * u + dx * v * s]; return [from, q(.18, bow * .55), q(.42, bow * .75), q(.62, -bow * .1), q(.82, -bow * .5), to]; },
  rear(from, edge, { h = 200, u = 1, seed = 1 } = {}) {
    const dx = edge[0] - from[0], dy = edge[1] - from[1], l = Math.hypot(dx, dy) || 1, e = [dx / l, dy / l], back = Math.min(l * .75, h * 1.1), b = [edge[0] - e[0] * back, edge[1] - e[1] * back], m = [(from[0] + b[0]) / 2 - e[1] * h * .12, (from[1] + b[1]) / 2 + e[0] * h * .12];
    const flat = [.3, .6, .85, 1].map((v) => [b[0] + e[0] * back * v, b[1] + e[1] * back * v]), side = Math.sign(e[0] || 1), up = [[b[0] + e[0] * back * .5, b[1] + e[1] * back * .5 - h * .05], [b[0] + e[0] * back * .72, b[1] + e[1] * back * .72 - h * .42], [b[0] + e[0] * back * .45, b[1] + e[1] * back * .45 - h * .85], [b[0] + e[0] * back * .45 + side * h * .34, b[1] + e[1] * back * .45 - h * .98]];
    return [from, m, b, ...flat.map((p, i) => [lerp(p[0], up[i][0], u), lerp(p[1], up[i][1], u)])];
  },
};
const spiral = ([cx, cy, r], q = .62) => Array.from({ length: 17 }, (_, i) => { const u = i / 16, a = -.5 + u * TAU * 1.62, R = r * (1 - .62 * u ** 1.15); return [cx + R * Math.cos(a), cy + R * q * Math.sin(a)]; });

export function snake(st) {
  const { t = 0, seed = 1, w = 24, wake = 1, fade = 1 } = st, eyes = clamp(st.eyes ?? wake), P = sample(st.coil ? spiral(st.coil) : st.path, 7), R = ruler(P), out = st.coil ? 1 : clamp(st.out ?? 1), len = st.len ?? R.total, run = st.into ? R.total + len : R.total, sH = st.into ? out * run : st.at ?? out * R.total;
  const wS = st.wAt ?? (() => w), seg = st.seg ?? w * 2.1, none = { back: "", front: "", at: { head: R.at(0).slice(0, 2), ang: 0 } };
  if (sH < w * .4 || fade <= 0 || (st.into && out > .995)) return none;
  const over = Math.max(0, sH - R.total);
  const N = [], end = Math.min(len, sH), pulse = 1 + (.05 - .02 * wake) * Math.sin(t * 2.1 + seed);
  const node = (d, j) => {
    const s = sH - d, p = R.at(s), W = wS(s / R.total), side = j % 2 ? 1 : -1, amp = W * (st.amp ?? (st.coil ? .22 : .5)) * (.55 + .9 * hash(j, seed)), env = clamp(d / seg) * clamp(s / (seg * 1.2)), sway = W * .55 * wake * Math.sin(TAU * .34 * t - d / (seg * 2.6) + seed * 2.3) * env;
    const o = side * amp * env + sway, body = d / len, tail = len <= sH + 1 || st.tail ? 1 - ss(.55, 1, body) * .9 : 1;
    return [p[0] - p[3] * o, p[1] + p[2] * o, W * pulse * (.7 + .3 * clamp(d / seg)) * (tail > .1 ? tail : .1), s];
  };
  if (st.smooth) {   // dense nodes, a zigzag only at a few places of the body
    const step = w * .22, zig = (d) => { let o = 0; for (let j = 0; j < 9; j++) { const q = (d - w * (3.4 + 4.3 * j + 1.6 * hash(j, seed))) / (w * .62); if (q > -1 && q < 1) o += (q < -.5 ? 2 * (q + 1) : q < .5 ? -2 * q : 2 * (q - 1)) * (j % 2 ? -1 : 1); } return o; };
    const nd = (d) => { const s = sH - d, p = R.at(s), W = wS(s / R.total), b = clamp((d - over) / Math.max(1, end - over)), o = W * (.30 * zig(d) + .5 * wake * Math.sin(TAU * .34 * t - d / (w * 5) + seed * 2.3) * clamp(d / (w * 3)) * ss(.0, .25, s / R.total)); return [p[0] - p[3] * o, p[1] + p[2] * o, W * pulse * (.80 + .2 * clamp(d / (w * 1.6))) * lerp(1, .16, ss(.25, 1, b)), s]; };
    for (let d = over; d < end - step * .4; d += step) N.push(nd(d)); N.push(nd(end));
  } else {
  N.push(node(over, 0)); for (let d = seg * .75, j = 1; d < end; d += seg * (.68 + .66 * hash(j, seed + 5)), j++) if (end - d > seg * .22 && d > over + seg * .1) N.push(node(d, j));
  N.push(node(end, N.length)); }
  N.reverse();   // root -> head
  const off = (A, f) => A.map((p, i) => { const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i + 1)], n = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; }, n1 = i ? n(a, p) : n(p, b), n2 = i < A.length - 1 ? n(p, b) : n1; let m = [n1[0] + n2[0], n1[1] + n2[1]]; const q = Math.hypot(...m) || 1; m = [m[0] / q, m[1] / q]; const c = Math.min(1.7, 1 / Math.max(.5, m[0] * n1[0] + m[1] * n1[1])), o = f(i, p) * p[2] / 2 * c; return [p[0] + m[0] * o, p[1] + m[1] * o]; });
  const line = (A) => { let d = `M${r1(A[0][0])},${r1(A[0][1])}`; for (let i = 1; i < A.length - 1; i++) { const p = A[i], q = (o) => [lerp(p[0], o[0], .27), lerp(p[1], o[1], .27)].map(r1).join(","); d += `L${q(A[i - 1])}Q${r1(p[0])},${r1(p[1])} ${q(A[i + 1])}`; } const z = A[A.length - 1]; return d + `L${r1(z[0])},${r1(z[1])}`; },   // facets with cut corners
    shape = (L, Q) => line(L) + line([...Q].reverse()).replace("M", "L") + "Z", ink = Math.max(2.4, w * .11), glow = (.92 + .06 * Math.sin(t * 7.3 + seed * 5) * wake + .02 * Math.sin(t * 13 + seed)) * (.62 + .38 * wake);
  const pile = (A) => {   // piece after piece from the tail on: what comes later lies over what was there, with its own ink and a shadow under it
    const pl = (Q) => "M" + Q.map((p) => `${r1(p[0])},${r1(p[1])}`).join("L"), sh = (L, Q) => pl(L) + pl([...Q].reverse()).replace("M", "L") + "Z", mw = Math.max(...A.map((p) => p[2])), cut2 = (f, i, j) => f.slice(i, j + 1);
    const L = off(A, () => -1), Q = off(A, () => 1), c1 = off(A, () => -.40), c2 = off(A, () => .12), d1 = off(A, () => .46), s1 = off(A, () => -1.45), s2 = off(A, () => 1.45), n = 6; let g = [[3.2, E.snakeDeep, 26], [1.9, E.snake, 22]].map(([q, c, a]) => `<path d="${pl(A)}" fill="none" stroke="${c}" stroke-width="${r1(mw * q)}" stroke-linejoin="round" stroke-linecap="round" opacity="${r1(glow * a) / 100}"/>`).join("");
    for (let i = 0; i < A.length - 1; i += n) { const j = Math.min(A.length - 1, i + n), a = Math.max(0, i - 1), k = (f) => cut2(f, a, j); g += `<path d="${sh(cut2(s1, i, j), cut2(s2, i, j))}" fill="${E.snakeInk}" opacity=".5"/><path d="${pl(k(L))}${pl(k(Q))}" fill="none" stroke="${E.snakeInk}" stroke-width="${r1(ink * 1.7)}" stroke-linejoin="round"/><path d="${sh(k(L), k(Q))}" fill="${mix(E.snake, E.snakeDeep, .42 * (1 - wake) * ss(0, 14, A.length - 1 - j))}"/><path d="${sh(k(d1), k(Q))}" fill="${E.snakeDeep}" opacity=".7"/><path d="${sh(k(c1), k(c2))}" fill="${mix(E.snake, E.snakeCore, .3 + .7 * wake)}"/>`; }
    return g;
  };
  const draw = (A) => {
    if (A.length < 2) return "";
    if (st.smooth) return pile(A);
    const L = off(A, () => -1), Q = off(A, () => 1), c1 = off(A, (i) => (i % 2 ? -.52 : -.12)), c2 = off(A, (i) => (i % 2 ? .02 : .5)), d1 = off(A, (i) => (i % 2 ? .2 : .62)), mw = A.reduce((s, p) => s + p[2], 0) / A.length;
    return [[3.3, E.snakeDeep, 20], [1.95, E.snake, 24]].map(([q, c, a]) => { const g = shape(off(A, () => -q), off(A, () => q)); return `<path d="${g}" fill="${c}" stroke="${c}" stroke-width="${r1(mw * .3)}" stroke-linejoin="round" opacity="${r1(glow * a) / 100}"/>`; }).join("")
      + `<path d="${shape(L, Q)}" fill="${E.snake}"/><path d="${shape(d1, Q)}" fill="${E.snakeDeep}" opacity=".62"/><path d="${shape(c1, c2)}" fill="${mix(E.snake, E.snakeCore, .55 + .45 * wake)}"/>`
      + `<path d="${line(L)}${line(Q)}" fill="none" stroke="${E.snakeInk}" stroke-width="${r1(ink)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  };
  // the head
  let h = N[N.length - 1]; const pr = N[N.length - 2], tg = R.at(sH); let ang = Math.atan2(tg[3] * .7 + (h[1] - pr[1]) / (Math.hypot(h[0] - pr[0], h[1] - pr[1]) || 1) * .3, tg[2] * .7 + (h[0] - pr[0]) / (Math.hypot(h[0] - pr[0], h[1] - pr[1]) || 1) * .3);
  const ang0 = ang; if (st.look) { const a = Math.atan2(st.look[1] - h[1], st.look[0] - h[0]); let d = ((a - ang + Math.PI * 3) % TAU) - Math.PI; ang += clamp(d, -1.13, 1.13) * ss(0, 1, wake) * clamp(out * 1.6 - .6 + (st.at === undefined ? 0 : 1)); }
  ang += .1 * wake * Math.sin(t * 1.7 + seed * 3);
  { const W = h[2], q = ss(0, .35, Math.abs(ang - ang0)) * ss(W * 2, W * 4, sH); if (q > .02) for (const v of [.4, .75, 1]) { const a = lerp(ang0, ang, v); h = [h[0] + Math.cos(a) * W * .62 * q, h[1] + Math.sin(a) * W * .62 * q, W, h[3]]; N.push(h); } }
  const Hw = wS(sH / R.total) * 1.12 * (st.headK ?? 1), c = Math.cos(ang), s = Math.sin(ang), G = (p) => [h[0] + (p[0] * c - p[1] * s) * Hw, h[1] + (p[0] * s + p[1] * c) * Hw, p[2]], g = (pts, cl = true) => path(pts.map(G), cl);
  const nk = .46 / (st.headK ?? 1), out1 = [[-.5, -nk, 1], [-.05, -.45 * lerp(1, nk / .46, .6)], [.38, -.62], [.86, -.72], [1.4, -.52], [1.85, -.24], [1.98, 0], [1.85, .24], [1.4, .52], [.86, .72], [.38, .62], [-.05, .45 * lerp(1, nk / .46, .6)], [-.5, nk, 1]];
  const eye = (q) => { const o = eyes; if (o < .12) return `<path d="${g([[.72, .56 * q], [.92, .5 * q], [1.14, .34 * q]], false)}" fill="none" stroke="${E.snakeInk}" stroke-width="${r1(Math.max(1.6, Hw * (st.smooth ? .13 : .09)))}" stroke-linecap="round"/>`; const m = .2 * o; return `<path d="M${[[.84, .50 * q], [1.08 + m * .2, .40 * q + m * .55 * q], [1.32, .24 * q], [1.02 - m * .2, .36 * q - m * .55 * q]].map((p) => G(p).slice(0, 2).map(r1).join(",")).join("L")}Z" fill="${E.white}" stroke="${E.snakeCore}" stroke-width="${r1(Hw * .05)}" stroke-linejoin="round"/>`; };
  const head = `<path d="${g(out1)}" fill="${E.snake}" stroke="${E.snake}" stroke-width="${r1(Hw * .8)}" stroke-linejoin="round" opacity="${r1(glow * 24) / 100}"/>${st.smooth ? `<path d="${g(out1)}" fill="${E.snake}"/><path d="${g(out1.slice(1, -1), false)}" fill="none"` : `<path d="${g(out1)}" fill="${E.snake}"`} stroke="${E.snakeInk}" stroke-width="${r1(ink)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${g([[.1, .44, 1], [.42, .6], [.86, .68], [1.4, .48], [1.86, .1, 1], [1.2, .3], [.6, .34]])}" fill="${E.snakeDeep}" opacity=".6"/><path d="${g([[-.5, -.2, 1], [.3, -.2], [.86, -.16], [1.5, -.06, 1], [.86, .1], [.2, .12], [-.5, .1, 1]])}" fill="${mix(E.snake, E.snakeCore, .5 + .4 * wake)}" opacity=".9"/>${eye(-1)}${eye(1)}`;
  const hx = st.into ? clamp((R.total - sH) / w + 1) : 1, headS = hx <= 0 ? "" : hx < 1 ? `<g opacity="${r1(hx)}">${head}</g>` : head;
  const cut = st.split === undefined ? -1 : st.split * R.total; let iC = N.findIndex((p) => p[3] > cut); if (iC < 0) iC = N.length;
  const A = N.slice(0, Math.min(N.length, iC + 1)), B = N.slice(Math.max(0, iC - 1)), hb = cut >= sH, wrap = (x) => (fade < 1 && x ? `<g opacity="${r1(fade * 100) / 100}">${x}</g>` : x);
  return { back: wrap((iC > 0 ? draw(A) : "") + (hb ? headS : "")), front: wrap(hb ? "" : (iC > 0 ? draw(B) : draw(N)) + headS), at: { head: G([.9, 0]).slice(0, 2), ang: ang * 180 / Math.PI } };
}
export function eight(st) {
  const { seed = 1, lag = .06, w = 24 } = st, n = (st.paths ?? []).length, a = (st.paths ?? []).map((p, i) => {
    const q = Array.isArray(p) ? { path: p } : p, o = typeof st.out === "function" ? st.out(i) : clamp(((st.out ?? 1) * (1 + lag * (n - 1)) - lag * i)), sz = q.size ?? .8 + .5 * hash(i, seed + 4);
    return snake({ ...st, ...q, w: w * sz, out: o, look: typeof st.look === "function" ? st.look(i) : st.look, seed: seed + i * 1.7 });
  });
  return { back: a.map((s) => s.back).join(""), front: a.map((s) => s.front).join(""), at: { heads: a.map((s) => s.at.head) } };
}
