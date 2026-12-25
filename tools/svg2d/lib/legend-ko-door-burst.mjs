// The coin game: IT COMES THROUGH THE PAPER (48A, creative director, 25 Dec 2026): the hole with its flaps and broken sticks, what flies, the neck and the skull.
// ============================== USAGE ==============================
//   HOLE(s) -> [[x, h], ..] metres, for doors({ hole });   s = seconds since the paper gave way (>= 0)
//   C0 = the middle of the hole (metres)      edge(view, s) -> svg: torn flaps that bend toward us, broken lattice (after doors())      beast({ s, t, from: [x, y], to: [x, y] }) -> { back, front, at } (neck, skull)
//   scraps({ s, c: [x, y], n, seed, cold 0..1, fall }) -> svg: paper and sticks that fly at us.   All pure in the numbers; the flight is decided by hash(i).
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import * as KR from "./legend-ko-room.mjs";
import { skull, rope } from "./folklore/cast/kokkuri.mjs";
import { P, line, fill, seg, r2 } from "./legend-ko-props.mjs";
import { PANE, PANELS } from "./legend-ko-door-paper.mjs";
const { M, E, INK, mix, lerp, clamp, hash } = KL, L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const out = (s, a, b, p = 3) => 1 - (1 - clamp((s - a) / (b - a))) ** p;
export const C0 = [-0.27, 1.33];      // the middle of the hole, metres: left of the skull's place, so hole, neck and skull are seen side by side
const RAD = [0.86, 1.0, 0.72, 1.04, 0.8, 1.06, 0.74, 0.96, 0.84, 1.08, 0.76, 0.98, 0.7, 1.04, 0.82, 1.0, 0.72, 0.94, 0.8, 1.06];
export const HOLE = (s) => { const g = lerp(0.72, 1, out(s, -0.01, 0.07)); return RAD.map((r, i) => { const a = i / RAD.length * 6.2832 + 0.1; return [Math.min(0.59, Math.max(-0.59, C0[0] + Math.cos(a) * r * 0.37 * g)), Math.min(PANE.top - 0.004, Math.max(PANE.foot + 0.02, C0[1] + Math.sin(a) * r * 0.4 * g))]; }); };
export function edge(view, s) {
  const K = KR.wallAt(view), H = HOLE(s), n = H.length, S = K.s, u = out(s, 0, 0.12), lw = K.lw; let sticks = "", core = "", flaps = "";
  // the lattice ends in splinters inside the hole
  const inside = (x, h) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [a, b] = H[i], [d, e] = H[j]; if ((b > h) !== (e > h) && x < (d - a) * (h - b) / (e - b) + a) c = !c; } return c; };
  const stub = (p, q, sd) => { const a = K.X(...p), b = K.X(...q), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, L = S * (0.07 + 0.13 * hash(sd)), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], w = 0.01 * S, m = [-d[1] * w, d[0] * w], e = [a[0] + d[0] * L, a[1] + d[1] * L + 0.02 * S * (hash(sd * 3) - 0.5)], b0 = [a[0] - d[0] * 12, a[1] - d[1] * 12]; const sh = P([[b0[0] + m[0], b0[1] + m[1]], [e[0] + m[0], e[1] + m[1]], [e[0] + d[0] * 16, e[1] + d[1] * 16], [e[0] - m[0] * 0.2, e[1] - m[1] * 0.2], [e[0] + d[0] * 6 - m[0], e[1] + d[1] * 6 - m[1]], [b0[0] - m[0], b0[1] - m[1]]]); sticks += sh; core += seg([b0[0] - m[0] * 0.4, b0[1] - m[1] * 0.4], [e[0] - m[0] * 0.4, e[1] - m[1] * 0.4]); };
  const cols = PANELS.filter((q) => q[3]).flatMap(([a, b, c]) => c % 1 ? [b - 0.2] : [1, 2, 3].map((i) => a + (b - a) * i / c)), st = 0.012;
  for (const [i, x] of cols.entries()) { let was = inside(x, PANE.foot + st); for (let h = PANE.foot + 2 * st; h < PANE.top; h += st) { const now = inside(x, h); if (now !== was) stub([x, h], [x, now ? h + 1 : h - 1], i * 7 + Math.round(h * 9)); was = now; } }
  for (let j = 1; j < PANE.rows; j++) { const h = PANE.top - j * PANE.ch; let was = false; for (let x = -0.62; x < 0.63; x += st) { const now = inside(x, h); if (now !== was) stub([x, h], [now ? x + 1 : x - 1, h], j * 11 + Math.round(x * 9)); was = now; } }
  // paper tongues, bent outward: a light upper side, a dark underside
  for (let i = 0; i < n; i++) { if (hash(i * 3 + 7) < 0.3) continue; const a = K.X(...H[i]), b = K.X(...H[(i + 1) % n]), c = K.X(...C0), m = L2(a, b, 0.5), o = [m[0] - c[0], m[1] - c[1]], l = Math.hypot(...o) || 1, L = S * (0.04 + 0.2 * hash(i * 5 + 1) ** 1.6) * u, tip = [m[0] + o[0] / l * L + 14 * (hash(i) - 0.5), m[1] + o[1] / l * L * 0.8 + 0.035 * S * u + 3 * Math.sin(s * 40 + i) * Math.exp(-s * 5)], mid = L2(a, tip, 0.55), cl = mix(M.paneL, M.canL, 0.45);
    flaps += line(P([a, tip, b]), INK, lw * 1.3) + fill(P([a, tip, b]), mix(cl, M.paneD, 0.3)) + fill(P([a, mid, L2(b, tip, 0.35), b]), cl) + line(seg(L2(a, b, 0.35), L2(m, tip, 0.7)), M.paneD, 2.4, 0.7); }
  return line(P(H.map((p) => K.X(...p))), INK, lw * 2.2) + flaps + line(sticks, INK, lw * 0.9) + fill(sticks, mix(M.lat, M.beam, 0.4)) + line(core, M.beamL, 2, 0.6);
}
// out of the hole, up in a high arch and down over the child: a thin wet neck, its spine to us, and the skull at the end of it
export function beast({ s, t, from, to }) {
  const g = out(s, -0.02, 0.2, 2.4), cr = clamp((s - 0.2) / 0.3), K = lerp(lerp(205, 430, g), 480, cr), sh = Math.exp(-s * 6), x = lerp(from[0] + 20, to[0], g) + 7 * Math.sin(s * 70) * sh, y = lerp(from[1] - 20, to[1], g) - 150 * Math.sin(Math.PI * g) + 14 * cr + 9 * Math.sin(s * 55 + 1) * sh;
  const S = skull({ t, x, y, k: K, yaw: 5, pitch: 5, roll: lerp(-16, -3, g) + 2 * Math.sin(s * 30) * Math.exp(-s * 5), jaw: lerp(0.62, 1, out(s, 0, 0.14)), look: [0, 0.15], light: 1, earL: -1, earR: -0.8, wind: [0, -0.3 * Math.exp(-s * 4)], spit: null });
  const n = S.at.neck, h = [from[0] + 6, from[1] + 70], e = clamp(g * 1.15), sw = 10 * Math.sin(s * 9), top = lerp(n[1], from[1] - 215, e);
  const R = rope({ pts: [n, [lerp(n[0], h[0], 0.28), top - 18 * e], [lerp(n[0], h[0], 0.72) + sw, top], [h[0] - 62 * e + sw, lerp(top, h[1], 0.45)], h, [h[0] + 50, h[1] + 60]], w: K * 0.235, t, taper: 0.72, spine: 0.12, bare: 1, thin: 0.42, wind: [0, -0.2 * Math.exp(-s * 4)], things: false });
  return { back: R.svg + S.back, front: S.jaw + S.front, at: S.at, K };
}
export function scraps({ s, c, n = 30, seed = 1, slow = 1, r0 = 90, fallen = 0 }) {
  let o = ""; const f = (v) => Math.round(v * 10) / 10; for (let i = 0; i < n; i++) { const h = (k) => hash(seed * 13 + i * 7.3 + k * 3.1), a = i / n * 6.2832 + h(1) * 0.7, v = (520 + 900 * h(2)) * slow, q = 1 - Math.exp(-s * (3.4 + 2 * h(3))), near = 0.6 + 1.9 * h(4) ** 2, sc = (0.45 + q * near), x = c[0] + Math.cos(a) * (r0 + v * q * 0.8), y = c[1] + Math.sin(a) * (r0 * 0.8 + v * q * 0.8) + 620 * s * s + fallen * h(9) * 200, R = 34 * (0.7 + 0.9 * h(5)), rot = h(6) * 6.28 + s * (6 + 14 * h(7)) * (h(8) > 0.5 ? 1 : -1), sq = 0.45 + 0.55 * Math.abs(Math.cos(rot * 1.3 + i));
    if (x < -200 || x > 1280 || y < -200 || y > 2100) continue; const T = `translate(${f(x)} ${f(y)}) rotate(${f(rot * 57.3)}) scale(${r2(sc)} ${r2(sc * (i % 3 ? sq : 1))})`;
    if (i % 3 === 0) { const L = R * (1.2 + 0.9 * h(10)), w = 6; o += `<g transform="${T} scale(.8)"><path d="M${f(-L)} ${-w}L${f(L * 0.8)} ${-w}L${f(L)} ${-w * 0.2}L${f(L * 0.72)} ${w * 0.2}L${f(L * 0.9)} ${w}L${f(-L * 0.86)} ${w}L${f(-L * 1.12)} ${w * 0.3}Z" fill="${mix(M.beamL, M.canD, 0.3)}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${f(-L * 0.8)} -2L${f(L * 0.6)} -3" stroke="${M.beamL}" stroke-width="3" stroke-linecap="round"/></g>`; }
    else { // a torn piece of thin paper: one straight edge from the lattice, the rest torn; it curls
      const W = R * (1.0 + 0.7 * h(11)), H = R * (0.62 + 0.5 * h(12)), cu = 0.3 + 0.5 * h(13), T1 = [[-W, -H], [W * 0.92, -H * 1.04], [W, -H * 0.2], [W * 0.72, H * 0.12], [W * 0.84, H * 0.62], [W * 0.3, H * 0.5], [W * 0.1, H], [-W * 0.34, H * 0.66], [-W * 0.62, H * 0.95], [-W * 1.06, H * 0.42]].map(([X, Y], k) => [f(X + 5 * (h(30 + k) - 0.5)), f(Y + X * X / W * cu * 0.45)]), pt = (k) => T1[k].join(" ");
      const c1 = mix(M.paperL, M.paneL, 0.22 + 0.3 * h(14)); o += `<g transform="${T}"><path d="M${pt(0)}Q0 ${f(-H * 1.05)} ${pt(1)}L${T1.slice(2).map((q) => q.join(" ")).join("L")}Z" fill="${c1}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/><path d="M${pt(1)}L${pt(2)}L${pt(3)}L${pt(4)}Q${f(W * 0.36)} ${f(-H * 0.1)} ${f(W * 0.42)} ${f(-H * 0.86)}Z" fill="${mix(M.paperD, M.paneD, 0.45)}" opacity=".6"/><path d="M${f(-W * 0.8)} ${f(-H * 0.4)}Q${f(-W * 0.2)} ${f(-H * 0.62)} ${f(W * 0.3)} ${f(-H * 0.5)}" fill="none" stroke="${E.lightL}" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>`; } }
  return o;
}
