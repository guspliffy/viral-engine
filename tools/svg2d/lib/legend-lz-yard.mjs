// La Lechuza, new version: THE YARD at night, between hanging sheets (shots 6-19c). E (Opus 5.6), 22 Dec 2026. Numbers = legend-lz-plan.mjs, colours = legend-lz-look.mjs, targets = key-I3, I4, I6.
// (usage header: see below, written with the final options)
import * as LZ from "./legend-lz-look.mjs";
import * as LP from "./legend-lz-plan.mjs";
import { path, sample, tubePts } from "./folklore/cast/kun-hands.mjs";      // pure curve tools only
const { M, E, hash, mix, clamp, lerp } = LZ;
const PI = Math.PI;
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
export const form = (P, col, inside, w) => { const d = typeof P === "string" ? P : path(P); return F(d, col) + (inside ? C(d, inside) : "") + (w ? ink(d, w) : ""); };
export const taper = (P, w, c, a, st = 4) => F(path(tubePts(sample(P, st), (s) => Math.max(0.4, w / 2 * Math.sin(PI * Math.min(1, 0.08 + s * 0.9)) ** 0.7), { tip: false })), c, a);
export const oval = (x, y, rx, ry, seed = 1, k = 10, amp = 0.03) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI, r = 1 + jj(seed + i * 1.7, amp); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; });
export const on = (x, y, s = 1, rot = 0) => { const c = Math.cos(rot) * s, q = Math.sin(rot) * s; return (P) => P.map((p) => [x + p[0] * c - p[1] * q, y + p[0] * q + p[1] * c, ...p.slice(2)]); };
export const sw = (t, ph = 0, T = 4) => Math.sin(2 * PI * t / T + ph) * 0.78 + Math.sin(2 * PI * t / T * 1.83 + ph * 2.3) * 0.22;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const def = (id, s) => `<defs><g id="${id}">${s}</g></defs>`;
const use = (id, x, y, s = 1, rot = 0, flip = 1) => `<use href="#${id}" transform="translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${r1(rot)})` : ""}${s !== 1 || flip !== 1 ? ` scale(${r2(s * flip)} ${r2(s)})` : ""}"/>`;
const quad = (q) => (u, v) => { const a = lerp(q[0][0], q[1][0], u), b = lerp(q[0][1], q[1][1], u), c = lerp(q[3][0], q[2][0], u), d = lerp(q[3][1], q[2][1], u); return [lerp(a, c, v), lerp(b, d, v)]; };      // corners TL TR BR BL
// ================================================================= sky
export function sky(t, o = {}) {      // { moon {x, y, r}, y1 (how far down), n (clouds), cover 0..1 (a thin cloud before the moon) }
  const id = LZ.uid("s"), y1 = o.y1 ?? 1300, m = o.moon; let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(M.night, E.ink, 0.12)}"/><stop offset=".45" stop-color="${M.night}"/><stop offset="1" stop-color="${mix(M.night2, M.cloud, 0.25)}"/></linearGradient><path d="M-160-160H1240V${r1(y1 + 40)}H-160Z" fill="url(#${id})"/>`;
  let st = ""; for (let i = 0; i < 30; i++) { const x = 1200 * hash(i * 3.3 + 1) - 60, y = y1 * 0.8 * hash(i * 5.7 + 2) - 40; if (!m || Math.hypot(x - m.x, y - m.y) > m.r * 1.5) st += `M${r1(x)} ${r1(y)}l1 .5`; }
  s += L(st, M.moonDisc, 3.6, 0.55);
  const sliver = (y, i, k = 1) => { const len = (110 + 330 * hash(i * 7 + 3)) * k, x = ((1700 * hash(i * 3 + 8) + t * (4 + 6 * hash(i))) % 1700) - 420, h = (5 + 8 * hash(i * 9)) * k; return `M${r1(x)} ${r1(y)}q${r1(len * 0.3)} ${r1(-h)} ${r1(len * 0.55)} ${r1(-h * 0.5)}t${r1(len * 0.45)} ${r1(-h * 0.1)}q${r1(-len * 0.2)} ${r1(h * 0.9)} ${r1(-len * 0.45)} ${r1(h * 0.7)}t${r1(-len * 0.55)} ${r1(-h * 0.1)}Z`; };
  let a = "", b = ""; const N = o.n ?? 15; for (let i = 0; i < N; i++) { const y = -20 + (y1 * 0.92) * ((i * 0.618 + 0.13) % 1), d = sliver(y, i + (o.seed ?? 0)); if (i % 3) a += d; else b += d; }
  s += F(a, M.cloud, 0.8) + F(b, mix(M.cloud, M.owallL, 0.4), 0.75);
  if (m) {
    const { x, y, r } = m, d = path(oval(x, y, r, r * 0.995, 2, 14, 0.006)), cr = (u, v, q, k) => F(path(oval(x + u * r, y + v * r, q * r, q * r * 0.88, k, 7, 0.09)), M.moonD, 0.7);
    s += F(path(oval(x, y, r * 1.1, r * 1.09, 6, 16, 0.012)), mix(M.night2, M.moonDisc, 0.35), 0.3) + F(d, M.moonDisc) + C(d, F(path([[x + r * 0.45, y - r * 1.2], [x + r * 0.82, y - r * 0.1], [x + r * 0.4, y + r * 0.75], [x - r * 0.4, y + r * 1.02], [x + r * 1.3, y + r * 1.4], [x + r * 1.5, y - r]]), M.moonD, 0.4) + cr(-0.4, -0.34, 0.17, 1) + cr(0.34, -0.42, 0.1, 2) + cr(0.1, 0.16, 0.2, 3) + cr(-0.42, 0.4, 0.12, 4) + cr(0.55, 0.12, 0.13, 5) + cr(-0.1, -0.62, 0.07, 8) + cr(-0.68, 0.02, 0.06, 6) + cr(0.24, 0.62, 0.09, 7));
    const cl = (dy, w, h, q) => { const X = x + r * (q + 0.03 * Math.sin(t * 0.2 + q)), Y = y + dy * r; return `M${r1(X - w * r)} ${r1(Y)}q${r1(w * r * 0.6)} ${r1(-h * r)} ${r1(w * r)} ${r1(-h * r * 0.4)}t${r1(w * r)} ${r1(-h * r * 0.2)}q${r1(-w * r * 0.7)} ${r1(h * r * 1.3)} ${r1(-w * r)} ${r1(h * r * 0.8)}t${r1(-w * r)} ${r1(-h * r * 0.2)}Z`; };
    s += F(cl(0.52, 1.1, 0.075, 0.35), M.cloud, 0.85) + F(cl(-0.28, 0.75, 0.05, -0.6), mix(M.cloud, M.owallL, 0.35), 0.8);
  }
  return s;
}
// ================================================================= adobe, beams, tiles
export function adobe(P, o = {}) {      // P = closed points; top = the points of the upper edge (rounded parapet, moonlit); w = ink; k = size of the marks; base y of the shade at the foot
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), W = x1 - x0, H = y1 - y0, k = o.k ?? 1, sd = o.seed ?? 1, d = o.d ?? path(P), n0 = o.n ?? 22, col = o.col ?? M.owall, li = o.colL ?? M.owallL, da = o.colD ?? M.owallD;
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
  let s = F(d, col) + C(d, F(bd, da, 0.24) + L(hi, li, Math.max(1.4, pw * 0.08), 0.55) + L(gr, da, Math.max(1.2, pw * 0.05), 0.7) + (o.inside ?? "") + L(gap, E.ink, Math.max(1.8, w * 0.8)) + (o.lit ? L(lg, M.litL, Math.max(2, pw * 0.07), o.lit) + L(gap, M.lit, Math.max(1.6, pw * 0.05), o.lit * 0.9) : ""));
  for (const v of o.bars ?? []) { const h = (o.barH ?? 0.055) / 2, b = [P(0, v - h), P(1, v - h), P(1, v + h), P(0, v + h)], bdq = poly(b); s += F(poly(b.map((p, i) => [p[0] + (i > 1 ? 3 : 0), p[1] + ht * 0.014])), da, 0.7) + F(bdq, mix(col, li, 0.18)) + L(poly([P(0.01, v - h * 0.55), P(0.99, v - h * 0.55)], false), li, Math.max(1.4, ht * h * 0.22), 0.7) + ink(bdq, w * 0.8) + F(Array.from({ length: k }, (_, i) => path(oval(...P((i + 0.5) / k, v), Math.max(1.6, ht * h * 0.2), Math.max(1.6, ht * h * 0.22), i, 6))).join(""), mix(da, E.ink, 0.6)); }
  return s + ink(d, w);
}
// the lit doorway. opening x0..x1, y0..y1; the leaf hangs at the right jamb and swings out to the right (leafW = its drawn width when open); detail 0 far, 1 middle, 2 close
export function doorway(o) {
  const { x0, x1, y0, y1 } = o, W = x1 - x0, H = y1 - y0, dt = o.detail ?? 1, w = o.w ?? 5, u = clamp(o.open ?? 1), X = (a) => x0 + a * W, Y = (b) => y0 + b * H, bx = (a, b, c, d2) => poly([[X(a), Y(b)], [X(c), Y(b)], [X(c), Y(d2)], [X(a), Y(d2)]]), d = bx(0, 0, 1, 1), glow = o.glow ?? 1;
  let in0 = F(d, M.lit) + F(path([[X(-0.1), Y(-0.1)], [X(0.9), Y(-0.05)], [X(0.72), Y(0.3)], [X(0.8), Y(0.62)], [X(0.3), Y(0.72)], [X(-0.1), Y(0.7)]]), M.litL, 0.45);
  if (dt >= 1) {
    const aw = path([[X(0.26), Y(0.75), 1], [X(0.26), Y(0.3), 1], [X(0.38), Y(0.14)], [X(0.62), Y(0.09)], [X(0.86), Y(0.16)], [X(0.98), Y(0.32), 1], [X(0.98), Y(0.75), 1]]);
    in0 += F(aw, M.litD, 0.55) + F(path([[X(0.33), Y(0.75), 1], [X(0.33), Y(0.32), 1], [X(0.44), Y(0.19)], [X(0.63), Y(0.14)], [X(0.84), Y(0.2)], [X(0.93), Y(0.34), 1], [X(0.93), Y(0.75), 1]]), mix(M.lit, M.wallL, 0.55)) + L(aw, mix(M.litD, M.woodD, 0.5), w * 0.55, 0.7);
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
  const LW = o.leafW ?? W * 0.62, a = u * PI * 0.62, fx = x1 - Math.cos(a) * W, nx = Math.cos(a) < 0 ? x1 + (-Math.cos(a) / 0.3681) * LW : fx, z = Math.sin(a) * H * (o.persp ?? 0.045), q = nx < x1 ? [[nx, y0 - z], [x1, y0], [x1, y1], [nx, y1 + z]] : [[x1, y0], [nx, y0 - z], [nx, y1 + z], [x1, y1]];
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
  let r = "", iw = o.w ?? 5; const N = o.n ?? 8, c1 = o.dark ? mix(M.nopalD, M.night, 0.4) : M.nopal, c2 = o.dark ? mix(M.nopalD, M.night, 0.6) : M.nopalD, fr = o.dark ? mix(M.fruit, M.night, 0.35) : M.fruit;
  const order = PADS.slice(0, N).map((p, i) => [p, i]).reverse();
  for (const [[px, py, a, k], i] of order) {
    const T = on(x + px * s * 0.8, y + py * s * 0.8, s * k, (a + (o.sway ?? 0) * (1 + i * 0.3)) * PI / 180), P = T([[0, 0.04], [-0.28, -0.2], [-0.42, -0.62], [-0.24, -1.0], [0.06, -1.08], [0.34, -0.92], [0.43, -0.55], [0.26, -0.16]]);
    if (i >= 3 || (i === 1 && N < 5)) for (const [u, v, q] of [[-0.16, -1.04, -18], [0.16, -1.05, 14], [0.36, -0.86, 42]].slice(0, 2 + (i % 2))) { const G = on(...T([[u, v]])[0], s * k * 0.34, (a + q) * PI / 180); r += form(G([[0, 0.1], [-0.22, -0.18], [-0.2, -0.52], [0, -0.62], [0.2, -0.52], [0.22, -0.18]]), fr, F(path(G([[0.04, 0.1], [0.06, -0.3], [0.02, -0.7], [0.4, -0.6], [0.4, 0]])), mix(fr, M.bougD, 0.6), 0.8), iw * 0.8); }
    let sp = "", sl = ""; for (let j = 0; j < 9; j++) { const u = -0.24 + 0.24 * (j % 3) + jj(i * 9 + j, 0.05), v = -0.26 - 0.26 * Math.floor(j / 3) + jj(i * 7 + j, 0.05), [a0, b0] = T([[u, v]])[0]; sp += `M${r1(a0)} ${r1(b0)}l${r1(s * k * 0.05)} ${r1(-s * k * 0.05)}`; sl += `M${r1(a0)} ${r1(b0)}l${r1(-s * k * 0.05)} ${r1(-s * k * 0.035)}`; }
    r += form(P, c1, F(path(T([[0.1, 0.1], [0.24, -0.4], [0.12, -0.8], [-0.04, -1.2], [0.6, -1.2], [0.6, 0.1]])), c2, 0.85) + L(cur(T([[-0.3, -0.26], [-0.36, -0.6], [-0.2, -0.92]])), mix(c1, M.owallL, 0.5), s * k * 0.05, 0.8) + (o.dark ? "" : L(sp + sl, mix(M.nopal, M.moonDisc, 0.65), Math.max(1.5, s * 0.02), 0.9)), iw);
  }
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
    if (d <= 2) for (let i = 0; i < 3; i++) { const h = hash(sd + ex + i * 7), q = (a1 + jj(sd + ey + i, 1.3)) * 180 / PI + sw(t, ex * 0.01 + i, 3.3) * (o.wind ?? 0.4) * 7; lv += use(h > 0.55 ? g : f, lerp(mx, ex, 0.3 + 0.7 * h), lerp(my, ey, 0.3 + 0.7 * h), s / 620 * (0.9 + 0.7 * h), q); }
    if (d > 0) { grow(ex, ey, a1 - 0.35 - 0.35 * hash(sd + ex), l * 0.76, w0 * 0.62, d - 1); grow(ex, ey, a1 + 0.35 + 0.4 * hash(sd + ey), l * 0.7, w0 * 0.56, d - 1); if (d === 3) grow(mx, my, a + jj(sd + 5, 1.2), l * 0.6, w0 * 0.4, d - 2); } };
  grow(x, y, -PI / 2 + (o.lean ?? 0.15), s * 0.34, s * 0.045, o.depth ?? 4);
  return `<defs><g id="${f}">${frond(c)}</g><g id="${g}">${frond(c2)}</g></defs>` + F(wood, tr) + lv;
}
// ================================================================= the ground: big old flagstones. P = its upper edge, left to right; hz = the horizon they run to
export function ground(P, o = {}) {
  const y0 = Math.min(...P.map((p) => p[1])), y1 = o.y1 ?? 1990, hz = o.hz ?? y0 - 260, sd = o.seed ?? 1, vx = o.vx ?? 540, R = o.rows ?? 8, d = path([...crn(P), [1240, y1, 1], [-160, y1, 1]]);
  const E0 = (y1 - hz), zf = E0 / Math.max(20, y0 - 30 - hz), ys = Array.from({ length: R + 1 }, (_, i) => hz + E0 / lerp(zf, 1, (i / R) ** 0.62)), cw = o.cell ?? 330;
  const px = (r, c) => { const y = ys[clamp(r, 0, R)], k = (y - hz) / E0; return [vx + ((c + (r % 2 ? 0.5 : 0)) + jj(sd + r * 17 + c * 3.1, 0.2)) * cw * k, y + jj(sd + r * 13 + c * 7.7, 0.12) * cw * k * 0.5]; };
  let li = "", da = "", jt = ["", "", ""], hi = "";
  for (let r = 0; r < R; r++) { const k = (ys[r] - hz) / E0, n1 = Math.ceil(760 / (cw * k)) + 1; if (n1 > 26) continue;
    for (let c = -n1; c <= n1; c++) { const a = px(r, c), b = px(r, c + 1), off = r % 2 ? 1 : 0, e = px(r + 1, c + off), g = px(r + 1, c + 1 + off), h = hash(sd + r * 5.1 + c * 9.3); if (b[0] < -80 && g[0] < -80 || a[0] > 1160 && e[0] > 1160) continue;
      const mid = [(a[0] + e[0]) / 2 + jj(r * 3 + c, 16) * k, (a[1] + e[1]) / 2]; const gi = r < R * 0.4 ? 0 : r < R * 0.72 ? 1 : 2;
      jt[gi] += `M${r1(a[0])} ${r1(a[1])}Q${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2 + jj(r + c * 5, 12) * k)} ${r1(b[0])} ${r1(b[1])}` + `M${r1(a[0])} ${r1(a[1])}Q${r1(mid[0])} ${r1(mid[1])} ${r1(e[0])} ${r1(e[1])}`;
      const cell = `M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}L${r1(g[0])} ${r1(g[1])}L${r1(e[0])} ${r1(e[1])}Z`; if (h > 0.72) li += cell; else if (h < 0.3) da += cell; if (h > 0.4) hi += `M${r1(lerp(a[0], b[0], 0.1))} ${r1(a[1] + 9 * k + 2)}L${r1(lerp(a[0], b[0], 0.1 + 0.6 * h))} ${r1(lerp(a[1], b[1], 0.6) + 9 * k + 2)}`; } }
  let sp = "", pt = ""; for (let i = 0; i < 40; i++) { const u = hash(sd + i * 3.7) ** 0.7, y = lerp(y0 + 20, 1930, u), k = (y - hz) / E0, x = 1120 * hash(sd + i * 5.3) - 20; if (i % 3) sp += `M${r1(x)} ${r1(y)}q${r1(9 * k)} ${r1(-3 * k)} ${r1((18 + 26 * hash(i)) * k)} 0`; else pt += path(oval(x, y, (20 + 34 * hash(i * 7)) * k, (6 + 8 * hash(i * 9)) * k, i, 7, 0.12)); }
  const jc = mix(M.groundD, E.ink, 0.22), jw = o.jw ?? 1;
  return F(d, M.ground) + C(d, F(li, M.groundL, 0.2) + F(da, M.groundD, 0.3) + F(pt, M.groundD, 0.5) + L(jt[0], jc, 2.2 * jw, 0.55) + L(jt[1], jc, 3.6 * jw, 0.7) + L(jt[2], jc, 5 * jw, 0.75) + L(hi, M.groundL, 3.2, 0.42) + L(sp, M.groundL, 3.4, 0.45) + F(path([...crn(P), ...P.slice().reverse().map((p) => [p[0], p[1] + (o.foot ?? 40)])]), M.groundD, 0.6) + (o.inside ?? "")) + (o.w ? ink(cur(P), o.w) : "");
}
export const tuft = (x, y, s, seed = 1) => { let d = ""; for (let i = 0; i < 6; i++) { const u = i / 5 - 0.5, h = s * (0.6 + 0.5 * hash(seed + i)), e = x + u * s * 1.7; d += `M${r1(x + u * s * 0.6 - s * 0.06)} ${r1(y)}Q${r1(x + u * s * 0.8)} ${r1(y - h * 0.6)} ${r1(e)} ${r1(y - h)}Q${r1(x + u * s * 1.1 + s * 0.08)} ${r1(y - h * 0.5)} ${r1(x + u * s * 0.6 + s * 0.08)} ${r1(y)}Z`; } return F(d, M.agave) + L(d, E.ink, 2, 0.7); };
const stone = (x, y, s, seed = 1) => form([[x - s, y + s * 0.1], [x - s * 0.7, y - s * 0.42], [x, y - s * 0.6], [x + s * 0.75, y - s * 0.34], [x + s, y + s * 0.12], [x, y + s * 0.26]], mix(M.ground, M.owallL, 0.25), F(path([[x + s * 0.1, y - s * 0.7], [x + s * 0.3, y - s * 0.1], [x - s * 0.3, y + s * 0.4], [x + s * 1.2, y + s * 0.4], [x + s * 1.2, y - s * 0.6]]), M.groundD, 0.8), 4);
// the long warm light that falls out of a door over the ground: from the sill (x0, x1, y) to (tx0, tx1, ty)
export const carpet = (x0, x1, y, tx0, tx1, ty, a = 1) => (a > 0.01 ? F(path(crn([[x0, y], [x1, y], [tx1, ty], [lerp(tx0, tx1, 0.55), ty + 12], [tx0, ty - 6]])), mix(M.lit, M.ground, 0.3), 0.55 * a) + F(path(crn([[lerp(x0, x1, 0.08), y], [lerp(x0, x1, 0.9), y], [lerp(lerp(x0, tx0, 0.62), lerp(x1, tx1, 0.62), 0.86), lerp(y, ty, 0.62)], [lerp(lerp(x0, tx0, 0.62), lerp(x1, tx1, 0.62), 0.1), lerp(y, ty, 0.6)]])), M.lit, 0.5 * a) : "");
// ================================================================= THE SHEET
export function rope(P, w = 6) { const d = cur(P), q = sample(P, 8); let tk = ""; for (let i = 0; i < q.length - 1; i++) { const l = Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]), m = Math.max(1, Math.round(l / (w * 2.2))); for (let j = 0; j < m; j++) { const x = lerp(q[i][0], q[i + 1][0], j / m), y = lerp(q[i][1], q[i + 1][1], j / m); tk += `M${r1(x - w * 0.25)} ${r1(y + w * 0.35)}l${r1(w * 0.5)} ${r1(-w * 0.7)}`; } } return L(d, E.ink, w * 1.9) + L(d, M.cord, w) + L(tk, M.cordD, w * 0.3); }
export const peg = (x, y, s, a = 0) => { const T = on(x, y, s, a); return form(T([[-0.16, -0.55, 1], [0.16, -0.55, 1], [0.2, 0.1], [0.14, 0.62, 1], [0.02, 0.62, 1], [0, 0.2, 1], [-0.03, 0.62, 1], [-0.15, 0.62, 1], [-0.2, 0.1]]), M.basket, F(path(T([[0.03, -0.6], [0.3, -0.6], [0.3, 0.7], [0.03, 0.7]])), M.basketD, 0.8), Math.max(3, s * 0.09)); };
export function sheet(o = {}) {
  const { x0 = 0, x1 = 300, t = 0, wind = 0.5, gust = 0, seed = 1 } = o, W = x1 - x0, ln = Array.isArray(o.len) ? o.len : [o.len ?? 600, o.len ?? 600], dir = o.dir ?? 1, fl = o.flare ?? 0.12, nf = o.folds ?? 5, w = o.w ?? 6, tear = clamp(o.tear ?? 0), NU = o.nu ?? Math.max(10, nf * 4), NV = 8, sc = Math.min(1.6, ln[0] / 700);
  const pegs = o.pegs ?? [0.04, 0.5, 0.96], top = o.rope ?? ((x) => (o.y0 ?? 100) + (x - x0) / W * ((o.y1 ?? o.y0 ?? 100) - (o.y0 ?? 100)));
  const ph = t * (0.32 + 0.5 * wind) + seed * 1.3, gs = gust * (1 + 0.16 * Math.sin(t * 8.3 + seed));
  const te = ease(tear), gone = o.fly ?? { x: 0, y: 0, rot: 0, lift: 0 };
  // P(u, v): the cloth. Every thread keeps its length: it only turns, more and more toward the hem.
  const A = (u, v) => (u - 0.5) * fl * 2 * (1 - te) + dir * gs * (0.22 + 0.62 * v) * (1 + 0.2 * Math.sin(t * 10.5 - v * 5.2 + u * 5 + seed)) + (0.02 + 0.07 * wind) * v * Math.sin(2 * PI * t / 3.8 - v * 2.4 + u * 2.6 + seed) + te * ((gone.lift ?? 1.5) + 0.5 * Math.sin(v * 5 - t * 13 + u * 2.4) * (0.4 + v));
  const cache = new Map();
  const base = (u) => { let l = 0; for (let i = 0; i < pegs.length - 1; i++) if (u >= pegs[i] && u <= pegs[i + 1]) l = Math.sin(PI * (u - pegs[i]) / (pegs[i + 1] - pegs[i])) ** 1.2 * (pegs[i + 1] - pegs[i]); if (u < pegs[0]) l = (pegs[0] - u) * 1.2; if (u > pegs[pegs.length - 1]) l = (u - pegs[pegs.length - 1]) * 1.2; const x = x0 + u * W, h = [x, top(x) + l * (o.sag ?? 34)]; if (!te) return h;
    const b = te * ((gone.rot ?? -0.9) + 0.55 * Math.sin(u * 4.6 - t * 9)), cx = x0 + W * 0.5, cy = top(cx), q = (u - 0.5) * W * lerp(1, 0.86, te); return [cx + q * Math.cos(b) + te * gone.x, cy + (h[1] - cy) * (1 - te) + q * Math.sin(b) + te * gone.y - Math.sin(PI * te) * 40]; };
  const col = (u) => { const k = Math.round(u * 1e4); let c = cache.get(k); if (c) return c; let [x, y] = base(u); c = [[x, y]]; const ds = lerp(ln[0], ln[1], u) / NV; for (let i = 0; i < NV; i++) { const a = A(u, (i + 0.5) / NV); x += Math.sin(a) * ds; y += Math.cos(a) * ds; const v = (i + 1) / NV, f = Math.sin(2 * PI * nf * u * 0.82 - ph) * v * v * (9 + 12 * wind) * sc; c.push([x + f * 0.7, y + f * 0.9]); } cache.set(k, c); return c; };
  const P = (u, v) => { const c = col(u), q = clamp(v) * NV, i = Math.min(NV - 1, Math.floor(q)); return [lerp(c[i][0], c[i + 1][0], q - i), lerp(c[i][1], c[i + 1][1], q - i)]; };
  const row = (v, a = 0, b = 1, k = NU) => Array.from({ length: k + 1 }, (_, i) => P(lerp(a, b, i / k), v));
  const side = (u) => [1, 2, 3, 4, 5, 6, 7].map((i) => P(u, i / 8)), cn = (R) => R.map((p, i) => (i === 0 || i === R.length - 1 ? [p[0], p[1], 1] : p));
  const d = path([...cn(row(0)), ...side(1), ...cn(row(1).reverse()), ...side(0).reverse()]);
  // folds: each starts at its peg, opens downward and wanders slowly across the cloth
  let wide = "", deep = "", lite = "", lines = "", tens = "";
  const nr = (u) => pegs.reduce((a, b) => (Math.abs(b - u) < Math.abs(a - u) ? b : a)), wedge = (uc, hw, v0, v1, k = 5) => { const pg = nr(clamp(uc)), at = (v) => { const e = Math.min(1, v * 1.5) ** 0.7, c = lerp(pg, uc, e); return [c, hw * (0.12 + 0.88 * Math.sin(PI * Math.min(0.62, v * 0.66) / 1.24 * 1.1))]; }; const Lp = [], Rp = []; for (let i = 0; i <= k; i++) { const v = lerp(v0, v1, i / k), [c, h] = at(v); Lp.push(P(clamp(c - h), v)); Rp.push(P(clamp(c + h), v)); } return path([[...Lp[0], 1], ...Lp.slice(1, -1), [...Lp[k], 1], [...Rp[k], 1], ...Rp.slice(1, -1).reverse(), [...Rp[0], 1]]); };
  for (let i = 0; i < nf; i++) { const uc = (((i + 0.5 + jj(seed + i, 0.16)) / nf + ph / (2 * PI * nf * 0.82)) % 1 + 1) % 1, ed = Math.min(1, Math.min(uc, 1 - uc) * nf * 1.1) ** 0.8, h = hash(seed * 3 + i * 7), hw = (0.2 + 0.16 * h) / nf * ed; if (ed < 0.03) continue;
    wide += wedge(uc, hw, 0.02, 1.0); deep += wedge(uc + hw * 0.35, hw * 0.42, 0.16 + 0.1 * h, 1); lite += wedge(uc - hw * 1.7, hw * 0.5, 0.06, 0.96); if (ed > 0.5) { const c = uc + hw * 0.82, pg = nr(uc); lines += cur([0.05, 0.22, 0.45, 0.68, 0.72 + 0.26 * h].map((v) => P(clamp(lerp(pg, c, Math.min(1, v * 1.5) ** 0.7)), v))); } }
  for (const g of pegs) for (const [a, b] of [[-0.07, 0.17], [0.06, 0.14], [0.015, 0.24]]) if (g + a > 0 && g + a < 1) tens += cur([P(g, 0.012), P(g + a * 0.6, b * 0.55), P(g + a, b)]);
  const lit = clamp(o.lit ?? 0), base0 = lit ? mix(M.sheet, M.lit, 0.42 * lit) : M.sheet, dk = lit ? mix(M.sheetD, M.litD, 0.5 * lit) : M.sheetD, hl = lit ? mix(M.sheetL, M.litL, 0.62 * lit) : M.sheetL, sh = o.shade ?? 0;
  let s = F(wide, dk, 0.5) + F(deep, dk, 0.62) + F(lite, hl, 0.85);
  if (o.shadow) { const id = LZ.uid("w"), N = 8; let q = ""; for (let i = 0; i < N; i++) { const a = P(i / N, 0.5), b = P((i + 1) / N, 0.5), f = Math.sin(2 * PI * nf * (i + 0.5) / N * 0.82 - ph); q += C(path([...crn([P(i / N, 0)]), P(i / N, 0.5), ...crn([P(i / N, 1), P((i + 1) / N, 1)]), P((i + 1) / N, 0.5), ...crn([P((i + 1) / N, 0)])]), `<use href="#${id}" x="${r1(f * 9)}" y="${r1(f * 6)}"/>`); } s += `<defs><g id="${id}">${o.shadow}</g></defs><g style="mix-blend-mode:multiply">${q}</g>`; }
  s += L(tens, dk, 3.4 * Math.min(1.4, sc + 0.3), 0.9) + L(lines, mix(dk, M.night2, 0.45), Math.max(2, w * 0.42), 0.75);
  if (o.hem !== null) {      // embroidery near the hem: it rides on the cloth
    const hb = o.hem ?? "red", c = hb === "red" ? E.stitch : E.stitchB, v0 = o.hemV ?? 0.84, hs = (o.hemS ?? 1) * sc, id = LZ.uid("e"), nfw = Math.max(3, Math.round(W / (74 * hs)));
    const f1 = [0, 72, 144, 216, 288].map((a) => path(on(0, 0, 1, a * PI / 180)([[0, 0, 1], [-6, -9], [0, -19, 1], [6, -9]]))).join("");
    s += def(id, F(f1, c) + F(path(oval(0, 0, 4, 4, 2, 6)), hb === "red" ? M.sheetL : M.marig)) + [v0 - 0.045, v0 + 0.075].map((v) => L(cur(row(v, 0.012, 0.988)), c, 6.4 * hs, 0.95, ` stroke-dasharray=".1 ${r1(16 * hs)}"`)).join("") + (hb === "red" ? "" : [v0 - 0.075, v0 + 0.105].map((v) => L(cur(row(v, 0, 1)), c, 4.5 * hs, 0.85)).join(""));
    let dt = ""; for (let i = 0; i < nfw; i++) { const u = (i + 0.5) / nfw, [x, y] = P(u, v0 + (i % 2 ? 0.03 : 0.004)), g = A(u, v0) * -57; s += use(id, x, y, hs * (i % 2 ? 0.8 : 1.05), g + i * 23); const [a, b] = P(u + 0.5 / nfw, v0 + 0.018); if (u + 0.5 / nfw < 0.98) dt += `M${r1(a)} ${r1(b)}l.1 0M${r1(a + 9 * hs)} ${r1(b - 9 * hs)}l.1 0M${r1(a - 9 * hs)} ${r1(b + 8 * hs)}l.1 0`; }
    s += L(dt, c, 6 * hs, 0.9);
  }
  s += L(cur(row(0.972, 0.006, 0.994)), dk, 2.6 * Math.max(0.8, sc), 0.9) + (sh ? F(d, M.owallD, sh) : "") + (o.inside ?? "");
  let out = F(d, base0) + C(d, s) + ink(d, w);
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
// ================================================================= THE VIEWS
const house = (P, top, o = {}) => adobe(P, { top, topOnly: true, w: o.w ?? 7, k: o.k ?? 1, n: o.n ?? 30, seed: o.seed ?? 1, cracks: o.cracks, inside: o.inside });
const wallTop = (P, y1) => [...P, [P[P.length - 1][0], y1, 1], [P[0][0], y1, 1]].map((p, i) => (i === 0 || i === P.length - 1 ? [p[0], p[1], 1] : p));
const VIEW = {
  SHEETS(V, t, o) {
    const rp = (x) => { const u = (x + 60) / 1220; return lerp(820, 716, u) + 520 * u * (1 - u) * 0.98; }, top = [[-80, 772], [240, 733], [640, 658], [1160, 540]], D = V.door, dx1 = D.x1 - 118;
    const dr = doorway({ x0: D.x0, x1: dx1, y0: D.y0 + 30, y1: D.y1 - 8, leafW: 118, open: o.door, detail: 2, w: 6 });
    let back = sky(t, { moon: V.moon, y1: 800 }) + mesquite(980, 700, 420, { t, wind: o.w, dark: 0.55, seed: 4, lean: -0.1 }) + nopal(62, 770, 92, { dark: true, n: 8, w: 4 });
    back += house(wallTop(top, 1540), top, { seed: 3, n: 40, cracks: [[[420, 1010], [452, 1046], [446, 1090], [470, 1120]]] }) + [[118, 782, 27], [668, 722, 28], [996, 652, 30]].map(([x, y, r], i) => viga(x, y, r, 46, 14, 5.5, i)).join("");
    back += tiles(-60, D.x0 - 14, 1262, 1332, { skew: -1.4, k: 82, w: 5 }) + tiles(dx1 + 10, 1160, 1226, 1294, { skew: -1.4, k: 78, w: 5 }) + dr.svg + ristra(976, 742, 360, 76, t, { wind: o.w });
    back += ground([[-80, 1512], [380, 1492], [700, 1456], [1160, 1420]], { hz: 1010, w: 6, seed: 2, inside: carpet(D.x0, dx1, D.y1 - 8, 470, 800, 1700, 0.9 * o.door + 0.4 * o.dl) + F(path([[-60, 1560], [150, 1548], [330, 1600], [240, 1690], [-60, 1700]]), M.groundD, 0.6) });
    back += stone(170, 1590, 34) + stone(118, 1604, 22) + tuft(420, 1540, 24, 3) + pot(935, 1490, 104, 128, { w: 6 }) + agave(935, 1372, 118, { n: 7, t, wind: o.w, w: 4, spread: 110, seed: 5 });
    back += rope(Array.from({ length: 9 }, (_, i) => { const x = -60 + i * 152.5; return [x, rp(x)]; }), 6);
    const a = sheet({ x0: -70, x1: 246, rope: rp, len: [720, 566], t, wind: o.w, gust: o.gust, seed: 2, flare: 0.09, folds: 5, pegs: [0.18, 0.52, 0.93], w: 7 }), b = sheet({ x0: 1000, x1: 1290, rope: rp, len: [830, 900], t, wind: o.w, gust: o.gust, seed: 5, flare: 0.2, folds: 5, pegs: [0.05, 0.55, 0.96], w: 7 });
    const front = agave(40, 1950, 300, { n: 9, t, wind: o.w, seed: 2, w: 6, spread: 140 }) + stone(150, 1900, 60) + agave(975, 1990, 330, { n: 9, t, wind: o.w, seed: 8, w: 6, spread: 150 });
    return { back: back + a.svg + b.svg, mid: "", front, light: moths(t, [[700, 700, 20], [880, 1120, 15]]), at: { door: { x: (D.x0 + dx1) / 2, y: D.y1 - 8, x0: D.x0, x1: dx1, y0: D.y0 + 30, y1: D.y1 - 8 }, rope: { x: 505, y: rp(505) } } };
  },
  FRONT(V, t, o) {
    const topR = [[905, 706], [985, 660], [1170, 596]], topL = [[-90, 590], [60, 640], [214, 716], [300, 742]], D = V.door ?? { x0: 1000, x1: 1190, y0: 838, y1: 1440 };
    let back = sky(t, { moon: V.moon, y1: 1200, seed: 3 }) + mesquite(300, 1010, 520, { t, wind: o.w, dark: 0.62, seed: 9 }) + mesquite(860, 1000, 380, { t, wind: o.w, dark: 0.7, seed: 3, lean: -0.2 });
    const wl = [[180, 900], [560, 884], [960, 900]]; back += house(wallTop(wl, 1480), wl, { seed: 8, w: 6, k: 0.8 });
    back += house([[-90, 590, 1], [60, 640], [214, 716], [262, 760, 1], [262, 1500, 1], [-90, 1500, 1]], topL.slice(0, 3), { seed: 5 }) + L("M264 762V1480", E.ink, 6) + viga(26, 706, 26, 48, 12, 5.5, 1) + viga(128, 752, 24, 44, 14, 5.5, 2);
    back += planks([[-40, 816], [148, 852], [148, 1096], [-40, 1092]], { n: 7, w: 5, bars: [0.16, 0.84], seed: 2 }) + form(crn([[-40, 790], [166, 832], [166, 858], [-40, 818]]), M.viga, "", 5.5) + form(crn([[-40, 1092], [168, 1096], [168, 1120], [-40, 1118]]), M.owallL, "", 5.5) + tiles(-60, 262, 1236, 1306, { k: 80, skew: 0.6 });
    back += house([[905, 706, 1], [985, 660], [1170, 596], [1170, 1500, 1], [905, 1500, 1]], topR, { seed: 6, inside: F(path([[930, 760], [1010, 716], [1180, 660], [1180, 1500], [940, 1500], [960, 1100]]), M.lit, 0.5 + 0.1 * o.dl) }) + L("M905 708V1470", E.ink, 6) + viga(970, 712, 26, 52, 10, 5.5, 4) + viga(1050, 660, 28, 56, 10, 5.5, 5) + tiles(908, 1160, 1212, 1280, { k: 76, skew: -0.8 });
    const dr = doorway({ x0: D.x0 + 8, x1: D.x1, y0: D.y0, y1: D.y1, open: o.door, leafW: 90, detail: 1, w: 6 }); back += dr.svg + ristra(952, 912, 226, 54, t, { wind: o.w, ph: 2 }) + pot(948, 1462, 96, 128);
    back += ground([[-90, 1478], [540, 1462], [1170, 1456]], { hz: 1080, w: 6, seed: 7, inside: carpet(D.x0, D.x1, 1450, 760, 1200, 1700, 0.7 + 0.5 * o.dl) });
    back += tuft(330, 1650, 24, 2) + tuft(790, 1730, 26, 4) + tuft(880, 1600, 20, 6) + stone(850, 1610, 22);
    const bg = boug([[[-60, -60], [30, 90], [90, 180], [60, 330], [110, 440], [70, 560]], [[-40, 40], [140, 60], [250, 130], [330, 110]], [[-60, 260], [40, 380], [30, 520], [70, 640]], [[60, -60], [210, 0], [330, 30], [410, 10]]], { t, wind: o.w + o.gust, sc: 0.92, w: 4.5 });
    const front = agave(1010, 1930, 270, { n: 9, t, wind: o.w, seed: 4, w: 6, spread: 150 }) + agave(30, 1970, 150, { n: 7, t, wind: o.w, seed: 6, w: 5 }) + stone(130, 1900, 52);
    return { back: back + bg, mid: "", front, light: moths(t, [[960, 800, 17], [330, 560, 15]]), at: { door: { x: (D.x0 + D.x1) / 2, y: 1450, x0: D.x0, x1: D.x1, y0: D.y0, y1: D.y1 } } };
  },
  WALL(V, t, o) {
    const S = V.sheet, ed = o.sheetEdge ?? S.edge, topL = [[-80, 330], [220, 306], [560, 286]], topR = [[486, 172], [700, 138], [1160, 84]], gy = 716;
    let back = sky(t, { moon: V.moon, y1: 420, n: 10 }) + mesquite(60, 380, 260, { t, wind: o.w, dark: 0.75, seed: 2 }) + mesquite(400, 360, 330, { t, wind: o.w, dark: 0.7, seed: 7 }) + house(wallTop(topL, gy + 20), topL, { seed: 4, w: 6, k: 0.75 }) + [40, 130, 224, 318, 410].map((x, i) => viga(x, 356 - i * 6, 13, 18, 8, 4, i)).join("");
    back += nopal(24, 640, 62, { n: 8, w: 4 }) + pot(26, 716, 92, 116, { w: 5 }) + mesquite(300, 700, 210, { dark: 0.3, seed: 12, t, wind: o.w }) + pot(312, 700, 84, 96, { w: 4.5 }) + agave(410, 706, 190, { n: 9, t, wind: o.w, seed: 3, w: 4 });
    const D = V.door ?? { x0: 566, x1: 762, y0: 300, y1: 748 }, dr = doorway({ x0: D.x0, x1: D.x1, y0: D.y0, y1: D.y1, open: o.door, leafW: 96, detail: 1, w: 5 });
    back += house([[486, 172, 1], [700, 138], [1160, 84], [1160, 780, 1], [486, 780, 1]], topR, { seed: 9 }) + L("M486 176V740", E.ink, 6) + [[520, 206], [622, 190], [736, 172], [842, 154]].map(([x, y], i) => viga(x, y, 19, 24, 12, 4.5, i)).join("") + tiles(488, 1160, 540, 598, { k: 66, skew: -0.6, w: 4 }) + dr.svg + ristra(855, 236, 236, 58, t, { wind: o.w });
    back += ground([[-80, 716], [486, 716], [780, 748], [1160, 770]], { hz: 560, w: 5, seed: 5, rows: 9, inside: carpet(D.x0, D.x1, D.y1, 180, 900, 1960, 0.45 * o.door + 1.0 * o.dl) });
    const rp = (x) => 6 + (x - 330) * 0.16 + 34 * Math.sin(clamp((x - 300) / 900) * PI);
    back += tuft(420, 830, 20, 3) + stone(330, 800, 20) + rope([[280, -30], [560, rp(560) - 6], [ed + 14, rp(ed + 14)], [1160, rp(1160)]], 7);
    const sh = sheet({ x0: ed, x1: Math.max(ed + 520, 1230), rope: rp, len: [S.y1 + 590 - rp(ed), 1700], t, wind: o.w * 0.9, gust: o.gust, seed: 3, dir: -1, flare: 0.045, folds: ed < 560 ? 8 : 6, pegs: ed < 560 ? [0.03, 0.34, 0.68, 0.98] : [0.045, 0.52, 0.98], hem: "blue", hemV: 0.47, hemS: 0.92, w: 8, lit: o.dl, shadow: o.shadow, rim: -1 });
    const wx = 930, corner = adobe([[wx, 1150], [1040, 1118], [1180, 1106], [1180, 2000, 1], [wx - 14, 2000, 1], [wx - 6, 1500]], { top: [[wx, 1150], [1040, 1118], [1180, 1106]], w: 8, seed: 12, n: 14 });
    return { back, mid: sh.svg, front: "", light: "", at: { sheetEdge: { x: sh.P(0, 0.4)[0], y: V.heads.owl.y }, door: { x: (D.x0 + D.x1) / 2, y: D.y1, ...D }, wall: { x: wx, y: 1150 } }, extra: { sheetFront: sh.svg, corner, sheetP: sh.P } };
  },
};
export function yard(view, t = 0, o0 = {}) {
  const V = LP.VIEWS[view]; if (!V || V.set !== "yard") throw new Error(`lz yard: no view "${view}"`);
  const o = { door: 1, doorLight: 0, wind: 0.45, gust: 0, sheetTear: 0, dust: 0.5, ...o0 }; o.dl = clamp(o.doorLight); o.w = clamp(o.wind); o.gust = clamp(o.gust, 0, 1.2);
  const R = (VIEW[view] ?? PLAIN)({ ...V, moon: V.moon && o.moonR ? { ...V.moon, r: o.moonR } : V.moon }, t, o);
  const pts = { ...R.at }; for (const k of ["moon", "door", "sheet", "bump", "bumpL", "bumpR", "edge", "line", "basket", "hands", "foot", "lights"]) if (V[k] && !pts[k]) pts[k] = V[k]; if (V.ground && !pts.ground) pts.ground = { x: 540, y: V.ground };
  return { back: R.back, mid: R.mid ?? "", front: (R.front ?? "") + flyLeaves(t, o.gust), light: (R.light ?? "") + dust(t, Math.round(34 * o.dust), [-20, 200, 1100, 1900], 0.4, M.sheetL, { vx: 8 + 300 * o.gust }), points: pts, at: (n) => { const p = pts[n]; if (!p) throw new Error(`lz yard ${view}: no point "${n}" (have ${Object.keys(pts).join(", ")})`); return p; }, ...(R.extra ?? {}) };
}
function PLAIN(V, t, o) {      // first pass for the views still to be painted: sky, wall, ground at the plan's numbers
  const g = typeof V.ground === "number" ? V.ground : V.wallY ?? V.edge?.y ?? V.roofline ?? 1400, y = g - 380, top = [[-80, y], [540, y - 16], [1160, y]];
  let back = sky(t, { moon: V.moon, y1: g }) + house(wallTop(top, g + 30), top) + ground([[-80, g], [540, g - 8], [1160, g]], { w: 6 }); const D = V.door;
  if (D) { const h = D.h ?? D.y1 - D.y0, x0 = D.x0 ?? D.x - h * 0.21, x1 = D.x1 ?? D.x + h * 0.21, y0 = D.y0 ?? D.y - h / 2; back += doorway({ x0, x1, y0, y1: y0 + h, open: o.door }).svg; }
  return { back, mid: "", front: "", light: "", at: {} };
}
