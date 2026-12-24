// Say "black" (the Karakoncolos): THE ROOM, every view of it, and its firelight. R1 (Opus 5.6), 24 Dec 2026. FIRE typed from key-i6; framings = legend-kk-plan.mjs, colours = legend-kk-look.mjs.
// ============================== USAGE ==============================
//   import { room } from "./legend-kk-room.mjs";   per frame: KK.resetIds(); KK.mood("fire") FIRST (DAY: KK.mood("day")); const R = room("FIRE", { t });
//   draw order: R.back -> people + creature -> R.front -> R.light (gloom + warm light: lies over people too, keep it) -> KK.grade() KK.vignette() KK.grain(seed).   A push = one <g transform="${KP.push(...)}"> round all of it. 120 px past every edge.
//   VIEWS (shots)  DAY 6B | GAP 21 | FIRESIDE 22 | WALL 23 25 | NEAR 24 25 | RISE 26 | WINDOW 27 | FIRE 28 29
//   o  t seconds     fire 0..1 (how strong the firelight is; default 1)     light 0..1 (the tiny far lantern outside the window, default 1; 0 = none; DAY and views without a window: nothing)     lightAt [x, y]     swing deg (its swing: give it 10 * sin(t * 2.2))
//      snowOut 0..1 (snow that drives past the window, .75)     chestOpen 0..1 (DAY, FIRESIDE, RISE, FIRE; default shut)     dayIn 0..1 (sun; DAY has 1 by itself)
//   DAY   back = room + inside of the chest, front = the front of the chest (and its lid while it is low): the mother and her hand with the comb go BETWEEN. Kneel her left of or behind the chest. chestOpen 1 -> 0 shuts it in one piece (0.3 s).
//   GAP   front = the two dark door boards, the ring, the snow on the sill: the shawl before the fire goes between. The door that swings open: slide R.front's group yourself or cut to FIRESIDE.
//   WALL  the calm plaster at the right is empty on purpose: draw the two shadows after R.back, inside R.at.shadowWall [x0, y0, x1, y1] (flat shape, KK.M.ceilD, opacity about .5, multiply), then the shawl, then Gul.
//   NEAR  only the red cloth in slanting folds, still, flowers all over. 145 KB (over the 90 of the brief): keep the rest of the frame light.     RISE  the shut chest at the right, dark wall for the comb.
//   returns { back, front, light, at }.  at.k = the breath of the fire this frame (.6 .. 1.15): multiply rims, the light through the palm, the eyes' glint with it.
//     at (screen px, by view): fire [x, y] | floor (y of the wall line or the feet) | win [x0, y0, x1, y1] | lantern | chest { rim, in, lock } (where the comb goes in) | chestBox | pan | rug | stool (its seat) | pillow | shadowWall | hearth | gap | comb | sill
//   Size of the set alone: 93 .. 194 KB. Pure function of (view, o, mood). Test: node legend-kk-sets-proof.mjs check
// ===================================================================
import * as KK from "./legend-kk-look.mjs";
import * as KP from "./legend-kk-plan.mjs";
import * as KT from "./legend-kk-props.mjs";
import { shawlCloth } from "./folklore/cast/kk-shawl.mjs";
import { fire as logFire, flicker } from "./folklore/elements/fire.mjs";
const { M, E, INK, mix, hash, lerp, clamp } = KK;
const { fill, line, poly, open, soft, face, rect, form, pen, clip, wobL, wobP, boards, timber, stones, plaster, crack, hatch, shade, glow, r1, r2, sm, J, blobAt, disc } = KT;
const K = (x, y) => KP.key(x, y);
// the room's own mix: at night the firelight colours are cooled and greyed by the dark (key-i6), in the morning they are plain
const S = {};
function tones(o) {
  const md = KK.moodNow(), w = (m) => (md.a === m ? 1 - md.u : 0) + (md.b === m ? md.u : 0), nt = clamp(1 - w("day") - (o.dayIn ?? 0) * 0.5), c = (a, b, u) => mix(M[a], M[b], u * nt), g = (h, u) => mix(h, M.leaf, u * nt);
  Object.assign(S, { nt, wall: g(c("wall", "stoneL", 0.4), 0.16), wallL: g(c("wallL", "stoneL", 0.3), 0.1), wallD: g(c("wallD", "stoneD", 0.55), 0.12), base: c("base", "stoneL", 0.42), baseD: c("baseD", "stoneD", 0.6), baseL: c("baseL", "stoneL", 0.45), floor: g(c("floor", "stoneL", 0.18), 0.2), floorD: g(c("floorD", "stoneD", 0.4), 0.1), floorL: g(c("floorL", "stoneL", 0.12), 0.14), beam: c("ceil", "stoneL", 0.26), beamD: c("ceilD", "stoneD", 0.4), beamL: c("chestL", "stoneL", 0.4), ceil: mix(c("ceilD", "stone", 0.4), M.ceil, 0.25 + 0.5 * (1 - nt)), ceilD: mix(M.ceilD, INK, 0.3 * nt), ceilL: c("ceil", "stoneL", 0.35), wood: mix(M.chest, M.ceil, 0.4) });
  M.frame2 = mix(mix(M.chest, M.ceil, 0.4), M.stoneL, 0.24 * nt); return S;
}
const WOOD = () => ({ c: S.beam, d: S.beamD, l: S.beamL }), PL = (o) => ({ c: S.wall, d: S.wallD, l: S.wallL, ...o }), FL = (o) => ({ c: S.floor, d: S.floorD, l: S.floorL, ...o }), CE = (o) => ({ c: S.ceil, d: S.ceilD, l: S.ceilL, ...o });
// the stone foot of the wall: plaster has fallen off it in a ragged line. top y0 (ragged), bottom y1; islands of plaster still stick to it
const foot = (x0, x1, y0, y1, sz, sd, amp = 40) => { const n = Math.round((x1 - x0) / 58), T = wobP(wobL([x0, y0], [x1, y0 + 6], sd, amp, n), sd, 7, 26).slice(0, -Math.round((x1 - x0) / 26)), T1 = [...T.filter((p) => p[0] >= x0 - 1), [x1, y0]], d = poly([...T1, [x1, y1], [x0, y1]]); let isl = ""; for (let i = 0; i < (x1 - x0) / 260; i++) isl += poly(wobP(blobAt(x0 + (x1 - x0) * hash(sd + i * 3), lerp(y0 + sz * 0.5, y1, hash(sd + i * 5)), sz * (0.4 + 0.5 * hash(sd + i)), sz * (0.24 + 0.24 * hash(sd + i * 7)), sd + i * 9, 13, 0.3), sd + i, 4, 16));
  return stones(d, [x0, y0 - amp, x1, y1], sz, { c: S.base, d: S.baseD, l: S.baseL, tint: M.floorD, sd, w: 4, over: `<g transform="translate(5 7)">${fill(isl, INK, 0.4)}</g>` + fill(isl, mix(S.wall, S.wallD, 0.4)) + `<g transform="translate(-2 -3)">${line(isl, S.wallL, 3, 0.5)}</g>` + line(isl, INK, 2.6, 0.7) }) + fill(poly([...T1.map(([x, y]) => [x, y + 3]), ...T1.map(([x, y], i) => [x, y + 15 + 9 * hash(sd + i)]).reverse()]), INK, 0.45) + line(open(T1.map(([x, y]) => [x, y - 3])), S.wallL, 5, 0.7) + line(open(T1), INK, 3.2, 0.85); };
// a floor of wide boards that run away from us: y0 = the wall line
const floorB = (y0, y1, vp, o = {}) => { const s = (y1 - y0) , a = o.x0 ?? -160, b = o.x1 ?? 1240, sp = o.sp ?? 0.5, f = face([a, y0], [b, y0], [b + (b - vp) * sp, y1], [a - (vp - a) * sp, y1]); return boards(f, FL({ n: o.n ?? 9, sd: o.sd ?? 6, w: 5, gr: 8, joints: 0.7, nails: 1, knots: 0.6 })) + fill(poly([[a, y0], [b, y0], [b, y0 + s * 0.09], [600, y0 + s * 0.06], [a, y0 + s * 0.12]]), INK, 0.4) + line(open(wobL([a, y0], [b, y0], 5, 2)), INK, 6); };
// ================================================================ the light of the fire
function warm(t, x, y, r, a, k, o = {}) { const br = 0.9 + 0.1 * k; return glow(x, y, r * (0.97 + 0.03 * k), E.glow, a * br, o.sq ?? 1) + glow(x, y, r * 0.55, E.flame, a * 0.55 * br, o.sq ?? 1); }
// thick brown dark: everything far from the fire sinks away (never pure black). (x, y) = the fire
const DARK = "#231a1a"; function gloom(x, y, r, a, sq = 1) { const id = KK.uid("gl"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r1(x)}" cy="${r1(y / sq)}" r="${r}" gradientTransform="scale(1 ${sq})">${[0, 0.3, 0.5, 0.7, 0.86, 1].map((u) => `<stop offset="${u}" stop-color="${DARK}" stop-opacity="${r2(a * sm((u - 0.18) / 0.82))}"/>`).join("")}</radialGradient><rect x="-160" y="-160" width="1400" height="2240" fill="url(#${id})" style="mix-blend-mode:multiply"/>`; }
// boards overhead + the beams that come toward us. W0, W1 = the line where the wall ends; bm: [from (on the wall), to (above us), w0, w1, seed]
const ceiling = (W0, W1, bm) => boards(face([W0[0] - 100, -170], [W1[0], -170], W1, W0), CE({ dir: "h", n: 6, sd: 3, w: 5, gr: 10, joints: 0.6, nails: 1, knots: 0.8 })) + bm.map(([a, b, w0, w1, sd]) => timber(...a, ...b, w0, w1, { ...WOOD(), under: 20, lit: -1, sd, w: 6, gr: 13, knots: 2 })).join("");
// a shelf with copper on it: x0..x1, y = its top
const shelf = (x0, x1, y, o) => { const w = x1 - x0; return fill(poly([[x0 + 20, y + 30], [x1 + 34, y + 30], [x1 + 30, y + 62], [x0 + 30, y + 58]]), INK, 0.36) + [0.12, 0.88].map((u) => form(poly([[x0 + w * u - 12, y + 24], [x0 + w * u + 12, y + 24], [x0 + w * u + 8, y + 76], [x0 + w * u - 8, y + 70]]), S.beamD, 4.5)).join("") + KT.copperPot({ x: x0 + w * 0.22, y: y + 4, k: w * 0.27 }) + KT.copperPan({ x: x0 + w * 0.86, y: y + 200, k: w * 0.22 }) + bowls(x0 + w * 0.52, y, w * 0.25) + jug(x0 + w * 0.78, y, w * 0.2) + timber(x0, y + 14, x1, y + 14, 28, 28, { ...WOOD(), w: 5, sd: 31, gr: 9 }); };
const bowls = (x, y, k) => [[0, 1, 0.34], [-0.2, 0.86, 0.3], [-0.38, 0.74, 0.26]].map(([dy, s0, h], i) => { const c = [S.baseL, M.copper, M.rugC][i], yy = y + dy * k * 0.8, r = k * 0.5 * s0; return form(soft([[x - r, yy - h * k], [x + r, yy - h * k], [x + r * 0.86, yy - h * k * 0.4], [x + r * 0.4, yy], [x - r * 0.4, yy], [x - r * 0.86, yy - h * k * 0.4]]), c, 4, fill(poly([[x + r * 0.2, yy - k], [x + r * 1.2, yy - k], [x + r * 1.2, yy], [x - r * 0.1, yy]]), INK, 0.3), i); }).join("");
const jug = (x, y, k) => pen(`M${r1(x + k * 0.24)} ${r1(y - k * 0.95)}c${r1(k * 0.5)} 0 ${r1(k * 0.4)} ${r1(k * 0.55)} ${r1(k * 0.08)} ${r1(k * 0.55)}`, 11, 2) + line(`M${r1(x + k * 0.24)} ${r1(y - k * 0.95)}c${r1(k * 0.5)} 0 ${r1(k * 0.4)} ${r1(k * 0.55)} ${r1(k * 0.08)} ${r1(k * 0.55)}`, S.baseL, 5) + form(soft([[x - k * 0.22, y - k * 1.2], [x + k * 0.24, y - k * 1.24], [x + k * 0.16, y - k * 0.86], [x + k * 0.4, y - k * 0.5], [x + k * 0.36, y - k * 0.08], [x + k * 0.1, y], [x - k * 0.2, y], [x - k * 0.42, y - k * 0.14], [x - k * 0.4, y - k * 0.52], [x - k * 0.16, y - k * 0.86]]), S.base, 4, fill(poly([[x + k * 0.05, y - k * 1.4], [x + k, y - k * 1.4], [x + k, y + 9], [x - k * 0.05, y + 9]]), INK, 0.32) + line(open([[x - k * 0.4, y - k * 0.36], [x + k * 0.4, y - k * 0.36]]), M.copper, 6, 0.8), 3);
// THE OPEN HEARTH of the house: plastered, a pointed arch, a hood that narrows to the ceiling, a wooden shelf, a kettle on a chain. box = arch + jambs (x0 y0 x1 y1 = the floor)
function ocak(t, { box: [x0, y0, x1, y1], fire: f0 = 1, k = 1, sd = 1 }) {
  const w = x1 - x0, h = y1 - y0, m = (x0 + x1) / 2, a0 = x0 + w * 0.15, a1 = x1 - w * 0.15, ay = y0 + h * 0.24, sp = y0 + h * 0.55, L = (c, u) => mix(c, "#ffb066", u * clamp(k)), op = `M${r1(a0)} ${r1(y1)}V${r1(sp - h * 0.05)}C${r1(a0)} ${r1(ay + h * 0.07)} ${r1(m - w * 0.22)} ${r1(ay)} ${r1(m)} ${r1(ay)}C${r1(m + w * 0.22)} ${r1(ay)} ${r1(a1)} ${r1(ay + h * 0.07)} ${r1(a1)} ${r1(sp - h * 0.05)}V${r1(y1)}Z`;
  const f = logFire(t, { x: m, y: y1 - h * 0.05, w: w * 0.56, h: h * 0.44, power: 0.75 * f0, halo: 0, seed: sd + 2 }), hood = poly([...wobL([x0 + w * 0.02, y0 + h * 0.02], [x0 + w * 0.24, -170], 3, 5, 6), ...wobL([x1 - w * 0.24, -170], [x1 - w * 0.02, y0 + h * 0.02], 4, 5, 6)]), bd = poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  let s = fill(poly([[x1, y0 + 20], [x1 + w * 0.12, y0 + 60], [x1 + w * 0.1, y1], [x1, y1]]), INK, 0.4) + form(hood, S.wall, 6, plaster(hood, [x0, -170, x1, y0 + 20], PL({ sd: sd + 60, n: 5, z: 0.8, c: mix(S.wall, S.wallL, 0.3), cracks: [[m + w * 0.1, 200, 160, 96, 5]] })) + fill(poly([[m + w * 0.12, -170], [x1, -170], [x1 + 20, y0 + 20], [m + w * 0.2, y0 + 20]]), S.wallD, 0.62), 5);
  s += form(bd, S.wall, 6, plaster(bd, [x0, y0, x1, y1], PL({ sd: sd + 70, n: 5, z: 0.8, c: mix(S.wall, S.wallL, 0.35), holes: [[x1 - w * 0.03, y1 - h * 0.16, w * 0.09, h * 0.1]], hs: 40 })), 6);
  s += form(op, mix(M.soot, INK, 0.3), 8, fill(poly([[a0, sp - h * 0.3], [a0 + w * 0.09, sp - h * 0.1], [a0 + w * 0.09, y1 - h * 0.08], [a0, y1]]), L(M.soot, 0.45)) + fill(poly([[a1, sp - h * 0.3], [a1 - w * 0.09, sp - h * 0.1], [a1 - w * 0.09, y1 - h * 0.08], [a1, y1]]), L(M.soot, 0.32)) + fill(poly([[a0, y1], [a0 + w * 0.09, y1 - h * 0.08], [a1 - w * 0.09, y1 - h * 0.08], [a1, y1]]), L(M.soot, 0.5)) + stonesBack(a0 + w * 0.09, a1 - w * 0.09, y0 + h * 0.2, y1 - h * 0.08, k) + glow(m, y1 - h * 0.26, w * 0.5, E.glow, 0.75 * clamp(k), 1.2) + line(open([[m, ay - 10], [m, y1 - h * 0.62]]), INK, 6) + KT.copperPot({ x: m, y: y1 - h * 0.44, k: w * 0.22 }) + f.svg, 7);
  s += line(op.replace(/V[^V]*Z$/, `V${r1(y1 - 6)}`), E.fireRim, 6, 0.75 * clamp(k)) + timber(x0 - w * 0.07, y0 + h * 0.05, x1 + w * 0.07, y0 + h * 0.05, h * 0.07, h * 0.07, { ...WOOD(), w: 6, sd: 41, gr: 9, under: 9 }) + jug(x0 + w * 0.72, y0 + h * 0.018, w * 0.2) + bowls(x0 + w * 0.36, y0 + h * 0.018, w * 0.24);
  return { svg: s, at: { fire: [m, y1 - h * 0.26], arch: [a0, ay, a1, y1] } };
}
const stonesBack = (x0, x1, y0, y1, k) => { const d = poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); return stones(d, [x0, y0, x1, y1], 46, { c: mix(M.soot, E.glow, 0.24 * clamp(k)), d: M.soot, l: mix(M.soot, E.flame, 0.4 * clamp(k)), sd: 8, w: 3 }); };
// ================================================================ the views
const V = {
  FIRE(o, k) {
    const t = o.t, A = K(0, 66), B = K(756, 236), W0 = [-160, A[1] - 36], W1 = [1240, B[1] + 34], fy = K(0, 1196)[1], day = o.dayIn;
    let s = boards(face([-260, -170], [1240, -170], W1, W0), CE({ dir: "h", n: 7, sd: 3, w: 5, gr: 12, joints: 0.6, nails: 1, knots: 1 }));
    const wd = poly([...wobL(W0, W1, 4, 3), [1240, fy], [-160, fy]]);
    s += plaster(wd, [-160, 60, 1240, fy], PL({ sd: 5, n: 12, cracks: [[...K(100, 78), 190, 84, 7], [...K(150, 480), 210, 100, 6], [...K(196, 560), 120, 60, 5], [...K(655, 240), 230, 96, 7], [...K(735, 420), 200, 110, 6], [...K(600, 700), 300, 78, 7], [...K(232, 1000), 90, 120, 5], [...K(18, 720), 80, 40, 4]], holes: [[...K(168, 604), 40, 58], [...K(712, 292), 46, 30], [...K(690, 880), 70, 48]], hs: 44, sc: S.base, sD: S.baseD, sl: S.baseL,
      over: fill(poly([W0, W1, [1240, W1[1] + 60], [760, W1[1] - 44], [300, W0[1] + 116], [-160, W0[1] + 70]]), INK, 0.34) }));
    s += foot(-160, 1240, K(0, 1012)[1], fy, 74, 9);
    // beams under the boards, from the wall up to us
    const bm = (a, b, w0, w1, sd) => timber(...K(...a), ...K(...b), w0, w1, { ...WOOD(), under: 22, lit: -1, sd, w: 6, gr: 16, knots: 3 }); s += bm([84, 124], [420, -44], 56, 84, 8) + bm([338, 172], [742, -30], 58, 88, 5) + bm([556, 236], [860, 118], 60, 84, 12);
    const box = [-70, 456, 158, 914], L = [...K(56, 566)]; s += KT.windowPane({ box, t, frame: 30, snowOut: o.snowOut, dayIn: day, bars: [1, 2], light: o.light > 0 ? { x: (o.lightAt ?? [84, 800])[0], y: (o.lightAt ?? [84, 800])[1], a: o.light, swing: o.swing, r: 46 } : null, seed: 6, dens: 1.8, w: 5 });
    s += fill(poly([[-160, 1010], [264, 1010], [240, 1048], [120, 1040], [-160, 1064]]), INK, 0.36);
    // the hanging things: each throws a hard shadow up and to the right of the low fire
    s += fill(disc(84, 1212, 66), INK, 0.36) + KT.copperPan({ x: 64, y: 1229, k: 130 });
    const old = fill(poly([[0, 900], [600, 900], [600, 1600], [0, 1600]]), S.wallD, 0.34); const rg = face(K(101, 734), K(240, 738), K(238, 1003), K(103, 1000), 3, 2); s += fill(poly([K(108, 724), K(250, 728), K(249, 992), K(110, 990)]), INK, 0.36) + KT.kilim(rg, { w: 4.5, rows: 2, fringe: 26, nf: 18, over: old }) + timber(K(94, 733)[0], K(0, 733)[1], K(247, 737)[0], K(0, 737)[1], 13, 13, { ...WOOD(), w: 4, knots: 0, gr: 3 });
    s += floorB(fy, 2060, 500, { n: 13, sp: 0.75 });
    const cy = 1583; s += fill(poly([[840, 1722], [900, 1690], [1240, 1690], [1240, 1766], [930, 1764]]), INK, 0.5); const ch = KT.chest({ x: 1072, y: cy, k: 356, open: o.chestOpen }); s += ch.back + ch.front;
    const light = gloom(300, 1300, 1560, 0.84 * S.nt) + warm(t, 170, 1620, 1150, 0.2 * o.fire, k);
    return { back: s, front: "", light, at: { win: box, lantern: o.lightAt ?? [84, 800], pan: [64, 1229], rug: K(170, 868), chest: ch.at, chestBox: [887, 1443, 1250, 1712], floor: fy, fire: [170, 1560] } };
  },
  // the same room this morning: wider, friendly
  DAY(o, k) {
    const t = o.t, fy = 1262, W0 = [-160, 214], W1 = [1240, 322]; let s = ceiling(W0, W1, [[[-20, 268], [330, -90], 52, 76, 8], [[330, 296], [760, -80], 54, 80, 5], [[690, 322], [1230, 20], 56, 82, 12]]);
    s += plaster(poly([...wobL(W0, W1, 4, 3), [1240, fy], [-160, fy]]), [-160, 200, 1240, fy], PL({ sd: 5, n: 10, cracks: [[330, 330, 190, 84, 6], [980, 360, 210, 96, 6], [370, 800, 130, 80, 5]], holes: [[1010, 470, 44, 28]], hs: 40, over: fill(poly([W0, W1, [1240, W1[1] + 50], [700, W1[1] - 6], [300, W0[1] + 86], [-160, W0[1] + 60]]), S.wallD, 0.6) + fill(poly([[330, 470], [640, 560], [900, 900], [860, fy], [560, fy], [420, 800]]), S.wallL, 0.35) })) + foot(-160, 1240, 1120, fy, 66, 9, 30);
    const box = [18, 432, 248, 806]; s += KT.windowPane({ box, t, frame: 32, snowOut: o.snowOut * 0.16, dayIn: o.dayIn, bars: [2, 2], light: null, seed: 6 }) + fill(poly([[-60, 884], [330, 884], [306, 914], [140, 908], [-60, 924]]), INK, 0.28);
    s += fill(disc(98, 1050, 50), INK, 0.28) + KT.copperPan({ x: 84, y: 1062, k: 104 }) + fill(poly([[186, 924], [322, 924], [322, 1128], [186, 1128]]), INK, 0.26) + KT.kilim(face([178, 930], [306, 932], [304, 1126], [180, 1124], 3, 2), { w: 4, rows: 2, fringe: 20, nf: 14, weave: 26 }) + timber(166, 928, 318, 930, 12, 12, { ...WOOD(), w: 4, gr: 3, knots: 0 });
    s += shelf(720, 1120, 640, o) + floorB(fy, 2060, 520, { n: 12, sp: 0.8 });
    s += KT.kilim(face([300, 1392], [900, 1384], [1060, 1640], [170, 1660]), { w: 5, rows: 1, both: true, fringe: 26, m: 0.09, my: 0.15, nh: 13, nv: 6, weave: 30 });
    s += fill(poly([[520, 1300], [560, 1276], [900, 1270], [960, 1300], [900, 1330], [560, 1330]]), INK, 0.4); const ch = KT.chest({ x: 690, y: 1180, k: 330, open: o.chestOpen }); s += ch.back; const front = ch.front;
    s += fill(disc(975, 1372, 100, 16), INK, 0.35) + KT.stool({ x: 966, y: 1372, k: 190 }) + KT.copperPot({ x: 966, y: 1280, k: 92 });
    const f = logFire(t, { x: 70, y: 1700, w: 330, h: 300, power: 0.55 * o.fire, halo: 0, seed: 3, wind: 0.1 }); s += form(poly([[-160, 1640], [150, 1640], [300, 1720], [300, 1800], [-160, 1840]]), S.base, 6, stones(poly([[-160, 1640], [150, 1640], [300, 1720], [300, 1800], [-160, 1840]]), [-160, 1630, 300, 1840], 90, { c: S.base, d: S.baseD, l: S.baseL, sd: 4 }) + fill(poly([[-160, 1650], [150, 1650], [290, 1722], [-160, 1740]]), S.baseL, 0.5), 3) + f.svg;
    const sun = o.dayIn, light = fill(poly([[40, 440], [250, 440], [980, 1400], [560, 1520]]), "#ffe6ae", 0.13 * sun, "screen") + fill(poly([[560, 1470], [820, 1424], [900, 1530], [610, 1590]]), "#ffe9b8", 0.34 * sun, "screen") + fill(poly([[470, 1330], [620, 1306], [690, 1362], [520, 1396]]), "#ffe9b8", 0.3 * sun, "screen") + warm(t, 70, 1560, 620, 0.26 * o.fire, k);
    return { back: s, front, light, at: { win: box, chest: ch.at, floor: 1450, stool: [966, 1272], fire: [70, 1560] } };
  },
  // through the door that stands a finger open
  GAP(o, k) {
    const t = o.t, [g0, g1] = KP.VIEWS.GAP.gap, H = KP.VIEWS.GAP.hearth, fy = H[3]; let s = plaster(poly([[100, 200], [980, 200], [980, fy], [100, fy]]), [100, 200, 980, fy], PL({ sd: 15, n: 7, cracks: [[690, 380, 170, 80, 5]] })) + foot(100, 980, 1090, fy, 60, 19, 24) + ceiling([100, 250], [980, 262], [[[180, 290], [330, -80], 46, 70, 8], [[520, 296], [720, -80], 48, 72, 5]]);
    const h = ocak(t, { box: H, fire: o.fire, k, sd: 2 }); s += h.svg + floorB(fy, 1720, 540, { n: 9, sp: 0.6, x0: 100, x1: 980 }) + KT.kilim(face([330, 1330], [760, 1326], [850, 1520], [250, 1530]), { w: 5, rows: 1, both: true, fringe: 22, m: 0.1, my: 0.14, nh: 9, nv: 5, weave: 20 }) + timber(100, 1690, 980, 1690, 70, 70, { ...WOOD(), sd: 5, gr: 18 }) + fill("M100 1726H980V2080H100Z", M.snowD);
    const D = { c: mix(S.beamD, INK, 0.25), d: mix(S.beamD, INK, 0.6), l: S.beam }, leaf = (a, b, e, sd) => { const f = KT.rect(a, -160, b, 2080), band = (y) => { const q = poly(wobP([[a, y], [b, y + 4], [b, y + 62], [a, y + 58]], y, 2)); return form(q, mix(M.iron, INK, 0.4), 6, line(open([[a, y + 9], [b, y + 13]]), M.ironL, 3.5, 0.5), 3) + [0.16, 0.5, 0.84].map((u) => form(disc(lerp(a, b, u), y + 30, 11), mix(M.iron, INK, 0.2), 3.5, "", 2)).join(""); }; return boards(f, { n: 3, ...D, gr: 9, sd, w: 6, knots: 1 }) + band(430) + band(1450) + fill(poly(e > 0 ? [[b - 30, -160], [b, -160], [b, 2080], [b - 22, 2080]] : [[a, -160], [a + 30, -160], [a + 22, 2080], [a, 2080]]), E.fireRim, 0.55 * clamp(k)) + line(open(e > 0 ? [[b, -160], [b, 2080]] : [[a, -160], [a, 2080]]), INK, 9) + line(open(e > 0 ? [[b - 9, -160], [b - 7, 2080]] : [[a + 9, -160], [a + 7, 2080]]), E.flameL, 5, 0.75 * clamp(k)); };
    const front = leaf(-160, g0, 1, 21) + leaf(g1, 1240, -1, 25) + `<g>${pen(disc(g0 - 92, 1010, 46, 56), 16, 3, INK)}${line(disc(g0 - 92, 1010, 46, 56), M.iron, 13)}${line(`M${g0 - 134} 990a46 56 0 0 1 40-36`, M.ironL, 5, 0.8)}${form(disc(g0 - 92, 954, 20), M.iron, 5, "", 4)}</g>` + form(soft([[-200, 1800], [40, 1762], [220, 1776], [400, 1822], [560, 1812], [720, 1768], [900, 1752], [1240, 1790], [1300, 2100], [-200, 2100]]), M.snow, 6, fill(soft([[-200, 1880], [120, 1840], [380, 1880], [620, 1862], [900, 1822], [1300, 1870], [1300, 2100], [-200, 2100]]), M.snowS, 0.8) + fill(soft([[g0 - 30, 1800], [470, 1826], [620, 1806], [g1 + 30, 1762], [g1 + 90, 1960], [g0 - 90, 1980]]), E.flame, 0.5 * clamp(k), "screen") + line(hatch([0, 1800, 1080, 1900], 24, 172, 60, 4), M.snowL, 4, 0.5), 5);
    return { back: s, front, light: glow(545, 1000, 620, E.glow, 0.3 * k, 1.25) + glow(545, 980, 300, E.flame, 0.24 * k, 1.2), at: { gap: [g0, g1], hearth: H, fire: h.at, floor: KP.VIEWS.GAP.floor } };
  },
  // the low room from the side: the fire at the left
  FIRESIDE(o, k) {
    const t = o.t, H = KP.VIEWS.FIRESIDE.hearth, fy = H[3], W0 = [-160, 330], W1 = [1240, 286]; let s = ceiling(W0, W1, [[[120, 372], [560, -60], 58, 88, 8], [[470, 356], [900, -60], 60, 90, 5], [[830, 340], [1240, -20], 60, 90, 12]]);
    s += plaster(poly([...wobL(W0, W1, 4, 3), [1240, fy], [-160, fy]]), [-160, 280, 1240, fy], PL({ sd: 25, n: 12, cracks: [[540, 380, 200, 84, 7], [1010, 420, 210, 100, 6], [450, 900, 160, 70, 6]], holes: [[660, 1060, 60, 34]], hs: 46, over: fill(poly([W0, W1, [1240, W1[1] + 66], [700, W1[1] + 40], [-160, W0[1] + 96]]), INK, 0.36) })) + foot(-160, 1240, 1200, fy, 72, 29);
    s += shelf(560, 990, 660, o) + ocak(t, { box: H, fire: o.fire, k, sd: 1 }).svg + floorB(fy, 2060, 420, { n: 12, sp: 0.8, sd: 16 });
    s += KT.kilim(face([210, 1470], [960, 1462], [1130, 1770], [90, 1790]), { w: 5.5, rows: 1, both: true, fringe: 30, m: 0.08, my: 0.14, nh: 15, nv: 6, weave: 40, over: fill(poly([[700, 1400], [1240, 1400], [1240, 1900], [900, 1900]]), INK, 0.3) });
    s += fill(poly([[790, 1400], [860, 1376], [1240, 1376], [1240, 1440], [880, 1436]]), INK, 0.5); const ch = KT.chest({ x: 1000, y: 1304, k: 290, open: o.chestOpen }); s += ch.back + ch.front + fill(disc(700, 1444, 96, 14), INK, 0.42) + KT.stool({ x: 690, y: 1440, k: 180 }) + fill(disc(420, 1600, 230, 24), INK, 0.42) + KT.pillow({ x: 400, y: 1556, w: 440, h: 96, c: M.rugB, d: mix(M.rugB, INK, 0.5), l: M.stoneL });
    s += form(poly(wobP([[-160, 1384], [380, 1376], [430, 1430], [-160, 1444]], 3, 3)), S.baseL, 6, stones(poly([[-160, 1376], [430, 1370], [440, 1444], [-160, 1448]]), [-160, 1370, 440, 1450], 74, { c: S.base, d: S.baseD, l: S.baseL, sd: 14 }), 3);
    return { back: s, front: "", light: gloom(200, 1150, 1500, 0.95 * S.nt, 0.95) + warm(t, 140, 1190, 1150, 0.28 * o.fire, k), at: { hearth: H, fire: [135, 1250], pillow: [400, 1520], chest: ch.at, stool: [690, 1345], floor: 1560 } };
  },
  // Gul leans on the shawl; the calm wall at the right carries the two shadows
  WALL(o, k) {
    const t = o.t, fy = 1620, W0 = [-160, 180], W1 = [1240, 250]; let s = ceiling(W0, W1, [[[40, 236], [330, -70], 54, 82, 8], [[430, 262], [800, -70], 56, 84, 5], [[880, 290], [1240, -10], 56, 84, 12]]);
    s += plaster(poly([...wobL(W0, W1, 4, 3), [1240, fy], [-160, fy]]), [-160, 180, 1240, fy], PL({ sd: 45, n: 7, cracks: [[90, 330, 170, 80, 6], [1050, 300, 120, 100, 5], [1010, 1120, 170, 84, 6]], over: fill(poly([W0, W1, [1240, W1[1] + 60], [760, W1[1] + 20], [-160, W0[1] + 80]]), INK, 0.34) + fill(soft(blobAt(900, 800, 420, 560, 3, 17, 0.3)), S.wallL, 0.3) })) + foot(-160, 1240, 1370, fy, 78, 49);
    s += KT.windowPane({ box: [-110, 470, 78, 850], t, frame: 30, snowOut: o.snowOut, dayIn: o.dayIn, bars: [1, 2], light: o.light > 0 ? { x: o.lightAt?.[0] ?? 26, y: o.lightAt?.[1] ?? 752, a: o.light, swing: o.swing, r: 40 } : null, seed: 6, dens: 1.6 }) + fill(disc(92, 1104, 62), INK, 0.36) + KT.copperPan({ x: 74, y: 1118, k: 122 });
    s += floorB(fy, 2060, 480, { n: 12, sp: 0.7 });
    return { back: s, front: "", light: gloom(560, 900, 1350, 0.72 * S.nt) + glow(850, 740, 560, E.glow, 0.17 * k, 1.15) + warm(t, 60, 1660, 900, 0.18 * o.fire, k), at: { shadowWall: [620, 330, 1090, 1130], win: [-110, 470, 78, 850], floor: fy, fire: [60, 1660] } };
  },
  // very near: only the red cloth behind her (the one cloth of kk-shawl.mjs), in deep slanting folds
  NEAR(o, k) {
    const s = shawlCloth({ d: "M-130 -130H1210V2050H-130Z", k: 190, ang: 12, flow: 0.8, folds: [[[1010, -140], [860, 500], [900, 1200], [820, 2060]], [[620, -140], [420, 420], [240, 1100], [130, 2060]], [[300, -140], [110, 300], [-60, 900]], [[1200, 300], [1040, 900], [1060, 1500], [980, 2060]]], at: [540, 700], edge: false, fringe: 0, t: 0, seed: 4, lt: -1, dark: 0.25, lw: 0 });
    return { back: s, front: "", light: gloom(330, 1300, 1350, 0.8 * S.nt) + warm(o.t, 40, 1640, 1000, 0.16 * o.fire, k), at: {} };
  },
  // the comb rises: the wall and the shut chest behind it
  RISE(o, k) {
    const t = o.t, fy = 1186, W0 = [-160, 120], W1 = [1240, 170]; let s = ceiling(W0, W1, [[[150, 176], [400, -90], 54, 80, 8], [[640, 196], [960, -90], 56, 82, 5]]);
    s += plaster(poly([...wobL(W0, W1, 4, 3), [1240, fy], [-160, fy]]), [-160, 120, 1240, fy], PL({ sd: 65, n: 9, cracks: [[250, 300, 220, 84, 7], [980, 330, 220, 100, 6]], holes: [[130, 760, 60, 40]], hs: 50, over: fill(poly([W0, W1, [1240, W1[1] + 70], [600, W1[1] + 30], [-160, W0[1] + 90]]), INK, 0.36) })) + foot(-160, 1240, 1000, fy, 74, 69, 30) + floorB(fy, 2060, 540, { n: 12, sp: 0.8 });
    s += fill(poly([[600, 1216], [660, 1184], [1010, 1180], [1080, 1206], [1010, 1236], [640, 1236]]), INK, 0.5); const ch = KT.chest({ x: 790, y: 1080, k: 330, open: o.chestOpen }); s += ch.back + ch.front;
    return { back: s, front: "", light: gloom(430, 1040, 1250, 0.95 * S.nt) + warm(t, 120, 1560, 1150, 0.24 * o.fire, k), at: { chest: ch.at, floor: fy, comb: KP.VIEWS.RISE.comb, fire: [120, 1560] } };
  },
  // the small window near
  WINDOW(o, k) {
    const t = o.t, box = KP.VIEWS.WINDOW.win, L = o.lightAt ?? KP.VIEWS.WINDOW.light; let s = plaster("M-160-160H1240V2080H-160Z", [-160, -160, 1240, 2080], PL({ sd: 85, n: 11, cracks: [[930, 330, 200, -60, 8], [190, 1330, 260, 100, 8], [1010, 700, 200, 80, 7], [70, 380, 190, 250, 7]], holes: [[1010, 1320, 80, 56]], hs: 70, z: 1.25 }));
    const n = [[70, 372], [1012, 372], [1012, 1258], [70, 1258]]; s += fill(poly(wobP(n.map(([x, y], i) => [x + [-26, 26, 26, -26][i], y + [-22, -22, 20, 20][i]]), 3, 6)), S.wallL, 0.75) + form(poly(wobP(n, 4, 5)), S.wallD, 6, fill(poly([[70, 372], [1012, 372], [900, 470], [180, 470]]), INK, 0.5) + fill(poly([[70, 372], [180, 470], [180, 1190], [70, 1258]]), INK, 0.3) + fill(poly([[1012, 372], [900, 470], [900, 1190], [1012, 1258]]), S.wallL, 0.6), 5);
    s += KT.windowPane({ box, t, frame: 58, snowOut: o.snowOut, dayIn: o.dayIn, bars: [3, 3], light: o.light > 0 ? { x: L[0], y: L[1], a: o.light, swing: o.swing, r: 74 } : null, seed: 6, dens: 1.5, w: 6.5 });
    s += fill(poly([[40, 1330], [1050, 1330], [1010, 1392], [500, 1372], [60, 1400]]), INK, 0.36);
    return { back: s, front: "", light: gloom(480, 1100, 1350, 0.9 * S.nt) + warm(t, 160, 1960, 1000, 0.3 * o.fire, k), at: { win: box, lantern: L, sill: 1230 } };
  },
};
export const VIEW_NAMES = () => Object.keys(V);
export function room(view, o = {}) { if (!V[view]) throw new Error(`kk room: no view "${view}" (${Object.keys(V).join(", ")})`); const q = { t: 0, fire: 1, dayIn: view === "DAY" ? 1 : 0, chestOpen: 0, light: 1, lightAt: null, swing: 0, snowOut: 0.75, ...o }; tones(q); const k = clamp(flicker(q.t, 7), 0.6, 1.15) * q.fire, R = V[view](q, k); R.at.k = k; for (const q of ["back", "front", "light"]) R[q] = KT.pack(R[q]); return R; }
