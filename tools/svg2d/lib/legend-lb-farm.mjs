// Count the brothers (Lobizón): THE FARM OUTSIDE + THE PASTURE. D, 24 Dec 2026. Drawn from key-barn-v2; parts in legend-lb-farm2.mjs. (The barn from inside: legend-lb-barn.mjs.)
// ============================== USAGE (scene writers need ONLY this) ==============================
//   import { farm } from "./legend-lb-farm.mjs";   LB.resetIds(); LB.mood(...) first, then
//   const S = farm(view, t, o)  -> { back, mid, front, light, at(name) }   svg strings, screen px. Order: S.back, figures, S.front, S.light. (GAP is different, see there.) mid is "" unless named below.
//   Everything moves by itself with t (grass, straw, washing, palms, stars): wind 0..1.5 (default 1) scales it.
//   at(name) -> the anchor of BP.VIEWS[view] of that name, or one of the set's own below ({ x, y } or numbers).
// view (mood)      o (defaults)                              what / layers / extra anchors
//   BARN (night)                                             frame 0. Nico stands IN the black opening (feet y 1640), Bruno on the earth right of it. at: hasp, horse (his carved toy, by the wing), hoop, sill
//   KEYF (night)     glow 1 (0..1 the lantern low behind him) big soft shapes: black behind his face, wing edge left, post + moonlit night right; front = grass blades in the corners
//   GAP (night)      shut 1, lit 1, dust 0..1 (run of the puff after the slam)
//                                                            ORDER: S.back (inside + earth), hoof, fingers' far part, S.mid (THE DOOR + its iron hasp), lock, fingers' tips on the earth, S.front (straw, dust), S.light.
//                                                            shut 0 = wing open at the left, 1 = shut (ease it yourself: fast in, no bounce). Door edge x 912 when shut, then the post. at: hasp (the staple the lock hangs in), lock, gap, fingers, hoof
//   DOGS (night)                                             at: stakeA, stakeB (feet of the two stakes, drawn by the set; tie the ropes there), window, door
//   LOCK (morn)                                              at: hasp (staple over the lock: hang the lock's bow here)
//   DOORN (morn)     sun 1 (0..1 the pink light falling in)  front = the straw on the sill; at: donkey (head centre in the dark behind him), sill
//   CROSS (day)                                              the cross is IN S.back; front = grass before the kneeling Mama; at: flower (where it lies), wash
//   CROSSN (night / cold)  breath 0..1 ("One.")              the cross big; at: flower
//   PATHOUT (dusk)                                           at: horizon, path(u) = [x, y, scale] along the path, u 0 near .. 1 far
//   PATHIN (morn)                                            the same path the other way round; at: path(u)
//   HILL (night), DEAD (morn)                                one hill. at("rows") = 40 places for the flock, back to front: { x, y (feet), px (pixels per metre there), row 0..4, i, flip } with room round the wolf; at("wolf") = { x, y (feet), px: 200 }
// Continuity: three claw marks on the OUTSIDE of the wing, everywhere the wing is seen (BARN, GAP, LOCK, small in DOGS). The bow of the lock hangs in the staple; hasp hinged on the post at the right.
import * as LB from "./legend-lb-look.mjs";
import * as BP from "./legend-lb-plan.mjs";
import * as K from "./legend-lb-farm2.mjs";
const { M, E, hash, lerp, clamp, mix } = LB;
const { cut, soft, poly, fill, line, edge, clip, MUL, SCR, r1 } = K;
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const R = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
const shade = (pts, a = 0.5, col = M.night) => fill(poly(pts), col, a, MUL);
const dusky = () => mix(M.night, M.woodDD, 0.6);      // the shadow on wood: dark brown-violet, not blue
const rings = (x, y, r, col, a) => [2.5, 1.75].map((k, j) => fill(soft(Array.from({ length: 16 }, (_, i) => { const an = (i / 16) * 6.2832, q = r * k * (1 + 0.03 * (hash(i + j * 9) - 0.5)); return [x + Math.cos(an) * q, y + Math.sin(an) * q]; })), col, a * (1 + 0.5 * j), SCR)).join("");
const lightCut = (pts, col, a) => fill(soft(pts, true, 0.5), col, a, SCR);

// THE claw marks, typed once on the wing: u 0..1 across the wing, v 0..1 down it; half widths in units of the wing's width
const MARKS = [
  { c: [[0.55, 0.07], [0.52, 0.135], [0.47, 0.2], [0.455, 0.24], [0.4, 0.33], [0.365, 0.4], [0.35, 0.44], [0.285, 0.55], [0.265, 0.6], [0.205, 0.7], [0.18, 0.755], [0.135, 0.87]], w: [[0, 0], [0.013, 0.018], [0.03, 0.03], [0.042, 0.022], [0.04, 0.046], [0.058, 0.04], [0.036, 0.054], [0.05, 0.036], [0.03, 0.046], [0.034, 0.022], [0.016, 0.026], [0, 0]], spl: [[3, -1, 24, 26], [6, 1, 26, -20], [8, -1, 17, 22]] },
  { c: [[0.83, 0.02], [0.79, 0.1], [0.745, 0.17], [0.725, 0.215], [0.67, 0.31], [0.63, 0.38], [0.61, 0.43], [0.545, 0.54], [0.515, 0.61], [0.49, 0.655], [0.425, 0.76], [0.395, 0.83], [0.35, 0.92], [0.315, 0.985]], w: [[0, 0], [0.018, 0.02], [0.034, 0.042], [0.054, 0.03], [0.046, 0.058], [0.07, 0.046], [0.045, 0.066], [0.062, 0.048], [0.066, 0.04], [0.04, 0.056], [0.042, 0.03], [0.024, 0.036], [0.018, 0.014], [0, 0]], spl: [[3, -1, 26, 30], [6, 1, 30, -22], [9, 1, 20, -20], [8, -1, 24, 26]] },
  { c: [[0.93, 0.15], [0.905, 0.215], [0.87, 0.285], [0.855, 0.32], [0.805, 0.42], [0.775, 0.48], [0.76, 0.525], [0.7, 0.63], [0.68, 0.685], [0.635, 0.77], [0.61, 0.84], [0.56, 0.955]], w: [[0, 0], [0.012, 0.016], [0.026, 0.03], [0.044, 0.02], [0.036, 0.044], [0.054, 0.034], [0.032, 0.05], [0.044, 0.032], [0.028, 0.042], [0.03, 0.02], [0.014, 0.022], [0, 0]], spl: [[3, -1, 22, 24], [6, 1, 22, -18], [8, -1, 18, 20]] },
];
// the marks on a wing drawn by map(u, v); W = its width in px
export function marks(map, W, o = {}) { const f = o.sp ?? 1; return K.claws(MARKS.map((m) => ({ c: m.c.map(([u, v]) => map(u, v)), w: m.w.map(([a, b], j) => [a * W, b * W, (j % 2 ? 6 : -4) * f]), spl: (m.spl ?? []).map(([j, g, l, d]) => [j, g, l * f, d * f]) })), { w: o.w ?? 6 }); }

// ---------------------------------------------------------------- fields and paths
// dry grass land under the line `top`: tongues of tone and rows of short blades that get bigger toward us
function field(top, y1, o = {}) {
  const sd = o.seed ?? 1, d = soft([...top, [1110, y1], [-30, y1]], true, 0.4), y0 = Math.min(...top.map((p) => p[1])), yt = (x) => { for (let i = 0; i < top.length - 1; i++) if (x <= top[i + 1][0]) return lerp(top[i][1], top[i + 1][1], clamp((x - top[i][0]) / (top[i + 1][0] - top[i][0]))); return top[top.length - 1][1]; }; let b = "";
  for (let i = 0; i < (o.n ?? 12); i++) { const v = Math.pow((i + 0.4) / (o.n ?? 12), 1.4), x = 1080 * hash(sd + i * 3.3), y = lerp(yt(x) + 14, y1, v), L = 180 + 420 * hash(sd + i), h = 12 + 60 * v; b += fill(soft([[x - L, y + h * 0.2], [x - L * 0.5, y - h * 0.5], [x, y - h * 0.3], [x + L * 0.45, y - h * 0.7], [x + L, y], [x + L * 0.4, y + h * 0.6], [x - L * 0.35, y + h * 0.4]]), [M.grassL, M.grassD, M.grassD][i % 3], i % 3 ? 0.55 : 0.4); }
  const g = ["", "", ""]; for (let i = 0; i < (o.blades ?? 230); i++) { const v = Math.pow(hash(sd + i * 1.7), 1.25), x = 1100 * hash(sd + i * 4.1) - 10, y = lerp(yt(x) + 8, y1, v), h = 9 + 52 * v, q = hash(sd + i * 7); if (o.keep && o.keep(x, y)) continue; const l = (q - 0.5) * 0.7 + 0.05 * Math.sin((o.t ?? 0) * 1.6 + x * 0.01), w = 1.4 + 2.6 * v; g[i % 3] += `M${r1(x - w)},${r1(y)}L${r1(x + l * h)},${r1(y - h)}L${r1(x + w)},${r1(y)}Z`; }
  return fill(d, M.grass) + clip(d, b + (o.over ?? "") + fill(g[0], M.grassD) + fill(g[1], M.grassL, 0.8) + fill(g[2], M.grassDD, 0.8)) + (o.rim ? line(top.map((p) => [p[0], p[1] + 2]), o.rim, sd, M.grassL, 0.9) : "");
}
// the red path: C(u) = [x, y, half width]; ruts, lighter crown, ragged grass edges
function pathS(C, N = 14, seed = 1) { const L = [], Rr = [], a = [], b = []; for (let i = 0; i <= N; i++) { const u = i / N, [x, y, w] = C(u), j = (hash(seed + i) - 0.5) * w * 0.05; L.push([x - w + j, y]); Rr.unshift([x + w + j, y]); a.push([x - w * 0.42 + j, y]); b.push([x + w * 0.4 + j, y]); }
  const d = soft(L.concat(Rr)), q = (e, k) => { const l = [], r = []; e.forEach((p, i) => { const w = C(i / N)[2] * k; l.push([p[0] - w, p[1]]); r.unshift([p[0] + w * (1 + 0.6 * hash(i)), p[1]]); }); return soft(l.concat(r)); };
  return fill(d, M.path) + clip(d, fill(q(a.map((p, i) => [(p[0] + b[i][0]) / 2, p[1]]), 0.26), M.pathL, 0.75) + fill(q(a, 0.06), M.earthD, 0.55) + fill(q(b, 0.05), M.earthD, 0.55) + fill(q(L, 0.1), M.earthD, 0.5) + Array.from({ length: 16 }, (_, i) => { const u = 0.75 * Math.pow(1 - i / 16, 1.5), [x, y, w] = C(u), g = (hash(seed + i * 9) - 0.5) * w, z = w * (0.2 + 0.3 * hash(i)); return fill(soft([[x + g - z, y], [x + g - z * 0.2, y - w * 0.035], [x + g + z, y - w * 0.01], [x + g + z * 0.3, y + w * 0.03]]), i % 2 ? M.pathL : M.earthD, 0.4); }).join("") + Array.from({ length: 22 }, (_, i) => { const u = Math.pow(hash(seed + i * 3), 2) * 0.8, [x, y, w] = C(u), z = w * 0.05, X = x + (hash(seed + i * 5) - 0.5) * w * 1.5; return fill(soft([[X - z, y], [X, y - z * 0.5], [X + z, y], [X, y + z * 0.4]]), i % 2 ? M.earthDD : M.pathL, 0.7); }).join("")); }
const edgeTufts = (C, t, wind, seed, N = 16, uMax = 0.8) => Array.from({ length: N }, (_, i) => { const u = uMax * Math.pow(1 - i / N, 1.6), [x, y, w] = C(u), g = i % 2 ? 1 : -1; return K.tuft(x + g * w * (1.03 + 0.12 * hash(seed + i)), y + w * 0.03, 16 + w * 0.32 * (0.7 + 0.6 * hash(seed + i * 3)), { seed: seed + i, n: 7, t: t * wind, ears: i % 5 === 0 ? 2 : 0 }); }).join("");
const nightSky = (y1, t, o = {}) => K.sky(y1, { stars: 60, t, ...o });

const V = {};
// ================================================================ 1: the key picture
V.BARN = (t, o, w, B) => {
  const beT = [[0, 279], [794, 532]], beB = [[0, 384], [794, 590]], gr = [[0, 1806], [754, 1588]], y = (l, x) => K.strip(l, l)(x, 0)[1], roof = [[412, 0], [907, 585]];
  let s = nightSky(1010, t) + K.clouds([[880, 640, 330, 34], [1010, 760, 240, 22]], M.cloud, 0.55, 3) + K.moon(B.moon.x, B.moon.y, B.moon.r);
  s += K.treeline(968, 26, 4, M.hill, 780, 1110) + K.palm(985, 975, 190, { seed: 4, t: t * w, lean: 0.05 }) + K.palm(1038, 980, 245, { seed: 9, t: t * w, lean: -0.05 });
  s += K.earth([[-20, 966], [1100, 966], [1100, 1940], [-20, 1940]], { seed: 6, hard: true, n: 13, cracks: 9 }) + fill(soft([[840, 985], [960, 978], [1100, 984], [1100, 1012], [900, 1006]]), mix(M.earthD, M.grassD, 0.4)) + fill(soft([[880, 1090], [1000, 1078], [1100, 1084], [1100, 1120], [980, 1116]]), M.earthD, 0.8);
  for (const [x, yy, h, sd] of [[930, 1030, 46, 1], [1040, 1052, 60, 2], [985, 1110, 60, 5], [1064, 1200, 92, 3], [960, 1290, 60, 8]]) s += K.tuft(x, yy, h, { seed: sd, t: t * w, n: 8 });
  // the wall above the beam and right of the door
  const wall = poly([[-10, -20], [398, -20], [907, 585], [907, y(gr, 907)], [770, y(gr, 770)], [770, 560], [-10, 380]]);
  s += fill(poly([[907, 1546], [1010, 1560], [900, 1650], [760, 1596]]), M.earthDD, 0.55) + clip(wall, K.planks((x, v) => [x, lerp(-40, y(beT, x) + 6, v)], [-10, 62, 148, 252, 348, 440, 534, 600, 676, 748, 830, 908], { seed: 21, w: 5, nails: [0.9], knots: [[4, 0.45, 1], [7, 0.75, 0.9]] }) + K.planks(K.strip([[0, 500], [907, 560]], gr), [768, 838, 908], { seed: 8, w: 5, nails: [0.1, 0.94], knots: [[0, 0.36, 1.1]], tones: [mix(M.wood, M.woodL, 0.3), M.wood] }));
  s += clip(wall, shade([[-20, -40], [900, -40], [760, 220], [610, 340], [470, 480], [-20, 380]], 0.55, dusky())) + edge(poly([[907, 560], [907, y(gr, 907)]], false), 7, 3);
  // the black opening: one deep hole, only the last straw on its floor still catches the moon
  const op = poly([[440, 480], [735, 540], [735, 1600], [440, 1700]]), inn = mix(M.gap, M.woodDD, 0.5);
  s += fill(op, M.gap) + clip(op, line([[640, 560], [644, 900], [640, 1470]], 7, 2, inn) + line([[566, 560], [562, 1000], [566, 1500]], 5, 4, inn) + fill(poly([[440, 1520], [560, 1488], [735, 1476], [735, 1720], [440, 1720]]), M.strawDD, 0.85) + K.straw([430, 1500, 760, 1570], 30, { seed: 4, len: 56, w: 4, an: 0.8, cols: [M.strawDD, M.strawD, M.strawDD] }) + K.straw([400, 1540, 780, 1670], 120, { seed: 14, len: 80, w: 5, an: 0.8, cols: [M.strawDD, M.strawD, M.straw, M.strawD, M.strawL] }));
  s += K.beam([[722, 556], [775, 572], [775, y(gr, 775)], [722, y(gr, 722)]].map((p, i, a) => a[[3, 0, 1, 2][i]]), { seed: 3, col: M.wood, light: M.woodD, dark: M.woodDD, w: 6 }) + line([[768, 640], [770, 1000], [768, 1540]], 8, 3, M.woodL);
  // the wing with the marks; hung on the beam, one hand over the ground
  const wg = K.strip([[0, 372], [455, 494]], [[0, 1792], [455, 1674]]), us = [-24, 58, 160, 262, 356, 447];
  s += fill(poly([[-20, 1800], [455, 1676], [462, 1700], [300, 1752], [-20, 1838]]), M.earthDD, 0.85) + K.planks(wg, us, { seed: 5, w: 6, grain: 4, rag: 12, nails: [0.045, 0.95], knots: [[1, 0.12, 1.3], [3, 0.09, 1.1], [4, 0.52, 1], [2, 0.9, 1.3], [0, 0.42, 1]] });
  s += fill(poly([[447, 492], [462, 498], [462, 1668], [447, 1676]]), M.woodL) + edge(poly([wg(-10, 0), wg(447, 0), [462, 498], [462, 1668], wg(447, 1), wg(356, 1)], false), 7, 2) + line([[447, 500], [449, 1000], [447, 1670]], 5, 4);
  s += clip(poly([[-20, -20], [470, -20], [470, 1700], [-20, 1830]]), shade([[-20, 360], [470, 480], [470, 476], [300, 640], [120, 800], [-20, 900]], 0.62, dusky()) + shade([[-20, 1200], [90, 1330], [210, 1560], [330, 1760], [-20, 1850]], 0.55, dusky()));
  s += marks((u, v) => wg(u * 455, v), 455, { w: 6 });
  // hasp on the wing's edge, open
  const hy = 1190; s += fill(cut([[392, hy - 26], [450, hy - 22], [450, hy + 22], [392, hy + 24]], 2, 1.5), M.iron) + edge(cut([[392, hy - 26], [450, hy - 22], [450, hy + 22], [392, hy + 24]], 2, 1.5), 4, 2) + `<path d="M408,${hy + 4}q4,-30 22,-26q14,6 8,28" fill="none" stroke="${M.ink}" stroke-width="13"/><path d="M408,${hy + 4}q4,-30 22,-26q14,6 8,28" fill="none" stroke="${M.ironL}" stroke-width="6"/>`;
  // lintel beam
  s += K.beam([[-20, 272], [790, 531], [796, 594], [-20, 379]], { seed: 12, w: 7, grain: 4, amp: 3 }) + K.knot(250, 392, 40, 24, 5) + fill(soft([[-20, 380], [400, 490], [794, 594], [794, 606], [400, 512], [-20, 404]], true, 0.3), M.ink, 0.6) + shade([[-20, 270], [420, 404], [330, 480], [-20, 384]], 0.6, dusky());
  for (const [x, yy] of [[88, 346], [700, 540]]) s += `<circle cx="${x}" cy="${yy}" r="7" fill="${M.ink}"/><circle cx="${x - 1.5}" cy="${yy - 2}" r="3" fill="${M.ironL}"/>`;
  // a coil of rope on its nail
  s += [0, 1, 2].map((i) => { const d = soft([[604 + i * 5, 640 - 60], [640 + i * 6, 700], [622 + i * 4, 760], [588 - i * 4, 752], [580 - i * 5, 680]].map((p) => [p[0] + 214, p[1] + 66]), true, 1); return `<path d="${d}" fill="none" stroke="${M.ink}" stroke-width="13"/><path d="${d}" fill="none" stroke="${i % 2 ? M.strawDD : M.strawD}" stroke-width="7"/>`; }).join("");
  // roof: soffit, purlin ends, edge board, tiles from the side
  s += fill(poly([[412, -10], [619, -10], [1026, 558], [1012, 612], [907, 592]]), M.woodDD) + shade([[700, 330], [920, 590], [880, 640], [760, 470]], 0.5);
  for (const [x, yy, z] of [[596, 176, 1], [775, 380, 1.05], [928, 590, 0.9]]) { const q = [[x - 62 * z, yy - 14 * z], [x + 18 * z, yy - 6 * z], [x + 62 * z, yy + 36 * z], [x - 10 * z, yy + 30 * z]]; s += K.beam([q[0], q[1], [q[1][0] + 4, q[1][1] + 34 * z], [q[0][0] + 6, q[0][1] + 30 * z]], { seed: x, w: 5, grain: 1 }); }
  s += K.beam([[566, -20], [612, -20], [1022, 556], [1004, 612]].map((p, i, a) => a[[1, 2, 3, 0][i]]), { seed: 9, w: 6, col: M.wood, light: M.woodL, dark: M.woodDD, grain: 4 });
  for (let i = 0; i < 11; i++) { const u = i / 10.4, x = lerp(604, 1012, u), yy = lerp(-30, 536, u), q = poly([[x - 10, yy - 14], [x + 10, yy - 20], [x + 30, yy + 4], [x + 48, yy + 40 + 5 * hash(i)], [x + 44, yy + 58], [x + 26, yy + 46], [x + 2, yy + 14]]); s += fill(q, i % 3 ? M.tileRD : mix(M.tileR, M.tileRD, 0.5)) + fill(poly([[x - 4, yy - 12], [x + 9, yy - 17], [x + 29, yy + 6], [x + 42, yy + 34], [x + 34, yy + 30]]), M.tileR) + edge(q, 5, i); }
  // moonlight on the ground, straw that spills out, his toys, stones
  s += lightCut([[470, 1712], [620, 1690], [900, 1700], [1100, 1690], [1100, 1770], [820, 1790], [600, 1762]], M.moonD, 0.07);
  s += K.straw([250, 1590, 860, 1800], 86, { seed: 31, len: 84, w: 5, an: 0.7, cols: [M.strawD, M.straw, M.strawL, M.strawD] }) + K.pebbles([[700, 1846, 20], [742, 1862, 12], [520, 1880, 15], [1010, 1560, 13], [890, 1700, 11]]);
  s += fill(soft([[250, 1822], [330, 1808], [440, 1816], [470, 1830], [360, 1840]]), M.earthDD, 0.6) + K.hoop(392, 1802, 62, { sq: 0.3 }) + K.horse(300, 1824, 82, { dir: 1 });
  const front = K.tuft(70, 1935, 300, { seed: 3, t: t * w, n: 15, ears: 4, ear: M.strawD }) + K.tuft(1050, 1640, 210, { seed: 8, t: t * w, n: 11, ears: 3, ear: M.strawD }) + K.tuft(1030, 1945, 170, { seed: 5, t: t * w, n: 13 }) + K.tuft(210, 1945, 120, { seed: 11, t: t * w, n: 9 });
  return { back: s, front, light: "", a: { hasp: { x: 422, y: 1190 }, horse: { x: 300, y: 1824 }, hoop: { x: 392, y: 1802 }, sill: { x: 590, y: 1640 } } };
};
// ================================================================ 2: big and soft behind his face
V.KEYF = (t, o, w) => {
  let s = nightSky(1500, t, { stars: 26 }) + K.palm(1040, 1180, 330, { seed: 4, t: t * w }) + K.treeline(1190, 34, 2, M.hill, 900, 1110) + fill(R(880, 1188, 1100, 1940), M.earth) + fill(soft([[900, 1250], [1100, 1220], [1100, 1330], [960, 1320]]), M.earthD, 0.7);
  s += fill(R(-20, -20, 860, 1940), M.gap) + line([[640, -20], [646, 700], [640, 1930]], 12, 2, mix(M.gap, M.woodDD, 0.55)) + line([[250, -20], [244, 700], [250, 1930]], 9, 2, mix(M.gap, M.woodDD, 0.55));
  // a lantern stands low behind him in the straw: flat tones on the back wall, its planks dark against them (o.glow 0..1). "Not cruel."
  const gl = clamp(o.glow ?? 1), bw = mix(M.gap, M.woodDD, 0.7); if (gl > 0) s += `<g opacity="${r1(gl * 100) / 100}">` + clip(R(134, -20, 846, 1940), fill(soft([[90, 1940], [80, 900], [150, 836], [300, 826], [470, 880], [640, 990], [760, 1090], [880, 1180], [880, 1940]]), M.lampG, 0.17) + fill(soft([[90, 1940], [80, 1010], [160, 958], [280, 960], [420, 1020], [560, 1100], [720, 1210], [880, 1330], [880, 1940]]), M.lampG, 0.24) + fill(soft([[90, 1940], [80, 1130], [170, 1080], [270, 1092], [380, 1150], [540, 1250], [700, 1370], [880, 1520], [880, 1940]]), mix(M.lampG, M.lampGL, 0.35), 0.45) + [[236, 9], [352, 6], [648, 8], [748, 7]].map(([x, q], i) => line([[x, 780], [x + 4 - 3 * i, 1200], [x - 2, 1900]], q, i + 2, bw)).join("")) + "</g>";
  s += K.straw([150, 1640, 900, 1900], 46, { seed: 3, len: 170, w: 10, an: 0.8, cols: [M.strawDD, M.strawD, M.strawDD] });
  s += K.planks((x, v) => [x, lerp(-20, 1940, v)], [838, 962], { seed: 9, w: 9, grain: 4, tones: [M.wood], knots: [[0, 0.24, 1]] }) + edge(poly([[838, -20], [838, 1940]], false), 10, 1) + edge(poly([[962, -20], [962, 1940]], false), 8, 3) + fill(poly([[936, -20], [962, -20], [962, 1940], [944, 1940], [938, 900]]), M.moonD, 0.4) + shade([[838, -20], [930, -20], [900, 700], [838, 1100]], 0.5);
  s += K.planks((x, v) => [x - 20 * v, lerp(-20, 1940, v)], [-60, 128], { seed: 5, w: 9, grain: 4, knots: [[0, 0.2, 1]] }) + fill(poly([[128, -20], [152, -20], [134, 1940], [108, 1940]]), M.woodL) + edge(poly([[152, -20], [134, 1940]], false), 10, 2) + line([[128, 0], [118, 900], [108, 1930]], 7, 3) + shade([[-20, -20], [160, -20], [120, 760], [-20, 1200]], 0.5);
  s += K.claws([{ c: [[66, 380], [52, 520], [30, 660], [18, 790], [-14, 930], [-40, 1080]], w: [[0, 0], [14, 16], [30, 26], [24, 36], [34, 22], [0, 0]], spl: [[2, 1, 24, 30]] }], { w: 8 });
  const front = K.tuft(40, 1960, 420, { seed: 3, t: t * w, n: 13, ears: 2, cols: [M.grassD, M.grassL, M.grass], ear: M.strawD }) + K.tuft(1040, 1960, 470, { seed: 8, t: t * w, n: 13, ears: 3, cols: [M.grass, M.grassL, M.grassD], ear: M.straw });
  return { back: s, front, light: fill(poly([[962, -20], [1100, -20], [1100, 1940], [900, 1940]]), M.moonD, 0.06, SCR), a: {} };
};
// ================================================================ 3: very low before the door
V.GAP = (t, o, w, B) => {
  const u = clamp(o.shut ?? 1), lit = clamp(o.lit ?? 1), g0 = B.gap.y0, g1 = B.gap.y1, xf = lerp(30, 912, u), yb = g0 + (1 - u) * 190, yt = -60 - (1 - u) * 240, D = K.hom([[-190, -60], [xf, yt], [xf, yb], [-190, g0 + 12]]), mp = (a, v) => D(a, v);
  // inside: planks far back, deep straw, all of it warm from a lantern we do not see
  let s = fill(R(-20, -20, 1100, 1480), mix(M.gap, M.woodDD, 0.5)) + K.planks((x, v) => [x, lerp(-40, 1040, v)], [-10, 170, 330, 510, 700, 860, 1000], { seed: 4, w: 6, grain: 2, bright: 0.3, tones: [M.woodD, M.woodDD, mix(M.woodD, M.woodDD, 0.5)] });
  s += K.beam([[-20, 250], [1100, 230], [1100, 320], [-20, 345]], { seed: 4, col: M.woodD, light: M.wood, dark: M.woodDD }) + `<g opacity="${r1(lit * 100) / 100}">` + K.pool(560, 1060, 720, 800, 1.9, 5) + "</g>";
  s += K.heap([[-20, 1010], [160, 940], [380, 1010], [600, 1060], [820, 1010], [1100, 900]], 1470, { seed: 6, len: 100, n: 120, sw: 7, w: 5, body: mix(M.straw, M.strawD, 0.6), low: M.strawD, cols: [M.strawDD, M.strawD, M.straw, M.strawD, M.strawL] }) + `<g opacity="${r1(lit * 100) / 100}">` + K.pool(520, 1330, 640, 260, 1.8, 9) + "</g>";
  // the strip under the door: gold, with straw black against it
  const G = u > 0.97 ? R(-20, g0 - 40, 920, g1 + 6) : soft([[-40, g0 + 22], [180, g0 + 4], [430, g0 - 22], [700, g0 - 8], [960, g0 + 18], [960, g1 + 6], [-40, g1 + 6]], true, 0.6); s += fill(G, mix(M.gap, M.strawDD, 0.6)) + clip(G, `<g opacity="${r1(lit * 100) / 100}">` + fill(G, M.lampG) + fill(soft([[-30, g0 + 34], [160, g0 + 20], [420, g0 + 8], [700, g0 + 18], [930, g0 + 36], [930, g1 + 20], [-30, g1 + 20]]), M.lampGL) + fill(soft([[200, g0 + 62], [430, g0 + 40], [690, g0 + 58], [760, g1 + 10], [180, g1 + 10]]), M.glassL, 0.8) + "</g>" + K.straw([-20, g1 - 44, 930, g1 + 4], 66, { seed: 2, len: 90, w: 7, an: 0.7, even: true, cols: [M.strawD, M.strawDD, M.straw] }));
  // the red earth before it
  s += K.earth([[-30, g1], [1110, g1], [1110, 1950], [-30, 1950]], { seed: 9, n: 10, cracks: 10 }) + line([[-20, g1 + 2], [300, g1 - 2], [700, g1 + 3], [1100, g1]], 9, 3, M.earthDD) + K.straw([60, g1 - 6, 980, g1 + 150], 54, { seed: 12, len: 96, w: 7, an: 0.6 }) + K.pebbles([[840, 1620, 36], [906, 1650, 20], [180, 1700, 30], [610, 1800, 22], [1000, 1530, 18]], 4);
  s += `<g opacity="${r1(lit * u * 100) / 100}">` + fill(soft([[-30, g1 - 2], [920, g1 - 2], [960, g1 + 40], [820, g1 + 96], [560, g1 + 150], [330, g1 + 126], [100, g1 + 84], [-30, g1 + 60]]), M.lampG, 0.55) + fill(soft([[60, g1 - 2], [830, g1 - 2], [760, g1 + 40], [520, g1 + 72], [260, g1 + 50]]), M.lampGL, 0.6) + "</g>";
  // the post
  const post = K.planks((x, v) => [x, lerp(-40, g1 + 14, v)], [912, 1100], { seed: 17, w: 8, grain: 5, tones: [mix(M.wood, M.woodD, 0.3)], knots: [[0, 0.62, 0.8]] }) + edge(poly([[912, -40], [912, g1 + 8], [1100, g1 + 14]], false), 9, 4) + fill(poly([[912, -40], [940, -40], [932, 700], [944, g1], [912, g1]]), M.woodDD, 0.7);
  s += post;
  // THE DOOR
  const W = xf + 190, us = [0, 0.13, 0.275, 0.4, 0.545, 0.68, 0.83, 1]; let m = fill(poly([mp(0, 1), mp(1, 1), [mp(1, 1)[0], mp(1, 1)[1] + 16], [-190, g0 + 30]]), M.ink, 0.85);
  m += K.planks(mp, us, { seed: 5, w: 8, grain: 4, rag: 13, nails: [0.955], knots: [[2, 0.36, 1], [5, 0.72, 0.9], [4, 0.18, 1.1], [1, 0.8, 0.8], [6, 0.86, 0.7]] });
  const bq = [mp(0, 0.6), mp(1, 0.6), mp(1, 0.68), mp(0, 0.68)]; m += K.beam(bq, { seed: 8, w: 7, grain: 4 }) + [0.2, 0.34, 0.62, 0.76, 0.92].map((q) => { const p = mp(q, 0.64); return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="9" fill="${M.ink}"/><circle cx="${r1(p[0] - 2)}" cy="${r1(p[1] - 3)}" r="4" fill="${M.ironL}"/>`; }).join("");
  m += shade([mp(0, 0), mp(1, 0), mp(1, 0.22), mp(0.55, 0.42), mp(0, 0.62)], 0.42) + shade([mp(0.62, 1), mp(1, 1), mp(1, 0.75)], 0.35);
  // the lower ends of the three marks: they run down to the ground
  const cl = (l) => l.map(([a, v]) => mp(a, v)), z = W / 1100; m += K.claws([{ c: cl([[0.47, -0.02], [0.44, 0.1], [0.425, 0.17], [0.385, 0.3], [0.37, 0.38], [0.33, 0.5], [0.318, 0.57], [0.285, 0.7], [0.27, 0.78], [0.235, 0.9]]), w: [[40, 34], [52, 30], [34, 56], [54, 38], [36, 54], [46, 30], [28, 42], [30, 20], [14, 22], [0, 0]].map(([a, b], j) => [a * z, b * z, j % 2 ? 8 : -6]), spl: [[2, 1, 34, -28], [3, -1, 36, 34], [6, 1, 28, -22]] }, { c: cl([[0.69, -0.02], [0.655, 0.12], [0.64, 0.2], [0.595, 0.35], [0.578, 0.43], [0.535, 0.58], [0.52, 0.65], [0.48, 0.79], [0.465, 0.86], [0.43, 0.975]]), w: [[44, 40], [60, 36], [40, 64], [64, 44], [42, 62], [54, 34], [32, 48], [36, 24], [16, 26], [0, 0]].map(([a, b], j) => [a * z, b * z, j % 2 ? 9 : -6]), spl: [[1, -1, 38, 36], [4, 1, 38, -28], [5, -1, 34, 34]] }], { w: 8 });
  m += edge(poly([mp(1, 0), mp(1, 1)], false), 10, 3) + (u < 0.985 ? fill(poly([mp(1, 0), [xf + 34 * (1 - u) + 4, yt], [xf + 34 * (1 - u) + 4, yb - 6], mp(1, 1)]), M.woodL) + edge(poly([[xf + 34 * (1 - u) + 4, yt], [xf + 34 * (1 - u) + 4, yb - 6]], false), 7, 5) : fill(poly([mp(0.978, 0), mp(1, 0), mp(1, 1), mp(0.982, 1)]), M.woodL, 0.6));
  // iron: staple on the door, hasp hinged on the post, over the staple when shut
  const H = B.lock, sy = H.y - 120, sh = u > 0.985; const plate = (x0, y0, x1, y1, sd) => { const d = cut([[x0, y0], [x1, y0 + 3], [x1, y1], [x0, y1 - 2]], sd, 2.5, 60); return fill(d, M.iron) + clip(d, fill(poly([[x0, y0], [x1, y0], [x1, y0 + 12], [x0, y0 + 16]]), M.ironL) + fill(poly([[x0, y1 - 16], [x1, y1 - 20], [x1, y1 + 4], [x0, y1 + 4]]), M.ironD)) + edge(d, 7, sd); }, nail = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="${M.ink}"/><circle cx="${x - 2}" cy="${y - 3}" r="6" fill="${M.ironL}"/>`;
  m += plate(966, sy - 62, 1062, sy + 62, 4) + nail(1034, sy - 36) + nail(1034, sy + 36);
  if (sh) m += plate(H.x - 62, sy - 38, 992, sy + 36, 6) + `<path d="M${H.x - 22},${sy + 16}q0,-46 24,-46q24,0 24,46" fill="none" stroke="${M.ink}" stroke-width="30"/><path d="M${H.x - 22},${sy + 14}q0,-42 24,-42q24,0 24,42" fill="none" stroke="${M.ironL}" stroke-width="15"/>`; else m += plate(964, sy - 20, 1026, sy + 250, 6) + (u > 0.3 ? (() => { const p = mp(0.86, (H.y - 60) / 1390); return `<path d="M${r1(p[0] - 16 * u)},${r1(p[1])}q0,-46 ${r1(18 * u)},-46q${r1(18 * u)},0 ${r1(18 * u)},46" fill="none" stroke="${M.ink}" stroke-width="24"/><path d="M${r1(p[0] - 16 * u)},${r1(p[1])}q0,-44 ${r1(18 * u)},-44q${r1(18 * u)},0 ${r1(18 * u)},44" fill="none" stroke="${M.ironL}" stroke-width="12"/>`; })() : "");
  // dust of the slam: flat hand-cut rolls that open to both sides and sink
  let f = K.straw([-20, 1690, 1100, 1930], 26, { seed: 22, len: 150, w: 10, an: 0.6 }) + K.tuft(1040, 1960, 250, { seed: 8, t: t * w, n: 11, ears: 2 }) + K.tuft(20, 1960, 210, { seed: 3, t: t * w, n: 11 });
  const q = clamp(o.dust ?? 0); if (q > 0 && q < 1) for (let i = 0; i < 9; i++) { const c = i / 8 - 0.5, e = 1 - Math.pow(1 - q, 2.4), x = 470 + c * (700 + 420 * e), z2 = (36 + 74 * hash(i + 3)) * (0.4 + 0.9 * e), yy = g1 + 14 - 70 * e * hash(i + 7) + 20 * hash(i); f += fill(soft([[x - z2 * 1.4, yy + z2 * 0.2], [x - z2 * 0.9, yy - z2 * 0.45], [x - z2 * 0.1, yy - z2 * 0.8], [x + z2 * 0.7, yy - z2 * 0.5], [x + z2 * 1.4, yy + z2 * 0.1], [x + z2 * 0.3, yy + z2 * 0.34]]), i % 2 ? M.earthL : M.pathL, 0.5 * Math.pow(1 - q, 0.8)); }
  return { back: s, mid: m, front: f, light: `<g opacity="${r1(lit * u * 100) / 100}">` + fill(poly([[-20, g0 - 26], [300, g0 - 36], [640, g0 - 30], [908, g0 - 22], [908, g1], [-20, g1]]), M.lampG, 0.16, SCR) + "</g>", a: { hasp: { x: H.x + 2, y: sy + 6 }, hoof: { x: 700, y: g1 } } };
};
// ================================================================ 5: the yard
V.DOGS = (t, o, w, B) => {
  let s = nightSky(1080, t, { stars: 70 }) + K.clouds([[720, 520, 420, 40], [180, 640, 330, 30], [980, 640, 260, 24]], M.cloud, 0.6, 5) + K.moon(B.moon.x, B.moon.y, B.moon.r) + K.treeline(1085, 34, 7, M.hill) + K.treeline(1090, 20, 3, M.hillD);
  s += K.palm(400, 1092, 330, { seed: 4, t: t * w, lean: 0.06 }) + K.palm(478, 1090, 250, { seed: 9, t: t * w, lean: -0.06 });
  s += K.earth([[-30, 1084], [1110, 1084], [1110, 1950], [-30, 1950]], { seed: 13, hard: true, n: 15, cracks: 12 }) + fill(soft([[250, 1100], [420, 1094], [560, 1102], [540, 1122], [300, 1120]]), M.grassD, 0.9);
  // the barn far left, shut, three pale scratches still visible
  const bw = K.strip([[-10, 838], [250, 872]], [[-10, 1212], [250, 1172]]);
  s += fill(poly([[250, 1170], [330, 1186], [200, 1226], [-20, 1240], [-20, 1200]]), M.earthDD, 0.6) + K.planks(bw, [-14, 30, 74, 116, 160, 204, 250], { seed: 3, w: 3, grain: 1, long: 2, tones: [M.woodD, M.wood, mix(M.wood, M.woodD, 0.5)] }) + fill(poly([bw(66, 0.18), bw(204, 0.18), bw(204, 1), bw(66, 1)]), M.woodDD, 0.4) + K.planks(bw, [70, 104, 136, 168, 200], { v0: 0.2, v1: 0.99, seed: 6, w: 3, grain: 1, long: 2 }) + edge(poly([bw(70, 1), bw(70, 0.2), bw(200, 0.2), bw(200, 1)], false), 5, 2);
  s += [[118, 150, 98], [142, 174, 114], [164, 190, 138]].map(([a, b, c], i) => { const p = bw(b - 14, 0.27 + i * 0.03), q = bw(c - 18, 0.8 + i * 0.04), m1 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return fill(poly([p, [m1[0] - 5, m1[1] - 6], q, [m1[0] + 5, m1[1] + 8]]), M.scar) + edge(poly([p, [m1[0] - 5, m1[1] - 6], q, [m1[0] + 5, m1[1] + 8]]), 2, i); }).join("");
  const rf = poly([[-20, 730], [170, 756], [292, 888], [272, 898], [-20, 858]]); s += fill(rf, M.tileR) + clip(rf, Array.from({ length: 11 }, (_, i) => line([[-20 + i * 28, 720], [i * 30, 800], [18 + i * 30, 900]], 5, i, M.tileRD)).join("") + shade([[-20, 720], [100, 730], [160, 900], [-20, 900]], 0.4)) + edge(rf, 5, 3);
  // the house: its gable end and the long front; dark, quiet
  const H0 = K.hom([[648, 948], [1190, 984], [1190, 1206], [648, 1250]]), H = (a, b) => H0(a / 9.2, 1 - b / 2.55), gb = poly([[566, 1232], [562, 958], [604, 838], [650, 950], [650, 1252]]);
  s += fill(poly([[560, 1232], [650, 1252], [1100, 1216], [1100, 1250], [640, 1300], [470, 1254]]), M.earthDD, 0.55) + fill(gb, M.wallD) + clip(gb, fill(poly([[556, 1250], [556, 1196], [600, 1206], [650, 1210], [650, 1262]]), M.earthD, 0.8) + line([[600, 960], [606, 1010], [598, 1050]], 4, 2, M.wallDD) + shade([[556, 900], [650, 900], [650, 990], [556, 990]], 0.4)) + edge(gb, 5, 2);
  s += K.house(H, { px: 92, seed: 8, lit: 0, bare: [[3.3, 0.7, 0.4], [6.4, 1.8, 0.3]], roof: [[624, 972], [1210, 1002], [1200, 806], [590, 806]] });
  s += edge(poly([[546, 990], [604, 822], [626, 968]], false), 13, 2, M.thatchD) + edge(poly([[546, 990], [604, 822]], false), 5, 4);
  s += K.wheel(1010, 1262, 62, { sq: 0.5, roll: 0.3, tilt: 0.1 }) + K.oven(478, 1262, 84) + K.bucket(604, 1296, 46) + K.fence([[262, 1182, 0.7], [330, 1190, 0.74], [400, 1198, 0.78]], 78, {});
  s += K.trough(900, 1430, 118) + K.hoop(792, 1520, 44, { sq: 0.34 }) + K.horse(726, 1528, 50, { dir: -1 }) + K.pebbles([[180, 1700, 22], [520, 1650, 14], [960, 1690, 20], [420, 1800, 16], [820, 1790, 12]], 3);
  const st = [{ x: 86, y: 1520, h: 150 }, { x: 392, y: 1372, h: 104 }]; for (const q of st) { const z = q.h * 0.075, d = cut([[q.x - z * 1.2, q.y - q.h], [q.x + z, q.y - q.h * 1.04], [q.x + z * 1.1, q.y + 5], [q.x - z, q.y + 4]], q.x, 2, 40); s += fill(soft([[q.x - 6, q.y - 2], [q.x + q.h * 0.7, q.y + 10], [q.x + q.h * 0.6, q.y + 24], [q.x - 20, q.y + 10]]), M.earthDD, 0.6) + fill(d, M.post) + clip(d, fill(poly([[q.x + z * 0.2, 0], [q.x + z * 3, 0], [q.x + z * 3, 1700], [q.x + z * 0.3, 1700]]), M.postD)) + edge(d, 5, 3) + K.tuft(q.x + 8, q.y + 12, q.h * 0.4, { seed: q.x, t: t * w, n: 7 }); }
  s += lightCut([[330, 1330], [620, 1316], [900, 1330], [1100, 1350], [1040, 1376], [700, 1392], [420, 1372]], M.moonD, 0.1) + lightCut([[100, 1440], [420, 1420], [760, 1450], [600, 1490], [260, 1486]], M.moonD, 0.08);
  const front = K.tuft(40, 1945, 230, { seed: 3, t: t * w, n: 13, ears: 3, ear: M.strawD }) + K.tuft(1040, 1945, 260, { seed: 8, t: t * w, n: 13, ears: 3, ear: M.strawD }) + K.tuft(250, 1950, 110, { seed: 4, t: t * w, n: 9 });
  const wn = H(4.7, 1.45), dr = H(2, 1); return { back: s, front, light: "", a: { stakeA: { x: st[0].x, y: st[0].y, top: st[0].y - st[0].h * 0.8 }, stakeB: { x: st[1].x, y: st[1].y, top: st[1].y - st[1].h * 0.8 }, window: { x: wn[0], y: wn[1] }, door: { x: dr[0], y: dr[1] } } };
};
// ================================================================ 7a: the lock on the shut door
V.LOCK = (t, o, w, B) => {
  let s = K.planks((x, v) => [x, lerp(-30, 1950, v)], [-40, 170, 372, 566, 782], { seed: 5, w: 9, grain: 5, knots: [[2, 0.22, 0.8], [0, 0.18, 0.9], [3, 0.86, 0.8], [1, 0.93, 0.8]], nails: [0.16] });
  s += K.claws([{ c: [[330, 380], [286, 520], [262, 600], [214, 760], [196, 840], [142, 1010], [122, 1090], [78, 1250], [50, 1350], [6, 1500]], w: [[0, 0], [26, 18], [20, 40], [44, 28], [30, 48], [44, 28], [24, 40], [28, 18], [12, 20], [0, 0]], spl: [[2, 1, 34, -26], [5, -1, 34, 36], [6, 1, 28, -20]] }, { c: [[360, 980], [330, 1090], [312, 1160], [268, 1320], [252, 1400], [206, 1560], [190, 1640], [142, 1830]], w: [[0, 0], [22, 16], [18, 34], [40, 26], [26, 42], [36, 22], [18, 28], [0, 0]], spl: [[2, 1, 30, -24], [3, -1, 32, 30]] }], { w: 8 });
  s += K.beam([[-30, 96], [790, 104], [790, 214], [-30, 210]], { seed: 8, w: 8, grain: 4 }) + [60, 268, 470, 680].map((x) => `<circle cx="${x}" cy="156" r="11" fill="${M.ink}"/><circle cx="${x - 2}" cy="152" r="5" fill="${M.ironL}"/>`).join("");
  s += K.planks((x, v) => [x, lerp(-30, 1950, v)], [790, 962], { seed: 17, w: 9, grain: 5, tones: [mix(M.wood, M.woodL, 0.25)], knots: [[0, 0.34, 0.8]] }) + edge(poly([[788, -30], [788, 1950]], false), 13, 3) + K.planks((x, v) => [x, lerp(-30, 1950, v)], [962, 1110], { seed: 23, w: 9, grain: 4, tones: [mix(M.wood, M.woodD, 0.5)] }) + edge(poly([[962, -30], [962, 1950]], false), 9, 4);
  // first light: a long pink slant over the wood, the rest still in the blue shadow
  s += shade([[-20, -20], [1100, -20], [1100, 520], [700, 760], [300, 1060], [-20, 1240]], 0.3, M.hillD) + shade([[430, 1960], [760, 1700], [1100, 1480], [1100, 1960]], 0.34, M.hillD) + lightCut([[-20, 1260], [300, 1080], [700, 780], [1100, 540], [1100, 900], [760, 1160], [320, 1480], [-20, 1700]], E.morn, 0.16);
  const sy = 1090, x = B.lock.x, d = cut([[x - 74, sy - 46], [862, sy - 40], [862, sy + 42], [x - 74, sy + 44]], 5, 3, 70), p2 = cut([[838, sy - 84], [938, sy - 80], [936, sy + 86], [838, sy + 82]], 3, 3, 60);
  s += fill(poly([[x - 66, sy + 40], [936, sy + 84], [930, sy + 108], [x - 60, sy + 66]]), M.ink, 0.4) + fill(p2, M.iron) + edge(p2, 8, 2) + fill(d, M.iron) + clip(d, fill(poly([[x - 80, sy - 50], [870, sy - 50], [870, sy - 22], [x - 80, sy - 26]]), M.ironL) + fill(poly([[x - 80, sy + 22], [870, sy + 20], [870, sy + 50], [x - 80, sy + 50]]), M.ironD) + [0, 1, 2, 3].map((i) => fill(soft([[x + 60 + i * 50, sy - 6 + i * 4], [x + 80 + i * 50, sy - 14], [x + 92 + i * 50, sy + 2], [x + 72 + i * 50, sy + 8]]), M.sash, 0.6)).join("")) + edge(d, 8, 4) + [[902, sy - 48], [902, sy + 50]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="14" fill="${M.ink}"/><circle cx="${a - 3}" cy="${b - 4}" r="8" fill="${M.ironL}"/>`).join("");
  s += `<path d="M${x - 28},${sy + 30}q-2,-72 30,-72q32,0 30,72" fill="none" stroke="${M.ink}" stroke-width="40"/><path d="M${x - 28},${sy + 28}q-2,-66 30,-66q32,0 30,66" fill="none" stroke="${M.iron}" stroke-width="24"/><path d="M${x - 33},${sy + 20}q0,-58 32,-62" fill="none" stroke="${M.ironL}" stroke-width="9" stroke-linecap="round"/>`;
  const front = K.tuft(60, 1960, 330, { seed: 3, t: t * w, n: 13, ears: 4 }) + K.tuft(1030, 1960, 380, { seed: 8, t: t * w, n: 13, ears: 4 }) + K.straw([100, 1880, 1000, 1930], 12, { seed: 4, len: 120, w: 8 });
  return { back: s, front, light: "", a: { hasp: { x: x + 2, y: sy + 10 } } };
};
// ================================================================ 8: Nico in the open door
V.DOORN = (t, o, w, B) => {
  const O = B.opening, sun = clamp(o.sun ?? 1), op = R(O.x0, O.y0, O.x1, O.y1), dk = mix(M.gap, M.woodDD, 0.55); let s = fill(R(-20, -20, 1100, 1940), dk);
  // inside: last boards with thin lines of morning between them, beam, harness, heap of straw, his blanket
  s += clip(op, K.planks((x, v) => [x, lerp(400, 1500, v)], [160, 262, 372, 470, 584, 690, 800, 920], { seed: 4, w: 5, grain: 2, bright: 0.25, tones: [M.woodDD, mix(M.woodDD, M.woodD, 0.5), mix(M.woodDD, M.gap, 0.3)] }) + [[262, 520, 980], [470, 600, 1120], [690, 480, 860], [800, 760, 1180]].map(([x, a, b], i) => line([[x, a], [x + 1, (a + b) / 2], [x, b]], 6, i, E.morn, 0.75 * sun + 0.1)).join("") + K.beam([[160, 600], [920, 590], [920, 650], [160, 664]], { seed: 5, col: M.woodDD, light: M.woodD, dark: M.gap }) + shade([[160, 400], [920, 400], [920, 900], [160, 1000]], 0.4)
    + harness(806, 660, 0.9) + K.heap([[160, 1330], [300, 1250], [470, 1290], [620, 1330], [780, 1240], [920, 1200]], 1560, { seed: 8, len: 74, n: 80 }) + shade([[160, 1150], [920, 1120], [920, 1440], [160, 1470]], 0.5)
    + fill(poly([[160, 1500], [920, 1490], [920, 1810], [160, 1810]]), M.strawDD) + K.straw([150, 1490, 930, 1800], 130, { seed: 9, len: 84, w: 6, an: 0.6, even: true, cols: [M.strawD, M.strawDD, M.straw, M.strawD] })
    + fill(poly([[176, 1810], [904, 1810], [850, 1590], [720, 1520], [560, 1500], [380, 1526], [250, 1600]]), E.morn, 0.4 * sun, SCR) + K.straw([300, 1560, 860, 1800], 50, { seed: 19, len: 84, w: 6, an: 0.6, cols: [M.strawL, M.straw] }));
  // front wall: open wing at the left (its inner side: Z brace), post, planks, lintel
  s += K.planks((x, v) => [x, lerp(-30, 1850, v)], [990, 1110], { seed: 23, w: 7, grain: 4, knots: [[0, 0.4, 0.8]] }) + K.planks((x, v) => [x, lerp(-30, O.y1 + 26, v)], [905, 992], { seed: 17, w: 8, grain: 4, tones: [mix(M.wood, M.woodL, 0.3)], knots: [[0, 0.5, 0.9]] }) + edge(poly([[905, 400], [907, O.y1 + 20]], false), 9, 3) + edge(poly([[992, -30], [992, 1850]], false), 8, 2) + fill(poly([[905, 420], [924, 420], [918, 1100], [926, 1820], [905, 1820]]), M.woodD, 0.8);
  const L = K.hom([[-60, 250], [172, 404], [172, 1806], [-60, 1960]]); s += K.planks(L, [0, 0.36, 0.7, 0.965], { seed: 6, w: 7, grain: 3, tones: [M.woodD, mix(M.wood, M.woodD, 0.5)], bright: 0.6 }) + K.beam([L(0, 0.2), L(0.96, 0.2), L(0.96, 0.27), L(0, 0.27)], { seed: 3 }) + K.beam([L(0, 0.78), L(0.96, 0.78), L(0.96, 0.85), L(0, 0.85)], { seed: 4 }) + fill(poly([L(0.965, 0), [180, 404], [180, 1806], L(0.965, 1)]), M.woodL) + edge(poly([[180, 400], [180, 1806]], false), 8, 5) + edge(poly([L(0.965, 0), L(0.965, 1)], false), 6, 7);
  s += K.planks((x, v) => [x, lerp(-30, 330, v)], [-20, 130, 290, 436, 600, 752, 920, 1110], { seed: 31, w: 7, grain: 3, nails: [0.9] }) + K.beam([[-30, 312], [1110, 300], [1110, 412], [-30, 424]], { seed: 12, w: 9, grain: 4, amp: 4 }) + fill(poly([[172, 424], [905, 414], [905, 446], [172, 462]]), M.ink, 0.55);
  // a horseshoe over the door
  s += `<path d="M508,372q-14,-66 34,-68q50,2 34,68" fill="none" stroke="${M.ink}" stroke-width="26" stroke-linecap="round"/><path d="M508,372q-14,-66 34,-68q50,2 34,68" fill="none" stroke="${M.ironL}" stroke-width="14" stroke-linecap="round"/>`;
  s += K.earth([[-30, O.y1], [1110, O.y1 - 4], [1110, 1950], [-30, 1950]], { seed: 9, n: 5, cracks: 4 }) + fill(cut([[166, O.y1 - 14], [920, O.y1 - 18], [934, O.y1 + 22], [152, O.y1 + 26]], 4, 4, 90), M.sill) + edge(cut([[166, O.y1 - 14], [920, O.y1 - 18], [934, O.y1 + 22], [152, O.y1 + 26]], 4, 4, 90), 7, 3);
  s += lightCut([[905, -20], [1100, -20], [1140, 2000], [905, 2000]], E.morn, 0.16 * sun) + shade([[-20, -20], [700, -20], [420, 300], [-20, 460]], 0.28, M.hillD) + K.bucket(1040, 1870, 150);
  const front = K.straw([120, 1790, 960, 1890], 44, { seed: 12, len: 100, w: 7, an: 0.6 }) + K.tuft(20, 1950, 240, { seed: 3, t: t * w, n: 11, ears: 3 });
  return { back: s, front, light: "", a: { donkey: { x: 745, y: 800 }, sill: { x: 540, y: O.y1 } } };
};
// collar and reins of the donkey on a peg (used by the barn too): (x, y) = the peg, z = size
export function harness(x, y, z = 1, dim = 0) {
  const P = (a, b) => [x + a * z, y + b * z], ring = (k) => soft([P(-46 * k, 70), P(-52 * k, 170), P(-26 * k, 262), P(4, 292 - 30 * (1 - k)), P(36 * k, 258), P(56 * k, 166), P(44 * k, 66), P(0, 14 + 34 * (1 - k))]), cl = (a, b) => mix(a, M.gap, dim); let s = "";
  const rein = (pts, w, sd) => `<path d="${soft(pts.map((p) => P(...p)), false)}" fill="none" stroke="${M.ink}" stroke-width="${r1((w + 7) * z)}" stroke-linecap="round"/><path d="${soft(pts.map((p) => P(...p)), false)}" fill="none" stroke="${sd % 2 ? cl(M.shoe) : cl(M.donkD)}" stroke-width="${r1(w * z)}" stroke-linecap="round"/>`;
  s += rein([[10, 6], [74, 60], [96, 180], [70, 300], [90, 380], [128, 330], [116, 190], [84, 60], [14, 4]], 9, 1) + rein([[-8, 4], [-70, 90], [-86, 230], [-62, 350], [-96, 420]], 8, 2);
  s += `<path d="${ring(1)}${ring(0.52)}" fill="${cl(M.sash)}" fill-rule="evenodd"/>` + edge(ring(1), 6 * z, 3) + edge(ring(0.52), 5 * z, 4) + line([P(-40, 90), P(-42, 170), P(-22, 244)], 10 * z, 2, cl(M.sashL), 0.8) + [0.2, 0.4, 0.6, 0.8].map((u, i) => line([P(38 + 8 * u, 70 + 180 * u), P(24 + 6 * u, 74 + 170 * u)], 5 * z, i)).join("");
  return s + fill(cut([P(-9, -14), P(14, -16), P(16, 26), P(-8, 24)], 2, 1.5), M.post) + edge(cut([P(-9, -14), P(14, -16), P(16, 26), P(-8, 24)], 2, 1.5), 5 * z, 2);
}
// ================================================================ 11: behind the house by day
V.CROSS = (t, o, w, B) => {
  let s = K.sky(1030, { stops: [[0, M.night], [0.55, M.night2], [1, M.violet]] }) + K.clouds([[820, 470, 330, 60], [980, 640, 220, 34], [700, 760, 200, 26]], M.cloud, 0.9, 4) + K.treeline(1020, 30, 5, M.hill, 560, 1110) + K.palm(930, 1026, 430, { seed: 4, t: t * w, lean: 0.05, wide: 0.026 }) + K.palm(1026, 1026, 330, { seed: 9, t: t * w, lean: -0.05, wide: 0.028 });
  s += field([[540, 1022], [760, 1016], [1110, 1024]], 1260, { seed: 4, blades: 90, n: 5, t: t * w }) + K.fence([[660, 1080, 0.9], [790, 1088, 0.95], [930, 1096, 1], [1080, 1106, 1.05]], 74);
  s += K.earth([[-30, 1160], [600, 1184], [820, 1150], [1110, 1140], [1110, 1950], [-30, 1950]], { seed: 17, n: 13, cracks: 12 });
  // back wall: no door, one small shuttered window, straw roof
  const wd = cut([[-20, 560], [590, 640], [592, 1190], [-20, 1230]], 3, 3, 110); s += fill(poly([[592, 1186], [760, 1206], [700, 1250], [300, 1262], [-20, 1290], [-20, 1220]]), M.earthD, 0.55);
  s += K.mudWall(wd, [-20, 560, 592, 1214], { seed: 6, splash: 0.12, cw: 5, bare: [[500, 880, 72], [60, 1090, 60]], cracks: [[[430, 660], [444, 740], [424, 800], [446, 880]], [[540, 1190], [530, 1120], [546, 1060]], [[120, 640], [108, 720], [126, 790]]], extra: fill(poly([[-20, 560], [592, 630], [592, 712], [520, 690], [440, 700], [340, 672], [230, 684], [110, 650], [-20, 660]]), M.wallDD, 0.5) }) + edge(wd, 7, 3);
  const q = [[318, 806], [420, 812], [420, 940], [318, 940]]; s += K.beam([[300, 778], [438, 786], [438, 812], [300, 806]], { seed: 3, col: M.beam, light: M.thatchL, dark: M.beamD }) + K.planks((x, v) => [x, lerp(808, 942, v)], [318, 352, 386, 420], { seed: 4, tones: [M.door, mix(M.door, M.doorD, 0.4)], light: M.doorL, dark: M.doorDD, w: 5, grain: 1 }) + edge(poly(q), 7, 2) + fill(cut([[306, 940], [434, 940], [438, 962], [302, 962]], 2, 2), M.stone) + edge(cut([[306, 940], [434, 940], [438, 962], [302, 962]], 2, 2), 5, 2);
  s += K.thatch([[-40, 600], [632, 684], [596, 372], [-40, 250]], { seed: 5, fringe: 30, n: 26, strokes: 130, sag: 16, w: 7 }) + fill(poly([[596, 372], [632, 684], [612, 690], [580, 380]]), M.thatchD, 0.8);
  // washing between the corner and a pole
  s += fill(cut([[1034, 560], [1052, 556], [1058, 1190], [1032, 1190]], 4, 3), M.post) + edge(cut([[1034, 560], [1052, 556], [1058, 1190], [1032, 1190]], 4, 3), 5, 2) + K.wash([600, 604], [1044, 584], [{ u: 0.06, w: 128, h: 210, col: M.sheet, dark: M.sheetD }, { u: 0.41, w: 92, h: 170, kind: "shirt", col: M.linen, dark: M.linenD }, { u: 0.68, w: 74, h: 176, kind: "trousers", col: M.trousL, dark: M.trousD }], { t: t * w, sag: 26, w: 5 });
  s += K.bucket(560, 1262, 96) + K.hoop(120, 1330, 70, { sq: 0.3 }) + K.horse(206, 1346, 66, { dir: 1, roll: 0 }) + K.wheel(40, 1240, 92, { sq: 0.45, roll: 0.5 });
  // the small mound, stones round it, the cross
  const c = B.cross, g = c.y; s += fill(soft([[c.x - 190, g + 34], [c.x - 110, g - 16], [c.x, g - 30], [c.x + 116, g - 14], [c.x + 200, g + 38], [c.x + 90, g + 84], [c.x - 100, g + 80]]), M.earthD) + fill(soft([[c.x - 176, g + 26], [c.x - 100, g - 18], [c.x, g - 32], [c.x + 100, g - 20], [c.x + 130, g + 16], [c.x, g + 30], [c.x - 110, g + 40]]), M.earthL) + fill(soft([[c.x + 10, g], [c.x + 90, g + 8], [c.x + 250, g + 40], [c.x + 230, g + 60], [c.x + 60, g + 26]]), M.earthD, 0.8);
  s += K.cross(c.x, g, c.h) + K.pebbles([[c.x - 180, g + 40, 26], [c.x - 118, g + 72, 24], [c.x - 40, g + 88, 28], [c.x + 44, g + 88, 23], [c.x + 118, g + 72, 27], [c.x + 180, g + 40, 24]], 5) + K.pebbles([[840, 1700, 18], [180, 1760, 22], [980, 1560, 14]], 9);
  for (const [x, y, h, sd, e] of [[330, 1470, 90, 3, 2], [700, 1450, 80, 8, 1], [640, 1590, 70, 5, 0], [80, 1500, 120, 4, 3], [1010, 1430, 110, 6, 3], [880, 1290, 80, 7, 2]]) s += K.tuft(x, y, h, { seed: sd, t: t * w, n: 10, ears: e });
  const front = K.tuft(40, 1950, 300, { seed: 3, t: t * w, n: 15, ears: 5 }) + K.tuft(1050, 1950, 260, { seed: 8, t: t * w, n: 13, ears: 4 }) + K.tuft(420, 1955, 130, { seed: 11, t: t * w, n: 11, ears: 2 });
  return { back: s, front, light: lightCut([[592, 380], [1100, 200], [1100, 1300], [700, 1400]], M.moonDisc, 0.06), a: { flower: { x: c.x + 40, y: g + 42 }, wash: { x: 820, y: 700 } } };
};
// ================================================================ 22b, 28a: number one
V.CROSSN = (t, o, w, B) => {
  const c = B.cross, b = clamp(o.breath ?? 0); let s = nightSky(1010, t, { stars: 64 }) + K.clouds([[250, 610, 380, 40], [900, 540, 300, 34]], M.cloud, 0.6, 3) + K.moon(850, 640, 78, 1 + 1.6 * b) + K.treeline(1006, 34, 5, M.hill) + K.palm(150, 1012, 330, { seed: 4, t: t * w, lean: 0.07 }) + K.palm(238, 1012, 250, { seed: 9, t: t * w, lean: -0.05 });
  s += field([[-30, 1012], [400, 1004], [1110, 1014]], 1200, { seed: 4, blades: 120, n: 6, t: t * w }) + K.fence([[-10, 1090, 1], [180, 1082, 0.95], [360, 1076, 0.9], [640, 1074, 0.9], [830, 1080, 0.95], [1040, 1090, 1]], 84, { gone: "3:0.86" });
  s += K.earth([[-30, 1150], [500, 1128], [1110, 1146], [1110, 1950], [-30, 1950]], { seed: 17, n: 12, cracks: 12 });
  // its long shadow comes toward us, the moon's path beside it
  s += [[800, 1190, 250, 20], [690, 1470, 330, 30], [860, 1580, 240, 24], [330, 1700, 300, 28], [620, 1790, 330, 30]].map(([x, y, L, h]) => lightCut([[x - L, y], [x - L * 0.3, y - h], [x + L * 0.5, y - h * 0.6], [x + L, y + h * 0.1], [x + L * 0.2, y + h]], M.moonDisc, 0.09 + 0.12 * b)).join("");
  s += fill(poly([[c.x - 40, c.y + 20], [c.x + 36, c.y + 20], [c.x - 10, 1560], [c.x + 130, 1590], [c.x + 118, 1632], [c.x - 26, 1606], [c.x - 60, 1800], [c.x - 140, 1796], [c.x - 104, 1596], [c.x - 260, 1566], [c.x - 252, 1524], [c.x - 92, 1548]]), M.earthDD, 0.75);
  s += fill(soft([[c.x - 340, c.y + 60], [c.x - 200, c.y - 24], [c.x, c.y - 56], [c.x + 210, c.y - 20], [c.x + 350, c.y + 66], [c.x + 170, c.y + 140], [c.x - 180, c.y + 136]]), M.earthD) + fill(soft([[c.x - 220, c.y + 10], [c.x - 110, c.y - 34], [c.x + 20, c.y - 54], [c.x + 210, c.y - 14], [c.x + 300, c.y + 48], [c.x + 120, c.y + 44], [c.x - 60, c.y + 30]]), M.earthL);
  s += K.cross(c.x, c.y, c.h, { breath: b }) + fill(poly([[c.x + 32, c.y - 540], [c.x + 38, c.y - 542], [c.x + 42, c.y - 432], [c.x + 36, c.y - 432]]), E.moonRim, 0.9);
  s += K.pebbles([[c.x - 310, c.y + 84, 46], [c.x - 206, c.y + 140, 42], [c.x - 84, c.y + 168, 48], [c.x + 60, c.y + 170, 40], [c.x + 178, c.y + 146, 47], [c.x + 300, c.y + 92, 44]], 5) + K.horse(150, 1640, 110, { dir: 1 });
  for (const [x, y, h, sd, e] of [[120, 1320, 160, 3, 3], [860, 1320, 130, 8, 2], [990, 1420, 190, 5, 3], [30, 1500, 190, 4, 3]]) s += K.tuft(x, y, h, { seed: sd, t: t * w, n: 11, ears: e, ear: M.strawD });
  const front = K.tuft(50, 1955, 380, { seed: 3, t: t * w, n: 15, ears: 5, ear: M.strawD }) + K.tuft(780, 1955, 200, { seed: 8, t: t * w, n: 11, ears: 2, ear: M.strawD });
  return { back: s, front, light: "", a: { flower: { x: c.x + 70, y: c.y + 96 } } };
};
// ================================================================ 12a / 30a: the path. u 0 = near, 1 = on the horizon
const pathOut = (u) => { const q = Math.pow(1 - u, 1.7), y = 905 + (1960 - 905) * q; return [lerp(600, 560, q) + 70 * Math.sin(q * 3.6) * (1 - q), y, 34 + 400 * q]; };
const pathIn = (u) => { const q = Math.pow(1 - u, 1.7), y = 828 + (1960 - 828) * q; return [lerp(500, 560, q) - 90 * Math.sin(q * 3.8) * (1 - q), y, 30 + 440 * q]; };
const onPath = (C, y0) => (x, y) => { const q = clamp((y - y0) / (1960 - y0)), [cx, , w] = C(1 - Math.pow(q, 1 / 1.7)); return Math.abs(x - cx) < w * 1.05; };
V.PATHOUT = (t, o, w) => {
  const g = (k) => mix(M.violet, M.lampGL, k), hz = 900; let s = K.sky(910, { stops: [[0, M.night], [0.34, mix(M.night, M.night2, 0.6)], [0.62, M.night2], [0.86, M.violet], [1, g(0.55)]] });
  s += K.clouds([[260, 520, 420, 54], [860, 470, 380, 46], [560, 610, 460, 46], [140, 690, 300, 36], [930, 670, 330, 40]], M.cloud, 0.85, 3) + K.clouds([[300, 536, 330, 26], [880, 486, 280, 22], [600, 626, 380, 24], [160, 702, 240, 18], [900, 684, 270, 20], [500, 770, 360, 20], [800, 810, 300, 14]], g(0.35), 0.95, 9);
  const sun = soft(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.2832; return [420 + Math.cos(a) * 96 * (1 + 0.02 * hash(i)), 872 + Math.sin(a) * 92]; })); s += rings(420, 872, 94, M.lampGL, 0.16) + fill(sun, mix(M.lampGL, M.glassL, 0.5)) + fill(soft([[300, 850], [420, 838], [560, 852], [430, 862]]), M.violet, 0.8);
  s += K.treeline(hz + 6, 24, 5, M.hill) + K.palm(800, hz + 8, 390, { seed: 4, t: t * w, lean: 0.06, wide: 0.024 }) + K.palm(886, hz + 8, 300, { seed: 9, t: t * w, lean: -0.05, wide: 0.026 });
  s += field([[-30, hz], [300, hz - 4], [700, hz + 2], [1110, hz - 2]], 1960, { seed: 7, t: t * w, keep: onPath(pathOut, hz), over: lightCut([[-20, 905], [660, 905], [900, 930], [540, 962], [120, 948]], M.violet, 0.3), rim: 5 }) + pathS(pathOut, 14, 3);
  s += K.fence([[30, 1230, 1.25], [120, 1090, 0.8], [190, 1010, 0.55], [250, 962, 0.36], [300, 934, 0.24]], 110, { gone: "0:0.45" }) + K.fence([[1060, 1180, 1.1], [980, 1060, 0.7], [910, 990, 0.45], [850, 950, 0.3]], 110) + edgeTufts(pathOut, t, w, 5);
  s += K.trough(130, 1640, 150, { shine: M.violet }) + K.wheel(1010, 1660, 118, { sq: 0.55, roll: 0.2 }) + K.tuft(1040, 1690, 130, { seed: 4, t: t * w, n: 11, ears: 3 }) + K.pebbles([[420, 1700, 26], [700, 1600, 18], [610, 1830, 24]], 3);
  const front = K.tuft(40, 1955, 330, { seed: 3, t: t * w, n: 17, ears: 6, cols: [M.grassDD, M.grassD, M.grass] }) + K.tuft(1030, 1955, 300, { seed: 8, t: t * w, n: 15, ears: 5, cols: [M.grassDD, M.grassD, M.grass] });
  return { back: s, front, light: "", a: { path: pathOut } };
};
V.PATHIN = (t, o, w) => {
  const hz = 820; let s = K.sky(830, { stops: [[0, M.night], [0.45, M.night2], [0.82, M.violet], [1, mix(M.violet, M.glassL, 0.6)]] }) + K.clouds([[240, 480, 380, 44], [860, 540, 360, 40], [500, 660, 420, 34], [980, 720, 240, 22]], M.cloud, 0.85, 3) + K.clouds([[260, 494, 280, 20], [880, 554, 270, 18], [520, 672, 330, 16]], mix(E.morn, M.glassL, 0.4), 0.9, 8);
  const sun = soft(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.2832; return [730 + Math.cos(a) * 74, 770 + Math.sin(a) * 72 * (1 + 0.02 * hash(i))]; })); s += rings(730, 770, 73, M.glassL, 0.16) + fill(sun, M.glassL) + K.treeline(hz + 6, 22, 5, M.hill) + K.palm(150, hz + 8, 380, { seed: 4, t: t * w, lean: 0.05, wide: 0.024 }) + K.palm(240, hz + 8, 290, { seed: 9, t: t * w, lean: -0.05, wide: 0.026 });
  s += field([[-30, hz], [300, hz - 4], [700, hz + 2], [1110, hz - 2]], 1960, { seed: 11, t: t * w, keep: onPath(pathIn, hz), over: lightCut([[300, 822], [1100, 822], [1100, 852], [760, 892], [420, 866]], E.morn, 0.4), rim: 5 }) + pathS(pathIn, 14, 6);
  // long shadows of the posts and palms fall toward us
  const shd = (x, y, L, z) => fill(poly([[x - z, y], [x + z, y], [x + z * 1.8 - L * 0.25, y + L], [x - z * 1.6 - L * 0.25, y + L]]), M.earthDD, 0.3); s += shd(154, 830, 240, 7) + shd(242, 830, 200, 6) + shd(40, 1240, 330, 13) + shd(150, 1070, 220, 9) + shd(1040, 1220, 330, 13) + shd(930, 1050, 220, 9);
  s += K.fence([[36, 1240, 1.3], [146, 1070, 0.82], [222, 980, 0.54], [280, 920, 0.34], [320, 882, 0.22]], 110) + K.fence([[1046, 1220, 1.25], [936, 1050, 0.78], [850, 960, 0.5], [780, 900, 0.3]], 110, { gone: "0:0.86" }) + edgeTufts(pathIn, t, w, 8) + K.trough(940, 1600, 150, { shine: E.morn }) + K.bucket(800, 1650, 90) + K.hoop(170, 1640, 80, { sq: 0.3 }) + K.wheel(70, 1560, 120, { sq: 0.5 }) + K.pebbles([[420, 1700, 26], [700, 1780, 20]], 3);
  const front = K.tuft(40, 1955, 300, { seed: 3, t: t * w, n: 15, ears: 6 }) + K.tuft(1040, 1955, 320, { seed: 8, t: t * w, n: 15, ears: 5 });
  return { back: s, front, light: "", a: { path: pathIn } };
};
// ================================================================ 6 / 7b: the hill
const CREST = [[-30, 1200], [130, 1122], [320, 1066], [520, 1046], [710, 1056], [890, 1102], [1110, 1190]];
const ROWS = (() => { const out = [], P = [[1108, 9, 112, 0], [1186, 9, 138, 1], [1290, 8, 178, 2], [1430, 8, 232, 3], [1620, 6, 306, 4]]; for (const [y, n, px, row] of P) for (let i = 0; i < n; i++) { const h = (k) => hash(row * 31 + i * 7.3 + k); const x = ((i + 0.5 + (h(1) - 0.5) * 0.5 + (row % 2) * 0.25) / n) * 1160 - 50, yy = y + (h(2) - 0.5) * px * 0.32 + (row === 0 ? Math.pow(Math.abs(x - 520) / 560, 1.5) * 96 : row === 1 ? Math.pow(Math.abs(x - 520) / 560, 1.5) * 60 : 0); let X = x; if (row === 2 && Math.abs(X - 470) < 130) X = 470 + (X < 470 ? -1 : 1) * 150; out.push({ x: r1(X), y: r1(yy), px, row, i: out.length, flip: h(4) > 0.5 }); } return out.sort((a, b) => a.y - b.y); })();
const hill = (dead) => (t, o, w, B) => {
  let s = dead ? K.sky(1215, { stops: [[0, M.night], [0.5, M.night2], [0.9, M.violet], [1, mix(M.violet, M.glassL, 0.35)]] }) + K.clouds([[260, 560, 420, 50], [880, 640, 360, 44], [420, 800, 400, 34], [900, 880, 260, 22]], M.cloud, 0.85, 3) + K.clouds([[280, 574, 300, 22], [900, 654, 260, 18], [440, 812, 300, 14]], mix(E.morn, M.glassL, 0.4), 0.9, 8) : nightSky(1215, t, { stars: 80 }) + K.clouds([[240, 640, 380, 44], [880, 760, 380, 40], [420, 880, 420, 30]], M.cloud, 0.6, 3) + K.moon(B.moon.x, B.moon.y, B.moon.r);
  s += K.treeline(1078, 34, 5, M.hill) + fill(R(-20, 1076, 1100, 1230), M.hill) + K.palm(930, 1130, 340, { seed: 4, t: t * w, lean: 0.05, wide: 0.026 }) + K.palm(1012, 1160, 280, { seed: 9, t: t * w, lean: -0.05, wide: 0.028 });
  const C = (u) => { const q = Math.pow(1 - u, 1.5); return [lerp(860, 1010, q) + 90 * Math.sin(q * 4), lerp(1300, 1980, q), 18 + 150 * q]; }, py = (x, y) => { const q = clamp((y - 1300) / 680), c = C(1 - Math.pow(q, 1 / 1.5)); return y > 1300 && Math.abs(x - c[0]) < c[2]; };
  s += field(CREST, 1960, { seed: 5, t: t * w, n: 16, blades: 330, rim: dead ? 7 : 5, keep: py, over: lightCut(dead ? [[-20, 1190], [330, 1062], [720, 1056], [1100, 1190], [1000, 1210], [500, 1170], [60, 1230]] : [[380, 1050], [700, 1048], [1000, 1120], [1090, 1200], [820, 1160], [560, 1130]], dead ? E.morn : M.moonD, dead ? 0.24 : 0.14) }) + pathS(C, 12, 4);
  s += K.fence([[-10, 1290, 1.1], [70, 1226, 0.8], [130, 1166, 0.55], [180, 1122, 0.38]], 110, { gone: "0:0.86" }) + K.pebbles([[180, 1560, 30], [220, 1572, 18], [640, 1780, 26]], 3) + K.trough(200, 1800, 150, { shine: dead ? E.morn : M.moonDisc });
  for (const [x, y, h, sd] of [[60, 1430, 90, 2], [350, 1390, 70, 3], [620, 1520, 90, 5], [420, 1690, 110, 6], [770, 1700, 110, 9], [560, 1240, 46, 12], [250, 1250, 50, 14], [1030, 1300, 60, 15]]) s += K.tuft(x, y, h, { seed: sd, t: t * w, n: 9, ears: sd % 3 === 0 ? 3 : 0 });
  const front = K.tuft(40, 1955, 280, { seed: 3, t: t * w, n: 15, ears: 6 }) + K.tuft(1040, 1955, 260, { seed: 8, t: t * w, n: 15, ears: 5 }) + K.tuft(520, 1960, 140, { seed: 12, t: t * w, n: 13, ears: 2 });
  return { back: s, front, light: "", a: { rows: ROWS, wolf: { x: 470, y: 1350, px: 200 }, path: C } };
};
V.HILL = hill(false); V.DEAD = hill(true);

export const FARM_VIEWS = Object.keys(V);
export function farm(view, t = 0, o = {}) {
  const f = V[view]; if (!f) throw new Error(`farm: no view "${view}" (have ${FARM_VIEWS.join(", ")})`);
  const B = BP.VIEWS[view], q = f(t, o, o.wind ?? 1, B), a = q.a ?? {};
  return { back: q.back, mid: q.mid ?? "", front: q.front ?? "", light: q.light ?? "", at: (n) => { const v = a[n] ?? B[n]; if (v === undefined) throw new Error(`farm ${view}: no anchor "${n}" (have ${Object.keys({ ...B, ...a }).join(", ")})`); return v; } };
}
