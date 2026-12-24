// Count the brothers (Lobizón): THE BARN FROM INSIDE. D, 24 Dec 2026. Parts in legend-lb-farm2.mjs. (Outside: legend-lb-farm.mjs.)
// ============================== USAGE (scene writers need ONLY this) ==============================
//   import { barn } from "./legend-lb-barn.mjs";   LB.resetIds(); LB.mood("lamp") first (PEEK: "night"), then
//   const S = barn(view, t, o)  -> { back, mid, front, light, at(name) }   svg strings, screen px. Order: S.back, S.mid ("" unless named), figures + animals + lantern, S.front (straw over their feet / laps), S.light.
//   The lantern, key, lock, donkey, moth are C's things: put them at at("lantern") ...; the light they throw on planks and floor is already painted here: `lamp` 0..1 (default 1; flicker it +-0.06, 0.45 for "nearly out").
//   at(name) -> the anchor of BP.VIEWS[view], or one of the set's own below.
// view      o (defaults)                      what / layers / extra anchors
//   INSHUT  gap 1, lamp 1                     gap 1 = door a hand's length open (strip 210 px of burning dusk at its left edge), 0 = shut. The strip lies over the floor and climbs over the boy at the left: part of S.light. at: edge { x, y } = the door's free edge now (Bruno's hands pull there, y 1090), lock
//   NECK    lamp 1                            soft big planks, harness, post; quiet behind his face
//   STRAW   lamp 1                            straw heap, planks, shelf with his treasures (carved horses, cup), tally of Fridays, blanket, harness. S.front = straw over their feet + before the lantern. at: shelf, tally, blanket, peg
//   PALMS   lamp 1                            dark straw and boards, the pool from the lantern low left
//   LAMPL   lamp 0.55                         the lantern stands in a hollow of straw; two pairs of feet at at("feetN"), at("feetB"); S.front = straw before its foot
//   MOONF   moon 0..1 (0), lamp 1             planks = the wall for the shadow (draw it after S.back). moon 0 = the strip of moonlight stands at the right edge of the wall, 1 = it lies over his face (x 400). S.light carries the part over the face. at: strip = { x, w } now, handB (where Bruno's hand holds his, low right)
//   SLIT    stripes 1 (0..1)                  dark boards with bright cracks; S.light = moonlight in soft slanting stripes over both faces. at: crack (the gap in the boards Bruno looks to, right edge)
//   PEEK    lit 1, behindBars "" (svg, screen px)   two black boards; between them the white house at night, lamp behind the barred window. The wolf's back goes into o.behindBars: it is clipped by the window and lies before the lamplight, behind the bars.
import * as LB from "./legend-lb-look.mjs";
import * as BP from "./legend-lb-plan.mjs";
import * as K from "./legend-lb-farm2.mjs";
import { harness } from "./legend-lb-farm.mjs";
const { M, E, hash, lerp, clamp, mix } = LB;
const { cut, soft, poly, fill, line, edge, clip, MUL, SCR, r1 } = K;
const R = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
const flat = (y0, y1) => (x, v) => [x, lerp(y0, y1, v)];
const dark = () => mix(M.gap, M.woodDD, 0.45);
const G = (a, s) => (a >= 0.995 ? s : `<g opacity="${r1(clamp(a) * 100) / 100}">${s}</g>`);
const dusk = () => [mix(M.violet, M.cloud, 0.4), mix(E.morn, M.lampG, 0.75), M.lampGL];
// lamplight on a wall: nested hand-cut warm tones round (x, y); radii px; a = strength. Edges are cut, never a blur
function pool(x, y, rx, ry, a, sd = 1, col = M.lampG) { return [[1, 0.17], [0.7, 0.17], [0.42, 0.2]].map(([k, q], j) => fill(soft(Array.from({ length: 15 }, (_, i) => { const an = (i / 15) * 6.2832, z = k * (1 + 0.13 * (hash(sd + j * 17 + i) - 0.5)); return [x + Math.cos(an) * rx * z, y + Math.sin(an) * ry * z]; })), j === 2 ? M.lampGL : col, q * a, SCR)).join(""); }
const shadeP = (pts, a, col = dark()) => fill(soft(pts, true, 0.5), col, a, MUL);
// a wall of boards; cracks = [[plank edge x, y0, y1, width]] = the night or the moon between them
function wall(us, y0, y1, o = {}) { return K.planks(flat(y0, y1), us, { seed: 4, w: 6, grain: 3, tones: [M.woodD, mix(M.wood, M.woodD, 0.55), mix(M.woodD, M.woodDD, 0.4), mix(M.wood, M.woodD, 0.75)], bright: 0.5, ...o }) + (o.cracks ?? []).map(([x, a, b, w = 7], i) => line([[x, a], [x + 1.5, lerp(a, b, 0.3)], [x - 1, lerp(a, b, 0.7)], [x, b]], w, i + 3, o.crack ?? mix(M.moonDisc, E.moonRim, 0.6), 0.95)).join(""); }
// Fridays: strokes in fives, cut with a nail; pale
function tally(x, y, h, n, sd = 1) { let s = ""; for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), k = i % 5, X = x + (g % 5) * h * 1.35, Y = y + Math.floor(g / 5) * h * 1.35, j = (a) => (hash(sd + i * 3 + a) - 0.5) * h * 0.1; const p = k < 4 ? [[X + k * h * 0.22 + j(1), Y + j(2)], [X + k * h * 0.22 + j(3), Y + h * 0.5], [X + k * h * 0.22 + j(4), Y + h + j(5)]] : [[X - h * 0.2, Y + h * 0.82 + j(1)], [X + h * 0.33, Y + h * 0.5], [X + h * 0.9, Y + h * 0.14 + j(2)]]; s += line(p.map(([a, b]) => [a + 2.5, b + 2]), h * 0.13, i, M.woodDD, 0.9) + line(p, h * 0.1, i, M.scar); } return s; }
function cup(x, y, h) { const p = (a, b) => [x + a * h, y - b * h], d = soft([p(-0.42, 0.95), p(0.42, 0.95), p(0.38, 0.3), p(0.26, 0.02), p(-0.26, 0.02), p(-0.38, 0.3)], true, 0.5); return `<path d="M${p(0.36, 0.78)}q${r1(h * 0.42)},${r1(-h * 0.02)} ${r1(h * 0.02)},${r1(h * 0.46)}" fill="none" stroke="${M.ink}" stroke-width="${r1(h * 0.17)}"/><path d="M${p(0.36, 0.78)}q${r1(h * 0.42)},${r1(-h * 0.02)} ${r1(h * 0.02)},${r1(h * 0.46)}" fill="none" stroke="${M.bowl}" stroke-width="${r1(h * 0.08)}"/>` + fill(d, M.bowl) + clip(d, fill(poly([p(0.05, 1.1), p(0.6, 1.1), p(0.5, -0.1), p(0.12, -0.1)]), M.bowlD, 0.85) + fill(poly([p(-0.6, 0.62), p(0.6, 0.66), p(0.6, 0.52), p(-0.6, 0.48)]), M.stripe, 0.8)) + edge(d, Math.max(3, h * 0.07), 3) + fill(soft([p(-0.42, 0.95), p(0, 1.05), p(0.42, 0.95), p(0, 0.86)]), M.bowlD) + edge(soft([p(-0.42, 0.95), p(0, 1.05), p(0.42, 0.95), p(0, 0.86)]), Math.max(2.5, h * 0.055), 4); }
// the woven blanket he keeps here, thrown over the straw: box px, folds and stripes follow the fall
function blanket(q, sd = 1) { const [A, B, C, D] = q, m = (u, v) => [lerp(lerp(A[0], B[0], u), lerp(D[0], C[0], u), v) + Math.sin(v * 5 + u * 3) * 7, lerp(lerp(A[1], B[1], u), lerp(D[1], C[1], u), v) + Math.sin(u * 7 + sd) * 12 * (0.3 + v)], row = (v, r) => Array.from({ length: 9 }, (_, i) => m(r ? 1 - i / 8 : i / 8, v)), d = soft([...row(0), ...row(1, 1)], true, 0.8), band = (a, b, c, o = 1) => fill(soft([...row(a), ...row(b, 1)], true, 0.8), c, o); let f = ""; for (let i = 0; i < 17; i++) { const p = m((i + 0.4) / 17, 0.99); f += line([p, [p[0] + 3, p[1] + 13], [p[0] - 2 + 6 * hash(i), p[1] + 26]], 5, i, i % 2 ? M.stripe : M.b4); }
  return f + fill(d, M.b4) + clip(d, band(0.1, 0.17, M.stripe) + band(0.24, 0.4, M.b3) + band(0.29, 0.34, M.b4d) + band(0.5, 0.55, M.stripe) + band(0.68, 0.86, M.b3) + band(0.74, 0.79, M.b4d) + band(0.92, 0.96, M.stripe) + [0.22, 0.5, 0.76].map((u, i) => fill(soft([m(u, -0.1), m(u + 0.08, 0.3), m(u + 0.05, 0.7), m(u + 0.1, 1.1), m(u + 0.02, 1.1), m(u - 0.01, 0.6), m(u + 0.02, 0.25)]), M.b4d, 0.5, MUL)).join("")) + edge(d, 6, sd); }

const V = {};
// ================================================================ 13a
V.INSHUT = (t, o, B) => {
  const g = clamp(o.gap ?? 1), lamp = o.lamp ?? 1, x0 = B.door.x0, x1 = B.door.x1, y0 = B.door.y0, y1 = B.door.y1, e = x0 + 212 * g, fl = B.floor, DK = dusk(); let s = wall([-20, 64, 158, 250, 330, 402], -20, fl, { seed: 6, nails: [0.3], knots: [[1, 0.42, 1], [3, 0.7, 0.9]], cracks: [[158, 420, 900, 5]] }) + wall([996, 1050, 1110], -20, fl, { seed: 9 });
  s += K.planks(flat(-20, y0 - 60), [380, 470, 566, 668, 760, 850, 930, 1010], { seed: 12, w: 6, tones: [M.woodD, mix(M.woodD, M.woodDD, 0.5)], bright: 0.5 });
  // outside in the gap: burning sky, the black flat line of the land, red earth
  s += clip(R(x0 - 4, y0, e + 14, y1 + 6), fill(R(x0 - 10, y0, e + 30, y1 + 10), DK[0]) + fill(soft([[380, 700], [520, 676], [700, 700], [700, 1130], [380, 1130]], true, 0.4), DK[1]) + fill(soft([[380, 900], [500, 884], [700, 900], [700, 1130], [380, 1130]], true, 0.4), DK[2]) + K.treeline(1096, 26, 4, M.hillD, 370, 720) + fill(R(370, 1094, 720, 1700), M.earth) + fill(poly([[450, 1096], [474, 1096], [640, 1700], [380, 1700]]), M.path) + K.palm(556, 1098, 240, { seed: 4, t }));
  // the door from inside: long boards, two ledges and the slanting brace
  const D = K.hom([[e, y0 - 22 * g], [x1, y0], [x1, y1], [e, y1 + 26 * g]]); s += K.planks(D, [0, 0.17, 0.33, 0.51, 0.67, 0.84, 1], { seed: 15, w: 7, grain: 4, tones: [mix(M.wood, M.woodD, 0.35), mix(M.wood, M.woodD, 0.6), M.wood], knots: [[1, 0.3, 1], [4, 0.62, 0.9], [2, 0.86, 0.8]], rag: 6 });
  s += K.beam([D(0.03, 0.83), D(0.13, 0.86), D(0.95, 0.27), D(0.86, 0.23)].map((p, i, a) => a[[0, 3, 2, 1][i]]), { seed: 5, w: 7 }) + [0.14, 0.8].map((v) => K.beam([D(0.02, v), D(0.985, v), D(0.985, v + 0.08), D(0.02, v + 0.08)], { seed: v * 40, w: 7, grain: 4 }) + [0.08, 0.25, 0.42, 0.6, 0.76, 0.92].map((u) => { const p = D(u, v + 0.04); return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="7" fill="${M.ink}"/><circle cx="${r1(p[0] - 2)}" cy="${r1(p[1] - 2)}" r="3" fill="${M.ironL}"/>`; }).join("")).join("");
  s += fill(poly([D(0, 0), [e + 13 * g + 3, y0], [e + 13 * g + 3, y1], D(0, 1)]), mix(M.woodL, DK[2], 0.6 * g)) + edge(poly([D(0, 0), D(0, 1)], false), 8, 3) + edge(poly([D(1, 0), D(1, 1)], false), 7, 5);
  // iron box lock on the free edge, keyhole; ring to pull
  const lx = B.lock.x + 212 * g, ly = B.lock.y, bx = cut([[lx - 48, ly - 62], [lx + 62, ly - 60], [lx + 62, ly + 62], [lx - 48, ly + 60]], 3, 2, 50); s += fill(poly([[lx - 40, ly + 60], [lx + 62, ly + 62], [lx + 72, ly + 78], [lx - 30, ly + 76]]), M.ink, 0.4) + fill(bx, M.iron) + clip(bx, fill(poly([[lx - 50, ly - 64], [lx + 66, ly - 64], [lx + 66, ly - 46], [lx - 50, ly - 42]]), M.ironL) + fill(poly([[lx - 50, ly + 40], [lx + 66, ly + 44], [lx + 66, ly + 70], [lx - 50, ly + 70]]), M.ironD)) + edge(bx, 7, 2) + [[-34, -46], [48, -46], [-34, 46], [48, 46]].map(([a, b]) => `<circle cx="${r1(lx + a)}" cy="${ly + b}" r="6" fill="${M.ink}"/>`).join("") + fill(soft([[lx + 8, ly - 26], [lx + 22, ly - 12], [lx + 13, ly + 2], [lx + 20, ly + 28], [lx - 4, ly + 28], [lx + 3, ly + 2], [lx - 6, ly - 12]], true, 0.7), M.gap);
  // jambs + lintel
  s += K.planks(flat(-20, fl + 14), [344, 402], { seed: 22, w: 8, grain: 4, tones: [mix(M.wood, M.woodD, 0.2)] }) + edge(poly([[402, -20], [402, fl + 12]], false), 8, 2) + edge(poly([[344, -20], [344, fl + 12]], false), 6, 3) + K.planks(flat(-20, fl + 10), [998, 1052], { seed: 23, w: 8, grain: 3 }) + edge(poly([[998, -20], [998, fl + 10]], false), 7, 2) + K.beam([[330, y0 - 78], [1070, y0 - 84], [1070, y0 - 2], [330, y0 + 4]], { seed: 8, w: 8, grain: 4 }) + fill(R(402, y0 - 2, 998, y0 + 24), M.ink, 0.5);
  s += shadeP([[-20, -20], [1100, -20], [1100, 360], [700, 420], [300, 620], [-20, 800]], 0.5) + shadeP([[760, 500], [1100, 360], [1100, 1700], [900, 1720]], 0.35);
  s += harness(110, 560, 0.8);
  // floor, straw
  s += fill(poly([[-20, fl - 14], [402, fl - 2], [1000, fl - 10], [1100, fl - 6], [1100, 1940], [-20, 1940]]), M.strawDD) + K.straw([-40, fl - 20, 1120, 1930], 210, { seed: 9, len: 96, w: 7, an: 0.6, even: true, cols: [M.strawD, M.strawDD, M.straw, M.strawD, M.strawDD] }) + G(lamp, pool(B.lantern.x, B.lantern.y + 90, 620, 210, 1.3, 3)) + G(lamp, pool(B.lantern.x, B.lantern.y - 160, 520, 780, 1, 7));
  s += K.heap([[-30, 1340], [80, 1270], [220, 1300], [330, 1420], [420, 1600]], 1830, { seed: 8, len: 84, n: 110, sw: 6 });
  const strip = g > 0.01 ? fill(poly([[402, y1 + 20], [e, y1 + 26], [lerp(402, 560, g) - 160, 1940], [120 - 90 * g, 1940]]), DK[2], 0.34, SCR) + fill(soft([[402, 1650], [lerp(402, 450, g), 1700], [lerp(210, 330, g), 1440], [lerp(228, 304, g), 1060], [lerp(236, 292, g), 960], [lerp(226, 170, g), 950], [lerp(200, 140, g), 1200], [lerp(190, 120, g), 1500]], true, 0.5), DK[2], 0.22, SCR) : "";
  return { back: s, front: K.straw([-20, 1780, 700, 1930], 60, { seed: 33, len: 110, w: 7, an: 0.7 }) + K.straw([60, 1640, 380, 1740], 26, { seed: 35, len: 90, w: 6, an: 0.8 }), light: strip, a: { edge: { x: r1(e), y: 1090 }, lock: { x: r1(lx), y: ly } } };
};
// ================================================================ 13b
V.NECK = (t, o) => {
  const lamp = o.lamp ?? 1; let s = wall([-40, 150, 336, 540, 730, 910, 1110], -20, 1940, { seed: 31, w: 9, grain: 4, long: 5, knots: [[0, 0.33, 0.8], [4, 0.62, 0.8], [5, 0.16, 0.7]], cracks: [[910, 520, 1060, 9]] }) + K.beam([[-20, 96], [1100, 78], [1100, 190], [-20, 214]], { seed: 6, w: 9, col: mix(M.wood, M.woodD, 0.5) });
  s += K.planks(flat(-20, 1940), [908, 1050], { seed: 17, w: 9, grain: 5, tones: [M.wood], knots: [[0, 0.44, 0.7]] }) + edge(poly([[908, -20], [908, 1940]], false), 9, 1) + edge(poly([[1050, -20], [1050, 1940]], false), 8, 2) + harness(130, 560, 1.7) + tally(934, 1080, 50, 9, 4);
  s += shadeP([[-20, -20], [1100, -20], [1100, 520], [820, 640], [300, 560], [-20, 760]], 0.6) + K.heap([[-30, 1560], [180, 1500], [420, 1590], [700, 1600], [920, 1500], [1110, 1540]], 1940, { seed: 12, len: 120, n: 100, sw: 9 }) + G(lamp, pool(540, 1640, 760, 760, 1.2, 3) + pool(540, 1760, 700, 260, 1, 5));
  return { back: s, front: "", light: "", a: {} };
};
// ================================================================ 14, 17-19
V.STRAW = (t, o, B) => {
  const lamp = o.lamp ?? 1, L = B.lantern; let s = wall([-30, 92, 214, 322, 446, 560, 672, 800, 908, 1010, 1110], -20, 1500, { seed: 41, nails: [0.21], knots: [[1, 0.2, 1], [5, 0.66, 1], [8, 0.34, 1], [3, 0.5, 0.8]], cracks: [[446, 250, 520, 7], [908, 300, 860, 8], [92, 180, 470, 7], [672, 60, 200, 5]] });
  s += K.beam([[-20, 150], [1100, 128], [1100, 214], [-20, 240]], { seed: 6, w: 8, grain: 4 }) + K.beam([[540, 186], [596, 186], [500, 620], [452, 600]].map((p, i, a) => a[[0, 1, 2, 3][i]]), { seed: 9, w: 7, amp: 2 }) + shadeP([[-20, -20], [1100, -20], [1100, 330], [800, 470], [420, 440], [-20, 560]], 0.5);
  // his shelf between them: the carved family, a cup, a feather; the Fridays under it
  const y = 720; s += tally(436, 792, 38, 23, 3) + fill(poly([[424, y + 26], [650, y + 24], [636, y + 48], [436, y + 50]]), M.ink, 0.45) + K.horse(462, y, 70, { dir: 1 }) + K.horse(538, y, 48, { dir: 1, col: M.scarL }) + cup(610, y, 50) + K.beam([[414, y], [662, y - 3], [662, y + 25], [414, y + 28]], { seed: 4, w: 6, grain: 2 });
  s += `<path d="M590,${y - 42}q14,-60 48,-92q4,44 -40,94z" fill="${M.wool}" stroke="${M.ink}" stroke-width="4"/><path d="M593,${y - 44}q18,-44 42,-84" stroke="${M.woolDD}" stroke-width="3" fill="none"/>`;
  s += harness(1000, 470, 1.05);
  s += G(lamp, pool(L.x, 1180, 720, 760, 1.25, 11));
  // the heap they lean on, the blanket over it, the floor
  s += K.heap([[-30, 1040], [90, 1000], [230, 1060], [400, 1130], [560, 1160], [720, 1090], [880, 1010], [1000, 990], [1110, 1040]], 1560, { seed: 18, len: 92, n: 190, sw: 6, loose: 22 }) + blanket([[860, 1050], [1100, 1000], [1120, 1330], [890, 1400]], 3) + shadeP([[-20, 1360], [260, 1400], [560, 1330], [900, 1400], [1100, 1340], [1100, 1560], [-20, 1560]], 0.35);
  s += fill(poly([[-20, 1500], [300, 1520], [700, 1512], [1100, 1504], [1100, 1940], [-20, 1940]]), M.strawDD) + K.straw([-40, 1490, 1120, 1930], 230, { seed: 9, len: 100, w: 7, an: 0.6, even: true, cols: [M.strawD, M.strawDD, M.straw, M.strawD, M.straw] }) + G(lamp, pool(L.x, L.y + 90, 660, 210, 1.7, 21) + pool(L.x, L.y + 86, 330, 110, 1.3, 25));
  s += K.horse(860, 1772, 84, { dir: -1 }) + K.hoop(150, 1790, 78, { sq: 0.3 });
  return { back: s, front: K.straw([60, 1640, 1020, 1760], 46, { seed: 33, len: 110, w: 7, an: 0.7, even: true }) + K.straw([-20, 1800, 1100, 1930], 50, { seed: 37, len: 130, w: 9, an: 0.6, even: true, cols: [M.strawDD, M.strawD, M.strawDD] }), light: "", a: { shelf: { x: 538, y }, tally: { x: 520, y: 820 }, blanket: { x: 980, y: 1120 }, peg: { x: 1000, y: 470 } } };
};
// ================================================================ 14b
V.PALMS = (t, o, B) => {
  const lamp = o.lamp ?? 1, L = B.lantern; let s = wall([-40, 170, 400, 620, 850, 1110], -20, 1000, { seed: 51, w: 9, grain: 4, cracks: [[850, 120, 640, 10]], knots: [[1, 0.4, 0.8], [3, 0.7, 0.8]] }) + shadeP([[-20, -20], [1100, -20], [1100, 560], [600, 520], [-20, 700]], 0.6);
  s += K.heap([[-30, 860], [200, 800], [450, 880], [700, 860], [900, 780], [1110, 830]], 1940, { seed: 22, len: 150, n: 190, sw: 10, loose: 20 }) + shadeP([[560, 820], [1100, 760], [1100, 1940], [700, 1940], [900, 1400]], 0.45) + shadeP([[-20, 1700], [500, 1800], [1100, 1700], [1100, 1940], [-20, 1940]], 0.3) + G(lamp, pool(L.x + 80, L.y - 300, 820, 860, 1.3, 5) + pool(L.x, L.y + 120, 620, 260, 1.4, 9));
  return { back: s, front: K.straw([-20, 1760, 1100, 1940], 34, { seed: 37, len: 190, w: 13, an: 0.6, even: true }), light: "", a: {} };
};
// ================================================================ 15a
V.LAMPL = (t, o, B) => {
  const lamp = o.lamp ?? 0.55, L = B.lantern, by = L.y + 330; let s = wall([-40, 130, 330, 500, 700, 880, 1110], -20, 1180, { seed: 61, w: 8, grain: 4, cracks: [[330, 420, 900, 9], [880, 180, 560, 7]], knots: [[2, 0.42, 0.8], [4, 0.75, 0.8]] }) + shadeP([[-20, -20], [1100, -20], [1100, 640], [760, 520], [320, 540], [-20, 700]], 0.6) + tally(560, 560, 64, 14, 5);
  s += K.heap([[-30, 1100], [180, 1010], [400, 1090], [640, 1110], [860, 1020], [1110, 1080]], 1940, { seed: 24, len: 130, n: 170, sw: 9, loose: 18 }) + blanket([[-60, 1120], [230, 1090], [250, 1390], [-60, 1440]], 5);
  s += fill(poly([[-20, 1390], [420, 1420], [1100, 1380], [1100, 1940], [-20, 1940]]), M.strawDD) + K.straw([-60, 1370, 1120, 1930], 190, { seed: 9, len: 150, w: 10, an: 0.6, even: true, cols: [M.strawD, M.strawDD, M.straw, M.strawD] }) + G(lamp * 1.2, pool(L.x, L.y - 60, 640, 720, 1.4, 5) + pool(L.x, by, 720, 230, 1.8, 9) + pool(L.x, by, 380, 130, 1.4, 13)) + cup(930, 1560, 120) + K.horse(180, 1660, 130, { dir: 1 });
  return { back: s, front: K.straw([240, by - 10, 850, by + 110], 44, { seed: 33, len: 150, w: 10, an: 0.7 }) + K.straw([-20, 1780, 1100, 1940], 26, { seed: 37, len: 190, w: 13, an: 0.6, even: true, cols: [M.strawDD, M.strawD] }), light: "", a: { feetN: { x: 250, y: 1330 }, feetB: { x: 830, y: 1340 } } };
};
// ================================================================ 15c, 16
V.MOONF = (t, o) => {
  const lamp = o.lamp ?? 1, u = clamp(o.moon ?? 0), sx = lerp(1050, 392, u), sw = lerp(46, 84, u), col = mix(M.moonDisc, E.moonRim, 0.55), P = (k) => { const w = sw * k; return [[sx + 150 - w, -30], [sx + 150 + w, -30], [sx + 96 + w, 420], [sx + 40 + w * 1.05, 900], [sx + w, 1240], [sx - 60 + w, 1950], [sx - 60 - w, 1950], [sx - w * 0.95, 1240], [sx + 38 - w, 900], [sx + 98 - w * 0.94, 420]]; };
  let s = K.planks(flat(-20, 1940), [-50, 130, 322, 520, 706, 900, 1110], { seed: 71, w: 9, grain: 5, long: 5, tones: [mix(M.wood, M.woodD, 0.35), mix(M.wood, M.woodD, 0.15), mix(M.wood, M.woodD, 0.5)], bright: 0.7, nails: [0.11], knots: [[1, 0.32, 0.8], [4, 0.24, 0.9], [3, 0.72, 0.7], [5, 0.56, 0.8]] }) + tally(934, 1240, 46, 8, 7);
  s += G(lamp, pool(620, 1050, 780, 900, 1.35, 5)) + shadeP([[-20, -20], [1100, -20], [1100, 170], [600, 120], [-20, 260]], 0.5) + (u > 0.002 || o.moon === 0 ? fill(poly(P(1.35)), col, 0.12, SCR) + fill(poly(P(1)), col, 0.34, SCR) : "");
  s += K.heap([[-30, 1640], [200, 1590], [420, 1680], [700, 1690], [900, 1600], [1110, 1640]], 1940, { seed: 26, len: 120, n: 90, sw: 9 });
  return { back: s, front: K.straw([-20, 1730, 1100, 1930], 30, { seed: 33, len: 150, w: 10, an: 0.7, even: true }), light: fill(poly(P(0.94)), col, 0.2, SCR), a: { strip: { x: r1(sx), w: r1(sw * 2) }, handB: { x: 800, y: 1650 } } };
};
// ================================================================ 20a
const SLITS = [[190, 40], [452, 30], [668, 46], [905, 34]];
V.SLIT = (t, o) => {
  const a = clamp(o.stripes ?? 1), lamp = o.lamp ?? 0.7, col = mix(M.moonDisc, E.moonRim, 0.6); let s = wall([-40, 120, 288, 470, 640, 818, 984, 1110], -20, 1940, { seed: 81, w: 8, grain: 4, long: 5, knots: [[1, 0.3, 0.8], [4, 0.22, 0.8], [5, 0.7, 0.8]], cracks: [[120, 150, 1080, 10], [470, 40, 760, 9], [640, 300, 640, 6], [818, 90, 560, 10]] });
  s += K.beam([[-20, 130], [1100, 116], [1100, 220], [-20, 240]], { seed: 6, w: 9, col: mix(M.wood, M.woodD, 0.5) });
  // the gap towards the house: one board is loose
  s += fill(poly([[984, 300], [1030, 296], [1020, 1000], [1006, 1500], [984, 1500]]), M.night2) + fill(poly([[992, 300], [1010, 298], [1004, 900], [998, 1500], [990, 1500]]), col, 0.8) + edge(poly([[1030, 296], [1020, 1000], [1006, 1500]], false), 8, 3) + edge(poly([[984, 300], [984, 1500]], false), 8, 5);
  s += shadeP([[-20, -20], [1100, -20], [960, 420], [600, 500], [-20, 560]], 0.45) + G(lamp, pool(540, 1720, 820, 720, 1.2, 5)) + K.heap([[-30, 1500], [200, 1450], [500, 1560], [800, 1480], [1110, 1520]], 1940, { seed: 28, len: 120, n: 90, sw: 9 });
  const st = SLITS.map(([x, w], i) => { const q = (k) => poly([[x + 230 - w * k, 420], [x + 230 + w * k * 0.9, 410], [x + 120 + w * k, 860], [x + 10 + w * k * 1.1, 1320], [x - 70 + w * k, 1700], [x - 70 - w * k, 1700], [x + 6 - w * k, 1320], [x + 116 - w * k * 1.05, 860]]); return fill(q(1.4), col, 0.1 * a, SCR) + fill(q(0.92), col, 0.22 * a, SCR); }).join("");
  return { back: s, front: "", light: st, a: { crack: { x: 1004, y: 860 } } };
};
// ================================================================ 20b
V.PEEK = (t, o, B) => {
  const g = B.gap, lit = clamp(o.lit ?? 1), px = 275, H = (mx, my) => [385 + (mx - 4.1) * px, 1190 - (my - 0.95) * px]; let b = K.sky(1300, { stars: 60, t }) + K.moon(720, 210, 70) + K.clouds([[420, 240, 260, 30]], M.cloud, 0.6, 3);
  b += K.earth([[180, 1440], [900, 1440], [900, 1940], [180, 1940]], { seed: 9, hard: true, n: 9, cracks: 7 }) + K.house(H, { px, seed: 8, lit, behindBars: o.behindBars ?? "", noDoor: true, noWin2: true, x1: 6.6, bare: [[3.78, 0.42, 0.26], [5.62, 1.72, 0.2]] });
  b += G(lit, fill(poly([[400, 1452], [700, 1452], [860, 1660], [640, 1700], [330, 1690], [200, 1640]]), M.lampG, 0.34, SCR) + fill(poly([[440, 1470], [660, 1470], [740, 1600], [360, 1604]]), M.lampGL, 0.22, SCR) + [0.2, 0.4, 0.6, 0.8].map((u) => fill(poly([[lerp(400, 700, u) - 5, 1452], [lerp(400, 700, u) + 5, 1452], [lerp(260, 840, u) + 9, 1690], [lerp(260, 840, u) - 9, 1690]]), M.earthD, 0.6)).join("") + fill(soft([[350, 880], [550, 850], [750, 880], [770, 1200], [560, 1250], [330, 1210]]), M.lampG, 0.14, SCR));
  b += K.bucket(770, 1500, 110) + K.tuft(300, 1480, 90, { seed: 3, t }) + K.hoop(420, 1580, 60, { sq: 0.3 }) + K.tuft(800, 1700, 130, { seed: 7, t });
  // two black boards, uneven edges; the cold light only touches their rims
  const L = [[g.x0 - 6, -20], [g.x0 + 10, 240], [g.x0 - 8, 520], [g.x0 + 6, 820], [g.x0 + 18, 980], [g.x0 - 4, 1200], [g.x0 + 4, 1560], [g.x0 - 14, 1940]], Q = [[g.x1 + 8, -20], [g.x1 - 8, 300], [g.x1 + 6, 640], [g.x1 - 14, 900], [g.x1 + 4, 1160], [g.x1 - 6, 1480], [g.x1 + 12, 1940]], bd = mix(M.gap, M.woodDD, 0.35), ld = soft([...L, [-40, 1940], [-40, -20]], true, 0.35), rd = soft([...Q, [1120, 1940], [1120, -20]], true, 0.35);
  const f = fill(ld, bd) + fill(rd, bd) + clip(ld, [40, 96, 150, 196].map((x, i) => line([[x, 100 + i * 160], [x + 8, 700], [x - 6, 1300 + i * 120]], 6, i, M.woodDD)).join("") + K.knot(128, 1130, 46, 84, 3, M.gap, 1)) + clip(rd, [900, 960, 1030].map((x, i) => line([[x, 60 + i * 200], [x - 8, 800], [x + 5, 1500 + i * 90]], 6, i, M.woodDD)).join("") + K.knot(970, 620, 50, 90, 5, M.gap, 1)) + line(L.map((p) => [p[0] - 5, p[1]]), 9, 3, mix(M.violet, M.woodL, 0.3), 0.9) + line(Q.map((p) => [p[0] + 5, p[1]]), 11, 4, mix(M.lampG, M.woodL, 0.4), 0.75);
  return { back: b, front: f, light: "", a: {} };
};

export const BARN_VIEWS = Object.keys(V);
export function barn(view, t = 0, o = {}) {
  const f = V[view]; if (!f) throw new Error(`barn: no view "${view}" (have ${BARN_VIEWS.join(", ")})`);
  const B = BP.VIEWS[view], q = f(t, o, B), a = q.a ?? {};
  return { back: q.back, mid: q.mid ?? "", front: q.front ?? "", light: q.light ?? "", at: (n) => { const v = a[n] ?? B[n]; if (v === undefined) throw new Error(`barn ${view}: no anchor "${n}" (have ${Object.keys({ ...B, ...a }).join(", ")})`); return v; } };
}
