// Old-cartoon-cel look test (28 Nov 2026, Jonny picked "code-drawn only"): the 1518 dancing plague in Strasbourg, 10 s,
// 4 shots joined by 6-frame zoom-whips, no voice, no captions, no lettering. Kit: tools/svg2d/lib/oldcel.mjs.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/oldcel-dancing-test.mjs out/oldcel-dancing-raw.mp4
//   node tools/svg2d/oldcel-finish.mjs out/oldcel-dancing-raw.mp4 out/oldcel-dancing-test.mp4     (old-film pass)
import { PAL, n, lerp, clamp, mix, shade, rng, pp, ell, mirror, g, ring, ink, fine, shape, poly, tube, along, ticks, dots, dashRow, crack, masonry, grain, cobbleField, eye, teeth, hand, glint, shadowPoly, layer, plane, pz, DEPTH_DEFS, haze, castShadow, shaft, motes, setInk } from "../lib/oldcel.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 10;
const CUTS = [0, 2.3, 5.0, 7.3, 10];
const memo = {}; let LIVE = false;   // LIVE: inside the 3D scene nothing is cached, because the ink scale changes with distance
const once = (k, f) => (LIVE ? f() : (memo[k] ??= f()));
const stepAt = (t, per) => { const k = Math.max(0, Math.floor(t / per + 1e-6)); return { k, dt: t - k * per }; };
const rect = (x, y, w, h) => pp(x, y, x + w, y, x + w, y + h, x, y + h);
const PI = Math.PI;

// ================================================================ the lead: the dancing woman (wide rig, feet at 0,0)
const DPOSE = [
  { lean: -25, aL: [-150, -520, -200, -640], aR: [140, -380, 215, -300], fL: [-60, 0], fR: [95, -90], br: 1, sw: 30 },
  { lean: 25, aL: [-150, -390, -230, -330], aR: [140, -530, 185, -650], fL: [-105, -80], fR: [50, 0], br: -1, sw: -30 },
  { lean: -10, aL: [-170, -470, -265, -500], aR: [170, -470, 265, -520], fL: [-40, 0], fR: [135, -45], br: 0.5, sw: 15 },
  { lean: 15, aL: [-120, -560, -60, -680], aR: [130, -560, 90, -690], fL: [-110, -50], fR: [40, 0], br: -0.6, sw: -20 },
];
function dancer(k, ov, face = 0, id = "dsk") {
  const P = DPOSE[k % 4], L = P.lean * (1 + 0.35 * ov), sw = P.sw * (1 + 0.6 * ov), hx = L * 1.5, hy = -545; let s = "";
  for (const [f, sx, sd] of [[P.fL, -38, 1], [P.fR, 38, 2]]) {
    s += tube(pp(sx, -170, (sx + f[0]) / 2 + sx * 0.5, (f[1] - 170) / 2, f[0], f[1] - 14), [46, 40, 30, 26], PAL.cream, { seed: 300 + sd });
    s += shape(pp(f[0] - 22, f[1] - 22, f[0] + 14, f[1] - 26, f[0] + Math.sign(sx) * 58, f[1] - 4, f[0] + Math.sign(sx) * 50, f[1] + 8, f[0] - 20, f[1] + 8), PAL.gold, { seed: 310 + sd, w: 3 });
  }
  const sk = pp(-66, -335, -118, -235, -158 - sw, -112, -82 - sw, -92, -10 - sw, -110, 78 - sw, -90, 164 - sw, -116, 118, -235, 66, -335);
  s += shape(sk, PAL.blue, { seed: 320, jit: 3, plaid: { id, gap: 46, x0: -340, x1: 340, y0: -440, y1: 40, cx: 0, cy: -200, ang: -8 } }) + g(shape(pp(40, -330, 100, -235, 150 - sw, -118, 80 - sw, -94, 60 - sw * 0.6, -200), "#a4a9ee", { line: false }), { extra: 'style="mix-blend-mode:multiply"' });
  s += dashRow(pp(-140 - sw, -128, -10 - sw, -128, 150 - sw, -134), { seed: 321, gap: 15, len: 9, col: PAL.gold, op: 1, tw: 4 });
  for (const x of [-60, -5, 55]) s += ink(pp(x * 0.6, -320, x - sw * 0.5, -220, x * 1.5 - sw, -135), { seed: 322 + x, w: 3 });
  s += shape(pp(-62, -335, -76, -420, -58 + L, -472, 58 + L, -472, 76, -420, 62, -335), PAL.blueD, { seed: 330, jit: 2 });
  s += dashRow(pp(L * 0.6, -455, L * 0.2, -345), { seed: 331, gap: 16, len: 16, col: PAL.cream, op: 1, tw: 3 });
  for (const [a, sx, sd] of [[P.aL, -66, 1], [P.aR, 66, 2]]) {
    const ax = pp(sx + L, -452, a[0], a[1], a[2], a[3]);
    s += tube(ax, [36, 40, 30, 20], PAL.cream, { seed: 340 + sd, w: 3.2 }) + shape(ell(a[2], a[3], 17, 15, 7), PAL.skin, { seed: 345 + sd, w: 2.8, jit: 2 });
    const q = along(ax, 0.55); s += fine(pp(q.x - 12, q.y - 6, q.x, q.y + 4, q.x + 12, q.y - 6), { seed: 348 + sd });
    for (const d of [-8, 0, 8]) s += fine(pp(a[2] + d, a[3] - 4, a[2] + d * 1.4, a[3] - 20), { seed: 350 + d + sd, w: 2 });
  }
  // braids: her silhouette feature, whipping opposite the lean
  for (const sd of [-1, 1]) {
    const bx = pp(hx + sd * 62, hy + 20, hx + sd * 118 - P.br * 46, hy + 76 - sd * P.br * 30, hx + sd * 170 - P.br * 86 * (1 + ov), hy + 30 - sd * P.br * 70);
    s += tube(bx, [28, 26, 22, 12], PAL.rust, { seed: 360 + sd, w: 3 }) + dashRow(bx, { seed: 362 + sd, gap: 13, len: 14, ang: 1.1, col: PAL.ink, op: 0.9 });
  }
  // head: big lumpy mass, small features crowded in the middle
  let h = shape(pp(0, -92, -62, -78, -84, -18, -92, 40, -58, 86, 0, 98, 58, 86, 92, 40, 84, -18, 62, -78), PAL.skin, { seed: 370, jit: 3 });
  h += shape(pp(30, -88, 62, -78, 84, -18, 92, 40, 58, 86, 30, 92, 52, 30, 40, -30), PAL.skinS, { line: false });
  h += shape(pp(0, -100, -70, -82, -92, -22, -60, -40, -20, -58, 30, -50, 70, -34, 92, -22, 70, -82), PAL.rust, { seed: 371, jit: 2, w: 3 });
  h += shape(pp(-10, -112, -64, -92, -40, -66, 10, -72, 60, -62, 66, -94), PAL.cream, { seed: 372, w: 3 });
  const lk = [[0, 0.4], [0.5, -0.2], [-0.5, 0.2]][face % 3];
  h += eye(-22, -4, 15, { shock: 1.05, look: lk, seed: 373, bags: 2 }) + eye(22, -4, 15, { shock: 1.0, look: lk, seed: 374, bags: 2 });
  h += shape(pp(-8, 12, -14, 32, 0, 38, 14, 32, 8, 12), PAL.skinH, { seed: 375, w: 2.6 });
  h += shape(face % 2 ? ell(0, 60, 22, 15, 7) : pp(-26, 50, 0, 46, 26, 50, 18, 72, -18, 72), PAL.mouth, { seed: 376, w: 2.8 }) + teeth(-13, 13, 50 + (face % 2 ? -3 : 0), 8, 4, { seed: 377 });
  h += fine(pp(-40, 20, -48, 44, -36, 62), { seed: 378 }) + fine(pp(40, 20, 48, 44, 36, 62), { seed: 379 }) + dots(-80, 10, 50, 50, 6, { seed: 380 });
  s += g(h, { x: hx, y: hy, r: -L * 0.5 + 8 * ov });
  // sweat flying off
  s += ticks(hx - 150, hy - 150, 300, 90, 5, { seed: 381 + k, len: 16, ang: PI / 2, angVar: 0.9, col: PAL.ink, op: 0.8 });
  return s;
}

// ================================================================ extras: same line, fewer marks (feet at 0,0)
function townie(o) {
  const { seed, bw = 95, bh = 250, col = PAL.blue, hw = 62, hh = 72, jowl = 1.2, hat = "coif", hatCol = PAL.cream, beard = 0, nose = 1, look = 0, mouth = "line", sh = false, arm = 0, armSide = -1, blink = 0, hip = 1, sho = 1, apron = false, neck = 0, stub = false, ears = false, back = false } = o;
  const C = (c) => (sh ? shade(c, 0.5) : c), SK = C(PAL.skin), SKS = sh ? shade(PAL.skinS, 0.55) : PAL.skinS; let s = "";
  s += shape(pp(-bw * 0.5 * sho, -bh, -bw * 0.96 * sho, -bh * 0.82, -bw * 1.05 * (1 + hip) / 2, -bh * 0.3, -bw * 0.9 * hip, 0, bw * 0.9 * hip, 0, bw * 1.05 * (1 + hip) / 2, -bh * 0.3, bw * 0.96 * sho, -bh * 0.82, bw * 0.5 * sho, -bh), C(col), { seed, jit: 4 });
  if (apron) s += shape(pp(-bw * 0.5, -bh * 0.4, bw * 0.5, -bh * 0.4, bw * 0.6 * hip, -6, -bw * 0.6 * hip, -6), C(PAL.cream), { seed: seed + 8, jit: 3, w: 3 });
  if (neck) s += tube(pp(0, -bh + 10, 0, -bh - neck - 10), [hw * 0.55, hw * 0.5], SKS, { seed: seed + 9, w: 3 });
  s += shape(pp(bw * 0.25, -bh * 0.98, bw * 0.96, -bh * 0.82, bw * 1.05, -bh * 0.3, bw * 0.9, 0, bw * 0.3, 0, bw * 0.5, -bh * 0.5), C(mix(col, PAL.shadeTo, 0.3)), { line: false });
  s += ink(pp(-bw, -bh * 0.42, 0, -bh * 0.38, bw, -bh * 0.42), { seed: seed + 1, w: 3.4 }) + shape(rect(-9, -bh * 0.38 - 9, 18, 18), C(PAL.gold), { seed: seed + 2, w: 2.2 });
  s += ticks(-bw * 0.8, -bh * 0.3, bw * 1.6, bh * 0.28, 7, { seed: seed + 3, len: 22, ang: PI / 2, angVar: 0.15 }) + dashRow(pp(-bw * 0.8, -bh * 0.7, 0, -bh * 0.66, bw * 0.8, -bh * 0.7), { seed: seed + 4, gap: 14, len: 8 });
  // arm (the one that can move) + resting arm
  const sx = armSide * bw * 0.8, ax = pp(sx, -bh * 0.86, lerp(sx * 1.35, sx * 1.9, arm), lerp(-bh * 0.55, -bh * 0.95, arm), lerp(sx * 1.2, sx * 2.9, arm), lerp(-bh * 0.3, -bh * 1.12, arm));
  s += tube(ax, [38, 34, 26], C(col), { seed: seed + 5, w: 3 }) + shape(ell(ax[2][0], ax[2][1], 15, 13, 7), SK, { seed: seed + 6, w: 2.6, jit: 2 });
  if (arm > 0.5) s += tube(pp(ax[2][0], ax[2][1], ax[2][0] + armSide * 30, ax[2][1] - 8), [11, 9], SK, { seed: seed + 7, w: 2.4 });
  // head
  let h = shape(pp(0, -hh, -hw * 0.8, -hh * 0.82, -hw, -hh * 0.1, -hw * jowl, hh * 0.52, -hw * 0.6, hh, 0, hh * 1.08, hw * 0.6, hh, hw * jowl, hh * 0.52, hw, -hh * 0.1, hw * 0.8, -hh * 0.82), SK, { seed: seed + 10, jit: 3.5 });
  h += shape(pp(hw * 0.35, -hh * 0.9, hw * 0.8, -hh * 0.82, hw, -hh * 0.1, hw * jowl, hh * 0.52, hw * 0.6, hh, hw * 0.3, hh * 0.9, hw * 0.55, hh * 0.2, hw * 0.4, -hh * 0.4), SKS, { line: false });
  const ex = hw * 0.25, ey = -hh * 0.1, er = hw * 0.15, lk = [look, 0];
  h += eye(-ex + look * 4, ey, er, { look: lk, lid: 0.4, blink, seed: seed + 11, skin: SKS, bags: 1 }) + eye(ex + look * 4, ey, er, { look: lk, lid: 0.4, blink, seed: seed + 12, skin: SKS, bags: 1 });
  h += shape(pp(look * 6 - hw * 0.1, ey + er, look * 9 - hw * 0.2 * nose, hh * 0.3 * nose, look * 9, hh * 0.38 * nose, look * 9 + hw * 0.2 * nose, hh * 0.3 * nose, look * 6 + hw * 0.1, ey + er), sh ? SK : PAL.skinH, { seed: seed + 13, w: 2.6 });
  const my = hh * (0.4 + 0.12 * nose);
  h += mouth === "o" ? shape(ell(look * 6, my + 8, hw * 0.16, hh * 0.13, 7), PAL.mouth, { seed: seed + 14, w: 2.6 }) : ink(pp(look * 6 - hw * 0.3, my + 4, look * 6, my - 2, look * 6 + hw * 0.3, my + 6), { seed: seed + 14, w: 3.2 });
  h += fine(pp(-hw * 0.35, hh * 0.2, -hw * 0.55, hh * 0.5, -hw * 0.42, hh * 0.75), { seed: seed + 15 }) + fine(pp(hw * 0.35, hh * 0.2, hw * 0.55, hh * 0.5, hw * 0.42, hh * 0.75), { seed: seed + 16 });
  if (beard) h += poly(pp(-hw * 0.7, hh * 0.55, -hw * 0.3, hh * 0.72, 0, hh * 0.62, hw * 0.3, hh * 0.72, hw * 0.7, hh * 0.55, hw * 0.62, hh * 1.1, hw * 0.3, hh * 1.0, hw * 0.12, hh * (1.2 + beard * 0.3), -hw * 0.1, hh * 1.02, -hw * 0.4, hh * (1.15 + beard * 0.2), -hw * 0.5, hh * 0.98, -hw * 0.75, hh * 1.05), beard > 1 ? C(PAL.cream) : PAL.ink, { seed: seed + 17, w: 2.4 });
  if (hat === "coif") h += shape(pp(0, -hh * 1.12, -hw * 0.9, -hh * 0.9, -hw * 1.1, -hh * 0.05, -hw * 0.85, -hh * 0.3, 0, -hh * 0.52, hw * 0.85, -hh * 0.3, hw * 1.1, -hh * 0.05, hw * 0.9, -hh * 0.9), C(hatCol), { seed: seed + 18, jit: 2, w: 3.2 }) + ticks(-hw * 0.6, -hh, hw * 1.2, hh * 0.4, 5, { seed: seed + 19, len: 10 });
  if (hat === "brim") h += shape(pp(-hw * 1.7, -hh * 0.5, -hw * 0.7, -hh * 0.72, -hw * 0.6, -hh * 1.5, hw * 0.6, -hh * 1.55, hw * 0.7, -hh * 0.72, hw * 1.7, -hh * 0.5, 0, -hh * 0.36), C(hatCol), { seed: seed + 18, jit: 3, w: 3.4 }) + ink(pp(-hw * 0.68, -hh * 0.8, 0, -hh * 0.7, hw * 0.68, -hh * 0.8), { seed: seed + 19, w: 3 });
  if (hat === "hood") h += shape(pp(0, -hh * 1.25, -hw * 1.05, -hh * 0.85, -hw * 1.3, hh * 0.3, -hw * 1.2, hh * 1.1, -hw * 0.75, hh * 0.9, -hw * 0.95, 0, -hw * 0.6, -hh * 0.6, 0, -hh * 0.75, hw * 0.6, -hh * 0.6, hw * 0.95, 0, hw * 0.75, hh * 0.9, hw * 1.2, hh * 1.1, hw * 1.3, hh * 0.3, hw * 1.05, -hh * 0.85), C(hatCol), { seed: seed + 18, jit: 2, w: 3.2 }) + shape(pp(0, -hh * 1.25, hw * 0.3, -hh * 1.7, hw * 0.9, -hh * 1.5, hw * 0.5, -hh * 1.3), C(hatCol), { seed: seed + 19, w: 3 });
  if (hat === "bald") h += ticks(-hw * 1.05, -hh * 0.5, hw * 2.1, hh * 0.4, 14, { seed: seed + 18, len: 14, ang: PI / 2, angVar: 0.5, col: PAL.ink, inside: (x) => Math.abs(x) > hw * 0.7 }) + fine(pp(-hw * 0.3, -hh * 0.6, 0, -hh * 0.66, hw * 0.3, -hh * 0.6), { seed: seed + 19 });
  if (stub) h += dots(-hw * 0.8, hh * 0.35, hw * 1.6, hh * 0.6, 22, { seed: seed + 21, col: PAL.ink, r0: 1.5 });
  if (ears) h = shape(ell(-hw * 1.05, 0, hw * 0.2, hh * 0.3, 7), SK, { seed: seed + 22, w: 3 }) + shape(ell(hw * 1.05, 0, hw * 0.2, hh * 0.3, 7), SKS, { seed: seed + 23, w: 3 }) + h;
  if (hat === "tall") h += shape(pp(-hw * 0.9, -hh * 0.55, -hw * 0.7, -hh * 1.9, -hw * 0.1, -hh * 2.2, hw * 0.6, -hh * 1.8, hw * 0.9, -hh * 0.55, 0, -hh * 0.75), C(hatCol), { seed: seed + 18, jit: 3, w: 3.4 }) + dashRow(pp(-hw * 0.85, -hh * 0.75, 0, -hh * 0.93, hw * 0.85, -hh * 0.75), { seed: seed + 19, gap: 12, len: 9 });
  if (back) h += shape(ell(0, hh * 0.12, hw * 1.02, hh * 0.92, 9), hat === "bald" ? SK : C(hat === "brim" || hat === "tall" ? mix(PAL.wood, PAL.ink, 0.4) : hatCol), { seed: seed + 30, jit: 3, w: 3.4 }) + ticks(-hw * 0.7, -hh * 0.4, hw * 1.4, hh * 1.1, 12, { seed: seed + 31, len: 16, ang: PI / 2, angVar: 0.3, col: PAL.ink });
  return s + g(h, { x: 0, y: -bh - hh * 0.72 - neck, r: back ? 0 : look * 4 });
}

// ================================================================ SHOT 1: worn shoes, close
function shoe(o = {}) {
  const { col = PAL.gold, seed = 1, flap = 0, toes = true } = o, dk = mix(col, PAL.rust, 0.5), sole = mix(col, PAL.red, 0.6); let s = "";
  s += g(shape(pp(-80, 92, -40, 114, 80, 118, 212, 120, 304, 110, 322, 92, 210, 98, 60, 96), sole, { seed: seed + 1, w: 3 }) + dashRow(pp(120, 108, 300, 102), { seed: seed + 2, gap: 20, len: 7, col: PAL.ink }), { r: flap, px: 110, py: 104, x: 110, y: 104 });
  if (toes) {
    s += shape(pp(190, 28, 250, 36, 292, 70, 296, 96, 230, 100, 190, 90), PAL.mouth, { seed: seed + 3, w: 3 });
    [[234, 70, 19, 17], [266, 77, 16, 14], [290, 85, 12, 11]].forEach(([x, y, a, b], i) => { s += shape(ell(x, y, a, b, 7), i ? PAL.skin : PAL.skinH, { seed: seed + 4 + i, w: 2.8, jit: 1.5 }) + shape(ell(x + a * 0.45, y - b * 0.3, a * 0.34, b * 0.36, 6), PAL.red, { line: false }); });
  }
  s += shape(pp(-70, -5, -60, -80, -8, -94, 50, -76, 118, -24, 196, 18, 216, 34, 204, 50, 222, 66, 204, 80, 210, 96, 60, 96, -60, 98, -86, 50), col, { seed, jit: 2, w: 4.2 });
  s += shape(pp(-86, 52, -20, 62, 100, 60, 204, 72, 208, 96, 60, 96, -60, 98), dk, { line: false });
  s += shape(ell(-5, -82, 50, 13, 8), PAL.mouth, { seed: seed + 8, w: 3 });
  s += dashRow(pp(-74, 84, 60, 86, 200, 88), { seed: seed + 9, gap: 17, len: 10, col: PAL.ink, op: 0.9 });
  s += poly(pp(14, -14, 82, -2, 72, 46, 8, 36), mix(col, PAL.cream, 0.45), { seed: seed + 10, w: 2.6, jit: 2 }) + ticks(14, -10, 60, 50, 7, { seed: seed + 11, len: 10, ang: 0.8, angVar: 1.2, col: PAL.ink });
  for (const [x, y] of [[112, -8], [142, 12], [170, 30]]) s += fine(pp(x, y, x - 14, y + 26, x - 6, y + 50), { seed: seed + x });
  s += ink(pp(-64, -42, -10, -52, 44, -46), { seed: seed + 12, w: 4 }) + ink(pp(40, -48, 62, -70, 50, -86), { seed: seed + 13, w: 3 }) + ink(pp(42, -46, 74, -40, 80, -58), { seed: seed + 14, w: 3 });
  s += ticks(-70, 0, 60, 50, 5, { seed: seed + 15, len: 9 }) + crack(120, 40, 50, 0.5, { seed: seed + 16, depth: 1, w: 2.2 });
  return s;
}
const S1P = [
  [{ x: 410, y: 1215, d: 6 }, { x: 660, y: 880, d: 38 }], [{ x: 400, y: 850, d: 40 }, { x: 670, y: 1225, d: 6 }],
  [{ x: 385, y: 1235, d: -4 }, { x: 760, y: 1010, d: -28 }], [{ x: 320, y: 990, d: -26 }, { x: 690, y: 1215, d: 4 }],
];
function legs(t) {   // the close rig: stockings, worn shoes, hem. Design px, ground contact at (540, 1420)
  const { k, dt } = stepAt(t, 1 / 6), ov = ring(dt, 12, 34), P = S1P[k % 4], punch = t > 1.2 ? 0.1 * (1 - 0.6 * ring(t - 1.2, 9, 22)) : 0;
  let fg = "";
  P.forEach((f, i) => {
    const sd = i ? 1 : -1, down = f.y > 1150, y = f.y + (down ? 20 * ov : -44 * ov) + 3 * Math.sin(t * 52 + i), x = f.x + 3 * Math.sin(t * 47 + i * 2), hx = 540 + sd * 100, hy = 330;
    fg += `<ellipse cx="${n(x + sd * 130)}" cy="1428" rx="${down ? 250 : 160}" ry="${down ? 40 : 26}" fill="${PAL.shadow}" style="mix-blend-mode:multiply"/>`;
    const ax = pp(hx, hy, (hx + x) / 2 + sd * (down ? 14 : 96), (hy + y) / 2, x, y - 6);
    let leg = tube(ax, [210, 196, 160, 124, 100], PAL.cream, { seed: 50 + i, w: 4.2 });
    for (const u of [0.3, 0.42, 0.54, 0.66]) { const q = along(ax, u), hw = 58 - u * 22; leg += dashRow(pp(q.x - q.ty * hw, q.y + q.tx * hw, q.x + q.tx * 10, q.y + q.ty * 10, q.x + q.ty * hw, q.y - q.tx * hw), { seed: 52 + i * 9 + u * 100, gap: 15, len: 11, ang: PI / 2 }); }
    for (const u of [0.8, 0.88, 0.95]) { const q = along(ax, u); leg += ink([[q.x - q.ty * 46, q.y + q.tx * 46], [q.x + q.tx * 12, q.y + q.ty * 12], [q.x + q.ty * 40, q.y - q.tx * 40]], { seed: 60 + i * 9 + u * 100, w: 3.2 }); }
    const q = along(ax, 0.5), kx = q.x + sd * 10; leg += poly(pp(kx - 30, q.y - 34, kx + 26, q.y - 28, kx + 32, q.y + 26, kx - 24, q.y + 34), PAL.blue, { seed: 66 + i, w: 3 }) + dashRow(pp(kx - 22, q.y - 26, kx + 20, q.y - 20, kx + 24, q.y + 18, kx - 18, q.y + 26, kx - 22, q.y - 22), { seed: 67 + i, gap: 11, len: 8, col: PAL.cream, op: 1, tw: 3, ang: PI / 2 });
    fg += leg + g(once("s1shoe" + i + (down ? "d" : "u"), () => shoe({ seed: 70 + i * 20, flap: down ? 0 : 16 })), { x, y, sx: sd * 1.1, sy: 1.1 * (down ? 1 - 0.07 * ov : 1), r: sd * (f.d + (down ? 0 : 10 * ov)), px: -5, py: -70 });
    if (down && dt < 0.2) { const u = dt / 0.2; for (const j of [0, 1, 2]) fg += g(once("puff" + j, () => shape(ell(0, 0, 44, 32, 7), PAL.litH, { seed: 80 + j, jit: 7, w: 3 })), { x: x + sd * (150 + j * 90 + u * 60), y: 1420 - j * 16 - u * 50, sx: 0.5 + u * 1.1, extra: `opacity="${n(1 - u)}"` }); fg += ticks(x + sd * 60 - 150, 1300 - u * 120, 300, 120, 7, { seed: 85 + k, len: 12, angVar: 2, col: PAL.ink }); }
  });
  const hem = once("s1h", () => {
    let h = shape(pp(240, -260, 840, -260, 935, 290, 885, 396, 792, 332, 690, 412, 590, 346, 490, 422, 390, 352, 290, 412, 198, 336, 146, 292), PAL.blue, { seed: 90, jit: 3, w: 4.4, plaid: { id: "hemp", gap: 92 } });
    h += g(shape(pp(640, -260, 840, -260, 935, 290, 885, 396, 792, 332, 720, 380, 690, 100), "#a4a9ee", { line: false }), { extra: 'style="mix-blend-mode:multiply"' });
    h += dashRow(pp(170, 262, 540, 300, 910, 262), { seed: 91, gap: 26, len: 20, col: PAL.gold, op: 1, tw: 7, ang: 0.5 }) + dashRow(pp(176, 226, 540, 262, 904, 226), { seed: 92, gap: 13, len: 8, col: PAL.ink });
    for (const [a, b] of [[300, 240], [420, 400], [540, 500], [650, 640], [760, 830]]) h += ink(pp(a, -200, (a + b) / 2 - 10, 60, b, 330), { seed: 93 + a, w: 4 });
    return h + ticks(180, 300, 720, 90, 16, { seed: 94, len: 14, ang: PI / 2, angVar: 0.4, col: PAL.ink });
  });
  return fg + g(hem, { x: 540 + (k % 2 ? 22 : -22) * (1 + 0.5 * ov), y: -260, r: (k % 2 ? 2.4 : -2.4) * (1 + 0.6 * ov), px: 540, py: -260 });
}

// ================================================================ SHOT 2: the square, wide
function house(x, w, yTop, yBase, o = {}) {
  const { seed = 1, sh = false, roof = PAL.rust, wall = PAL.lit, floors = 3, door = true } = o, C = (c) => (sh ? shade(c, 0.5) : c), rh = w * 0.72, fh = (yBase - yTop) / floors, WD = C(PAL.wood); let s = "";
  s += poly(pp(x - 22, yTop, x + w / 2, yTop - rh, x + w + 22, yTop), C(roof), { seed, w: 4 });
  for (let j = 1; j < 6; j++) { const u = j / 6, yy = yTop - rh * (1 - u), hw = (w / 2 + 14) * u; s += dashRow(pp(x + w / 2 - hw, yy, x + w / 2 + hw, yy), { seed: seed * 7 + j, gap: 19, len: 11 }); }
  s += poly(rect(x + w / 2 - 20, yTop - rh * 0.5, 40, 50), C(PAL.blueD), { seed: seed + 1, w: 2.8 });
  s += poly(rect(x, yTop, w, yBase - yTop), C(wall), { seed: seed + 2, w: 4 });
  for (let f = 0; f < floors; f++) {
    const y0 = yTop + f * fh;
    if (f === floors - 1) { s += masonry(x + 4, y0 + 8, w - 8, fh - 8, { seed: seed + 20, course: 38, cracks: 1 }); if (door) s += poly(rect(x + w * 0.36, y0 + fh * 0.3, w * 0.28, fh * 0.7), C(mix(PAL.wood, PAL.shadeTo, 0.35)), { seed: seed + 21, w: 3.4 }) + grain(x + w * 0.37, y0 + fh * 0.32, w * 0.26, fh * 0.66, { seed: seed + 22, ang: PI / 2 }); }
    else {
      for (const u of [0.33, 0.66]) s += poly(rect(x + w * u - 7, y0, 14, fh), WD, { seed: seed + 30 + f * 5 + u * 10, w: 2.6 });
      s += poly(pp(x + 10, y0 + fh - 8, x + w * 0.33 - 18, y0 + 12, x + w * 0.33 - 6, y0 + 12, x + 24, y0 + fh - 8), WD, { seed: seed + 40 + f, w: 2.4 }) + poly(pp(x + w - 10, y0 + fh - 8, x + w * 0.66 + 18, y0 + 12, x + w * 0.66 + 6, y0 + 12, x + w - 24, y0 + fh - 8), WD, { seed: seed + 45 + f, w: 2.4 });
      s += poly(rect(x + w * 0.4, y0 + fh * 0.25, w * 0.2, fh * 0.5), C(PAL.blueD), { seed: seed + 50 + f, w: 3 }) + ink(pp(x + w * 0.5, y0 + fh * 0.25, x + w * 0.5, y0 + fh * 0.75), { seed: seed + 55 + f, w: 2.6, col: C(PAL.cream) }) + ink(pp(x + w * 0.4, y0 + fh * 0.5, x + w * 0.6, y0 + fh * 0.5), { seed: seed + 56 + f, w: 2.6, col: C(PAL.cream) });
      s += ticks(x + 10, y0 + 14, w - 20, fh - 28, 6, { seed: seed + 60 + f, len: 9 });
    }
    s += poly(rect(x - 8, y0 - 8, w + 16, 16), WD, { seed: seed + 70 + f, w: 2.8 }) + grain(x, y0 - 6, w, 12, { seed: seed + 75 + f });
  }
  for (const xx of [x - 2, x + w - 12]) s += poly(rect(xx, yTop, 14, yBase - yTop), WD, { seed: seed + 80 + xx, w: 2.6 });
  return s;
}
const bird = (x, y, s, fl, seed) => ink(pp(x - 26 * s, y - 14 * s * fl, x - 10 * s, y - 4 * s * fl, x, y, x + 10 * s, y - 4 * s * fl, x + 26 * s, y - 14 * s * fl), { seed, w: 3.4 * Math.max(0.8, s), taper: 0.35 });
function birds(t, y0, seedBase = 0) { let s = ""; for (let i = 0; i < 4; i++) s += bird(((200 + i * 330 + t * (120 + i * 25)) % 1500) - 200, y0 + i * 62 + 24 * Math.sin(t * 2 + i), 0.9 + 0.2 * (i % 2), Math.sin(t * 16 + i * 2), seedBase + 400 + i); return s; }
// ================================================================ SHOT 3: the thin baker's body joins in; the bread goes up
const loaf = (seed) => shape(pp(-70, 0, -52, -30, 0, -38, 52, -30, 70, 0, 50, 26, -50, 26), PAL.gold, { seed, jit: 3 }) + shape(pp(-66, 4, 0, 10, 66, 4, 50, 26, -50, 26), mix(PAL.gold, PAL.rust, 0.5), { line: false }) + [-34, -4, 26].map((x) => ink(pp(x - 8, -24, x + 6, -10, x + 12, 4), { seed: seed + x, w: 3 })).join("") + dots(-50, -26, 100, 30, 6, { seed });
function bakerHead(f) {   // f: 0 neutral, 1 blink, 2 look down, 3 shock (down), 4 squeezed + teeth, 5 shock (side)
  let h = shape(pp(-128, -40, -170, -70, -176, 0, -150, 40, -118, 30), PAL.skin, { seed: 800, w: 3.4 }) + shape(pp(128, -40, 170, -70, 176, 0, 150, 40, 118, 30), PAL.skinS, { seed: 801, w: 3.4 }) + fine(pp(-158, -44, -150, -6, -134, 14), { seed: 802 }) + fine(pp(158, -44, 150, -6, 134, 14), { seed: 803 });
  const jaw = f >= 3 ? (f === 4 ? 14 : 44) : 0;
  const face = pp(0, -205, -92, -180, -120, -84, -102, 6, -110, 92, -74, 172 + jaw * 0.5, -42, 236 + jaw, 0, 252 + jaw, 42, 236 + jaw, 74, 172 + jaw * 0.5, 110, 92, 102, 6, 120, -84, 92, -180);
  h += shape(face, PAL.skin, { seed: 804, jit: 3, line: false }) + shape(pp(40, -196, 92, -180, 120, -84, 102, 6, 110, 92, 74, 172 + jaw * 0.5, 42, 236 + jaw, 20, 246 + jaw, 60, 150, 50, 40, 74, -60), PAL.skinS, { line: false });
  h += shape(pp(-92, 60, -70, 110, -62, 170, -84, 120), PAL.skinS, { line: false }) + shape(pp(-70, -150, -30, -170, -20, -120, -64, -108), PAL.skinH, { line: false });
  h += ink(smooth_(face), { seed: 805, closed: true, raw: true, w: 4.2 });
  const br = f >= 3 ? -34 : f === 2 ? 6 : 0, sh = f === 3 ? 1.45 : f === 5 ? 1.5 : 0, lk = f === 2 || f === 3 ? [0.1, 1] : f === 5 ? [-0.9, 0.1] : [0, 0];
  for (const sd of [-1, 1]) {
    h += eye(sd * 44, -52, 25, { shock: sh, blink: f === 1 || f === 4 ? 1 : 0, look: lk, lid: f === 2 ? 0.6 : 0.42, seed: 810 + sd, bags: 3 });
    h += ink(pp(sd * 16, -100 + br + (f === 4 ? 26 : 0), sd * 46, -112 + br * 1.3, sd * 80, -96 + br), { seed: 814 + sd, w: 6.5, taper: 0.4 });
  }
  for (let i = 0; i < 3; i++) h += fine(pp(-50, -140 - i * 18 + br * 0.5, 0, -146 - i * 18 + br * 0.6, 52, -138 - i * 18 + br * 0.5), { seed: 820 + i });
  // the nose: his feature
  h += shape(pp(-14, -44, -22, 30, -46, 96, -22, 126, 12, 132, 44, 108, 34, 50, 16, -44), PAL.skinH, { seed: 825, jit: 2, line: false }) + shape(pp(8, -40, 16, -44, 34, 50, 44, 108, 12, 132, 20, 90, 10, 30), PAL.skin, { line: false });
  h += ink(pp(-12, -40, -22, 30, -46, 96, -24, 126, 12, 132, 42, 110, 36, 66), { seed: 826, w: 4.4 }) + shape(ell(-16, 116, 8, 5, 6), PAL.ink, { line: false }) + dots(-30, 40, 60, 70, 7, { seed: 827 });
  const my = 178 + jaw * 0.35;
  if (f >= 3) { const mw = f === 4 ? 54 : 34, mh = f === 4 ? 20 : 34 + jaw * 0.3; h += shape(ell(0, my + 8, mw, mh, 8), PAL.mouth, { seed: 830, w: 3.6, jit: 2 }) + teeth(-17, 17, my - mh + 12, 22, 2, { seed: 831 }) + (f === 4 ? teeth(-40, 40, my + 22, 12, 6, { seed: 832, up: true }) : shape(ell(4, my + mh - 4, 16, 8, 6), PAL.skinH, { line: false })); }
  else h += ink(pp(-36, my + 6, -8, my, 30, my + 8), { seed: 830, w: 4 }) + teeth(-14, 12, my + 2, 18, 2, { seed: 831 });
  h += fine(pp(-56, 96, -74, 150, -58, 190 + jaw * 0.5), { seed: 834 }) + fine(pp(60, 96, 76, 150, 60, 190 + jaw * 0.5), { seed: 835 }) + dots(-60, 190 + jaw * 0.6, 120, 52, 26, { seed: 836, col: PAL.ink, r0: 1.6 });
  return h;
}
const smooth_ = (p) => { const o = []; const N = p.length; for (let i = 0; i < N; i++) { const a = p[(i - 1 + N) % N], b = p[i], c = p[(i + 1) % N], d = p[(i + 2) % N]; for (let j = 0; j < 5; j++) { const t = j / 5, t2 = t * t, t3 = t2 * t, f = (q) => 0.5 * (2 * b[q] + (-a[q] + c[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (-a[q] + 3 * b[q] - 3 * c[q] + d[q]) * t3); o.push([f(0), f(1)]); } } return o; };
function bakerRig(t) {   // waist-up rig in design px; the waist is at (560, 1500)
  const T0 = 0.7, go = t >= T0, m = go ? Math.floor((t - T0) / 0.2 + 1e-6) : -1, dt = go ? t - T0 - m * 0.2 : 0, ov = go ? ring(dt, 11, 30) : 0, A = m % 2 === 0;
  const cx = 560;
  // ---- the baker
  const tilt = go ? (A ? -6 : 6) * (1 + 0.5 * ov) : 1.5 * Math.sin(t * 9) * clamp((t - 0.4) / 0.3), hopY = go ? (A ? -22 : 0) - 16 * ov : 0;
  const f = !go ? (t > 0.45 ? 2 : t > 0.24 && t < 0.34 ? 1 : 0) : [3, 3, 4, 5][(m >> 1) % 4 === 0 ? 0 : (m >> 1) % 4];
  let b = "";
  // far knee popping up into frame
  if (go) b += tube(pp(cx + (A ? 90 : -90), 1640, cx + (A ? 170 : -170), 1500 - 40 * ov, cx + (A ? 120 : -120), 1780), [150, 130, 110], PAL.rust, { seed: 940, w: 4 }) + dashRow(pp(cx + (A ? 120 : -120), 1560, cx + (A ? 200 : -200), 1520), { seed: 941, gap: 16, len: 26, col: PAL.cream, op: 1, tw: 5, ang: 1.2 });
  const body = once("s3body", () => {
    let q = shape(pp(-178, 905, -218, 1010, -168, 1500, -196, 2100, 196, 2100, 168, 1500, 218, 1010, 178, 905, 62, 862, -62, 862), PAL.blue, { seed: 942, jit: 3, w: 4.4 }) + shape(pp(80, 868, 178, 905, 218, 1010, 168, 1500, 196, 2100, 110, 2100, 130, 1300), PAL.blueD, { line: false });
    q += shape(pp(-98, 1012, 98, 1012, 112, 1500, 124, 2100, -124, 2100, -112, 1500), PAL.cream, { seed: 943, jit: 2, w: 3.8 }) + ink(pp(-96, 1014, -60, 900, -30, 868), { seed: 944, w: 3.4 }) + ink(pp(96, 1014, 60, 900, 30, 868), { seed: 945, w: 3.4 });
    q += dots(-90, 1030, 180, 500, 40, { seed: 946, col: "#ffffff", op: 0.9, r0: 3 }) + ticks(-90, 1100, 180, 500, 12, { seed: 947, len: 24, ang: PI / 2, angVar: 0.2 }) + poly(pp(-60, 1300, 60, 1300, 54, 1410, -54, 1410), PAL.litH, { seed: 948, w: 2.8 }) + dashRow(pp(-56, 1312, 56, 1312), { seed: 949, gap: 14, len: 8, ang: 0 });
    q += dashRow(pp(-200, 1020, -170, 1480), { seed: 950, gap: 30, len: 12 }) + dashRow(pp(200, 1020, 170, 1480), { seed: 951, gap: 30, len: 12 }) + ink(pp(-176, 1500, 0, 1470, 176, 1500), { seed: 952, w: 4 });
    // long neck + Adam's apple
    q += tube(pp(0, 950, 4, 880, 0, 800), [86, 72, 78], PAL.skinS, { seed: 953, w: 3.8 }) + shape(ell(14, 890, 15, 20, 7), PAL.skin, { seed: 954, w: 2.8 }) + fine(pp(-22, 850, -16, 900, -24, 940), { seed: 955 });
    return q;
  });
  b += g(body, { x: cx });
  // arms: [elbow, wrist] per side, then a kit hand on the wrist (one lit, one in shade)
  const hold = [[-250, 1180, -150, 1300], [250, 1180, 150, 1300]], up = [[-300, 800, -330, 540 - 30 * ov], [300, 1020, 410, 870 - 20 * ov]];
  const arms = !go ? hold : A ? up : [[-up[1][0], up[1][1], -up[1][2], up[1][3]], [-up[0][0], up[0][1], -up[0][2], up[0][3]]];
  let front = "";
  arms.forEach(([ex, ey, wx, wy], i) => {
    const sd = i ? 1 : -1, ax = pp(cx + sd * 176, 940, cx + ex, ey, cx + wx, wy), col = i ? PAL.blueD : PAL.blue;
    const fa = pp(lerp(cx + ex, cx + wx, -0.15), lerp(ey, wy, -0.15), cx + wx, wy), fang = Math.atan2(wy - ey, wx - ex);
    let a = tube(fa, [70, 64, 56], i ? PAL.skinS : PAL.skin, { seed: 966 + i, w: 4 });   // bare, hairy forearm
    for (const u of [0.3, 0.45, 0.6, 0.75, 0.9]) { const q = along(fa, u); a += ticks(q.x - 22, q.y - 22, 44, 44, 5, { seed: 967 + i * 9 + u * 20, len: 13, ang: fang + 0.6, angVar: 0.4, col: PAL.ink, op: 0.85, tw: 2.4 }); }
    a += tube(pp(cx + sd * 176, 940, lerp(cx + sd * 176, cx + ex, 0.6), lerp(940, ey, 0.6), cx + ex, ey), [92, 88, 84], col, { seed: 960 + i, w: 4.2 }) + dashRow(pp(cx + ex - Math.sin(fang) * 40, ey + Math.cos(fang) * 40, cx + ex + Math.sin(fang) * 40, ey - Math.cos(fang) * 40), { seed: 964 + i, gap: 12, len: 14, col: PAL.cream, op: 1, tw: 4, ang: PI / 2 });
    const rot = Math.atan2(wy - ey, wx - ex) * 180 / PI + 90;
    a += g(once("s3hand" + i + (go ? "o" : "h"), () => hand({ skin: i ? PAL.skinS : PAL.skin, seed: 970 + i * 40, spread: go ? 1.9 : 0.7, curl: go ? 0 : 0.7, thumb: i ? -1 : 1 })), { x: cx + wx, y: wy, r: go ? rot : sd * -150, sx: 0.84 });
    if (go) b += a; else front += a;
  });
  // head + floppy cap
  const cap = once("s3cap", () => shape(pp(-118, -150, -150, -230, -120, -330, -20, -380, 110, -350, 220, -270, 250, -180, 190, -140, 150, -190, 100, -150, 0, -170), PAL.cream, { seed: 980, jit: 3, w: 4.2 }) + shape(pp(110, -350, 220, -270, 250, -180, 190, -140, 150, -190, 150, -280), PAL.lilac, { line: false }) + poly(pp(-124, -128, 0, -150, 124, -128, 120, -176, 0, -198, -120, -176), PAL.cream, { seed: 981, w: 3.4 }) + dashRow(pp(-116, -152, 0, -174, 116, -152), { seed: 982, gap: 14, len: 14 }) + ink(pp(-80, -250, -30, -310, 50, -320), { seed: 983, w: 3 }) + ink(pp(60, -230, 130, -260, 190, -220), { seed: 984, w: 3 }));
  const hd = g(once("s3head" + f, () => bakerHead(f)), { x: cx + (go ? -tilt * 5 : 0), y: 880 + (f >= 3 ? -16 : 0), r: go ? -tilt * 1.4 + 5 * ov : 0, py: 250 }) ;
  b += g(g(cap, { y: -150, r: go ? tilt * 2.2 - 10 * ov : 0, py: -150 }), { x: cx + (go ? -tilt * 5 : 0), y: 880 + (f >= 3 ? -30 - 26 * ov : 0), r: go ? -tilt * 1.4 : 0, py: 250 }) + hd;
  if (go && m < 3) b += ticks(cx - 260, 400, 520, 60, 6, { seed: 986, len: 26, ang: PI / 2, angVar: 1.2, col: PAL.ink });
  // basket + loaves
  const basket = once("s3basket", () => {
    let q = ink(pp(-150, -70, -100, -210, 0, -250, 100, -210, 150, -70), { seed: 990, w: 9, taper: 0.05 }) + shape(pp(-170, -70, 170, -70, 130, 110, -130, 110), PAL.gold, { seed: 991, jit: 3, w: 4.2 }) + shape(pp(30, -70, 170, -70, 130, 110, 20, 110), mix(PAL.gold, PAL.rust, 0.45), { line: false });
    for (let i = 0; i < 5; i++) q += dashRow(pp(-158 + i * 8, -44 + i * 34, 0, -38 + i * 34, 158 - i * 8, -44 + i * 34), { seed: 992 + i, gap: 22, len: 14, ang: i % 2 ? 0.5 : -0.5, col: PAL.ink, op: 0.9 });
    return q + shape(pp(-178, -84, 178, -84, 172, -56, -172, -56), PAL.gold, { seed: 998, w: 3.6 }) + glint(-120, -70, 20);
  });
  const tau = go ? t - T0 : 0;
  const LV = [[-380, -1500, 300], [-120, -1900, -220], [160, -1750, 260], [430, -1400, -330]];
  let fly = "";
  LV.forEach(([vx, vy, sp], i) => { const x = cx - 90 + i * 60 + vx * tau, y = 1235 + vy * tau + 1700 * tau * tau; if (y < 2100) fly += g(once("loaf" + i, () => loaf(1000 + i * 10)), { x, y, r: i * 20 - 30 + sp * tau, sx: 0.95 }); });
  const by = 1330 - 1350 * tau + 1900 * tau * tau;
  const bk = by < 2300 ? g(basket, { x: cx + 60 * tau, y: by, r: 230 * tau }) : "";
  return g(b, { x: cx, y: 1700 + hopY, r: tilt, px: cx, py: 1700 }) + (go ? bk + fly : fly + bk) + g(front, { x: cx, y: 1700, r: tilt, px: cx, py: 1700 });
}

// ================================================================ SHOT 4: the town official, jaw drop (head centre = 0,0)
const stJ = (pts, J) => pts.map(([x, y]) => (Math.abs(x) > 200 && y > 120 ? [x, y + J * clamp((y - 120) / 260)] : [x, y]));
const UPPER = pp(0, -400, -170, -385, -275, -290, -310, -140, -300, 10, -345, 140, -388, 290, -352, 402, -270, 420, -215, 330, -170, 252, -90, 226, 0, 236, 90, 226, 170, 252, 215, 330, 270, 420, 352, 402, 388, 290, 345, 140, 300, 10, 310, -140, 275, -290, 170, -385);
function official(e) {   // e: { drop, shock, blink, look:[x,y], brow, wig, hat, handIn, tw }
  const d = e.drop, SK = PAL.skin; let s = "";
  // robe, fur collar, chain of office
  s += once("o-robe", () => {
    let q = shape(pp(-700, 1300, -640, 640, -420, 470, 0, 430, 420, 470, 640, 640, 700, 1300), PAL.rust, { seed: 1100, jit: 4, w: 4.6 }) + shape(pp(200, 450, 420, 470, 640, 640, 700, 1300, 380, 1300, 420, 800), mix(PAL.rust, PAL.shadeTo, 0.4), { line: false });
    q += shape(pp(-520, 560, -380, 440, -120, 420, -60, 560, -200, 900, -330, 1010, -470, 800), PAL.cream, { seed: 1101, jit: 5, w: 4.2 }) + shape(pp(520, 560, 380, 440, 120, 420, 60, 560, 200, 900, 330, 1010, 470, 800), PAL.lilac, { seed: 1102, jit: 5, w: 4.2 });
    for (let i = 0; i < 5; i++) q += dashRow(pp(-470 + i * 20, 600 + i * 80, -300, 560 + i * 80, -110 - i * 14, 520 + i * 80), { seed: 1103 + i, gap: 22, len: 16, ang: 1.3 }) + dashRow(pp(470 - i * 20, 600 + i * 80, 300, 560 + i * 80, 110 + i * 14, 520 + i * 80), { seed: 1110 + i, gap: 22, len: 16, ang: -1.3 });
    q += dashRow(pp(-560, 700, -420, 980, -150, 1120, 0, 1140, 150, 1120, 420, 980, 560, 700), { seed: 1117, gap: 34, len: 24, ang: 0, col: PAL.gold, op: 1, tw: 16 }) + dashRow(pp(-560, 700, -420, 980, -150, 1120, 0, 1140, 150, 1120, 420, 980, 560, 700), { seed: 1117, gap: 34, len: 26, ang: 0, col: PAL.ink, op: 0.9, tw: 3 });
    return q + ticks(-600, 800, 1200, 400, 26, { seed: 1118, len: 30, ang: PI / 2, angVar: 0.2, col: PAL.red });
  });
  // ears
  s += once("o-ears", () => shape(pp(-296, -110, -350, -130, -368, -40, -340, 40, -300, 30), SK, { seed: 1120, w: 4 }) + fine(pp(-340, -100, -344, -40, -322, 0), { seed: 1121, w: 3 }) + shape(pp(296, -110, 350, -130, 368, -40, 340, 40, 300, 30), PAL.skinS, { seed: 1122, w: 4 }));
  // second chin, squashed by the jaw
  s += g(once("o-chin2", () => shape(pp(-330, 420, -420, 560, -330, 720, -120, 790, 0, 800, 120, 790, 330, 720, 420, 560, 330, 420), SK, { seed: 1125, jit: 3, w: 4.6 }) + shape(pp(160, 440, 330, 420, 420, 560, 330, 720, 120, 790, 60, 794, 240, 640), PAL.skinS, { line: false }) + shape(pp(-360, 560, -300, 540, -250, 640, -300, 690), PAL.skinH, { line: false }) + ink(pp(-380, 600, -240, 720, 0, 752, 240, 720, 380, 600), { seed: 1127, w: 4.4 }) + dots(-320, 560, 640, 200, 70, { seed: 1126, col: PAL.ink, r0: 1.6 })), { y: d * 0.45, sx: 1 + d / 1400, sy: 1 - d / 1800, py: 600 + 0 });
  // jaw piece: chin, lower jowls, beard; all of it drops
  const jawSkin = once("o-jaw", () => shape(pp(-332, 180, -356, 380, -304, 524, -160, 604, 0, 622, 160, 604, 304, 524, 356, 380, 332, 180), SK, { seed: 1130, jit: 3, w: 4.4 }) + shape(pp(150, 200, 332, 180, 356, 380, 304, 524, 160, 604, 120, 600, 220, 420), PAL.skinS, { line: false }) + dots(-300, 380, 600, 200, 60, { seed: 1131, col: PAL.ink, r0: 1.7 }) + fine(pp(-250, 470, -160, 540, -60, 560), { seed: 1132, w: 3 }));
  s += g(jawSkin + once("o-bristle", () => ticks(-320, 400, 640, 190, 70, { seed: 1133, len: 9, ang: PI / 2, angVar: 0.5, col: PAL.ink, op: 0.85, tw: 2.2, inside: (x, y) => Math.abs(x) > 150 || y > 520 })), { y: d });
  s += shape(pp(-168, 250 + d * 0.45, -120, 222, 0, 216, 120, 222, 168, 250 + d * 0.45, 124, 272 + d, 0, 284 + d, -124, 272 + d), PAL.mouth, { seed: 1135, w: 4 });
  if (d > 12) s += once("o-ut", () => teeth(-118, 118, 228, 40, 8, { seed: 1136 }));
  const lower = once("o-lower", () => {
    let q = shape(ell(0, 262, 92, 34, 8), PAL.skinH, { seed: 1137, w: 3 }) + fine(pp(0, 236, 4, 262, 0, 284), { seed: 1138 });
    q += teeth(-104, 104, 268, 30, 7, { seed: 1139, up: true }) + shape(pp(-170, 262, -90, 280, 0, 272, 90, 280, 170, 262, 120, 322, 0, 338, -120, 322), SK, { seed: 1140, w: 4 }) + shape(pp(-80, 296, 0, 290, 80, 296, 40, 318, -40, 318), PAL.skinH, { line: false });
    // forked barbed beard, solid
    q += poly(pp(-170, 500, -60, 470, 0, 492, 60, 470, 170, 500, 196, 596, 138, 580, 150, 700, 92, 664, 78, 800, 36, 690, 0, 724, -36, 690, -78, 800, -92, 664, -150, 700, -138, 580, -196, 596), PAL.ink, { seed: 1141, jit: 3, w: 3 });
    return q + ticks(-150, 500, 300, 220, 22, { seed: 1142, len: 24, ang: PI / 2, angVar: 0.3, col: PAL.red, op: 1, tw: 3 }) + ticks(-120, 500, 240, 160, 8, { seed: 1143, len: 20, ang: PI / 2, angVar: 0.3, col: PAL.lilac, op: 0.7, tw: 2.4 });
  });
  s += g(lower, { y: d + 300, r: e.wig * 1.6, py: 300 });
  // upper head
  const J = Math.round(d * 0.3 / 3) * 3;   // upper jowls stretch with the drop (stepped, so the cache holds a few shapes)
  s += once("o-upper" + J, () => {
    const UPJ = stJ(UPPER, J);
    let q = shape(UPJ, SK, { seed: 1150, jit: 3, line: false });
    q += shape(stJ(pp(110, -396, 170, -385, 275, -290, 310, -140, 300, 10, 345, 140, 388, 290, 352, 402, 270, 420, 215, 330, 196, 200, 236, 60, 180, -90, 214, -250), J), PAL.skinS, { line: false });
    q += shape(stJ(pp(-300, 150, -230, 120, -200, 220, -250, 330, -340, 340, -350, 240), J), PAL.skinH, { line: false }) + shape(pp(-150, -350, -40, -372, -20, -300, -140, -270), PAL.skinH, { line: false });
    q += ink(smooth_(UPJ.map(([x, y], i) => [x + [3, -2, 2, -3][i % 4], y + [-2, 3, -3, 2][i % 4]])), { seed: 1151, closed: true, raw: true, w: 4.8 });
    // nose-to-jowl folds, cheek creases, pores
    q += ink(stJ(pp(-92, 120, -170, 170, -214, 250, -222, 330), J), { seed: 1152, w: 4.4 }) + ink(stJ(pp(92, 120, 170, 170, 214, 250, 222, 330), J), { seed: 1153, w: 4.4 }) + ink(stJ(pp(-250, 60, -300, 150, -316, 270), J), { seed: 1154, w: 3.4 }) + ink(stJ(pp(250, 60, 300, 150, 316, 270), J), { seed: 1155, w: 3.4 }) + fine(pp(-200, -40, -250, 10, -262, 70), { seed: 11541, w: 3 }) + fine(pp(-120, 20, -150, 60, -140, 100), { seed: 11542, w: 3 }) + fine(pp(120, 20, 150, 60, 140, 100), { seed: 11543, w: 3 });
    q += dots(-340, 150, 680, 250, 70, { seed: 1156, col: PAL.red, r0: 1.8, inside: (x) => Math.abs(x) > 215 }) + ticks(-360, 240, 720, 150, 30, { seed: 1157, len: 9, ang: PI / 2, angVar: 0.5, col: PAL.ink, inside: (x) => Math.abs(x) > 240 });
    // the nose: a big bulb
    q += shape(pp(-34, -40, -52, 40, -100, 96, -84, 152, -30, 166, 0, 178, 30, 166, 84, 152, 100, 96, 52, 40, 34, -40), SK, { seed: 1158, line: false }) + shape(pp(10, -30, 34, -40, 52, 40, 100, 96, 84, 152, 30, 166, 50, 110, 20, 50), PAL.skinS, { line: false }) + shape(ell(-22, 84, 30, 34, 8), PAL.skinH, { line: false });
    q += ink(pp(-40, -20, -54, 44, -102, 96, -86, 150, -44, 156), { seed: 1159, w: 4.6 }) + ink(pp(44, 156, 86, 150, 102, 96, 60, 52), { seed: 1160, w: 4.6 }) + ink(pp(-36, 160, 0, 180, 36, 160), { seed: 1161, w: 4 });
    q += shape(ell(-46, 142, 16, 9, 7), PAL.mouth, { line: false }) + shape(ell(46, 142, 16, 9, 7), PAL.mouth, { line: false }) + dots(-70, 30, 140, 120, 18, { seed: 1162 });
    return q;
  });
  // eyes, bags, brows, forehead
  for (const sd of [-1, 1]) {
    s += eye(sd * 84, -74 - e.shock * 10, 38, { shock: e.shock ? 1.72 : 0, blink: e.blink, look: e.look, lid: 0.52 - e.brow * 0.2 + (e.tw && sd > 0 ? 0.2 : 0), seed: 1170 + sd, skin: sd > 0 ? shade(PAL.skinS, 0.25) : PAL.skinS, bags: e.shock ? 2 : 3 });
    const by = -150 - e.brow * 46 - e.shock * 74, br = pp(10, 14, 60, -22, 130, -20, 176, 16, 150, 4, 128, 14, 104, -2, 84, 10, 58, -4, 40, 10).map(([x, y]) => [sd * x, y]);
    s += g(once("o-brow" + sd, () => poly(sd > 0 ? br.reverse() : br, PAL.ink, { seed: 1175 + sd, w: 2.6 })), { y: by, r: sd * (e.shock ? -14 : e.brow * -8), x: sd * 6 });
  }
  for (let i = 0; i < 3; i++) s += ink(pp(-170 + i * 18, -236 - i * 40 - e.shock * 30 - e.brow * 12, -40, -250 - i * 40 - e.shock * 42 - e.brow * 16, 60, -244 - i * 40 - e.shock * 42, 180 - i * 22, -232 - i * 40 - e.shock * 30), { seed: 1180 + i, w: 3.6, col: PAL.red, op: 0.9 });
  // moustache wings ride the upper lip
  const wing = once("o-mo", () => poly(pp(14, 172, -90, 156, -200, 184, -278, 250, -304, 350, -252, 300, -228, 334, -192, 280, -160, 302, -122, 254, -80, 268, -40, 244, 14, 246), PAL.ink, { seed: 1185, jit: 2, w: 3 }) + ticks(-260, 180, 240, 90, 10, { seed: 1186, len: 22, ang: 2.6, angVar: 0.3, col: PAL.red, op: 1, tw: 3 }));
  s += g(wing, { y: 190, r: e.wig * 2 - e.shock * 7, py: 190 }) + g(wing, { y: 190, r: -(e.wig * 2 - e.shock * 7), sx: -1, sy: 1, py: 190 });
  // hat: the silhouette
  const hat = once("o-hat", () => {
    let q = tube(pp(250, -560, 380, -700, 560, -760, 660, -700), [26, 60, 70, 40, 8], PAL.cream, { seed: 1190, w: 4 }) + dashRow(pp(270, -580, 390, -716, 560, -776, 650, -716), { seed: 1191, gap: 15, len: 22, ang: 1.0 }) + dashRow(pp(280, -545, 400, -680, 560, -740), { seed: 1192, gap: 15, len: 22, ang: -1.0 });
    q += shape(pp(-336, -296, -430, -384, -404, -524, -250, -644, 0, -684, 264, -652, 436, -540, 474, -400, 384, -296, 200, -340, 0, -352, -200, -340), PAL.blue, { seed: 1193, jit: 4, w: 4.8 }) + shape(pp(180, -664, 264, -652, 436, -540, 474, -400, 384, -296, 280, -322, 330, -460), PAL.blueD, { line: false });
    q += shape(pp(-344, -290, -200, -334, 0, -346, 200, -334, 392, -290, 372, -238, 200, -280, 0, -292, -200, -280, -330, -238), PAL.gold, { seed: 1194, w: 4 }) + dashRow(pp(-320, -268, -200, -308, 0, -320, 200, -308, 366, -266), { seed: 1195, gap: 44, len: 16, ang: 0.8, col: PAL.rust, op: 1, tw: 9 });
    return q + ink(pp(-300, -470, -160, -590, 20, -630), { seed: 1196, w: 4 }) + ink(pp(-60, -420, 100, -520, 260, -540), { seed: 1197, w: 4 }) + ticks(-380, -620, 780, 260, 20, { seed: 1198, len: 12, ang: 0.6 }) + glint(-250, -290, 34);
  });
  s += g(hat, { x: 300, y: -300 - e.hat * 70, r: -e.hat * 9, px: 300, py: -300 });
  return s;
}
function shot4(t, wp = 0) {
  const TS = 1.05, sh = t >= TS, dt = t - TS, ov = sh ? ring(dt, 7, 24) : 0, T2 = 1.9, d2 = t >= T2 ? 1 + 0.4 * ring(t - T2, 8, 26) : 0;
  const q = sh ? Math.sin(t * 46) * clamp(1 - dt / 1.6, 0.25, 1) : 0;
  const e = {
    drop: sh ? 128 * (1 + 0.32 * ov) + 34 * (t > 1.5 ? 1 + 0.5 * ring(t - 1.5, 9, 28) : 0) + q * 5 : t > 0.8 ? 10 : 0,
    shock: sh ? 1 : 0, blink: !sh && t > 0.27 && t < 0.36 ? 1 : 0,
    look: sh ? (t > 2.3 ? [0.25, 0.5] : t > 1.5 ? [0.9, 0.3] : [-0.5, 0.4]) : t > 0.55 ? [-0.9, 0] : [0.2, 0.1], brow: !sh && t > 0.8 ? 1 : 0, wig: q, hat: sh ? 1 + 0.9 * ov : 0, tw: !sh && t > 0.8,
  };
  const punch = sh ? 0.085 * (1 - 0.7 * ring(dt, 8, 22)) : 0, c = { x: lerp(480, 600, t / 2.7), y: 960 - 22 * (t / 2.7), p: pz(1.0 + 0.03 * t + punch) + wp, r: 0.5 * Math.sin(t * 1.2) };
  const u4 = t / 2.7, K4 = mkCam([lerp(-4.2, -2.4, u4), 1.7, lerp(-2.8, -4.4, u4)], [2.5, 2.0, 5]);
  let s = `<g filter="url(#dof8)">` + scene3(t + 7.3, 0, { K: K4 }) + `</g>` + haze(0.25);
  let o = official(e);
  // sweat drops fly at the shock; a hand slaps the cheek
  if (sh && dt < 0.5) for (const [vx, vy, i] of [[-520, -700, 0], [560, -640, 1], [-300, -900, 2]]) o += g(once("drop" + i, () => shape(pp(0, -26, -13, 4, 0, 18, 13, 4), PAL.lilac, { seed: 1240 + i, w: 3 })), { x: vx * dt + Math.sign(vx) * 300, y: -200 + vy * dt + 1800 * dt * dt, r: vx / 12 });
  if (d2) o += g(once("o-hand", () => tube(pp(0, 330, 0, 60), [250, 190], PAL.rust, { seed: 1250, w: 4.6 }) + shape(pp(-110, 40, 110, 40, 100, 100, -100, 100), PAL.cream, { seed: 1251, jit: 4, w: 4 }) + dashRow(pp(-100, 70, 100, 70), { seed: 1252, gap: 20, len: 16 }) + g(hand({ seed: 1260, ring: true, spread: 1.5, thumb: 1 }), { y: 50, sx: 1.55 })), { x: -392 + 60 * (d2 - 1), y: 610 - 90 * (d2 - 1), r: 24 - 20 * (d2 - 1), py: 0 });
  s += plane(g(o, { x: 540, y: 850 + (sh ? -34 - 30 * ov : 6 * Math.sin(t * 2.6)), sx: 0.97, r: sh ? -2.5 - 3 * ov + q * 0.4 : 1.2 * Math.sin(t * 1.5) }), c, 1);
  s += plane(shaft(pp(-300, -300, 300, -300, 1100, 2100, 100, 2100), 0.26) + motes(t, 9, 28), c, 0.75, { blur: 2 });
  // foreground, out of focus: a townsman's hat and shoulder at the frame edge
  const fg = once("s4fg", () => shape(pp(760, 2100, 800, 1800, 900, 1700, 1060, 1690, 1220, 1760, 1300, 2100), shade(PAL.blue, 0.55), { seed: 1270, jit: 5, w: 6 }) + shape(pp(880, 1720, 870, 1560, 950, 1470, 1080, 1480, 1150, 1570, 1130, 1720), shade(PAL.skin, 0.6), { seed: 1271, jit: 4, w: 6 }) + shape(pp(760, 1560, 900, 1500, 930, 1360, 1110, 1350, 1150, 1500, 1300, 1560, 1020, 1610), shade(PAL.rust, 0.6), { seed: 1272, jit: 4, w: 6 }));
  return s + plane(g(fg, { y: 12 * Math.sin(t * 2.1) }), c, 0.5, { blur: 14 });
}

// ================================================================ the square as real 3D: pinhole camera, world in metres
// x right, y up, z into the square; the dancer stands at the origin. Geometry is projected point by point and inked in
// screen space, so line weight never changes with distance. Characters are flat cards standing at 3D positions.
const F3 = 1500, NEAR = 0.25, HAZE = "#cdd8f2";
const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vnorm = (a) => { const m = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / m, a[1] / m, a[2] / m]; }, vadd = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
function mkCam(C, T) { const f = vnorm(vsub(T, C)), r = vnorm(vcross([0, 1, 0], f)), u = vcross(f, r); return { C, f, r, u }; }
const toCam = (K, p) => { const d = vsub(p, K.C); return [vdot(d, K.r), vdot(d, K.u), vdot(d, K.f)]; };
const scr = (q) => [540 + F3 * q[0] / q[2], 960 - F3 * q[1] / q[2]];
function P3(K, pts) {   // world polygon -> screen polygon, clipped at the near plane
  const c = pts.map((p) => toCam(K, p)), out = [];
  for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length], ai = a[2] >= NEAR, bi = b[2] >= NEAR; if (ai) out.push(a); if (ai !== bi) { const u = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, NEAR]); } }
  return out.length < 3 ? null : out.map(scr);
}
function L3(K, a, b) { let p = toCam(K, a), q = toCam(K, b); if (p[2] < NEAR && q[2] < NEAR) return null; if (p[2] < NEAR) [p, q] = [q, p]; if (q[2] < NEAR) { const u = (NEAR - p[2]) / (q[2] - p[2]); q = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, NEAR]; } return [scr(p), scr(q)]; }
const onScr = (p, m = 60) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return x1 > -m && x0 < W + m && y1 > -m && y0 < H + m; };
const pth = (p) => "M" + p.map((q) => `${n(q[0])},${n(q[1])}`).join("L");
const fillP = (p, fill) => (p ? `<path d="${pth(p)}Z" fill="${fill}"/>` : "");
const h2 = (i, j, k = 0) => { const x = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return x - Math.floor(x); };
// one continuous camera path: shoes -> crane up to the roofs -> crane down -> fly past the crowd -> arc round her -> push into the bakery window
const CAMK = [
  [0.0, [0.42, 0.46, -1.3], [0, 0.36, 0]], [1.3, [0.12, 0.52, -1.12], [0, 0.38, 0]], [2.0, [-2.6, 9.8, -9.2], [0, 1.2, 2.5]], [3.0, [-2.3, 1.9, -7.0], [0, 1.3, 0]],
  [4.0, [-0.6, 1.5, -3.1], [0, 1.15, 0]], [4.6, [1.9, 1.45, -2.6], [0, 1.15, 0.2]], [5.2, [3.1, 1.5, -1.0], [0.4, 1.2, 0.8]], [6.3, [6.5, 1.8, 4.3], [8.85, 1.75, 4.6]], [7.4, [6.85, 1.8, 4.42], [8.85, 1.75, 4.62]],
];
function camAt(t, wp = 0) {
  let i = 0; while (i < CAMK.length - 2 && t >= CAMK[i + 1][0]) i++;
  const a = CAMK[i], b = CAMK[i + 1], u0 = clamp((t - a[0]) / (b[0] - a[0])), u = lerp(u0, u0 * u0 * (3 - 2 * u0), 0.62), L = (p, q) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)];
  const C = L(a[1], b[1]), T = L(a[2], b[2]), sw = 0.02; C[0] += sw * Math.sin(t * 1.7); C[1] += sw * Math.sin(t * 2.3 + 1);
  const K = mkCam(C, T); if (wp) K.C = vadd(K.C, K.f, wp); return K;
}
// ---- houses as closed volumes (round 4): front + side walls, jettied upper floors, a gable roof prism with overhang and
// undersides, a chimney, recessed windows and doors with reveals and sills. Every face gets one flat tone from the way it
// faces the fixed sun; faces turned away from the camera are culled; faces are drawn in a fixed order per house and houses
// far to near, so the draw order cannot flicker. Front = the plane through O along U; Nq points into the square.
const LD = [0.42, 0, 0.26], SUN = vnorm([-LD[0], 1, -LD[2]]);   // LD: where the shadow of a point 1 m up lands
const tone = (c, nr) => { const d = vdot(nr, SUN); return d > 0.6 ? mix(c, "#fff3dc", 0.25) : d > 0.22 ? c : d > -0.3 ? shade(c, 0.4) : shade(c, 0.62); };
const cen = (P) => { const c = [0, 0, 0]; for (const q of P) { c[0] += q[0] / P.length; c[1] += q[1] / P.length; c[2] += q[2] / P.length; } return c; };
const HOUSES = [
  ...[[-8.5, 4.3, 13, 7.6, PAL.rust, PAL.lit, 0.4, 1], [-4.2, 4.2, 13.6, 9.2, PAL.blueD, PAL.cream, 0.5], [0, 4.0, 13, 7.2, PAL.rust, PAL.cream, 0.35], [5.2, 3.3, 13.4, 8.6, PAL.blueD, PAL.lit, 0.45], [1.0, 7, 21, 8.4, PAL.rust, PAL.lit, 0.4]].map(([x, w, z, h, roof, wall, jet, wsh], i) => ({ O: [x, 0, z], U: [1, 0, 0], Nq: [0, 0, -1], w, h, roof, wall, jet, wsh, seed: 2000 + i * 50 })),
  ...[[-10, 5, 7.4, PAL.rust, PAL.lit, 0, 0.4], [-5, 5, 8.8, PAL.blueD, PAL.cream, -0.5, 0.5], [0, 5, 7.0, PAL.rust, PAL.lit, 0, 0.35], [5, 4.5, 8.4, PAL.blueD, PAL.cream, -0.4, 0.5], [9.5, 3.5, 7.4, PAL.rust, PAL.lit, 0, 0.4]].map(([z, w, h, roof, wall, off, jet], i) => ({ O: [-8.5 + off, 0, z], U: [0, 0, 1], Nq: [1, 0, 0], w, h, roof, wall, jet, seed: 2300 + i * 50 })),
  ...[[-10, 6, 8.2, PAL.blueD, PAL.cream, 0, 0.45], [-4, 6, 7.2, PAL.rust, PAL.lit, 0.5, 0.4], [2, 5.5, 8.0, PAL.rust, PAL.cream, 0, 0, 1], [7.5, 5.5, 7.4, PAL.blueD, PAL.lit, 0, 0.45]].map(([z, w, h, roof, wall, off, jet, bakery], i) => ({ O: [8.5 + off, 0, z], U: [0, 0, 1], Nq: [-1, 0, 0], w, h, roof, wall, jet, bakery, seed: 2600 + i * 50 })),
];
const hGeo = (Hs) => { const { O, U, Nq, w, h, jet } = Hs, Dp = 6, rh = w * 0.62, f = jet + 0.4; return { Dp, rh, f, fh: h / 3, X: (u, v, d = 0) => [O[0] + U[0] * u + Nq[0] * d, v, O[2] + U[2] * u + Nq[2] * d] }; };
function hull(pts) { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); }
function houseShadows(K) {   // every house's cast shadow on the ground, as one multiplied shape (gable peaks give the hard diagonal edges)
  let d = "";
  for (const Hs of HOUSES) { const { X, Dp, rh, f } = hGeo(Hs), { w, h } = Hs, P = [X(0, 0, f), X(w, 0, f), X(0, 0, -Dp), X(w, 0, -Dp)]; for (const q of [X(-0.3, h, f), X(w + 0.3, h, f), X(-0.3, h, -Dp), X(w + 0.3, h, -Dp), X(w / 2, h + rh, f), X(w / 2, h + rh, -Dp)]) P.push([q[0] + LD[0] * q[1], 0, q[2] + LD[2] * q[1]]); const sp = P3(K, hull(P.map((q) => [q[0], q[2]])).map((q) => [q[0], 0, q[1]])); if (sp) d += pth(sp) + "Z"; }
  return d ? `<path d="${d}" fill="${PAL.shadow}" style="mix-blend-mode:multiply"/>` : "";
}
function house4(K, Hs, t) {
  const { O, U, Nq, w, h, seed, roof, wall, bakery, jet, wsh } = Hs, { X, Dp, rh, f, fh } = hGeo(Hs), kk = rh / (w / 2), so = 0.3, Hc = X(w / 2, h / 2, -Dp / 2);
  if ([X(0, 0, f), X(w, 0, f), X(0, h + rh, f), X(w, h + rh, f), X(0, 0, -Dp), X(w, 0, -Dp), X(w / 2, h + rh, -Dp)].every((q) => toCam(K, q)[2] < NEAR)) return "";
  const cc = toCam(K, Hc), fd = clamp((Math.hypot(cc[0], cc[1], cc[2]) - 12) / 45) * 0.55, col = (c, nr) => mix(tone(c, nr), HAZE, fd);
  const vis = (nr, P) => vdot(nr, vsub(K.C, cen(P))) > 0, nOut = (P) => { let nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[2], P[0]))); if (vdot(nr, vsub(cen(P), Hc)) < 0) nr = [-nr[0], -nr[1], -nr[2]]; return nr; };
  const face = (P, c, sd, nr, lw = 3.6) => { nr = nr || nOut(P); if (!vis(nr, P)) return ""; const q = P3(K, P); return q && onScr(q, 200) ? poly(q, col(c, nr), { seed: sd, w: lw, over: 2 }) : ""; };
  const Qd = (u0, v0, u1, v1, d) => [X(u0, v0, d), X(u1, v0, d), X(u1, v1, d), X(u0, v1, d)], nU = [-U[0], 0, -U[2]];
  const LN = (a, b, sd, o = {}) => { const l = L3(K, a, b); return l ? ink([l[0], [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2], l[1]], { seed: sd, taper: 0.1, w: 3, ...o }) : ""; };
  const WD = col(PAL.wood, Nq), beam = (q, sd, vert) => fillP(P3(K, q), WD) + (vert ? LN(q[0], q[3], sd) + LN(q[1], q[2], sd + 1) : LN(q[0], q[1], sd) + LN(q[3], q[2], sd + 1));
  const FI = (wp, fill, sd, lw = 3.2) => { const q = P3(K, wp); return q ? poly(q, fill, { seed: sd, w: lw, over: 2 }) : ""; };
  let tk = ""; const TK = (a, b) => { const l = L3(K, a, b); if (!l) return; const dx = l[1][0] - l[0][0], dy = l[1][1] - l[0][1], m = Math.hypot(dx, dy) || 1, px = -dy / m * 1.3, py = dx / m * 1.3; tk += `M${n(l[0][0])},${n(l[0][1])}L${n((l[0][0] + l[1][0]) / 2 + px)},${n((l[0][1] + l[1][1]) / 2 + py)}L${n(l[1][0])},${n(l[1][1])}L${n((l[0][0] + l[1][0]) / 2 - px)},${n((l[0][1] + l[1][1]) / 2 - py)}Z`; };
  // opening set back into the wall: glass or door at the back, the reveals that face the camera, a sill that sticks out
  const recess = (u0, v0, u1, v1, d, rc, fillc, sd, sill) => {
    let q = fillP(P3(K, Qd(u0, v0, u1, v1, d)), fillc);
    [[[X(u0, v0, d), X(u0, v1, d), X(u0, v1, d - rc), X(u0, v0, d - rc)], U], [[X(u1, v0, d), X(u1, v1, d), X(u1, v1, d - rc), X(u1, v0, d - rc)], nU], [[X(u0, v1, d), X(u1, v1, d), X(u1, v1, d - rc), X(u0, v1, d - rc)], [0, -1, 0]], [[X(u0, v0, d), X(u1, v0, d), X(u1, v0, d - rc), X(u0, v0, d - rc)], [0, 1, 0]]].forEach(([P, nr], i) => { if (vis(nr, P)) q += fillP(P3(K, P), col(wall, nr)) + LN(P[2], P[3], sd + 3 + i, { w: 2.4 }); });
    q += FI(Qd(u0, v0, u1, v1, d), "none", sd, 3);
    if (sill) { const T = [X(u0 - 0.12, v0, d), X(u1 + 0.12, v0, d), X(u1 + 0.12, v0, d + 0.16), X(u0 - 0.12, v0, d + 0.16)]; if (vis([0, 1, 0], T)) q += FI(T, col(PAL.cream, [0, 1, 0]), sd + 8, 2.4); q += FI(Qd(u0 - 0.12, v0 - 0.16, u1 + 0.12, v0, d + 0.16), col(PAL.cream, Nq), sd + 9, 2.4); }
    return q;
  };
  const r = rng(seed); let s = "";
  // chimney on the ridge, then the roof undersides, then the walls, then the roof tops
  const cu = w / 2, cd = -Dp * 0.55, c0 = h + rh - 0.6, c1 = h + rh + 1.5, CB = (du, dd) => X(cu + du, 0, cd + dd), ch = [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]].map(([a, b]) => CB(a, b));
  for (let i = 0; i < 4; i++) { const a = ch[i], b = ch[(i + 1) % 4], P = [[a[0], c0, a[2]], [b[0], c0, b[2]], [b[0], c1, b[2]], [a[0], c1, a[2]]], ce = cen(P), hc = [(ch[0][0] + ch[2][0]) / 2, ce[1], (ch[0][2] + ch[2][2]) / 2], nr = vnorm(vsub(ce, hc)); s += face(P, mix(wall, PAL.rust, 0.35), seed + 100 + i, nr, 3); }
  const slope = (sg) => [X(sg < 0 ? -so : w + so, h - so * kk, f), X(w / 2, h + rh, f), X(w / 2, h + rh, -Dp), X(sg < 0 ? -so : w + so, h - so * kk, -Dp)];
  const slopes = [-1, 1].map((sg) => { const P = slope(sg), nr = nOut(P); return { sg, P, nr, top: vis(nr, P), dist: Math.hypot(...vsub(cen(P), K.C)) }; }).sort((a, b) => b.dist - a.dist);
  for (const sl of slopes) if (!sl.top) s += face(sl.P, mix(roof, PAL.wood, 0.5), seed + 110 + sl.sg, [-sl.nr[0], -sl.nr[1], -sl.nr[2]], 3.2);
  for (const u of [0, w]) {   // side walls: L-shaped, so the jetty shows as a step at the corner
    const P = [X(u, 0, 0), X(u, fh, 0), X(u, fh, jet), X(u, h, jet), X(u, h, -Dp), X(u, 0, -Dp)], nr = u ? U : nU;
    if (vis(nr, P)) { s += face(P, wall, seed + 120 + u, nr) + LN(X(u, fh, 0), X(u, fh, -Dp), seed + 121 + u) + LN(X(u, 2 * fh, jet), X(u, 2 * fh, -Dp), seed + 122 + u) + FI([X(u, fh + fh * 0.3, -2.2), X(u, fh + fh * 0.3, -3.0), X(u, fh + fh * 0.72, -3.0), X(u, fh + fh * 0.72, -2.2)], col(PAL.blueD, nr), seed + 123 + u, 2.6); for (let i = 0; i < 8; i++) { const d = -0.4 - r() * (Dp - 0.8), y = 0.3 + r() * (h - 0.6); TK(X(u, y, d), X(u, y + 0.14, d + 0.05)); } }
  }
  const frontVis = vis(Nq, [X(w / 2, h / 2, jet)]);
  if (frontVis) {
    // ground floor: stone, a recessed door, the shadow of the jetty across the top
    s += face(Qd(0, 0, w, fh, 0), wall, seed + 2, Nq, 3.8);
    for (let row = 1; row < 4; row++) { const yy = row * 0.5; let x = 0.2 + r() * 0.5; while (x < w - 0.6) { const l = 0.5 + r() * 1.1, e = Math.min(w - 0.2, x + l); if (!(bakery && yy > 0.9 && e > 0.9 && x < w - 0.9) && !(!bakery && e > w * 0.36 && x < w * 0.64)) s += LN(X(x, yy), X(e, yy), seed + row * 20 + Math.round(x * 10), { col: PAL.red, op: 0.8, w: 2.6, taper: 0.3 }); x = e + 0.2 + r() * 0.6; } }
    if (!bakery) s += recess(w * 0.38, 0, w * 0.62, fh * 0.76, 0, 0.28, col(mix(PAL.wood, PAL.shadeTo, 0.35), Nq), seed + 9, false) + LN(X(w * 0.5, 0.1, -0.28), X(w * 0.5, fh * 0.7, -0.28), seed + 10, { col: PAL.red, op: 0.8, w: 2.4 });
    if (jet) { const q = P3(K, Qd(0, fh - 0.45, w, fh, 0)); if (q) s += shadowPoly(q); }
    if (wsh) { const q1 = P3(K, [X(0, 0), X(3.2, 0), X(3.2 * (1 - fh / 7), fh), X(0, fh)]), q2 = P3(K, [X(0, fh, jet), X(3.2 * (1 - fh / 7), fh, jet), X(0, 7, jet)]); s += (q1 ? shadowPoly(q1) : ""); s += "\u0001" + (q2 ? shadowPoly(q2) : ""); }
  }
  if (jet) s += face(Qd(0, fh, w, fh, 0).slice(0, 2).concat([X(w, fh, jet), X(0, fh, jet)]), wall, seed + 130, [0, -1, 0], 3.2);
  let late = ""; if (s.includes("\u0001")) { const k = s.indexOf("\u0001"); late = s.slice(k + 1); s = s.slice(0, k); const k2 = late.indexOf("</path>"); }   // the wall shadow on the upper storeys goes on after that wall
  if (frontVis) {
    s += face([X(0, fh, jet), X(w, fh, jet), X(w, h, jet), X(w / 2, h + rh, jet), X(0, h, jet)], wall, seed + 3, Nq, 3.8);
    s += recess(w / 2 - 0.35, h + rh * 0.22, w / 2 + 0.35, h + rh * 0.22 + 0.8, jet, 0.18, col(PAL.blueD, Nq), seed + 1, true);
    for (let fl = 1; fl < 3; fl++) {
      const y0 = fl * fh, y1 = y0 + fh;
      if (!(bakery && fl === 1)) {
        for (const u of [0.33, 0.66]) s += beam(Qd(w * u - 0.09, y0, w * u + 0.09, y1, jet), seed + 30 + fl * 5 + u * 10, true);
        s += beam([X(0.2, y0 + 0.12, jet), X(w * 0.33 - 0.3, y1 - 0.14, jet), X(w * 0.33 - 0.12, y1 - 0.14, jet), X(0.38, y0 + 0.12, jet)], seed + 40 + fl, true) + beam([X(w - 0.2, y0 + 0.12, jet), X(w * 0.66 + 0.3, y1 - 0.14, jet), X(w * 0.66 + 0.12, y1 - 0.14, jet), X(w - 0.38, y0 + 0.12, jet)], seed + 45 + fl, true);
        s += recess(w * 0.41, y0 + fh * 0.26, w * 0.59, y0 + fh * 0.74, jet, 0.2, col(PAL.blueD, Nq), seed + 50 + fl * 12, true) + LN(X(w * 0.5, y0 + fh * 0.26, jet - 0.2), X(w * 0.5, y0 + fh * 0.74, jet - 0.2), seed + 55 + fl, { col: PAL.cream, w: 2.4 }) + LN(X(w * 0.41, y0 + fh * 0.5, jet - 0.2), X(w * 0.59, y0 + fh * 0.5, jet - 0.2), seed + 56 + fl, { col: PAL.cream, w: 2.4 });
      }
      for (let i = 0; i < 5; i++) { const x = 0.3 + r() * (w - 0.6), y = y0 + 0.2 + r() * (fh - 0.4); TK(X(x, y, jet), X(x + 0.12 * (r() - 0.5), y + 0.14, jet)); }
      s += beam(Qd(-0.02, y0 - 0.11, w + 0.02, y0 + 0.11, jet), seed + 70 + fl, false);
    }
    s += beam(Qd(0, fh, 0.17, h, jet), seed + 80, true) + beam(Qd(w - 0.17, fh, w, h, jet), seed + 82, true);
    // the eaves throw a band of shade down the gable
    const e1 = P3(K, [X(0, h, jet), X(w / 2, h + rh, jet), X(w, h, jet), X(w, h - 0.5, jet), X(w / 2, h + rh - 0.62, jet), X(0, h - 0.5, jet)]); if (e1) s += shadowPoly(e1);
    s += late;
  }
  const pt = (u, v) => X(u, v, 0), Q = (u0, v0, u1, v1) => Qd(u0, v0, u1, v1, 0);
  if (bakery && frontVis) {   // the shop window: a lit back wall with shelves inside, the baker behind the sill, a pretzel sign outside
    const opW = Q(0.9, 0.95, w - 0.9, 2 * fh - 0.2), op = P3(K, opW), ipt = (u, v, d) => [O[0] + d, v, O[2] + u];
    if (op) {
      let inn = fillP(P3(K, [ipt(-2, -0.5, 2.6), ipt(w + 2, -0.5, 2.6), ipt(w + 2, 7, 2.6), ipt(-2, 7, 2.6)]), shade(PAL.lit, 0.3)) + fillP(P3(K, [ipt(-2, -0.5, 2.6), ipt(w + 2, -0.5, 2.6), ipt(w + 2, 1.2, 2.6), ipt(-2, 1.2, 2.6)]), shade(PAL.wood, 0.45));
      inn += FI([ipt(0.6, 0, 2.58), ipt(2.2, 0, 2.58), ipt(2.2, 2.0, 2.58), ipt(1.4, 2.6, 2.58), ipt(0.6, 2.0, 2.58)], PAL.mouth, seed + 90, 3.4) + FI([ipt(0.95, 0.9, 2.56), ipt(1.85, 0.9, 2.56), ipt(1.85, 1.7, 2.56), ipt(1.4, 2.05, 2.56), ipt(0.95, 1.7, 2.56)], PAL.gold, seed + 91, 2.6);
      for (const [sy, sd] of [[2.2, 0], [3.1, 1]]) { inn += fillP(P3(K, [ipt(2.7, sy - 0.07, 2.45), ipt(w + 1, sy - 0.07, 2.45), ipt(w + 1, sy + 0.05, 2.45), ipt(2.7, sy + 0.05, 2.45)]), shade(PAL.wood, 0.3)) + LN(ipt(2.7, sy + 0.05, 2.45), ipt(w + 1, sy + 0.05, 2.45), seed + 92 + sd); for (let i = 0; i < 5; i++) { const c = toCam(K, ipt(3.1 + i * 0.62 + sd * 0.2, sy + 0.17, 2.4)); if (c[2] > 0.5) { const S = scr(c), k = F3 / c[2] * 0.0036; setInk(clamp(1 / k, 0.3, 5)); inn += g(loaf(2700 + i + sd * 9), { x: S[0], y: S[1], sx: k }); setInk(1); } } }
      const bc = toCam(K, ipt(w / 2, 0.95, 0.4));
      if (bc[2] > 0.5) { const S = scr(bc), k = F3 / bc[2] * 0.0013; setInk(clamp(1 / k, 0.3, 5)); inn += g(bakerRig(t - 5.6), { x: S[0], y: S[1], sx: k, px: 560, py: 1500 }); setInk(1); }
      s += poly(op, mix(PAL.blueD, PAL.shadeTo, 0.5), { seed: seed + 95, w: 4 }) + `<clipPath id="bkc"><path d="${pth(op)}Z"/></clipPath><g clip-path="url(#bkc)">${inn}</g>` + poly(op, "none", { seed: seed + 95, w: 4 });
    }
    s += beam(Q(0.7, 0.8, w - 0.7, 0.97), seed + 96, false);
    const b0 = [O[0], 2 * fh + 0.9, O[2] + 0.5], b1 = [O[0] - 1.3, 2 * fh + 0.9, O[2] + 0.5], bc2 = toCam(K, b1); s += LN(b0, b1, seed + 97, { w: 5, taper: 0.05 });
    if (bc2[2] > 0.5) { const S = scr(bc2), k = F3 / bc2[2] * 0.0042; setInk(clamp(1 / k, 0.3, 5)); s += g(ink(pp(0, 0, 0, 70), { seed: 920, w: 4 }) + tube(pp(-60, 150, -70, 90, -20, 76, 30, 110, 0, 170, -40, 190), [20, 22, 20, 22, 18], PAL.gold, { seed: 921, w: 3 }) + tube(pp(60, 150, 70, 90, 20, 76, -30, 110, 0, 170, 40, 190), [20, 22, 20, 22, 18], PAL.gold, { seed: 922, w: 3 }), { x: S[0], y: S[1], sx: k, r: 9 * Math.sin(t * 3.1) }); setInk(1); }
  }

  for (const sl of slopes) if (sl.top) {
    s += face(sl.P, roof, seed + sl.sg, sl.nr, 3.8);
    for (let j = 1; j < 5; j++) { const a = j / 5, u = sl.sg < 0 ? lerp(-so, w / 2, a) : lerp(w + so, w / 2, a), v = lerp(h - so * kk, h + rh, a), du = sl.sg < 0 ? 0.1 : -0.1; for (let d = f - 0.3; d > -Dp + 0.2; d -= 0.6) TK(X(u, v, d), X(u + du, v + 0.1 * kk, d - 0.04)); }
  }
  return s + (tk ? `<path d="${tk}" fill="${PAL.red}" opacity="0.8"/>` : "");
}
function ground3(K) {
  const tones = [PAL.lit, "#f1c398", PAL.litH, "#eebb92"], D = ["", "", "", ""], cs = 0.3; let big = "";
  let s = fillP(P3(K, [[-90, 0, -50], [90, 0, -50], [90, 0, 140], [-90, 0, 140]]), "#d3a07e");
  for (let j = -34; j < 44; j++) {
    const off = (h2(j, 7) - 0.5) * cs;
    for (let i = -29; i < 29; i++) {
      const x0 = i * cs + off, z0 = j * cs, c = toCam(K, [x0 + cs / 2, 0, z0 + cs / 2]); if (c[2] < 0.3) continue;
      const size = F3 * cs / c[2]; if (size < 7) continue;
      const sx = 540 + F3 * c[0] / c[2], sy = 960 - F3 * c[1] / c[2]; if (sx < -size || sx > W + size || sy < -size || sy > H + size) continue;
      const gp = cs * 0.07, q = [[x0 + gp, 0, z0 + gp], [x0 + cs - gp, 0, z0 + gp], [x0 + cs - gp, 0, z0 + cs - gp], [x0 + gp, 0, z0 + cs - gp]].map((p) => toCam(K, p)); if (q.some((p) => p[2] < NEAR)) continue;
      const p = q.map(scr), tn = Math.floor(h2(i, j) * 4);
      if (size > 28) {
        const e = []; for (let a = 0; a < 4; a++) { const A = p[a], B = p[(a + 1) % 4]; e.push([lerp(A[0], B[0], 0.2), lerp(A[1], B[1], 0.2)], [lerp(A[0], B[0], 0.8), lerp(A[1], B[1], 0.8)]); }
        big += shape(e, tones[tn], { seed: 5000 + i * 131 + j, jit: Math.min(7, size * 0.025), w: 2.8, wob: 0.6, op: n(clamp((size - 28) / 16)) });   // the ink fades out with distance
        if (size > 44 && h2(i, j, 3) < 0.4) big += fine([[lerp(p[3][0], p[2][0], 0.2), lerp(p[3][1], p[0][1], 0.72)], [lerp(p[3][0], p[2][0], 0.45), lerp(p[3][1], p[0][1], 0.8)]], { seed: 6000 + i * 131 + j, w: 2.2 });
      } else D[tn] += pth(p) + "Z";
    }
  }
  return s + D.map((d, i) => (d ? `<path d="${d}" fill="${tones[i]}"/>` : "")).join("") + big;
}
const CROWD3 = [   // x, z on the ground, then the townie's look
  { x: -3.3, z: -0.4, s: 1.02, seed: 500, col: PAL.rust, bw: 125, hw: 76, jowl: 1.4, hat: "brim", hatCol: PAL.blueD, beard: 1, nose: 1.2, hip: 1.25, sho: 0.9 },
  { x: -4.3, z: 1.6, s: 1.0, seed: 530, col: PAL.blue, bw: 66, bh: 300, hw: 46, hh: 84, jowl: 0.85, hat: "tall", hatCol: PAL.rust, nose: 1.7, mouth: "o", neck: 26, hip: 0.8, ears: true },
  { x: -2.7, z: 2.3, s: 0.52, seed: 545, col: PAL.gold, bw: 84, bh: 170, hw: 84, hh: 80, jowl: 1.1, hat: "bald", nose: 0.6, mouth: "o", ears: true },
  { x: -3.2, z: 3.3, s: 0.85, seed: 560, col: PAL.cream, bw: 100, bh: 190, hw: 68, jowl: 1.45, hat: "hood", hatCol: PAL.rust, nose: 0.8, hip: 1.5, sho: 0.8, apron: true },
  { x: 3.0, z: 3.0, s: 0.95, seed: 590, col: PAL.cream, bw: 70, bh: 310, hw: 48, hh: 86, jowl: 0.85, hat: "bald", beard: 2, nose: 1.7, neck: 20, hip: 0.75, stub: true, ears: true },
  { x: 4.0, z: 1.9, s: 1.0, seed: 620, col: PAL.blue, bw: 135, bh: 215, hw: 80, jowl: 1.5, hat: "brim", hatCol: PAL.rust, nose: 1.1, hip: 1.1, sho: 1.1, stub: true, apron: true, pointer: true },
  { x: 4.5, z: -1.7, s: 1.0, seed: 650, col: PAL.rust, bw: 88, bh: 250, hw: 62, jowl: 1.25, hat: "coif", nose: 1, mouth: "o", hip: 1.45, sho: 0.75 },
  { x: -1.7, z: -4.2, s: 1.05, seed: 680, col: PAL.blue, bw: 110, bh: 240, hw: 70, jowl: 1.3, hat: "hood", hatCol: PAL.rust, nose: 1, hip: 1.2 },
  { x: 1.5, z: -4.7, s: 1.08, seed: 710, col: PAL.rust, bw: 120, bh: 250, hw: 74, jowl: 1.4, hat: "brim", hatCol: PAL.blueD, nose: 1.2, sho: 1.1 },
  { x: 2.8, z: -3.7, s: 0.95, seed: 740, col: PAL.cream, bw: 76, bh: 290, hw: 50, hh: 82, jowl: 0.9, hat: "coif", nose: 1.5, neck: 18, hip: 1.3, apron: true },
  { x: 6.4, z: 1.5, s: 1.05, seed: 800, col: PAL.blue, bw: 118, bh: 235, hw: 76, jowl: 1.45, hat: "coif", nose: 1.1, mouth: "o", hip: 1.35, sho: 0.85, apron: true },
  { x: -3.0, z: -3.1, s: 1.0, seed: 770, col: PAL.gold, bw: 96, bh: 230, hw: 66, jowl: 1.2, hat: "tall", hatCol: PAL.blue, nose: 1.3, stub: true, ears: true },
];
const LDIR = [0.42, 0, 0.26];   // where a 1 m high point's shadow lands (sun low on the left)
function scene3(t, wp = 0, o = {}) {
  LIVE = true; const K = o.K || camAt(t, wp);
  let s = `<rect width="${W}" height="${H}" fill="${PAL.sky}"/>`;
  for (let i = 0; i < 4; i++) { const c = toCam(K, [-70 + i * 48 + t * 1.5, 30 + i * 9, 150]); if (c[2] > 1) { const S = scr(c); setInk(1); s += g(shape(pp(-130, 0, -90, -34, -30, -30, 0, -62, 60, -52, 90, -20, 140, -6, 100, 16, -90, 18), "#eef0f4", { seed: 205 + i, jit: 8, w: 2.6, col: PAL.red, op: 0.7 }), { x: S[0], y: S[1], sx: 1 + i * 0.25 }); } }
  for (let i = 0; i < 4; i++) { const c = toCam(K, [-16 + ((t * 3.5 + i * 9) % 34), 12.5 + i * 1.1 + 0.4 * Math.sin(t * 2 + i), 16 + i * 3]); if (c[2] > 2) { const S = scr(c); s += bird(S[0], S[1], clamp(22 / c[2], 0.5, 1.5), Math.sin(t * 16 + i * 2), 400 + i); } }
  const sp = P3(K, [[-3, 0, 55], [-3, 16, 55], [1, 16, 55], [1, 27, 55], [2.1, 27, 55], [3, 46, 55], [3.9, 27, 55], [5, 27, 55], [5, 20, 55], [11, 20, 55], [11, 0, 55]]);
  if (sp) s += poly(sp, "#a9b8ea", { seed: 200, w: 2.4, col: PAL.red, over: 1 });
  s += ground3(K);
  s += houseShadows(K);
  HOUSES.map((Hs) => { const c = toCam(K, [Hs.O[0] + Hs.U[0] * Hs.w / 2 - Hs.Nq[0] * 3, 3, Hs.O[2] + Hs.U[2] * Hs.w / 2 - Hs.Nq[2] * 3]); return [Math.hypot(c[0], c[1], c[2]), Hs]; }).sort((a, b) => b[0] - a[0]).forEach(([, Hs]) => { s += house4(K, Hs, t); });
  // the cards
  const cards = [], dS = scr(toCam(K, [0, 1, 0]));
  if (t < 1.4) cards.push({ pos: [0, 0, 0], mpp: 0.0008, ax: 540, ay: 1420, build: () => legs(t), lead: true, noSh: true });
  else { const { k, dt } = stepAt(t, 0.2), ov = ring(dt, 11, 30); const sw = clamp((t - 1.4) / 0.55), big = 1 + 1.2 * (1 - sw * sw * (3 - 2 * sw)); cards.push({ pos: [0, 0, 0], mpp: 0.0029 * big, ax: 0, ay: 0, build: () => dancer(k, ov, k >> 1), hop: (k % 2 ? 0 : -26) * (1 - 0.3 * ov), lead: true }); }
  CROWD3.forEach((c, i) => {
    const pos = [c.x, 0, c.z], back = c.x * (K.C[0] - c.x) + c.z * (K.C[2] - c.z) > 0, point = c.pointer && t > 3.3 ? 1 + 0.25 * ring(t - 3.3, 9, 28) : 0, gasp = (i === 1 || i === 6) && t > 3.8, bl = Math.abs(((t + i * 0.37) % 1.3) - 1.2) < 0.05 ? 1 : 0;
    cards.push({ pos, mpp: 0.0038 * c.s, ax: 0, ay: 0, sh: c.x < -4.4, bob: 1 + 0.012 * Math.sin(t * 3 + i * 1.7), hop: gasp ? -14 * ring(t - 3.8, 9, 26) : 0,
      build: (S) => { const lk = S[0] < dS[0] ? 1 : -1; return townie({ ...c, sh: c.x < -4.4, back, look: lk, arm: point, armSide: lk, blink: bl, mouth: point || gasp ? "o" : c.mouth }); } });
  });
  let shd = ""; const out = [];
  for (const cd of cards) {
    const c = toCam(K, cd.pos); if (c[2] < 0.45) continue;
    const S = scr(c), k = F3 / c[2] * cd.mpp; if (S[0] < -700 * k - 100 || S[0] > W + 700 * k + 100) continue;
    setInk(clamp(1 / k, 0.3, 5)); const inner = cd.build(S); setInk(1);
    let v = g(inner, { x: S[0], y: S[1] + (cd.hop || 0) * k, sx: k, sy: k * (cd.bob || 1), px: cd.ax, py: cd.ay });
    if (!cd.lead && c[2] < 2.8) v = `<g filter="url(#dof${c[2] < 1.25 ? 8 : c[2] < 2.0 ? 4 : 2})">${v}</g>`;
    out.push([c[2], v]);
    if (!cd.noSh && !cd.sh && c[2] > 1.2) { const a = toCam(K, vadd(cd.pos, K.r)), b = toCam(K, vadd(cd.pos, LDIR)); if (a[2] > NEAR && b[2] > NEAR) { const A = scr(a), B = scr(b), m = cd.mpp; shd += `<g transform="matrix(${(A[0] - S[0]) * m},${(A[1] - S[1]) * m},${-(B[0] - S[0]) * m},${-(B[1] - S[1]) * m},${n(S[0])},${n(S[1])}) translate(${-cd.ax} ${-cd.ay})" filter="url(#sil)" style="mix-blend-mode:multiply">${inner}</g>`; } }
  }
  out.sort((a, b) => b[0] - a[0]); LIVE = false;
  return s + shd + out.map((v) => v[1]).join("");
}

// ================================================================ assemble: one travelling take (0 - 7.3 s), one whip, the official
const CUT = 7.3;
export function draw(t) {
  const f = Math.round(t * FPS), fc = Math.round(CUT * FPS); t = f / FPS;
  let wp = 0, bx = 0, by = 0;
  if (f < fc && fc - f <= 3) { const j = 3 - (fc - f); wp = [0.25, 0.6, 1.1][j]; bx = [10, 30, 58][j]; by = bx * 0.3; }
  if (f >= fc && f - fc < 3) { wp = [0.46, 0.27, 0.09][f - fc]; bx = [46, 22, 7][f - fc]; by = bx * 0.3; }
  if (t > 1.3 && t < 1.96) { by = 22 * Math.sin(PI * (t - 1.3) / 0.66) + 52 * Math.max(0, 1 - Math.abs(t - 1.4) / 0.1); bx = by * 0.25; }   // motion blur on the fast crane-up (the close rig swaps for the wide one under it)
  const body = f < fc ? scene3(t, wp) + motes(t, 5, 22) : shot4(t - CUT, wp);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}`
    + (bx ? `<filter id="whip" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feGaussianBlur stdDeviation="${n(bx)} ${n(by)}"/></filter>` : "") + `</defs><rect width="${W}" height="${H}" fill="${PAL.lit}"/>`
    + (bx ? `<g filter="url(#whip)">${body}</g>` : body) + `</svg>`;
}
// framecheck: no captions; faces = the two close-up leads once they are framed (screen px)
export function probe(t) {
  if (t >= CUT) return { shot: "s2", faces: [{ id: "official", x: 540, y: 900, r: 330 }], props: [], caption: null, captionLine: null };
  const faces = []; if (t > 6.4) { const c = toCam(camAt(t), [8.9, 0.95 + 860 * 0.0013, 4.75]), S = scr(c); faces.push({ id: "baker", x: S[0], y: S[1], r: 210 * F3 / c[2] * 0.0013 }); }
  return { shot: "s1", faces, props: [], caption: null, captionLine: null };
}
