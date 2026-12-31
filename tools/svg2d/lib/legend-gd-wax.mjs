// Godfather Death: FROST, WAX THAT RUNS, CANDLES (Opus, 23 Dec 2026). Frost tells how far he is, wax tells that he is coming.
// ============================== USAGE ==============================
//   import * as WX from "./legend-gd-wax.mjs";      GD.resetIds(); GD.mood(...) once per frame first. SCREEN px, t = film seconds. Everything is a pure function of its numbers and runs backwards too.
//   Order in a picture: cloth / skin -> frostOn (clipped to it) -> crystals, frostJump on top. Candles: .svg in the set, .glow LAST (screen light), .light for faces.
// FROST
//   frostOn(path, { from: [x, y], to: [x, y], u, size 90, t, seed 1, melt 0, dense 1, skin 1, op 1 }) -> svg
//      path = svg path data of the cloth, wood or skin it creeps over (clip). from -> to = the way it creeps (from = where it starts, to = where the front stands at u 1). u 0..1 in jumps.
//      size = longest feather in px (skin of a face 60, toes 45, quilt 90-130). dense 0.6..1.6. skin 0..1 = strength of the white skin under the feathers. melt 0..1 = it breaks up, beads of water run. It covers half of the ink line: draw the outline of the thing once more after it, or pass the path 4-6 px smaller.
//      u from 1 back to 0 = it runs back the way it came (22C).
//   crystals([[x, y], ...], { u, h 60, t, seed, dir -90, fan 24, gap 0.34 }) -> svg     ice needles that shoot UP out of an edge (footboard top, between toes, hem of the quilt, collar). dir = deg on screen.
//   frostJump({ a: [x, y], b: [x, y], u, size 60, t, seed }) -> svg     u 0-0.4 sparks of ice leap from his finger (a) to her toes (b); 0.3-1 crystals stand up round b and set. Give it 0.3-0.5 s, then start frostOn there.
//   breath({ x, y, t, t0 0, dir -60 (deg), k 100, seed, a 1 }) -> svg     one white breath from a mouth, 1.7 s long; k = px per hh of the head. Call it once per breath.
// WAX (his colour: M.wax; col "candle" = the warm wax of the cave)
//   drop({ x, y0, y1, u, w 16, seed, col }) -> svg     u 0-0.35 swells out of the crack at y0, 0.35-0.85 runs to y1, then sets (gloss goes).
//   runWax(pts, { w 20, u, seed, col, tail 0.7 }) -> svg     a run along pts: runs, stops, sets, runs on over itself (three pushes).
//   waxHands({ fall, melt, t, crawl: null }) -> svg     GP.VIEWS.FLOOR: two broken-off hands. fall 0..1 in from above, clatter, rock, lie (0.7 s); one finger still bends by t. melt 0..1 they sink into two puddles that run together (1.2 s+).
//   puddle({ path = PUDDLE_WAY, u, t, embers 1 }) -> svg     goes on EXACTLY where waxHands({ melt: 1 }) ends (u 0 = the same picture): the puddle crawls along path (points [x, y] on the floor), front edge like slow fingers, two blue embers in it.      puddleHead(path, u) -> { x, y, k } where its front is.
// CANDLES
//   candle3({ which: "stump" | "tall" | "little", x, y, h, w, burn 0, lean 0, out 0, t, seed, power 1, halo 1 }) -> { svg, glow, light: { x, y, k, col }, at: { wick, top, foot, flame } }
//      x, y = middle of its foot; h = foot to rim, w = width of the wax. Defaults = the box of GP.VIEWS.LEDGE. burn = how much shorter it has got. out 0..1: 0-0.3 spits, 0.3-0.6 shrinks, 0.6 dead, then smoke; run it over 0.8-1.6 s.
//      tall: glow and light are strong; held in a hand: draw the hand's palm behind, thumb and lobes over it. rot (deg) tips it round its foot.
//   caveCandle({ x, y, h, w, t, seed, out 0, age 0..1, lit 1 }) -> same       any other candle of the cave.
//   waxRing({ x, y, w 130 }) -> svg     the ring where the tall one stood.        smokeOut({ x, y, t, u, h 320, k 1, seed }) -> svg     thread of smoke, u 0..1 = its life (about 2.5 s).
//   flameAt({ x, y, h, t, seed, lean, p 1, cold 0 }) -> { svg, light, tip }     one flame on its own; cold 1 = Death's blue-white.
// Weight: frostOn 15-40 KB, candle3 4-7 KB, waxHands / puddle 10-20 KB.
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
  const n = kind === 2 ? 4 : 6, tip = at(g), mid = at(g * 0.5), q = (p) => `${f1(p[0])},${f1(p[1])}`; A += `M0,0Q${q([mid[0] * 2 - tip[0] / 2, mid[1] * 2 - tip[1] / 2])} ${q(tip)}`;
  for (let i = 0; i < n; i++) for (const sg of [1, -1]) {
    const s = (i + 0.7 + (sg > 0 ? 0 : 0.45) + jit(sd + i * 3 + sg, 0.2)) / (n + 0.9), gg = clamp((g - s) / 0.22); if (gg <= 0) continue;
    const full = (kind === 1 ? 34 : 44) * Math.pow(Math.sin(Math.PI * Math.pow(clamp(s * 0.9 + 0.08), 0.75)), 0.8) * (0.55 + 0.6 * hash(sd + i * 5 + sg)) * (kind === 2 ? 1.05 : 1), L = full * gg, a = (sg * (48 + jit(sd + i * 7 + sg, 9))) * R, p = at(s), c = Math.cos(a), z = Math.sin(a);
    A += `M${q(p)}l${f1(L * c)},${f1(L * z)}`;
    if (kind !== 2 || i < 3) for (let j = 0; j < 2; j++) { const w = 0.38 + 0.28 * j, tw = clamp((gg - w) / 0.34) * full * (0.36 - 0.1 * j); if (tw < 1.2) continue; for (const m of [0, 1]) { const b = m ? 0 : a + sg * 44 * R; B += `M${f1(p[0] + L * w * c)},${f1(p[1] + L * w * z)}l${f1(tw * Math.cos(b))},${f1(tw * Math.sin(b))}`; } }
    if (i % 2 === 0) C += `M${q(p)}l${f1(L * 0.5 * c)},${f1(L * 0.5 * z)}`;
  }
  return `<path d="${A}" stroke="${E.frostD}" stroke-width="3.4" transform="translate(.8 1.4)" opacity=".7"/><path d="${B}" stroke="${E.frostD}" stroke-width="2" transform="translate(.6 1)" opacity=".5"/><path d="${A}" stroke="${E.frost}" stroke-width="2.1"/><path d="${B}" stroke="${E.frost}" stroke-width="1.3"/><path d="M0,0L${q(at(g * 0.7))}${C}" stroke="${E.frostL}" stroke-width="1.4"/>`;
}
const star = (x, y, r, a) => (r * a < 0.8 ? "" : `<path d="M${f1(x)},${f1(y - r)}Q${f1(x)},${f1(y)} ${f1(x + r * 0.7)},${f1(y)}Q${f1(x)},${f1(y)} ${f1(x)},${f1(y + r)}Q${f1(x)},${f1(y)} ${f1(x - r * 0.7)},${f1(y)}Q${f1(x)},${f1(y)} ${f1(x)},${f1(y - r)}Z" fill="${E.frostL}" opacity="${f2(a)}"/>`);
const place = (x, y, a, k) => `translate(${f1(x)} ${f1(y)}) rotate(${f1(a)}) scale(${f2(k)})`;
class Ice { // gathers feathers: full ones as copies, growing ones drawn
  constructor() { this.used = new Map(); this.s = ""; }
  add(v, g, x, y, a, L, op = 1) { if (g < 0.03 || op < 0.03) return; const tr = place(x, y, a, L / 100), o = op < 1 ? ` opacity="${f2(op)}"` : ""; if (g >= 1) { if (!this.used.has(v)) this.used.set(v, GD.uid("ff")); this.s += `<use href="#${this.used.get(v)}" transform="${tr}"${o}/>`; } else this.s += `<g transform="${tr}"${o}>${feather(v, g)}</g>`; }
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
  const e1 = edge(0, 0.3), e2 = edge(size * 0.42, 0.42), a = op * skin * (1 - ease(melt)); let s = "";
  if (a > 0.01) s += fill(e1.d, E.frost, 0.2 * a) + (u * L > size * 0.3 ? fill(e2.d, E.frost, 0.17 * a) : "") + line(e1.l, E.frostD, 4, 0.55 * a) + line(e1.l, E.frostL, 2, 0.9 * a);
  // cracks and scratches of rime in the skin
  let sc = "", sl = ""; const gs = size * 0.62, cells = [];
  const nd = Math.ceil((L * 1.2 - d0) / gs), nv = Math.ceil((v1 - v0) / gs);
  for (let i = 0; i < nd; i++) for (let j = 0; j <= nv; j++) { const sd = seed * 17 + i * 53 + j * 7.7, d = d0 + (i + 0.5 + jit(sd, 0.42)) * gs, v = v0 + (j + jit(sd + 1, 0.42)) * gs, [x, y] = P(d, v); if (x < B[0] - size || x > B[2] + size || y < B[1] - size || y > B[3] + size) continue; cells.push([d, v, x, y, sd]); }
  const cap = Math.min(1, 130 / Math.max(1, cells.length)), ice = new Ice(); let beads = "", gl = "";
  for (const [d, v, x, y, sd] of cells) {
    const F = front(v), over = (F - d) / size; if (over <= 0) continue;
    if (hash(sd + 6) < 0.75) { const th = (ang + jit(sd + 7, 70)) * R, l = size * (0.1 + 0.16 * hash(sd + 8)) * clamp(over * 2); (hash(sd + 9) > 0.5 ? (sl += `M${f1(x + 9)},${f1(y - 7)}l${f1(l * Math.cos(th))},${f1(l * Math.sin(th))}`) : (sc += `M${f1(x - 9)},${f1(y + 7)}l${f1(l * Math.cos(th))},${f1(l * Math.sin(th))}l${f1(l * 0.5 * Math.cos(th + 1.2))},${f1(l * 0.5 * Math.sin(th + 1.2))}`)); }
    if (hash(sd + 2) > 0.8 * dense * cap) continue;
    const big = hash(sd + 3), Lf = size * (0.5 + 0.85 * big * big), g0 = clamp(over / (0.55 + 0.3 * big)), mg = 1 - ease((melt * 1.7 - hash(sd + 5) * 0.7) / 0.95), g = g0;
    ice.add(Math.floor(hash(sd + 4) * 6), g > 0.995 ? 1 : g, x, y, ang + jit(sd + 10, 52), Lf * (0.35 + 0.65 * mg), mg);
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
    if (big > 0.6) ice.add(3 + (Math.floor(hash(sd + 4) * 9) % 3), g > 0.995 ? 1 : clamp(g), x, y, a / R + jit(sd + 5, 12), h * (0.55 + 0.45 * big));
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
  const T = 1.7, u = (t - t0) / T; if (u <= 0 || u >= 1) return ""; const c = Math.cos(dir * R), z = Math.sin(dir * R); let d = "", d2 = "";
  for (let i = 0; i < 6; i++) { const v = seg(u, i * 0.05, 1); if (v <= 0) continue; const q = k * (0.08 + (0.95 - 0.13 * i) * (1 - Math.pow(1 - v, 2.2))), sw = k * 0.16 * v * wave(v * 3 + i * 1.3, seed), px = x + c * q - z * sw, py = y + z * q + c * sw - k * 0.2 * v * v, r = k * (0.035 + (0.19 - 0.02 * i) * Math.pow(v, 0.65)) * (1 - 0.55 * es(v, 0.7, 1)), P = [], n = 12; for (let j = 0; j < n; j++) { const an = (j / n) * TAU, w = r * (1 + 0.13 * wave(j * 1.05 + v * 2, seed + i)); P.push([px + w * 1.15 * Math.cos(an), py + w * 0.9 * Math.sin(an)]); }
    d += crv(cw(P), true); d2 += crv(cw(P.map(([p, w]) => [lerp(px, p, 0.62) - r * 0.16, lerp(py, w, 0.55) - r * 0.22])), true); }
  const al = a * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.55)), 0.8); return fill(d, E.frost, al * 0.34) + fill(d2, E.frostL, al * 0.3);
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
// the light round a flame: one soft disc (a gradient, no filter), breathing with the flame
const haloOf = (x, y, r, a, seed, t) => { if (a <= 0.01) return ""; const id = GD.uid("hl"), q = r * (1 + 0.03 * wave(t * 4, seed)); return `<radialGradient id="${id}"><stop offset="0" stop-color="${E.flame}" stop-opacity=".62"/><stop offset=".22" stop-color="${E.halo}" stop-opacity=".34"/><stop offset=".55" stop-color="${E.halo}" stop-opacity=".12"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></radialGradient><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(q)}" fill="url(#${id})" opacity="${f2(a)}" style="mix-blend-mode:screen"/>`; };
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
const dying = (o, t, sd) => ({ p: o <= 0 ? 1 : (o < 0.3 ? 1 - 0.45 * Math.abs(Math.sin(o * 52 + sd)) * Math.sin(Math.PI * clamp(o / 0.3)) : lerp(1, 0, ease((o - 0.3) / 0.3))), lean: o > 0 && o < 0.6 ? 0.55 * Math.sin(o * 41 + sd) * Math.sin((Math.PI * o) / 0.6) : 0, spit: o > 0.02 && o < 0.45, ember: o > 0.4 ? clamp((o - 0.4) / 0.15) * (1 - ease((o - 0.8) / 0.2)) : 0, smoke: clamp((o - 0.5) / 0.5) * 0.8 });
const spits = (x, y, h, o, sd) => { let s = ""; for (let i = 0; i < 9; i++) { const v = (o * 6 + hash(sd + i)) % 1, an = (-90 + jit(sd + i * 3 + Math.floor(o * 6 + hash(sd + i)) * 7, 75)) * R, d = h * (0.35 + 0.8 * v), px = x + d * Math.cos(an), py = y - h * 0.2 + d * Math.sin(an) + h * 0.5 * v * v, l = h * 0.2 * (1 - v); if (l < 1.5) continue; s += line(`M${f1(px)},${f1(py)}l${f1(-l * Math.cos(an))},${f1(-l * Math.sin(an))}`, i % 2 ? E.flame : E.flameCore, Math.max(2.5, h * 0.055)); } return s; };
const turn = (s, rot, x, y) => (rot ? `<g transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})">${s}</g>` : s);
const spin = ([a, b], rot, x, y) => { const c = Math.cos(rot * R), z = Math.sin(rot * R); return [x + (a - x) * c - (b - y) * z, y + (a - x) * z + (b - y) * c]; };
export function caveCandle(o = {}) {
  const { x = 540, y = 1400, h: h0 = 200, w = 60, t = 0, seed = 1, out = 0, age = 0.5, lit = 1, lean = 0, burn = 0, halo = 1, rot = 0 } = o, h = h0 * (1 - 0.5 * burn), D = dying(out, t, seed), p = D.p * lit;
  const c = o.c ?? mix(mix(M.stump, M.stumpL, 0.3 + hash(seed * 1.3) * 0.6), E.flame, 0.13), cS = o.cS ?? mix(M.stumpS, M.rockL, 0.55), cL = o.cL ?? M.stumpL, lw = o.lw ?? clamp(w * 0.055, 3.5, 7), fh = o.flame ?? w * (1.15 + 0.25 * hash(seed + 2)), top = y - h, wl = w * 0.2, bend = w * 0.05 * (o.wickBend ?? jit(seed + 5)), wx = x + bend, wy = top - wl * 0.72;
  const f = flameAt({ x: wx, y: wy, h: fh, t, seed, lean: (rot ? -rot / 60 : 0) + lean + D.lean, p }), svg = waxBody({ x, y, h, w, seed, age, c, cS, cL, lw, lit: p, foot: o.foot }) + wick(x, top, wl, Math.max(3, w * 0.07), bend, D.ember) + f.svg + (D.spit ? spits(wx, wy, fh, out, seed) : ""), hr = fh * 2.1 * halo, L = spin([f.light.x, f.light.y], rot, x, y);
  return { svg: turn(svg, rot, x, y) + (D.smoke > 0 ? smokeOut({ x: spin([wx, wy], rot, x, y)[0], y: spin([wx, wy], rot, x, y)[1], t, u: D.smoke, h: Math.max(180, fh * 3.2), seed }) : ""), glow: halo ? haloOf(L[0], L[1], hr * (0.6 + 0.4 * p), clamp(p * 1.1), seed, t) : "", light: { ...f.light, x: L[0], y: L[1], r: hr }, at: { wick: spin([wx, wy], rot, x, y), top: spin([x, top], rot, x, y), foot: [x, y], flame: L } };
}
// THE THREE. stump: wide, yellow, collapsed; tall: straight, bright, big flame; little: thin, short, white
export function candle3(o = {}) {
  const B = GP.VIEWS.LEDGE.at[o.which ?? "tall"], { which = "tall", x = B.x, y = B.y, h = B.h, w = B.w, burn = 0, lean = 0, out = 0, t = 0, power = 1, halo = 1, rot = 0 } = o;
  if (which === "tall") return caveCandle({ x, y, h, w, burn, lean, out, t, lit: power, halo: 1.15 * halo, rot, seed: o.seed ?? 41, age: 0.12, foot: 0.12, flame: w * 1.62, c: mix(mix(M.stumpL, M.nshirt, 0.35), E.flame, 0.1), cS: mix(mix(M.stumpS, M.stump, 0.5), M.rockL, 0.28), cL: E.glint, wickBend: 0.3 });
  if (which === "little") return caveCandle({ x, y, h, w, burn, lean, out, t, lit: power, halo: 1.3 * halo, rot, seed: o.seed ?? 23, age: 0, foot: 0.05, flame: w * 1.3, c: mix(M.nshirt, "#ffffff", 0.45), cS: mix(M.nshirtS, "#ffffff", 0.3), cL: "#ffffff", wickBend: 0, lw: clamp(w * 0.09, 3.5, 7) });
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

// ============================================================ WAX THAT RUNS
const waxCols = (col) => (col === "candle" ? { c: mix(M.stumpL, E.flame, 0.12), s: mix(M.stumpS, M.rock, 0.35), l: E.glint } : { c: M.wax, s: M.waxS, l: M.waxL });
export function drop({ x = 540, y0 = 600, y1 = 800, u = 0, w = 16, seed = 1, col = "wax" } = {}) {
  if (u <= 0) return ""; const C = waxCols(col), sw = 1 - Math.pow(1 - seg(u, 0, 0.35), 2), rn = seg(u, 0.35, 0.85), stick = rn + 0.045 * Math.sin(rn * TAU * 2.5) * (1 - rn), y = lerp(y0 + w * 1.7 * sw, y1, ease(clamp(stick)) * 0.55 + clamp(stick) * 0.45), r = w * (0.35 + 0.65 * sw) * (1 + 0.18 * Math.sin(Math.PI * rn)), L = y - y0, wob = (v) => x + jit(seed, 2) + w * 0.35 * wave(v * 2.4 + 1, seed) * Math.min(1, L / (w * 6)), gl = 1 - 0.75 * es(u, 0.85, 1);
  const n = Math.max(3, Math.min(9, Math.round(L / 26))), l = [], q = []; for (let i = 0; i <= n; i++) { const v = i / n, yy = lerp(y0 - w * 0.2, y - r * 0.7, v), ww = lerp(w * 0.62 * sw, r * 0.72, Math.pow(v, 2.4)) * (1 - 0.32 * Math.sin(Math.PI * v) * Math.min(1, L / (w * 5))); l.push([wob(v) - ww, yy]); q.push([wob(v) + ww, yy]); }
  const cx = wob(1), P = [...l, [cx - r, y + r * 0.15], [cx - r * 0.66, y + r * 0.92], [cx, y + r * 1.2], [cx + r * 0.66, y + r * 0.92], [cx + r, y + r * 0.15], ...q.reverse()], d = crv(cw(P), true, 0.15);
  return inked(d, C.c, clamp(w * 0.16, 2.6, 6)) + clipTo(d, fill(crv(ribbon([...Array(5)].map((_, i) => [wob(i / 4) + lerp(w * 0.5, r * 0.75, i / 4), lerp(y0 - w, y + r * 0.4, i / 4)]).concat([[cx + r * 0.1, y + r * 1.15]]), () => w * 0.8), true), C.s, 0.95)) + line(`M${f1(cx - r * 0.42)},${f1(y - r * 0.55)}Q${f1(cx - r * 0.62)},${f1(y)} ${f1(cx - r * 0.36)},${f1(y + r * 0.45)}`, C.l, w * 0.2, gl) + `<circle cx="${f1(cx - r * 0.3)}" cy="${f1(y - r * 0.05)}" r="${f1(w * 0.12)}" fill="#ffffff" opacity="${f2(gl)}"/>`;
}
export function runWax(pts, { w = 20, u = 1, seed = 1, col = "wax", tail = 0.7 } = {}) {
  if (u <= 0) return ""; const C = waxCols(col), A = along(smoothPts(pts.length > 2 ? pts : [pts[0], [(pts[0][0] + pts[1][0]) / 2 + w * 0.3, (pts[0][1] + pts[1][1]) / 2], pts[1]]), 5);
  // three pushes: each a new run over the set one, thinner and further
  let s = "", under = ""; [[0, 0.34, 0.42, 1], [0.3, 0.68, 0.76, 0.84], [0.62, 1, 1, 0.72]].forEach(([a, b, to, k], j) => { const v = seg(u, a, b); if (v <= 0) return; const e = (1 - Math.pow(1 - v, 2.2)) * to, L = e * A.T, ww = w * k, n = Math.max(3, Math.min(16, Math.round(L / (w * 0.9)))), P = [...Array(n + 1)].map((_, i) => A.at((i / n) * e)), wd = (q) => ww * (lerp(1, tail, q) * (0.5 + 0.5 * ease((q * L) / (w * 1.1))) + 0.1 * wave(q * L / (w * 2.2), seed + j) + 0.75 * Math.exp(-Math.pow((1 - q) * L / (ww * 0.9) - 0.55, 2) * 1.6) * Math.min(1, L / ww)), [hx, hy] = P[n], [px, py] = P[n - 1], l = Math.hypot(hx - px, hy - py) || 1, ex = (hx - px) / l, ey = (hy - py) / l;
    const r = wd(1) / 2, cap = [[hx + ex * r * 0.75 - ey * r * 0.62, hy + ey * r * 0.75 + ex * r * 0.62], [hx + ex * r * 1.15, hy + ey * r * 1.15], [hx + ex * r * 0.75 + ey * r * 0.62, hy + ey * r * 0.75 - ex * r * 0.62]];
    const Lh = P.map((p, i) => { const a2 = P[Math.max(0, i - 1)], b2 = P[Math.min(n, i + 1)], dx = b2[0] - a2[0], dy = b2[1] - a2[1], m = Math.hypot(dx, dy) || 1, q = wd(i / n) / 2; return [[p[0] - (dy / m) * q, p[1] + (dx / m) * q], [p[0] + (dy / m) * q, p[1] - (dx / m) * q], [p[0] - dy / m, p[1] + dx / m]]; });
    const d = crv(cw([...Lh.map((q) => q[0]), ...cap, ...Lh.map((q) => q[1]).reverse()]), true, 0.15), side = Lh.map((q, i) => { const m = [lerp(q[0][0], q[1][0], 0.5), lerp(q[0][1], q[1][1], 0.5)], rt = q[0][0] > q[1][0] ? q[0] : q[1]; return [lerp(m[0], rt[0], 0.72), lerp(m[1], rt[1], 0.72)]; }), hi = Lh.map((q) => { const m = [lerp(q[0][0], q[1][0], 0.5), lerp(q[0][1], q[1][1], 0.5)], lt = q[0][0] > q[1][0] ? q[1] : q[0]; return [lerp(m[0], lt[0], 0.5), lerp(m[1], lt[1], 0.5)]; });
    const set = es(u, b, b + 0.1); under += inked(d, C.c, clamp(w * 0.16, 2.8, 7)); s += inked(d, C.c, clamp(w * 0.05, 1.2, 2.6), mix(C.s, M.ink, 0.55)) + clipTo(d, line(crv([...side, [hx + ex * r * 1.1, hy + ey * r * 1.1]]), C.s, ww * 0.42)) + line(crv(hi.slice(Math.floor(n * 0.5), n + 1)), C.l, w * 0.14, 0.95 - 0.35 * set) + (set < 1 ? `<circle cx="${f1(hx - r * 0.3)}" cy="${f1(hy - r * 0.1)}" r="${f1(w * 0.13)}" fill="#ffffff" opacity="${f2(1 - set)}"/>` : ""); });
  return under + s;
}

// ---- soft shapes: capsules joined like one body of wax (signed distance + marching squares). caps: [x0, y0, x1, y1, r0, r1, group], floor units (y already divided by the squash); caps of one group are one limb (no swelling at its joints)
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
function outline(caps, k, step = 9) {
  caps = caps.filter((c) => Math.max(c[4], c[5]) > 1.2); if (!caps.length) return [];
  const f = (x, y) => { let d = 1e9, g = 1e9, id = null; for (const [a, b, c, e, r0, r1, gr] of caps) { const px = x - a, py = y - b, qx = c - a, qy = e - b, h = clamp((px * qx + py * qy) / (qx * qx + qy * qy || 1)), q = Math.hypot(px - qx * h, py - qy * h) - lerp(r0, r1, h); if (gr !== undefined && gr === id) g = Math.min(g, q); else { d = smin(d, g, k); g = q; id = gr ?? null; } } return smin(d, g, k); };
  const m = k * 0.4 + 14, x0 = Math.floor((Math.min(...caps.map((c) => Math.min(c[0] - c[4], c[2] - c[5]))) - m) / step) * step, y0 = Math.floor((Math.min(...caps.map((c) => Math.min(c[1] - c[4], c[3] - c[5]))) - m) / step) * step, x1 = Math.max(...caps.map((c) => Math.max(c[0] + c[4], c[2] + c[5]))) + m, y1 = Math.max(...caps.map((c) => Math.max(c[1] + c[4], c[3] + c[5]))) + m, nx = Math.ceil((x1 - x0) / step), ny = Math.ceil((y1 - y0) / step);
  const V = []; for (let j = 0; j <= ny; j++) { const r = []; for (let i = 0; i <= nx; i++) r.push(f(x0 + i * step, y0 + j * step) || 1e-6); V.push(r); }
  const nxt = new Map(), pt = new Map(), E1 = (i, j, s) => { const key = (s === 0 || s === 2 ? "h" : "v") + (s === 1 ? i + 1 : i) + "," + (s === 2 ? j + 1 : j); if (!pt.has(key)) { const [a, b, c, e] = s === 0 ? [i, j, i + 1, j] : s === 1 ? [i + 1, j, i + 1, j + 1] : s === 2 ? [i, j + 1, i + 1, j + 1] : [i, j, i, j + 1], p = V[b][a], q = V[e][c], u = p / (p - q); pt.set(key, [x0 + lerp(a, c, u) * step, y0 + lerp(b, e, u) * step]); } return key; };
  const T = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[2, 0]], 10: [[0, 1], [2, 3]], 11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]] };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = (V[j][i] < 0 ? 1 : 0) | (V[j][i + 1] < 0 ? 2 : 0) | (V[j + 1][i + 1] < 0 ? 4 : 0) | (V[j + 1][i] < 0 ? 8 : 0); for (const [a, b] of T[c] ?? []) nxt.set(E1(i, j, a), E1(i, j, b)); }
  const loops = []; while (nxt.size) { const s = nxt.keys().next().value; let c = s; const L = []; while (nxt.has(c)) { L.push(pt.get(c)); const q = nxt.get(c); nxt.delete(c); c = q; } if (L.length > 5) loops.push(L); }
  return loops;
}
const SQ = 0.38;   // a puddle on this floor: as high as .38 of its width
const rnd = (P, sq) => { let x = 0, y = 0; return P.map(([a, b], i) => { a = Math.round(a * 10) / 10; b = Math.round(b * sq * 10) / 10; const s = i ? `${i === 1 ? "l" : " "}${f1(a - x)},${f1(b - y)}` : `M${f1(a)},${f1(b)}`; x = a; y = b; return s; }).join("") + "z"; };
// one body of his wax, painted like his hands: ink, a thin cold rim low right, one hard shadow, the lit top. caps in SCREEN px; sq 1 = round limbs (a hand), SQ = lies flat (a puddle). threads = more path data (counter-clockwise like the outline), shadow = transform of what it throws on the floor
function goo(caps, k, { sq = SQ, lw = 6.5, step = 8, threads = "", marks = "", sh = [-7, -6], shadow = "translate(5 9)" } = {}) {
  const Ls = outline(caps.map((c) => [c[0], c[1] / sq, c[2], c[3] / sq, c[4], c[5], c[6]]), k, step); if (!Ls.length) return ""; const d = Ls.map((L) => rnd(L, sq)).join("") + threads, id = GD.uid("go"), use = (tr, a) => `<use href="#${id}"${tr ? ` transform="${tr}"` : ""} ${a}/>`;
  return `<defs><path id="${id}" d="${d}"/><clipPath id="${id}c"><use href="#${id}"/></clipPath></defs>` + use(shadow, `fill="${M.ink}" opacity=".36"`) + use("", `fill="${E.rimCold}" stroke="${M.ink}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round" paint-order="stroke"`)
    + `<g clip-path="url(#${id}c)">${use("translate(-3.5 -2.5)", `fill="${M.waxS}"`)}${use(`translate(${f1(sh[0])} ${f1(sh[1])})`, `fill="${M.wax}"`)}${marks}</g>`;
}
// two broken-off hands: the hands of shot 12 (thumb + three long thick lobes), px at w 420, y down, 0,0 = the palm. chains [x, y, r] from the palm out.
// 1 lies on its back, palm up, lobes half curled like a dead spider's; 2 lies on its side, thumb up, the lobes shut round nothing
const HANDS = [
  { ...GP.VIEWS.FLOOR.at.hand1, s: 1, ang: 13, base: 62, go: [70, 24], palm: [[-148, 6, 35], [-96, 2, 43], [-38, -4, 57], [16, -10, 52]], lobes: [[[8, -46, 32], [88, -104, 28], [156, -146, 25], [192, -200, 21], [170, -248, 15]], [[24, -14, 33], [116, -38, 29], [206, -58, 26], [266, -104, 22], [268, -158, 15]], [[10, 24, 32], [104, 42, 28], [190, 50, 25], [246, 28, 21], [270, -12, 15]], [[-84, 20, 33], [-66, 84, 30], [-14, 124, 26], [56, 124, 19], [84, 108, 14]]], bends: 0, hollow: "M-34,52C-20,26 -22,0 -44,-22",
    thr: [[[-150, -14], [-206, -34], [-246, -22], [-262, 14], 11], [[-160, 2], [-226, 4], [-284, 30], [-318, 26], 14], [[-156, 20], [-198, 40], [-226, 72], [-216, 98], 10], [[-150, 32], [-172, 58], [-178, 84], [-170, 96], 7]] },
  { ...GP.VIEWS.FLOOR.at.hand2, s: 2, ang: -7, base: 66, go: [-90, -140], palm: [[150, 4, 35], [98, 2, 43], [42, -2, 55], [-8, -2, 52]], lobes: [[[0, -36, 33], [-94, -78, 30], [-186, -70, 28], [-252, -18, 22], [-262, 42, 15]], [[-12, -4, 34], [-92, -18, 30], [-158, 0, 28], [-190, 44, 21], [-182, 88, 15]], [[-2, 34, 33], [-58, 44, 30], [-98, 68, 26], [-112, 102, 20], [-100, 130, 15]], [[62, -36, 35], [34, -98, 31], [-18, -138, 25], [-80, -146, 17]]], bends: 1, hollow: "",
    thr: [[[152, -16], [204, -40], [252, -34], [276, 0], 11], [[160, 2], [226, 6], [276, 34], [312, 30], 14], [[156, 20], [196, 44], [214, 76], [246, 86], 10]] },
];
// the puddle the two of them become: home of each blob on the floor (screen px) and its radius
const HOME = [[545, 1186, 150], [430, 1150, 112], [660, 1226, 118], [480, 1222, 96], [610, 1146, 92], [352, 1132, 66], [742, 1252, 66], [400, 1190, 60], [698, 1184, 56], [560, 1254, 66], [520, 1124, 60], [778, 1226, 34]];
export const PUDDLE_WAY = [[560, 1190], [400, 1060], [255, 900], [250, 790], [400, 715], [590, 690], [735, 700]];
const rotP = (h, x, y) => { const q = h.w / 420, c = Math.cos(h.ang * R), z = Math.sin(h.ang * R); return [h.x + (x * c - y * z) * q, h.y + (x * z + y * c) * q]; };
// one lobe still bends: the last joints of it turn, slowly, now and then
const chainOf = (h, j, tw) => { const C = h.lobes[j]; if (j !== h.bends || tw < 0.001) return C; const [px, py] = C[2], a = (h.s === 1 ? -0.5 : 0.42) * tw; return C.map(([x, y, r], i) => { if (i < 3) return [x, y, r]; const q = a * (i - 2), dx = x - px, dy = y - py; return [px + dx * Math.cos(q) - dy * Math.sin(q), py + dx * Math.sin(q) + dy * Math.cos(q), r]; }); };
const twitch = (h, t, fall, m) => es(fall, 0.85, 1) * Math.pow(Math.max(0, Math.sin(t * 1.9 + h.s * 2)), 4) * (1 - es(m, 0, 0.3));
function handCaps(h, t, fall, m) {
  const tw = twitch(h, t, fall, m), q = h.w / 420, out = [], by = h.y + h.base * q, pull = 1 - 0.5 * es(m, 0.12, 0.8), flat = 1 - 0.8 * es(m, 0, 0.62);
  const gl = es(m, 0.18, 0.75), add = (C, gr, farOf) => { const S = smoothPts(C.map(([x, y]) => [x, y]), 3), n = S.length - 1, rad = (v) => { const z = v * (C.length - 1), i = Math.min(C.length - 2, Math.floor(z)); return lerp(C[i][2], C[i + 1][2], z - i); }, P = S.map(([x, y], i) => { const v = i / n, far = farOf(v), [a, b] = rotP(h, x * pull, y), r = rad(v) * q * (1 + 0.45 * m * (1 - 0.4 * far)) * (1 - es(m, 0.66 - 0.36 * far, 1 - 0.3 * far)); return [a + h.go[0] * gl, by + (b - by) * flat + h.go[1] * gl, r]; }); for (let i = 0; i < n; i++) out.push([P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], P[i][2], P[i + 1][2], gr]); };
  add(h.palm, h.s * 10, (v) => 0.3 * (1 - v)); h.lobes.forEach((_, j) => add(chainOf(h, j, tw), h.s * 10 + j + 1, (v) => 0.15 + 0.85 * v)); return out;
}
// the torn wrist: threads of wax, pulled long and set, a bead at the end of some. k 1 -> 0 = they sink back
function threadsOf(h, k) { if (k < 0.03) return ""; return h.thr.map((T, i) => { const w = T[4] * (h.w / 420) * 2, P = smoothPts(T.slice(0, 4).map(([x, y]) => rotP(h, lerp(T[0][0], x, k), lerp(T[0][1], y, k))), 4), pt = ribbon(P, (v) => w * k * (1.5 * Math.pow(1 - v, 2.2) + 0.34 + (i % 2 ? 0.55 : 0.2) * Math.exp(-Math.pow((v - 0.97) * 9, 2)))); return poly([...pt].reverse()); }).join(""); }
// light strokes along the lit flank of each lobe, the hollow of the open palm
function handMarks(h, t, fall, m) { const a = 1 - es(m, 0, 0.28); if (a < 0.02) return ""; const tw = twitch(h, t, fall, m), T = `translate(${f1(h.x)} ${f1(h.y)}) rotate(${h.ang}) scale(${f2(h.w / 420)})`; let d = "", dd = ""; [...h.lobes.keys()].forEach((j) => { const C = chainOf(h, j, tw), P = smoothPts(C.map(([x, y]) => [x, y]), 4), n = P.length - 1, off = (v) => { const i = Math.min(n - 1, Math.floor(v * n)), p = P[i], q = P[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, z = v * (C.length - 1), c = Math.min(C.length - 2, Math.floor(z)), r = lerp(C[c][2], C[c + 1][2], z - c) * 0.42, s = dx > 0 ? 1 : -1; return [p[0] + (dy / l) * r * s, p[1] - (dx / l) * r * s]; }; d += crv([0.3, 0.42, 0.54, 0.64].map(off)); dd += crv([0.7, 0.76].map(off)); });
  const W = h.palm.map(([x, y, r]) => [x, y - r * 0.55]); d += crv(W.slice(0, 3)); return `<g transform="${T}" opacity="${f2(a)}">${h.hollow ? line(h.hollow, M.waxS, 10) : ""}${line(d + dd, M.waxL, 8.5)}</g>`; }
const FROM = { 3: 0, 4: 0, 5: 1, 6: 2, 7: 1, 8: 2, 9: 0, 10: 0, 11: 2 };   // each blob wells out of a big one, so nothing appears alone
const homeCaps = (g) => HOME.map(([hx, hy, r], i) => { const q = ease(clamp(g(i))), F = HOME[FROM[i] ?? i], x = lerp(F[0], hx, q), y = lerp(F[1], hy, q); return [x, y, x, y, r * q, r * q]; });
// wet light on the flat wax: long gleams that follow its rim, one bright spot. c = centre, w = half width
const gleam = (x, y, w, a, t = 0) => { if (a < 0.02 || w < 4) return ""; const h = w * SQ, arc = (k, a0, a1, dx = 0) => crv([0, 0.33, 0.66, 1].map((v) => { const an = lerp(a0, a1, v) * R; return [x + dx + Math.cos(an) * w * k, y + Math.sin(an) * h * k]; })), q = 4 * wave(t * 0.8, 2); return `<g opacity="${f2(a)}">` + line(arc(0.76, 192 + q, 262 + q), M.waxL, w * 0.05) + line(arc(0.76, 274 + q, 288 + q), M.waxL, w * 0.045) + line(arc(0.42, 200 - q, 250 - q, w * 0.06), M.waxL, w * 0.035) + `<ellipse cx="${f1(x - w * 0.34)}" cy="${f1(y - h * 0.3)}" rx="${f1(w * 0.09)}" ry="${f1(w * 0.032)}" fill="#ffffff" opacity=".85"/></g>`; };
// splinters of wax where they hit
const crumbs = (order, k) => { let s = ""; if (k > 0.05) for (const { h, f } of order) { const v = seg(f, 0.42, 0.95); if (v > 0) for (let i = 0; i < 7; i++) { const sd = h.s * 9 + i * 3.1, an = jit(sd, 1.5) - 1.57, d = h.w * (0.3 + 0.45 * hash(sd + 1)) * (1 - Math.pow(1 - v, 2)), px = h.x + d * Math.cos(an) * 1.5, py = h.y + 96 + jit(sd + 4, 30) + Math.abs(Math.cos(an)) * 20 - 90 * 4 * v * (1 - v) * hash(sd + 2), r = (5 + 8 * hash(sd + 3)) * k; s += inked(poly(cw([[px - r, py], [px - r * 0.2, py - r * 0.8], [px + r, py - r * 0.2], [px + r * 0.3, py + r * 0.6]])), M.wax, 3.5 * k); } } return s; };
export function waxHands({ fall = 1, melt = 0, t = 0 } = {}) {
  let s = ""; if (fall <= 0) return s;
  const order = HANDS.map((h, i) => { const f = clamp(fall * 1.18 - i * 0.18), dn = seg(f, 0, 0.42), b1 = seg(f, 0.42, 0.66), b2 = seg(f, 0.66, 0.8), up = (1 - dn * dn) * (h.y + 260) + 74 * 4 * b1 * (1 - b1) * (b1 < 1 ? 1 : 0) + 20 * 4 * b2 * (1 - b2), rock = Math.sin(seg(f, 0.42, 1) * TAU * 1.6) * (1 - seg(f, 0.42, 1)) * 9 + (1 - dn) * (i ? -70 : 60); return { h, f, up, rock }; });
  // what a hand throws on the floor: itself, pressed flat, down to the right
  const cast = (h, up = 0) => { const by = h.y + h.base * (h.w / 420) + up; return `matrix(1 0 -.16 .42 ${f1(16 + 0.16 * by)} ${f1(by * 0.58 + 16)})`; };
  if (melt <= 0) { for (const { h, f, up, rock } of order) { if (f <= 0) continue; const shut = clamp(1 - up / 900); s += (up > 6 ? `<ellipse cx="${f1(h.x)}" cy="${f1(h.y + 70)}" rx="${f1(h.w * 0.42 * shut)}" ry="${f1(h.w * 0.1 * shut)}" fill="${M.ink}" opacity="${f2(0.34 * shut)}"/>` : "") + `<g transform="translate(0 ${f1(-up)}) rotate(${f1(rock)} ${f1(h.x)} ${f1(h.y)})">${goo(handCaps(h, t, f, 0), 15, { sq: 1, sh: [-11, -9], shadow: up > 6 ? "translate(6 8)" : cast(h), threads: threadsOf(h, 1), marks: handMarks(h, t, f, 0) })}</g>`; if (f >= 0.45) logged(h); }
    return s + crumbs(order, 1); }
  // they sink: each hand on its own first, then the two bodies are one
  const e = es(melt, 0, 0.6), sq = lerp(1, SQ, e), wet = es(melt, 0.45, 0.95), hc = homeCaps((i) => melt * 1.75 - [0.5, 0.12, 0.2, 0.6, 0.6, 0.35, 0.4, 0.45, 0.45, 0.65, 0.7, 0.55][i]), opt = (h) => ({ sq, sh: [lerp(-11, -7, e), lerp(-9, -6, e)], shadow: e < 1 && h ? cast(h).replace(/matrix\(1 0 (\S+) (\S+) (\S+) (\S+)\)/, (_, a, b, c, d) => `matrix(1 0 ${f2(lerp(+a, 0, e))} ${f2(lerp(+b, 1, e))} ${f1(lerp(+c, 5, e))} ${f1(lerp(+d, 9, e))})`) : "translate(5 9)" });
  if (melt < 0.55) HANDS.forEach(logged);
  return `<g>${crumbs(order, 1 - melt * 2.5)}${goo([...HANDS.flatMap((h) => handCaps(h, t, 1, melt)), ...hc], lerp(15, 60, es(melt, 0.1, 0.7)), { ...opt(HANDS[1]), threads: HANDS.map((h) => threadsOf(h, 1 - es(melt, 0, 0.17))).join(""), marks: HANDS.map((h) => handMarks(h, t, 1, melt)).join("") + gleam(560, 1190, 215, wet, t) })}</g>`;
}
const logged = (h) => { const c = Math.cos(h.ang * R) * (h.s === 1 ? 1 : -1), z = Math.sin(h.ang * R) * (h.s === 1 ? 1 : -1); logHand({ owner: `death.off${h.s}`, wrist: [h.x - c * h.w * 0.4, h.y - z * h.w * 0.4], tip: [h.x + c * h.w * 0.55, h.y + z * h.w * 0.55], pose: "broken", headH: 300, big: true, arm: true, cover: "a broken-off wax hand", creature: true }); };
// where the front of the puddle is; k = how big it looks there (it goes away from us): its body is 370 px wide where it starts, 200 at the cradle
const depth = (y) => clamp(0.54 + ((y - 700) / 420) * 0.46, 0.5, 1.03);
export function puddleHead(path = PUDDLE_WAY, u = 0) { const A = along(smoothPts(path)), [x, y] = A.at(u); return { x, y, k: depth(y) }; }
// the blobs of the crawling body, in half widths: round on the floor, a ragged rim; the last number = how far each hangs back on the way (a tail that runs out into the trail)
const SLOT = [[0, 0, 0.66, 0], [-0.4, -0.08, 0.54, 0.004], [0.42, 0.06, 0.52, 0.004], [-0.14, 0.4, 0.52, 0.01], [0.1, -0.4, 0.52, 0], [-0.6, 0.14, 0.36, 0.014], [0.62, -0.1, 0.34, 0.006], [-0.36, 0.46, 0.38, 0.022], [0.42, -0.42, 0.36, 0], [0.38, 0.46, 0.38, 0.018], [-0.34, -0.48, 0.36, 0.004], [0.04, 0.56, 0.36, 0.034]];
export function puddle({ path = PUDDLE_WAY, u = 0, t = 0, embers = 1 } = {}) {
  const A = along(smoothPts(path)), o = [path[0][0] - PUDDLE_WAY[0][0], path[0][1] - PUDDLE_WAY[0][1]], go = es(u, 0.02, 0.17), v = Math.max(0, u - 0.06 * go), [cx, cy] = A.at(v), k = depth(cy), Rb = 185 * k, caps = [], sq = lerp(SQ, 0.32, go), sr = lerp(SQ, 0.62, go), long = (x) => x * lerp(1, 1.3, go);      // on its way it lies lower and longer than where it starts
  // every blob leaves its place when the way under it starts to pull
  HOME.forEach(([hx, hy, r], i) => { const [sx, sy, sr, lag] = SLOT[i], e = es(u, 0.01 + 0.09 * hash(i * 3.3), 0.13 + 0.09 * hash(i * 3.3)), [px, py] = A.at(Math.max(0, v - lag)), kk = depth(py), w = 1 + 0.05 * wave(t * 1.3, i) * go, x = lerp(hx + o[0], px + long(sx) * 185 * kk, e), y = lerp(hy + o[1], py + sy * 185 * kk * sq, e), rr = lerp(r, sr * 185 * kk, e) * w; const q = rr * sq / sr, w2 = rr - q; caps.push([x - w2, y, x + w2, y, q, q]); });   // sr = how round the brush is (lobes with round ends), the body stays as flat as sq
  // the front: three slow round fingers, one after the other, straight out of the body
  const [bx, by] = A.at(Math.max(0, v - 0.05)), [ax, ay] = A.at(Math.min(1, v + 0.07)), dir = Math.atan2((ay - by) / sq, ax - bx);
  const dS = Math.atan2(Math.sin(dir) * sq, Math.cos(dir)), fx = Math.cos(dir), fy = Math.sin(dir), loc = (a, b) => [cx + long(fx * a - fy * b) * Rb, cy + (fy * a + fx * b) * Rb * sq];   // loc: a = ahead, b = across, in half widths
  if (go > 0.01) for (let i = 0; i < 3; i++) { const sd = i - 1, T = t * 0.8 + [0.3, 0, 0.62][i], f = T - Math.floor(T), out = f < 0.4 ? ease(f / 0.4) : 1 - ease((f - 0.4) / 0.6), len = lerp([120, 150, 100][i], [235, 290, 260][i], out) * k * (0.6 + 0.4 * Math.abs(Math.cos(dS))) * go, root = loc(0.42, sd * 0.5), a0 = dS * 0.72 + sd * 0.44, bend = -sd * 0.3 - 0.35 + 0.3 * wave(t * 0.7, i), n = 5;
    let p = loc(0.05, sd * 0.34), r0 = 40 * k * go; caps.push([...p, ...root, r0, 36 * k * go, 50 + i]); p = root; r0 = 36 * k * go; for (let j = 1; j <= n; j++) { const v = j / n, an = a0 + bend * v, q = [p[0] + Math.cos(an) * len / n, p[1] + Math.sin(an) * len / n], r1 = (v < 0.7 ? lerp(36, 21, v / 0.7) : lerp(21, 27, (v - 0.7) / 0.3)) * k * go; caps.push([...p, ...q, r0, r1, 50 + i]); p = q; r0 = r1; } }
  // the way it came: only a wet sheen on the boards, no ink: 70 px wide where it leaves the body, 25 at its old end, dried through in two places
  let left = ""; if (v > 0.03) { const L = [], Q = [], gap = (q) => [0.13, 0.31].reduce((m, g) => m * (1 - es(v, g + 0.07, g + 0.17) * (1 - es(Math.abs(q - g), 0.008, 0.04))), 1), W = (q) => lerp(12.5, 35, Math.pow(q / v, 1.3)) * (1 + 0.1 * wave(q * 46, 3)) * gap(q), n = Math.floor(v / 0.01), S = [...Array(n + 1)].map((_, i) => i * 0.01).concat(v); for (const q of S) { const [x, y] = A.at(q), a = A.at(Math.max(0, q - 0.02)), b = A.at(Math.min(1, q + 0.02)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = W(q), nx = -(dy / l) * w, ny = (dx / l) * w * 0.7; L.push([x + nx, y + ny]); Q.push([x - nx, y - ny]); }
    const d = crv([...L, ...[...Q].reverse()], true, 0.15), glint = (v0, v1, m) => { const P = L.map((p, i) => [lerp(p[0], Q[i][0], m), lerp(p[1], Q[i][1], m)]).slice(Math.round(v0 * n), Math.round(v1 * n) + 1); return P.length > 2 ? crv(P) : ""; };
    left += `<g opacity=".55"><path d="${d}" fill="${mix(M.wax, M.floor, 0.45)}"/>${clipTo(d, line(glint(0.66, 0.8, 0.7) + glint(0.86, 0.94, 0.66), M.waxL, 5))}</g>`; }
  for (let i = 0; i < 6; i++) { const w = ((i + 0.25 + 0.6 * hash(i * 9)) / 6) * 0.85, a = es(v, w + 0.05, w + 0.16); if (a <= 0) continue; const [px, py] = A.at(w), q = depth(py), rx = (8 + 10 * hash(i * 3)) * q * a, sd = i % 2 ? 1 : -1, x = px + sd * (52 + 26 * hash(i * 5)) * q, y = py + jit(i * 7, 16) * q; left += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(rx * 0.45)}" fill="${mix(M.wax, M.floor, 0.3)}" opacity=".6"/>`; }
  // two embers adrift in it, one ahead of the other: never a pair of eyes in a row
  let em = ""; const ea = embers * es(u, 0.1, 0.22); if (ea > 0.02) for (const [a, b, z, i] of [[0.5, -0.2, 1, 0], [0.02, 0.34, 0.78, 1]]) { const [x, y] = loc(a + 0.05 * wave(t * 0.5, i), b + 0.05 * wave(t * 0.4, i + 3)), h = lerp(26, 34, clamp(k * 2 - 1)) * ea * z; em += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(21 * k * z * ea)}" ry="${f1(10 * k * z * ea)}" fill="${M.waxH}"/>` + flameAt({ x, y: y + 3 * k, h, t, seed: 3 + i, cold: 1, fat: 0.46 }).svg; }
  const g0 = go; return left + goo(caps, lerp(60, 26, go), { sq: sr, lw: lerp(6.5, 5.2, 1 - k), marks: gleam(lerp(560 + o[0], cx, g0), lerp(1190 + o[1], cy, g0), lerp(215, Rb, g0), 1, t) }) + em;
}
