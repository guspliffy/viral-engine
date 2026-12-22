// La Lechuza, new version: THE YARD at night, between hanging sheets (shots 6-19c). E (Opus 5.6), 22 Dec 2026. Numbers = legend-lz-plan.mjs, colours = legend-lz-look.mjs, targets = key-I3, I4, I6.
// ============================== USAGE ==============================
//   import * as YD from "./legend-lz-yard.mjs";   per frame: LZ.resetIds(); LZ.mood(...) FIRST; const Y = YD.yard("SHEETS", t, { gust: .4 });
//   draw order:  Y.back -> who stands far away -> Y.mid -> everybody else -> Y.front -> Y.light -> LZ.grade() LZ.vignette() LZ.grain(seed). Camera: ONE <g transform="${LP.cam(...)}"> round all of it. Painted 40 px past the frame at every edge (ROOF: 160, for the tilt).
//   VIEWS (numbers = LP.VIEWS)   SHEETS 6 | JUMP 7a | SOCK 7b | ROOF 8 | KNOT 9a 12b 19b | CLAW 9b | FLY1 FLY2 FLY3 10a-c | CATCH 10d | FRONT 11 12 15c | LEFTW 13 | RIGHTW 14a 15a | FEATH 14b 15b (a dark ground, the feathers are A2's) | WALL 16 18b | LCLOSE 17 | FAR 18a | BREATH 19a | WALLTOP 19c
//   mid = a sheet that hangs between figures: JUMP (right sheet), WALL (THE LAST SHEET). "" elsewhere.   front = agaves, FAR: the dark edge of the last sheet, FLY2: rope + sheets (she comes THROUGH the line).
//   OPTIONS (all smooth, all may run 0..1; pass seconds as t, never scale t)
//     door 0..1 (default 1 = wide open)      wind 0..1 (.45: a level per shot)      gust 0..1 (0: ANIMATE THIS, not wind: sheets swing out, leaves and dust fly)      dust 0..1      moonR (px)
//     doorLight 0..1   16-18: the lamp. WALL: a long warm carpet over the stones and through the last sheet; LCLOSE default .62; let it fall to 0 while the mood goes warm -> cold
//     sheetTear 0..1   FLY2: the rope snaps, its halves whip, the right sheet flies up over the wing at screen right (about 0.5 s); at("flying") = its middle now. From x = 1 on A2's sheet round the wing may take over
//     sheetEdge px     WALL: where the last sheet ends (default LP: 810 = 18b, key-I6). Shot 16: 340 = wide and long, room for the whole shadow. One value per shot: the number of folds follows it.
//     shadow: svg      WALL, LCLOSE: screen px, drawn ON the sheet (multiply), broken by its folds. One dark flat colour, no strokes.
//     claw 0..1        CLAW: three grooves run down the plaster, a slab of the coping breaks off, crumbs fall (~0.5 s). at("grip") = where the claw holds the edge
//     window 0..1      WALLTOP: one window more lights up in the lane
//   WALL, shot 18b: Y.back -> Grandma -> HER BODY -> Y.mid (= Y.sheetFront, hangs in front of the body) -> HER HEAD + neck (comes round at("sheetEdge")) -> Luz + Nico -> Y.front. Shot 16: Y.back -> Y.mid with shadow -> Luz + Nico.
//   Y.sheetP(u, v) (WALL, LCLOSE) -> the screen point of the cloth: something pinned to it.
//   Y.at(name) -> { x, y, ... } (Y.points = all of the view; an unknown name throws):  door { x, y = middle of the sill, x0 x1 y0 y1 }: SHEETS JUMP KNOT FRONT RIGHTW WALL FAR | moon: SHEETS ROOF FLY1 FRONT WALLTOP | ground
//     SHEETS rope | ROOF edge edgeL edgeR | CLAW grip groove | FLY2 tear flying line | WALL sheetEdge wall | WALLTOP wall window | + the plan's own: bump bumpL bumpR basket hands foot lights
//   castShadow({ x, y (feet), rx, ry?, len? } | [[x, y]...] silhouette, view, { a, dir, y }) -> svg of the moon's shadow on the ground: draw it right after Y.back, before the figure.
//   RIM LIGHT for people and her: { side, col: E.moonRim }: SHEETS KNOT LEFTW WALL WALLTOP SOCK side -1 (moon left), the others +1. The door is the second, warm light (E.rim) from the other side.
//   Pieces: sheet(o) (one hanging cloth: x0 x1, y0 y1 or rope(x), len [left, right], pegs [u...], folds, flare, hem "red" | "blue" | null, lit, shade, gust, dir, tear + fly) -> { svg, P, d }, rope, peg, fallen (a sheet on the ground), sky, adobe, coping, viga, tiles, planks, doorway, ristra, pot, nopal, agave, boug, mesquite, ground, carpet, laneHouse, moths, dust.
// Deterministic (seeds + t). Set only, svg: FEATH 4 KB, LCLOSE 21, CLAW 53, FLY3 84, SOCK LEFTW BREATH CATCH ~90, JUMP FLY1 RIGHTW ~110, WALLTOP FLY2 FAR ROOF SHEETS 125-146, KNOT 163, FRONT 173, WALL ~185.
import * as LZ from "./legend-lz-look.mjs";
import * as LP from "./legend-lz-plan.mjs";
import { path, sample, tubePts } from "./folklore/cast/kun-hands.mjs";      // pure curve tools only
const { M, E, hash, mix, clamp, lerp } = LZ;
const PI = Math.PI;
// the keys' own violets, mixed from the look's rows (follow every mood): ground #67447d, wall #60439f, low sky #543996
export const T = { ground: () => mix(M.ground, M.wallD, 0.3), groundL: () => mix(M.groundL, M.wallL, 0.22), groundD: () => mix(M.groundD, M.wallD, 0.2), wall: () => mix(M.owall, M.wallD, 0.13), low: () => mix(M.cloud, M.bougD, 0.22), moon: () => mix(mix(E.glint, E.flameL, 0.4), M.moonDisc, 0.4), beam: () => mix(M.lit, M.wallL, 0.3) };
// ================================================================= small tools (the lane uses them too)
export const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, jj = (s, a = 1) => (hash(s) * 2 - 1) * a;
const op = (a) => (a != null && a < 0.995 ? ` opacity="${r2(a)}"` : "");
export const F = (d, c, a) => (d && !(a <= 0.004) ? `<path d="${d}" fill="${c}"${op(a)}/>` : "");
export const L = (d, c, w, a, x = "") => (d && !(a <= 0.004) ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}${x}/>` : "");
export const poly = (P, shut = true) => "M" + P.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L") + (shut ? "Z" : "");
export const cur = (P) => path(P, false);
export const crn = (P) => P.map((p) => [p[0], p[1], 1]);
export const C = (d, s, x = "") => { if (!s) return ""; const id = LZ.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${x}>${s}</g>`; };
export const ink = (d, w, c = E.ink) => { if (w < 3) return L(d, c, w); const id = LZ.uid("k"), o = r1(w * 0.2); return `<g fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"><path id="${id}" d="${d}"/><use href="#${id}" x="${o}" y="${o}"/></g>`; };
export const form = (P, col, inside, w) => { const d = typeof P === "string" ? P : path(P); if (!inside && !w) return F(d, col); const id = LZ.uid("f"), u = `<use href="#${id}"`; return `<defs><path id="${id}" d="${d}"/></defs>${u} fill="${col}"/>` + (inside ? `<clipPath id="${id}c">${u}/></clipPath><g clip-path="url(#${id}c)">${inside}</g>` : "") + (w ? `<g fill="none" stroke="${E.ink}" stroke-width="${r1(w)}" stroke-linejoin="round">${u}/>${w < 3 ? "" : `${u} x="${r1(w * 0.2)}" y="${r1(w * 0.2)}"/>`}</g>` : ""); };
export const taper = (P, w, c, a, st = 4) => F(path(tubePts(sample(P, st), (s) => Math.max(0.4, w / 2 * Math.sin(PI * Math.min(1, 0.08 + s * 0.9)) ** 0.7), { tip: false })), c, a);
export const oval = (x, y, rx, ry, seed = 1, k = 10, amp = 0.03) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI, r = 1 + jj(seed + i * 1.7, amp); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; });
export const on = (x, y, s = 1, rot = 0) => { const c = Math.cos(rot) * s, q = Math.sin(rot) * s; return (P) => P.map((p) => [x + p[0] * c - p[1] * q, y + p[0] * q + p[1] * c, ...p.slice(2)]); };
export const sw = (t, ph = 0, T = 4) => Math.sin(2 * PI * t / T + ph) * 0.78 + Math.sin(2 * PI * t / T * 1.83 + ph * 2.3) * 0.22;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const def = (id, s) => `<defs><g id="${id}">${s}</g></defs>`;
export const use = (id, x, y, s = 1, rot = 0, flip = 1) => `<use href="#${id}" transform="translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${r1(rot)})` : ""}${s !== 1 || flip !== 1 ? ` scale(${r2(s * flip)} ${r2(s)})` : ""}"/>`;
export const quad = (q) => (u, v) => { const a = lerp(q[0][0], q[1][0], u), b = lerp(q[0][1], q[1][1], u), c = lerp(q[3][0], q[2][0], u), d = lerp(q[3][1], q[2][1], u); return [lerp(a, c, v), lerp(b, d, v)]; };      // corners TL TR BR BL
// ================================================================= sky
export function sky(t, o = {}) {      // { moon {x, y, r}, y1 (how far down), n (clouds), cover 0..1 (a thin cloud before the moon) }
  const id = LZ.uid("s"), y1 = o.y1 ?? 1300, m = o.moon; let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(M.night, E.ink, 0.12)}"/><stop offset=".45" stop-color="${M.night}"/><stop offset="1" stop-color="${mix(M.night2, T.low(), 0.7)}"/></linearGradient><path d="M-160-160H1240V${r1(y1 + 40)}H-160Z" fill="url(#${id})"/>`;
  let st = ""; for (let i = 0; i < 30; i++) { const x = 1200 * hash(i * 3.3 + 1) - 60, y = y1 * 0.8 * hash(i * 5.7 + 2) - 40; if (!m || Math.hypot(x - m.x, y - m.y) > m.r * 1.5) st += `M${r1(x)} ${r1(y)}l1 .5`; }
  s += L(st, M.moonDisc, 3.6, 0.55);
  const sliver = (y, i, k = 1) => { const len = (110 + 330 * hash(i * 7 + 3)) * k, x = ((1700 * hash(i * 3 + 8) + t * (4 + 6 * hash(i))) % 1700) - 420, h = (5 + 8 * hash(i * 9)) * k; return `M${r1(x)} ${r1(y)}q${r1(len * 0.3)} ${r1(-h)} ${r1(len * 0.55)} ${r1(-h * 0.5)}t${r1(len * 0.45)} ${r1(-h * 0.1)}q${r1(-len * 0.2)} ${r1(h * 0.9)} ${r1(-len * 0.45)} ${r1(h * 0.7)}t${r1(-len * 0.55)} ${r1(-h * 0.1)}Z`; };
  s += F(path([[-160, y1 * 0.72], [160, y1 * 0.66], [520, y1 * 0.74], [860, y1 * 0.68], [1240, y1 * 0.75], [1240, y1 + 40, 1], [-160, y1 + 40, 1]]), T.low(), 0.4) + F(path([[-160, y1 * 0.88], [240, y1 * 0.83], [700, y1 * 0.9], [1240, y1 * 0.84], [1240, y1 + 40, 1], [-160, y1 + 40, 1]]), mix(M.cloud, M.owallL, 0.25), 0.3);
  let a = "", b = ""; const N = o.n ?? 15; for (let i = 0; i < N; i++) { const y = -20 + (y1 * 0.92) * ((i * 0.618 + 0.13) % 1), d = sliver(y, i + (o.seed ?? 0)); if (i % 3) a += d; else b += d; }
  s += F(a, M.cloud, 0.8) + F(b, mix(M.cloud, M.owallL, 0.4), 0.75);
  if (m) {
    const { x, y, r } = m, d = path(oval(x, y, r, r * 0.995, 2, 14, 0.006)), cr = (u, v, q, k) => F(path(oval(x + u * r, y + v * r, q * r, q * r * 0.88, k, 7, 0.09)), M.moonD, 0.6);
    s += F(path(oval(x, y, r * 1.1, r * 1.09, 6, 16, 0.012)), mix(M.night2, M.moonDisc, 0.3), 0.2) + F(d, T.moon()) + C(d, F(path([[x + r * 0.45, y - r * 1.2], [x + r * 0.82, y - r * 0.1], [x + r * 0.4, y + r * 0.75], [x - r * 0.4, y + r * 1.02], [x + r * 1.3, y + r * 1.4], [x + r * 1.5, y - r]]), M.moonD, 0.3) + cr(-0.4, -0.34, 0.17, 1) + cr(0.34, -0.42, 0.1, 2) + cr(0.1, 0.16, 0.2, 3) + cr(-0.42, 0.4, 0.12, 4) + cr(0.55, 0.12, 0.13, 5) + cr(-0.1, -0.62, 0.07, 8) + cr(-0.68, 0.02, 0.06, 6) + cr(0.24, 0.62, 0.09, 7));
    const cl = (dy, w, h, q) => { const X = x + r * (q + 0.03 * Math.sin(t * 0.2 + q)), Y = y + dy * r; return `M${r1(X - w * r)} ${r1(Y)}q${r1(w * r * 0.6)} ${r1(-h * r)} ${r1(w * r)} ${r1(-h * r * 0.4)}t${r1(w * r)} ${r1(-h * r * 0.2)}q${r1(-w * r * 0.7)} ${r1(h * r * 1.3)} ${r1(-w * r)} ${r1(h * r * 0.8)}t${r1(-w * r)} ${r1(-h * r * 0.2)}Z`; };
    s += F(cl(0.52, 1.1, 0.075, 0.35), M.cloud, 0.85) + F(cl(-0.28, 0.75, 0.05, -0.6), mix(M.cloud, M.owallL, 0.35), 0.8);
  }
  return s;
}
// ================================================================= adobe, beams, tiles
export function adobe(P, o = {}) {      // P = closed points; top = the points of the upper edge (rounded parapet, moonlit); w = ink; k = size of the marks; base y of the shade at the foot
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), W = x1 - x0, H = y1 - y0, k = o.k ?? 1, sd = o.seed ?? 1, d = o.d ?? path(P), n0 = o.n ?? 22, col = o.col ?? T.wall(), li = o.colL ?? M.owallL, da = o.colD ?? M.owallD;
  let a = "", b = "", c = ""; for (let i = 0; i < n0; i++) { const x = x0 + W * hash(sd + i * 3), y = y0 + H * hash(sd + i * 3 + 1), l = (14 + 36 * hash(sd + i * 5)) * k, q = `M${r1(x)} ${r1(y)}q${r1(l / 2)} ${r1(jj(sd + i, 6) * k)} ${r1(l)} ${r1(jj(sd + i + 9, 7) * k)}`; if (i % 3 === 0) a += q; else if (i % 3 === 1) b += q; else c += `M${r1(x)} ${r1(y)}l${r1(3 * k)} ${r1(2 * k)}`; }
  const blob = (u, v, ru, rv, q) => path(oval(x0 + u * W, y0 + v * H, ru * W, rv * H, sd + q, 9, 0.16));
  let s = F(d, col) + C(d, F(blob(0.24, 0.3, 0.34, 0.3, 1), li, 0.2) + F(blob(0.7, 0.62, 0.3, 0.26, 2), li, 0.12) + F(path([[x0 - 20, y1 - H * 0.1], [x0 + W * 0.3, y1 - H * 0.16], [x0 + W * 0.62, y1 - H * 0.08], [x1 + 20, y1 - H * 0.15], [x1 + 20, y1 + 20, 1], [x0 - 20, y1 + 20, 1]]), da, 0.42)
    + L(a, li, 5 * k, 0.4) + L(b, da, 4.5 * k, 0.45) + L(c, da, 5 * k, 0.6) + (o.top ? L(cur(o.top.map((p) => [p[0], p[1] + 9 * k])), li, 17 * k, 0.75) + L(cur(o.top.map((p) => [p[0], p[1] + 25 * k])), da, 7 * k, 0.28) : "") + (o.inside ?? "") + (o.cracks ?? []).map((q) => crack(q, 3.4 * k)).join(""));
  return s + (o.w ? ink(o.top && o.topOnly ? cur(o.top) : d, o.w) : "");
}
export const crack = (P, w) => L(cur(P.map((p) => [p[0] + w, p[1] + w * 0.6])), M.owallL, w * 0.8, 0.6) + L(cur(P), mix(M.owallD, E.ink, 0.45), w, 0.9);
// a roof beam that sticks out of the wall: base (x, y), r, to the end face (dx, dy); its shadow falls down the wall
export function viga(x, y, r, dx, dy, w = 5, seed = 1) {
  const l = Math.hypot(dx, dy) || 1, nx = -dy / l * r, ny = dx / l * r, ex = x + dx, ey = y + dy, a = Math.atan2(dy, dx), fr = 0.62 + 0.3 * Math.abs(dy) / l;
  const face = Array.from({ length: 10 }, (_, i) => { const q = i / 10 * 2 * PI, u = Math.cos(q) * r * fr, v = Math.sin(q) * r * (1 + jj(seed + i, 0.03)); return [ex + u * Math.cos(a) - v * Math.sin(a), ey + u * Math.sin(a) + v * Math.cos(a)]; });
  const body = [[x - nx, y - ny, 1], [ex - nx, ey - ny, 1], [ex + nx, ey + ny, 1], [x + nx, y + ny, 1]], bd = poly(body), sg = Math.sign(ny) || 1;
  const ring = (q) => path(face.map((p) => [ex + (p[0] - ex) * q + r * 0.05, ey + (p[1] - ey) * q]));
  return F(path([[x - r * 0.4, y + r * 0.2], [ex + r * 0.4, ey + r * 0.4], [ex + r * 1.1, ey + r * 2.2], [x + r * 0.5, y + r * 2.6]]), M.owallD, 0.65) + F(bd, M.viga) + C(bd, L(`M${r1(x + nx * sg * 0.55)} ${r1(y + ny * sg * 0.55)}L${r1(ex + nx * sg * 0.55)} ${r1(ey + ny * sg * 0.55)}`, M.vigaD, r * 0.9, 1) + L(`M${r1(x - nx * sg * 0.6)} ${r1(y - ny * sg * 0.6)}L${r1(ex - nx * sg * 0.6)} ${r1(ey - ny * sg * 0.6)}`, M.vigaL, r * 0.24, 0.8) + (r > 14 ? L(`M${r1(x + dx * 0.1)} ${r1(y + dy * 0.1)}l${r1(dx * 0.6)} ${r1(dy * 0.6)}M${r1(x + dx * 0.3 + nx * 0.3)} ${r1(y + dy * 0.3 + ny * 0.3)}l${r1(dx * 0.5)} ${r1(dy * 0.5)}`, M.vigaD, r * 0.09) : "")) + ink(bd, w)
    + F(path(face), mix(M.vigaL, M.viga, 0.25)) + (r > 9 ? L(ring(0.66) + (r > 16 ? ring(0.36) : ""), M.vigaD, Math.max(1.6, r * 0.08), 0.8) + F(ring(0.12), M.vigaD) : "") + ink(path(face), w);
}
// a band of hand-painted tiles; kind "fan" (our house) | "star" (the neighbour's); k = tile width; skew in deg
export function tiles(x0, x1, y0, y1, o = {}) {
  const id = LZ.uid("t"), h = y1 - y0, k = o.k ?? h, B = M.tileB, T = M.tile, Y = M.tileY, sk = Math.tan((o.skew ?? 0) * PI / 180), at = (x, y) => [x, y + (x - x0) * sk];
  const pet = (a, l, wd, cx, cy) => path(on(cx, cy, 1, a * PI / 180)([[0, 0, 1], [-wd, -l * 0.55], [0, -l, 1], [wd, -l * 0.55]]));
  const one = o.kind === "star" ? F([45, 135, 225, 315].map((a) => pet(a, 50, 17, 50, 50)).join(""), B) + F([0, 90, 180, 270].map((a) => { const c = on(50, 50, 1, a * PI / 180); return path(c([[-26, -50, 1], [0, -35], [26, -50, 1]])); }).join(""), mix(B, T, 0.35)) + F(path(oval(50, 50, 10, 10, 3, 8)), Y)
    : F([0, -42, 42].map((a) => pet(a, a ? 46 : 58, 11, 50, 84)).join(""), B) + F([-80, 80].map((a) => pet(a, 38, 9, 50, 86)).join(""), Y) + F("M0 100V78Q24 80 38 100ZM100 100V78Q76 80 62 100Z", B) + F("M0 0H100V9H0Z", B) + F(path(oval(18, 32, 8, 8, 4, 7)) + path(oval(82, 32, 8, 8, 5, 7)), Y);
  const d = poly([at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)]);
  return `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse" patternTransform="matrix(${r2(k / 100)} ${Math.round(k / 100 * sk * 1e4) / 1e4} 0 ${r2(h / 100)} ${r1(x0 + (o.dx ?? 0))} ${r1(y0 + (o.dx ?? 0) * sk)})">${F("M0 0H100V100H0Z", T)}${one}${L("M0 0V100", mix(M.tileL, E.ink, 0.35), 4)}</pattern>` + F(d, `url(#${id})`) + F(poly([at(x0, y0), at(x1, y0), at(x1, y0 + h * 0.12), at(x0, y0 + h * 0.12)]), M.owallD, 0.35) + ink(poly([at(x0, y0), at(x1, y0)], false) + poly([at(x0, y1), at(x1, y1)], false), o.w ?? 5);
}
// ================================================================= wood: a leaf of planks in any quad (TL, TR, BR, BL)
export function planks(q, o = {}) {      // { n, w, bars [v...], lit 0..1 (amber through the gaps), col..., nails, edge }
  const P = quad(q), k = o.n ?? 5, w = o.w ?? 5, d = poly(q), sd = o.seed ?? 1, col = o.col ?? M.shutter, li = M.shutterL, da = M.shutterD, wd = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), ht = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), pw = wd / k;
  let bd = "", gr = "", hi = "", gap = "", lg = ""; for (let i = 0; i < k; i++) { const u0 = i / k, u1 = (i + 1) / k; if (hash(sd + i * 3.1) > 0.5) bd += poly([P(u0, 0), P(u1, 0), P(u1, 1), P(u0, 1)]); hi += poly([P(u0 + 0.13 / k, 0.01), P(u0 + 0.15 / k, 0.99)], false);
    if (pw > 14) for (let j = 0; j < 4; j++) { const v = 0.05 + 0.85 * hash(sd + i * 7 + j * 3), l = 0.04 + 0.1 * hash(sd + i + j * 5), u = u0 + (0.3 + 0.55 * hash(sd + i * 9 + j)) / k; gr += poly([P(u, v), P(u, Math.min(0.99, v + l))], false); }
    if (i) { const g0 = P(u0 + jj(sd + i, 0.004), 0), g1 = P(u0 + jj(sd + i + 4, 0.004), 1); gap += poly([g0, g1], false); lg += poly([P(u0 - 0.03 / k, 0.02), P(u0 + 0.05 / k, 0.01), P(u0 + 0.04 / k, 0.98), P(u0 - 0.04 / k, 0.985)]); } }
  let s = F(d, col) + C(d, F(bd, da, 0.24) + L(hi, li, Math.max(1.4, pw * 0.08), 0.55) + L(gr, da, Math.max(1.2, pw * 0.05), 0.7) + (o.inside ?? "") + L(gap, E.ink, Math.max(1.8, w * 0.8)) + (o.lit ? L(lg, mix(M.litL, M.lit, 0.4), Math.max(2, pw * 0.06), o.lit) + L(gap, M.lit, Math.max(1.6, pw * 0.05), o.lit * 0.9) : ""));
  for (const v of o.bars ?? []) { const h = (o.barH ?? 0.055) / 2, b = [P(0, v - h), P(1, v - h), P(1, v + h), P(0, v + h)], bdq = poly(b); s += F(poly(b.map((p, i) => [p[0] + (i > 1 ? 3 : 0), p[1] + ht * 0.014])), da, 0.7) + F(bdq, mix(col, li, 0.18)) + L(poly([P(0.01, v - h * 0.55), P(0.99, v - h * 0.55)], false), li, Math.max(1.4, ht * h * 0.22), 0.7) + ink(bdq, w * 0.8) + F(Array.from({ length: k }, (_, i) => path(oval(...P((i + 0.5) / k, v), Math.max(1.6, ht * h * 0.2), Math.max(1.6, ht * h * 0.22), i, 6))).join(""), mix(da, E.ink, 0.6)); }
  return s + ink(d, w);
}
// a leaf hinged at the right jamb: u 0 shut .. 1 wide open toward us (leafW = its drawn width then)
export function leafQuad({ x0, x1, y0, y1, leafW, persp }, u) { const W = x1 - x0, LW = leafW ?? W * 0.62, a = clamp(u, 0, 1.1) * PI * 0.62, nx = Math.cos(a) < 0 ? x1 + (-Math.cos(a) / 0.3681) * LW : x1 - Math.cos(a) * W, z = Math.sin(a) * (y1 - y0) * (persp ?? 0.045); return { nx, q: nx < x1 ? [[nx, y0 - z], [x1, y0], [x1, y1], [nx, y1 + z]] : [[x1, y0], [nx, y0 - z], [nx, y1 + z], [x1, y1]] }; }
// the lit doorway. opening x0..x1, y0..y1; the leaf hangs at the right jamb and swings out to the right (leafW = its drawn width when open); detail 0 far, 1 middle, 2 close
export function doorway(o) {
  const { x0, x1, y0, y1 } = o, W = x1 - x0, H = y1 - y0, dt = o.detail ?? 1, w = o.w ?? 5, u = clamp(o.open ?? 1), X = (a) => x0 + a * W, Y = (b) => y0 + b * H, bx = (a, b, c, d2) => poly([[X(a), Y(b)], [X(c), Y(b)], [X(c), Y(d2)], [X(a), Y(d2)]]), d = bx(0, 0, 1, 1), glow = o.glow ?? 1;
  let in0 = F(d, mix(M.lit, M.wallL, 0.35)) + F(path([[X(-0.1), Y(-0.1)], [X(0.9), Y(-0.05)], [X(0.72), Y(0.3)], [X(0.8), Y(0.62)], [X(0.3), Y(0.72)], [X(-0.1), Y(0.7)]]), M.lit, 0.8);
  if (dt >= 1) {
    const aw = path([[X(0.26), Y(0.75), 1], [X(0.26), Y(0.3), 1], [X(0.38), Y(0.14)], [X(0.62), Y(0.09)], [X(0.86), Y(0.16)], [X(0.98), Y(0.32), 1], [X(0.98), Y(0.75), 1]]);
    in0 += F(aw, M.litD, 0.55) + F(path([[X(0.33), Y(0.75), 1], [X(0.33), Y(0.32), 1], [X(0.44), Y(0.19)], [X(0.63), Y(0.14)], [X(0.84), Y(0.2)], [X(0.93), Y(0.34), 1], [X(0.93), Y(0.75), 1]]), mix(M.lit, M.wallL, 0.8)) + L(aw, mix(M.litD, M.woodD, 0.5), w * 0.55, 0.7);
    in0 += F(bx(0.5, 0.2, 0.76, 0.33), M.woodL) + F(bx(0.54, 0.22, 0.72, 0.31), M.litL) + F(path(oval(X(0.63), Y(0.275), W * 0.045, H * 0.026, 1, 7)), M.wallD, 0.7);      // a small picture of a saint
    in0 += C(d, tiles(x0 - 6, x1 + 6, Y(0.655), Y(0.735), { k: W * 0.2, w: w * 0.5 }));
    let fl = ""; for (let i = -3; i < 9; i++) fl += `M${r1(X(0.5 + (i / 5 - 0.5) * 0.7))} ${r1(Y(0.77))}L${r1(X(0.5 + (i / 5 - 0.5) * 1.7))} ${r1(Y(1.01))}`; for (const v of [0.8, 0.85, 0.915]) fl += `M${r1(X(0))} ${r1(Y(v))}H${r1(X(1))}`;
    in0 += F(bx(0, 0.77, 1, 1), M.floorL) + F(bx(0, 0.77, 1, 0.8), M.floor, 0.7) + L(fl, M.floorD, w * 0.5, 0.75);
    const tb = (a, b, c, e, q) => F(bx(a, b, c, e), q) + L(bx(a, b, c, e), E.ink, w * 0.55), TX = 0.36;      // turquoise table with a jug of marigolds
    in0 += tb(TX + 0.03, 0.64, TX + 0.1, 0.87, M.shutter) + tb(TX + 0.42, 0.64, TX + 0.49, 0.87, M.shutterD) + tb(TX, 0.6, TX + 0.52, 0.645, M.shutterL);
    const px = X(TX + 0.25), py = Y(0.6), ps = W * 0.13; in0 += form([[px - ps, py - ps * 1.5], [px - ps * 1.15, py - ps * 0.7], [px - ps * 0.6, py, 1], [px + ps * 0.6, py, 1], [px + ps * 1.15, py - ps * 0.7], [px + ps, py - ps * 1.5]], M.pot, F(path(oval(px + ps * 0.9, py - ps * 0.6, ps * 0.7, ps * 1.2, 1, 8)), M.potD, 0.7), w * 0.55);
    let mg = "", mgd = ""; for (let i = 0; i < 11; i++) { const a = PI * (1.06 + 0.88 * hash(i * 2.3)), r = ps * (0.5 + 1.25 * hash(i * 4.1 + 1)), fx = px + Math.cos(a) * r * 1.2, fy = py - ps * 1.6 + Math.sin(a) * r; mg += path(oval(fx, fy, ps * 0.44, ps * 0.42, i, 7, 0.12)); mgd += path(oval(fx + ps * 0.06, fy + ps * 0.06, ps * 0.16, ps * 0.14, i, 6)); }
    in0 += F(path(oval(px, py - ps * 1.75, ps * 1.7, ps * 0.8, 9, 9, 0.12)), M.leafD) + L(mg, mix(M.pot, E.ink, 0.5), w * 0.7) + F(mg, M.marig) + F(mgd, M.litD);
  } else in0 += F(bx(0, 0.8, 1, 1), M.floorL) + F(bx(0, 0.62, 1, 0.68), M.tile, 0.7) + F(bx(0, 0.638, 1, 0.66), M.tileB, 0.8);
  const jb = Math.max(4, W * 0.07);      // frame: lintel and jambs, the inner sides catch the light
  let s = F(d, M.lit) + C(d, in0 + F(bx(0, 0, 0.07, 1), M.litD, 0.7) + (glow < 1 ? F(d, M.owallD, 1 - glow) : "")) + ink(d, w);
  s += form(crn([[x0 - jb, y0 - jb * 1.25], [x1 + jb, y0 - jb * 1.45], [x1 + jb, y0], [x0 - jb, y0]]), mix(M.shutter, M.owallD, 0.2), F(poly([[x0 - jb, y0 - jb * 1.3], [x1 + jb, y0 - jb * 1.5], [x1 + jb, y0 - jb * 1.1], [x0 - jb, y0 - jb * 0.9]]), M.shutterL, 0.55), w) + form(crn([[x0 - jb, y0], [x0, y0], [x0, y1], [x0 - jb, y1]]), M.shutterD, F(poly([[x0 - jb * 0.32, y0], [x0, y0], [x0, y1], [x0 - jb * 0.32, y1]]), M.lit, 0.6 * glow), w);
  // the leaf: closed it covers the opening, open it stands out toward us at the right
  const { q, nx } = leafQuad(o, u);
  if (Math.abs(nx - x1) > 2) s += planks(q, { n: dt ? 5 : 4, w, bars: [0.13, 0.5, 0.86], barH: 0.05, seed: 4, lit: nx < x1 ? 0.8 * glow : 0, inside: nx > x1 ? F(poly([q[0], [lerp(q[0][0], q[1][0], 0.24), q[0][1]], [lerp(q[0][0], q[1][0], 0.24), q[3][1]], q[3]]), M.lit, 0.35 * glow) : "" }) + (dt ? (() => { const p = quad(q), c = nx < x1 ? 0.14 : 0.72, e = nx < x1 ? 0.4 : 0.98; return form(crn([p(Math.min(c, e), 0.545), p(Math.max(c, e), 0.545), p(Math.max(c, e), 0.57), p(Math.min(c, e), 0.57)]), M.iron, "", w * 0.7); })() : "");
  return { svg: s, leaf: q, foot: [(x0 + x1) / 2, y1], handle: quad(q)(nx < x1 ? 0.12 : 0.85, 0.55) };
}
// ================================================================= things that hang and grow
export function ristra(x, y, len, w, t = 0, o = {}) {      // a string of dried chillies; (x, y) = its loop on the nail
  const id = LZ.uid("r"), id2 = LZ.uid("r"), pod = (c, d) => { const p = path([[0, 0, 1], [9, 6], [11, 26], [5, 52], [-5, 72, 1], [-9, 48], [-10, 22], [-8, 5]]); return F(p, c) + C(p, F(path([[2, 0], [14, 6], [14, 40], [-2, 74], [4, 40]]), d)) + F(path([[-5, 10], [-2, 9], [-3, 34], [-6, 30]]), mix(c, M.marig, 0.45), 0.8) + L(p, E.ink, o.iw ?? 5); };
  const sg = sw(t, o.ph ?? 0, 4.4) * (o.wind ?? 0.4) * 2.6, n0 = o.n ?? 26, k = w / 62; let s = `<defs><g id="${id}">${pod(M.chili, M.chiliD)}</g><g id="${id2}">${pod(mix(M.chili, M.chiliD, 0.45), M.chiliD)}</g></defs>`, b = "";
  for (let i = 0; i < n0; i++) { const u = i / (n0 - 1), sd = i % 2 ? 1 : -1, sp = Math.sin(PI * (0.16 + 0.74 * u)) ** 0.7; b += use(i % 3 === 1 ? id2 : id, sd * w * 0.13 * sp + jj(i, 3 * k), len * (0.07 + 0.8 * u), k * (0.86 + 0.24 * hash(i * 3)), -sd * (30 - 20 * u) * (0.5 + 0.8 * hash(i * 5)) + sg * u * 1.6, sd); }
  return s + `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r2(sg)})">` + L(`M0 0V${r1(len * 0.1)}`, E.ink, 13 * k) + L(`M0 0V${r1(len * 0.1)}`, E.str ?? M.str, 6 * k) + b + `</g>`;
}
export function pot(x, y, w, h, o = {}) {      // standing on (x, y)
  const a = w / 2, iw = o.w ?? 5, P = [[x - a * 0.86, y - h * 0.86, 1], [x - a, y - h * 0.6], [x - a * 0.86, y - h * 0.24], [x - a * 0.6, y, 1], [x + a * 0.6, y, 1], [x + a * 0.86, y - h * 0.24], [x + a, y - h * 0.6], [x + a * 0.86, y - h * 0.86, 1]];
  let z = ""; const k = 6; for (let i = 0; i < k; i++) { const u = x - a + (i + 0.5) * w / k; z += path([[u - w / k * 0.4, y - h * 0.62, 1], [u + w / k * 0.4, y - h * 0.62, 1], [u, y - h * 0.4, 1]]); }
  return form(P, M.pot, F(path([[x + a * 0.2, y - h], [x + a * 0.62, y - h * 0.5], [x + a * 0.1, y + 8], [x + a * 1.3, y + 8], [x + a * 1.3, y - h]]), M.potD, 0.75) + F(z, M.marig, 0.8) + L(`M${r1(x - a)} ${r1(y - h * 0.68)}H${r1(x + a)}M${r1(x - a)} ${r1(y - h * 0.34)}H${r1(x + a)}`, M.marig, h * 0.035, 0.75) + L(cur([[x - a * 0.78, y - h * 0.7], [x - a * 0.86, y - h * 0.5], [x - a * 0.7, y - h * 0.22]]), M.vigaL, w * 0.05, 0.9), iw) + form(crn([[x - a * 0.98, y - h], [x + a * 0.98, y - h], [x + a * 0.92, y - h * 0.84], [x - a * 0.92, y - h * 0.84]]), mix(M.pot, M.vigaL, 0.3), F(poly([[x + a * 0.2, y - h], [x + a, y - h], [x + a, y - h * 0.8], [x + a * 0.05, y - h * 0.8]]), M.potD, 0.6), iw);
}
const PADS = [[0, 0, 0, 1.05], [-0.42, -0.98, -34, 0.86], [0.4, -0.94, 30, 0.92], [-0.02, -1.24, -3, 0.8], [-1.0, -1.66, -44, 0.66], [-0.34, -1.95, -8, 0.7], [0.92, -1.62, 38, 0.68], [0.34, -1.98, 12, 0.64]];
export function nopal(x, y, s, o = {}) {      // (x, y) = its foot, s = px of one pad; n = how many pads
  const iw = o.w ?? 5, N = o.n ?? 8, c1 = o.dark ? mix(M.nopalD, M.night, 0.4) : M.nopal, c2 = o.dark ? mix(M.nopalD, M.night, 0.6) : M.nopalD, fr = o.dark ? mix(M.fruit, M.night, 0.35) : M.fruit, a1 = LZ.uid("n"), a2 = LZ.uid("n"), T = on(0, 0, s), G = on(0, 0, s * 0.32);
  let sp = ""; for (let j = 0; j < 11; j++) { const [a, b] = T([[-0.25 + 0.24 * (j % 3) + jj(j, 0.05), -0.22 - 0.23 * Math.floor(j / 3) + jj(j + 4, 0.05)]])[0], l = s * 0.05; sp += `M${r1(a)} ${r1(b)}l${r1(l)} ${r1(-l)}M${r1(a)} ${r1(b)}l${r1(-l)} ${r1(-l * 0.7)}M${r1(a)} ${r1(b)}l${r1(l * 0.3)} ${r1(l * 0.9)}`; }
  const pad = form(T([[0, 0.04], [-0.28, -0.2], [-0.42, -0.62], [-0.24, -1.0], [0.06, -1.08], [0.34, -0.92], [0.43, -0.55], [0.26, -0.16]]), c1, F(path(T([[0.1, 0.1], [0.24, -0.4], [0.12, -0.8], [-0.04, -1.2], [0.6, -1.2], [0.6, 0.1]])), c2, 0.85) + L(cur(T([[-0.3, -0.26], [-0.36, -0.6], [-0.2, -0.92]])), mix(c1, M.owallL, 0.5), s * 0.05, 0.8) + (o.dark ? "" : L(sp, mix(M.nopal, M.moonDisc, 0.65), Math.max(1.5, s * 0.018), 0.9)), iw * 1.15);
  const fruit = form(G([[0, 0.1], [-0.22, -0.18], [-0.24, -0.52], [0, -0.66], [0.24, -0.52], [0.22, -0.18]]), fr, F(path(G([[0.04, 0.1], [0.06, -0.3], [0.02, -0.7], [0.4, -0.6], [0.4, 0]])), mix(fr, M.bougD, 0.6), 0.8), iw * 0.9);
  let r = `<defs><g id="${a1}">${pad}</g><g id="${a2}">${fruit}</g></defs>`;
  for (let i = N - 1; i >= 0; i--) { const [px, py, a, k] = PADS[i], X = x + px * s * 0.8, Y0 = y + py * s * 0.8, ang = a + (o.sway ?? 0) * (1 + i * 0.3);
    if (i >= 3 || (i === 1 && N < 5)) for (const [u, v, q] of [[-0.16, -1.02, -18], [0.16, -1.03, 14], [0.36, -0.84, 42]].slice(0, 2 + (i % 2))) { const [gx, gy] = on(X, Y0, s * k, ang * PI / 180)([[u, v]])[0]; r += use(a2, gx, gy, 0.8 + 0.3 * hash(i * 3 + u), ang + q); }
    r += use(a1, X, Y0, k, ang); }
  return r;
}
export function agave(x, y, s, o = {}) {      // blades from (x, y); s = longest blade; spread in deg
  const n0 = o.n ?? 9, t = o.t ?? 0, sp = o.spread ?? 150, iw = o.w ?? 5; let r = "";
  const idx = Array.from({ length: n0 }, (_, i) => i).sort((a, b) => Math.abs(b - (n0 - 1) / 2) % 2 - Math.abs(a - (n0 - 1) / 2) % 2 || hash(a * 3.3) - hash(b * 3.3));
  for (const i of idx) { const u = i / (n0 - 1) - 0.5, a = (u * sp + (o.ang ?? 0) + jj((o.seed ?? 1) + i, 7) + sw(t, i, 3.7) * (o.wind ?? 0.4) * 2.2) * PI / 180, l = s * (0.72 + 0.34 * hash((o.seed ?? 1) + i * 2.7)) * (1 - 0.35 * Math.abs(u)), bd = u * 0.5, T = on(x + u * s * 0.24, y, l, a), wd = 0.085;
    const P = T([[-wd * 0.7, 0.05, 1], [-wd * 1.15, -0.4], [-wd * 0.55 + bd * 0.24, -0.78], [bd * 0.6, -1, 1], [wd * 0.75 + bd * 0.24, -0.72], [wd * 1.1, -0.36], [wd * 0.7, 0.05, 1]]), md = T([[0, 0.05], [0.01, -0.4], [bd * 0.26, -0.78], [bd * 0.6, -1]]);
    r += form(P, i % 2 ? M.agave : mix(M.agave, M.agaveD, 0.45), F(path([...md, ...T([[0.4, -0.7], [0.4, 0.05]])]), M.agaveD, 0.85) + L(cur(T([[-wd * 0.8, -0.1], [-wd * 0.85, -0.42], [-wd * 0.2 + bd * 0.24, -0.8]])), mix(M.agave, E.moonRim, 0.4), s * 0.014, 0.8), iw); }
  return r;
}
const leafD = (l, w) => path([[0, 0, 1], [l * 0.35, -w], [l, 0, 1], [l * 0.4, w * 0.9]]);
export function boug(Q, o = {}) {      // bougainvillea: Q = branches (each a few points); sc = size
  const a = LZ.uid("b"), b = LZ.uid("b"), c = LZ.uid("b"), t = o.t ?? 0, sc = o.sc ?? 1, iw = o.w ?? 4;
  const pet = (r) => path(on(0, 0, 1, r * PI / 180)([[0, 2, 1], [-15, -14], [-12, -32], [0, -42, 1], [13, -31], [14, -13]])), lf = leafD(44, 12);
  let s = `<defs><g id="${a}">${[10, 130, 250].map((r, i) => F(pet(r), i === 1 ? mix(M.boug, M.bougD, 0.4) : M.boug) + L(pet(r), E.ink, iw)).join("")}${L([10, 130, 250].map((r) => { const g = on(0, 0, 1, r * PI / 180)([[0, -8], [0, -28]]); return poly(g, false); }).join(""), M.bougD, 3)}${F(path(oval(0, 0, 5, 5, 1, 6)), M.litL)}</g><g id="${b}">${F(lf, M.leaf)}${L(lf + "M4 0L36 0", E.ink, iw * 0.7)}</g><g id="${c}">${F(lf, M.leafD)}${L(lf, E.ink, iw * 0.7)}</g></defs>`, st = "", lv = "", fl = "";
  Q.forEach((q, qi) => { const P = sample(q, 7); st += cur(q); P.forEach((p, i) => { const h = hash(qi * 31 + i * 3.7 + (o.seed ?? 0)), n1 = P[Math.min(P.length - 1, i + 1)], an = Math.atan2(n1[1] - p[1], n1[0] - p[0]) * 180 / PI, dy = sw(t, i * 0.5 + qi, 3.4) * (o.wind ?? 0.4) * 5;
    lv += use(i % 3 ? b : c, p[0], p[1] + dy, sc * (0.7 + 0.5 * h), an + 55 + 30 * h + dy) + use(i % 2 ? b : c, p[0], p[1] + dy, sc * (0.65 + 0.5 * h), an - 60 - 25 * h + dy);
    if (h > (o.thin ?? 0.42)) fl += use(a, p[0] + jj(i + qi * 5, 26 * sc), p[1] + jj(i * 2 + qi, 24 * sc) + dy, sc * (0.62 + 0.42 * hash(i * 9 + qi)), 360 * h + dy * 2); }); });
  return s + L(st, E.ink, 8 * sc) + L(st, M.leafD, 4 * sc) + lv + fl;
}
// the mesquite: a twisted dark tree with feather leaves. (x, y) = foot, s = height; dark 0..1 = how far away
export function mesquite(x, y, s, o = {}) {
  const f = LZ.uid("m"), g = LZ.uid("m"), t = o.t ?? 0, dk = o.dark ?? 0.5, c = mix(M.leafD, M.night, dk), c2 = mix(M.leaf, M.night, dk * 0.8), tr = mix(M.vigaD, M.night, dk * 0.8), sd = o.seed ?? 1; let wood = "", lv = "";
  const frond = (col) => { let d = ""; for (let i = 0; i < 6; i++) { const u = 8 + i * 9; for (const q of [-1, 1]) d += `M${u} 0q${5} ${q * 5} ${10 - i} ${q * (15 - i * 1.4)}q${-9} ${-q * 4} ${-10 + i} ${-q * (15 - i * 1.4)}Z`; } return L("M0 0Q30-3 64 0", col, 2.4) + F(d, col); };
  const grow = (px, py, a, l, w0, d) => { const a1 = a + jj(sd + px * 0.13 + d, 0.5), mx = px + Math.cos(a) * l * 0.5, my = py + Math.sin(a) * l * 0.5, ex = mx + Math.cos(a1) * l * 0.55, ey = my + Math.sin(a1) * l * 0.55; wood += path(tubePts(sample([[px, py], [mx, my], [ex, ey]], 3), (u) => lerp(w0, w0 * 0.62, u)));
    if (d <= 2) for (let i = 0; i < 5; i++) { const h = hash(sd + ex + i * 7), q = (a1 + jj(sd + ey + i, 1.3)) * 180 / PI + sw(t, ex * 0.01 + i, 3.3) * (o.wind ?? 0.4) * 7; lv += use(h > 0.55 ? g : f, lerp(mx, ex, 0.3 + 0.7 * h), lerp(my, ey, 0.3 + 0.7 * h), s / 620 * (0.62 + 0.5 * h), q); }
    if (d > 0) { grow(ex, ey, a1 - 0.35 - 0.35 * hash(sd + ex), l * 0.76, w0 * 0.62, d - 1); grow(ex, ey, a1 + 0.35 + 0.4 * hash(sd + ey), l * 0.7, w0 * 0.56, d - 1); if (d === 3) grow(mx, my, a + jj(sd + 5, 1.2), l * 0.6, w0 * 0.4, d - 2); } };
  grow(x, y, -PI / 2 + (o.lean ?? 0.15), s * 0.34, s * 0.045, o.depth ?? 4);
  return `<defs><g id="${f}">${frond(c)}</g><g id="${g}">${frond(c2)}</g></defs>` + F(wood, tr) + lv;
}
// ================================================================= the ground: big old flagstones. P = its upper edge, left to right; hz = the horizon they run to
export function ground(P, o = {}) {
  const GL = T.groundL(), GD = T.groundD(), y0 = Math.min(...P.map((p) => p[1])), y1 = o.y1 ?? 1990, hz = o.hz ?? y0 - 260, sd = o.seed ?? 1, vx = o.vx ?? 540, R = o.rows ?? 8, d = path([...crn(P), [1240, y1, 1], [-160, y1, 1]]);
  const E0 = (y1 - hz), zf = E0 / Math.max(20, y0 - 30 - hz), ys = Array.from({ length: R + 1 }, (_, i) => hz + E0 / lerp(zf, 1, (i / R) ** 0.62)), cw = o.cell ?? 330;
  const px = (r, c) => { const y = ys[clamp(r, 0, R)], k = (y - hz) / E0; return [vx + ((c + (r % 2 ? 0.5 : 0)) + jj(sd + r * 17 + c * 3.1, 0.34)) * cw * k, y + jj(sd + r * 13 + c * 7.7, 0.3) * cw * k * 0.5]; };
  let li = "", da = "", jt = ["", "", ""], hi = "";
  for (let r = 0; r < R; r++) { const k = (ys[r] - hz) / E0, n1 = Math.ceil(760 / (cw * k)) + 1; if (n1 > 26) continue;
    for (let c = -n1; c <= n1; c++) { const a = px(r, c), b = px(r, c + 1), off = r % 2 ? 1 : 0, e = px(r + 1, c + off), g = px(r + 1, c + 1 + off), h = hash(sd + r * 5.1 + c * 9.3); if (b[0] < -80 && g[0] < -80 || a[0] > 1160 && e[0] > 1160) continue;
      const mid = [(a[0] + e[0]) / 2 + jj(r * 3 + c, 16) * k, (a[1] + e[1]) / 2]; const gi = r < R * 0.4 ? 0 : r < R * 0.72 ? 1 : 2;
      jt[gi] += (hash(sd + r * 3.3 + c * 5.9) < 0.12 ? "" : `M${r1(a[0])} ${r1(a[1])}Q${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2 + jj(r + c * 5, 12) * k)} ${r1(b[0])} ${r1(b[1])}`) + (hash(sd + r * 7.3 + c * 2.9) < 0.24 ? "" : `M${r1(a[0])} ${r1(a[1])}Q${r1(mid[0])} ${r1(mid[1])} ${r1(e[0])} ${r1(e[1])}`);
      const cell = `M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}L${r1(g[0])} ${r1(g[1])}L${r1(e[0])} ${r1(e[1])}Z`; if (gi) { if (h > 0.74) li += cell; else if (h < 0.26) da += cell; } if (h > 0.4) hi += `M${r1(lerp(a[0], b[0], 0.1))} ${r1(a[1] + 9 * k + 2)}L${r1(lerp(a[0], b[0], 0.1 + 0.6 * h))} ${r1(lerp(a[1], b[1], 0.6) + 9 * k + 2)}`; } }
  let sp = "", pt = ""; for (let i = 0; i < 40; i++) { const u = hash(sd + i * 3.7) ** 0.7, y = lerp(y0 + 20, 1930, u), k = (y - hz) / E0, x = 1120 * hash(sd + i * 5.3) - 20; if (i % 3) sp += `M${r1(x)} ${r1(y)}q${r1(9 * k)} ${r1(-3 * k)} ${r1((18 + 26 * hash(i)) * k)} 0`; else pt += path(oval(x, y, (20 + 34 * hash(i * 7)) * k, (6 + 8 * hash(i * 9)) * k, i, 7, 0.12)); }
  const jc = mix(GD, E.ink, 0.22), jw = o.jw ?? 1;
  return F(d, o.col ?? T.ground()) + C(d, F(li, GL, 0.2) + F(da, GD, 0.3) + F(pt, GD, 0.5) + L(jt[0], jc, 2.2 * jw, 0.55) + L(jt[1], jc, 3.6 * jw, 0.7) + L(jt[2], jc, 5 * jw, 0.75) + L(hi, GL, 3.2, 0.42) + L(sp, GL, 3.4, 0.45) + F(path([...crn(P), ...P.slice().reverse().map((p) => [p[0], p[1] + (o.foot ?? 40)])]), GD, 0.6) + (o.inside ?? "")) + (o.w ? ink(cur(P), o.w) : "");
}
export const tuft = (x, y, s, seed = 1) => { let d = ""; for (let i = 0; i < 6; i++) { const u = i / 5 - 0.5, h = s * (0.6 + 0.5 * hash(seed + i)), e = x + u * s * 1.7; d += `M${r1(x + u * s * 0.6 - s * 0.06)} ${r1(y)}Q${r1(x + u * s * 0.8)} ${r1(y - h * 0.6)} ${r1(e)} ${r1(y - h)}Q${r1(x + u * s * 1.1 + s * 0.08)} ${r1(y - h * 0.5)} ${r1(x + u * s * 0.6 + s * 0.08)} ${r1(y)}Z`; } return F(d, M.agave) + L(d, E.ink, 2, 0.7); };
export const stone = (x, y, s, seed = 1) => form([[x - s, y + s * 0.1], [x - s * 0.7, y - s * 0.42], [x, y - s * 0.6], [x + s * 0.75, y - s * 0.34], [x + s, y + s * 0.12], [x, y + s * 0.26]], mix(M.ground, M.owallL, 0.25), F(path([[x + s * 0.1, y - s * 0.7], [x + s * 0.3, y - s * 0.1], [x - s * 0.3, y + s * 0.4], [x + s * 1.2, y + s * 0.4], [x + s * 1.2, y - s * 0.6]]), M.groundD, 0.8), 4);
// the long warm light that falls out of a door over the ground: from the sill (x0, x1, y) to (tx0, tx1, ty)
export const carpet = (x0, x1, y, tx0, tx1, ty, a0 = 1, a = Math.min(1.1, a0)) => (a > 0.01 ? F(path(crn([[x0, y], [x1, y], [tx1, ty], [lerp(tx0, tx1, 0.55), ty + 12], [tx0, ty - 6]])), mix(T.beam(), M.ground, 0.12), 0.72 * a) + F(path(crn([[lerp(x0, x1, 0.08), y], [lerp(x0, x1, 0.9), y], [lerp(lerp(x0, tx0, 0.62), lerp(x1, tx1, 0.62), 0.86), lerp(y, ty, 0.62)], [lerp(lerp(x0, tx0, 0.62), lerp(x1, tx1, 0.62), 0.1), lerp(y, ty, 0.6)]])), M.lit, 0.6 * a) : "");
// ================================================================= THE SHEET
export function rope(P, w = 6) { const d = cur(P), q = sample(P, 8); let tk = ""; for (let i = 0; i < q.length - 1; i++) { const l = Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]), m = Math.max(1, Math.round(l / (w * 2.2))); for (let j = 0; j < m; j++) { const x = lerp(q[i][0], q[i + 1][0], j / m), y = lerp(q[i][1], q[i + 1][1], j / m); tk += `M${r1(x - w * 0.25)} ${r1(y + w * 0.35)}l${r1(w * 0.5)} ${r1(-w * 0.7)}`; } } return L(d, E.ink, w * 1.9) + L(d, M.cord, w) + L(tk, M.cordD, w * 0.3); }
export const peg = (x, y, s, a = 0) => { const T = on(x, y, s, a); return form(T([[-0.16, -0.55, 1], [0.16, -0.55, 1], [0.2, 0.1], [0.14, 0.62, 1], [0.02, 0.62, 1], [0, 0.2, 1], [-0.03, 0.62, 1], [-0.15, 0.62, 1], [-0.2, 0.1]]), M.basket, F(path(T([[0.03, -0.6], [0.3, -0.6], [0.3, 0.7], [0.03, 0.7]])), M.basketD, 0.8), Math.max(3, s * 0.09)); };
export function sheet(o = {}) {
  const { x0 = 0, x1 = 300, t = 0, wind = 0.5, gust = 0, seed = 1 } = o, W = x1 - x0, ln = Array.isArray(o.len) ? o.len : [o.len ?? 600, o.len ?? 600], dir = o.dir ?? 1, fl = o.flare ?? 0.12, nf = o.folds ?? 5, w = o.w ?? 6, tear = clamp(o.tear ?? 0), NU = o.nu ?? Math.max(10, nf * 4), NV = 8, sc = Math.min(1.6, ln[0] / 700);
  const pegs = o.pegs ?? [0.04, 0.5, 0.96], top = o.rope ?? ((x) => (o.y0 ?? 100) + (x - x0) / W * ((o.y1 ?? o.y0 ?? 100) - (o.y0 ?? 100)));
  const ph = t * 0.55 + seed * 1.3, gs = gust * (1 + 0.16 * Math.sin(t * 8.3 + seed));
  const te = ease(tear), gone = o.fly ?? { x: 0, y: 0, rot: 0, lift: 0 };
  // P(u, v): the cloth. Every thread keeps its length: it only turns, more and more toward the hem.
  const A = (u, v) => (u - 0.5) * fl * 2 * (1 - te) + dir * gs * (0.22 + 0.62 * v) * (1 + 0.2 * Math.sin(t * 10.5 - v * 5.2 + u * 5 + seed)) + (0.02 + 0.07 * wind) * v * Math.sin(2 * PI * t / 3.8 - v * 2.4 + u * 2.6 + seed) + te * ((gone.lift ?? 1.5) + 0.5 * Math.sin(v * 5 - t * 13 + u * 2.4) * (0.4 + v));
  const cache = new Map();
  const base = (u) => { let l = 0; for (let i = 0; i < pegs.length - 1; i++) if (u >= pegs[i] && u <= pegs[i + 1]) l = Math.max(0, Math.sin(PI * (u - pegs[i]) / (pegs[i + 1] - pegs[i]))) ** 1.2 * (pegs[i + 1] - pegs[i]); if (u < pegs[0]) l = (pegs[0] - u) * 1.2; if (u > pegs[pegs.length - 1]) l = (u - pegs[pegs.length - 1]) * 1.2; const x = x0 + u * W, h = [x, top(x) + l * (o.sag ?? 34)]; if (!te) return h;
    const b = te * ((gone.rot ?? -0.9) + 0.55 * Math.sin(u * 4.6 - t * 9)), cx = x0 + W * 0.5, cy = top(cx), q = (u - 0.5) * W * lerp(1, 0.86, te); return [cx + q * Math.cos(b) + te * gone.x, cy + (h[1] - cy) * (1 - te) + q * Math.sin(b) + te * gone.y - Math.sin(PI * te) * 40]; };
  const col = (u) => { const k = Math.round(u * 1e4); let c = cache.get(k); if (c) return c; let [x, y] = base(u); c = [[x, y]]; const ds = lerp(ln[0], ln[1], u) / NV; for (let i = 0; i < NV; i++) { const a = A(u, (i + 0.5) / NV); x += Math.sin(a) * ds; y += Math.cos(a) * ds; const v = (i + 1) / NV, f = Math.sin(2 * PI * nf * u * 0.82 - ph) * v * v * (9 + 12 * wind) * sc; c.push([x + f * 0.7, y + f * 0.9]); } cache.set(k, c); return c; };
  const P = (u, v) => { const c = col(u), q = clamp(v) * NV, i = Math.min(NV - 1, Math.floor(q)); return [lerp(c[i][0], c[i + 1][0], q - i), lerp(c[i][1], c[i + 1][1], q - i)]; };
  const row = (v, a = 0, b = 1, k = NU) => Array.from({ length: k + 1 }, (_, i) => P(lerp(a, b, i / k), v));
  const side = (u) => [1, 2, 3, 4, 5, 6, 7].map((i) => P(u, i / 8)), cn = (R) => R.map((p, i) => (i === 0 || i === R.length - 1 ? [p[0], p[1], 1] : p));
  const d = path([...cn(row(0)), ...side(1), ...cn(row(1).reverse()), ...side(0).reverse()]);
  // folds: each starts at its peg, opens downward and wanders slowly across the cloth
  let wide = "", deep = "", lite = "", lines = "", tens = "";
  const nr = (u) => { for (let i = 0; i < pegs.length - 1; i++) if (u >= pegs[i] && u <= pegs[i + 1]) return lerp(pegs[i], pegs[i + 1], ease(((u - pegs[i]) / (pegs[i + 1] - pegs[i]) - 0.5) / 0.4 + 0.5)); return u < pegs[0] ? pegs[0] : pegs[pegs.length - 1]; }, wedge = (uc, hw, v0, v1, k = 5) => { const pg = nr(clamp(uc)), at = (v) => { const e = Math.min(1, v * 1.5) ** 0.7, c = lerp(pg, uc, e); return [c, hw * (0.12 + 0.88 * Math.sin(PI * Math.min(0.62, v * 0.66) / 1.24 * 1.1))]; }; const Lp = [], Rp = []; for (let i = 0; i <= k; i++) { const v = lerp(v0, v1, i / k), [c, h] = at(v); Lp.push(P(clamp(c - h), v)); Rp.push(P(clamp(c + h), v)); } return path([[...Lp[0], 1], ...Lp.slice(1, -1), [...Lp[k], 1], [...Rp[k], 1], ...Rp.slice(1, -1).reverse(), [...Rp[0], 1]]); };
  for (let i = 0; i < nf; i++) { const uc = (((i + 0.5 + jj(seed + i, 0.16)) / nf + ph / (2 * PI * nf * 0.82)) % 1 + 1) % 1, ed = Math.min(1, Math.min(uc, 1 - uc) * nf * 1.1) ** 0.8, h = hash(seed * 3 + i * 7), hw = (0.2 + 0.16 * h) / nf * ed; if (ed < 0.03) continue;
    wide += wedge(uc, hw, 0.02, 1.0); deep += wedge(uc + hw * 0.35, hw * 0.42, 0.16 + 0.1 * h, 1); lite += wedge(uc - hw * 1.7, hw * 0.5, 0.06, 0.96); if (ed > 0.5) { const c = uc + hw * 0.82, pg = nr(uc), gl = clamp((ed - 0.5) / 0.25); lines += cur([0.05, 0.22, 0.45, 0.68, 0.72 + 0.26 * h].map((v) => 0.05 + (v - 0.05) * gl).map((v) => P(clamp(lerp(pg, c, Math.min(1, v * 1.5) ** 0.7)), v))); } }
  for (const g of pegs) for (const [a, b] of [[-0.07, 0.17], [0.06, 0.14], [0.015, 0.24]]) if (g + a > 0 && g + a < 1) tens += cur([P(g, 0.012), P(g + a * 0.6, b * 0.55), P(g + a, b)]);
  const lit = clamp(o.lit ?? 0), base0 = lit ? mix(M.sheet, M.lit, 0.42 * lit) : M.sheet, dk = lit ? mix(M.sheetD, M.litD, 0.5 * lit) : M.sheetD, hl = lit ? mix(M.sheetL, M.litL, 0.62 * lit) : M.sheetL, sh = o.shade ?? 0;
  let s = F(wide, dk, 0.5) + F(deep, dk, 0.62) + F(lite, hl, 0.85);
  if (o.shadow) { const id = LZ.uid("w"), N = 8; let q = ""; for (let i = 0; i < N; i++) { const a = P(i / N, 0.5), b = P((i + 1) / N, 0.5), f = Math.sin(2 * PI * nf * (i + 0.5) / N * 0.82 - ph); q += C(path([...crn([P(i / N, 0)]), P(i / N, 0.5), ...crn([P(i / N, 1), P((i + 1) / N, 1)]), P((i + 1) / N, 0.5), ...crn([P((i + 1) / N, 0)])]), `<use href="#${id}" x="${r1(f * 9)}" y="${r1(f * 6)}"/>`); } s += `<defs><g id="${id}">${o.shadow}</g></defs><g style="mix-blend-mode:multiply">${q}</g>`; }
  s += L(tens, dk, 3.4 * Math.min(1.4, sc + 0.3), 0.9) + L(lines, mix(dk, M.night2, 0.45), Math.max(2, w * 0.42), 0.75);
  if (o.hem !== null) {      // embroidery near the hem: it rides on the cloth
    const hb = o.hem ?? "red", c = hb === "red" ? E.stitch : E.stitchB, v0 = o.hemV ?? 0.84, hs = (o.hemS ?? 1) * sc, id = LZ.uid("e"), nfw = Math.max(3, Math.round(W / (74 * hs)));
    const f1 = [0, 72, 144, 216, 288].map((a) => path(on(0, 0, 1, a * PI / 180)([[0, 0, 1], [-6.5, -11], [0, -20], [6.5, -11]]))).join("");
    s += def(id, F(f1, c) + F(path(oval(0, 0, 4, 4, 2, 6)), hb === "red" ? M.sheetL : M.marig)) + [v0 - 0.045, v0 + 0.075].map((v) => L(cur(row(v, 0.012, 0.988)), c, 6.4 * hs, 0.95, ` stroke-dasharray=".1 ${r1(16 * hs)}"`)).join("") + (hb === "red" ? "" : [v0 - 0.075, v0 + 0.105].map((v) => L(cur(row(v, 0, 1)), c, 4.5 * hs, 0.85)).join(""));
    let dt = ""; for (let i = 0; i < nfw; i++) { const u = (i + 0.5) / nfw, [x, y] = P(u, v0 + (i % 2 ? 0.03 : 0.004)), g = A(u, v0) * -57; s += use(id, x, y, hs * (i % 2 ? 0.8 : 1.05), g + i * 23); const [a, b] = P(u + 0.5 / nfw, v0 + 0.018); if (u + 0.5 / nfw < 0.98) dt += `M${r1(a)} ${r1(b)}l.1 0M${r1(a + 9 * hs)} ${r1(b - 9 * hs)}l.1 0M${r1(a - 9 * hs)} ${r1(b + 8 * hs)}l.1 0`; }
    s += L(dt, c, 6 * hs, 0.9);
  }
  s += L(cur(row(0.972, 0.006, 0.994)), dk, 2.6 * Math.max(0.8, sc), 0.9) + (sh ? F(d, M.owallD, sh) : "") + (o.inside ?? "");
  let out = form(d, base0, s, w);
  if (o.rim) out += L(cur(side(o.rim > 0 ? 1 : 0).map((p) => [p[0] - o.rim * w * 0.8, p[1]])), E.moonRim, w * 0.6, 0.8);
  if (o.pegs !== null && te < 0.03) for (const g of pegs) { const [x, y] = P(g, 0); out += peg(x, y - 4 * sc, (o.pegS ?? 62) * Math.min(1.5, sc + 0.1), jj(seed + g * 9, 0.13)); }
  return { svg: out, P, d };
}
// ================================================================= air
export function moths(t, L0, o = {}) {      // L0 = [[x, y, size]...]: each flutters round its place
  return L0.map(([x, y, s], i) => { const a = t * (1.1 + 0.3 * hash(i)) + i * 2.1, X = x + Math.cos(a) * s * 2.6 + Math.sin(a * 2.3) * s * 1.2, Y = y + Math.sin(a * 1.4) * s * 1.7 + Math.cos(a * 3.1) * s * 0.5, f = 0.35 + 0.65 * Math.abs(Math.sin(t * 17 + i)), r = Math.sin(a) * 25, w = (q) => path([[0, -2, 1], [q * s * 0.5 * f, -s * 0.62], [q * s * f, -s * 0.42], [q * s * 0.72 * f, 0], [q * s * 0.55 * f, s * 0.36], [0, s * 0.18, 1]]);
    return `<g transform="translate(${r1(X)} ${r1(Y)}) rotate(${r1(r)})">${F(w(1) + w(-1), o.col ?? M.sheet)}${L(w(1) + w(-1), E.ink, Math.max(1.4, s * 0.09))}${L(`M0${r1(-s * 0.3)}V${r1(s * 0.3)}`, M.vigaD, s * 0.16)}</g>`; }).join("");
}
export function dust(t, n0, box, a = 0.5, col = M.sheetL, o = {}) { let d = "", e = ""; const [x0, y0, x1, y1] = box, W = x1 - x0, H = y1 - y0; for (let i = 0; i < n0; i++) { const x = x0 + ((hash(i * 3.1) * W + t * (o.vx ?? 8) * (0.4 + hash(i)) + 12 * Math.sin(t * 0.9 + i)) % W + W) % W, y = y0 + ((hash(i * 7.3) * H - t * (o.vy ?? 7) * (0.4 + hash(i * 2))) % H + H) % H; if (i % 3) d += `M${r1(x)} ${r1(y)}h.1`; else e += `M${r1(x)} ${r1(y)}h.1`; } return L(d, col, 3.4, a) + L(e, col, 5.6, a * 0.8); }
const flyLeaves = (t, g, n0 = 9) => { if (g < 0.05) return ""; let d = ""; for (let i = 0; i < n0; i++) { const x = ((hash(i * 5) * 1400 + t * 900 * (0.6 + 0.6 * hash(i))) % 1400) - 160, y = 500 + 1200 * hash(i * 3) + 90 * Math.sin(t * 5 + i), T = on(x, y, 0.55 + 0.4 * hash(i), t * 9 + i); d += path(T([[-24, 0, 1], [0, -11], [26, 0, 1], [0, 10]])); } return F(d, M.leaf, Math.min(1, g * 1.3)) + L(d, E.ink, 2.5, Math.min(1, g)); };
// ================================================================= shadows on the ground
const MOONDIR = { SHEETS: [0.5, 0.16], JUMP: [0.4, 0.14], KNOT: [0.4, 0.15], FLY2: [0.1, 0.2], CATCH: [0.35, 0.16], FRONT: [-0.34, 0.17], WALL: [0.45, 0.13], FAR: [0.2, 0.2], LEFTW: [0.4, 0.15], RIGHTW: [-0.3, 0.16], WALLTOP: [0.3, 0.15] };
// what: { x, y (feet), rx, ry } = a soft long oval, or closed points [[x, y]...] of the silhouette (screen px; opt.y = the feet line, default the lowest point)
export function castShadow(what, view, o = {}) {
  const [kx, ky] = o.dir ?? MOONDIR[view] ?? [0.3, 0.15], c = mix(M.groundD, M.night, 0.55), a = o.a ?? 0.62;
  if (!Array.isArray(what)) { const { x, y, rx } = what, ry = what.ry ?? rx * 0.2, l = what.len ?? rx * 1.5, P = [[x - rx, y], [x - rx * 0.6, y - ry * 0.9], [x + rx * 0.5, y - ry * 0.9], [x + rx + kx * l * 0.5, y - ry * 0.2], [x + rx * 0.9 + kx * l * 1.5, y + ry * 0.6 + ky * l * 0.6], [x + kx * l * 1.4, y + ry + ky * l], [x - rx * 0.6 + kx * l * 0.3, y + ry]]; return F(path(P), c, a) + F(path(P.map((p) => [x + (p[0] - x) * 1.12, y + (p[1] - y) * 1.2])), c, a * 0.3); }
  const fy = o.y ?? Math.max(...what.map((p) => p[1])); return F(path(what.map((p) => [p[0] + (fy - p[1]) * kx, fy + (fy - p[1]) * ky])), c, a);
}
// ================================================================= more pieces
// flat clay slabs on a wall or a roof edge; broken 0..1 = slab no. `at` cracks and falls
export function coping(P, n0, w = 6, o = {}) {
  const q = sample(P, 12), len = [0]; for (let i = 1; i < q.length; i++) len.push(len[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const T = len[len.length - 1], pt = (u) => { const l = clamp(u) * T; let i = 1; while (i < len.length - 1 && len[i] < l) i++; const k = (l - len[i - 1]) / (len[i] - len[i - 1] || 1); return [lerp(q[i - 1][0], q[i][0], k), lerp(q[i - 1][1], q[i][1], k)]; }, h = T / n0 * 0.2; let s = "";
  for (let i = 0; i < n0; i++) { const a = pt((i + 0.02) / n0), b = pt((i + 0.98) / n0), up = h * (0.92 + 0.2 * hash(i * 3)), c = mix(mix(M.pot, M.owall, 0.42), i % 3 ? M.owallL : M.potD, 0.14 + 0.16 * hash(i));
    const slab = (x0, y0, x1, y1) => form([[x0, y0 - up, 1], [x1, y1 - up * 1.03, 1], [x1 + jj(i, 3), y1 + h * 0.42, 1], [(x0 + x1) / 2, (y0 + y1) / 2 + h * 0.5], [x0 + jj(i + 5, 3), y0 + h * 0.42, 1]], c, F(poly([[x0 - 9, y0 - up * 0.2], [x1 + 9, y1 - up * 0.2], [x1 + 9, y1 + h], [x0 - 9, y0 + h]]), M.potD, 0.5) + L(poly([[x0, y0 - up * 0.72], [x1, y1 - up * 0.75]], false), mix(M.owallL, E.moonRim, 0.35), h * 0.26, 0.85), w * 0.85);
    if (o.broken && i === o.at) { const u = ease(o.broken), m = pt((i + 0.45) / n0); s += slab(a[0], a[1], m[0] - 8 * u, m[1] + 5 * u) + `<g transform="translate(${r1(46 * u)} ${r1(1150 * u * u)}) rotate(${r1(70 * u)} ${r1(b[0])} ${r1(b[1])})">${slab(m[0] + 4, m[1], b[0], b[1])}</g>`; } else s += slab(a[0], a[1], b[0], b[1]); }
  return s;
}
// a house further down the lane: x, y = its top left corner; win = [[u, v]...] windows; on = how bright the windows are
export function laneHouse(x, y, w, h, t, o = {}) {
  const dk = o.dark ?? 0.2, top = [[x, y + 10], [x + w * 0.5, y], [x + w, y + 12]], on0 = o.on ?? 1, id = LZ.uid("g"), col = mix(M.owall, M.night2, dk + 0.12); let s = adobe(wallTop(top, y + h), { top, topOnly: false, w: o.w ?? 5, k: 0.7, seed: o.seed ?? 1, n: 14, col, colL: mix(M.owallL, M.night2, dk), colD: mix(M.owallD, M.night, dk) });
  const k = o.vk ?? Math.min(10, w * 0.035); for (let i = 0; i < Math.floor(w / 78); i++) s += viga(x + 34 + i * 78, y + 36, k, k * 0.9, k * 0.5, 3, i);
  for (const [u, v] of o.win ?? []) { const ww = o.ww ?? w * 0.17, wh = ww * 1.45, wx = x + u * w, wy = y + v * h, b = poly([[wx - ww / 2, wy], [wx + ww / 2, wy], [wx + ww / 2, wy + wh], [wx - ww / 2, wy + wh]]), g = 1 - 0.05 * Math.sin(t * 7 + x) * on0;
    s += F(path([[wx - ww * 0.9, wy - ww * 0.3], [wx + ww * 0.9, wy - ww * 0.35], [wx + ww * 1.05, wy + wh * 1.2], [wx - ww, wy + wh * 1.25]]), M.lit, 0.2 * on0) + F(b, mix(M.shutterD, M.lit, on0 * g)) + F(poly([[wx - ww * 0.36, wy + wh * 0.1], [wx + ww * 0.3, wy + wh * 0.1], [wx + ww * 0.22, wy + wh * 0.8], [wx - ww * 0.36, wy + wh * 0.72]]), M.litL, 0.75 * on0) + L(`M${r1(wx)} ${r1(wy)}V${r1(wy + wh)}M${r1(wx - ww / 2)} ${r1(wy + wh * 0.42)}H${r1(wx + ww / 2)}`, mix(M.shutterD, E.ink, 0.4), 3.4) + ink(b, 4) + F(poly([[wx - ww * 0.62, wy + wh], [wx + ww * 0.62, wy + wh], [wx + ww * 0.62, wy + wh + 7], [wx - ww * 0.62, wy + wh + 7]]), mix(col, M.owallL, 0.5)); }
  return s;
}
// a sheet that fell: a soft heap with its hem on top
export function fallen(x, y, k = 1) {
  const T = on(x, y, k), P = [[-190, 40], [-150, -20], [-80, -44], [-30, -88], [50, -70], [110, -30], [180, -20], [230, 34], [150, 60], [40, 50], [-60, 70], [-140, 62]];
  return F(path(T(P.map((p) => [p[0] * 1.08 + 14, p[1] * 0.7 + 34]))), M.groundD, 0.8) + form(T(P), M.sheet, F(path(T([[-150, 70], [-80, 0], [-40, -60], [-10, 0], [-40, 80]])) + path(T([[40, -80], [60, -10], [30, 70], [110, 60], [120, -20]])) + path(T([[170, -30], [160, 20], [180, 70], [260, 60], [240, 0]])), M.sheetD, 0.75) + F(path(T([[-60, -60], [-20, -96], [20, -80], [10, -30], [-14, 10]])), M.sheetL, 0.8) + L(cur(T([[-176, 24], [-110, 34], [-50, 42], [20, 22], [90, 34], [200, 22]])), E.stitch, 6 * k, 0.9, ` stroke-dasharray=".1 ${r1(15 * k)}"`) + L(cur(T([[-60, -40], [-50, 0], [-70, 44]])) + cur(T([[60, -60], [84, -10], [70, 40]])) + cur(T([[140, -16], [136, 20], [150, 48]])), mix(M.sheetD, M.night2, 0.4), 3.5 * k, 0.8), 6);
}
// ================================================================= THE VIEWS
export const house = (P, top, o = {}) => adobe(P, { top, topOnly: true, w: o.w ?? 7, k: o.k ?? 1, n: o.n ?? 30, seed: o.seed ?? 1, cracks: o.cracks, inside: o.inside });
export const wallTop = (P, y1) => [...P, [P[P.length - 1][0], y1, 1], [P[0][0], y1, 1]].map((p, i) => (i === 0 || i === P.length - 1 ? [p[0], p[1], 1] : p));
const VIEW = {
  SHEETS(V, t, o) {
    const rp = (x) => { const u = (x + 60) / 1220; return lerp(820, 716, u) + 520 * u * (1 - u) * 0.98; }, top = [[-80, 772], [240, 733], [640, 658], [1160, 540]], D = V.door, dx1 = D.x1 - 118;
    const dr = doorway({ x0: D.x0, x1: dx1, y0: D.y0 + 30, y1: D.y1 - 8, leafW: 118, open: o.door, detail: 2, w: 6 });
    let back = sky(t, { moon: V.moon, y1: 800 }) + mesquite(980, 700, 420, { t, wind: o.w, dark: 0.55, seed: 4, lean: -0.1 }) + nopal(62, 770, 92, { dark: true, n: 8, w: 4 });
    back += house(wallTop(top, 1540), top, { seed: 3, n: 40, cracks: [[[420, 1010], [452, 1046], [446, 1090], [470, 1120]]] }) + [[118, 782, 27], [668, 722, 28], [996, 652, 30]].map(([x, y, r], i) => viga(x, y, r, 46, 14, 5.5, i)).join("");
    back += tiles(-60, D.x0 - 14, 1262, 1332, { skew: -1.4, k: 82, w: 5 }) + tiles(dx1 + 10, 1160, 1226, 1294, { skew: -1.4, k: 78, w: 5 }) + dr.svg + ristra(976, 742, 360, 76, t, { wind: o.w });
    back += ground([[-80, 1512], [380, 1492], [700, 1456], [1160, 1420]], { hz: 1010, w: 6, seed: 2, col: mix(T.ground(), mix(T.groundL(), M.wallD, 0.14), 0.62), inside: carpet(D.x0, dx1, D.y1 - 8, 470, 800, 1700, 0.9 * o.door + 0.4 * o.dl) + F(path([[-60, 1560], [150, 1548], [330, 1600], [240, 1690], [-60, 1700]]), M.groundD, 0.6) });
    back += stone(170, 1590, 34) + stone(118, 1604, 22) + tuft(420, 1540, 24, 3) + pot(935, 1490, 104, 128, { w: 6 }) + agave(935, 1372, 118, { n: 7, t, wind: o.w, w: 4, spread: 110, seed: 5 });
    back += rope(Array.from({ length: 9 }, (_, i) => { const x = -60 + i * 152.5; return [x, rp(x)]; }), 6);
    const a = sheet({ x0: -70, x1: 246, rope: rp, len: [720, 566], t, wind: o.w, gust: o.gust, seed: 2, flare: 0.09, folds: 5, pegs: [0.18, 0.52, 0.93], w: 7 }), b = sheet({ x0: 1056, x1: 1330, rope: rp, len: [880, 930], t, wind: o.w, gust: o.gust, seed: 5, flare: 0.21, folds: 5, pegs: [0.03, 0.55, 0.96], w: 7 });
    const front = agave(40, 1950, 300, { n: 9, t, wind: o.w, seed: 2, w: 6, spread: 140 }) + stone(150, 1900, 60) + agave(975, 1990, 330, { n: 9, t, wind: o.w, seed: 8, w: 6, spread: 150 });
    return { back: back + a.svg + b.svg, mid: "", front, light: moths(t, [[700, 700, 20], [880, 1120, 15]]), at: { door: { x: (D.x0 + dx1) / 2, y: D.y1 - 8, x0: D.x0, x1: dx1, y0: D.y0 + 30, y1: D.y1 - 8 }, rope: { x: 505, y: rp(505) } } };
  },
  FRONT(V, t, o) {
    const topR = [[905, 706], [985, 660], [1170, 596]], topL = [[-90, 590], [60, 640], [214, 716], [300, 742]], D = V.door ?? { x0: 976, x1: 1170, y0: 838, y1: 1440 };
    let back = sky(t, { moon: V.moon, y1: 1200, seed: 3 }) + mesquite(300, 1010, 520, { t, wind: o.w, dark: 0.62, seed: 9 }) + mesquite(860, 1000, 380, { t, wind: o.w, dark: 0.7, seed: 3, lean: -0.2 });
    const wl = [[180, 900], [560, 884], [960, 900]]; back += house(wallTop(wl, 1480), wl, { seed: 8, w: 6, k: 0.8 });
    back += house([[-90, 590, 1], [60, 640], [214, 716], [262, 760, 1], [262, 1500, 1], [-90, 1500, 1]], topL.slice(0, 3), { seed: 5 }) + L("M264 762V1480", E.ink, 6) + viga(26, 706, 26, 48, 12, 5.5, 1) + viga(128, 752, 24, 44, 14, 5.5, 2);
    back += planks([[-40, 816], [148, 852], [148, 1096], [-40, 1092]], { n: 7, w: 5, bars: [0.16, 0.84], seed: 2 }) + form(crn([[-40, 790], [166, 832], [166, 858], [-40, 818]]), M.viga, "", 5.5) + form(crn([[-40, 1092], [168, 1096], [168, 1120], [-40, 1118]]), M.owallL, "", 5.5) + tiles(-60, 262, 1236, 1306, { k: 80, skew: 0.6 });
    back += house([[905, 706, 1], [985, 660], [1170, 596], [1170, 1500, 1], [905, 1500, 1]], topR, { seed: 6, inside: F(path([[926, 770], [990, 716], [1180, 640], [1180, 1500], [922, 1500], [936, 1100]]), mix(M.lit, M.wallL, 0.3), 0.78 + 0.1 * o.dl) }) + L("M905 708V1470", E.ink, 6) + viga(970, 712, 26, 52, 10, 5.5, 4) + viga(1050, 660, 28, 56, 10, 5.5, 5) + tiles(908, 1160, 1212, 1280, { k: 76, skew: -0.8 });
    const dr = doorway({ x0: D.x0 + 8, x1: D.x1, y0: D.y0, y1: D.y1, open: o.door, leafW: 90, detail: 1, w: 6 }); back += dr.svg + ristra(940, 912, 226, 46, t, { wind: o.w, ph: 2 }) + pot(930, 1464, 88, 120);
    back += ground([[-90, 1478], [540, 1462], [1170, 1456]], { hz: 1080, w: 6, seed: 7, inside: carpet(D.x0, D.x1, 1450, 760, 1200, 1700, 0.7 + 0.5 * o.dl) });
    back += tuft(330, 1650, 24, 2) + tuft(790, 1730, 26, 4) + tuft(880, 1600, 20, 6) + stone(850, 1610, 22);
    const bg = boug([[[-60, -60], [30, 90], [90, 180], [60, 330], [110, 440], [70, 560]], [[-40, 40], [140, 60], [250, 130], [330, 110]], [[-60, 260], [40, 380], [30, 520], [70, 640]], [[60, -60], [210, 0], [330, 30], [410, 10]]], { t, wind: o.w + o.gust, sc: 0.92, w: 4.5 });
    const front = agave(1010, 1930, 270, { n: 9, t, wind: o.w, seed: 4, w: 6, spread: 150 }) + agave(30, 1970, 150, { n: 7, t, wind: o.w, seed: 6, w: 5 }) + stone(130, 1900, 52);
    return { back: back + bg, mid: "", front, light: moths(t, [[960, 800, 17], [330, 560, 15]]), at: { door: { x: (D.x0 + D.x1) / 2, y: 1450, x0: D.x0, x1: D.x1, y0: D.y0, y1: D.y1 } } };
  },
  WALL(V, t, o) {
    const S = V.sheet, ed = o.sheetEdge ?? S.edge, topL = [[-80, 330], [220, 306], [560, 286]], topR = [[486, 172], [700, 138], [1160, 84]], gy = 716;
    let back = sky(t, { moon: V.moon, y1: 420, n: 10 }) + mesquite(60, 380, 260, { t, wind: o.w, dark: 0.75, seed: 2 }) + mesquite(400, 360, 330, { t, wind: o.w, dark: 0.7, seed: 7 }) + house(wallTop(topL, gy + 20), topL, { seed: 4, w: 6, k: 0.75 }) + [40, 130, 224, 318, 410].map((x, i) => viga(x, 356 - i * 6, 13, 18, 8, 4, i)).join("");
    back += nopal(24, 640, 62, { n: 8, w: 4 }) + pot(26, 716, 92, 116, { w: 5 }) + pot(312, 706, 84, 96, { w: 4.5 }) + agave(312, 622, 120, { n: 7, t, wind: o.w, seed: 6, w: 4, spread: 120 }) + agave(410, 706, 190, { n: 9, t, wind: o.w, seed: 3, w: 4 });
    const D = V.door ?? { x0: 566, x1: 762, y0: 300, y1: 748 }, dr = doorway({ x0: D.x0, x1: D.x1, y0: D.y0, y1: D.y1, open: o.door, leafW: 96, detail: 1, w: 5 });
    back += house([[486, 172, 1], [700, 138], [1160, 84], [1160, 780, 1], [486, 780, 1]], topR, { seed: 9 }) + L("M486 176V740", E.ink, 6) + [[520, 206], [622, 190], [736, 172], [842, 154]].map(([x, y], i) => viga(x, y, 19, 24, 12, 4.5, i)).join("") + tiles(488, 1160, 540, 598, { k: 66, skew: -0.6, w: 4 }) + dr.svg + ristra(855, 236, 236, 58, t, { wind: o.w });
    back += ground([[-80, 716], [486, 716], [780, 748], [1160, 770]], { hz: 560, w: 5, seed: 5, rows: 9, inside: carpet(D.x0, D.x1, D.y1, 180, 900, 1960, o.door * (0.4 + 0.3 * o.dl)) });
    const rp = (x) => 6 + (x - 330) * 0.16 + 34 * Math.sin(clamp((x - 300) / 900) * PI);
    back += tuft(420, 830, 20, 3) + stone(330, 800, 20) + rope([[280, -30], [560, rp(560) - 6], [ed + 14, rp(ed + 14)], [1160, rp(1160)]], 7);
    const wide = clamp((640 - ed) / 200), hemY = lerp(1236, 1560, wide), W0 = Math.max(430, 1230 - ed), wx = 940;
    back += adobe([[wx, 1060, 1], [1180, 1040, 1], [1180, 2000, 1], [wx + 4, 2000, 1], [wx - 6, 1500]], { w: 8, seed: 12, n: 16 });
    const sh = sheet({ x0: ed, x1: ed + W0, rope: rp, len: [hemY - rp(ed), hemY + 10 - rp(ed)], t, wind: o.w * 0.9, gust: o.gust, seed: 3, dir: -1, flare: lerp(0.06, 0.03, wide), folds: Math.round(lerp(5, 8, wide)), pegs: wide > 0.5 ? [0.03, 0.34, 0.68, 0.98] : [0.07, 0.52, 0.98], hem: "blue", hemV: (890 - rp(ed)) / (hemY - rp(ed)), hemS: lerp(0.95, 0.72, wide), w: 8, lit: o.dl, shadow: o.shadow, rim: -1, pegS: 84 });
    return { back, mid: sh.svg, front: "", light: "", at: { sheetEdge: { x: sh.P(0, 0.4)[0], y: V.heads.owl.y }, door: { x: (D.x0 + D.x1) / 2, y: D.y1, ...D }, wall: { x: wx, y: 1240 } }, extra: { sheetFront: sh.svg, sheetP: sh.P } };
  },
  JUMP(V, t, o) {
    const D = V.door, top = [[-80, 262], [300, 244], [760, 236], [1160, 218]], rp = (x) => 330 + 60 * Math.sin(clamp((x + 100) / 1280) * PI) - x * 0.05;
    const dr = doorway({ x0: D.x0 + 20, x1: D.x1 - 20, y0: D.y0, y1: D.y1, open: o.door, leafW: 196, detail: 2, w: 7 });
    let back = sky(t, { moon: { x: 900, y: 84, r: 74 }, y1: 420, n: 7 }) + house(wallTop(top, 1450), top, { seed: 3, n: 46, k: 1.25, cracks: [[[206, 640], [236, 690], [226, 742], [262, 800]]] }) + [[60, 330], [300, 318], [556, 310], [806, 300]].map(([x, y], i) => viga(x, y, 32, 40, 20, 6.5, i)).join("") + tiles(-60, D.x0 - 14, 1176, 1262, { k: 100, w: 6 }) + tiles(D.x1 - 2, 1160, 1170, 1256, { k: 100, w: 6 }) + dr.svg + ristra(212, 470, 470, 100, t, { wind: o.w, iw: 4.5 });
    back += ground([[-80, 1440], [330, 1424], [800, 1412], [1160, 1420]], { hz: 980, w: 7, seed: 12, cell: 380, inside: carpet(D.x0 + 20, D.x1 - 20, D.y1 + 10, 190, 960, 1900, 0.9 * o.door + 0.4 * o.dl) }) + pot(100, 1560, 190, 226, { w: 7 }) + agave(100, 1346, 250, { n: 9, t, wind: o.w, w: 6, spread: 140, seed: 5 }) + stone(910, 1560, 46) + tuft(840, 1580, 34, 2) + tuft(250, 1590, 30, 5);
    back += rope([[-60, rp(-60)], [240, rp(240)], [540, rp(540)], [840, rp(840)], [1150, rp(1150)]], 7);
    const a = sheet({ x0: 962, x1: 1250, rope: rp, len: [900, 960], t, wind: o.w, gust: o.gust, seed: 5, flare: 0.1, pegs: [0.05, 0.6, 0.97], w: 8, pegS: 78, dir: -1 }), b = sheet({ x0: -190, x1: 54, rope: rp, len: [920, 860], t, wind: o.w, gust: o.gust, seed: 9, flare: 0.08, pegs: [0.03, 0.5, 0.9], w: 8, pegS: 78 });
    return { back: back + b.svg, mid: a.svg, front: agave(1010, 1990, 260, { n: 7, t, wind: o.w, seed: 8, w: 7 }), light: moths(t, [[560, 330, 20], [860, 640, 17]]), at: { door: { x: 565, y: D.y1, x0: D.x0 + 20, x1: D.x1 - 20, y0: D.y0, y1: D.y1 } } };
  },
  SOCK(V, t, o) {      // behind her: the house she ran out of, big, soft and low in detail
    const top = [[-90, 330], [420, 270], [1170, 190]], dr = doorway({ x0: 756, x1: 1160, y0: 560, y1: 1640, open: 1, leafW: 200, detail: 1, w: 7 });
    let back = sky(t, { moon: { x: 190, y: 150, r: 104 }, y1: 520, n: 7, seed: 4 }) + mesquite(560, 330, 420, { t, wind: o.w + o.gust, dark: 0.6, seed: 6 }) + house(wallTop(top, 1700), top, { seed: 21, n: 40, k: 1.4, inside: F(path([[640, 480], [780, 420], [1170, 400], [1170, 1700], [640, 1700], [690, 1000]]), M.lit, 0.22) }) + [[92, 408], [420, 372], [736, 344]].map(([x, y], i) => viga(x, y, 40, 54, 22, 7, i)).join("") + tiles(-60, 720, 1330, 1440, { k: 126, w: 6 }) + dr.svg;
    back += ground([[-90, 1660], [1170, 1630]], { hz: 1200, w: 7, seed: 3, cell: 420, inside: carpet(756, 1160, 1640, 560, 1200, 1960, 0.8) });
    const rp = (x) => 236 + x * 0.12, a = sheet({ x0: -210, x1: 118, rope: rp, len: [1300, 1180], t, wind: o.w, gust: o.gust, seed: 2, flare: 0.05, pegs: [0.05, 0.5, 0.93], w: 9, pegS: 96 });
    return { back: back + rope([[-60, rp(-60)], [500, rp(500) + 40], [1160, rp(1160)]], 8) + a.svg, front: "", light: moths(t, [[700, 470, 22]]), at: {} };
  },
  ROOF(V, t, o) {
    const y = V.edge.y, top = [[-120, y + 44], [240, y + 14], [600, y], [1200, y - 34]], D = { x0: 716, x1: 916, y0: 1640, y1: 2180 };
    let back = sky(t, { moon: V.moon, y1: 1300, n: 17 }) + mesquite(1010, 1260, 640, { t, wind: o.w + o.gust, dark: 0.8, seed: 5, lean: 0.12 }) + mesquite(30, 1270, 470, { t, wind: o.w + o.gust, dark: 0.82, seed: 11, lean: -0.2 });
    back += house(wallTop(top, 2220), top, { seed: 31, n: 44, k: 1.3, w: 8, cracks: [[[560, 1330], [592, 1392], [580, 1450], [620, 1520], [610, 1560]]], inside: F(path([[600, 1700], [690, 1580], [930, 1560], [1060, 1690], [1080, 2220], [560, 2220]]), M.lit, 0.24) }) + coping(top, 13, 7) + [[20, y + 156], [262, y + 128], [528, y + 112], [800, y + 98], [1056, y + 86]].map(([x, yy], i) => viga(x, yy, 38, 16, 34, 7, i)).join("");
    back += doorway({ ...D, open: 1, leafW: 100, detail: 1, w: 6 }).svg + ristra(616, 1570, 330, 78, t, { wind: o.w + o.gust });
    const rp = (x) => 1500 + (x + 60) * 0.02 + 40 * Math.sin(clamp((x + 60) / 1220) * PI), b = sheet({ x0: 1000, x1: 1250, rope: rp, len: [560, 600], t, wind: o.w, gust: Math.max(o.gust, 0.25 * o.w), seed: 6, flare: 0.1, pegs: [0.06, 0.6, 0.97], w: 7 });
    back += ground([[-120, 2030], [1200, 2010]], { hz: 1700, y1: 2220, w: 6 }) + rope([[-60, rp(-60)], [300, rp(300)], [700, rp(700)], [1160, rp(1160)]], 6) + b.svg;
    return { back, front: "", light: moths(t, [[820, 1600, 18], [690, 1660, 13]]), at: { edgeL: { x: 240, y: y + 14 }, edgeR: { x: 940, y: y - 20 } } };
  },
  KNOT(V, t, o) {
    const top = [[430, 640], [700, 602], [1170, 540]], wl = [[-90, 706], [200, 690], [460, 700]], D = { x0: 800, x1: 926, y0: V.door.y - 160, y1: V.door.y + 176 };
    let back = sky(t, { moon: { x: 170, y: 190, r: 104 }, y1: 760, seed: 2 }) + mesquite(330, 760, 560, { t, wind: o.w, dark: 0.65, seed: 14 }) + mesquite(920, 620, 330, { t, wind: o.w, dark: 0.75, seed: 3 }) + house(wallTop(wl, 1100), wl, { seed: 2, w: 6, k: 0.8 });
    back += house(wallTop(top, 1100), top, { seed: 5, k: 0.9 }) + [[520, 676], [664, 656], [808, 636], [960, 614]].map(([x, y], i) => viga(x, y, 21, 26, 11, 5, i)).join("") + tiles(432, 1160, 966, 1018, { k: 60, skew: -0.5, w: 4 }) + doorway({ ...D, open: o.door, leafW: 66, detail: 1, w: 5 }).svg + ristra(740, 744, 176, 44, t, { wind: o.w }) + pot(1040, 1096, 84, 104, { w: 5 }) + nopal(1040, 1000, 52, { w: 3.5, n: 7 });
    back += ground([[-90, 1090], [430, 1082], [860, 1072], [1170, 1084]], { hz: 830, w: 6, seed: 9, rows: 9, inside: carpet(D.x0, D.x1, D.y1, 520, 1000, 1800, 0.75 * o.door + 0.4 * o.dl) }) + agave(300, 1130, 130, { n: 7, t, wind: o.w, w: 4, seed: 3 }) + stone(380, 1140, 20);
    const rp = (x) => 470 + x * 0.05 + 46 * Math.sin(clamp((x + 80) / 1300) * PI), a = sheet({ x0: -90, x1: 206, rope: rp, len: [820, 760], t, wind: o.w, gust: o.gust, seed: 2, flare: 0.09, pegs: [0.14, 0.52, 0.94], w: 7 }), b = sheet({ x0: 1010, x1: 1260, rope: rp, len: [900, 940], t, wind: o.w, gust: o.gust, seed: 7, flare: 0.12, pegs: [0.05, 0.6, 0.96], w: 7 });
    return { back: back + rope([[-60, rp(-60)], [240, rp(240)], [560, rp(560)], [880, rp(880)], [1160, rp(1160)]], 6.5) + a.svg + b.svg, front: "", light: moths(t, [[840, 700, 13], [980, 1010, 11]]), at: { door: { ...D, x: 863, y: D.y1 } } };
  },
  CLAW(V, t, o) {      // o.claw 0..1: three grooves run down the plaster, one coping slab breaks, crumbs fall
    const y = V.edge.y, u = clamp(o.claw ?? 0), top = [[-120, y + 26], [380, y + 4], [760, y - 8], [1200, y - 30]];
    let gr = ""; for (let i = 0; i < 3; i++) { const v = ease(clamp(u * 1.5 - i * 0.12)), x = 440 + i * 84, l = (430 - 50 * Math.abs(i - 1)) * v; if (v > 0.01) gr += F(path(tubePts(sample([[x, y + 50], [x + 14, y + 50 + l * 0.35], [x + 4, y + 50 + l * 0.7], [x + 26, y + 60 + l]], 4), (q) => 15 * (1 - q) ** 0.45 + 1.5, { tip: false })), mix(M.owallD, E.ink, 0.5)) + L(cur([[x + 17, y + 56], [x + 31, y + 50 + l * 0.35], [x + 20, y + 50 + l * 0.7], [x + 28, y + 56 + l]]), M.owallL, 6, 0.85); }
    let cr = ""; const cols = ["", "", ""]; if (u > 0.05) for (let i = 0; i < 26; i++) { const q = clamp(u * 1.35 - hash(i * 3) * 0.4), x = 420 + 230 * hash(i * 5) + jj(i, 260) * q, yy = y + 90 + 380 * hash(i * 7) * 0.4 + 1100 * q * q, r = 5 + 15 * hash(i * 9) ** 2; if (q > 0.01) cols[i % 3] += path(oval(x, yy, r, r * 0.8, i, 5, 0.25)); }
    cr = F(cols[0], M.owallL) + F(cols[1], M.owall) + F(cols[2], M.pot) + L(cols.join(""), E.ink, 3);
    let back = sky(t, { moon: { x: 700, y: 560, r: 330 }, y1: 1200, n: 13, seed: 6 }) + mesquite(1010, 1080, 460, { t, wind: o.w, dark: 0.85, seed: 4 });
    back += house(wallTop(top, 2040), top, { seed: 41, n: 60, k: 2.1, w: 11, cracks: [[[820, 1210], [862, 1300], [840, 1392], [900, 1500], [880, 1590]], [[862, 1300], [930, 1330], [960, 1390]]] }) + coping(top, 7, 10, { broken: u, at: 3 }) + viga(150, y + 330, 92, 76, 70, 10, 2) + viga(900, y + 280, 92, 76, 70, 10, 5) + gr + cr;
    return { back, front: "", light: "", at: { grip: { x: 530, y: y - 6 }, groove: { x: 530, y: y + 60 } } };
  },
  FLY1(V, t, o) {
    const y = V.roofline; let back = sky(t, { moon: V.moon, y1: 1500, n: 18, seed: 1 });
    back += F(path([[-120, y - 40, 1], [160, y - 130], [420, y - 70], [760, y - 160], [1200, y - 60, 1], [1200, 2060, 1], [-120, 2060, 1]]), mix(M.night2, M.owallD, 0.35)) + laneHouse(690, y - 150, 330, 520, t, { win: [[0.28, 0.2], [0.68, 0.2]], ww: 40, seed: 3, dark: 0.3 }) + laneHouse(-80, y - 110, 330, 520, t, { win: [[0.62, 0.22]], ww: 44, seed: 7, dark: 0.3 }) + mesquite(470, y + 90, 430, { t, wind: o.w + o.gust, dark: 0.75, seed: 9 }) + mesquite(1010, y + 60, 380, { t, wind: o.w + o.gust, dark: 0.75, seed: 2 });
    const top = [[-120, y + 60], [380, y + 30], [820, y + 44], [1200, y + 20]]; back += house(wallTop(top, 2060), top, { seed: 16, n: 30, k: 1.1 }) + coping(top, 14, 6) + [120, 400, 680, 960].map((x, i) => viga(x, y + 150, 30, 26, 22, 6, i)).join("");
    return { back, front: "", light: "", at: {} };
  },
  FLY2(V, t, o) {      // the line is in FRONT of her: she comes through it
    const g = V.ground, wl = [[-120, 1130], [300, 1112], [800, 1118], [1200, 1100]], lw = 900, e = ease(o.sheetTear), rp0 = (x) => lw - 34 + 70 * Math.sin(clamp((x + 80) / 1240) * PI);
    let back = sky(t, { moon: { x: 850, y: 230, r: 130 }, y1: 1200, n: 15, seed: 8 }) + mesquite(190, 1180, 760, { t, wind: o.w + o.gust, dark: 0.62, seed: 5, lean: 0.05 }) + mesquite(930, 1160, 560, { t, wind: o.w + o.gust, dark: 0.7, seed: 8, lean: -0.1 }) + house(wallTop(wl, g + 30), wl, { seed: 13, n: 34 }) + coping(wl, 15, 6) + pot(160, g + 26, 130, 160, { w: 6 }) + nopal(160, g - 124, 84, { w: 4.5 }) + agave(930, g + 14, 220, { n: 9, t, wind: o.w + o.gust, w: 5, seed: 4 });
    back += ground([[-120, g], [540, g - 10], [1200, g]], { hz: 1130, w: 7, seed: 6 });
    const cutx = 610, wh = (sd) => Math.sin(t * 15 + sd) * 26 * e;
    const Lr = e < 0.02 ? "" : rope([[-80, rp0(-80)], [120, lerp(rp0(120), 950, e)], [lerp(330, 210, e), lerp(rp0(330), 1120, e)], [lerp(cutx, 250 + wh(0), e), lerp(rp0(cutx), 1330 + wh(2), e)]], 7), Rr = e < 0.02 ? "" : rope([[1160, rp0(1160)], [1040, lerp(rp0(1040), 890, e)], [lerp(900, 960, e), lerp(rp0(900), 800, e) + wh(3)], [lerp(cutx, 850 + wh(1), e), lerp(rp0(cutx), 690 + wh(4), e)]], 7);
    const a = sheet({ x0: -90, x1: 214, rope: (x) => lerp(rp0(x), lerp(900, 1010, clamp((x + 80) / 300)), e), len: [560, 540], t, wind: o.w, gust: Math.max(o.gust, 0.6 * e), dir: -1, seed: 2, pegs: [0.08, 0.5, 0.94], w: 7 }), b = sheet({ x0: 640, x1: 1000, rope: rp0, len: [560, 560], t, wind: o.w, gust: Math.max(o.gust * 0.6, 0.5 * Math.sin(PI * e)), seed: 7, folds: 6, pegs: [0.05, 0.5, 0.95], w: 8, tear: o.sheetTear, fly: { x: 40, y: -190, rot: -0.75, lift: 1.25 } });
    return { back, mid: "", front: (e < 0.02 ? rope([[-80, rp0(-80)], [240, rp0(240)], [560, rp0(560)], [860, rp0(860)], [1160, rp0(1160)]], 7) : Lr + Rr) + a.svg + b.svg, light: "", at: { tear: { x: cutx, y: rp0(cutx) }, flying: { x: b.P(0.5, 0.4)[0], y: b.P(0.5, 0.4)[1] } } };
  },
  FLY3(V, t, o) {      // from below: the sky, the roof edge leaning in, branches
    const top = [[690, 1500], [900, 1310], [1200, 1080]], id = 1;
    let back = sky(t, { moon: { x: 190, y: 300, r: 120 }, y1: 1720, n: 26, seed: 11 }) + [[60, 520, 700, 60], [420, 940, 760, 80], [-160, 1230, 820, 92], [560, 240, 620, 46]].map(([x, y, w, h], i) => { const X = x + t * 26 * (1 + 0.3 * i) - 20; return F(path([[X, y, 1], [X + w * 0.22, y - h * 0.9], [X + w * 0.5, y - h * 0.7], [X + w * 0.74, y - h * 1.1], [X + w, y - h * 0.8, 1], [X + w * 0.7, y - h * 0.1], [X + w * 0.34, y + h * 0.14]]), mix(M.cloud, M.owallL, 0.22), 0.6) + L(cur([[X + w * 0.04, y - h * 0.2], [X + w * 0.24, y - h * 0.84], [X + w * 0.5, y - h * 0.64], [X + w * 0.74, y - h * 1.02], [X + w * 0.96, y - h * 0.8]]), M.owallL, 5, 0.55); }).join("") + mesquite(-20, 1700, 900, { t, wind: o.w + o.gust, dark: 0.72, seed: 17, lean: 0.28 });
    const wl = [[-120, 1660], [340, 1640], [700, 1650]]; back += house(wallTop(wl, 2060), wl, { seed: 2, n: 14, w: 7 }) + coping(wl, 8, 7) + house([[690, 1500, 1], [900, 1310], [1200, 1080], [1200, 2060, 1], [690, 2060, 1]], top, { seed: 6, n: 30, k: 1.3, w: 8, inside: F(path([[820, 1700], [960, 1560], [1200, 1500], [1200, 2060], [790, 2060]]), M.lit, 0.26) }) + coping(top, 8, 8) + [[752, 1590], [894, 1470], [1036, 1352]].map(([x, y], i) => viga(x, y, 34, -26, 26, 7, i)).join("") + doorway({ x0: 900, x1: 1060, y0: 1730, y1: 2160, open: 1, leafW: 80, detail: 1, w: 6 }).svg;
    return { back, front: "", light: "", at: {} };
  },
  CATCH(V, t, o) {
    const g = V.ground, wl = [[-120, 716], [330, 690], [760, 700], [1200, 676]];
    let back = sky(t, { moon: { x: 850, y: 250, r: 116 }, y1: 800, n: 12, seed: 5 }) + mesquite(240, 760, 560, { t, wind: o.w, dark: 0.6, seed: 5 }) + house(wallTop(wl, g + 30), wl, { seed: 23, n: 44, k: 1.2, cracks: [[[700, 860], [736, 920], [724, 980], [760, 1050]]] }) + coping(wl, 13, 7) + pot(120, g + 60, 200, 250, { w: 7 }) + nopal(120, g - 176, 128, { w: 5.5 });
    back += ground([[-120, g], [540, g - 12], [1200, g]], { hz: 880, w: 7, seed: 4, cell: 380 }) + agave(990, g + 70, 300, { n: 9, t, wind: o.w, w: 6, seed: 7 }) + stone(840, g + 80, 40) + tuft(300, g + 90, 32, 3);
    // the sheet that was torn down lies in a heap, its rope beside it
    back += fallen(900, 1690, 1.25) + rope([[1170, 1500], [980, 1560], [760, 1600], [690, 1680], [760, 1730]], 7) + boug([[[1140, 560], [1010, 640], [930, 740], [940, 860]], [[1150, 640], [1060, 760], [1040, 900], [1070, 1010]]], { t, wind: o.w, sc: 1, w: 4.5 });
    return { back, front: "", light: dust(t, Math.round(26 * o.dust), [120, 1200, 960, 1700], 0.55, M.groundL, { vx: 14, vy: 30 }), at: {} };
  },
  LEFTW(V, t, o) {
    const g = 1470, wl = [[-120, 800], [300, 776], [760, 786], [1200, 770]];
    let back = sky(t, { moon: { x: 130, y: 330, r: 100 }, y1: 900, n: 13, seed: 9 }) + mesquite(320, 860, 560, { t, wind: o.w, dark: 0.65, seed: 21 }) + house(wallTop(wl, g + 30), wl, { seed: 27, n: 34, k: 1.2 }) + coping(wl, 13, 7) + pot(330, g - 4, 130, 160, { w: 6 }) + agave(330, g - 156, 180, { n: 9, t, wind: o.w, w: 5, seed: 3 }) + ground([[-120, g], [540, g - 10], [1200, g]], { hz: 1080, w: 7, seed: 8, cell: 370 }) + tuft(420, 1590, 32, 2) + stone(500, 1640, 40);
    const rp = (x) => 560 + x * 0.06, a = sheet({ x0: -170, x1: 134, rope: rp, len: [860, 820], t, wind: o.w, gust: o.gust, seed: 2, flare: 0.08, pegs: [0.1, 0.5, 0.93], w: 8, pegS: 74 });
    return { back: back + rope([[-60, rp(-60)], [540, rp(540) + 26], [1160, rp(1160)]], 7) + a.svg, front: "", light: moths(t, [[380, 720, 15]]), at: {} };
  },
  RIGHTW(V, t, o) {
    const g = 1130, top = [[330, 560], [700, 520], [1200, 452]], D = { x0: 760, x1: 896, y0: 740, y1: 1112 };
    let back = sky(t, { moon: { x: 560, y: 250, r: 100 }, y1: 700, n: 11, seed: 12 }) + mesquite(880, 520, 420, { t, wind: o.w, dark: 0.7, seed: 6 }) + house([[-120, 640, 1], [360, 620], [360, 1160, 1], [-120, 1160, 1]], [[-120, 640], [360, 620]], { seed: 4 }) + house(wallTop(top, g + 30), top, { seed: 33, k: 0.95 }) + [[470, 616], [640, 598], [810, 578], [980, 556]].map(([x, y], i) => viga(x, y, 23, 28, 12, 5, i)).join("") + tiles(332, 1160, 978, 1036, { k: 66, skew: -0.5, w: 4.5 }) + doorway({ ...D, open: o.door, leafW: 74, detail: 1, w: 5 }).svg + ristra(700, 700, 200, 50, t, { wind: o.w });
    back += ground([[-120, g + 14], [540, g], [1200, g - 6]], { hz: 830, w: 6, seed: 11, rows: 9, inside: carpet(D.x0, D.x1, D.y1, 560, 980, 1900, 0.7 * o.door + 0.4 * o.dl) }) + tuft(1010, 1480, 30, 4) + stone(1030, 1590, 40);
    const rp = (x) => 420 + x * 0.04, b = sheet({ x0: 1034, x1: 1300, rope: rp, len: [900, 940], t, wind: o.w, gust: o.gust, seed: 7, flare: 0.1, pegs: [0.05, 0.6, 0.96], w: 7 });
    return { back: back + rope([[-60, rp(-60)], [540, rp(540) + 40], [1160, rp(1160)]], 6.5) + b.svg, front: agave(1050, 1990, 260, { n: 8, t, wind: o.w, seed: 8, w: 7 }), light: moths(t, [[900, 700, 12]]), at: { door: { ...D, x: 828, y: D.y1 } } };
  },
  FEATH(V, t, o) { const c = mix(M.featD, M.night, 0.35); let d = ""; for (let i = 0; i < 16; i++) { const x = 1160 * hash(i * 3) - 40, y = 2000 * hash(i * 5) - 40; d += path([[x, y - 90, 1], [x - 40, y], [x - 8, y + 130, 1], [x + 36, y + 10]]); } return { back: F("M-160-160H1240V2080H-160Z", c) + F(d, M.featD, 0.7) + F(path([[-160, -160, 1], [500, -160, 1], [300, 500], [-20, 1100], [-160, 1300, 1]]), M.night2, 0.16), front: "", light: "", at: {}, noDust: true }; },
  LCLOSE(V, t, o) {      // nothing but the sheet, warm from behind
    const sh = sheet({ x0: -190, x1: 1290, y0: -230, len: [2500, 2500], t, wind: o.w * 0.8, gust: o.gust * 0.5, seed: 4, folds: 8, flare: 0.02, pegs: [0.06, 0.34, 0.63, 0.92], sag: 90, hem: null, w: 0.01, lit: o.dl, nu: 34, shadow: o.shadow, inside: o.dl > 0 ? F(path([[540, 180], [980, 120], [1290, 500], [1290, 1500], [900, 1560], [560, 1200], [470, 640]]), M.litL, 0.22 * o.dl) + F(path([[760, 420], [1080, 380], [1290, 700], [1290, 1250], [960, 1260], [740, 960]]), E.flameL, 0.2 * o.dl) : "" });
    return { back: F("M-160-160H1240V2080H-160Z", M.sheetD) + sh.svg + F(path([[-160, -160, 1], [620, -160, 1], [400, 420], [330, 1100], [420, 2080, 1], [-160, 2080, 1]]), mix(M.sheetD, M.owall, 0.45), 0.4) + F(path([[-160, -160, 1], [330, -160, 1], [150, 500], [90, 1200], [160, 2080, 1], [-160, 2080, 1]]), mix(M.sheetD, M.owall, 0.6), 0.4), front: "", light: "", at: {}, extra: { sheetP: sh.P } };
  },
  FAR(V, t, o) {
    const g = V.ground, D = { x0: V.door.x - 100, x1: V.door.x + 100, y0: g - V.door.h + 6, y1: g + 4 }, top = [[120, 452], [540, 430], [960, 446]];
    let back = sky(t, { moon: { x: 770, y: 190, r: 104 }, y1: 560, n: 12, seed: 3 }) + mesquite(250, 520, 420, { t, wind: o.w, dark: 0.7, seed: 8 }) + house(wallTop(top, g + 20), top, { seed: 7, w: 6, k: 0.85 }) + [200, 340, 490, 640, 790].map((x, i) => viga(x, 506 - Math.abs(i - 2) * 2, 20, 16, 14, 5, i)).join("") + tiles(120, 960, 980, 1036, { k: 62, w: 4.5 }) + doorway({ ...D, open: o.door, leafW: 104, detail: 1, w: 5.5 }).svg + ristra(300, 660, 230, 56, t, { wind: o.w }) + pot(750, g + 6, 84, 104, { w: 5 }) + nopal(750, g - 92, 54, { w: 3.5 });
    // the lane wall runs toward us at the left, the line with its sheets at the right
    back += ground([[-120, g + 330], [150, g + 6], [540, g], [960, g + 6], [1200, g + 260]], { hz: 830, w: 6, seed: 14, rows: 9, inside: carpet(D.x0, D.x1, D.y1, 250, 860, 1960, 0.85 * o.door + 0.5 * o.dl) });
    back += house([[-120, 250, 1], [60, 420], [156, 520], [156, g + 10, 1], [-120, g + 350, 1]], [[-120, 250], [60, 420], [156, 520]], { seed: 18, k: 1.1 }) + L(`M156 520V${g + 6}`, E.ink, 6);
    const rp = (x) => 560 - (x - 880) * 0.75, s1 = sheet({ x0: 868, x1: 950, rope: rp, len: [560, 640], t, wind: o.w, gust: o.gust, seed: 4, folds: 3, pegs: [0.06, 0.94], w: 5, flare: 0.03, pegS: 40 });
    const s2 = sheet({ x0: 930, x1: 1220, y0: 300, y1: 120, len: [1290, 1600], t, wind: o.w, gust: o.gust, seed: 9, folds: 5, pegs: [0.06, 0.5, 0.95], w: 9, flare: 0.05, shade: 0.55, hem: "blue", rim: -1, pegS: 80 });
    return { back: back + rope([[780, rp(780) + 10], [900, rp(900)], [1000, rp(1000)], [1180, rp(1180)]], 5) + s1.svg, mid: "", front: s2.svg + agave(20, 1960, 270, { n: 8, t, wind: o.w, seed: 5, w: 7 }), light: moths(t, [[620, 560, 11], [380, 760, 9]]), at: { door: { ...D, x: V.door.x, y: D.y1 } } };
  },
  BREATH(V, t, o) {
    const wl = [[-120, 840], [400, 812], [1200, 830]];
    let back = sky(t, { moon: { x: 850, y: 230, r: 136 }, y1: 900, n: 14, seed: 13 }) + mesquite(220, 900, 660, { t, wind: o.w, dark: 0.7, seed: 25 }) + house(wallTop(wl, 1640), wl, { seed: 29, n: 26, k: 1.2 }) + coping(wl, 12, 7) + ground([[-120, 1620], [1200, 1610]], { hz: 1200, w: 7, seed: 2, cell: 400 });
    const rp = (x) => 380 - x * 0.05 + 40 * Math.sin(clamp((x + 60) / 1220) * PI), a = sheet({ x0: -170, x1: 110, rope: rp, len: [1130, 1060], t, wind: o.w, gust: o.gust, seed: 2, flare: 0.07, pegs: [0.1, 0.5, 0.92], w: 8, pegS: 80 }), b = sheet({ x0: 968, x1: 1270, rope: rp, len: [1150, 1190], t, wind: o.w, gust: o.gust, seed: 6, flare: 0.07, pegs: [0.06, 0.5, 0.95], w: 8, pegS: 80, hem: "blue" });
    return { back: back + rope([[-60, rp(-60)], [300, rp(300)], [760, rp(760)], [1160, rp(1160)]], 7.5) + a.svg + b.svg, front: "", light: "", at: {} };
  },
  WALLTOP(V, t, o) {      // over the wall into the lane; o.window 0..1: one window more lights up
    const y = V.wallY, top = [[-120, y + 16], [300, y], [760, y + 6], [1200, y - 14]], lw = clamp(o.window ?? 0);
    let back = sky(t, { moon: V.moon, y1: 1100, n: 16, seed: 2 }) + F(path([[-120, 960, 1], [140, 900], [420, 948], [760, 872], [1200, 940, 1], [1200, 1400, 1], [-120, 1400, 1]]), mix(M.night2, M.owallD, 0.3));
    back += mesquite(520, 1100, 330, { t, wind: o.w, dark: 0.8, seed: 9 }) + laneHouse(730, 900, 460, 420, t, { win: [[0.26, 0.3], [0.72, 0.32]], seed: 5, dark: 0.2 }) + laneHouse(330, 962, 270, 320, t, { win: [[0.5, 0.24]], seed: 8, dark: 0.34, on: lw }) + laneHouse(-110, 880, 400, 440, t, { win: [[0.62, 0.34]], seed: 2, dark: 0.16 });
    back += house(wallTop(top, 1800), top, { seed: 37, n: 54, k: 1.35, w: 8, cracks: [[[250, 1330], [290, 1400], [276, 1470], [316, 1560]]] }) + coping(top, 11, 8) + ground([[-120, 1780], [1200, 1768]], { hz: 1400, w: 7, seed: 5, cell: 400 }) + pot(900, 1840, 170, 200, { w: 7 }) + nopal(900, 1652, 100, { w: 5 });
    back += boug([[[-60, 1190], [70, 1260], [130, 1360], [110, 1480]], [[-60, 1260], [30, 1380], [40, 1520], [20, 1640]], [[-40, 1210], [120, 1230], [230, 1280], [270, 1350]]], { t, wind: o.w + o.gust, sc: 1.05, w: 4.5 });
    return { back, front: agave(200, 1990, 230, { n: 8, t, wind: o.w, seed: 5, w: 7 }), light: moths(t, [[820, 1010, 9]]), at: { wall: { x: 590, y: y + 2 }, window: { x: 465, y: 1040 } } };
  },
};

export function yard(view, t = 0, o0 = {}) {
  const V = LP.VIEWS[view]; if (!V || V.set !== "yard") throw new Error(`lz yard: no view "${view}"`);
  const o = { door: 1, doorLight: view === "LCLOSE" ? 0.62 : 0, wind: 0.45, gust: 0, sheetTear: 0, dust: 0.5, ...o0 }; o.dl = clamp(o.doorLight); o.w = clamp(o.wind); o.gust = clamp(o.gust, 0, 1.2);
  const R = VIEW[view]({ ...V, moon: V.moon && o.moonR ? { ...V.moon, r: o.moonR } : V.moon }, t, o);
  const pts = { ...R.at }; for (const k of ["moon", "door", "sheet", "bump", "bumpL", "bumpR", "edge", "line", "basket", "hands", "foot", "lights"]) if (V[k] && !pts[k]) pts[k] = V[k]; if (V.ground && !pts.ground) pts.ground = { x: 540, y: V.ground };
  return { back: R.back, mid: R.mid ?? "", front: (R.front ?? "") + flyLeaves(t, o.gust), light: (R.light ?? "") + (R.noDust ? "" : dust(t, Math.round(34 * o.dust), [-20, 200, 1100, 1900], 0.4 * (1 - 0.8 * Math.min(1, o.gust)), M.sheetL) + (o.gust > 0.04 ? dust(t, Math.round(70 * o.dust), [-60, 500, 1140, 1900], 0.5 * Math.min(1, o.gust), M.sheetL, { vx: 620, vy: 60 }) : "")), points: pts, at: (n) => { const p = pts[n]; if (!p) throw new Error(`lz yard ${view}: no point "${n}" (have ${Object.keys(pts).join(", ")})`); return p; }, ...(R.extra ?? {}) };
}
