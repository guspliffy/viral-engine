// The Selkie's skin: THE WASH TUB + the painter's marks the cottage is made of. R1 (Opus 5.6), 22 Dec 2026. Key = key-I4. Colours = legend-sk-look.mjs, places = legend-sk-plan.mjs.
// ============================== USAGE ==============================
//   import * as TB from "./legend-sk-tub.mjs";
//   per frame: SK.resetIds(); SK.mood(...) FIRST; const T = TB.tub("TUB", t, { candle: 1 });
//   draw order: T.back -> the person IN the water -> T.over -> T.rim -> people outside the tub, hands on the rim -> (T.light, screen, already a blended group)
//     back  floor, candle, outside + inside of the tub, the water under a person     over  transparent: water film, light lines, glints, OVER the person     rim  the wood in front of water and person     light  glow of the candle, dust
//   views   "TUB"   (12, 15) from above.   o.candle 1 (tall) .. 0 (stump in a wax pool), o.still 0..1 (1 = the water nearly rests, shot 15).   at: flame, candle, rimTop (Inga's hands), finger, water (inner outline d), tub
//           "UNDER" (13a; 29 with o.sea true = no wood, open dark sea).   No rim layer.   at: surface(x) -> y of the surface over x
//           "RIM"   (13b, 18b) near rim across the bottom, dark room comes from room("RIM").   "NOSE" (20) the same tub at NOSE's rimY.
//                   o.hit [t0 | { t, x, a }] times something breaks the surface (rings run from x, default 540; a 0..1.5 strength), o.spill 0..1 water runs over the near rim, o.rings [x, ..] where bodies stand in the water (default both heads), o.level px (+ = water sinks)
//                   at: rim(x) -> y of the rim's upper edge, wl(x) -> y of the water line at the people
//           "FACE"  (19) water filling the picture seen from above, for the face over the face.   o.hit rings run from the middle.
//           "ROOM"  the small tub of the wide room (room("ROOM") already draws it; call it yourself only with room o.tub false).   o.tip 0..1 = falls over to the left, o.fill 0..1 water in it.   at: mouth [x, y] of the opening
//   Water MOVES in every frame: a pure function of t (board seconds). No random, no clock.
// MARKS for the room file (K.*): r rel blob fill line ink clip glow quad lit setLights stones beam flame. K.setLights([{ x, y, r, a, warm }], ambient) once per frame, then K.lit(dark, mid, light, x, y) = the cel tone at that place.
import * as SK from "./legend-sk-look.mjs";
import * as SP from "./legend-sk-plan.mjs";
const { M, E, hash, mix, clamp, lerp } = SK;
// ================================================================ marks
const r = Math.round, j = (s, a = 1) => (hash(s) * 2 - 1) * a, TAU = Math.PI * 2;
const r2 = (v) => Math.round(v * 100) / 100;
function rel(p, close = true) { let x = r(p[0][0]), y = r(p[0][1]), d = `M${x},${y}l`; for (let i = 1; i < p.length; i++) { const a = r(p[i][0]), b = r(p[i][1]), dx = a - x, dy = b - y; d += (i > 1 && dx >= 0 ? " " : "") + dx + (dy < 0 ? "" : ",") + dy; x = a; y = b; } return d + (close ? "Z" : ""); }
// closed soft shape through the middles of the sides (hand-cut round corners)
function blob(a, close = true) { const n = a.length, q = (p) => `${r(p[0])},${r(p[1])}`, m = (i) => [(a[i][0] + a[(i + 1) % n][0]) / 2, (a[i][1] + a[(i + 1) % n][1]) / 2];
  if (close) { let d = `M${q(m(n - 1))}`; for (let i = 0; i < n; i++) d += `Q${q(a[i])} ${q(m(i))}`; return d + "Z"; }
  let d = `M${q(a[0])}`; for (let i = 1; i < n - 1; i++) d += `Q${q(a[i])} ${i === n - 2 ? q(a[n - 1]) : q(m(i))}`; return n === 2 ? d + `L${q(a[1])}` : d; }
const op = (a) => (a != null && a < 1 ? ` opacity="${r2(a)}"` : "");
const fill = (d, f, a) => (d ? `<path d="${d}" fill="${f}"${op(a)}/>` : "");
const line = (d, c, w, a, x = "") => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r2(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}${x}/>` : "");
const ink = (d, w = 6, seed = 1) => { if (!d) return ""; const id = SK.uid("k"), da = [0, 1, 2, 3].map((i) => r(w * (9 + 26 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${SK.INK}" stroke-linejoin="round" stroke-linecap="round"><path id="${id}" d="${d}" stroke-width="${r2(w * 0.85)}"/><use href="#${id}" stroke-width="${r2(w * 1.25)}" stroke-dasharray="${da}"/></g>`; };
const shape = (d, f, w = 6, seed = 1) => fill(d, f) + ink(d, w, seed);
const clip = (d, inner, blend) => { if (!d || !inner) return ""; const id = SK.uid("c"); return `<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}>${inner}</g>`; };
// one soft fall-off of light (screen layer only)
const glow = (x, y, rx, col, a = 0.4, ry = rx, core = 0.35) => { if (a < 0.01) return ""; const id = SK.uid("g"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r2(a)}"/><stop offset="${core}" stop-color="${col}" stop-opacity="${r2(a * 0.5)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r(x)}" cy="${r(y)}" rx="${r(rx)}" ry="${r(ry)}" fill="url(#${id})"/>`; };
const vgrad = (stops, y0, y1) => { const id = SK.uid("v"); return [`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${y1}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${r2(a)}"` : ""}/>`).join("")}</linearGradient>`, `url(#${id})`]; };
const quad = (A, B, C, D) => (u, v) => [(A[0] * (1 - u) + B[0] * u) * (1 - v) + (D[0] * (1 - u) + C[0] * u) * v, (A[1] * (1 - u) + B[1] * u) * (1 - v) + (D[1] * (1 - u) + C[1] * u) * v];   // A top left, B top right, C bottom right, D bottom left
const on = (x, y, m = 120) => x > -m && x < 1080 + m && y > -m && y < 1920 + m;
// ---------------------------------------------------------------- light: the cel tone of a place
let LS = [], AMB = 0.3;
function setLights(list, amb = 0.3) { LS = list.filter((s) => s.a > 0.004); AMB = amb; }
const WARM = () => mix(E.lamp, E.ember, 0.3);
function lit(d, m, l, x, y, g = 0) { let e = AMB + g, w = 0, c = 0; for (const s of LS) { const q = s.a * Math.exp(-(((x - s.x) / s.r) ** 2) - ((y - s.y) / (s.ry ?? s.r)) ** 2); e += q; if (s.warm) w += q; else c += q; }
  e = clamp(e); const b = e < 0.5 ? mix(d, m, e * 2) : mix(m, l, e * 2 - 1); return w > 0.03 ? mix(b, WARM(), clamp(w * 0.4, 0, 0.46)) : c > 0.03 ? mix(b, E.moonRim, clamp(c * 0.22, 0, 0.25)) : b; }
// ---------------------------------------------------------------- hand-cut stones on any surface F(u, v); U, V = its size in px; cw, ch = a stone
function stones(F, U, V, o = {}) {
  const cw = o.cw ?? 165, ch = o.ch ?? 115, seed = o.seed ?? 3, rows = Math.max(1, r(V / ch)), C = o.cols ?? [M.stoneD, M.stone, M.stoneL], rd = o.round ?? 0.2, gap = o.gap ?? 5, W = o.ink ?? 5; let s = "", hi = "", dk = "", sh = "";
  for (let i = 0; i < rows; i++) {
    const v0 = i / rows, v1 = (i + 1) / rows; let u = -hash(seed + i * 31) * cw / U;
    for (let k = 0; u < 1 && k < 40; k++) {
      const sd = seed + i * 57 + k * 13, w = cw * (0.62 + 0.8 * hash(sd)) / U, u0 = u, u1 = Math.min(u + w, 1.02); u = u1; const [cx, cy] = F((u0 + u1) / 2, (v0 + v1) / 2);
      if (!on(cx, cy, o.m ?? 90) || (o.skip && o.skip(cx, cy))) continue;
      const gu = gap / U, gv = gap / V, a0 = u0 + gu, a1 = u1 - gu, b0 = v0 + gv + j(sd + 1, 0.05) / rows, b1 = v1 - gv + j(sd + 2, 0.05) / rows, ku = (a1 - a0) * rd, kv = (b1 - b0) * (rd + 0.06), q = (n, a) => j(sd + n, a);
      const P = [[a0 + ku, b0 + q(3, 0.07) / rows], [(a0 + a1) / 2, b0 - (0.01 + q(4, 0.05)) / rows], [a1 - ku, b0 + q(5, 0.07) / rows], [a1, b0 + kv], [a1 + q(6, 5) / U, (b0 + b1) / 2], [a1 - 0.2 * ku, b1 - kv], [a1 - ku, b1 + q(7, 0.05) / rows], [(a0 + a1) / 2, b1 + q(8, 0.05) / rows], [a0 + ku, b1], [a0, b1 - kv], [a0 + q(9, 5) / U, (b0 + b1) / 2], [a0 + 0.2 * ku, b0 + kv]].map(([x, y]) => F(x, y));
      const g = q(10, 0.1), top = lit(...C, cx, cy, g), low = lit(...C, cx, cy, g - 0.26), d = blob(P); s += `<path d="${d}" fill="${low}" stroke="${SK.INK}" stroke-width="${W}"/>`;
      const c = [cx, cy], sx = o.shx ?? -0.05, sy = o.shy ?? -0.1, bh = Math.hypot(P[7][0] - P[1][0], P[7][1] - P[1][1]), P2 = P.map((p, n) => [c[0] + (p[0] - c[0]) * (0.9 + j(sd + n * 3, 0.05)) + sx * bh, c[1] + (p[1] - c[1]) * (0.82 + j(sd + n * 5, 0.07)) + sy * bh]);
      s += fill(blob(P2), top);
      hi += blob([P2[10], P2[11], P2[0], P2[1], P2[2]], false);
      if (hash(sd + 21) > 0.35) { const x = cx + q(22, 0.25) * bh, y = cy + q(23, 0.2) * bh, z = bh * 0.2; dk += `M${r(x)},${r(y)}l${r(z * j(sd + 24))},${r(z * 0.8)}l${r(z * 0.5)},${r(z * hash(sd + 25))}`; }
      for (let n = 0; n < 3; n++) { const x = cx + j(sd + 30 + n, 0.42) * bh, y = cy + j(sd + 40 + n, 0.3) * bh; sh += `M${r(x)},${r(y)}h${r(4 + 9 * hash(sd + n))}`; }
      if (hash(sd + 50) > 0.5) { const a = P[6], b = P[5]; for (let n = 0; n < 3; n++) dk += `M${r(lerp(a[0], b[0], n / 3) - 6)},${r(lerp(a[1], b[1], n / 3) - 5)}l${r(-bh * 0.13)},${r(-bh * (0.1 + 0.08 * n))}`; }
    }
  }
  return s + line(hi, mix(C[2], E.lamp, LS.some((q) => q.warm) ? 0.3 : 0), W * 0.55, o.hi ?? 0.4) + line(dk, SK.INK, W * 0.5, 0.6) + line(sh, C[0], W * 0.8, 0.55);
}
// ---------------------------------------------------------------- a squared timber / board from A to B, w px thick (w2 at B): lit upper face, dark under face, grain, knot. o.a / o.b = "broken" end
function beam(A, B, w, o = {}) {
  const w2 = o.w2 ?? w, L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, dx = (B[0] - A[0]) / L, dy = (B[1] - A[1]) / L; let nx = -dy, ny = dx; if (ny < 0 || (Math.abs(ny) < 0.05 && nx > 0)) { nx = -nx; ny = -ny; }
  const seed = o.seed ?? r(A[0] * 3 + A[1] * 7 + w), C = o.cols ?? [M.beamD, M.beam, M.beamL], P = (u, q) => { const h = lerp(w, w2, u) / 2; return [A[0] + dx * L * u + nx * h * q, A[1] + dy * L * u + ny * h * q]; }, N = Math.max(2, r(L / 170));
  const end = (u, dir) => { const e = []; for (let i = 1; i < 7; i++) e.push(P(u + dir * (i % 2 ? 0.16 + 0.7 * hash(seed + i) : -0.1 - 0.5 * hash(seed + i * 3)) * w / L, dir > 0 ? -1 + i * 2 / 7 : 1 - i * 2 / 7)); return e; };
  const up = [], dn = []; for (let i = 0; i <= N; i++) { const v = i / N; up.push(P(v, -1 + j(seed + i, 0.07))); dn.push(P(v, 1 + j(seed + i * 3, 0.07))); }
  const all = [...up, ...(o.b === "broken" ? end(1, 1) : []), ...dn.slice().reverse(), ...(o.a === "broken" ? end(0, -1) : [])], d = rel(all); let s = "", g1 = "", g2 = "";
  const m = (u) => P(u, 0), tn = (u, g) => lit(...C, ...m(u), g + (o.g ?? 0)); s += fill(d, tn(0.5, 0));
  if (o.face !== 0) { const f = o.face ?? 0.42, q = 1 - 2 * f; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; if (!on(...m((a + b) / 2), 200)) continue; s += fill(rel([P(a, -1), P(b, -1), P(b, 1), P(a, 1)]), tn((a + b) / 2, 0.04)) + fill(rel([P(a, q + 0.02), P(b, q), P(b, 0.98), P(a, 0.98)]), tn((a + b) / 2, -0.26)); } }
  const lines = o.grain ?? Math.max(2, r(w / 15)); for (let i = 0; i < lines; i++) { let u = 0.03 * hash(seed + i); const q = -0.82 + 1.64 * (i + 0.5) / lines; for (let k = 0; u < 0.97 && k < 14; k++) { const l = (40 + 130 * hash(seed + i * 9 + k)) / L, a = P(u, q + j(seed + k, 0.04)), b = P(Math.min(0.99, u + l), q + j(seed + k + 5, 0.07)); if (on(...a) || on(...b)) { const t = `M${r(a[0])},${r(a[1])}L${r(b[0])},${r(b[1])}`; if (hash(seed + i * 5 + k * 3) > 0.4) g1 += t; else g2 += t; } u += l + (14 + 40 * hash(seed + k * 7 + i)) / L; } }
  if (w > 40 && o.knot !== 0) for (let i = 0; i < Math.max(1, L / 520); i++) { const c = P(0.12 + 0.76 * hash(seed + 71 + i * 9), j(seed + 72 + i, 0.4)), k = w * 0.13, a = (q) => { const e = []; for (let n = 0; n < 6; n++) { const v = n / 6 * TAU, X = Math.cos(v) * k * q * 2, Y = Math.sin(v) * k * q * 0.8; e.push([c[0] + dx * X + nx * Y, c[1] + dy * X + ny * Y]); } return blob(e); }; g1 += a(1) + a(0.45); }
  const hi = blob([P(0.01, -0.82), P(0.35, -0.86), P(0.7, -0.8), P(0.99, -0.84)], false);
  return clip(d, s + line(g1, C[0], clamp(w * 0.045, 1.8, 3.6), 0.85) + line(g2, tn(0.5, 0.3), clamp(w * 0.035, 1.5, 3), 0.6) + line(hi, tn(0.5, 0.42), clamp(w * 0.07, 2, 5), 0.75, ` stroke-dasharray="${r(L * 0.2)} 14 ${r(L * 0.09)} 22"`)) + ink(d, o.ink ?? clamp(w * 0.11, 3.5, 7), seed);
}
// ---------------------------------------------------------------- a flame, k = its height in px, foot at x, y
const flick = (t, s = 0) => 0.6 * Math.sin(t * 9.1 + s) + 0.3 * Math.sin(t * 15.7 + s * 2) + 0.25 * Math.sin(t * 4.3 + s * 3);
function flame(x, y, k, t, o = {}) { const f = flick(t, o.seed ?? 0), lean = (o.lean ?? 0) * k + f * k * 0.05, h = k * (1 + 0.07 * flick(t + 3, 1)), sh = (q, up) => blob([[x - 0.16 * k * q, y - 0.02 * k], [x - 0.25 * k * q, y - 0.22 * h * q], [x - 0.12 * k * q + lean * 0.4, y - 0.58 * h * q], [x + lean, y - h * q * up], [x + lean + 1, y - h * q * up], [x + 0.13 * k * q + lean * 0.5, y - 0.5 * h * q], [x + 0.24 * k * q, y - 0.2 * h * q], [x + 0.14 * k * q, y]]);
  return fill(sh(1, 1.12), mix(E.flame, E.ember, 0.45)) + fill(sh(0.8, 1.08), E.flame) + fill(sh(0.5, 1), E.flameC); }
export const K = { r, r2, j, rel, blob, fill, line, ink, shape, clip, glow, vgrad, quad, on, setLights, lit, stones, beam, flame, flick, WARM, TAU };

// ================================================================ water marks
const ell = (cx, cy, rx, ry, n = 28, f = () => 1, a0 = 0, a1 = TAU) => { const p = []; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (a1 - a0 >= TAU - 1e-6 ? n : n - 1), q = f(a, i); p.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]); } return p; };
// broken light lines that wander: long arcs along the wood (as in the key), short ones inside
function arcs(cx, cy, rx, ry, t, o = {}) { const N = o.n ?? 12, sp = o.speed ?? 1; let a = "", b = ""; for (let i = 0; i < N; i++) { const f = i < N * 0.6 ? 0.98 - 0.13 * hash(i * 3 + 1) : 0.4 + 0.42 * hash(i * 5), a0 = TAU * (i * 0.381) + (i % 2 ? 1 : -1) * t * 0.07 * sp + 0.12 * Math.sin(t * 0.9 * sp + i), l = (i < N * 0.6 ? 0.35 + 0.75 * hash(i * 7) : 0.2 + 0.3 * hash(i * 9)) * (0.85 + 0.15 * Math.sin(t * 1.3 * sp + i * 2)); const d = blob(ell(cx, cy, rx, ry, 9, (q) => f + 0.012 * Math.sin(q * 9 + t * 2.2 * sp + i), a0, a0 + l), false); if (i % 3) a += d; else b += d; } return line(a, M.waterL, o.w ?? 6, o.a ?? 0.6) + line(b, M.foam, (o.w ?? 6) * 0.6, (o.a ?? 0.6) * 0.9); }
// caustic net: the moving light of rippled water, open cells with thick knots
function net(x0, y0, x1, y1, t, o = {}) { const c = o.c ?? 150, nx = Math.ceil((x1 - x0) / c), ny = Math.ceil((y1 - y0) / c), sp = o.speed ?? 1; let d = "", e = ""; const p = (i, k) => { const s = i * 7 + k * 13 + (o.seed ?? 0); return [x0 + (i + 0.5 * (k % 2) + j(s, 0.3)) * c + c * 0.16 * Math.sin(t * 1.1 * sp + s), y0 + (k + j(s + 3, 0.3)) * c * (o.sq ?? 1) + c * 0.16 * Math.cos(t * 0.9 * sp + s * 1.7)]; };
  for (let k = 0; k <= ny / (o.sq ?? 1); k++) for (let i = 0; i <= nx; i++) { const A = p(i, k), B = p(i + 1, k), C = p(i + (k % 2), k + 1), m = (P, Q, s) => { const h = hash(i * 17 + k * 29 + s), w = Math.sin(t * 1.7 * sp + h * 9); if (h < (o.open ?? 0.3)) return; const q = `M${r(P[0])},${r(P[1])}Q${r((P[0] + Q[0]) / 2 + c * 0.13 * w)},${r((P[1] + Q[1]) / 2 + c * 0.17 * w)} ${r(Q[0])},${r(Q[1])}`; if (w > 0.2) e += q; else d += q; }; m(A, B, 1); m(A, C, 2); }
  return line(d, M.waterL, o.w ?? 3, (o.a ?? 0.4) * 0.6) + line(e, M.waterL, (o.w ?? 3) * 1.9, o.a ?? 0.4); }
const glint = (x, y, l, t, s) => { const q = Math.max(0, Math.sin(t * 2.3 + s * 2.7)); return q < 0.15 ? "" : `M${r(x - l * q)},${r(y)}Q${r(x)},${r(y - 5 * q)} ${r(x + l * q)},${r(y)}Q${r(x)},${r(y + 5 * q)} ${r(x - l * q)},${r(y)}Z`; };
const ringsOf = (o, t) => (o.hit ?? []).map((h) => (typeof h === "number" ? { t: h, x: 540, a: 1 } : { x: 540, a: 1, ...h })).filter((h) => t >= h.t && t < h.t + 2.6);
// ---------------------------------------------------------------- the tall candle / the stump, on its slate
export function candle(x, y, u, t, o = {}) {
  const h = lerp(20, 150, u), w = 36, k = o.k ?? 1, X = (a, b) => [x + a * k, y + b * k], s = (p) => blob(p.map(([a, b]) => X(a, b))), pool = lerp(1.35, 0.78, u); let z = "";
  z += fill(s([[-104, 22], [-60, 58], [20, 66], [104, 44], [122, 8], [70, -20], [-60, -26]]), M.waterD, 0.5);
  z += shape(rel([[-100, 6], [-62, -30], [6, -40], [74, -28], [106, 2], [92, 34], [28, 50], [-52, 44], [-96, 26]].map(([a, b]) => X(a, b))), lit(M.stoneD, M.stone, M.stoneL, x, y, 0.05), 6, 3) + fill(s([[-86, 0], [-56, -24], [4, -32], [66, -22], [88, 2], [30, 26], [-50, 24]]), mix(M.stoneL, E.lamp, 0.35));
  z += shape(s([[-62 * pool, 4], [-46 * pool, -14], [0, -18], [50 * pool, -12], [66 * pool, 6], [44 * pool, 20], [26 * pool, 14], [0, 26], [-34 * pool, 20]]), E.waxS, 5, 4) + fill(s([[-54 * pool, 2], [-38 * pool, -10], [0, -13], [42 * pool, -9], [52 * pool, 4], [10, 12], [-30 * pool, 11]]), E.wax);
  const top = -h, b = [[-w, 4], [-w + 3, top + 20], [-w + 1, top + 4], [-w * 0.5, top - 5], [w * 0.4, top - 6], [w - 2, top + 3], [w - 1, top + 26], [w + 3, 6], [w * 0.5, 14], [-w * 0.5, 13]];
  z += shape(s(b), E.wax, 6, 5) + fill(s([[w * 0.2, top + 4], [w - 5, top + 6], [w - 4, 2], [w * 0.4, 9], [w * 0.5, -h * 0.5]]), E.waxS) + (u > 0.25 ? fill(s([[-w - 3, top + 12], [-w + 12, top + 6], [-w + 16, top + 40], [-w + 9, top + 74 * u], [-w - 2, top + 62 * u]]), E.white) + ink(blob([X(-w + 16, top + 14), X(-w + 17, top + 42), X(-w + 9, top + 78 * u), X(-w - 2, top + 64 * u)], false), 3, 8) : "");
  z += fill(s([[-w + 6, top + 4], [0, top - 2], [w - 8, top + 4], [0, top + 10]]), mix(E.wax, E.flame, 0.5)) + line(`M${X(0, top + 3).map(r)}Q${X(2, top - 8).map(r)} ${X(1, top - 18).map(r)}`, SK.INK, 5 * k);
  return { svg: z + flame(x + k, y + (top - 10) * k, 62 * k, t), flame: X(1, top - 36) };
}
// ================================================================ views
function fromAbove(t, o) {
  const V = SP.VIEWS.TUB, { x: cx, y: cy, rx, ry } = V.tub, u = clamp(o.candle ?? 1), sp = 1 - 0.65 * clamp(o.still ?? 0), cd = V.candle, fk = 1 + 0.03 * flick(t);
  setLights([{ x: cd.x + 40, y: cd.y + 10, r: 520 * fk, a: 0.95, warm: 1 }, { x: 900, y: 1700, r: 620, a: 0.1 }], 0.24);
  const wood = [M.tubD, M.tub, M.tubL], F = (a, b) => [a * 1200 - 60, b * 2040 - 60];
  // floor: big worn flags as in the key (one course is cut wide, corners round, joints broad and dark)
  let back = fill("M0,0H1080V1920H0Z", mix(M.floorD, SK.INK, 0.5)) + stones((a, b) => { const p = F(a, b); return [p[0] + 34 * Math.sin(p[1] / 130) + 20 * Math.sin(p[0] / 90), p[1] + 34 * Math.sin(p[0] / 170 + 1) + 16 * Math.sin(p[1] / 70)]; }, 1200, 2040, { cw: 300, ch: 225, seed: 11, gap: 9, ink: 7, round: 0.17, cols: [M.floorD, M.floor, M.floorL], skip: (x, y) => ((x - cx) / (rx - 120)) ** 2 + ((y - cy) / (ry - 120)) ** 2 < 1, shy: -0.03, shx: -0.02 });
  let grit = ""; for (let i = 0; i < 46; i++) { const x = 1080 * hash(i * 3 + 5), y = 1920 * hash(i * 5 + 2); grit += `M${r(x)},${r(y)}l${r(j(i, 14))},${r(5 + 7 * hash(i))}`; } back += line(grit, SK.INK, 3, 0.4);
  back += fill(blob(ell(cx + 34, cy + 52, rx + 24, ry + 26, 24)), SK.INK, 0.5);                                                         // its shadow, away from the candle
  // outside wall, seen under the rim at the bottom: staves + two hoops
  const out = blob(ell(cx + 4, cy + 34, rx - 6, ry - 2, 26)); let wall = fill(out, lit(...wood, cx, cy + ry, -0.1)), sv = ""; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; if (Math.sin(a) > -0.3) sv += `M${r(cx + Math.cos(a) * (rx - 30))},${r(cy + Math.sin(a) * (ry - 30))}L${r(cx + 4 + Math.cos(a) * rx)},${r(cy + 40 + Math.sin(a) * ry)}`; }
  wall += line(sv, SK.INK, 4) + line(blob(ell(cx + 3, cy + 13, rx - 2, ry - 1, 26)), M.hoop, 9) + line(blob(ell(cx + 4, cy + 27, rx - 5, ry - 2, 26)), M.hoop, 7); back += clip(out, wall) + ink(out, 8, 5);
  const c = candle(cd.x, cd.y, u, t, { k: 1.12 }); back += c.svg;
  // inside: the wet wall under the rim, then the water over the bottom boards
  const ix = rx - 62, iy = ry - 66, icy = cy + 2, inner = blob(ell(cx, icy, ix, iy, 32, (a, i) => 1 + j(i, 0.004))), wx = ix - 24, wy = iy - 30, wcy = icy + 8, wl = blob(ell(cx, wcy, wx, wy, 32, (a) => 1 + 0.006 * Math.sin(a * 5 + t * 1.5 * sp)));
  let ins = fill(inner, mix(M.tubD, SK.INK, 0.35)), st = ""; for (let i = 0; i < 44; i++) { const a = (i + 0.4) / 44 * TAU, q = [cx + Math.cos(a) * ix, icy + Math.sin(a) * iy], w = [cx + Math.cos(a) * (wx - 12), wcy + Math.sin(a) * (wy - 12)]; st += `M${r(q[0])},${r(q[1])}L${r(w[0])},${r(w[1])}`; }
  ins += line(st, SK.INK, 4) + fill(wl, M.waterD); let bt = ""; for (let i = 0; i < 9; i++) { const x = cx - wx + (i + 0.5) * wx * 2 / 9; bt += `M${r(x)},${r(wcy - wy)}C${r(x + j(i, 14))},${r(wcy - 200)} ${r(x + j(i + 9, 14) + 6 * Math.sin(t * 1.1 * sp + i))},${r(wcy + 200)} ${r(x)},${r(wcy + wy)}`; }
  const deep = (f, dx, dy, s) => blob(ell(cx + dx, wcy + dy, wx * f, wy * f, 14, (a, i) => 1 + j(s + i, 0.06) + 0.018 * Math.sin(a * 3 + t * 1.2 * sp + s)));
  ins += clip(wl, fill(deep(0.88, -10, -26, 1), mix(M.waterD, M.water, 0.55)) + fill(deep(0.66, -22, -70, 2), mix(M.water, M.waterL, 0.06)) + fill(deep(0.36, -30, -150, 3), mix(M.water, M.waterL, 0.16)) + line(bt, M.deep, 6, 0.55) + line(bt, M.waterL, 2.5, 0.16) + net(cx - wx, wcy - wy, cx + wx, wcy + wy, t, { c: 190, a: 0.16, w: 4, speed: sp, open: 0.4 }));
  back += ins + ink(wl, 4, 9);
  // over the person: a thin film, the light lines, the candle on the water
  let over = fill(wl, M.water, 0.2) + net(cx - wx * 0.86, wcy - wy * 0.86, cx + wx * 0.86, wcy + wy * 0.86, t, { c: 200, a: 0.3, w: 3.2, speed: sp, open: 0.52, seed: 4 }) + arcs(cx, wcy, wx, wy, t, { n: 17, a: 0.62, w: 7, speed: sp });
  let gl = ""; for (let i = 0; i < 16; i++) gl += glint(cx + j(i * 3, 0.8) * wx * 0.9, wcy + j(i * 7 + 1, 0.8) * wy * 0.9, 22, t * sp, i); let refl = ""; for (let i = 0; i < 6; i++) { const w = (34 - i * 3) * (0.7 + 0.3 * Math.sin(t * 3 * sp + i * 1.9)), x = cd.x + 24 + i * 7 + 7 * Math.sin(t * 2.2 * sp + i), y = wcy - wy + 34 + i * 25; refl += `M${r(x - w)},${r(y)}Q${r(x)},${r(y - 9)} ${r(x + w)},${r(y)}Q${r(x)},${r(y + 9)} ${r(x - w)},${r(y)}Z`; }
  over = clip(wl, over + fill(gl, M.foam, 0.85) + fill(refl, E.lamp, 0.75));
  // the rim: one ring of stave heads, each its own cut and tone
  let ring = "", seam = "", hi = "", gr = ""; const N = 32, pt = (a, f) => [lerp(cx + Math.cos(a) * ix, cx + Math.cos(a) * rx, f), lerp(icy + Math.sin(a) * iy, cy + Math.sin(a) * ry, f)];
  const outer = blob(ell(cx, cy, rx, ry, 32, (a, i) => 1 + j(i + 50, 0.005)));
  for (let i = 0; i < N; i++) { const a = (i + j(i, 0.18)) / N * TAU, b = (i + 1 + j((i + 1) % N, 0.18)) / N * TAU, m = (a + b) / 2, C = pt(m, 0.5); ring += fill(rel([pt(a - 0.01, -0.12), pt(m, -0.12), pt(b, -0.12), pt(b, 1.12), pt(m, 1.14), pt(a - 0.01, 1.12)]), lit(...wood, C[0], C[1], 0.12 + j(i + 3, 0.09))); const p = pt(a, -0.05), q = pt(a, 1.05); seam += `M${r(p[0])},${r(p[1])}L${r(q[0])},${r(q[1])}`; for (let k = 0; k < 3; k++) { const f = 0.24 + 0.24 * k, e = pt(a + 0.025 + 0.03 * hash(i + k), f), g = pt(b - 0.03 - 0.05 * hash(i * 3 + k), f + 0.02); gr += `M${r(e[0])},${r(e[1])}L${r(g[0])},${r(g[1])}`; } }
  hi = blob(ell(cx, cy + 1, lerp(ix, rx, 0.86), lerp(iy, ry, 0.86), 32)); const band = outer + inner;
  const rim = clip(band, ring + line(gr, M.tubD, 3, 0.7) + line(blob(ell(cx, icy, ix + 9, iy + 9, 32)), M.tubD, 15, 0.6) + line(seam, SK.INK, 5) + line(hi, mix(M.tubL, E.lamp, 0.4), 5, 0.6, ` stroke-dasharray="120 30 60 44"`)) + ink(outer, 8, 6) + ink(inner, 6, 7);
  const f = c.flame, lamp = 0.42 * fk; let dust = ""; for (let i = 0; i < 7; i++) dust += glint(f[0] + j(i, 200) + 12 * Math.sin(t * 0.5 + i), f[1] + j(i + 9, 150) - 8 * Math.sin(t * 0.4 + i * 2), 4, t * 0.4, i);
  return { back, over, rim, light: `<g style="mix-blend-mode:screen">${glow(f[0], f[1], 520, E.lamp, lamp)}${glow(f[0], f[1], 110, E.flameC, 0.5)}${fill(dust, E.flameC, 0.7)}</g>`, at: { flame: f, candle: [cd.x, cd.y], finger: V.finger, rimTop: pt(-Math.PI * 0.32, 0.5), rim: (a) => pt(a, 0.5), water: wl, inner, tub: V.tub } };
}
function under(t, o) {
  const sy = SP.VIEWS.UNDER.surface, sea = !!o.sea, lv = o.light ?? 1, surf = (x) => sy + 12 * Math.sin(x / 120 + t * 1.6) + 8 * Math.sin(x / 57 - t * 2.1), line0 = []; for (let x = -40; x <= 1120; x += 58) line0.push([x, surf(x)]);
  const below = blob(line0, false) + "V1960H-40Z", w0 = sea ? mix(M.water, M.waterD, 0.3) : mix(M.water, M.waterL, 0.14), [g, G] = vgrad([[0, w0], [0.4, mix(M.water, M.waterD, sea ? 0.75 : 0.4)], [1, sea ? M.deep : mix(M.waterD, M.deep, 0.35)]], sy, 1920);
  setLights([{ x: 540, y: sy, r: 1000, ry: 900, a: 0.5 }], 0.2);
  let back = g + fill("M0,0H1080V1920H0Z", M.waterD);
  // above the surface: the room / the night seen through moving water, broken into bands
  let ab = fill("M0,0H1080V460H0Z", sea ? mix(M.sky1, M.water, 0.4) : mix(M.water, K.WARM(), 0.34)); for (let i = 0; i < 9; i++) { const y = 20 + i * 38, x = 540 + j(i * 5, 330) + 26 * Math.sin(t * 1.4 + i), w = 130 + 210 * hash(i * 3); ab += fill(blob([[x - w, y], [x - w * 0.3, y - 15], [x + w * 0.5, y - 11], [x + w, y + 2], [x + w * 0.4, y + 15], [x - w * 0.4, y + 12]]), i % 3 ? M.waterL : sea ? M.moonDisc : E.lamp, i % 3 ? 0.3 : 0.5); }
  back += ab + fill(below, G);
  if (!sea) { // the staves behind them, bent like the tub, two hoops of iron as dark bands
    let s = "", d1 = "", gr = ""; const N = 8; for (let i = 0; i <= N; i++) { const q = i / N * 2 - 1, X = (v) => 540 + 640 * Math.sin(q * 1.25) * (1 - 0.1 * v * v), p = (v) => [X(v), sy - 60 + v * 1650], q2 = (i + 1) / N * 2 - 1, X2 = (v) => 540 + 640 * Math.sin(q2 * 1.25) * (1 - 0.1 * v * v);
      if (i < N) { const tone = mix(mix(M.tubD, M.tub, clamp(0.75 - Math.abs(q + 0.12) * 0.6 + j(i, 0.12))), M.water, 0.55); s += fill(rel([[X(0), sy - 70], [X2(0), sy - 70], [X2(1), 1940], [X(1), 1940]]), tone, 0.78); for (let k = 0; k < 6; k++) { const a = lerp(X(0.5), X2(0.5), 0.2 + 0.6 * hash(i * 9 + k)), y = 420 + 1300 * hash(i * 5 + k * 3); gr += `M${r(a)},${r(y)}q${r(j(k, 8))},60 ${r(j(i, 6))},${r(80 + 90 * hash(k + i))}`; } }
      d1 += `M${r(p(0)[0])},${r(p(0)[1])}Q${r(p(0.5)[0] + 6)},${r(p(0.5)[1])} ${r(p(1)[0])},${r(p(1)[1])}`; }
    const hoop = (y, w) => line(`M-20,${y - 60}Q540,${y + 66} 1100,${y - 60}`, mix(M.hoop, M.waterD, 0.45), w) + line(`M-20,${y - 60 - w * 0.4}Q540,${y + 66 - w * 0.4} 1100,${y - 60 - w * 0.4}`, M.waterL, 3, 0.25);
    const fl = "M-20,1775Q540,1690 1100,1775V1960H-20Z"; let fb = ""; for (let i = 0; i < 9; i++) fb += `M${540 + (i - 4) * 120},1730L${540 + (i - 4) * 190},1940`;
    back += clip(below, s + line(gr, M.deep, 3, 0.5) + line(d1, SK.INK, 7, 0.75) + hoop(690, 26) + hoop(1500, 30) + fill(fl, mix(M.tubD, M.waterD, 0.6)) + line(fb + "M-20,1775Q540,1690 1100,1775", SK.INK, 6, 0.7) + g.replace(/id="[^"]+"/, `id="${SK.uid("x")}"`) + fill(below, M.waterD, 0.16));
  } else { let s = ""; for (let i = 0; i < 5; i++) { const y = 900 + i * 210, p = []; for (let x = -60; x <= 1140; x += 150) p.push([x, y + 40 * Math.sin(x / 210 + i * 2 + t * 0.35)]); s += fill(blob(p, false) + "V1960H-60Z", M.deep, 0.24); } back += s; }
  // light shafts, soft, from the surface
  let sh = ""; for (let i = 0; i < 6; i++) { const x = 90 + i * 185 + 34 * Math.sin(t * 0.5 + i * 1.7), w = 30 + 50 * hash(i * 3), l = (sea ? 620 : 1050) + 380 * hash(i * 7), [d, G2] = vgrad([[0, M.waterL, 0.3 * lv * (0.7 + 0.3 * Math.sin(t * 0.9 + i * 2))], [1, M.waterL, 0]], sy, sy + l); sh += d + fill(rel([[x - w * 0.6, sy - 4], [x + w * 0.7, sy + 4], [x + w * 1.7 - 120, sy + l], [x - w * 1.6 - 150, sy + l]]), G2); }
  back += `<g style="mix-blend-mode:screen">${sh}</g>`;
  const l1 = blob(line0, false), l2 = blob(line0.map(([x, y], i) => [x + 16, y + 17 + 5 * Math.sin(i * 1.7 + t * 2)]), false); back += line(l1, SK.INK, 7, 0.55) + line(l1, M.foam, 6, 0.9, ` stroke-dasharray="180 26 90 40"`) + line(l2, M.waterL, 4, 0.5, ` stroke-dasharray="70 40 130 60"`);
  let sp = ""; for (let i = 0; i < 26; i++) { const x = 1080 * hash(i * 3 + 1) + 16 * Math.sin(t * 0.6 + i), y = sy + 60 + ((1500 * hash(i * 5) + t * 9 * (0.5 + hash(i))) % 1500), q = 2 + 3 * hash(i * 9); sp += `M${r(x)},${r(y)}l${r2(q)},${r2(-q)}l${r2(q)},${r2(q * 1.2)}l${r2(-q)},${r2(q)}Z`; }
  const over = clip(below, fill(below, M.water, sea ? 0.26 : 0.15) + net(0, sy + 40, 1080, sea ? 1200 : 1800, t, { c: 210, a: (sea ? 0.16 : 0.3) * lv, w: 3.5, open: 0.4, sq: 0.8 }) + fill(sp, M.foam, 0.4));
  return { back, over, rim: "", light: "", at: { surface: surf, below } };
}
function level(view, t, o) {
  const V = SP.VIEWS[view], rimY = V.rimY, wy = (V.waterY ?? rimY - 170) + (o.level ?? 0), far = wy - 96, hits = ringsOf(o, t), amp = hits.reduce((a, h) => Math.max(a, h.a * Math.exp(-(t - h.t) * 1.6)), 0), wood = [M.tubD, M.tub, M.tubL], moon = SK.level(), lamp = ["hearth", "lamp"].includes(moon[0]) ? 1 - (["hearth", "lamp"].includes(moon[1]) ? 0 : moon[2]) : ["hearth", "lamp"].includes(moon[1]) ? moon[2] : 0;
  setLights([{ x: 960, y: 1180, r: 620, a: 0.75 * lamp, warm: 1 }, { x: 540, y: 1300, r: 640, a: 0.7 * (1 - lamp) }], 0.27);
  const rim = (x) => rimY + 34 * (1 - ((x - 540) / 640) ** 2) - 14, wl = (x) => wy + (3 + 13 * amp) * Math.sin(x / 90 + t * 2.4) + (2 + 7 * amp) * Math.sin(x / 41 - t * 3.3), run = (f, dy = 0, x0 = -40, x1 = 1120, st = 58) => { const p = []; for (let x = x0; x <= x1; x += st) p.push([x, f(x) + dy]); return p; };
  // far side of the tub, water surface
  const ft = (x) => far - 14 + 40 * ((x - 540) / 640) ** 2; let back = "", st = ""; const farD = rel([...run((x) => ft(x) - 44, 0), ...run((x) => ft(x) + 70, 0).reverse()]); let fw = fill(farD, lit(...wood, 540, far, -0.14)); for (let i = 0; i < 13; i++) { const x = -20 + i * 92 + j(i, 12); st += `M${r(x)},${r(ft(x) - 46)}V${r(ft(x) + 72)}`; fw += fill(rel([[x, ft(x) - 44], [x + 90, ft(x + 90) - 44], [x + 90, ft(x + 90) - 12], [x, ft(x) - 12]]), lit(...wood, x + 45, far, 0.08 + j(i, 0.1))); }
  back += clip(farD, fw + line(st, SK.INK, 5) + line(rel(run((x) => ft(x) - 11), false), SK.INK, 4) + line(rel(run((x) => ft(x) + 24), false), SK.INK, 26, 0.35)) + ink(rel(run((x) => ft(x) - 44), false), 7, 3);
  const top = run((x) => ft(x) + 44 + 3 * Math.sin(x / 70 + t * 2)), body = rel([...top, [1140, 1960], [-60, 1960]]), [g, G] = vgrad([[0, mix(M.waterD, M.water, 0.5)], [0.45, M.water], [1, mix(M.waterD, M.deep, 0.3)]], far + 30, rimY + 60);
  const swell = (s, f0, f1, n, col, a) => { let d = ""; for (let i = 0; i < n; i++) { const y = lerp(f0, f1, (i + 0.5) / n + j(i + s, 0.04)), w = lerp(46, 190, (y - far) / (rimY - far)) * (0.5 + 0.8 * hash(i * 3 + s)), x = 1080 * hash(i * 7 + s) + 34 * Math.sin(t * 0.9 + i * 1.3), h = lerp(3, 11, (y - far) / (rimY - far)) * (0.6 + 0.4 * Math.sin(t * 2 + i)) * (1 + amp); d += `M${r(x - w)},${r(y)}Q${r(x)},${r(y - h * 1.6)} ${r(x + w)},${r(y + 2)}Q${r(x)},${r(y + h)} ${r(x - w)},${r(y)}Z`; } return fill(d, col, a); };
  const lightX = lamp > 0.5 ? 900 : 560; let refl = ""; for (let i = 0; i < 9; i++) { const y = far + 66 + i * 25, w = (18 + i * 9) * (0.7 + 0.3 * Math.sin(t * 2.7 + i * 2)); refl += `M${r(lightX - w)},${r(y)}Q${r(lightX + 8 * Math.sin(t * 2 + i))},${r(y - 8)} ${r(lightX + w)},${r(y)}Q${r(lightX)},${r(y + 9)} ${r(lightX - w)},${r(y)}Z`; }
  back += g + fill(body, G) + line(rel(top, false), SK.INK, 4, 0.6) + swell(3, far + 60, rimY, 12, M.waterD, 0.55) + swell(9, far + 56, rimY, 13, M.waterL, 0.42) + fill(refl, lamp > 0.5 ? K.WARM() : M.moonDisc, 0.6);
  // rings where they stand and where something broke the surface
  let rg = "", rg2 = ""; const rings = o.rings ?? Object.values(V.heads).map((h) => h.x); for (const [i, x] of rings.entries()) for (let k = 0; k < 3; k++) { const u = ((t * 0.42 + k / 3 + i * 0.17) % 1), R = 120 + 190 * u; rg += u > 0.86 ? "" : blob(ell(x, wl(x) + 20, R, R * 0.17, 12, (a) => 1 + 0.03 * Math.sin(a * 4 + t * 2 + k), 0.25, Math.PI - 0.25), false); }
  for (const h of hits) { const a = t - h.t; for (let k = 0; k < 3; k++) { const u = a * 1.05 - k * 0.22; if (u > 0 && u < 1.7) rg2 += blob(ell(h.x, wy + 30, 90 + 520 * u, (90 + 520 * u) * 0.2, 16, (q) => 1 + 0.03 * Math.sin(q * 5 + k)), true); } }
  const film = rel([...run(wl), [1140, 1960], [-60, 1960]]), [g2, G2] = vgrad([[0, M.water, 0.62], [0.5, mix(M.water, M.waterD, 0.5), 0.86], [1, M.waterD, 0.97]], wy, rimY + 40); let gl = ""; for (let i = 0; i < 14; i++) gl += glint(1080 * hash(i * 5 + 2), lerp(wy + 16, rimY - 6, hash(i * 3 + 1)), 26, t, i);
  let drops = ""; for (const h of hits) { const a = t - h.t; if (a < 0.75) for (let i = 0; i < 14; i++) { const vx = j(i * 3 + 1, 560) * h.a, vy = -(420 + 620 * hash(i * 7)) * h.a, x = h.x + j(i, 90) + vx * a, y = wy + vy * a + 1500 * a * a, q = 5 + 8 * hash(i); if (y < wy + 30) drops += blob([[x, y - q * 1.6], [x + q, y], [x, y + q], [x - q, y]]); } }
  let over = g2 + fill(film, G2) + swell(5, wy + 26, rimY, 6, M.waterL, 0.32) + line(rg, M.waterL, 5, 0.65) + line(rg2, M.foam, 6, 0.55) + fill(gl, M.foam, 0.8) + fill(drops, M.foam, 0.95) + line(drops, M.waterD, 2.5, 0.8);
  // the near wood
  const rd = rel([...run(rim), ...run((x) => rim(x) + 62).reverse()]), sd = rel([...run((x) => rim(x) + 50), [1120, 1960], [-40, 1960]]); let a1 = "", b1 = "", sm = "", gr = ""; const N = 10;
  for (let i = 0; i < N; i++) { const q0 = i / N * 2 - 1, q1 = (i + 1) / N * 2 - 1, x0 = 540 + 610 * Math.sin(q0 * 1.25), x1 = 540 + 610 * Math.sin(q1 * 1.25), m = (x0 + x1) / 2; b1 += fill(rel([[x0, 1380], [x1 + 1, 1380], [540 + (x1 - 540) * 0.95 + 1, 1960], [540 + (x0 - 540) * 0.95, 1960]]), lit(...wood, m, rimY + 150, j(i, 0.09) - 0.1)); a1 += fill(rel([[x0, rim(x0) - 6], [m, rim(m) - 6], [x1 + 1, rim(x1) - 6], [x1 + 1, rim(x1) + 66], [m, rim(m) + 66], [x0, rim(x0) + 66]]), lit(...wood, m, rimY - 60, 0.16 + j(i + 4, 0.08))); sm += `M${r(x0)},${r(rim(x0))}V${r(rim(x0) + 60)}L${r(540 + (x0 - 540) * 0.95)},1960`; for (let k = 0; k < 5; k++) { const x = lerp(x0, x1, 0.16 + 0.68 * hash(i * 7 + k)), y = rimY + 90 + 330 * hash(i * 3 + k * 5); gr += `M${r(x)},${r(y)}q${r(j(k + i, 6))},${r(30)} ${r(j(k, 5))},${r(50 + 60 * hash(k * 3 + i))}`; } }
  const hoopY = (y, x) => y + 34 * (1 - ((x - 540) / 640) ** 2), hoop = (y, h, s) => { const d = rel([...run((x) => hoopY(y, x)), ...run((x) => hoopY(y + h, x)).reverse()]); let rv = ""; for (const x of [150 + s * 40, 700 + s * 60]) rv += `M${x},${r(hoopY(y + h * 0.5, x))}h.1`; return fill(d, lit(mix(M.hoop, SK.INK, 0.5), M.hoop, mix(M.hoop, M.stoneL, 0.6), 700, y, 0)) + line(rel(run((x) => hoopY(y + 9, x)), false), lit(M.hoop, M.stoneL, E.moonRim, 700, y, 0), 4, 0.6, ` stroke-dasharray="220 40 90 60"`) + ink(d, 6, s + 2) + line(rv, SK.INK, 15); };
  let sp = "", spl = ""; const u = clamp(o.spill ?? 0); if (u > 0.01) for (const [i, x] of [210, 455, 640, 905].entries()) { const L = (150 + 330 * hash(i * 3 + 1)) * clamp(u * 1.3 - i * 0.07), w = 46 + 34 * hash(i * 5), y = rim(x) - 8; if (L < 8) continue; const p = [[x - w * 1.6, y], [x - w * 0.8, y + 30], [x - w * 0.55, y + L * 0.5], [x - w * 0.42 + 5 * Math.sin(t * 7 + i), y + L * 0.92], [x, y + L + 16], [x + w * 0.4, y + L * 0.86], [x + w * 0.5 + 5 * Math.sin(t * 8 + i), y + L * 0.45], [x + w * 0.9, y + 32], [x + w * 1.7, y], [x, y - 16]]; sp += blob(p); spl += `M${r(x - w * 0.3)},${r(y + 26)}q-6,${r(L * 0.3)} 2,${r(L * 0.6)}M${r(x + w * 0.24)},${r(y + 40)}q8,${r(L * 0.2)} 0,${r(L * 0.5)}`; }
  let wet = ""; for (let i = 0; i < 9; i++) { const x = 60 + 120 * i + j(i, 40), v = (t * 0.28 + hash(i * 3)) % 1, y = rim(x) + 64 + 300 * v * v; wet += `M${r(x)},${r(rim(x) + 60)}V${r(y)}`; spl += `M${r(x - 1)},${r(y - 8)}v6`; }
  const rimS = clip(sd, b1 + line(gr, M.tubD, 3.5, 0.8) + line(sm, SK.INK, 6) + hoop(rimY + 130, 46, 1) + hoop(rimY + 356, 50, 2) + fill(rel([...run((x) => rim(x) + 50), ...run((x) => rim(x) + 92).reverse()]), SK.INK, 0.4) + line(wet, M.waterD, 7, 0.35)) + clip(rd, a1 + line(sm, SK.INK, 5) + line(rel(run((x) => rim(x) + 12), false), lit(...wood, 700, rimY - 100, 0.5), 7, 0.7, ` stroke-dasharray="160 30 70 50"`)) + ink(rd, 8, 4) + (sp ? fill(sp, M.water, 0.8) + line(sp, M.waterL, 5, 0.85) : "") + line(spl, M.foam, 4, 0.85);
  return { back, over, rim: rimS, light: "", at: { rim, wl, waterY: wy } };
}
function face(t, o) {
  setLights([{ x: 540, y: 700, r: 900, a: 0.5 }], 0.3); const hits = ringsOf(o, t), wood = [M.tubD, M.tub, M.tubL]; let bt = ""; for (let i = 0; i < 6; i++) { const x = 90 + i * 180; bt += `M${x},0C${r(x + j(i, 30) + 8 * Math.sin(t + i))},600 ${r(x + j(i + 4, 30))},1300 ${x},1920`; }
  const pool = (f, s, dx, dy) => blob(ell(540 + dx, 950 + dy, 620 * f, 1040 * f, 14, (a, i) => 1 + j(s + i, 0.07) + 0.02 * Math.sin(a * 3 + t * 1.1 + s)));
  const back = fill("M0,0H1080V1920H0Z", M.waterD) + fill(pool(0.9, 1, 0, 0), mix(M.waterD, M.water, 0.6)) + fill(pool(0.62, 3, -20, -60), M.water) + line(bt, M.deep, 9, 0.5) + line(bt, M.waterL, 3, 0.14) + net(-60, -60, 1140, 1980, t, { c: 260, a: 0.17, w: 5, open: 0.4 });
  let rg = ""; for (const h of hits) for (let k = 0; k < 3; k++) { const u = (t - h.t) * 0.9 - k * 0.2; if (u > 0) rg += blob(ell(540, 960, 380 + 520 * u, 520 + 640 * u, 16, (a) => 1 + 0.02 * Math.sin(a * 5 + k))); }
  let gl = ""; for (let i = 0; i < 14; i++) gl += glint(1080 * hash(i * 5 + 3), 1920 * hash(i * 7 + 1), 30, t, i); void wood;
  return { back, over: fill("M0,0H1080V1920H0Z", M.water, 0.12) + arcs(540, 960, 640, 1060, t, { n: 16, a: 0.5, w: 7 }) + net(0, 0, 1080, 1920, t, { c: 290, a: 0.24, w: 3.5, open: 0.55, seed: 8 }) + line(rg, M.foam, 6, 0.4) + fill(gl, M.foam, 0.75), rim: "", light: "", at: {} };
}
function small(t, o) {
  const { x, y, rx, ry } = SP.VIEWS.ROOM.tub, u = clamp(o.tip ?? 0), e = u < 1 ? u * u * (3 - 2 * u) + 0.06 * Math.sin(u * Math.PI * 3) * u : 1, ang = -66 * e, h = 190, px = x - rx * 0.82, py = y + h - 6, T = `translate(${px} ${py}) rotate(${r2(ang)}) translate(${-px} ${-py})`, f = clamp(o.fill ?? 1) * clamp(1 - u * 1.4), wood = [M.tubD, M.tub, M.tubL];
  const top = blob(ell(x, y, rx, ry, 20)), inn = blob(ell(x, y + 2, rx - 26, ry - 15, 20)), bd = `M${x - rx},${y}L${r(x - rx * 0.86)},${y + h - 40}Q${x},${y + h + 78} ${r(x + rx * 0.86)},${y + h - 40}L${x + rx},${y}Z`; let b = "", sm = "", gr = "";
  for (let i = 0; i < 9; i++) { const q0 = Math.cos(Math.PI * (1 - i / 9)), q1 = Math.cos(Math.PI * (1 - (i + 1) / 9)), X = (q) => x + q * rx; b += fill(rel([[X(q0), y - 10], [X(q1) + 1, y - 10], [x + q1 * rx * 0.86 + 1, y + h + 60], [x + q0 * rx * 0.86, y + h + 60]]), lit(...wood, X((q0 + q1) / 2) - 40, y + 80, j(i, 0.1) + 0.05)); sm += `M${r(X(q0))},${y}L${r(x + q0 * rx * 0.86)},${y + h + 60}`; gr += `M${r(X((q0 + q1) / 2))},${y + 130}v${r(30 + 30 * hash(i))}`; }
  const hp = (v, w) => { const k = 1 - 0.14 * v, yy = y + h * v; return line(`M${r(x - rx * k)},${r(yy)}Q${x},${r(yy + ry * 1.9)} ${r(x + rx * k)},${r(yy)}`, SK.INK, w + 9) + line(`M${r(x - rx * k)},${r(yy)}Q${x},${r(yy + ry * 1.9)} ${r(x + rx * k)},${r(yy)}`, lit(mix(M.hoop, SK.INK, 0.4), M.hoop, M.stoneL, x, yy), w); };
  let iw = fill(inn, mix(M.tubD, SK.INK, 0.4)), ws = ""; for (let i = 0; i < 14; i++) { const a = Math.PI + i / 13 * Math.PI, X = x + Math.cos(a) * (rx - 26), Y = y + Math.sin(a) * (ry - 15); ws += `M${r(X)},${r(Y)}v70`; } iw += line(ws, SK.INK, 4);
  const wy = y + 16 + 70 * (1 - f), ang2 = -ang * Math.PI / 180, wd = blob(ell(x - 40 * Math.sin(ang2), wy, rx - 34, ry - 22, 18, (a) => 1 + 0.012 * Math.sin(a * 4 + t * 2.6))); if (f > 0.03) iw += fill(wd, mix(M.waterD, M.water, 0.6)) + arcs(x, wy, rx - 40, ry - 26, t * 1.3, { n: 10, a: 0.6, w: 4 }) + ink(wd, 3, 4);
  const G = (s) => `<g transform="${T}">${s}</g>`, sh = fill(blob(ell(x + 30 - 210 * e, y + h + 6, rx + 26 + 40 * e, 64, 14)), SK.INK, 0.45);
  const a = ang * Math.PI / 180, m = [px + (x - px) * Math.cos(a) - (y - py) * Math.sin(a), py + (x - px) * Math.sin(a) + (y - py) * Math.cos(a)];
  const back = sh + G(clip(bd, b + line(gr, M.tubD, 3, 0.8) + line(sm, SK.INK, 5) + hp(0.2, 13) + hp(0.74, 14)) + ink(bd, 7, 2) + fill(top, lit(...wood, x - 60, y, 0.18)) + clip(inn, iw)), rs = []; for (let i = 0; i < 22; i++) { const q = i / 22 * TAU; rs.push(`M${r(x + Math.cos(q) * (rx - 26))},${r(y + Math.sin(q) * (ry - 15))}L${r(x + Math.cos(q) * rx)},${r(y + Math.sin(q) * ry)}`); }
  const low = `M${x - rx - 20},${y + 6}H${x + rx + 20}V${y + 200}H${x - rx - 20}Z`, rim = G(ink(top, 7, 3) + ink(inn, 5, 4) + line(rs.join(""), SK.INK, 3.5) + clip(low, clip(top + inn, fill(top, lit(...wood, x - 60, y, 0.22)) + line(rs.join(""), SK.INK, 3.5)) + line(blob(ell(x, y + 1, rx - 9, ry - 5, 20)), lit(...wood, x, y, 0.45), 4, 0.6)));
  return { back, over: "", rim, light: "", at: { mouth: m, ang, tub: SP.VIEWS.ROOM.tub } };
}
export function tub(view, t = 0, o = {}) { const f = { TUB: fromAbove, UNDER: under, HEAD: (a, b) => under(a, { sea: true, ...b }), RIM: (a, b) => level("RIM", a, b), NOSE: (a, b) => level("NOSE", a, b), FACE: face, ROOM: small }[view]; if (!f) throw new Error(`sk tub: no view "${view}"`); return f(t, o); }
