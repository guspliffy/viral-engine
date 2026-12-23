// Godfather Death: the room's views 1: the box of the room (walls, floor, ceiling in one-point perspective) and every view that looks at the DOOR. USAGE: only legend-gd-room.mjs imports this.
import * as GP from "./legend-gd-plan.mjs";
import { M, E, hash, mix, clamp, lerp, GD, f, f0, jt, ss, W1, W2, W3, poly, sm, fill, line, inkd, clipTo, shp, quad, rc, ell, leafD, dotD, cut, heartD, grainAlong, flick, persp, cam, glow, disc, discs, lights, litIn, crack, plasterIn, field, beam, outside, mist, doorway, windowOf, curtain, lamp, herbs, shelf, bag, clogs, strawStar, shirtLine, cupboard } from "./legend-gd-room-kit.mjs";
import { quilt, pblanket, edgeOf, edgeD, uvD, weave, uvCut, pillow, board, boardD, cradle, cradleAt, CRL } from "./legend-gd-room-bed.mjs";
export const OUT = [-90, -90, 1170, 2010];
// ---------------------------------------------------------------- the box. c: { bw [x0, y0, x1, y1] far wall, vp, S nearest scale, boards, joists [x..], beams [s..] across the ceiling, timb [[ax, ay, bx, by, w]], cracks, flake, x: [[cx, cy, hw, hh, w]] St Andrew's crosses = THE WAX WALL's sign, side: { l, r } timbers on the side walls }
export function box(c) {
  const [x0, y0, x1, y1] = c.bw, C = cam(c.vp), S = c.S ?? 3.4, sd = c.seed ?? 1; let s = "";
  // ceiling: dark boards, then beams across, then joists towards us
  s += fill(poly([C(x0, y0), C(x1, y0), C(x1, y0, S), C(x0, y0, S)]), mix(M.beam, M.beamD, 0.62)); let cl = ""; const nc = 11; for (let i = 0; i <= nc; i++) cl += poly([C(lerp(x0, x1, i / nc), y0), C(lerp(x0, x1, i / nc), y0, S)], false); s += line(cl, E.ink, W3, 0.7);
  for (let i = 0; i < nc; i++) s += grainAlong(C(lerp(x0, x1, (i + 0.5) / nc), y0, 1.05), C(lerp(x0, x1, (i + 0.5) / nc), y0, S * 0.8), 40, 3, i * 7 + sd, M.beam, 3, 0.7);
  // side walls
  for (const [q, xw] of [[0, x0], [1, x1]]) { const edge = C(xw, y0, S)[0]; if (q ? C(xw, 0)[0] > 1168 : C(xw, 0)[0] < -88) continue; void edge; const col = mix(M.plaster, M.plasterD, q ? 0.3 : 0.42);
    s += field([C(xw, y0), C(xw, y0, S), C(xw, y1, S), C(xw, y1)], sd + 40 + q * 9, { col, flake: null }); const ym = lerp(y0, y1, 0.56), sg = q ? -1 : 1, wd = 40 * (c.k ?? 1);
    const V = (sv, w) => shp(quad([C(xw, y0, sv), C(xw, y0, sv + w), C(xw, y1, sv + w), C(xw, y1, sv)], 7 + sv * 9, 2.5), M.beam, fill(poly([C(xw, y0, sv + (q ? 0 : w * 0.68)), C(xw, y0, sv + (q ? w * 0.32 : w + 0.03)), C(xw, y1, sv + (q ? w * 0.32 : w + 0.03)), C(xw, y1, sv + (q ? 0 : w * 0.68))]), M.beamL, 0.55) + grainAlong(C(xw, y0, sv + w / 2), C(xw, y1, sv + w / 2), wd * 0.6, 9, 17 + sv, M.beamD, 3, 0.85, 0.15), W1, 3), H = (y, w, a = 1, b = S) => shp(quad([C(xw, y - w / 2, a), C(xw, y - w / 2, b), C(xw, y + w / 2, b), C(xw, y + w / 2, a)], 5 + y, 2), M.beam, fill(poly([C(xw, y + w * 0.12, a), C(xw, y + w * 0.12, b), C(xw, y + w, b), C(xw, y + w, a)]), M.beamD, 0.7) + grainAlong(C(xw, y - w * 0.2, a), C(xw, y - w * 0.2, b), w, 6, 27, M.beamD, 3, 0.8), W1, 4);
    if (c.x && c.waxSide === q) { const a = [C(xw, y0 + 20, 1.12), C(xw, y1 * 0.98, 1.62)], b = [C(xw, y0 + 20, 1.62), C(xw, y1 * 0.98, 1.12)]; s += beam(a[0], a[1], wd * 1.1, 61) + beam(b[0], b[1], wd * 1.1, 62); }
    s += H(ym, wd) + H(y1 - wd * 0.3, wd * 0.8) + V(1, 0.07 * (c.pw ?? 1)) + V(1.72, 0.12 * (c.pw ?? 1)) + (c.brace === false ? "" : beam(C(xw, y0 + 10, 1.62), C(xw, ym - 10, 1.12), wd * 0.8, 71 + q, { side: sg })); }
  // far wall: plaster fields between dark timber
  s += field([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], sd, { flake: c.flake });
  for (const a of c.cracks ?? []) s += crack(...a);
  for (const [cx, cy, hw, hh, w] of c.x ?? []) if (c.waxSide == null) s += beam([cx - hw, cy - hh], [cx + hw, cy + hh], w, 81, { pegs: [0.5] }) + beam([cx + hw, cy - hh], [cx - hw, cy + hh], w, 82, { side: -1, pegs: [0.06, 0.47, 0.53, 0.94] });
  for (const [ax, ay, bx, by, w, o] of c.timb ?? []) s += beam([ax, ay], [bx, by], w, f0(ax * 0.13 + by * 0.07) + 3, { pegs: [0.05, 0.95], ...(o ?? {}) });
  s += beam([x0 - 20, y0 + 8], [x1 + 20, y0 + 8], 46 * (c.k ?? 1), 91);
  // floor
  const n = c.boards ?? 11, fl = poly([C(x0, y1), C(x1, y1), C(x1, y1, S), C(x0, y1, S)]); let sm1 = "", jo = "", nl = "", ton = "", gr = ""; for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n), h = hash(i * 7.3 + sd); if (h < 0.66) ton += fill(poly([C(a, y1), C(b, y1), C(b, y1, S), C(a, y1, S)]), h < 0.3 ? M.floorD : M.floorL, h < 0.3 ? 0.42 : 0.35); if (i) sm1 += poly([C(a, y1), C(a, y1, S)], false); for (const q of [1.12 + 0.6 * hash(i * 3.1 + sd), 1.9 + 0.9 * hash(i * 5.7 + sd)]) { if (q > S) continue; const p = C(a, y1, q), r = C(b, y1, q); jo += poly([p, r], false); nl += dotD(lerp(p[0], r[0], 0.25), p[1] - 9 * q) + dotD(lerp(p[0], r[0], 0.75), p[1] - 9 * q); } gr += grainAlong(C((a + b) / 2, y1, 1.02), C((a + b) / 2, y1, Math.min(S, 2.6)), (b - a) * 1.1, 6, i * 13 + sd, i % 3 ? M.floorD : M.floorL, 3, 0.75, 0.16); }
  s += fill(fl, M.floor) + clipTo(fl, ton + gr + line(sm1 + jo, E.ink, W2, 0.85) + line(nl, E.ink, 6, 0.6)) + beam([x0, y1 - 2], [x1, y1 - 2], 22 * (c.k ?? 1), 95, { w: W2 });
  for (const bs of c.beams ?? []) { const a = C(x0, y0, bs), b = C(x1, y0, bs), h = 44 * bs * (c.k ?? 1); s += fill(poly([[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + h * 1.3], [a[0], a[1] + h * 1.3]]), E.ink, 0.25) + beam([a[0] - 30, a[1] + h * 0.45], [b[0] + 30, b[1] + h * 0.45], h, 93 + bs); }
  for (const jx of c.joists ?? []) { const w = 24 * (c.k ?? 1), dn = 26 * (c.k ?? 1), sx = jx < c.vp[0] ? 1 : -1, a = 1.02; s += fill(poly([C(jx + sx * w, y0, a), C(jx + sx * w, y0, S), C(jx + sx * w, y0 + dn, S), C(jx + sx * w, y0 + dn, a)]), M.beamD) + shp(quad([C(jx - w, y0 + dn, a), C(jx + w, y0 + dn, a), C(jx + w, y0 + dn, S), C(jx - w, y0 + dn, S)], 9 + jx, 2), M.beam, grainAlong(C(jx, y0 + dn, 1.05), C(jx, y0 + dn, S * 0.7), w * 2, 8, jx, M.beamD, 3, 0.8) + fill(poly([C(jx - w, y0 + dn, a), C(jx - w * 0.7, y0 + dn, a), C(jx - w * 0.7, y0 + dn, S), C(jx - w, y0 + dn, S)]), M.beamL, 0.6), W1, 6); }
  return { s, C };
}
// the cold light through the open door: a hand-cut fan on the boards
export const doorFan = (C, q, u, t, k = 1, S = 3, lean = -0.1) => { const a = 0.52 * u * k; if (a < 0.02) return ""; const w = q.x1 - q.x0, P = (x, s) => C(x, q.y1 + 6, s), fan = (g, al) => `<path d="${quad([P(q.x0 + w * (0.06 + g), 1), P(q.x1 - w * (0.04 + g), 1), P(q.x1 + w * (0.12 - g + lean), S), P(q.x0 - w * (0.12 - g - lean), S)], 5 + g * 50, 6)}" fill="${M.halo}" opacity="${f(al * 100) / 100}" style="mix-blend-mode:screen"/>`; return fan(0, a * 0.7) + fan(0.13, a * 0.6); };
const A = (v) => GP.VIEWS[v].at;
export const rectOf = (d) => ({ x0: d.x - d.w / 2, x1: d.x + d.w / 2, y0: d.y - d.h / 2, y1: d.y + d.h / 2 });
// everything that looks at the door: box + door + light. Returns { b, C, q, D, L, doorFront }
function doorRoom(v, t, st, c) {
  const q = rectOf(A(v).door), R = box(c), k = (q.x1 - q.x0) / 480, D = doorway(t, st.door, q, R.C, c.D ?? 1500, { moon: c.moon, treeAt: c.treeAt, bless: 1 });
  const L = { x: c.lamp?.[0] ?? 1000, y: c.lamp?.[1] ?? 300, a: st.lamp, r: c.reach ?? 640, k: c.dusk ?? 0.6, cold: { x: (q.x0 + q.x1) / 2, y: q.y1 - (q.y1 - q.y0) * 0.2, r: (q.x1 - q.x0) * 1.25, a: st.door * (0.55 + 0.3 * st.dawn), sq: 0.95 } };
  let b = R.s + (c.decor ?? "") + discs(L, t) + D.open + D.frame() + D.leaf + doorFan(R.C, q, st.door, t, 1 + 0.4 * st.dawn, c.fanS ?? 2.6) + lights(L, t, { soft: 1 });
  b += mist(q.x0 - 70 * k, q.x1 + 70 * k, q.y1 + 12 * k, t, 0.75 * st.door * (1 - 0.6 * st.dawn), k * 1.2, 8);
  const lampS = c.lamp ? lamp(c.lamp[0], c.lamp[1] - 150 * (c.lamp[2] ?? 1), c.lamp[2] ?? 1, t, st.lamp) : ""; b += lampS;
  const fd = poly([[q.x0 - 74 * k, q.y0 - 70 * k], [q.x1 + 74 * k, q.y0 - 70 * k], [q.x1 + 74 * k, q.y1 + 6], [q.x1 - 6, q.y1 + 6], [q.x1 - 6, q.y0], [q.x0 + 6, q.y0], [q.x0 + 6, q.y1 + 6], [q.x0 - 74 * k, q.y1 + 6]]);
  return { b, C: R.C, q, L, doorFront: D.frame() + litIn(fd, L, t) + (st.door > 0.2 ? line(poly([[q.x0 + 4, q.y0 + 4], [q.x0 + 4, q.y1]], false) + poly([[q.x1 - 4, q.y0 + 4], [q.x1 - 4, q.y1]], false) + poly([[q.x0 + 4, q.y0 + 3], [q.x1 - 4, q.y0 + 3]], false), mix(M.halo, M.star, 0.35), 4, 0.8 * st.door) : "") };
}
const nearLight = (L) => ({ x: L.x, y: L.y, warm: L.a > 0.25 });
// ---------------------------------------------------------------- DOORLOW (shot 1, frame 0)
const bump = (u, v, c, w) => Math.exp(-(Math.abs((u - c) / w) ** 2.6));
export const DL_MAP = (() => { const P = persp([[-60, 1452], [1156, 1430], [902, 1192], [298, 1192]]); return (u, v) => { const p = P(u, v), b = bump(u, v, 0.5 + 0.02 * v, 0.24 - 0.06 * v); return [p[0], p[1] - b * (92 * (1 - v) + 24) * (1 - 0.35 * ss(0.75, 1, v)) - 26 * bump(u, v, 0.5, 0.16) * Math.exp(-(((v - 0.42) / 0.2) ** 2))]; }; })();
function doorlow(t, st) {
  const V = A("DOORLOW"), c = { bw: [18, 205, 1040, 1168], vp: [560, 660], seed: 3, lamp: [1016, 392, 0.98], reach: 660, joists: [150, 420, 700, 960], beams: [1.42], boards: 9, k: 1.15, moon: null, treeAt: 0.86, flake: [1004, 760, 40], cracks: [[1010, 560, 150, 1.9, 5]], timb: [[960, 905, 1040, 905, 40]], pw: 1.2 };
  const R = doorRoom("DOORLOW", t, st, c), cr = cradle(V.cradle.x, 1206, V.cradle.w / 640, { phi: st.rock }); let b = R.b + cr.shadow + cr.back;
  const F = V.footboard, fo = { arch: 34, up: 62, k: 0.88, cy: 1186, sk: 0.86 }, fbY = 1138; let m = cr.front;
  const sheet = poly([[290, 1196], [910, 1196], [1180, 1440], [1180, 2010], [-95, 2010], [-95, 1450]]);
  m += fill(poly([[250, 1240], [950, 1240], [1190, 1500], [1190, 1620], [10, 1500]]), E.ink, 0.4) + board(F.x, fbY, F.w, 1300, fo) + litIn(boardD(F.x, fbY, F.w, 1300, fo), R.L, t);
  let sh = shp(sheet, M.linen, fill(poly([[-95, 1700], [300, 1770], [760, 1740], [1180, 1640], [1180, 2010], [-95, 2010]]), M.linenD, 0.6) + fill(cut([880, 1560], [960, 1720], [900, 1900], 26) + cut([1040, 1500], [1090, 1650], [1060, 1880], 22) + cut([60, 1860], [220, 1900], [420, 1880], 20), mix(M.linenD, E.ink, 0.15), 0.8) + weave(sheet, 0.06), W1, 3);
  const pil = [[-70, 1440], [60, 1372], [240, 1330], [470, 1322], [680, 1370], [800, 1440], [846, 1560], [838, 1720], [770, 1818], [560, 1846], [300, 1838], [70, 1846], [-60, 1800], [-96, 1620]]; sh += fill(sm(pil.map(([x, y]) => [x + 14, y + 26]), true, 0.8), mix(M.linenD, E.ink, 0.35), 0.55) + pillow(pil, 21, { stitch: [0.955, 0.3, 0.93, 0.78, 11], sr: 9, creases: [[0.04, 0.1, 0.16, 0.24, 14], [0.96, 0.9, 0.8, 0.8, 16], [0.3, 0.97, 0.36, 0.8, 16], [0.6, 0.97, 0.56, 0.84, 14], [0.86, 0.12, 0.76, 0.22, 14], [0.05, 0.9, 0.16, 0.78, 14]] });
  m += sh + litIn(sheet, { ...R.L, cold: { ...R.L.cold, a: 0.2 * st.door } }, t, { warm: 0.7 });
  const o = edgeD(DL_MAP), U = (p) => uvD(DL_MAP, p); let q = quilt(DL_MAP, { lw: 4 });
  q += fill(U([[0.72, 0], [0.8, 0.3], [0.72, 0.7], [0.68, 1], [0.76, 1], [0.86, 0.6], [0.96, 0.3], [0.98, 0]]), E.ink, 0.22) + fill(U([[0.02, 0], [0.12, 0.3], [0.22, 0.7], [0.28, 1], [0.32, 1], [0.27, 0.6], [0.2, 0.3], [0.14, 0]]), E.ink, 0.3) + fill(U([[0.36, 0.03], [0.4, 0.5], [0.42, 0.95], [0.48, 0.95], [0.47, 0.5], [0.46, 0.03]]), M.linenL, 0.13) + uvCut(DL_MAP, [0.22, 0.12], [0.25, 0.4], [0.33, 0.6], 11) + uvCut(DL_MAP, [0.8, 0.1], [0.74, 0.4], [0.7, 0.66], 11) + uvCut(DL_MAP, [0.5, 0.55], [0.51, 0.75], [0.5, 0.97], 9) + uvCut(DL_MAP, [0.06, 0.4], [0.12, 0.5], [0.2, 0.52], 9) + uvCut(DL_MAP, [0.95, 0.42], [0.88, 0.5], [0.82, 0.48], 9);
  const fr = fill(U([[0, -0.01], [0.3, -0.01], [0.6, -0.01], [1, -0.01], [1, -0.06], [0.5, -0.07], [0, -0.06]]), E.ink, 0.22) + clipTo(o, q + weave(o, 0.12) + lights(R.L, t, { soft: 1 })) + inkd(o, W1, 9);
  return { back: b, doorFront: R.doorFront, mid: m, front: fr, over: "", at: { quilt: { d: o, from: DL_MAP(0.5, 1), to: DL_MAP(0.5, 0) }, map: DL_MAP, toes: { x: V.feet.x, y: V.feet.y - 60 }, light: nearLight(R.L), cradleT: cr.T, board: { d: boardD(F.x, fbY, F.w, 1300, fo) } } };
}
export const DRAW1 = { DOORLOW: doorlow };
