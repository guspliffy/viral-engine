// Lock it twice (Lobizón redo): INSIDE THE BARN BY NIGHT + the bare feet. I, 25 Dec 2026. Parts: legend-lb-farm2.mjs (K), the marks of legend-lb-farm.mjs, the box lock of legend-l2-lock.mjs.
// ============================== USAGE (scene writers need ONLY this) ==============================
//   import { inn, inMood, glow, bareFeet } from "./legend-l2-in.mjs";
//   LB.resetIds(); inMood(gold) FIRST (= LB.mood("cold", "lamp", gold): people and wood turn warm together with the light; MOON: LB.mood("night")), then
//   const S = inn(view, t, o)  -> { back, mid, front, light, at(name) }      svg strings, screen px, painted 60 px past the frame.  Order: S.back, (what is behind), S.mid, figures, S.front, S.light.
//   THERE IS NO LAMP IN HERE.  o.gold 0..1 = the light that comes in under the door (honest lantern or false morning), o.moon 0..1 (0.6) = cold lines through the cracks. Every state is smooth in both.
//   at(name) -> the anchor of L2.VIEWS[view] or one of the set's own.
// view     o (defaults)                         layers / extra anchors
//   TWINB   gold .8                              back = planks + heap behind his face, front = straw before his chest
//   FALLIN  gap 1, gold .5, bolts [0, 0], key null, jolt 0    back = the night yard only -> (wolf / white eye) -> mid = wall, jambs, THE DOOR, floor -> people -> front. gap 1 = the free edge stands 290 px open, 0 shut; do the ease yourself. at: edge { x, y } (Bruno's hands pull there), handle { x, y }, lock { x, y }, opening { x0, x1, y0, y1 } now
//   LOCKIN  gold 1, bolts [1, 1], key null | 0..2 turn, jolt 0, topple 0     topple 0..1: the lantern outside swings, rolls off to the right and goes out (gold then falls by itself; keep gold 1). at: hole, ring (grip of the key), bolt1, bolt2, glow { x, a } = where the light stands now
//           LOCKIN with topple: inMood(glow(topple)); GAPIN: inMood(gold * creep), so people and wood warm up with the light and nothing jumps
//           lan { x 610, a 1, tilt 0, w 1 } instead of topple: the lantern where YOU put it (19b: tips over, burns on, is dragged away)    GAPIN, HUDDLE: sway px = the light / the shadows on the wall swing sideways (it hangs)
//   GAPIN   gold 0, creep 0                      back (gap + floor) -> the claws -> mid (the door above the gap, hides where they come from) -> front (stalks over the claws) -> bareFeet -> light. creep 0..1 = the edge of the gold wanders from the gap to the toes (y 1480), stalk by stalk; gold = how strong. at: edge { y } of the light now
//   HUDDLE  gold 0                               back = wall, harness, heap, their three shadows thrown UP the wall -> people -> front (straw before their feet).  o.shadows false = none
//   CRACK   gold .5, line { x 640, y0 640, y1 1330 }     back -> his face -> front (the board nearest to us; broken out a hand wide at his mouth, at("hole") = its outline) -> light (faint blade of white from the crack to his eye; the line ON the face is his own, `beam`)
//   MOON    cloud 0..1 drift by itself with t     back only + front (black boards)
//   LASTK   gold 1, bolts [0, 1], key 1, jolt 0   gold 1 -> 0 = it goes out from below upward. back = planks, post, lock -> her hand, his face -> light (the dark that climbs)
//   bareFeet({ who "twin" | "mama" | "bruno" (only the boy is barefoot; Mama dark shoes, Bruno rope soles; shoe: false = bare), x, y, w, pull 0..1, toes 0..1, gold 0..1, t }) -> { svg, at: { toe } }     x, y, w = L2.VIEWS.GAPIN.feet; a PAIR, toes up (away from us), hem at the lower edge. pull = back toward us, toes = the big toe of the right foot feels
// Deterministic: hash seeds and t only.
import * as LB from "./legend-lb-look.mjs";
import * as L2 from "./legend-l2-plan.mjs";
import * as K from "./legend-lb-farm2.mjs";
import { harness, marks } from "./legend-lb-farm.mjs";
const { M, E, hash, lerp, clamp, mix } = LB;
const { cut, soft, poly, fill, line, edge, clip, MUL, SCR, r1 } = K;
const LK = await import("./legend-l2-lock.mjs").catch(() => null);
const R = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const flat = (y0, y1) => (x, v) => [x, lerp(y0, y1, v)];
const G = (a, s) => (a >= 0.995 ? s : a <= 0.004 ? "" : `<g opacity="${r1(clamp(a) * 100) / 100}">${s}</g>`);
export const inMood = (gold = 0) => LB.mood("cold", "lamp", clamp(gold) * 0.9);
// ---------------------------------------------------------------- light
const COLD = () => mix(M.moonDisc, E.moonRim, 0.6), NIGHT = () => mix("#1a1546", M.gap, 0.35);
// the sunrise tones from the far edge to the source: rose, orange, gold, pale gold
const SUN = () => [mix(E.morn, "#c8506a", 0.55), "#e07a3c", M.lampG, M.lampGL, E.flameL];
const shadeP = (pts, a, col = NIGHT()) => (a > 0.004 ? fill(soft(pts, true, 0.5), col, a, MUL) : "");
// gold that rises from the bottom edge: hand-cut steps, the brightest lowest. (yb = its foot, h = its height, cx = where it is highest)
function rise(yb, h, a, o = {}) {
  if (a <= 0.004) return ""; const C = SUN(), sd = o.seed ?? 1, cx = o.cx ?? 540, x0 = o.x0 ?? -60, x1 = o.x1 ?? 1140; let s = "";
  [1, 0.76, 0.54, 0.34, 0.17].forEach((k, j) => { const top = Array.from({ length: 8 }, (_, i) => { const x = lerp(x0, x1, i / 7), q = 1 - 0.26 * Math.pow(Math.abs(x - cx) / (x1 - x0) * 1.5, 2); return [x, yb - h * k * q + Math.min(120, h * k * 0.16) * (hash(sd + i * 3.1 + j * 11) - 0.5)]; }); s += fill(soft([...top, [x1 + 20, yb + 30], [x0 - 20, yb + 30]], true, 0.7), C[Math.min(4, j)], (0.13 + 0.035 * j) * a, SCR); });
  return s;
}
// soft slanting blades of moon from the cracks; list = [[x, half width]]
function moonBlades(list, a, y1 = 1950, sl = 300) { if (a <= 0.004) return ""; const c = COLD(); return list.map(([x, w], i) => { const q = (k) => poly([[x - w * k, -60], [x + w * k * 0.9, -60], [x - sl * 0.5 + w * k * 1.1, lerp(-60, y1, 0.52)], [x - sl + w * k * 1.3, y1], [x - sl - w * k * 1.2, y1], [x - sl * 0.5 - w * k, lerp(-60, y1, 0.48)]]); return fill(q(1.5), c, 0.07 * a, SCR) + fill(q(0.9), c, 0.13 * a, SCR); }).join(""); }
const veil = (a, y0) => (a > 0.004 ? fill(soft([[-80, y0], [300, y0 - 30], [760, y0 + 20], [1160, y0 - 40], [1160, 2010], [-80, 2010]], true, 0.6), "#7f78cc", 0.6 * a, MUL) : "");
function wall(us, y0, y1, o = {}) { const m = clamp(o.moon ?? 0.6); return K.planks(flat(y0, y1), us, { seed: 4, w: 6, grain: 3, tones: [mix(M.wood, M.woodD, 0.3), mix(M.wood, M.woodL, 0.12), mix(M.wood, M.woodD, 0.6), M.wood], bright: 0.7, ...o }) + (o.cracks ?? []).map(([x, a, b, w = 7], i) => line([[x, a], [x + 1.5, lerp(a, b, 0.3)], [x - 1, lerp(a, b, 0.7)], [x, b]], w * (0.6 + 0.4 * m), i + 3, COLD(), r1((0.35 + 0.6 * m) * 100) / 100)).join(""); }
const nails = (list, r = 7) => list.map(([x, y]) => fill(soft([[x - r, y], [x - r * 0.5, y - r * 0.9], [x + r * 0.6, y - r * 0.8], [x + r, y + r * 0.1], [x + r * 0.5, y + r * 0.9], [x - r * 0.6, y + r * 0.8]]), M.ink) + fill(soft([[x - r * 0.6, y - r * 0.2], [x, y - r * 0.65], [x + r * 0.4, y - r * 0.3], [x - r * 0.1, y]]), M.ironL)).join("");
// ---------------------------------------------------------------- the box lock (O's); a plain grey box until it is there
function lock(o) {
  if (LK?.boxLock) return LK.boxLock(o);
  const { x, y, w, h, side = 1, bolts = [0, 0], post, key = null } = o, m = o.persp ? (a, b) => o.persp(a - o.x, b - o.y, 0) : (a, b) => [a, b], q = (x0, y0, x1, y1) => poly([m(x0, y0), m(x1, y0), m(x1, y1), m(x0, y1)]), e = x + side * w / 2; let b = "";
  const by = [y - h * 0.23, y + h * 0.25]; by.forEach((Y, i) => { const X = lerp(e, (post ?? e + side * w * 0.2) + side * w * 0.18, bolts[i]); b += fill(q(Math.min(e, X), Y - h * 0.06, Math.max(e, X), Y + h * 0.06), M.ironL) + edge(q(Math.min(e, X), Y - h * 0.06, Math.max(e, X), Y + h * 0.06), w * 0.014 + 2, i); });
  const d = q(x - w / 2, y - h / 2, x + w / 2, y + h / 2), H = m(x, y), P = (a, c) => { const p = m(x + a * w, y + c * h); return p; };
  return { back: b, front: fill(d, M.iron) + edge(d, w * 0.016 + 3, 2) + fill(soft([P(-0.04, -0.07), P(0.04, -0.07), P(0.02, 0), P(0.045, 0.09), P(-0.045, 0.09), P(-0.02, 0)]), M.gap) + (key === null ? "" : fill(soft([P(-0.1, 0), P(0, -0.09), P(0.1, 0), P(0, 0.09)]), M.key) + edge(soft([P(-0.1, 0), P(0, -0.09), P(0.1, 0), P(0, 0.09)]), 5, 3)), at: { hole: H, ring: H, bolt1: m(e, by[0]), bolt2: m(e, by[1]) } };
}
const V = {};
// ================================================================ 6a: his face in the dark straw, honest lantern light from below
V.TWINB = (t, o) => {
  const g = clamp(o.gold ?? 0.8), mo = o.moon ?? 0.6; let s = wall([-60, 96, 262, 430, 610, 776, 948, 1140], -60, 1500, { seed: 31, w: 9, grain: 4, long: 5, moon: mo, knots: [[1, 0.36, 0.8], [5, 0.52, 0.8]], cracks: [[262, 380, 1010, 8], [948, 150, 820, 9]] });
  s += K.beam([[-60, 92], [1140, 70], [1140, 176], [-60, 204]], { seed: 6, w: 9, col: mix(M.wood, M.woodD, 0.4) }) + moonBlades([[1010, 60], [430, 40]], mo);
  s += shadeP([[-60, -60], [1140, -60], [1140, 560], [860, 470], [520, 600], [200, 500], [-60, 640]], 0.5 * (0.6 + 0.4 * g));
  // the light from below throws his head up the planks
  s += G(g, rise(1560, 1180, 0.95 * g, { seed: 5, cx: 470 }) + fill(soft([[300, 1240], [330, 800], [372, 470], [520, 300], [700, 290], [850, 440], [876, 760], [856, 1240]], true, 0.8), NIGHT(), 0.42 * g, MUL));
  s += K.heap([[-70, 1120], [90, 1010], [250, 1080], [400, 1210], [560, 1250], [720, 1200], [860, 1060], [1000, 1000], [1150, 1080]], 1990, { seed: 18, len: 132, n: 170, sw: 9, loose: 26 }) + veil(1 - g, 1000) + G(g, rise(1980, 760, 1.05 * g, { seed: 9, cx: 420 }));
  return { back: s, front: K.straw([-60, 1720, 1120, 1950], 52, { seed: 33, len: 190, w: 13, an: 0.7, even: true, cols: [M.strawD, M.straw, M.strawL, M.strawD] }), light: rise(1980, 420, 0.5 * g, { seed: 13, cx: 420 }) };
};
// ================================================================ 19a: the night yard in the door, the door comes shut
V.FALLIN = (t, o, B) => {
  const g = clamp(o.gap ?? 1), au = clamp(o.gold ?? 0.5), mo = o.moon ?? 0.6, { x0, x1, y0, y1 } = B.door, W = x1 - x0, fl = B.floor, DZ = 1250, vx = 540, vy = 1000, th = g * 62 * Math.PI / 180, z = Math.sin(th) * W, s1 = DZ / (DZ + z), ex = vx + (x1 - Math.cos(th) * W - vx) * s1, eY = (Y) => vy + (Y - vy) * s1, D = K.hom([[ex, eY(y0)], [x1, y0], [x1, y1], [ex, eY(y1)]]);
  // the yard: moon light on red earth, the white house far off, its door broken open
  let b = clip(R(x0 - 70, y0 - 30, x1 + 40, fl + 40), K.sky(1080, { stars: 34, t }) + K.moon(470, 420, 46) + K.clouds([[420, 560, 210, 30], [620, 690, 200, 22]], M.cloud, 0.7, 4) + K.treeline(1060, 30, 4, M.hillD, 200, 1000) + K.earth([[200, 1058], [1000, 1058], [1000, 1700], [200, 1700]], { seed: 9, hard: true, n: 9, cracks: 6 }));
  const px = 58, H = (mx, my) => [372 + (mx - 2) * px, 1112 - my * px]; b += clip(R(x0 - 70, y0, x1 + 40, fl), fill(poly([[340, 1112], [430, 1112], [520, 1500], [300, 1500]]), M.lampG, 0.22, SCR) + K.house(H, { px, seed: 8, lit: 1, noDoor: true, bare: [] }) + doorBroken(H, px));
  // wall round the door, jambs, lintel: all of it hides who stands outside
  let s = wall([-60, 40, 146, 236, x0 - 58], -60, fl, { seed: 6, moon: mo, nails: [0.3], knots: [[1, 0.42, 1]], cracks: [[146, 420, 980, 6]] }) + wall([x1 + 52, x1 + 108, 1140], -60, fl, { seed: 9, moon: mo }) + K.planks(flat(-60, y0 - 60), [x0 - 80, 340, 436, 540, 632, 730, 826, 920, 1010], { seed: 12, w: 6, tones: [mix(M.wood, M.woodD, 0.5), mix(M.wood, M.woodD, 0.75)], bright: 0.5 });
  s += doorInner(D, W, { seed: 15, w: 7, a: mo });
  // the lock rides on the free edge
  const lu = (B.lock.x - x0) / W, lv = (B.lock.y - y0) / (y1 - y0), uw = B.lock.w / W, vh = B.lock.h / (y1 - y0), L = lock({ x: B.lock.x, y: B.lock.y, w: B.lock.w, h: B.lock.h, side: -1, bolts: o.bolts ?? [0, 0], post: x0 - 4, key: o.key ?? null, jolt: o.jolt ?? 0, staple: false, lamp: au * 0.5, persp: (dx, dy, dz) => { const q = x1 - B.lock.x - dx, c = Math.cos(th), n = Math.sin(th), X = x1 - c * q - n * dz + 0.2 * dz * c, Yy = B.lock.y + dy - 0.13 * dz, Z = n * q - c * dz, k = DZ / (DZ + Z); return [vx + (X - vx) * k, vy + (Yy - vy) * k]; } }); s += L.back + L.front;
  s += edge(poly([D(0, 0), D(0, 1)], false), 9, 3) + line([D(0.012, 0.02), D(0.014, 0.3), D(0.01, 0.7), D(0.012, 0.98)], 7 * (0.4 + g), 5, mix(E.moonRim, M.woodL, 0.4), 0.8 * g);
  s += shadeP([D(0.3, 0), D(1, 0), D(1, 1), D(0.62, 1), D(0.7, 0.5)], 0.22 * g);
  s += K.planks(flat(-60, fl + 14), [x0 - 60, x0], { seed: 22, w: 8, grain: 4, tones: [M.wood] }) + edge(poly([[x0, -60], [x0, fl + 12]], false), 8, 2) + edge(poly([[x0 - 60, -60], [x0 - 60, fl + 12]], false), 6, 3) + (LK?.staple ? LK.staple({ x: B.lock.x, y: B.lock.y, w: B.lock.w, h: B.lock.h, side: -1, post: x0 - 4 }) : "") + K.planks(flat(-60, fl + 10), [x1, x1 + 56], { seed: 23, w: 8, grain: 3, tones: [mix(M.wood, M.woodD, 0.3)] }) + edge(poly([[x1, -60], [x1, fl + 10]], false), 7, 2) + K.beam([[x0 - 76, y0 - 80], [x1 + 74, y0 - 86], [x1 + 74, y0 - 2], [x0 - 76, y0 + 4]], { seed: 8, w: 8, grain: 4 });
  s += line([[x0 - 4, y0 + 20], [x0 - 5, 700], [x0 - 3, 1200], [x0 - 4, y1]], 9, 4, COLD(), 0.7 * g) + shadeP([[-60, -60], [1140, -60], [1140, 330], [700, 300], [250, 420], [-60, 620]], 0.4) + harness(96, 620, 0.8) + moonBlades([[330, 34], [1010, 40]], mo * 0.8);
  // threshold gap, floor, straw; the night falls in over the floor
  s += fill(R(x0, y1 - 4, x1, fl + 10), mix(M.gap, M.night2, 0.5)) + G(au, fill(R(x0, y1 - 2, x1, fl + 8), M.lampG) + fill(cut([[x0 + 60, y1 + 8], [x1 - 50, y1 + 6], [x1 - 90, fl], [x0 + 100, fl + 2]], 4, 3), M.lampGL)) + edge(poly([D(0, 1), D(1, 1)], false), 8, 6);
  s += fill(poly([[-60, fl - 14], [x0, fl - 2], [x1, fl - 4], [1140, fl - 10], [1140, 1990], [-60, 1990]]), M.strawDD) + K.straw([-60, fl - 16, 1130, 1960], 230, { seed: 9, len: 100, w: 7, an: 0.6, even: true, cols: [M.strawD, M.strawDD, M.straw, M.strawD, M.straw] });
  s += g > 0.004 ? fill(soft([[x0, fl], [Math.max(x0 + 6, ex), fl - 2], [lerp(x0 + 20, 640, g), 1980], [lerp(x0 - 20, 120, g), 1980]], true, 0.25), COLD(), 0.2 * Math.min(1, g * 3), SCR) : "";
  s += G(au, fan(x0 + 20, x1 - 20, fl - 4, 1960, { a: 0.75 * au, spread: 0.3, seed: 3 })) + K.heap([[520, 1960], [610, 1790], [730, 1600], [850, 1530], [950, 1540], [1050, 1440], [1150, 1450]], 1990, { seed: 8, len: 96, n: 90, sw: 7, loose: 16 }) + K.heap([[-70, 1520], [50, 1470], [160, 1560], [240, 1700], [330, 1960]], 1990, { seed: 11, len: 90, n: 50, sw: 6 }) + veil(0.8 * (1 - au * 0.5), 1500);
  return { back: b, mid: s, front: K.straw([-40, 1790, 1120, 1960], 54, { seed: 33, len: 130, w: 9, an: 0.7, even: true }), light: g > 0 ? shadeP([[-60, 1500], [1140, 1500], [1140, 1990], [-60, 1990]], 0.001) : "", a: { edge: { x: r1(ex), y: 1010 }, handle: { x: r1(D(0.13, 0.62)[0]), y: r1(D(0.13, 0.62)[1]) }, lock: { x: r1(D(lu, lv)[0]), y: r1(D(lu, lv)[1]), w: r1((D(lu + uw / 2, lv)[0] - D(lu - uw / 2, lv)[0])), h: r1(B.lock.h) }, hole: L.at.hole, opening: { x0, x1: r1(ex), y0, y1 } } };
};
// the wing from inside in the map D(u 0 free edge .. 1 hinge, v): long boards, brace, two ledges, THE THREE MARKS over all of it
function doorInner(D, W, o = {}) {
  let s = K.planks(D, [0, 0.17, 0.33, 0.51, 0.67, 0.84, 1], { seed: o.seed ?? 15, w: o.w ?? 7, grain: 4, tones: [M.wood, mix(M.wood, M.woodD, 0.35), mix(M.wood, M.woodL, 0.2)], knots: [[1, 0.3, 1], [4, 0.62, 0.9], [2, 0.86, 0.8]], rag: 6 });
  s += K.beam([D(0.13, 0.86), D(0.03, 0.83), D(0.86, 0.23), D(0.95, 0.27)], { seed: 5, w: o.w ?? 7, col: mix(M.wood, M.woodL, 0.15) }) + [0.13, 0.8].map((v) => K.beam([D(0.02, v), D(0.985, v), D(0.985, v + 0.08), D(0.02, v + 0.08)], { seed: v * 40, w: o.w ?? 7, grain: 4, col: mix(M.wood, M.woodL, 0.2) }) + nails([0.08, 0.25, 0.42, 0.6, 0.76, 0.92].map((u) => D(u, v + 0.04)), 7)).join("");
  return s + marks(D, W, { w: 6, sp: W / 420 });
}
// the house door as the wolf left it: gold hole, split frame, a plank hanging
function doorBroken(H, px, lit = 1) {
  const q = (...p) => poly(p.map((a) => H(...a))), w = Math.max(2, px * 0.035);
  return fill(q([1.16, 0], [1.0, 0.7], [1.2, 1.2], [0.98, 1.9], [1.36, 2.1], [1.44, 2.62], [1.9, 2.3], [2.3, 2.66], [2.56, 2.2], [3.02, 2.1], [2.8, 1.5], [3.04, 0.9], [2.88, 0]), M.wallDD) + edge(q([1.16, 0], [1.0, 0.7], [1.2, 1.2], [0.98, 1.9], [1.36, 2.1], [1.44, 2.62], [1.9, 2.3], [2.3, 2.66], [2.56, 2.2], [3.02, 2.1], [2.8, 1.5], [3.04, 0.9], [2.88, 0]), w, 3) + fill(q([1.4, 0], [1.3, 0.8], [1.46, 1.3], [1.34, 1.8], [1.66, 2.14], [2.1, 1.98], [2.5, 2.1], [2.62, 1.5], [2.74, 0.9], [2.6, 0]), mix(M.gap, M.lampG, lit)) + fill(q([1.66, 0], [1.6, 1.1], [1.76, 1.74], [2.2, 1.7], [2.42, 1.1], [2.36, 0]), mix(M.gap, M.lampGL, lit * lit))
    + [[[1.08, 0], [0.8, 1.5], [1.0, 1.56], [1.3, 0]], [[1.3, 2.5], [1.5, 1.55], [1.7, 1.62], [1.56, 2.56]], [[2.72, 0], [3.2, 1.36], [3.36, 1.26], [2.98, 0]], [[1.9, 2.5], [2.86, 1.7], [2.98, 1.88], [2.06, 2.7]]].map((p, i) => fill(q(...p), i % 2 ? M.door : M.doorD) + edge(q(...p), w, i)).join("") + [[[3.2, 0.0], [4.3, 0.26], [4.34, 0.08], [3.3, -0.16]], [[-0.1, -0.04], [0.76, 0.26], [0.84, 0.1], [0.04, -0.2]]].map((p, i) => fill(q(...p), M.doorD) + edge(q(...p), w, i + 5)).join("");
}
// gold that lies low on a floor: a fan from the gap toward us, hand-cut steps, a little irregular
function fan(x0, x1, y0, y1, o = {}) {
  const C = SUN(), sd = o.seed ?? 1, sp = o.spread ?? 0.35, a = o.a ?? 1, sk = o.skew ?? 0; let s = "";
  [1, 0.8, 0.6, 0.4, 0.2].forEach((k, j) => { const Y = lerp(y0, y1, k), wx = (y1 - y0) * k * sp, m = 6, bot = Array.from({ length: m + 1 }, (_, i) => { const u = 1 - i / m; return [lerp(x0 - wx, x1 + wx, u) + sk * k, Y - (y1 - y0) * k * (0.02 + 0.13 * hash(sd + i * 2.7 + j * 7) + 0.22 * Math.pow(Math.abs(u - 0.5) * 2, 2))]; }); s += fill(soft([[x0, y0], [x1, y0], ...bot], true, 0.45), C[j], (0.2 + 0.03 * j) * a, SCR); });
  return s;
}
// ================================================================ the door near, for LOCKIN and LASTK
function gapLight(x0, x1, y0, y1, a, cx, sq = 1) {      // what stands in the gap: night, or the lantern close behind it
  const h = y1 - y0, C = SUN(), band = (k, wd, sd) => { const N = 9, top = Array.from({ length: N }, (_, i) => { const x = lerp(x0 - 20, x1 + 20, i / (N - 1)), q = Math.exp(-Math.pow((x - cx) / (wd * sq), 2)); return [x, y1 + 12 - h * k * (0.16 + 0.84 * q) * (0.95 + 0.1 * hash(sd + i))]; }); return soft([...top, [x1 + 20, y1 + 30], [x0 - 20, y1 + 30]], true, 0.8); };
  return fill(R(x0, y0, x1, y1), mix(M.gap, "#2a2466", 0.45)) + fill(cut([[x0, y1 - h * 0.42], [x1, y1 - h * 0.36], [x1, y1], [x0, y1]], 3, 4, 90), mix(M.gap, M.earthD, 0.55)) + (a > 0.004 ? clip(R(x0, y0, x1, y1), G(a, fill(R(x0, y0, x1, y1), mix(C[0], C[1], 0.6), sq < 1 ? r1(clamp(sq * sq) * 100) / 100 : 1) + fill(band(1.25, 760, 1), mix(C[1], C[2], 0.6)) + fill(band(1.05, 600, 2), mix(C[2], C[3], 0.45)) + fill(band(0.86, 460, 3), C[3]) + fill(band(0.64, 330, 4), mix(C[3], C[4], 0.55)) + fill(band(0.42, 220, 5), C[4]))) : "");
}
function toppled(u, x) {      // where the light stands and how strong, while the lantern swings, falls, rolls and dies
  const sw = 110 * Math.sin(u * 26) * ss(0, 0.06, u) * (1 - ss(0.3, 0.42, u)), ro = ss(0.36, 0.86, u), a = (1 - 0.28 * Math.sin(Math.PI * ss(0.3, 0.46, u))) * (1 - 0.45 * ss(0.44, 0.72, u)) * (1 - ss(0.74, 0.97, u)) + 0.22 * Math.exp(-Math.pow((u - 0.84) / 0.03, 2)) * (1 - ss(0.9, 1, u)); return { x: x + sw + 560 * ro, a: clamp(a), tilt: sw * 2.4 + 300 * ro };
}
export const glow = (topple = 0) => toppled(clamp(topple), 610).a;
V.LOCKIN = (t, o, B) => {
  const tp = o.lan ? { x: 610, a: 1, tilt: 0, w: 1, ...o.lan } : toppled(clamp(o.topple ?? 0), 610), au = clamp(o.gold ?? 1) * tp.a, mo = o.moon ?? 0.6, px = B.post.x, fe = 226, fl = B.floor, gy = B.gap.y0, j = clamp(o.jolt ?? 0), DJ = (s) => (j > 0.004 ? `<g transform="translate(${r1(5 * j)} ${r1(-3 * j)})">${s}</g>` : s);
  // behind everything: the dark slit to the post, moon and gold in it
  let s = fill(R(-60, -60, 1140, 1990), M.woodDD) + fill(R(px - 10, -60, fe + 20, gy), M.gap) + line([[(px + fe) / 2 + 6, -40], [(px + fe) / 2 + 3, 500], [(px + fe) / 2 + 7, 1100], [(px + fe) / 2 + 2, gy]], 12, 5, COLD(), 0.55 * mo * (1 - 0.6 * au)) + G(au, rise(gy + 20, 760, 1.6, { x0: px, x1: fe, cx: (px + fe) / 2, seed: 3 }));
  s += gapLight(px - 10, 1140, gy - 20, fl + 6, au, tp.x, tp.w ?? 1);
  const dm = (u, v) => [lerp(fe, 1240, u), lerp(-60, gy, v)]; let d = K.planks(dm, [0, 0.185, 0.4, 0.6, 0.79, 1], { seed: 45, w: 10, grain: 5, long: 6, rag: 8, tones: [M.wood, mix(M.wood, M.woodD, 0.3), mix(M.wood, M.woodL, 0.22)], knots: [[2, 0.12, 0.8], [1, 0.8, 0.7], [3, 0.56, 0.6]] });
  d += K.beam([[fe + 10, 1336], [1140, 1322], [1140, 1448], [fe + 10, 1462]], { seed: 32, w: 9, grain: 4, col: mix(M.wood, M.woodL, 0.2) }) + nails([[300, 1398], [470, 1394], [668, 1392], [860, 1388], [1030, 1386]], 11) + K.beam([[fe + 10, 60], [1140, 44], [1140, 168], [fe + 10, 186]], { seed: 5, w: 9, grain: 4, col: mix(M.wood, M.woodL, 0.2) }) + nails([[300, 122], [470, 118], [668, 114], [860, 110], [1030, 106]], 11);
  d += marks((u, v) => [596 + u * 520, 150 + v * 1390], 620, { w: 8, sp: 1.6 }) + edge(poly([[fe, -60], [fe, gy]], false), 11, 3) + edge(poly([[fe, gy], [1140, gy - 6]], false), 11, 6);
  d += moonBlades([[1060, 60], [560, 34]], mo * 0.8, 1700) + shadeP([[fe, -60], [1140, -60], [1140, 330], [800, 420], [480, 350], [fe, 520]], 0.42) + G(au, clip(R(fe, -60, 1140, gy), rise(gy + 10, 1080, 1.0, { seed: 7, cx: tp.x }))) + G(au, line([[fe + 6, gy - 10], [500, gy - 13], [820, gy - 15], [1120, gy - 16]], 16, 4, E.flameL, 0.9));
  s += DJ(d);
  // the post with its staple
  s += K.planks(flat(-60, fl + 10), [-60, px], { seed: 17, w: 10, grain: 6, long: 5, tones: [mix(M.wood, M.woodL, 0.1)], knots: [[0, 0.2, 0.7]] }) + edge(poly([[px, -60], [px, fl + 10]], false), 12, 2) + shadeP([[-60, -60], [px, -60], [px, 560], [-60, 700]], 0.4) + G(au, clip(R(-60, -60, px, fl + 8), rise(fl, 900, 0.8, { seed: 19, cx: 260 })));
  const L = lock({ x: B.lock.x, y: B.lock.y, w: B.lock.w, h: B.lock.h, side: -1, bolts: o.bolts ?? [1, 1], post: px, key: o.key ?? null, jolt: j, lamp: au }); s += L.back + DJ(L.front) + G(au, rise(gy, 900, 0.34, { x0: 230, x1: 660, cx: 470, seed: 23 }));
  s += fill(poly([[-60, fl], [1140, fl - 4], [1140, 1990], [-60, 1990]]), M.strawDD) + K.straw([-60, fl + 10, 1120, 1970], 120, { seed: 9, len: 170, w: 12, an: 0.6, even: true, cols: [M.strawD, M.strawDD, M.straw, M.strawD, M.straw] }) + G(au, fan(tp.x - 420 * (tp.w ?? 1), tp.x + 420 * (tp.w ?? 1), fl - 6, 2120, { a: 1.15, spread: 0.5, seed: 3, skew: tp.tilt })) + K.straw([-60, fl - 10, 1120, fl + 60], 40, { seed: 12, len: 130, w: 10, an: 0.8, even: true });
  return { back: s, front: K.straw([-60, 1850, 1100, 1960], 22, { seed: 37, len: 210, w: 15, an: 0.6, even: true, cols: [M.strawDD, M.strawD] }), a: { hole: xy(L.at.hole), ring: xy(L.at.ring), bolt1: xy(L.at.bolt1), bolt2: xy(L.at.bolt2), glow: { x: r1(tp.x), a: r1(tp.a * 100) / 100 } } };
};
const xy = (p) => (Array.isArray(p) ? { x: r1(p[0]), y: r1(p[1]) } : p);
V.LASTK = (t, o, B) => {
  const u = clamp(o.gold ?? 1), au = Math.min(1, u * 1.6), mo = o.moon ?? 0.6, px = B.post.x, fe = 146; let s = fill(R(px - 10, -60, fe + 20, 1990), M.gap) + line([[fe - 26, -40], [fe - 30, 700], [fe - 25, 1960]], 12, 5, COLD(), 0.5 * mo * (1 - 0.6 * au)) + G(au, rise(1980, 1300, 1.6, { x0: px, x1: fe, cx: 118, seed: 3 }));
  s += K.planks((a, v) => [lerp(fe, 1230, a), lerp(-60, 1990, v)], [0, 0.2, 0.43, 0.7, 1], { seed: 45, w: 11, grain: 5, long: 6, tones: [M.wood, mix(M.wood, M.woodD, 0.3), mix(M.wood, M.woodL, 0.22)], knots: [[2, 0.1, 0.7], [1, 0.82, 0.7]] }) + marks((a, v) => [880 + a * 560, -260 + v * 1700], 680, { w: 9, sp: 1.7 }) + edge(poly([[fe, -60], [fe, 1990]], false), 12, 3);
  s += K.beam([[fe + 10, 1640], [1140, 1622], [1140, 1782], [fe + 10, 1800]], { seed: 32, w: 10, grain: 4, col: mix(M.wood, M.woodL, 0.2) }) + nails([[250, 1720], [470, 1714], [700, 1708], [960, 1702]], 14) + moonBlades([[1000, 70], [600, 40]], mo * 0.8) + shadeP([[fe, -60], [1140, -60], [1140, 250], [800, 330], [480, 270], [fe, 420]], 0.42) + G(au, rise(1990, 1800, 1.0, { seed: 7, cx: 700, x0: fe }));
  s += K.planks(flat(-60, 1990), [-60, px], { seed: 17, w: 11, grain: 5, long: 5, tones: [mix(M.wood, M.woodL, 0.1)] }) + edge(poly([[px, -60], [px, 1990]], false), 13, 2) + shadeP([[-60, -60], [px, -60], [px, 560], [-60, 700]], 0.4) + G(au, clip(R(-60, -60, px, 1990), rise(1990, 1500, 0.8, { seed: 19, cx: 100 })));
  const L = lock({ x: B.lock.x, y: B.lock.y, w: B.lock.w, h: B.lock.h, side: -1, bolts: o.bolts ?? [0, 1], post: px, key: o.key === undefined ? 1 : o.key, jolt: o.jolt ?? 0, keep: 0.24, lamp: au }); s += L.back + L.front + G(au, rise(1500, 1000, 0.34, { x0: 150, x1: 660, cx: 470, seed: 23 }));
  // the dark climbs from below
  let li = ""; if (u < 0.999) { const C = NIGHT(), y = lerp(2060, -260, 1 - u); li = [0, 90, 190, 310].map((d, i) => { const top = Array.from({ length: 8 }, (_, k) => [lerp(-60, 1140, k / 7), Math.min(1990, y - 130 + d + 60 * (hash(k * 3 + i * 7) - 0.5))]); return y - 130 + d > 1980 ? "" : fill(soft([...top, [1160, 2010], [-80, 2010]], true, 0.6), C, 0.075, MUL); }).join(""); }
  return { back: s, light: li, a: { hole: xy(L.at.hole), ring: xy(L.at.ring), bolt1: xy(L.at.bolt1), bolt2: xy(L.at.bolt2) } };
};
// ================================================================ 20a, 21a: the straw floor, the gap, the creeping gold
const STALKS = Array.from({ length: 330 }, (_, i) => { const h = (k) => hash(i * 2.37 + k * 11.3 + 5), v = Math.pow(h(1), 0.8), y = lerp(806, 1960, v), sc = lerp(0.3, 1.25, (y - 760) / 1200), A = (h(4) - 0.5) * 1.5 + (h(5) > 0.8 ? 0.9 : 0), L = 185 * sc * (0.5 + 0.75 * h(6)), dx = Math.cos(A) * L, dy = Math.sin(A) * L * 0.5; return { x: lerp(-80, 1120, h(2)), y, dx, dy, bow: (h(7) - 0.5) * L * 0.3, w: 11 * sc * (0.6 + 0.6 * h(8)), c: i % 5, j: h(9) - 0.5, top: Math.min(y, y + dy) }; }).sort((a, b) => a.y - b.y);
const stalkD = (q, dx = 0, dy = 0) => { const c = Math.round; return `M${c(q.x + dx)},${c(q.y + dy)}q${c(q.dx * 0.5 + q.bow * 0.3)},${c(q.dy * 0.5 - q.bow)} ${c(q.dx)},${c(q.dy)}q${c(-q.dx * 0.5 + q.bow * 0.3)},${r1(-q.dy * 0.5 - q.bow + q.w * 1.4)} ${c(-q.dx)},${r1(q.w - q.dy)}Z`; };
V.GAPIN = (t, o, B) => {
  const sw = o.sway ?? 0, au = clamp(o.gold ?? 0), cr = clamp(o.creep ?? 0), mo = o.moon ?? 0.6, { y0, y1 } = B.gap, ye = lerp(y1 - 6, 1500, cr), lit = Math.min(1, au * 1.05);
  // the floor in the cold
  let s = fill(R(-60, y1 - 14, 1140, 1990), M.strawDD) + fill(soft([[-80, 1180], [260, 1120], [640, 1200], [1160, 1110], [1160, 2010], [-80, 2010]]), M.strawD, 0.4) + fill(soft([[-80, 1540], [360, 1470], [760, 1550], [1160, 1460], [1160, 2010], [-80, 2010]]), M.strawD, 0.35) + shadeP([[-80, y1 + 6], [1160, y1 + 6], [1160, 960], [700, 1010], [300, 950], [-80, 1010]], 0.4);
  // the lit part: its edge goes from stalk to stalk, jagged by hand, and wanders with creep
  const ej = Array.from({ length: 19 }, (_, i) => { const x = lerp(-80, 1160, i / 18), mid = 1 - 0.58 * Math.pow(Math.abs(x - 520 - sw) / 620, 2); return [x, y1 - 10 + (ye - y1 + 10) * mid * (1 + 0.06 * (hash(i * 3.3 + 2) - 0.5)) + (i % 2 ? 11 : -11) * (0.5 + hash(i * 5.1)) * Math.min(1, cr * 3)]; }), C = SUN(), lay = (k, sd) => soft([[-120, y1 - 14], [-100, y1 - 14], [1180, y1 - 14], [1200, y1 - 14], ...ej.slice().reverse().map(([x, y], i) => [x, y1 - 10 + (y - y1 + 10) * k * (1 + 0.045 * (hash(sd * 31 + i) - 0.5))])], true, 0.85);
  if (au > 0.004) s += G(lit, fill(lay(1, 1), mix(M.strawD, C[1], 0.45)) + fill(lay(0.86, 2), mix(M.strawD, C[1], 0.8)) + fill(lay(0.68, 3), mix(M.strawD, C[2], 0.8)) + fill(lay(0.48, 4), mix(M.straw, C[3], 0.4)) + fill(lay(0.28, 5), C[3]) + fill(lay(0.12, 6), C[4]));
  // the stalks: each one turns gold when the light reaches it, and throws a long shadow toward us
  const cold = [M.strawD, mix(M.strawD, M.strawDD, 0.5), M.straw, M.strawD, mix(M.straw, M.strawL, 0.5)], warm = [M.strawL, "#f2ae48", E.flameL, M.lampGL, "#e8923a"], g = {}, sh = [], fr = {};
  for (const q of STALKS) { const X = (q.x + q.dx / 2 - 520 - sw) / 620, yq = y1 - 10 + (ye - y1 + 10) * (1 - 0.58 * X * X), v = cr > 0.001 ? clamp((yq - q.y + 30 + q.j * 110) / 90) * lit : 0, lv = Math.round(v * 10), front = q.y > 1000 && q.j > 0.36, key = q.c + ":" + lv, T = front ? fr : g; T[key] = (T[key] ?? "") + stalkD(q); if (v > 0.15) { sh.push(stalkD(q, 2, q.w * 1.5)); if (q.c === 2 && q.j > -0.2) { const L = (90 + 190 * (q.j + 0.2)) * v * (q.w / 6), dx = (q.x - 520) / 620 * L * 0.5, w = q.w * 0.8; sh.push(`M${r1(q.x - w)},${r1(q.y)}L${r1(q.x + w)},${r1(q.y)}L${r1(q.x + dx + 1)},${r1(q.y + L)}Z`); } } }
  const pour = (T) => Object.keys(T).sort((a, b) => +a.split(":")[1] - +b.split(":")[1]).map((k) => { const [c, l] = k.split(":").map(Number); return fill(T[k], mix(cold[c], warm[c], l / 10)); }).join("");
  s += (sh.length ? fill(sh.join(""), mix(M.strawDD, "#6a2430", 0.5), 0.5, MUL) : "") + pour(g) + moonBlades([[980, 70], [520, 44]], mo * (1 - 0.7 * au), 1990, 420);
  // the gap, its worn sill, the light in it
  s = gapLight(-60, 1140, y0 - 30, y1 + 4, au, 530 + sw, 1.25) + line([[-40, y1 - 40], [300, y1 - 46], [700, y1 - 44], [1120, y1 - 38]], 9, 3, COLD(), 0.5 * mo * (1 - au)) + s;
  // the foot of the door: planks, the lower ledge, where the marks run out
  const dm = (u, v) => [lerp(-60, 1140, u), lerp(-60, y0, v)]; let d = K.planks(dm, [0, 0.13, 0.31, 0.48, 0.66, 0.83, 1], { seed: 61, w: 10, grain: 5, long: 4, rag: 12, tones: [M.wood, mix(M.wood, M.woodD, 0.35), mix(M.wood, M.woodL, 0.2)], knots: [[1, 0.76, 0.8], [4, 0.2, 0.8]] }) + K.beam([[-60, 196], [1140, 180], [1140, 336], [-60, 352]], { seed: 32, w: 10, grain: 4, col: mix(M.wood, M.woodL, 0.2) }) + nails([[60, 272], [230, 268], [440, 266], [640, 262], [840, 260], [1030, 256]], 13);
  d += marks((u, v) => [250 + u * 1000, -1700 + v * 2330], 780, { w: 9, sp: 2 }) + moonBlades([[1120, 50], [700, 30]], mo * 0.7 * (1 - 0.6 * au), y0) + shadeP([[-60, -60], [1140, -60], [1140, 210], [700, 270], [300, 220], [-60, 300]], 0.4) + G(au, clip(R(-60, -60, 1140, y0 + 14), rise(y0 + 20, 640, 0.9, { seed: 7, cx: 540 + sw }))) + shadeP([[-60, y0 - 70], [400, y0 - 40], [800, y0 - 46], [1140, y0 - 74], [1140, y0 + 20], [-60, y0 + 20]], 0.35 * (1 - au)) + edge(poly([[-60, y0 + 4], [320, y0 - 2], [760, y0 + 6], [1140, y0]], false), 12, 6) + G(au, line([[-50, y0 - 9], [320, y0 - 15], [760, y0 - 8], [1130, y0 - 13]], 14, 4, E.flameL, 0.95));
  return { back: s, mid: d, front: pour(fr), light: au > 0.004 ? G(au, clip(R(-60, y0 - 60, 1140, 1990), pool(530 + sw, y1, 760, 330, 0.8))) : "", a: { edge: { x: 520, y: r1(ye) } } };
};
const pool = (x, y, rx, ry, a) => K.pool(x, y, rx, ry, a, 5, M.lampG);
// ================================================================ 20b, 21b, 22a: the other way, they look at the gap
V.HUDDLE = (t, o, B) => {
  const g = clamp(o.gold ?? 0), mo = o.moon ?? 0.6, H = B.heads; let s = wall([-60, 72, 190, 304, 430, 556, 672, 806, 918, 1016, 1140], -60, 1500, { seed: 41, moon: mo * (1 - 0.4 * g), nails: [0.21], knots: [[1, 0.2, 1], [5, 0.3, 1], [8, 0.34, 1]], cracks: [[430, 250, 600, 8], [918, 300, 720, 9], [72, 180, 640, 8], [672, 60, 330, 6]] });
  s += K.beam([[-60, 150], [1140, 128], [1140, 218], [-60, 244]], { seed: 6, w: 8, grain: 4 }) + harness(990, 380, 1.05) + moonBlades([[700, 52], [1130, 60], [260, 40]], mo * (1.15 - 0.7 * g), 1500, 340) + shadeP([[-60, -60], [1140, -60], [1140, 300], [800, 400], [420, 350], [-60, 480]], 0.42);
  if (o.shadows !== false) s += G(g, Object.values(H).map((h, i) => { const X = 540 + (h.x - 540) * 1.2 + (o.sway ?? 0), Y = h.y - 300 - 30 * i, w = h.k * 0.6; return fill(soft([[X - w * 1.5, 1300], [X - w * 1.35, Y + h.k * 0.95], [X - w * 0.66, Y + h.k * 0.56], [X - w * 0.8, Y - h.k * 0.1], [X - w * 0.3, Y - h.k * 0.6], [X + w * 0.36, Y - h.k * 0.58], [X + w * 0.82, Y - h.k * 0.06], [X + w * 0.66, Y + h.k * 0.56], [X + w * 1.35, Y + h.k * 0.95], [X + w * 1.5, 1300]], true, 0.8), mix(NIGHT(), "#5a2430", 0.25), 0.55, MUL); }).join(""));
  s += K.heap([[-70, 1040], [90, 980], [230, 1040], [400, 1090], [560, 1100], [720, 1050], [880, 990], [1000, 970], [1150, 1030]], 1620, { seed: 18, len: 96, n: 190, sw: 6, loose: 24 });
  s += fill(cut([[-60, 1570], [300, 1590], [700, 1578], [1140, 1572], [1140, 1990], [-60, 1990]], 4, 12, 70), M.strawDD) + K.straw([-60, 1500, 1130, 1960], 260, { seed: 9, len: 106, w: 7, an: 0.6, even: true, cols: [M.strawD, M.strawDD, M.straw, M.strawD, M.straw] }) + veil(1 - g, 960) + G(g, rise(1990, 1640, 1.35, { seed: 5, cx: 540 }) + rise(1990, 520, 0.9, { seed: 21, cx: 540 }));
  return { back: s, front: K.straw([-60, 1760, 1120, 1960], 70, { seed: 33, len: 150, w: 10, an: 0.65, even: true, cols: [M.strawD, M.straw, M.strawL, mix(M.straw, M.strawD, 0.5)] }), light: G(g, rise(1990, 700, 0.42, { seed: 25, cx: 540 })) };
};
// ================================================================ 23a: the crack
V.CRACK = (t, o, B) => {
  const g = clamp(o.gold ?? 0.5), mo = o.moon ?? 1, x = B.crack.x, w = B.crack.w, ln = { x: 640, y0: 640, y1: 1330, ...o.line }, C = COLD(), wh = mix(C, "#ffffff", 0.6);
  let s = wall([-60, 110, 290, 470, 610], -60, 1990, { seed: 81, w: 8, grain: 4, long: 5, moon: 0.5, tones: [mix(M.wood, M.woodD, 0.6), mix(M.wood, M.woodD, 0.8)], cracks: [[110, 200, 900, 8]] }) + shadeP([[-60, -60], [620, -60], [620, 1990], [-60, 1990]], 0.45) + K.heap([[-70, 1500], [150, 1440], [400, 1530], [610, 1600]], 1990, { seed: 28, len: 130, n: 70, sw: 9 }) + veil(1 - g, 1420);
  // the board his face lies at: lit along the crack
  s += K.planks(flat(-60, 1990), [600, x - w / 2], { seed: 17, w: 11, grain: 6, long: 5, tones: [mix(M.wood, M.woodL, 0.15)], knots: [[0, 0.2, 0.8]] }) + edge(poly([[600, -60], [600, 1990]], false), 11, 3) + shadeP([[596, -60], [690, -60], [670, 960], [700, 1990], [596, 1990]], 0.35);
  const L = (dx) => [[x - w / 2 + dx, -60], [x - w / 2 + 3 + dx, 420], [x - w / 2 - 4 + dx, 900], [x - w / 2 + 2 + dx, 1400], [x - w / 2 + dx, 1990]], Rr = [[x + w / 2, -60], [x + w / 2 - 4, 380], [x + w / 2 + 3, 860], [x + w / 2 - 3, 1420], [x + w / 2, 1990]];
  s += fill(poly([...L(-60), ...L(0).reverse()]), C, 0.1 * mo, SCR) + fill(poly([...L(-26), ...L(0).reverse()]), C, 0.2 * mo, SCR) + G(g, rise(1990, 1350, 1.5, { seed: 5, cx: 500 }));
  let f = fill(poly([...L(0), ...Rr.slice().reverse()]), wh) + K.planks((u, v) => [lerp(x + w / 2, 1140, u) , lerp(-60, 1990, v)], [0, 0.52, 1], { seed: 23, w: 12, grain: 6, long: 6, tones: [M.wood, mix(M.wood, M.woodD, 0.3)], knots: [[0, 0.68, 0.7], [1, 0.3, 0.8]] }) + shadeP([[960, -60], [1140, -60], [1140, 1990], [1000, 1990], [930, 900]], 0.45) + G(g, clip(R(x + w / 2, -60, 1140, 1990), rise(1990, 1300, 1.4, { seed: 8, cx: 500 }))) + line(Rr.map(([a, b]) => [a + 7, b]), 12, 4, wh, 0.75) + line(Rr, 7, 5) + line(L(0), 7, 6);
  // at his mouth the board is broken out, a hand wide: the night and its white light behind it
  const hl = [[x + w / 2 - 12, 930], [826, 986], [834, 1012], [848, 968], [862, 1030], [880, 1010], [892, 1056], [914, 1044], [922, 1092], [934, 1160], [928, 1230], [936, 1296], [914, 1322], [906, 1380], [890, 1340], [876, 1356], [862, 1424], [846, 1362], [832, 1382], [822, 1458], [x + w / 2 - 12, 1470]], pd = (P) => "M" + P.map(([a, b]) => `${a},${b}`).join("L") + "Z";
  f += `<path d="${pd(hl)}" fill="${mix(M.woodL, C, 0.5)}" stroke="${mix(M.woodL, C, 0.5)}" stroke-width="19" stroke-linejoin="miter" stroke-miterlimit="2.5"/><path d="${pd(hl)}" fill="${mix(C, "#ffffff", 0.3)}" stroke="${E.ink}" stroke-width="8" stroke-linejoin="round"/>` + fill(pd([[x, 1010], [866, 1080], [900, 1190], [872, 1300], [x, 1360]]), wh) + fill(poly([...L(0), ...Rr.slice().reverse()]), wh) + line(L(0), 7, 6);
  const bl = fill(soft([[x + 4, ln.y0 - 60], [x + 4, ln.y1 + 40], [ln.x + 20, ln.y1 - 40], [ln.x - 14, (ln.y0 + ln.y1) / 2], [ln.x + 20, ln.y0 + 40]], true, 0.4), C, 0.12 * mo, SCR);
  return { back: s, front: f, light: bl + G(g, rise(1990, 620, 0.35, { seed: 12, cx: 420 })), a: { line: ln, hole: hl } };
};
// ================================================================ 23b: still night
V.MOON = (t, o, B) => {
  const g = B.gap, m = B.moon; let b = K.sky(1500, { stars: 90, t }), dr = t * 9;
  b += K.clouds([[330 + dr * 0.6, 420, 330, 44], [800 + dr * 0.5, 300, 260, 30]], M.cloud, 0.55, 7) + [2.5, 1.75].map((k, j) => fill(soft(Array.from({ length: 16 }, (_, i) => { const an = i / 16 * 6.283, q = m.r * k * (1 + 0.03 * (hash(i + j * 9) - 0.5)); return [m.x + Math.cos(an) * q, m.y + Math.sin(an) * q]; })), E.moonRim, 0.07 + 0.04 * j, SCR)).join("") + K.moon(m.x, m.y, m.r);
  b += K.clouds([[280 + dr, 890, 360, 40]], mix(M.cloud, M.night2, 0.3), 0.9, 3) + K.clouds([[860 + dr * 0.8, 1110, 420, 52], [360 + dr * 1.1, 1190, 330, 34]], M.cloud, 0.75, 5) + K.treeline(1452, 44, 6, M.hillD, 100, 980) + K.palm(330, 1470, 250, { seed: 4, t });
  const px = 62, H = (mx, my) => [330 + mx * px, 1530 - my * px]; b += K.earth([[100, 1462], [980, 1462], [980, 1990], [100, 1990]], { seed: 9, hard: true, n: 9, cracks: 7 }) + K.house(H, { px, seed: 8, lit: 0, noDoor: true, bare: [] }) + doorBroken(H, px, 0.32) + fill(poly([[100, 1320], [980, 1320], [980, 1990], [100, 1990]]), "#5a50a4", 0.62, MUL) + K.tuft(330, 1720, 120, { seed: 3, t }) + K.tuft(760, 1850, 170, { seed: 7, t });
  const L = [[g.x0 - 6, -60], [g.x0 + 12, 240], [g.x0 - 10, 520], [g.x0 + 8, 820], [g.x0 + 22, 980], [g.x0 - 4, 1200], [g.x0 + 6, 1560], [g.x0 - 16, 1990]], Q = [[g.x1 + 8, -60], [g.x1 - 10, 300], [g.x1 + 8, 640], [g.x1 - 16, 900], [g.x1 + 4, 1160], [g.x1 - 8, 1480], [g.x1 + 14, 1990]], bd = mix(M.gap, M.woodDD, 0.45), ld = soft([...L, [-60, 1990], [-60, -60]], true, 0.35), rd = soft([...Q, [1140, 1990], [1140, -60]], true, 0.35);
  const f = fill(ld, bd) + fill(rd, bd) + clip(ld, [30, 92, 150, 200].map((x, i) => line([[x, 100 + i * 160], [x + 8, 700], [x - 6, 1300 + i * 120]], 7, i, M.woodD, 0.8)).join("") + K.knot(120, 1130, 46, 84, 3, M.gap, 1)) + clip(rd, [890, 960, 1030].map((x, i) => line([[x, 60 + i * 200], [x - 8, 800], [x + 5, 1500 + i * 90]], 7, i, M.woodD, 0.8)).join("") + K.knot(970, 620, 50, 90, 5, M.gap, 1)) + line(L.map((p) => [p[0] - 7, p[1]]), 13, 3, mix(E.moonRim, M.violet, 0.35), 0.95) + line(Q.map((p) => [p[0] + 7, p[1]]), 13, 4, mix(E.moonRim, M.violet, 0.35), 0.95);
  return { back: b, front: f };
};

export const IN_VIEWS = Object.keys(V);
export function inn(view, t = 0, o = {}) {
  const f = V[view]; if (!f) throw new Error(`inn: no view "${view}" (have ${IN_VIEWS.join(", ")})`);
  const B = L2.VIEWS[view], q = f(t, o, B), a = q.a ?? {};
  return { back: q.back, mid: q.mid ?? "", front: q.front ?? "", light: q.light ?? "", at: (n) => { const v = a[n] ?? B[n]; if (v === undefined) throw new Error(`inn ${view}: no anchor "${n}" (have ${Object.keys({ ...B, ...a }).join(", ")})`); return v; } };
}
// ================================================================ three pairs of bare feet, seen from their owner's side
// one foot, toes up, big toe at the LEFT (= a right foot seen by its owner: mirror for the left one). 1 = its width; (0, 0) = its middle
const FOOT = [[-0.44, -0.62], [-0.5, -0.86], [-0.42, -1.12], [-0.24, -1.2], [-0.08, -1.1], [-0.05, -0.98], [0.02, -1.1], [0.14, -1.1], [0.2, -0.98], [0.26, -1.0], [0.36, -0.95], [0.39, -0.82], [0.45, -0.82], [0.51, -0.72], [0.5, -0.56], [0.52, -0.2], [0.44, 0.3], [0.36, 0.8], [0.34, 1.5], [-0.32, 1.5], [-0.33, 0.8], [-0.36, 0.3], [-0.4, -0.2]];
export function bareFeet(o = {}) {
  const who = o.who ?? "twin", F = L2.VIEWS.GAPIN.feet.find((f) => f.who === who), t = o.t ?? 0, w = o.w ?? F.w, pu = clamp(o.pull ?? 0), g = clamp(o.gold ?? 0), feel = clamp(o.toes ?? 0), X = o.x ?? F.x, Y = (o.y ?? F.y) + 1.15 * w * pu, sk = who === "mama" ? [M.mskin, M.mskinS, M.mskinL] : [M.skin, M.skinS, M.skinL], lw = Math.max(5, w * 0.055); let s = "", toe = null;
  // their shoes, soles toward the gap: hers dark leather with a strap, his rope-soled cloth
  if (o.shoe ?? who !== "twin") for (const sg of [-1, 1]) {
    const cx = X + sg * w * 0.58, a = (sg * (9 + 5 * pu) + 1.2 * Math.sin(t * 1.1 + sg)) * Math.PI / 180, ma = who === "mama", P = (x, y) => { const u = sg * x * w, v = y * w - (sg > 0 && y < -0.7 ? feel * 0.1 * w : 0); return [cx + Math.cos(a) * u - Math.sin(a) * v, Y + Math.sin(a) * u + Math.cos(a) * v + (sg > 0 ? 6 : 0)]; }, c = ma ? [mix(M.hair, M.trous, 0.45), M.hair, mix(M.trousL, M.trous, 0.3)] : [M.trous, M.trousD, M.trousL];
    const leg = soft([P(-0.32, -0.3), P(0.3, -0.3), P(0.34, 1.5), P(-0.34, 1.5)], true, 0.6), up = soft([P(-0.5, -0.5), P(-0.5, -0.86), P(-0.34, -1.14), P(-0.04, -1.24), P(0.26, -1.12), P(0.46, -0.82), P(0.5, -0.4), P(0.42, 0.2), P(0.3, 0.42), P(0, 0.2), P(-0.3, 0.42), P(-0.42, 0.2)], true, 0.9), rim = soft([P(-0.56, -0.5), P(-0.56, -0.9), P(-0.38, -1.22), P(-0.04, -1.34), P(0.3, -1.2), P(0.53, -0.86), P(0.56, -0.4), P(0.46, 0.2), P(0, 0.1), P(-0.46, 0.2)], true, 0.9);
    s += `<g transform="translate(${r1(w * 0.05)} ${r1(w * 0.09)})">${fill(rim, NIGHT(), 0.4, MUL)}</g>` + fill(leg, sk[0]) + clip(leg, fill(soft([P(0.06, -0.3), P(0.5, -0.3), P(0.5, 1.6), P(0.14, 1.6)]), sk[1], 0.8)) + edge(leg, lw, sg + 2) + fill(rim, ma ? c[1] : M.strawD) + (ma ? "" : [-0.46, -0.3, -0.1, 0.1, 0.3, 0.45].map((x, i) => line([P(x, -1.34 + Math.abs(x) * 0.7), P(x * 0.9, -1.1 + Math.abs(x) * 0.6)], lw * 0.55, i, M.strawDD)).join("")) + edge(rim, lw, sg + 6) + fill(up, c[0]) + clip(up, fill(soft([P(0.1, -1.3), P(0.7, -1.3), P(0.7, 0.6), P(0.22, 0.6), P(0.3, -0.4)]), c[1], 0.85) + fill(soft([P(-0.4, -0.86), P(-0.16, -1.08), P(-0.06, -0.96), P(-0.24, -0.6), P(-0.36, -0.5)]), c[2], 0.9) + (g > 0.004 ? G(g, fill(soft([P(-0.7, -1.4), P(0.7, -1.4), P(0.6, -0.92), P(0.1, -1.04), P(-0.4, -0.86)]), mix(M.lampGL, c[2], 0.35), 0.8)) : "")) + edge(up, lw * 0.8, sg + 9) + (ma ? line([P(-0.44, -0.1), P(0, -0.24), P(0.44, -0.1)], lw * 2.6, 3, c[1]) : "");
    if (sg > 0) toe = P(-0.1, -1.24);
  } else for (const sg of [-1, 1]) {
    const cx = X + sg * w * 0.56, a = (sg * (7 + 5 * pu) + 1.2 * Math.sin(t * 1.1 + sg)) * Math.PI / 180, lift = sg > 0 ? feel : 0, P = (x, y) => { const cu = y < -0.55 ? 1 - 0.1 * pu : 1, big = x < -0.03 && y < -0.8 ? lift * 0.16 : 0, u = sg * x, v = y * cu - big, k = w; return [cx + (Math.cos(a) * u - Math.sin(a) * v) * k, Y + (Math.sin(a) * u + Math.cos(a) * v) * k + (sg > 0 ? 6 : 0)]; }, d = soft(FOOT.map((p) => P(...p)), true, 0.9);
    const sh = fill(soft([P(-0.62, -1.02), P(0.1, -1.0), P(0.62, -0.6), P(0.62, 1.4), P(0.3, 1.6), P(-0.5, 1.5)]), NIGHT(), 0.4, MUL);
    s += `<g transform="translate(${r1(w * 0.05)} ${r1(w * 0.09)})">${sh}</g>` + fill(d, sk[0]) + clip(d, fill(soft([P(0.12, -0.72), P(0.3, -0.3), P(0.2, 0.4), P(0.12, 1.6), P(0.7, 1.6), P(0.7, -0.9)]), sk[1], 0.8) + fill(soft([P(-0.3, -0.5), P(-0.12, -0.62), P(-0.04, -0.2), P(-0.1, 0.5), P(-0.24, 0.5), P(-0.28, 0)]), sk[2], 0.55) + (g > 0.004 ? G(g, fill(soft([P(-0.7, -1.4), P(0.7, -1.3), P(0.7, -0.78), P(0.3, -0.9), P(0.05, -0.8), P(-0.2, -0.86), P(-0.7, -0.6)]), mix(M.lampGL, sk[2], 0.3), 0.85)) : fill(soft([P(-0.7, -1.4), P(0.6, -1.3), P(0.6, -0.98), P(0.2, -1.02), P(-0.2, -1.1), P(-0.38, -0.96), P(-0.7, -0.6)]), E.moonRim, 0.35))) + edge(d, lw, sg + 4)
      + line([P(-0.055, -1.0), P(-0.075, -0.86), P(-0.06, -0.72)], lw * 0.8, 2) + line([P(0.195, -0.99), P(0.18, -0.88), P(0.17, -0.8)], lw * 0.6, 3) + line([P(0.385, -0.83), P(0.36, -0.75), P(0.33, -0.7)], lw * 0.6, 4);
    if (sg > 0) toe = P(-0.28, -1.18);
  }
  // the hem that lies over the ankles
  const y = Y + w * 0.78, hw = w * (who === "mama" ? 1.75 : who === "bruno" ? 1.3 : 1.55), sw = 5 * Math.sin(t * 1.3), H = (u, dy) => [X + u * hw + sw * Math.abs(u), y + dy * w];
  if (who === "bruno") for (const sg of [-1, 1]) { const c = X + sg * w * 0.62, q = (u, v) => [c + u * w * 0.62, y + v * w], d = soft([q(-0.72, 0.04), q(-0.3, -0.12), q(0.3, -0.1), q(0.74, 0.06), q(0.92, 0.5), q(1.06, 3.2), q(-1.06, 3.2), q(-0.9, 0.5)], true, 0.8); s += fill(d, M.trous) + clip(d, fill(soft([q(0.2, -0.2), q(1.1, 0), q(1.2, 3.2), q(0.3, 3.2), q(0.42, 1)]), M.trousD, 0.85) + fill(soft([q(-0.8, 0.0), q(0, -0.16), q(0.8, 0.0), q(0.8, 0.16), q(0, 0.03), q(-0.8, 0.18)]), M.trousL, 0.9) + [[-0.4, 0.2], [0, 0.12], [0.36, 0.24]].map(([u, v], i) => line([q(u, v), q(u * 1.2, v + 0.35), q(u * 1.5, v + 0.8)], lw, i, M.trousD)).join("")) + edge(d, lw, sg + 8); }
  else { const c = who === "mama" ? [M.dress, M.dressD, M.dressL] : [M.poncho, M.ponchoD, M.ponchoL], top = [H(-1, 0.3), H(-0.74, 0.02), H(-0.4, -0.12), H(-0.08, 0.02), H(0.26, -0.1), H(0.62, -0.02), H(0.98, 0.26)], d = soft([...top, H(1.24, 1.4), H(1.3, 3.4), H(-1.3, 3.4), H(-1.24, 1.4)], true, 0.75), low = (dy) => top.map(([a, b]) => [a, b + dy * w]);
    s += fill(d, c[0]) + clip(d, (who === "twin" ? fill(soft([...low(0.34), ...low(0.72).reverse()], true, 0.6), M.stripeT) : fill(soft([...low(0.0), ...low(0.12).reverse()], true, 0.6), c[2], 0.8)) + [[-0.62, 0.3, 0.2], [-0.1, 0.22, 0.24], [0.5, 0.24, 0.3]].map(([u, v, q]) => fill(soft([H(u, v), H(u + q * 0.5, v + 0.5), H(u + q, 3.4), H(u - q * 0.4, 3.4), H(u - 0.04, v + 0.8)], true, 0.7), c[1], 0.75)).join("")) + edge(d, lw, 9); }
  return { svg: s, at: { toe: toe && { x: r1(toe[0]), y: r1(toe[1]) } } };
}
