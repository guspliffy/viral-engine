// The bowl of rings: THE MONSTER'S BODY: bridge of a back, rags, spine, ribs with the stolen years behind them, two arms with one elbow too many. M1, 27 Dec 2026. Drawn beside key-20-v2 / key-20.
// ============================== USAGE ==============================
//   The shot writer does not call this file: LIB/legend-br-beast.mjs does.
//   beastBody({ rise 0..1, breath, sway, t, arms 0..1, snatch 0..1, chair: [x, y, w], C, neckTo: [x, y], talk }) in ITS OWN px (= the MONSTER frame at its default place)
//        -> { far (skirt, arms down to the second elbow, chest, back, collar: behind the head), hands (both forearms where they pass in front), wrap (the left forearm behind the chair), at }
//   Pieces for others: ragPanel, tuft, tatter, spray (worn gold), smokeCurl
// ===================================================================
import * as BR from "../../legend-br-look.mjs";
import * as H from "./br-beast-head.mjs";
const { M, E, INK, lerp, clamp, hash, mix } = BR, { sm, curve, poly, tube, brush, fillP, lineP, lens, solid, clipIn, L2, r1, rotP, D2R } = H, sin = Math.sin, cos = Math.cos;
const TAU = Math.PI * 2;
// a bundle of men's white hair, tied with a worn thread, hangs at (x, y)
export function tuft({ x, y, len = 100, w = 34, ang = 90, seed = 1, C, ink = 5 }) {
  const loc = (f, c) => { const p = rotP([f, c], ang); return [x + p[0], y + p[1]]; }, b = hash(seed * 3.1) - .5, ends = [], n = 6;
  const P = [loc(-4, -w * .16), loc(w * .3, -w * .24), loc(len * .45, -w * .42)]; for (let i = 0; i < n; i++) { const c = lerp(-.56, .56, i / (n - 1)) * w, e = len * (.82 + .26 * hash(seed + i * 2.3)); P.push(loc(e, c * 1.2 + b * w * .5)); ends.push([c, e]); if (i < n - 1) P.push(loc(len * .72, c * .95 + w * .1)); } P.push(loc(len * .45, w * .42), loc(w * .3, w * .24), loc(-4, w * .16));
  const st = ends.map(([c, e], i) => lens([loc(w * .34, c * .3), loc(len * .5, c * .8 + (hash(i + seed) - .5) * 5), loc(e * .92, c * 1.15 + b * w * .5)], 1.3)).join(""), sh = curve([loc(0, w * .02), loc(len * .4, w * .06), loc(len, w * .1 + b * w * .5), loc(len * 1.1, w), loc(len * .4, w)]);
  return solid(curve(P, true, .4), { fill: C.tuft, w: ink, grain: false, inner: fillP(sh, C.tuftS) + fillP(st, C.ragD, .75) }) + lineP(poly([loc(w * .2, -w * .24), loc(w * .24, w * .24)], false), INK, ink * 2.1) + lineP(poly([loc(w * .2, -w * .22), loc(w * .24, w * .22)], false), C.gold, ink * 1.1);
}
// a strip of cloth that hangs
export function tatter({ x, y, len = 120, w = 16, seed = 1, sway = 0, C, tone }) { const b = (hash(seed * 1.7) - .5) * 26, P = [[x, y - 6], [x + b * .3 + sway * .2, y + len * .35], [x - b * .2 + sway * .6, y + len * .7], [x + b * .5 + sway, y + len]], T = tube(P, [w * .5, w * .42, w * .3, w * .1], 6); return solid(T.d, { fill: tone ?? C.rag, w: 3.6, grain: false, swell: false, inner: fillP(curve(T.strip(.1, 1.3)), C.ragS) }) + lineP(poly([T.at(.98, 0), [x + b * .6 + sway * 1.3, y + len * 1.22]], false), C.ragS, 1.8); }
// worn embroidery along a line of the cloth: a stem, leaves, some of them gone
export function spray(line, { size = 20, seed = 1, C, wear = .3, n = 9 }) {
  const T = tube(line, [1, 1]); let lv = ""; const stem = []; for (let i = 0; i <= n; i++) { const s = i / n; stem.push(T.pos(s)); if (hash(seed * 5 + i * 1.9) < wear) continue; const q = i % 2 ? 1 : -1, a = T.pos(s), n1 = T.nrm(s), f = T.pos(Math.min(1, s + .05)), l = Math.hypot(f[0] - a[0], f[1] - a[1]) || 1, d = [(f[0] - a[0]) / l, (f[1] - a[1]) / l], z = size * (.8 + .5 * hash(seed + i)); for (const [k, g] of [[1, .7], [.62, 1.5]]) lv += lens([a, [a[0] + (n1[0] * q * .7 + d[0] * g * .4) * z * k, a[1] + (n1[1] * q * .7 + d[1] * g * .4) * z * k], [a[0] + (n1[0] * q + d[0] * g) * z * k, a[1] + (n1[1] * q + d[1] * g) * z * k]], z * .2); }
  return `<g transform="translate(1.5 2.5)">${lineP(curve(stem, false), C.ragD, 5)}${fillP(lv, C.ragD)}</g>` + lineP(curve(stem, false), C.gold, 2.8) + fillP(lv, C.gold);
}
// a hanging piece of the dress between a top line and a hem; everything on it lives in (u along, v down), so it moves with the cloth
export function ragPanel({ T, B, bulge = () => 0, seed = 1, folds = 8, tears = 9, tear = .16, C, tone, w = 7, holes = 2, gold = [], tufts = [], inner = "", lit = 1, sway = 0, edge = 1, K = 7 }) {
  const Tt = tube(T, [1, 1]), Bt = tube(B, [1, 1]), [b0, sh, li, dk] = tone ?? [C.rag, C.ragS, C.ragL, C.ragD];
  const P = (u, v) => { const a = Tt.pos(u), b = Bt.pos(u), g = bulge(u) * 4 * v * (1 - Math.min(v, 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return [lerp(a[0], b[0], v) - nx * g + sway * v * v * (8 + 5 * hash(seed + Math.round(u * 6))), lerp(a[1], b[1], v) - ny * g]; };
  const O = []; for (let i = 0; i <= K; i++) O.push(P(i / K, 0)); for (let i = 1; i < 5; i++) O.push(P(1, i / 5));
  const tips = []; for (let i = tears; i >= 0; i--) { const u = i / tears, e = tear * (.35 + .9 * hash(seed * 7 + i * 1.3)); O.push(P(clamp(u + .012), 1 + e * .3), P(u, 1 + e)); tips.unshift([u, 1 + e]); if (i) { const g = u - (.35 + .3 * hash(seed + i * 4.1)) / tears; O.push(P(clamp(u - .016), 1 + e * .4), P(g, 1 - tear * .55 * hash(seed + i * 2.7))); } } for (let i = 4; i > 0; i--) O.push(P(0, i / 5));
  let s = "", fs = "", fc = "", fl = "", fr = "";
  for (let i = 0; i < folds; i++) { const u = (i + .3 + .5 * hash(seed + i * 3.7)) / folds, v0 = .02 + .22 * hash(seed + i * 2.1), wd = (.24 + .4 * hash(seed + i * 6.1)) / folds, bow = (hash(seed + i * 8.3) - .5) * .05, L = [], R = []; for (let j = 0; j <= 4; j++) { const v = lerp(v0, 1.12, j / 4), g = u + bow * sin(j / 4 * Math.PI); L.push(P(g, v)); R.push(P(g + wd * (j / 4) ** .8, v)); }
    fs += curve(H.orient(L.concat([...R].reverse())), true, .45); fc += curve(H.orient(tube(L, [.6, 1.9, 2.4, 1.6, .5], 4).strip(-1, 1, 0, .8 + .2 * hash(i), 4))); if (i % 2 === 0) fl += lens([P(u - .02, v0 + .1), P(u - .025, .5), P(u - .022, .72 + .3 * hash(i * 3))], 2.6); }
  for (let i = 0; i < tears * 2; i++) { const u = hash(seed * 3 + i * 2.9), v = .84 + .1 * hash(seed + i); fr += lens([P(u, v), P(u + .004, v + .07), P(u + .002, v + .17)], 1); }
  const bx = [P(.1, .1), P(.9, .1), P(.9, .9), P(.1, .9)], X = bx.map((p) => p[0]), Y = bx.map((p) => p[1]);
  s += BR.patches([Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], [li, sh], seed, 3, .28) + fillP(fs, sh) + fillP(curve(H.orient([P(0, .62), P(.25, .7), P(.5, .64), P(.75, .72), P(1, .62), P(1, 1.3), P(0, 1.3)])), dk, .32) + (lit ? fillP(fl, li, .9 * lit) : "");
  for (const g of gold) { const line = []; for (let j = 0; j <= 5; j++) line.push(P(lerp(g[0], g[2], j / 5), lerp(g[1], g[3], j / 5) + .012 * sin(j * 2.4))); const bd = g[4] ?? 24, e = (o) => line.map(([a, b], j) => { const q = line[Math.min(5, j + 1)], p = line[Math.max(0, j - 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [a - (q[1] - p[1]) / l * o * (1 + .3 * (hash(seed + j * 3 + o) - .5)), b + (q[0] - p[0]) / l * o * (1 + .3 * (hash(seed + j * 5 + o) - .5))]; }); s += fillP(curve(H.orient(e(-bd * 1.25).concat(e(bd * 1.25).reverse())), true, .3), mix(dk, C.gold, .22), .85) + lineP(curve(e(bd * 1.05).slice(0, 5), false), C.gold, 2.4, .9) + lineP(curve(e(-bd * 1.05).slice(1), false), C.gold, 2.4, .9) + spray(line, { size: bd * .92, seed: seed + g[0] * 9, C, wear: g[5] ?? .28, n: g[6] ?? 9 }); }
  s += fillP(fc, INK, .85) + fillP(fr, dk, .8);
  for (let i = 0; i < holes; i++) { const u = .14 + .72 * hash(seed * 9 + i * 4.4), v = .5 + .34 * hash(seed * 4 + i * 3.3), hp = []; for (let j = 0; j < 9; j++) { const a = j / 9 * TAU, r = .75 + .6 * hash(seed + i * 11 + j); hp.push(P(u + cos(a) * .024 * r, v + sin(a) * .075 * r)); } const o = H.orient(hp); s += lineP(curve(o, true, .35), INK, 4) + fillP(curve(o, true, .35), C.d) + lineP(poly([hp[1], hp[5]], false) + poly([hp[2], hp[7]], false), sh, 2) + lineP(curve(hp.slice(4, 8), false), li, 1.8, .8); }
  let out = solid(curve(O, true, .3), { fill: b0, w, inner: s + inner }), th = "";
  tips.forEach(([u, v], i) => { if (i % 2 === 0) { const a = P(u, v - .02), l = 20 + 46 * hash(seed + i * 5); th += curve([a, [a[0] + 3 + sway * 3, a[1] + l * .5], [a[0] - 3 + sway * 7, a[1] + l]], false); } }); out = lineP(th, sh, 2) + out;
  tufts.forEach(([u, len, wd, an], i) => { const p = P(u, .985 + (hash(seed + i) - .5) * .05); out += tuft({ x: p[0], y: p[1], len, w: wd, ang: (an ?? 90) - sway * 2 - (hash(i + seed) - .5) * 8, seed: seed + i, C }); });
  return { svg: out, P };
}
export function smokeCurl({ x, y, u, k = 100, t = 0, n = 2, seed = 1, col = E.smoke, op = .85 }) {   // u 0..1: comes, climbs, thins away
  if (u <= 0 || u >= 1) return ""; let s = ""; const a = sm(0, .12, u) * (1 - sm(.55, 1, u));
  for (let i = 0; i < n; i++) { const top = k * (1.1 + .5 * hash(seed + i)) * sm(0, .8, u + .08), lo = top * sm(.45, 1, u) * .8, P = Array.from({ length: 8 }, (_, j) => { const v = lerp(lo, top, j / 7), g = v / k; return [x + (i - (n - 1) / 2) * k * .16 + sin(g * 6.4 + i * 1.9 + seed - t * 2.2) * k * .14 * g ** .8, y - v]; }); const c = P[7], q = sin(g2(i, seed, t)) > 0 ? 1 : -1, r = k * .07; void q; P.push([c[0] + r, c[1] - r * .6], [c[0] + r * 1.4, c[1] + r * .4]);
    s += brush(P, [k * .008, k * .024, k * .03, k * .02, k * .004], col, a * op * (i ? .7 : 1), 10); }
  return s;
}
const g2 = (i, s) => i + s;

// ---- the arms ------------------------------------------------------------------------------------------------------------
const WF = [35, 25, 23, 22, 22, 21, 20, 20];
function limbPaint(T, C, q, o = {}) {   // q = +1 | -1: the dark side
  const { seed = 1, veins = 1, cracks = 6, rim = 1, s0 = 0, s1 = 1 } = o; let s = fillP(curve(T.strip((u) => q * (.12 + .16 * sin(u * 23 + seed)), q * 1.4, s0, s1, 12)), C.s) + fillP(curve(T.strip(q * .72, q * 1.4, s0, s1, 8)), C.d, .75);
  s += fillP(curve(T.strip(-q * .28, -q * .42, lerp(s0, s1, .08), lerp(s0, s1, .92), 8)), C.l, .85);                                       // the ridge of the bone
  s += fillP(curve(T.strip((u, v) => q * (.06 + .08 * v), (u, v) => q * (.06 + .08 * v + .13 * sin(v * Math.PI)), lerp(s0, s1, .16), lerp(s0, s1, .8), 7)), C.d, .8);     // the groove between two bones
  let c = ""; for (let i = 0; i < cracks; i++) { const a = lerp(s0, s1, (i + .3 + .4 * hash(seed + i * 3)) / cracks), g = hash(seed + i * 7) > .5 ? 1 : -1, z = 26 / T.len; c += poly(T.line([[a, g], [a + z * .5, g * .55], [a + z * .1, g * .2], [a + z * .8, -g * .15]]), false) + poly(T.line([[a + z * .5, g * .55], [a + z * 1.1, g * .5]]), false); } s += lineP(c, C.crack, 2.3) + `<g transform="translate(1.6 1.8)">${lineP(c, C.l, 1.1, .6)}</g>`;
  if (veins) { let v = ""; const m = Math.max(4, Math.round(T.len * (s1 - s0) / 60)), Q = Array.from({ length: m + 1 }, (_, i) => [lerp(s0, s1, i / m), (hash(seed * 2 + i * 5) - .5) * .95]); v += curve(T.line(Q), false); for (let i = 1; i < m; i += 2) { const [a, b] = Q[i], z = 34 / T.len; v += curve(T.line([[a, b], [a + z * .6, b + (b > 0 ? -.4 : .4)], [a + z * 1.5, b + (b > 0 ? -.75 : .75)]]), false); } s += lineP(v, C.vein, 4.2, .6 * veins) + lineP(v, C.veinL, 1.5, .85 * veins); }
  return s + (rim ? fillP(curve(T.strip(-q * .8, -q * 1.02, lerp(s0, s1, .03), lerp(s0, s1, .97), 8)), C.rim, .8) : "");
}
const knob = (p, r, a) => curve(H.orient([[1.12, 0], [.75, .72], [0, .96], [-.8, .68], [-1.1, 0], [-.72, -.74], [.05, -1], [.82, -.66]].map(([x, y]) => { const q = rotP([x * r, y * r], a); return [p[0] + q[0], p[1] + q[1]]; })));
const angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R;
const knobPaint = (p, r, a, C) => { const f = (x, y) => { const q = rotP([x * r, y * r], a); return [p[0] + q[0], p[1] + q[1]]; }; return fillP(curve([[-.5, -.5], [.1, -.72], [.6, -.36], [.2, -.3], [-.3, -.1]].map(([x, y]) => [p[0] + x * r, p[1] + y * r])), C.l, .85) + lineP(curve([f(-.75, .5), f(-.5, .05), f(-.7, -.5)], false) + curve([f(.75, .55), f(.52, .05), f(.72, -.5)], false), C.crack, 2.8); };
// one arm: shoulder, first elbow, second elbow, then the forearm runs along a route round the chair like a snake
function arm(S, E1, E2, route, prog, o) {
  const { C, q, seed, side, split = null, curl, spread, hw = 88, w = 7.5, t = 0, lift = 0, len = 1 } = o, U = tube([S, L2(S, E1, .5).map((v, i) => v + [q * 6, -10][i]), E1], [42, 32, 26, 25, 31]), D = tube([E1, L2(E1, E2, .35).map((v, i) => v - (i ? 0 : q * 14)), L2(E1, E2, .72).map((v, i) => v + (i ? 0 : q * 5)), E2], [32, 26, 23, 23, 30]);
  const a1 = angOf(S, E1), a2 = angOf(E1, E2), RT = tube(route, [1, 1]), sE = clamp(prog, .08, 1), pts = Array.from({ length: 13 }, (_, i) => { const s = sE * i / 12, p = RT.pos(s), n = RT.nrm(s), wv = sin(t * .9 + s * 7 + seed) * 5 * s; return [p[0] + n[0] * wv, p[1] + n[1] * wv]; }), Fo = tube(pts, WF, 18), wr = Fo.pos(1), ang = angOf(Fo.pos(.93), wr) + (o.turn ?? 0), h = H.demonHand({ wrist: Fo.pos(.985), ang, w: hw, curl, spread, side, len, lift, slim: .92 });
  const upper = solid([U.d, D.d, knob(E1, 38, (a1 + a2) / 2), knob(E2, 35, a2), Fo.len * .2 > 40 ? curve(Fo.strip(-1, 1, 0, Math.min(1, 90 / Fo.len), 4)) : ""], { fill: C.b, w, inner: limbPaint(U, C, o.qU ?? q, { seed, cracks: 4 }) + limbPaint(D, C, q, { seed: seed + 3, cracks: 9 }) + knobPaint(E1, 38, (a1 + a2) / 2, C) + knobPaint(E2, 35, a2, C) });
  const piece = (s0, s1, hand, root) => { const T = Fo, ds = [curve(T.strip(-1, 1, s0, s1, Math.max(4, Math.round(18 * (s1 - s0)))))]; if (root) ds.push(knob(E2, 35, a2)); if (hand) ds.push(...h.ds); return solid(ds, { fill: C.b, w, inner: limbPaint(T, C, o.qF ?? q, { seed: seed + 7, cracks: Math.max(3, Math.round(T.len * (s1 - s0) / 70)), s0, s1 }) + (root ? knobPaint(E2, 35, a2, C) : "") + (hand ? H.handInner(h, C, { veins: 1 }) : "") }); };
  let back = "", front = ""; if (split == null) front = piece(0, 1, true, true); else { const s = split / sE; if (s >= .97) back = piece(0, 1, true, true); else { back = piece(0, Math.min(1, s + 60 / Fo.len), false, true); const e = Math.max(0, s - 6 / Fo.len), c = piece(e, 1, true, false); front = c; } }
  return { upper, back, front, h, wrist: wr, Fo, U, D };
}

export function beastBody(o) {
  const { rise = 1, breath = 0, sway = 0, t = 0, arms = 1, snatch = 0, chair = [560, 1420, 470], C, neckTo = [560, 540], talk = 0 } = o, br = sin(breath * TAU), sy = sin(sway * TAU), up = lerp(.34, 1, sm(0, 1, rise)), R = ([x, y], f = 1) => [x + sy * 7 * f * clamp((900 - y) / 800), (y < 720 ? 720 - (720 - y) * up : y) - br * 7 * f * clamp((760 - y) / 600)], sw = sin(t * .7) * .8 + sin(t * 1.3 + 1) * .4;
  let far = "", s = "";
  const [cx, cy, cw] = chair, dx = cx - 560, dy = cy - 1420, wd = cw / 470;
  // the skirt: two torn layers down to the floor, the hem of men's hair
  const dT = [mix(C.ragS, C.ragD, .5), C.ragD, C.ragS, mix(C.ragD, C.d, .6)], mT = [mix(C.rag, C.ragS, .55), mix(C.ragS, C.ragD, .45), C.rag, C.ragD];
  const low = ragPanel({ T: [R([96, 660]), [330, 720], [620, 760], R([880, 680])], B: [[-30, 1660], [150, 1716], [360, 1700], [620, 1720], [800, 1690], [905, 1640]], seed: 21, folds: 13, tears: 13, tear: .05, C, tone: dT, holes: 3, lit: .7, sway: sw * .5, gold: [[.03, .8, .3, .83, 26, .4, 10], [.72, .82, .97, .8, 24, .5, 8]], tufts: [[.03, 128, 54, 108], [.1, 150, 60, 100], [.18, 132, 56, 94], [.26, 150, 58, 88], [.34, 128, 50, 94], [.74, 130, 50, 88], [.81, 146, 56, 84], [.885, 134, 56, 80], [.96, 140, 52, 76]] });
  const mid = ragPanel({ T: [R([120, 600]), [330, 640], [640, 660], R([870, 600])], B: [[24, 1150], [130, 1232], [280, 1290], [420, 1180], [560, 1120], [690, 1170], [800, 1210], [862, 1110]], seed: 33, folds: 12, tears: 12, tear: .1, C, tone: mT, holes: 4, lit: .8, sway: sw * .7, gold: [[.04, .74, .27, .84, 27, .25, 10]], tufts: [[.05, 118, 48, 100], [.13, 128, 52, 94], [.215, 118, 48, 90], [.9, 116, 46, 84], [.965, 104, 42, 80]] });
  far += low.svg + mid.svg;
  // the open chest: ribs, and the years behind them
  const rb = 1 + br * .025, rx = (x) => 566 + (x - 566) * rb, cav = [[470, 560], [660, 560], [770, 640], [806, 780], [780, 930], [700, 1070], [570, 1120], [436, 1070], [352, 930], [328, 780], [366, 640]].map(([x, y]) => R([rx(x), y])), gp = .72 + .2 * sin(t * 1.1) * .5 + .18 * talk;
  let g = "", rib = [], rl = "", rr = ""; g += fillP(curve([[566, 660], [700, 700], [752, 820], [716, 970], [566, 1060], [418, 970], [380, 820], [432, 700]].map(([x, y]) => R([rx(x), y]))), mix(C.throat, C.maw, .35)) + fillP(curve([[566, 720], [660, 750], [700, 850], [660, 950], [566, 1010], [470, 950], [432, 850], [470, 750]].map(([x, y]) => R([rx(x), y]))), C.throat, gp + .1) + fillP(curve([[566, 770], [640, 800], [656, 860], [620, 930], [566, 960], [510, 930], [476, 860], [492, 800]].map(([x, y]) => R([rx(x), y]))), C.throatL, gp);
  for (const q of [-1, 1]) for (let i = 0; i < 7; i++) { const y = 662 + i * 58, e = 224 - Math.abs(i - 2.2) * 17, P = [[566 + q * 20, y + 40], [566 + q * e * .45, y + 34], [566 + q * e * .86, y + 2], [566 + q * e * 1.04, y - 44], [566 + q * e * .96, y - 84]].map(([a, b]) => R([rx(a), b])), T = tube(P, [8, 13, 13, 11, 6], 7); rib.push(curve(H.orient(T.strip(-1, 1, 0, 1, 7)))); rl += curve(T.strip(q * -.75, q * -.3, .1, .9, 6)); rr += curve(T.strip(q * .1, q * 1.3, 0, 1, 6)); }
  const st = tube([R([566, 640]), R([572, 860]), R([562, 1080])], [16, 13, 6], 6);
  far += solid(curve(cav), { fill: C.maw, w: 7, inner: g + solid([...rib, curve(H.orient(st.strip(-1, 1, 0, 1, 6)))], { fill: C.b, w: 5, grain: false, swell: false, inner: fillP(rr, C.s) + fillP(rl, C.l, .7) + fillP(curve(st.strip(.1, 1.4)), C.s) }) });
  // arms down to the second elbow
  const SL = R([236, 500]), SR = R([862, 480]), sl = sin(t * .5) * 5, E1L = R([76 + sl, 262]), E1R = R([996 - sl, 238]), E2L = [54 + dx * .3 + sl * .5, 960 + sin(t * .6 + 1) * 7 + dy * .5], E2R = [1030 + dx * .3 - sl * .5, 902 + sin(t * .55) * 7 + dy * .5];
  const hx = cx + cw / 2, jerk = snatch > 0 ? sm(0, .07, snatch) * lerp(1, .55, sm(.5, 1, snatch)) : 0, ar = sm(0, 1, arms), CR = (x, y) => [cx + (x - 560) * wd, cy + (y - 1420)];
  const rR = [E2R, [1024 + dx, 1100 + dy], [958 + dx, 1262 + dy], CR(824, 1368), CR(690, 1398), CR(560, 1404), CR(430, 1396)], rL = [E2L, [150, 1130 + dy], CR(360, 1290), CR(600, 1420), [hx + 40, 1520 + dy], [hx + 122, 1600 + dy], [hx + 92, 1676 + dy], [hx - 40, 1704 + dy], [hx - 220, 1700 + dy], [hx - 360, 1690 + dy]];
  const RL = tube(rL, [1, 1]); let sp = 0, mx = -1e9; for (let i = 0; i <= 60; i++) { const p = RL.pos(i / 60); if (p[0] > mx) { mx = p[0]; sp = i / 60; } } sp -= .035;
  const aR = arm(SR, E1R, E2R, rR, lerp(.4, .76, ar) - jerk * .2, { C, q: 1, seed: 5, side: -1, curl: lerp(.32, .2, ar) + jerk * .5 + sin(t * .9) * .05, spread: .42 + .35 * jerk, t, turn: jerk * 26 - 3, len: 1.08 }), aL = arm(SL, E1L, E2L, rL, lerp(.26, .86, ar), { C, q: -1, qF: 1, seed: 9, side: 1, curl: .22 + sin(t * .8 + 2) * .05, spread: .45, t, split: sp, turn: 4, len: 1.08 });
  far += aL.upper + aR.upper;
  // cloth that hangs from the long arms
  let tt = ""; for (const [T, q, sd] of [[aL.U, -1, 3], [aR.U, 1, 11]]) for (let i = 0; i < 6; i++) { const p = T.at(.42 + i * .1, q * .4); tt += tatter({ x: p[0], y: p[1] + 14, len: (70 + 120 * hash(sd + i)) * lerp(.6, 1, rise), w: 17 + 9 * hash(sd * 2 + i), seed: sd + i, sway: sw * 9, C, tone: i % 2 ? C.rag : C.ragS }); }
  for (const [T, sd] of [[aL.D, 5], [aR.D, 17]]) for (let i = 0; i < 4; i++) { const p = T.at(.05 + i * .055, 0); tt += tatter({ x: p[0] + (i - 1.5) * 9, y: p[1], len: 60 + 150 * hash(sd + i * 3), w: 15 + 9 * hash(sd + i), seed: sd + i, sway: sw * 9, C, tone: i % 2 ? C.ragS : C.rag }); }
  far += tt;
  // the back: a bridge of cloth over a spine
  const Sp = [[572, 400], [570, 300], [545, 190], [476, 112], [380, 86], [282, 118], [204, 206]].map((p) => R(p)), hemL = [[452, 590], [360, 700], [270, 772], [190, 800], [118, 760], [104, 660]].map((p) => R(p)), hemR = [[1000, 610], [930, 700], [830, 690], [740, 640], [676, 580]].map((p) => R(p));
  const PL = ragPanel({ T: Sp, B: hemL, bulge: (u) => lerp(-26, 74, sm(.2, 1, u)) * up, seed: 45, folds: 13, tears: 10, tear: .2, C, holes: 3, lit: 1, sway: sw, gold: [[.06, .82, .5, .86, 30, .22, 11], [.08, .3, .3, .42, 22, .45, 7]], tufts: [[.32, 104, 44, 94], [.47, 116, 48, 92], [.62, 104, 44, 92], [.78, 110, 44, 96]] });
  const PR = ragPanel({ T: [Sp[3], Sp[2], Sp[1], Sp[0]], B: hemR, bulge: (u) => lerp(118, 20, sm(0, 1, u)) * up, seed: 57, folds: 10, tears: 8, tear: .2, C, holes: 2, lit: 1, sway: sw, gold: [[.1, .84, .8, .8, 30, .25, 11]], tufts: [[.14, 100, 42, 86], [.32, 112, 46, 90], [.5, 96, 42, 90]] });
  far += PL.svg + PR.svg;
  // shoulder blades and ribs that push through the cloth
  let bl = ""; for (const [P, a] of [[PL.P, [[.34, .28], [.5, .36], [.52, .6], [.36, .66], [.26, .46]]], [PR.P, [[.5, .26], [.3, .34], [.26, .58], [.46, .64], [.6, .46]]]]) { const q = a.map(([u, v]) => P(u, v)), lo = a.slice(2).concat(a.slice(0, 1)).map(([u, v]) => P(u, v)); bl += fillP(curve(q), C.ragL, .5) + brush(lo, [1, 6, 7, 1], C.ragD, .9, 6); }
  for (const [P, us] of [[PL.P, .16], [PR.P, .84]]) for (let i = 0; i < 4; i++) { const v = .24 + i * .13, d = us < .5 ? 1 : -1; bl += brush([P(us - d * .08, v - .02), P(us + d * .05, v + .02), P(us + d * .2, v + .1)], [1, 5.5, 1], C.ragD, .85, 5) + brush([P(us - d * .06, v - .05), P(us + d * .05, v - .015), P(us + d * .17, v + .055)], [1, 3.4, .6], C.ragL, .9, 5); }
  far += bl;
  // vertebrae: from the neck over the top of the bridge
  const ST = tube(Sp, [1, 1]), VN = 14; let vs = ""; for (let i = VN - 1; i >= 0; i--) { const s0 = lerp(.03, .985, (i / (VN - 1)) ** .92), p = ST.pos(s0), a = ST.nrm(s0), out = [a[0], a[1]], z = lerp(32, 15, sm(.1, 1, s0)), f = [-a[1], a[0]], lean = lerp(.1, 1, sm(.3, .62, s0)), k2 = (x, y) => [p[0] + f[0] * x * z + out[0] * y * z * 1.0, p[1] + f[1] * x * z + out[1] * y * z]; const face = 1 - lean; void face;
    // facing us: a blunt knuckle with two wings; on the ridge: a thorn under stretched cloth
    const up2 = lerp(.7, 1.75, lean), body = [k2(-.7, -.8), k2(-.42, .1 * lean), k2(-.12, up2), k2(.22, up2 * .92), k2(.6, .2), k2(.72, -.8), k2(0, -1.05)];
    vs += brush([k2(-.2, -2.3), k2(.1, -1.2), k2(0, -.4)], [1, 5, 3], C.ragD, .8 * (1 - lean * .4), 4) + solid(curve(H.orient(body), true, .4), { fill: C.b, w: 4.6, grain: false, inner: fillP(curve([k2(.05, 2), k2(.18, .6), k2(-.1, -.2), k2(.1, -1.4), k2(1.2, -1), k2(1, 1)]), C.s) + fillP(curve([k2(-.5, -.2), k2(-.16, up2 * .9), k2(-.02, up2 * .5), k2(-.24, -.3)]), C.l, .95) + lineP(curve([k2(-.8, -.35), k2(-.2, -.12), k2(.3, -.3), k2(.8, -.2)], false), C.crack, 2.2) }) + brush([k2(-1, -.6), k2(-1.8, -.9), k2(-3, -.5)], [2.4, 2.6, .4], C.ragD, .8, 4) + brush([k2(1, -.6), k2(1.9, -.9), k2(3, -.5)], [2.4, 2.6, .4], C.ragD, .8, 4); }
  // ice light along the bridge
  const rl2 = [PR.P(0, .06), PR.P(0, .2), PR.P(0, .4), PR.P(0, .6), PR.P(0, .8), PR.P(0, .95)].map(([a, b]) => [a - 4, b + 5]), rl3 = [.55, .7, .85, 1].map((u) => ST.pos(u)).map(([a, b]) => [a + 2, b + 7]); far += brush(rl2, [1, 4, 5, 4, 1], C.rim, .85, 7) + brush(rl3, [1, 3, 3, 1], C.rim, .7, 5);
  // the neck comes out of a high torn collar and hangs down to the head
  const c0 = Sp[0], nk = tube([[c0[0], c0[1] - 6], L2(c0, neckTo, .5).map((v, i) => v + (i ? 0 : 8)), neckTo], [44, 36, 40], 6); let nv = ""; for (let i = 0; i < 4; i++) { const p = nk.at(.2 + i * .22, 0); nv += solid(curve([[p[0] - 15, p[1] + 7], [p[0] - 9, p[1] - 10], [p[0] + 9, p[1] - 10], [p[0] + 15, p[1] + 7], [p[0], p[1] + 13]]), { fill: C.l, w: 3, grain: false, swell: false, inner: fillP(curve([[p[0] - 2, p[1] - 14], [p[0] + 1, p[1] + 16], [p[0] + 20, p[1] + 12], [p[0] + 18, p[1] - 12]]), C.b) }); }
  far += solid(nk.d, { fill: C.b, w: 7, inner: fillP(curve(nk.strip(-1.4, -.35)), C.s) + fillP(curve(nk.strip(.5, 1.4)), C.s) + fillP(lens([nk.at(0, -.6), nk.at(.5, -.5), nk.at(1, -.66)], 3) + lens([nk.at(0, .55), nk.at(.5, .45), nk.at(1, .6)], 3), C.d) + nv });
  const co = [[-86, -22], [-52, -58], [0, -70], [54, -58], [88, -20], [82, 26], [70, 44], [58, 30], [44, 58], [26, 38], [6, 52], [-14, 36], [-34, 60], [-50, 34], [-68, 46], [-82, 22]].map(([a, b]) => [c0[0] + a, c0[1] + b * lerp(.7, 1, up)]);
  far += solid(curve(co, true, .35), { fill: C.rag, w: 6.5, inner: fillP(curve([[-86, -30], [-40, -10], [0, 6], [44, -8], [88, -30], [90, 80], [-90, 80]].map(([a, b]) => [c0[0] + a, c0[1] + b + 18])), C.ragS) + spray([[-72, -8], [-38, -26], [0, -32], [38, -26], [74, -8]].map(([a, b]) => [c0[0] + a, c0[1] + b]), { size: 17, seed: 8, C, wear: .2, n: 9 }) + fillP([-60, -22, 18, 56].map((a) => lens([[c0[0] + a * .8, c0[1] - 50], [c0[0] + a, c0[1] - 6], [c0[0] + a * 1.05, c0[1] + 44]], 2)).join(""), INK, .8) });
  const smk = jerk > 0 ? [0, 1, 2].map((i) => smokeCurl({ x: aR.h.tips[i + 1][0], y: aR.h.tips[i + 1][1], u: clamp(snatch * 1.04 - i * .03), k: 210, t, n: 1, seed: 3 + i * 5 })).join("") : "";
  return { far, wrap: aL.back, hands: aL.front + aR.front + smk, at: { collar: c0, handL: aL.h.mid, handR: aR.h.mid, tipL: aL.h.tip, tipR: aR.h.tip, elbows: [E1L, E2L, E1R, E2R], shoulders: [SL, SR], wrists: [aL.wrist, aR.wrist], cav: [566, 850] }, handGeo: [aL.h, aR.h] };
}
