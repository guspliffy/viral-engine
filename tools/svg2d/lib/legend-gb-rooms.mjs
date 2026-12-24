import * as GB from "./legend-gb-look.mjs";
import * as GP from "./legend-gb-plan.mjs";
import * as GR from "./legend-gb-props.mjs";
import { P, C, O, oval, quad, seg, fill, line, form, pen, clip, g, grad, face, jit, r2, prec, boards, beam, plaster, bricks, linen, quilt, pool, gloom, halo, panes, ray, dust, windowBox, plankDoor, ironRail, flicker } from "./legend-gb-props.mjs";
const { M, E, INK, mix, hash, lerp, clamp } = GB, VIEWS = {}, BOX = quad(-140, -140, 1220, 2060);
const mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], cands = (l) => l.map((c) => c.svg).join(""), glows = (l) => l.map((c) => c.glow).join("");
// the bedroom's own steel blue: night plaster and iron lean to the green of the key picture, by day they are the plain colours
const N = {}; const tone = (X) => { const q = (X.candle * 0.75 + X.moon) / Math.max(1, X.candle * 0.75 + X.moon) * (1 - X.dawn), k = (c, to, a) => mix(c, to, a * q); Object.assign(N, { pl: k(M.plaster, M.greenS, 0.46), plD: k(M.plasterD, M.greenS, 0.5), plL: k(M.plasterL, M.greenS, 0.3), fl: k(M.floor, M.woodS, 0.35), flD: k(M.floorD, M.woodS, 0.3), flL: k(M.floorL, M.wood, 0.4), ir: k(M.iron, M.greenS, 0.42), irD: k(M.ironD, M.greenS, 0.4), irL: k(M.ironL, M.greenS, 0.25), tint: [M.quiltC, 0.2 * q] }); return N; };
// ================================================================ the living room with the coffin
VIEWS.COFFIN = (X) => {
  const cn = [388, 260], L = [[-160, -260], [388, 60], [388, 980], [-160, 1340]];
  let b = plaster([[388, -140], [1220, -140], [1220, 1100], [388, 1100]], { seed: 8, c: M.wallD, d: M.dark, l: M.wall, cracks: 0 }) ;
  b = boards([[380, -140], [1220, -140], [1220, 1100], [380, 1100]], { dir: "h", n: 12, seed: 13, c: mix(M.wallD, M.dark, 0.35), d: M.dark, l: mix(M.wall, M.wallD, 0.4), w: 5, gr: 8, round: true });
  b += windowBox([[600, 170], [826, 170], [826, 470], [600, 470]], { nu: 2, nv: 2, fw: 0.14, fh: 0.09, w: 5.5, t: X.t, bar: 0.07 });
  b += boards(L, { dir: "h", n: 9, seed: 5, c: M.wall, d: M.wallD, l: M.wallL, w: 6, gr: 12, round: true, over: pool(60, 1080, 760, 0.8 * X.candle) }) + fill(P([[330, 30], [388, 60], [388, 980], [330, 1020]]), INK, 0.35) + line(seg([388, -140], [388, 1000]), INK, 8);
  b += GR.coveredMirror({ x: 118, y: 236, w: 250, h: 560, t: X.t }).svg + GR.clock({ x: 480, y: 300, k: 0.72 }).svg + gloom(500, 1060, 1100, 0.86) ; void cn;
  const st = (x, y, r, h) => GR.stool({ x, y, r, h }).svg, Q = [[14, 1096, 136, 36, 1], [112, 836, 112, 29, 2], [286, 754, 96, 25, 3], [794, 754, 90, 24, 4], [968, 836, 112, 29, 5], [1066, 1096, 130, 36, 6]].map(([x, y, h, r, seed]) => GR.candle({ x, y, h, r, seed, t: X.t, burn: X.candle }));
  const cf = GR.coffinFoot({ hollow: X.hollow ?? 1 }), m = st(104, 842, 84, 420) + st(976, 842, 84, 420) + cands([Q[1], Q[4]]) + st(4, 1104, 96, 520) + st(1076, 1104, 96, 520) + cands([Q[0], Q[5]]) + cf.mid + cands([Q[2], Q[3]]);
  return { back: b, mid: m, front: cf.front, light: glows(Q) + gloom(540, 1050, 1300, 0.5, 1500), at: { ...cf.at, candles: Q.map((c) => c.at.flame), window: [713, 320], mirror: [118, 520], guests: [[560, 560, 110], [690, 545, 112], [1010, 520, 104], [470, 600, 100]] } };
};
// ================================================================ the mother's bedroom
const quiltTop = (x) => 1700 + 24 * Math.cos((x - 250) / 82) * Math.exp(-Math.abs(x - 540) / 900) + 0.00026 * (x - 540) ** 2;
const FL = [[-30, 1190], [872, 1190], [1420, 1800], [-560, 1800]];
VIEWS.BED = (X) => {
  tone(X);
  const warm = X.candle, dawn = X.dawn, mo = X.moon;
  let b = boards([[-300, -200], [1500, -200], [872, 372], [-40, 372]], { n: 15, seed: 5, c: M.plankD, d: M.dark, l: M.plank, w: 4.5, gr: 3, knots: 0.2, dim: 0.3 });
  b += plaster([[-140, 360], [872, 360], [872, 1190], [-140, 1190]], { seed: 9, c: mix(N.pl, N.plD, 0.5), d: mix(N.plD, M.dark, 0.35), l: N.plL, over: pool(210, 1000, 800, 0.9 * warm) });
  b += plaster([[872, 360], [1240, 20], [1240, 1640], [872, 1190]], { seed: 21, c: mix(N.pl, N.plD, 0.85), d: mix(N.plD, M.dark, 0.5), l: N.pl, cracks: 2, su: 1.6 });
  b += fill(P([[-140, 366], [872, 366], [1240, 26], [1240, 120], [872, 420], [-140, 414]]), INK, 0.42) + line(seg([872, 366], [872, 1190]), INK, 5);
  b += beam(-140, 104, 1220, 104, 92, 92, { seed: 31, n: 16, knots: 3, under: 40, lit: 1, dim: 0.12 }) + beam(-140, 254, 1002, 254, 72, 72, { seed: 33, n: 12, knots: 2, under: 26, lit: 1, dim: 0.16 }) + beam(-140, 352, 906, 352, 52, 52, { seed: 35, n: 10, under: 18, lit: 1, dim: 0.2 });
  const WQ = [[985, 452], [1220, 318], [1220, 1042], [985, 924]];
  b += windowBox(WQ, { nu: 3, nv: 4, fw: 0.16, fh: 0.05, w: 5.5, t: X.t, sill: "snow", bright: Math.max(dawn, 0.3 * mo) });
  b += beam(-140, 1174, 872, 1174, 40, 40, { seed: 41, n: 9, c: M.frame, l: M.beamL, d: M.frameD, dim: 0.2, w: 5 }) + beam(866, 1174, 1240, 1610, 40, 62, { seed: 43, n: 6, c: M.frame, l: M.beamL, d: M.frameD, dim: 0.3, w: 5, lit: 1 });
  b += plankDoor([[272, 476], [536, 476], [536, 1190], [272, 1190]], { n: 6, over: fill(quad(260, 470, 300, 1190), INK, 0.3) }) + GR.clock({ x: 112, y: 579, k: 1.02 }).svg;
  b += boards(FL, { n: 13, seed: 7, joints: 1, w: 5, gr: 7, c: mix(N.fl, N.flD, 0.2), d: N.flD, l: N.flL, over: fill(P([[-140, 1190], [900, 1190], [900, 1216], [-140, 1216]]), INK, 0.45) + panes([[470, 1262], [820, 1236], [760, 1560], [250, 1580]], 0.34 * mo, 3, 2) + panes([[430, 1240], [830, 1226], [800, 1600], [180, 1600]], 0.6 * dawn, 3, 2, E.sunRay) + pool(150, 1330, 700, 0.8 * warm, 330) });
  b += GR.rug([[96, 1276], [332, 1276], [236, 1520], [-70, 1520]]) + GR.chair({ x: 150, y: 1218, k: 0.99, dress: X.dress !== false, hanky: X.hanky }).svg;
  b += gloom(560, 900, 1050, 0.6 * (1 - dawn) * (1 - 0.3 * warm));
  b += ray([WQ[0], WQ[3], [250, 1540], [430, 470]], 0.2 * mo) + ray([WQ[0], WQ[3], [120, 1640], [330, 560]], 0.4 * dawn, E.sunRay);
  const qf = (u, v) => { const w = 1200 + 460 * v, x = 540 + (u - 0.5) * w, xb = 540 + (u - 0.5) * 1080; return [x + 10 * Math.sin(v * 5 + u * 9), quiltTop(xb) + 372 * v ** 1.12 + 12 * Math.sin(u * 13 + v * 4) * v]; };
  const edge = C([...Array.from({ length: 25 }, (_, i) => qf(-0.08 + i * 1.16 / 24, 0)), [1500, 2100], [-400, 2100]], true, 0.5);
  const q = form(edge, M.quiltD, 7, quilt((u, v) => qf(-0.1 + u * 1.2, v), { nu: 10, nv: 3, seed: 5, w: 5, tint: N.tint }) + fill([150, 420, 690, 930].map((x, i) => C([[x, quiltTop(x) - 10], [x + 60, quiltTop(x) + 90], [x + 30, 1960], [x - 50, 1960], [x - 20, quiltTop(x) + 120]], true, 0.6)).join(""), M.quiltS, 0.32) + line(O(Array.from({ length: 15 }, (_, i) => { const p = qf(i / 14, 0); return [p[0], p[1] + 9]; })), mix(M.quiltB, E.moonRim, 0.5), 6, 0.5 * mo) + fill(P([[-200, 1850], [1300, 1850], [1300, 2100], [-200, 2100]]), INK, 0.3), 3);
  const cd = warm > 0.01 ? [GR.candle({ x: 212, y: 1062, h: 70, r: 17, burn: warm, t: X.t, seed: 3 })] : [];
  return { back: b, mid: cands(cd), front: ironRail(71, 1011, 1590, 1960, { c: N.ir, l: N.irL, d: N.irD }) + q, light: glows(cd) + (dawn > 0.02 ? dust(X.t, [150, 500, 950, 1600], 46, 0.8 * dawn) : ""), at: { door: [404, 1190], clock: [112, 579], window: [1090, 690], rail: 1590, chair: [150, 1060], candle: cd[0]?.at.flame } };
};
// ================================================================
const DEF = { candle: { candle: 1, moon: 0, dawn: 0 }, day: { candle: 0, moon: 0, dawn: 0.5 }, night: { candle: 0, moon: 1, dawn: 0 }, love: { candle: 1, moon: 0.7, dawn: 0 }, blue: { candle: 0, moon: 0.6, dawn: 0 }, dawn: { candle: 0, moon: 0, dawn: 1 }, grave: { candle: 0, moon: 0, dawn: 0 }, cell: { candle: 0, moon: 1, dawn: 0 } };
export const VIEW_NAMES = () => Object.keys(VIEWS);
export function room(view, o = {}) { const v = { QUILT: "UNDER" }[view] ?? view, f = VIEWS[v]; if (!f) throw new Error(`gb rooms: no view "${view}" (have ${VIEW_NAMES().join(", ")})`); const m = GB.moodNow(), d = (k) => clamp(o[k] ?? lerp(DEF[m.a][k], DEF[m.b][k], m.u)), R = f({ ...o, V: GP.VIEWS[v], t: o.t ?? 0, candle: d("candle"), moon: d("moon"), dawn: d("dawn") }); return { back: "", mid: "", front: "", light: "", ...R }; }
