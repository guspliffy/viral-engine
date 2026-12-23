// Godfather Death: FROST, WAX THAT RUNS, CANDLES (Opus, 23 Dec 2026). Frost tells how far he is, wax tells that he is coming.
// ============================== USAGE ==============================
//   import * as WX from "./legend-gd-wax.mjs";      GD.resetIds(); GD.mood(...) once per frame first. SCREEN px, t = film seconds. Everything is a pure function of its numbers and runs backwards too.
//   Order in a picture: cloth / skin -> frostOn (clipped to it) -> crystals, frostJump on top. Candles: .svg in the set, .glow LAST (screen light), .light for faces.
// FROST
//   frostOn(path, { from: [x, y], to: [x, y], u, size 90, t, seed 1, melt 0, dense 1, skin 1, op 1 }) -> svg
//      path = svg path data of the cloth, wood or skin it creeps over (clip). from -> to = the way it creeps (from = where it starts, to = where the front stands at u 1). u 0..1 in jumps.
//      size = longest feather in px (skin of a face 60, toes 45, quilt 90-130). dense 0.6..1.6. skin 0..1 = strength of the white skin under the feathers. melt 0..1 = it breaks up, beads of water run.
//      u from 1 back to 0 = it runs back the way it came (22C).
//   crystals([[x, y], ...], { u, h 60, t, seed, dir -90, fan 24, gap 0.34 }) -> svg     ice needles that shoot UP out of an edge (footboard top, between toes, hem of the quilt, collar). dir = deg on screen.
//   frostJump({ a: [x, y], b: [x, y], u, size 60, t, seed }) -> svg     u 0-0.4 sparks of ice leap from his finger (a) to her toes (b); 0.3-1 crystals stand up round b and set. Give it 0.3-0.5 s, then start frostOn there.
//   breath({ x, y, t, t0 0, dir -60 (deg), k 100, seed, a 1 }) -> svg     one white breath from a mouth, 1.7 s long; k = px per hh of the head. Call it once per breath.
// WAX (his colour: M.wax; col "candle" = the warm wax of the cave)
//   drop({ x, y0, y1, u, w 16, seed, col }) -> svg     u 0-0.35 swells out of the crack at y0, 0.35-0.85 runs to y1, then sets (gloss goes).
//   runWax(pts, { w 20, u, seed, col, tail 0.7 }) -> svg     a run along pts: runs, stops, sets, runs on over itself (three pushes).
//   waxHands({ fall, melt, t, crawl: null }) -> svg     GP.VIEWS.FLOOR: two broken-off hands. fall 0..1 in from above, clatter, rock, lie (0.7 s); one finger still bends by t. melt 0..1 they sink into two puddles that run together (1.2 s+).
//   puddle({ path = PUDDLE_WAY, u, t, embers 1 }) -> svg     goes on EXACTLY where waxHands({ melt: 1 }) ends (u 0 = the same picture): the puddle crawls along path (points [x, y] on the floor), front edge like slow fingers, two blue embers in it. at.: puddleHead(path, u) -> { x, y, k }.
// CANDLES
//   candle3({ which: "stump" | "tall" | "little", x, y, h, w, burn 0, lean 0, out 0, t, seed, power 1, halo 1 }) -> { svg, glow, light: { x, y, k, col }, at: { wick, top, foot, flame } }
//      x, y = middle of its foot; h = foot to rim, w = width of the wax. Defaults = the box of GP.VIEWS.LEDGE. burn = how much shorter it has got. out 0..1: 0-0.3 spits, 0.3-0.6 shrinks, 0.6 dead, then smoke; run it over 0.8-1.6 s.
//      tall: glow and light are strong; held in a hand: draw the hand's palm behind, thumb and lobes over it. rot (deg) tips it round its foot.
//   caveCandle({ x, y, h, w, t, seed, out 0, age 0..1, lit 1 }) -> same       any other candle of the cave.
//   waxRing({ x, y, w 130 }) -> svg     the ring where the tall one stood.        smokeOut({ x, y, t, u, h 320, k 1, seed }) -> svg     thread of smoke, u 0..1 = its life (about 2.5 s).
//   flameAt({ x, y, h, t, seed, lean, p 1, cold 0 }) -> { svg, light, tip }     one flame on its own; cold 1 = Death's blue-white.
// Weight: frostOn 15-40 KB, candle3 4-7 KB, waxHands / puddle 12-20 KB.
import * as GD from "./legend-gd-look.mjs";
import * as GP from "./legend-gd-plan.mjs";
import { logHand } from "./limbs.mjs";
const { M, E, hash, mix } = GD, R = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (u, a, b) => clamp((u - a) / (b - a)), es = (u, a, b) => ease(seg(u, a, b));
const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); }, f2 = (v) => String(Math.round(v * 100) / 100).replace(/^(-?)0\./, "$1.");
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const wave = (x, s = 0) => 0.6 * Math.sin(x + s * 1.7) + 0.4 * Math.sin(x * 1.73 + s * 3.1 + 1.3);
// closed or open Catmull-Rom, 1 decimal
export function crv(P, closed = false, k = 1 / 6) {
  const N = P.length, q = (i) => (closed ? P[(i + N) % N] : P[clamp(i, 0, N - 1)]); let d = `M${f1(P[0][0])},${f1(P[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2); d += `C${f1(b[0] + (c[0] - a[0]) * k)},${f1(b[1] + (c[1] - a[1]) * k)} ${f1(c[0] - (e[0] - b[0]) * k)},${f1(c[1] - (e[1] - b[1]) * k)} ${f1(c[0])},${f1(c[1])}`; }
  return d + (closed ? "Z" : "");
}
const poly = (P, z = true) => P.map(([x, y], i) => `${i ? "L" : "M"}${f1(x)},${f1(y)}`).join("") + (z ? "Z" : "");
const area = (P) => P.reduce((s, [x, y], i) => { const [a, b] = P[(i + 1) % P.length]; return s + x * b - a * y; }, 0), cw = (P) => (area(P) < 0 ? [...P].reverse() : P);
const fill = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${f2(a)}"` : ""}/>`;
const line = (d, c, w, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${f2(a)}"` : ""}/>`;
const inked = (d, c, w, k = M.ink) => `<path d="${d}" fill="${c}" stroke="${k}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/>`;
const clipTo = (d, inner) => { const id = GD.uid("wc"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// a ribbon through points with a width at each
const ribbon = (P, w) => { const L = [], Q = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, q = w(i / (P.length - 1)) / 2; L.push([p[0] - (dy / l) * q, p[1] + (dx / l) * q]); Q.push([p[0] + (dy / l) * q, p[1] - (dx / l) * q]); }); return cw([...L, ...Q.reverse()]); };
const along = (P) => { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = s[s.length - 1] || 1; return { T, at: (u) => { const d = clamp(u) * T; let i = 1; while (i < P.length - 1 && s[i] < d) i++; const v = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); return [lerp(P[i - 1][0], P[i][0], v), lerp(P[i - 1][1], P[i][1], v)]; } }; };
const smoothPts = (P, m = 6) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < m; j++) { const u = j / m, h = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); o.push([h(0), h(1)]); } } o.push(P[P.length - 1]); return o; };

// ============================================================ FROST
// bounding box of any svg path data
function bbox(d) {
  let x = 0, y = 0, sx = 0, sy = 0, c = "", B = [1e9, 1e9, -1e9, -1e9]; const T = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [], add = (p, q) => { B = [Math.min(B[0], p), Math.min(B[1], q), Math.max(B[2], p), Math.max(B[3], q)]; }; let i = 0; const N = () => +T[i++];
  while (i < T.length) { if (/[a-zA-Z]/.test(T[i])) c = T[i++]; const k = c.toUpperCase(), rel = c !== k, ox = rel ? x : 0, oy = rel ? y : 0;
    if (k === "Z") { x = sx; y = sy; continue; } if (k === "H") { x = ox + N(); add(x, y); continue; } if (k === "V") { y = oy + N(); add(x, y); continue; }
    const m = { M: 1, L: 1, T: 1, Q: 2, S: 2, C: 3 }[k]; if (k === "A") { i += 5; x = ox + N(); y = oy + N(); add(x, y); continue; } if (!m) break;
    let p, q; for (let j = 0; j < m; j++) { p = ox + N(); q = oy + N(); add(p, q); } x = p; y = q; if (k === "M") { sx = x; sy = y; c = rel ? "l" : "L"; } }
  return B;
}
// growth in jumps: monotone, 0 -> 0, 1 -> 1, quick shoots and rests between
const stair = (x) => Math.floor(x) + ease((x - Math.floor(x)) / 0.42);
const jumps = (u, s, N = 5) => { const p = hash(s) * 0.99; return (stair(clamp(u) * N + p) - stair(p)) / (stair(N + p) - stair(p)); };
// one feather of ice, 100 units long, root at 0,0, growing to +x. Same strokes at every g, so a full one can be a <use>.
function feather(v, g) {
  const sd = v * 37 + 5, kind = v % 3, bend = jit(sd, 9), at = (s) => [100 * s, bend * s * s * 1.6 + 1.2 * Math.sin(s * 9 + v)]; let A = "", B = "", C = "";
  const n = kind === 2 ? 5 : 9, tip = at(g), mid = at(g * 0.5), q = (p) => `${f1(p[0])},${f1(p[1])}`; A += `M0,0Q${q([mid[0] * 2 - tip[0] / 2, mid[1] * 2 - tip[1] / 2])} ${q(tip)}`;
  for (let i = 0; i < n; i++) for (const sg of [1, -1]) {
    const s = (i + 0.7 + (sg > 0 ? 0 : 0.45) + jit(sd + i * 3 + sg, 0.2)) / (n + 0.9), gg = clamp((g - s) / 0.22); if (gg <= 0) continue;
    const full = (kind === 1 ? 30 : 38) * Math.pow(Math.sin(Math.PI * Math.pow(clamp(s * 0.9 + 0.08), 0.75)), 0.8) * (0.55 + 0.6 * hash(sd + i * 5 + sg)) * (kind === 2 ? 1.05 : 1), L = full * gg, a = (sg * (48 + jit(sd + i * 7 + sg, 9))) * R, p = at(s), c = Math.cos(a), z = Math.sin(a);
    A += `M${q(p)}l${f1(L * c)},${f1(L * z)}`;
    if (kind !== 2 || i < 3) for (let j = 0; j < 3; j++) { const w = 0.34 + 0.22 * j, tw = clamp((gg - w) / 0.4) * full * (0.34 - 0.07 * j); if (tw < 1.2) continue; for (const m of [0, 1]) { const b = m ? 0 : a + sg * 44 * R; B += `M${f1(p[0] + L * w * c)},${f1(p[1] + L * w * z)}l${f1(tw * Math.cos(b))},${f1(tw * Math.sin(b))}`; } }
    if (i % 2 === 0) C += `M${q(p)}l${f1(L * 0.5 * c)},${f1(L * 0.5 * z)}`;
  }
  return `<path d="${A}" stroke="${E.frostD}" stroke-width="5.6" transform="translate(.9 1.8)" opacity=".75"/><path d="${B}" stroke="${E.frostD}" stroke-width="3.2" transform="translate(.6 1.2)" opacity=".6"/><path d="${A}" stroke="${E.frost}" stroke-width="3.1"/><path d="${B}" stroke="${E.frost}" stroke-width="1.7"/><path d="M0,0L${q(at(g * 0.7))}${C}" stroke="${E.frostL}" stroke-width="1.5"/>`;
}
const star = (x, y, r, a) => (r * a < 0.8 ? "" : `<path d="M${f1(x)},${f1(y - r)}Q${f1(x)},${f1(y)} ${f1(x + r * 0.7)},${f1(y)}Q${f1(x)},${f1(y)} ${f1(x)},${f1(y + r)}Q${f1(x)},${f1(y)} ${f1(x - r * 0.7)},${f1(y)}Q${f1(x)},${f1(y)} ${f1(x)},${f1(y - r)}Z" fill="${E.frostL}" opacity="${f2(a)}"/>`);
const place = (x, y, a, k) => `translate(${f1(x)} ${f1(y)}) rotate(${f1(a)}) scale(${f2(k)})`;
class Ice { // gathers feathers: full ones as copies, growing ones drawn
  constructor() { this.used = new Map(); this.s = ""; }
  add(v, g, x, y, a, L, op = 1) { if (g < 0.03) return; const tr = place(x, y, a, L / 100), o = op < 1 ? ` opacity="${f2(op)}"` : ""; if (g >= 1) { if (!this.used.has(v)) this.used.set(v, GD.uid("ff")); this.s += `<use href="#${this.used.get(v)}" transform="${tr}"${o}/>`; } else this.s += `<g transform="${tr}"${o}>${feather(v, g)}</g>`; }
  svg() { return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>${[...this.used].map(([v, id]) => `<g id="${id}">${feather(v, 1)}</g>`).join("")}</defs>${this.s}</g>`; }
}
export function frostOn(path, o = {}) {
  const { from = [540, 1000], to = [540, 1400], u = 1, size = 90, t = 0, seed = 1, melt = 0, dense = 1, skin = 1, op = 1 } = o; if (u <= 0.002 || melt >= 1) return "";
  const B = bbox(path), dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy) || 1, ax = dx / L, ay = dy / L, nx = -ay, ny = ax, ang = Math.atan2(ay, ax) / R;
  const cs = [[B[0], B[1]], [B[2], B[1]], [B[0], B[3]], [B[2], B[3]]].map(([x, y]) => [(x - from[0]) * ax + (y - from[1]) * ay, (x - from[0]) * nx + (y - from[1]) * ny]), v0 = Math.min(...cs.map((c) => c[1])), v1 = Math.max(...cs.map((c) => c[1])), d0 = Math.min(0, Math.max(-size * 2, Math.min(...cs.map((c) => c[0]))));
  const P = (d, v) => [from[0] + ax * d + nx * v, from[1] + ay * d + ny * v];
  // the front: each lane jumps on its own, long tongues and bays
  const front = (v) => { const q = v / size, l = Math.floor(q), f = q - l, J = (i) => jumps(u, seed * 13 + i * 7.3) * (1 + 0.16 * wave(i * 1.9, seed) * Math.min(1, u * 6)) ; return lerp(J(l), J(l + 1), ease(f)) * L; };
  const edge = (back, sp, out) => { const pts = [], n = Math.max(4, Math.round((v1 - v0) / (size * 0.2))); for (let i = 0; i <= n; i++) { const v = lerp(v0 - 5, v1 + 5, i / n), sd = seed * 31 + i * 3.7 + back; pts.push(P(front(v) - back - size * 0.08 * hash(sd), v)); if (i < n) { const w = v + ((v1 - v0) / n) * (0.35 + 0.3 * hash(sd + 1)), z = size * sp * Math.pow(hash(sd + 2), 1.5); pts.push(P(front(w) - back + z * Math.min(1, u * 8), w + jit(sd + 4, 4))); } } return { d: poly([P(d0 - 20, v0 - 20), ...pts, P(d0 - 20, v1 + 20)]), l: poly(pts, false) }; };
  const e1 = edge(0, 0.3), e2 = edge(size * 0.42, 0.42), a = op * skin * (1 - ease(melt * 1.3)); let s = "";
  if (a > 0.01) s += fill(e1.d, E.frost, 0.3 * a) + (u * L > size * 0.3 ? fill(e2.d, E.frost, 0.3 * a) : "") + line(e1.l, E.frostD, 4, 0.55 * a) + line(e1.l, E.frostL, 2, 0.9 * a);
  // cracks and scratches of rime in the skin
  let sc = "", sl = ""; const gs = size * 0.62, cells = [];
  const nd = Math.ceil((L * 1.2 - d0) / gs), nv = Math.ceil((v1 - v0) / gs);
  for (let i = 0; i < nd; i++) for (let j = 0; j <= nv; j++) { const sd = seed * 17 + i * 53 + j * 7.7, d = d0 + (i + 0.5 + jit(sd, 0.42)) * gs, v = v0 + (j + jit(sd + 1, 0.42)) * gs, [x, y] = P(d, v); if (x < B[0] - size || x > B[2] + size || y < B[1] - size || y > B[3] + size) continue; cells.push([d, v, x, y, sd]); }
  const cap = Math.min(1, 130 / Math.max(1, cells.length)), ice = new Ice(); let beads = "", gl = "";
  for (const [d, v, x, y, sd] of cells) {
    const F = front(v), over = (F - d) / size; if (over <= 0) continue;
    if (hash(sd + 6) < 0.75) { const th = (ang + jit(sd + 7, 70)) * R, l = size * (0.1 + 0.16 * hash(sd + 8)) * clamp(over * 2); (hash(sd + 9) > 0.5 ? (sl += `M${f1(x + 9)},${f1(y - 7)}l${f1(l * Math.cos(th))},${f1(l * Math.sin(th))}`) : (sc += `M${f1(x - 9)},${f1(y + 7)}l${f1(l * Math.cos(th))},${f1(l * Math.sin(th))}l${f1(l * 0.5 * Math.cos(th + 1.2))},${f1(l * 0.5 * Math.sin(th + 1.2))}`)); }
    if (hash(sd + 2) > 0.72 * dense * cap) continue;
    const big = hash(sd + 3), Lf = size * (0.42 + 0.75 * big * big), g0 = clamp(over / (0.55 + 0.3 * big)), mg = 1 - ease((melt * 1.5 - hash(sd + 5) * 0.5) / 0.6), g = Math.min(1, g0) * mg;
    ice.add(Math.floor(hash(sd + 4) * 6), g > 0.995 ? 1 : g, x, y, ang + jit(sd + 10, 52), Lf);
    if (melt > 0.05 && hash(sd + 11) > 0.45) { const m = clamp(melt * 1.4 - hash(sd + 12) * 0.4), r = size * 0.05 * Math.sin(Math.PI * clamp(m)) * (0.6 + 0.6 * hash(sd + 13)), yy = y + size * 0.9 * m * m; if (r > 0.6) beads += `<path d="M${f1(x)},${f1(yy - r * 2.6)}Q${f1(x + r * 1.1)},${f1(yy - r * 0.3)} ${f1(x + r)},${f1(yy)}A${f1(r)},${f1(r)} 0 0 1 ${f1(x - r)},${f1(yy)}Q${f1(x - r * 1.1)},${f1(yy - r * 0.3)} ${f1(x)},${f1(yy - r * 2.6)}Z" fill="${E.tear}" stroke="${E.frostD}" stroke-width="1.5"/>`; }
    if (hash(sd + 14) > 0.7) { const tw = Math.pow(Math.max(0, Math.sin(t * (1.1 + hash(sd + 15)) + hash(sd + 16) * 9)), 8) * mg; gl += star(x + ax * Lf * 0.5, y + ay * Lf * 0.5, size * 0.16, tw); }
  }
  // the quick needles right at the front
  let nee = "", neeD = ""; const m = Math.round((v1 - v0) / (size * 0.17)); for (let i = 0; i <= m; i++) { const sd = seed * 71 + i * 2.9, v = lerp(v0, v1, (i + jit(sd, 0.4)) / m), F = front(v), [x, y] = P(F - size * 0.12, v), l = size * (0.14 + 0.34 * Math.pow(hash(sd + 1), 2)) * Math.min(1, u * 8) * (1 - melt), th = (ang + jit(sd + 2, 34)) * R; if (l < 3) continue; const ex = l * Math.cos(th), ey = l * Math.sin(th); nee += `M${f1(x)},${f1(y)}l${f1(ex)},${f1(ey)}`; if (l > size * 0.26) for (const q of [0.45, 0.66]) for (const g of [1, -1]) nee += `M${f1(x + ex * q)},${f1(y + ey * q)}l${f1(l * 0.24 * Math.cos(th + g * 0.8))},${f1(l * 0.24 * Math.sin(th + g * 0.8))}`; neeD = nee; }
  s += line(sc, E.frostD, Math.max(1.5, size * 0.022), 0.55 * a) + line(sl, E.frostL, Math.max(1.5, size * 0.02), 0.6 * a) + line(neeD, E.frostD, Math.max(3, size * 0.05), 0.6 * (1 - melt)) + ice.svg() + line(nee, E.frostL, Math.max(1.6, size * 0.024)) + beads + gl;
  return `<g${op < 1 ? ` opacity="${f2(op)}"` : ""}>${clipTo(path, s)}</g>`;
}
// ice needles standing up out of an edge
export function crystals(ln, { u = 1, h = 60, t = 0, seed = 1, dir = -90, fan = 24, gap = 0.34 } = {}) {
  if (u <= 0) return ""; const A = along(ln), n = Math.max(1, Math.round(A.T / (h * gap))), L = []; for (let i = 0; i <= n; i++) { const sd = seed * 19 + i * 5.3, v = clamp((i + jit(sd, 0.4)) / n), w = clamp((u * 1.35 - 0.35 * hash(sd + 1)) / 0.65), g = w <= 0 ? 0 : 1 - Math.pow(1 - w, 3) + 0.16 * Math.sin(Math.PI * w) * (1 - w), big = Math.pow(hash(sd + 2), 1.4); L.push([big, v, g, sd]); }
  let back = "", s = "", gl = ""; const ice = new Ice(); for (const [big, v, g, sd] of L) { if (g < 0.03) continue; const [x, y] = A.at(v), l = h * (0.32 + 0.7 * big) * g, a = (dir + jit(sd + 3, fan)) * R, w = l * 0.1 + 2, c = Math.cos(a), z = Math.sin(a), q = (p, r) => [x + p * c - r * z, y + p * z + r * c];
    if (big > 0.42) ice.add(3 + (Math.floor(hash(sd + 4) * 9) % 3), g > 0.995 ? 1 : clamp(g), x, y, a / R + jit(sd + 5, 12), h * (0.6 + 0.6 * big));
    const T = [q(-3, -w), q(l * 0.72, -w * 0.62), q(l, 0), q(l * 0.6, w * 0.7), q(-3, w)]; s += `<path d="${poly(T)}" fill="${E.frost}" stroke="${mix(E.frostD, M.ink, 0.45)}" stroke-width="2.4" stroke-linejoin="round"/>` + fill(poly([q(-3, 0), q(l, 0), q(l * 0.6, w * 0.7), q(-3, w)]), E.frostD, 0.85) + line(poly([q(l * 0.1, -w * 0.45), q(l * 0.66, -w * 0.32)], false), E.frostL, 2); if (big > 0.55) gl += star(...q(l * 0.9, 0), h * 0.16, Math.pow(Math.max(0, Math.sin(t * 1.7 + sd)), 6) + clamp(1 - Math.abs(u - 0.6) * 5)); }
  return ice.svg() + back + s + gl;
}
export function frostJump({ a = [0, 0], b = [0, 0], u = 0, size = 60, t = 0, seed = 1 } = {}) {
  if (u <= 0) return ""; const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1, nx = -dy / D, ny = dx / D; let s = "", gl = "";
  // a brittle thread of ice that spans the gap and bursts
  const g = seg(u, 0.04, 0.24), off = seg(u, 0.34, 0.6); if (g > 0 && off < 1) for (let k = 0; k < 3; k++) { const n = 6, P = []; for (let i = 0; i <= n; i++) { const v = i / n; if (v < off || v > g + 0.001) continue; const w = Math.sin(Math.PI * v) * size * 0.3 * (k - 1) + (i % n ? jit(seed + k * 9 + i, size * 0.11) : 0); P.push([a[0] + dx * v + nx * w, a[1] + dy * v + ny * w]); } if (P.length > 1) s += line(poly(P, false), E.frostD, size * 0.1, 0.7) + line(poly(P, false), E.frostL, size * 0.045); }
  for (let i = 0; i < 15; i++) { const sd = seed * 7 + i * 3.3, v = seg(u, 0.02 + 0.2 * hash(sd), 0.3 + 0.28 * hash(sd + 1)); if (v <= 0 || v >= 1) continue; const e = 1 - Math.pow(1 - v, 1.6), w = jit(sd + 2, size * 0.75) * Math.sin(Math.PI * e), x = lerp(a[0], b[0] + jit(sd + 5, size * 0.6), e) + nx * w, y = lerp(a[1], b[1] + jit(sd + 6, size * 0.2), e) + ny * w, l = size * (0.13 + 0.16 * hash(sd + 3)), an = Math.atan2(dy, dx) + jit(sd + 4, 0.7), c = Math.cos(an), z = Math.sin(an); s += `<path d="${poly([[x + l * c, y + l * z], [x - l * 0.28 * z, y + l * 0.28 * c], [x - l * c, y - l * z], [x + l * 0.28 * z, y - l * 0.28 * c]])}" fill="${E.frostL}" stroke="${E.frostD}" stroke-width="2.4"/>`; }
  const hit = seg(u, 0.26, 0.62); if (hit > 0 && hit < 1) { let r = ""; for (let i = 0; i < 9; i++) { const an = (i / 9) * TAU + jit(seed + i, 0.3), p = size * (0.2 + 0.9 * ease(hit)), q = p + size * 0.3 * (1 - hit); r += `M${f1(b[0] + p * Math.cos(an))},${f1(b[1] + p * 0.6 * Math.sin(an))}L${f1(b[0] + q * Math.cos(an))},${f1(b[1] + q * 0.6 * Math.sin(an))}`; } s += line(r, E.frostL, size * 0.06, 1 - hit); gl += star(b[0], b[1], size * 0.55 * Math.sin(Math.PI * hit), 1); }
  return s + crystals([[b[0] - size * 0.7, b[1] + size * 0.05], [b[0], b[1] + size * 0.14], [b[0] + size * 0.7, b[1] + size * 0.05]], { u: seg(u, 0.32, 1), h: size * 1.05, t, seed: seed + 3, fan: 42, gap: 0.2 }) + gl;
}
export function breath({ x = 0, y = 0, t = 0, t0 = 0, dir = -60, k = 100, seed = 1, a = 1 } = {}) {
  const T = 1.7, u = (t - t0) / T; if (u <= 0 || u >= 1) return ""; const c = Math.cos(dir * R), z = Math.sin(dir * R); let s = "";
  for (let i = 0; i < 4; i++) { const v = seg(u, i * 0.07, 0.62 + i * 0.126); if (v <= 0 || v >= 1) continue; const d = k * (0.12 + (0.85 - 0.13 * i) * (1 - Math.pow(1 - v, 2))), px = x + c * d + k * 0.07 * jit(seed + i) * v, py = y + z * d - k * 0.22 * v * v, r = k * (0.05 + (0.2 - 0.025 * i) * Math.pow(v, 0.7)), P = [], n = 9; for (let j = 0; j < n; j++) { const an = (j / n) * TAU + v * 0.7, q = r * (1 + 0.2 * wave(j * 2.1 + v * 3, seed + i)) * (j % 2 ? 0.86 : 1.1); P.push([px + q * 1.2 * Math.cos(an), py + q * 0.85 * Math.sin(an)]); }
    const al = a * Math.sin(Math.PI * Math.pow(v, 0.6)) * 0.34; s += fill(crv(P, true), E.frost, al) + fill(crv(P.map(([p, q]) => [lerp(px, p, 0.55) - r * 0.16, lerp(py, q, 0.5) - r * 0.2]), true), E.frostL, al * 0.9); }
  return s;
}

// ============================================================ FLAMES, SMOKE, CANDLES
const PROF = [[0, 0.36], [0.1, 0.82], [0.24, 1], [0.4, 0.86], [0.58, 0.54], [0.76, 0.26], [0.9, 0.09], [1, 0]];
export function flameAt({ x = 0, y = 0, h = 100, t = 0, seed = 1, lean = 0, p = 1, cold = 0, fat = 0.36 } = {}) {
  if (p <= 0.01) return { svg: "", light: { x, y, k: 0, col: E.halo }, tip: [x, y] };
  const fk = 0.93 + 0.05 * wave(t * 5.1, seed) + 0.03 * wave(t * 13, seed + 4), H = h * (0.3 + 0.7 * p) * (fk + 0.05), W = H * fat * (1 + 0.05 * wave(t * 6.3, seed + 2)) * (1 + 0.5 * (1 - p)), ln = lean + 0.1 * wave(t * 1.2, seed + 7);
  const sx = (v) => x + H * (ln * 0.55 * v * v + 0.06 * v * v * Math.sin(v * 3 - t * 7.5 + seed * 2.1)), body = (k, w, up) => { const L = [], Q = []; for (const [v, q] of PROF) { const z = v * k + up, yy = y + H * 0.05 - z * H, c = sx(z); L.push([c - (W * q * w) / 2, yy]); Q.push([c + (W * q * w) / 2, yy]); } return crv([...L, ...Q.reverse().slice(1)], true, 0.15); };
  const c1 = mix(E.flame, "#ff6a1c", 0.55), svg = cold ? fill(body(1, 1, 0), E.emberHalo) + fill(body(0.82, 0.74, 0.01), E.ember) + fill(body(0.55, 0.46, 0.04), E.emberCore) : fill(body(1, 1, 0), c1) + fill(body(0.86, 0.8, 0.012), E.flame) + fill(body(0.6, 0.55, 0.05), E.flameCore) + (h > 40 ? `<ellipse cx="${f1(x)}" cy="${f1(y - H * 0.03)}" rx="${f1(W * 0.2)}" ry="${f1(H * 0.05)}" fill="${mix("#ff6a1c", E.emberHalo, 0.45)}" opacity=".75"/>` : "");
  return { svg, light: { x: sx(0.4), y: y - H * 0.4, k: p * fk, col: cold ? E.ember : E.halo }, tip: [sx(1), y - H * 0.95] };
}
// the painted light round a flame: three hand-cut shapes, never a blur
const haloOf = (x, y, r, a, seed, t) => { if (a <= 0.01) return ""; let s = ""; [[1, 0.1], [0.62, 0.14], [0.34, 0.2]].forEach(([k, q], j) => { const P = [], n = 12; for (let i = 0; i < n; i++) { const an = (i / n) * TAU, rr = r * k * (1 + jit(seed + j * 17 + i, 0.06) + 0.025 * wave(t * 4 + i, seed + j)); P.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr]); } s += `<path d="${crv(P, true)}" fill="${E.halo}" opacity="${f2(q * a)}"/>`; }); return `<g style="mix-blend-mode:screen">${s}</g>`; };
export function smokeOut({ x = 0, y = 0, t = 0, u = 0.5, h = 320, k = 1, seed = 1, a = 0.75 } = {}) {
  if (u <= 0.01 || u >= 1) return ""; const top = ease(u * 1.7), low = ease((u - 0.55) / 0.45) * 0.9, n = 16, th = (q, w, ph) => { const P = []; for (let i = 0; i <= n; i++) { const v = lerp(low, top, i / n); if (top <= low + 0.02) return ""; P.push([x + h * (0.12 * v * Math.sin(v * 7.5 - t * 2.1 + seed + ph) + 0.05 * v * v * wave(v * 13 - t * 3, seed + ph) + 0.05 * v), y - v * h]); } return crv(ribbon(P, (s) => h * w * (0.2 + 1.2 * s) * Math.pow(Math.sin(Math.PI * clamp(s * 0.93 + 0.04)), 0.7) * k), true, 0.15); };
  const al = a * (1 - ease((u - 0.7) / 0.3)), d1 = th(0, 0.05, 0), d2 = th(1, 0.026, 0.9), d3 = th(0, 0.012, 0.12); return (d1 ? fill(d1, E.smoke, al * 0.55) : "") + (d2 ? fill(d2, E.smoke, al * 0.5) : "") + (d3 ? fill(d3, mix(E.smoke, "#ffffff", 0.6), al * 0.8) : "");
}
const wick = (x, y, l, w, bend, glow = 0) => { const q = `M${f1(x)},${f1(y + l * 0.25)}Q${f1(x - bend * 0.3)},${f1(y - l * 0.5)} ${f1(x + bend)},${f1(y - l)}`; return line(q, M.ink, w * 1.5) + line(q, M.wick, w * 0.6) + (glow > 0.01 ? `<circle cx="${f1(x + bend)}" cy="${f1(y - l)}" r="${f1(w * 0.95)}" fill="${mix("#ff5a1c", E.flame, 0.35)}" opacity="${f2(glow)}"/><circle cx="${f1(x + bend)}" cy="${f1(y - l)}" r="${f1(w * 0.45)}" fill="${E.flameCore}" opacity="${f2(glow)}"/>` : ""); };
// one wax body: straight sides that sag, broken rim, runs, a foot that spread. All shapes together get one ink line.
function waxBody({ x, y, h, w, seed, age, c, cS, cL, lw, lit, foot = 0.35, warm = 1 }) {
  const top = y - h, l = x - w / 2, r = x + w / 2, J = (i, a) => jit(seed * 7.7 + i, a), ry = w * 0.12, sag = w * 0.05;
  const rimL = [[l + w * 0.02, top + ry * (0.3 + J(1, 0.5))], [l + w * 0.2, top - ry * (0.35 + J(2, 0.45))], [x + J(3, w * 0.08), top - ry * (0.55 + J(4, 0.4))], [r - w * 0.2, top - ry * (0.3 + J(5, 0.5))], [r - w * 0.02, top + ry * (0.3 + J(6, 0.6))]];
  const fw = w * foot * (0.6 + age), P = [...rimL, [r + J(7, sag), y - h * 0.62], [r + sag + J(8, sag), y - h * 0.28], [r + w * 0.05, y - Math.min(h * 0.12, w * 0.2)], [r + fw * (0.75 + J(9, 0.2)), y + w * 0.02], [r + fw * 0.4, y + w * 0.1], [x + J(10, w * 0.2), y + w * 0.13], [l - fw * 0.4, y + w * 0.1], [l - fw * (0.7 + J(11, 0.25)), y + w * 0.015], [l - w * 0.05, y - Math.min(h * 0.12, w * 0.2)], [l - sag + J(12, sag), y - h * 0.3], [l + J(13, sag), y - h * 0.6]];
  const body = crv(cw(P), true, 0.15), runs = [], nr = Math.round(2 + age * 3); for (let i = 0; i < nr; i++) { const q = (i + 0.5 + J(20 + i, 0.3)) / nr, px = lerp(l, r, q) + (q < 0.3 ? -w * 0.045 : q > 0.7 ? w * 0.045 : 0), rw = w * (0.085 + 0.055 * hash(seed + i * 3)), L = Math.min(h * 0.92, w * (0.5 + 2.6 * age * hash(seed * 3 + i * 5.1) + 0.5 * hash(seed + i))), y0 = top + ry * 0.4; runs.push([px, rw, y0, L]); }
  const runD = runs.map(([px, rw, y0, L]) => poly(cw([[px - rw, y0 - rw], [px + rw, y0 - rw], [px + rw * 0.72, y0 + L * 0.55]])).slice(0, -1) + `L${f1(px + rw * 1.05)},${f1(y0 + L - rw)}A${f1(rw * 1.05)},${f1(rw * 1.25)} 0 0 1 ${f1(px - rw * 1.05)},${f1(y0 + L - rw)}L${f1(px - rw * 0.72)},${f1(y0 + L * 0.55)}Z`).join("");
  let s = inked(body + runD, c, lw), inn = fill(poly([[x + w * 0.2, top - w], [r + fw * 2, top - w], [r + fw * 2, y + w], [x - w * 0.02, y + w], [x + w * 0.1, y - h * 0.2], [x + w * 0.16, y - h * 0.6]]), cS);
  if (warm * lit > 0.01) { const g = Math.min(h * 0.5, w * 1.15); inn += fill(crv([[l - w, top - w * 0.3], [r + w, top - w * 0.3], [r + w * 0.3, top + g * 0.5], [x + w * 0.1, top + g], [l - w * 0.3, top + g * 0.62]], true), mix(cL, E.flame, 0.5), 0.55 * lit * warm) + fill(crv([[l - w, top - w * 0.3], [r + w, top - w * 0.3], [r + w * 0.2, top + g * 0.2], [x, top + g * 0.42], [l - w * 0.2, top + g * 0.26]], true), mix(cL, E.flameCore, 0.6), 0.75 * lit * warm); }
  for (const [px, rw, y0, L] of runs) inn += fill(`M${f1(px + rw * 1.1)},${f1(y0 + rw)}Q${f1(px + rw * 0.9)},${f1(y0 + L * 0.6)} ${f1(px + rw * 1.2)},${f1(y0 + L - rw)}Q${f1(px + rw * 0.9)},${f1(y0 + L + rw)} ${f1(px - rw * 0.4)},${f1(y0 + L + rw * 0.7)}Q${f1(px + rw * 1.9)},${f1(y0 + L + rw * 1.6)} ${f1(px + rw * 2)},${f1(y0 + L)}L${f1(px + rw * 1.7)},${f1(y0 + rw)}Z`, mix(cS, M.ink, 0.3), 0.75) + line(`M${f1(px - rw * 0.4)},${f1(y0 + L * 0.3)}L${f1(px - rw * 0.45)},${f1(y0 + L - rw)}`, cL, rw * 0.5);
  inn += line(`M${f1(l + w * 0.1)},${f1(top + h * 0.34)}L${f1(l + w * 0.09)},${f1(top + h * 0.62)}M${f1(l + w * 0.1)},${f1(top + h * 0.68)}v${f1(h * 0.05)}`, cL, w * 0.045, 0.9) + line(`M${f1(l - fw * 0.5)},${f1(y + w * 0.02)}Q${f1(l)},${f1(y + w * 0.075)} ${f1(x)},${f1(y + w * 0.085)}`, cL, w * 0.035, 0.7);
  s += clipTo(body + runD, inn);
  s += `<ellipse cx="${f1(x)}" cy="${f1(top + ry * 0.35)}" rx="${f1(w * 0.36)}" ry="${f1(ry * 0.6)}" fill="${mix(cS, "#ff8a2c", 0.45 * lit)}"/>` + `<ellipse cx="${f1(x - w * 0.02)}" cy="${f1(top + ry * 0.55)}" rx="${f1(w * 0.27)}" ry="${f1(ry * 0.32)}" fill="${mix(cL, E.flame, 0.4 * lit)}"/>`;
  return s;
}
// out 0..1 -> { p, lean, spit, ember, smoke }
const dying = (o, t, sd) => ({ p: o <= 0 ? 1 : (o < 0.3 ? 1 - 0.45 * Math.abs(Math.sin(o * 52 + sd)) * Math.sin(Math.PI * clamp(o / 0.3)) : lerp(0.9, 0, ease((o - 0.3) / 0.3))), lean: o > 0 && o < 0.6 ? 0.55 * Math.sin(o * 41 + sd) * Math.sin((Math.PI * o) / 0.6) : 0, spit: o > 0.02 && o < 0.45, ember: o > 0.4 ? clamp((o - 0.4) / 0.15) * (1 - ease((o - 0.8) / 0.2)) : 0, smoke: clamp((o - 0.5) / 0.5) * 0.8 });
const spits = (x, y, h, o, sd) => { let s = ""; for (let i = 0; i < 9; i++) { const v = (o * 6 + hash(sd + i)) % 1, an = (-90 + jit(sd + i * 3 + Math.floor(o * 6 + hash(sd + i)) * 7, 75)) * R, d = h * (0.35 + 0.8 * v), px = x + d * Math.cos(an), py = y - h * 0.2 + d * Math.sin(an) + h * 0.5 * v * v, l = h * 0.13 * (1 - v); if (l < 1.5) continue; s += line(`M${f1(px)},${f1(py)}l${f1(-l * Math.cos(an))},${f1(-l * Math.sin(an))}`, i % 2 ? E.flame : E.flameCore, Math.max(2, h * 0.035)); } return s; };
const turn = (s, rot, x, y) => (rot ? `<g transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})">${s}</g>` : s);
const spin = ([a, b], rot, x, y) => { const c = Math.cos(rot * R), z = Math.sin(rot * R); return [x + (a - x) * c - (b - y) * z, y + (a - x) * z + (b - y) * c]; };
export function caveCandle(o = {}) {
  const { x = 540, y = 1400, h: h0 = 200, w = 60, t = 0, seed = 1, out = 0, age = 0.5, lit = 1, lean = 0, burn = 0, halo = 1, rot = 0 } = o, h = h0 * (1 - 0.5 * burn), D = dying(out, t, seed), p = D.p * lit;
  const c = o.c ?? mix(M.stump, M.stumpL, hash(seed * 1.3) * 0.7), cS = o.cS ?? mix(M.stumpS, M.rockD, 0.25), cL = o.cL ?? M.stumpL, lw = o.lw ?? clamp(w * 0.055, 3.5, 7), fh = o.flame ?? w * (1.15 + 0.25 * hash(seed + 2)), top = y - h, wl = w * 0.2, bend = w * 0.05 * (o.wickBend ?? jit(seed + 5)), wx = x + bend, wy = top - wl * 0.72;
  const f = flameAt({ x: wx, y: wy, h: fh, t, seed, lean: (rot ? -rot / 60 : 0) + lean + D.lean, p }), svg = waxBody({ x, y, h, w, seed, age, c, cS, cL, lw, lit: p, foot: o.foot }) + wick(x, top, wl, Math.max(3, w * 0.07), bend, D.ember) + f.svg + (D.spit ? spits(wx, wy, fh, out, seed) : ""), hr = fh * 2.1 * halo, L = spin([f.light.x, f.light.y], rot, x, y);
  return { svg: turn(svg, rot, x, y) + (D.smoke > 0 ? smokeOut({ x: spin([wx, wy], rot, x, y)[0], y: spin([wx, wy], rot, x, y)[1], t, u: D.smoke, h: Math.max(180, fh * 3.2), seed }) : ""), glow: halo ? haloOf(L[0], L[1], hr * (0.6 + 0.4 * p), clamp(p * 1.1), seed, t) : "", light: { ...f.light, x: L[0], y: L[1], r: hr }, at: { wick: spin([wx, wy], rot, x, y), top: spin([x, top], rot, x, y), foot: [x, y], flame: L } };
}
// THE THREE. stump: wide, yellow, collapsed; tall: straight, bright, big flame; little: thin, short, white
export function candle3(o = {}) {
  const B = GP.VIEWS.LEDGE.at[o.which ?? "tall"], { which = "tall", x = B.x, y = B.y, h = B.h, w = B.w, burn = 0, lean = 0, out = 0, t = 0, power = 1, halo = 1, rot = 0 } = o;
  if (which === "tall") return caveCandle({ x, y, h, w, burn, lean, out, t, lit: power, halo: 1.15 * halo, rot, seed: o.seed ?? 41, age: 0.12, foot: 0.12, flame: w * 1.62, c: mix(M.stumpL, M.nshirt, 0.35), cS: mix(M.stumpS, M.stump, 0.5), cL: E.glint, wickBend: 0.3 });
  if (which === "little") return caveCandle({ x, y, h, w, burn, lean, out, t, lit: power, halo: 1.3 * halo, rot, seed: o.seed ?? 23, age: 0, foot: 0.05, flame: w * 1.3, c: M.nshirt, cS: mix(M.nshirtS, M.nshirt, 0.35), cL: "#ffffff", wickBend: 0, lw: clamp(w * 0.09, 3.5, 7) });
  // the stump: a slumped heap in a wide pool, a broken crater, the wick leaning in its own melted wax
  const sd = o.seed ?? 5, D = dying(out, t, sd), p = D.p * power * (1 - 0.55 * burn), H = h * (1 - 0.55 * burn), c = mix(M.stump, "#d8a040", 0.42), cS = mix(M.stumpS, "#7a4a2c", 0.45), cL = mix(M.stumpL, "#ffd880", 0.4), lw = clamp(w * 0.028, 3.5, 7), X = (v) => x + v * w, Y = (v) => y - v * H, yy = (v) => y + v * w;
  const P = [[-0.26, 0.8], [-0.17, 1.0], [-0.03, 0.9], [0.09, 0.98], [0.2, 0.84], [0.27, 0.66], [0.31, 0.4]].map(([a, b]) => [X(a), Y(b)]).concat([[X(0.44), Y(0.17)], [X(0.72), yy(0.0)], [X(0.66), yy(0.07)], [X(0.4), yy(0.075)], [X(0.22), yy(0.115)], [X(-0.02), yy(0.08)], [X(-0.3), yy(0.12)], [X(-0.52), yy(0.075)], [X(-0.76), yy(0.045)], [X(-0.66), yy(-0.02)], [X(-0.42), Y(0.2)], [X(-0.33), Y(0.45)]]), d = crv(P, true, 0.16);
  const lobe = (a, b, r, s) => `M${f1(X(a - r))},${f1(Y(b))}L${f1(X(a + r))},${f1(Y(b))}L${f1(X(a + r * 1.1))},${f1(Y(s))}A${f1(w * r * 1.1)},${f1(w * r * 1.2)} 0 0 1 ${f1(X(a - r * 1.1))},${f1(Y(s))}Z`, rs = [[-0.21, 0.72, 0.045, 0.2], [-0.06, 0.8, 0.05, 0.34], [0.13, 0.75, 0.042, 0.12]], runD = rs.map((q) => lobe(...q)).join("");
  let inn = fill(poly([[X(0.1), Y(1.3)], [X(1), Y(1.3)], [X(1), yy(0.3)], [X(-0.1), yy(0.3)], [X(0.08), Y(0.1)], [X(0.14), Y(0.5)]]), cS) + fill(crv([[X(-0.7), yy(0.05)], [X(-0.3), yy(0.07)], [X(0.2), yy(0.055)], [X(0.7), yy(0.03)], [X(0.5), yy(0.2)], [X(-0.5), yy(0.2)]], true), cS, 0.9);
  if (p > 0.02) inn += fill(crv([[X(-0.4), Y(1.2)], [X(0.34), Y(1.2)], [X(0.24), Y(0.72)], [X(0.02), Y(0.5)], [X(-0.24), Y(0.68)]], true), mix(cL, "#ff9a3c", 0.45), 0.7 * p);
  for (const [a, b, r, s] of rs) inn += line(`M${f1(X(a + r * 1.2))},${f1(Y(b - 0.1))}L${f1(X(a + r * 1.35))},${f1(Y(s))}Q${f1(X(a + r))},${f1(Y(s) + w * r * 1.7)} ${f1(X(a - r * 0.4))},${f1(Y(s) + w * r * 1.6)}`, mix(cS, M.ink, 0.35), w * 0.014, 0.9) + line(`M${f1(X(a - r * 0.35))},${f1(Y(b - 0.12))}L${f1(X(a - r * 0.4))},${f1(Y(s))}`, cL, w * 0.02);
  inn += line(`M${f1(X(-0.62))},${f1(yy(0.012))}Q${f1(X(-0.46))},${f1(yy(-0.03))} ${f1(X(-0.38))},${f1(yy(-0.075))}M${f1(X(-0.6))},${f1(yy(0.045))}q${f1(w * 0.1)},${f1(w * 0.02)} ${f1(w * 0.2)},${f1(w * 0.012)}M${f1(X(0.44))},${f1(yy(0.012))}q${f1(w * 0.08)},${f1(w * 0.02)} ${f1(w * 0.16)},0`, cL, w * 0.017, 0.95);
  const cy = Y(0.86), pool = `<ellipse cx="${f1(X(0.0))}" cy="${f1(cy)}" rx="${f1(w * 0.185)}" ry="${f1(w * 0.05)}" fill="${mix(cS, M.ink, 0.35)}"/><ellipse cx="${f1(X(0.0))}" cy="${f1(cy + w * 0.012)}" rx="${f1(w * 0.16)}" ry="${f1(w * 0.034)}" fill="${mix(mix(cS, "#c8782c", 0.5), "#ff9a3c", 0.4 * p)}"/>` + line(`M${f1(X(-0.1))},${f1(cy + w * 0.016)}q${f1(w * 0.07)},${f1(w * 0.018)} ${f1(w * 0.15)},${f1(w * 0.006)}`, p > 0.1 ? E.flame : cL, w * 0.012, 0.9);
  const wl = w * 0.085, bx = w * 0.035, wx = X(0.0) + bx, wy = cy - wl * 0.95, fh = w * 0.25 * (1 - 0.35 * burn), f = flameAt({ x: wx, y: wy, h: fh, t, seed: sd, lean: lean + 0.12 + D.lean, p, fat: 0.42 }), hr = w * 0.55 * halo;
  return { svg: inked(d + runD, c, lw) + clipTo(d + runD, inn) + pool + wick(X(0), cy, wl, Math.max(3, w * 0.026), bx, Math.max(D.ember, 0)) + f.svg + (D.spit ? spits(wx, wy, fh * 1.6, out, sd) : "") + (D.smoke > 0 ? smokeOut({ x: wx, y: wy, t, u: D.smoke, h: w * 1.7, seed: sd }) : ""), glow: halo ? haloOf(f.light.x, f.light.y, hr * (0.55 + 0.45 * p), clamp(p * 0.9), sd, t) : "", light: { ...f.light, k: f.light.k * 0.35, r: hr }, at: { wick: [wx, wy], top: [x, Y(0.9)], foot: [x, y], flame: [f.light.x, f.light.y] } };
}
export function waxRing({ x = GP.VIEWS.LEDGE.at.tall.x, y = GP.VIEWS.LEDGE.at.tall.y, w = GP.VIEWS.LEDGE.at.tall.w, seed = 3 } = {}) {
  const ell = (rx, ry, a, s) => { const P = []; for (let i = 0; i < 16; i++) { const an = (i / 16) * TAU, q = 1 + jit(s + i * 3.1, a); P.push([x + rx * q * Math.cos(an), y + ry * q * Math.sin(an)]); } return P; }, c = mix(M.stumpL, M.nshirt, 0.35), o = ell(w * 0.68, w * 0.17, 0.1, seed), i = ell(w * 0.47, w * 0.1, 0.04, seed + 40), d = crv(o, true) + crv([...i].reverse(), true);
  return `<g transform="translate(0 ${f1(w * 0.02)})">` + `<path d="${crv(o.map(([p, q]) => [p, q + w * 0.045]), true)}" fill="${M.stumpS}" stroke="${M.ink}" stroke-width="${f1(clamp(w * 0.08, 5, 11))}" stroke-linejoin="round" paint-order="stroke"/>` + fill(crv(o, true), c) + fill(crv(i, true), mix(M.stumpS, M.rock, 0.55)) + fill(crv(i.map(([p, q]) => [p + w * 0.03, q + w * 0.035]), true), mix(M.stump, M.rock, 0.35), 0.8) + line(crv(i, true), M.ink, clamp(w * 0.025, 2, 4)) + line(`M${f1(x - w * 0.56)},${f1(y + w * 0.03)}Q${f1(x - w * 0.3)},${f1(y + w * 0.14)} ${f1(x + w * 0.05)},${f1(y + w * 0.14)}`, E.glint, w * 0.03, 0.9) + `</g>`;
}
