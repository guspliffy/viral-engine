// Godfather Death: the room's views 1: the box of the room (walls, floor, ceiling in one-point perspective) and every view that looks at the DOOR. USAGE: only legend-gd-room.mjs imports this.
import * as GP from "./legend-gd-plan.mjs";
import { M, E, hash, mix, clamp, lerp, GD, f, f0, jt, ss, W1, W2, W3, poly, sm, fill, line, inkd, clipTo, shp, quad, rc, ell, leafD, dotD, cut, heartD, grainAlong, flick, persp, cam, glow, disc, discs, lights, litIn, crack, plasterIn, field, beam, outside, mist, doorway, windowOf, curtain, lamp, herbs, shelf, bag, clogs, strawStar, shirtLine, cupboard } from "./legend-gd-room-kit.mjs";
import { quilt, pblanket, edgeOf, edgeD, uvD, weave, uvCut, pillow, board, boardD, cradle, cradleAt, CRL } from "./legend-gd-room-bed.mjs";
export const OUT = [-90, -90, 1170, 2010];
// ---------------------------------------------------------------- the box. c: { bw [x0, y0, x1, y1] far wall, vp, S nearest scale, boards, joists [x..], beams [s..] across the ceiling, timb [[ax, ay, bx, by, w]], cracks, flake, x: [[cx, cy, hw, hh, w]] St Andrew's crosses = THE WAX WALL's sign, side: { l, r } timbers on the side walls }
export function box(c) {
  const [x0, y0, x1, y1] = c.bw, C = cam(c.vp), S = c.S ?? Math.max(3.2, (2040 - c.vp[1]) / (y1 - c.vp[1])), sd = c.seed ?? 1; let s = "";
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
  for (const [cx, cy, hw, hh, w] of c.waxSide == null ? c.x ?? [] : []) s += beam([cx - hw, cy - hh], [cx + hw, cy + hh], w, 81, { pegs: [0.5] }) + beam([cx + hw, cy - hh], [cx - hw, cy + hh], w, 82, { side: -1, pegs: [0.06, 0.47, 0.53, 0.94] });
  for (const [ax, ay, bx, by, w, o] of c.timb ?? []) s += beam([ax, ay], [bx, by], w, f0(ax * 0.13 + by * 0.07) + 3, { pegs: [0.05, 0.95], ...(o ?? {}) });
  s += beam([x0 - 20, y0 + 8], [x1 + 20, y0 + 8], 46 * (c.k ?? 1), 91);
  // floor
  const n = c.boards ?? 11, fl = poly([C(x0, y1), C(x1, y1), C(x1, y1, S), C(x0, y1, S)]); let sm1 = "", jo = "", nl = "", ton = "", gr = ""; for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n), h = hash(i * 7.3 + sd); if (h < 0.66) ton += fill(poly([C(a, y1), C(b, y1), C(b, y1, S), C(a, y1, S)]), h < 0.3 ? M.floorD : M.floorL, h < 0.3 ? 0.42 : 0.35); if (i) sm1 += poly([C(a, y1), C(a, y1, S)], false); for (const q of [1.12 + 0.6 * hash(i * 3.1 + sd), 1.9 + 0.9 * hash(i * 5.7 + sd), 3.2 + 0.7 * hash(i * 4.1 + sd), 4.8 + 1.1 * hash(i * 6.7 + sd)]) { if (q > S) continue; const p = C(a, y1, q), r = C(b, y1, q); jo += poly([p, r], false); nl += dotD(lerp(p[0], r[0], 0.25), p[1] - 9 * q) + dotD(lerp(p[0], r[0], 0.75), p[1] - 9 * q); } gr += grainAlong(C((a + b) / 2, y1, 1.02), C((a + b) / 2, y1, Math.min(S, 2.6)), (b - a) * 1.1, 6, i * 13 + sd, i % 3 ? M.floorD : M.floorL, 3, 0.75, 0.16) + (S > 4 ? grainAlong(C((a + b) / 2, y1, 2.6), C((a + b) / 2, y1, S), (b - a) * 3.4, 7, i * 17 + sd, i % 2 ? M.floorD : M.floorL, 4.5, 0.7, 0.2) : ""); }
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
  return { b, C: R.C, q, L, doorFront: D.frame() + litIn(fd, L, t) + (st.door > 0.2 && !c.noRim ? line(poly([[q.x0 + 4, q.y0 + 4], [q.x0 + 4, q.y1]], false) + poly([[q.x1 - 4, q.y0 + 4], [q.x1 - 4, q.y1]], false) + poly([[q.x0 + 4, q.y0 + 3], [q.x1 - 4, q.y0 + 3]], false), mix(M.halo, M.star, 0.35), 4, 0.8 * st.door) : "") + D.leaf2() + litIn(D.leafD, L, t) };
}
export const nearLight = (L) => ({ x: L.x, y: L.y, warm: L.a > 0.25 });
// ---------------------------------------------------------------- DOORLOW (shot 1, frame 0)
export const bump = (u, v, c, w) => Math.exp(-(Math.abs((u - c) / w) ** 2.6));
export const DL_MAP = (() => { const P = persp([[-60, 1452], [1156, 1430], [902, 1192], [298, 1192]]); return (u1, v) => { const u = 1 - u1, p = P(u, v), b = bump(u, v, 0.5 + 0.02 * v, 0.24 - 0.06 * v); return [p[0], p[1] - b * (92 * (1 - v) + 24) * (1 - 0.35 * ss(0.75, 1, v)) - 26 * bump(u, v, 0.5, 0.16) * Math.exp(-(((v - 0.42) / 0.2) ** 2))]; }; })();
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

// a quilt seen from the foot of the bed (hem far, feet near us): corners + bodies under it. bodies: [[u, half width, height at the hem, height near us], ...]
export const footMap = (cs, bodies, sag = 0) => { const P = persp(cs); return (u, v) => { const p = P(u, v); let y = p[1] + sag * Math.sin(Math.PI * u) * (1 - v); for (const [c, w, h0, h1] of bodies) y -= Math.exp(-(Math.abs((u - c) / w) ** 2.4)) * lerp(h0, h1, v); return [p[0], y]; }; };
export function quiltLayer(map, L, t, o = {}) {      // cloth with its form shadows, folds and light; o.bodies as above
  const d = edgeD(map, 0, 0, 1, 1, o.fine ? 48 : 14), U = (p) => uvD(map, p); let q = quilt(map, { lw: o.lw ?? 4.4, big: o.big, box: o.box, fine: o.fine });
  for (const [c, w] of o.bodies ?? []) q += fill(U([[c + w * 0.35, 0], [c + w * 0.6, 0.3], [c + w * 0.5, 0.65], [c + w * 0.4, 1], [c + w * 1.25, 1], [c + w * 1.4, 0.6], [c + w * 1.45, 0.3], [c + w * 1.2, 0]]), E.ink, 0.24) + fill(U([[c - w * 0.75, 0.02], [c - w * 0.8, 0.5], [c - w * 0.7, 1], [c - w * 0.2, 1], [c - w * 0.3, 0.5], [c - w * 0.25, 0.02]]), M.linenL, 0.12);
  for (const [a, b, c, w] of o.folds ?? []) q += uvCut(map, a, b, c, w, 0.45);
  q += fill(U([[0, 0.068], [0.5, 0.068], [1, 0.068], [1, 0.1], [0.5, 0.115], [0, 0.1]]), E.ink, 0.2);
  return { svg: fill(sm(edgeOf(map).slice(0, 15).map(([x, y]) => [x, y - 5]).concat(edgeOf(map).slice(0, 15).map(([x, y]) => [x, y + 30]).reverse()), true, 0.4), E.ink, 0.25) + clipTo(d, q + weave(d, 0.12) + lights(L, t, { soft: 1, warm: o.warm })) + inkd(d, W1, 9), d };
}
export const quiltAt = (map, d, v1 = 1) => ({ quilt: { d, from: map(0.5, v1), to: map(0.5, 0.02) }, map });
// head end of the bed seen from its foot: head board, sheet, pillow(s)
export function headEnd(L, t, c) {
  const [bx, by, bw] = c.board, y1 = c.y1, bd = boardD(bx, by, bw, y1, c.o), sheet = poly([[bx - bw * 0.47, c.sy], [bx + bw * 0.47, c.sy], [bx + bw * 0.62, 2010], [bx - bw * 0.62, 2010]]);
  let s = board(bx, by, bw, y1, { shade: c.shade, ...c.o }) + litIn(bd, L, t) + shp(sheet, M.linen, fill(poly([[bx - bw, c.sy], [bx + bw, c.sy], [bx + bw, c.sy + 60], [bx - bw, c.sy + 34]]), E.ink, 0.22) + fill(cut([bx - bw * 0.4, c.sy + 60], [bx - bw * 0.36, c.sy + 160], [bx - bw * 0.42, c.sy + 260], 18) + cut([bx + bw * 0.4, c.sy + 60], [bx + bw * 0.42, c.sy + 170], [bx + bw * 0.46, c.sy + 280], 18), M.linenD, 0.9), W1, 3) + litIn(sheet, L, t);
  for (const [p, sd, o] of c.pillows) s += fill(sm(p.map(([x, y]) => [x + 10, y + 20]), true, 0.8), mix(M.linenD, E.ink, 0.4), 0.55) + pillow(p, sd, o) + litIn(sm(p, true, 0.8), L, t, { warm: 0.8 });
  return s;
}
export const pil = (x, y, w, h, tilt = 0) => [[-0.5, -0.36], [-0.44, -0.5], [-0.2, -0.45], [0.02, -0.48], [0.22, -0.45], [0.44, -0.5], [0.5, -0.36], [0.475, 0], [0.5, 0.36], [0.45, 0.5], [0.2, 0.46], [0, 0.48], [-0.22, 0.46], [-0.45, 0.5], [-0.5, 0.36], [-0.475, 0]].map(([a, b]) => [x + a * w + b * h * tilt * -1, y + b * h + a * w * tilt]);
// ---------------------------------------------------------------- UNDER (4)
const UN_B = [[0.5, 0.3, 74, 60]], UN_MAP = footMap([[60, 1650], [1010, 1650], [1230, 2120], [-150, 2120]], UN_B, 26);
function under(t, st) {
  const R = doorRoom("UNDER", t, st, { bw: [30, 160, 1052, 1160], vp: [540, 720], seed: 5, lamp: [1010, 420, 1], reach: 620, joists: [200, 540, 880], beams: [1.4], boards: 9, k: 1.15, treeAt: 0.2, cracks: [[70, 620, 170, 1.4, 6]], timb: [], pw: 1.2 });
  const m = headEnd(R.L, t, { board: [540, 1120, 940], y1: 1500, sy: 1330, shade: 1290, o: { arch: 72, cy: 1196 }, pillows: [[pil(532, 1390, 760, 430), 23, { stitch: [0.05, 0.24, 0.05, 0.74, 9], sr: 8 }]] }), q = quiltLayer(UN_MAP, R.L, t, { bodies: UN_B, big: 1, folds: [[[0.12, 0.02], [0.17, 0.4], [0.1, 0.8], 16], [[0.88, 0.05], [0.82, 0.4], [0.9, 0.8], 16]] });
  return { back: R.b, doorFront: R.doorFront, mid: m, front: q.svg, over: "", at: { ...quiltAt(UN_MAP, q.d), light: nearLight(R.L) } };
}
// ---------------------------------------------------------------- DFACE (5A): the soft dark behind the huge face
function dface(t, st) {
  const L = { x: 1120, y: 300, a: st.lamp, r: 700, k: 0.3 }; let b = fill(rc(-95, -95, 1175, 2015, 1, 0), mix(M.nightHi, M.night, 0.5)) + outside(-95, -95, 1175, 2015, t, { ground: 0.86, stars: 26, tree: [900, 3.4], seed: 9 }) + fill(poly([[-95, -95], [1175, -95], [1175, 120], [-95, 150]]), M.beamD) + beam([-100, 60], [1180, 30], 210, 5, { col: mix(M.beam, M.beamD, 0.4) }) + beam([1140, 40], [1160, 2020], 150, 6, { col: mix(M.beam, M.beamD, 0.2) }) + beam([-60, 90], [-40, 2020], 130, 7, { col: mix(M.beam, M.beamD, 0.6) }) + mist(-150, 1230, 1880, t, 0.8, 4);
  return { back: b + lights(L, t, { soft: 1 }), mid: "", front: "", over: "", at: { light: nearLight(L) } };
}
// ---------------------------------------------------------------- BESIDE (6)
const BE_B = [[0.5, 0.26, 56, 74]], BE_MAP = footMap([[318, 1560], [1016, 1548], [1280, 2130], [-40, 2130]], BE_B, 22);
function beside(t, st) {
  const V = A("BESIDE"), dec = beam([-60, 640], [470, 640], 34, 12) + beam([262, 300], [262, 640], 34, 13) + beam([262, 660], [262, 1225], 34, 14) + shelf(20, 440, 560, t, { s: 0.95, n: 6, mortar: 2 }) + herbs(90, 372, 0.8, t, 0, 2) + herbs(176, 372, 0.8, t, 1, 5) + clogs(70, 1216, 0.7) + strawStar(1012, 520, 26, t);
  const R = doorRoom("BESIDE", t, st, { bw: [-90, 292, 1062, 1228], vp: [560, 780], seed: 7, lamp: [386, 412, 0.92], reach: 640, joists: [120, 420, 720, 980], beams: [1.36], boards: 11, treeAt: 0.82, moon: [840, 520, 34], cracks: [[330, 720, 190, 1.2, 9]], decor: dec, flake: [380, 1040, 46] });
  const m = headEnd(R.L, t, { board: [664, 1222, 730], y1: 1600, sy: 1400, shade: 1370, o: { arch: 54, cy: 1284, k: 0.95 }, pillows: [[pil(662, 1428, 590, 330), 25, { stitch: [0.95, 0.24, 0.95, 0.74, 8] }]] }), q = quiltLayer(BE_MAP, R.L, t, { bodies: BE_B, big: 1, folds: [[[0.1, 0.02], [0.2, 0.3], [0.08, 0.7], 14], [[0.9, 0.05], [0.84, 0.3], [0.92, 0.7], 14], [[0.3, 0.6], [0.36, 0.8], [0.3, 0.98], 14]] });
  return { back: R.b, doorFront: R.doorFront, mid: m, front: q.svg, over: "", at: { ...quiltAt(BE_MAP, q.d), frost: V.frost, light: nearLight(R.L) } };
}
// ---------------------------------------------------------------- DOORGO (9B)
function doorgo(t, st) {
  const R = doorRoom("DOORGO", t, st, { bw: [-90, 205, 1078, 1312], vp: [600, 800], seed: 9, lamp: [196, 360, 1.05], reach: 660, joists: [120, 440, 760, 1010], beams: [1.4], boards: 10, k: 1.1, treeAt: 0.16, moon: [850, 450, 40], cracks: [[240, 900, 200, 1.7, 4]], timb: [[-90, 720, 370, 720, 38], [150, 220, 150, 1312, 40]], decor: herbs(262, 330, 1, t, 0, 3) + herbs(330, 332, 0.9, t, 2, 7) });
  const rg = persp([[330, 1420], [960, 1420], [1120, 1690], [180, 1690]]), dr = edgeD(rg); let rug = ""; for (let i = 0; i < 9; i++) rug += fill(uvD(rg, [[0, i / 9], [1, i / 9], [1, (i + 0.5) / 9], [0, (i + 0.5) / 9]], true, 0.1), i % 3 === 1 ? M.rugPat : M.rugD, i % 3 === 1 ? 0.85 : 0.7);
  return { back: R.b + fill(sm(edgeOf(rg).map(([x, y]) => [x, y + 9]), true, 0.4), E.ink, 0.35) + shp(dr, M.rug, rug, W1, 4) + litIn(dr, R.L, t) + clogs(905, 1392, 0.8) , doorFront: R.doorFront, mid: "", front: "", over: "", at: { light: nearLight(R.L) } };
}
// ---------------------------------------------------------------- FEET (21, 22, 29)
const FE_B = [[0.34, 0.2, 60, 60], [0.72, 0.14, 86, 40]], FE_MAP = footMap([[-40, 1334], [1100, 1318], [1290, 2120], [-240, 2120]], FE_B, 14);
function feet(t, st) {
  const dec = shelf(76, 316, 640, t, { s: 0.8, n: 4 }) + herbs(120, 420, 0.75, t, 0, 2) + herbs(196, 420, 0.75, t, 1, 4) + herbs(268, 420, 0.7, t, 2, 6) + beam([60, 800], [330, 800], 32, 15) + beam([870, 800], [1040, 800], 32, 16) + strawStar(962, 640, 30, t);
  const R = doorRoom("FEET", t, st, { bw: [46, 262, 1046, 985], vp: [590, 660], seed: 11, lamp: [986, 420, 0.86], reach: 600, joists: [200, 460, 720, 940], beams: [1.3, 1.9], boards: 11, treeAt: 0.84, cracks: [[900, 690, 100, 1.2, 5]], decor: dec, dusk: 0.55 });
  const m = headEnd(R.L, t, { board: [540, 986, 1010], y1: 1340, sy: 1200, shade: 1170, o: { arch: 44, cy: 1058, k: 1.12, up: 66 }, pillows: [[pil(348, 1118, 640, 400, -0.02), 27, { stitch: [0.05, 0.24, 0.05, 0.74, 9], sr: 8, creases: [[0.03, 0.12, 0.14, 0.26, 15], [0.97, 0.16, 0.86, 0.3, 15], [0.96, 0.84, 0.86, 0.72, 15], [0.8, 0.97, 0.78, 0.84, 12]] }]] });
  const q = quiltLayer(FE_MAP, R.L, t, { bodies: FE_B, big: 1, folds: [[[0.54, 0.0], [0.56, 0.3], [0.53, 0.7], 20], [[0.9, 0.03], [0.93, 0.3], [0.88, 0.6], 16], [[0.08, 0.05], [0.12, 0.3], [0.06, 0.6], 16], [[0.62, 0.02], [0.66, 0.12], [0.65, 0.3], 12], [[0.82, 0.02], [0.79, 0.12], [0.8, 0.3], 12]] });
  return { back: R.b, doorFront: R.doorFront, mid: m, front: q.svg, over: "", at: { ...quiltAt(FE_MAP, q.d), light: nearLight(R.L), hem: FE_MAP(0.72, 0) } };
}
// ---------------------------------------------------------------- FEETWIDE (30)
const FW_B = [[0.36, 0.2, 40, 60], [0.72, 0.14, 56, 50]], FW_MAP = footMap([[40, 1372], [744, 1362], [860, 2130], [-240, 2130]], FW_B, 10);
function feetwide(t, st) {
  const V = A("FEETWIDE"), dec = cupboard(560, 560, 800, 972) + shirtLine(520, 470, 896, 456, 14, t, 0.86) + herbs(36, 480, 0.7, t, 0, 2);
  const R = doorRoom("FEETWIDE", t, st, { bw: [-90, 352, 906, 985], vp: [500, 690], seed: 13, lamp: null, reach: 600, joists: [60, 300, 560, 800], beams: [1.32, 1.9], boards: 11, treeAt: 0.8, decor: dec, dusk: 0.42, cracks: [], fanS: 2.2 });
  R.L.x = 900; R.L.y = 420; const cr = cradle(V.cradle.x, 1086, V.cradle.w / 640, { phi: st.rock }), cb = A("FEETWIDE").cradle; let b = R.b + cr.shadow;
  if (st.cold > 0) b += disc(cb.x, cb.y + 20, 330 + 8 * Math.sin(t * 1.3), 0.3 * st.cold, 5, 0.9, E.emberHalo) + disc(cb.x, cb.y + 10, 235 + 6 * Math.sin(t * 1.3 + 1), 0.28 * st.cold, 9, 0.9, E.frostD);
  b += cr.back; 
  const m = headEnd(R.L, t, { board: [396, 1146, 690], y1: 1500, sy: 1300, shade: 1280, o: { arch: 34, cy: 1196, k: 0.86, sk: 0.95 }, pillows: [[pil(276, 1226, 410, 264, -0.02), 29, { stitch: [0.06, 0.24, 0.06, 0.74, 7] }]] }), q = quiltLayer(FW_MAP, R.L, t, { bodies: FW_B, big: 1, folds: [[[0.54, 0.0], [0.56, 0.3], [0.53, 0.7], 16], [[0.92, 0.03], [0.95, 0.3], [0.9, 0.6], 14]] });
  return { back: b, doorFront: R.doorFront, behind: "", mid: cr.front + m, front: q.svg, over: st.cold > 0 ? glow(cb.x, cb.y + 20, 300, E.emberHalo, 0.34 * st.cold) : "", at: { ...quiltAt(FW_MAP, q.d), light: { x: 330, y: 700, warm: false }, cradleT: cr.T, b: { x: cr.T(...CRL.b)[0], y: cr.T(...CRL.b)[1], k: 170 * V.cradle.w / 640 } } };
}
export const DRAW1 = { DOORLOW: doorlow, UNDER: under, DFACE: dface, BESIDE: beside, DOORGO: doorgo, FEET: feet, FEETWIDE: feetwide };
