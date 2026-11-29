// Old-cartoon-cel look test (28 Nov 2026, Jonny picked "code-drawn only"): the 1518 dancing plague in Strasbourg, 10 s,
// 4 shots joined by 6-frame zoom-whips, no voice, no captions, no lettering. Kit: tools/svg2d/lib/oldcel.mjs.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/oldcel-dancing-test.mjs out/oldcel-dancing-raw.mp4
//   node tools/svg2d/oldcel-finish.mjs out/oldcel-dancing-raw.mp4 out/oldcel-dancing-test.mp4     (old-film pass)
import { PAL, n, lerp, clamp, mix, shade, rng, pp, ell, mirror, g, ring, ink, fine, shape, poly, tube, along, ticks, dots, dashRow, crack, masonry, grain, cobbleField, eye, teeth, hand, glint, shadowPoly, layer, plane, pz, DEPTH_DEFS, haze, castShadow, shaft, motes } from "../lib/oldcel.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 10;
const CUTS = [0, 2.3, 5.0, 7.3, 10];
const memo = {}, once = (k, f) => (memo[k] ??= f());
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
  const { seed, bw = 95, bh = 250, col = PAL.blue, hw = 62, hh = 72, jowl = 1.2, hat = "coif", hatCol = PAL.cream, beard = 0, nose = 1, look = 0, mouth = "line", sh = false, arm = 0, armSide = -1, blink = 0, hip = 1, sho = 1, apron = false, neck = 0, stub = false, ears = false } = o;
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
  return s + g(h, { x: 0, y: -bh - hh * 0.72 - neck, r: look * 4 });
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
function shot1(t, wp = 0) {
  const { k, dt } = stepAt(t, 1 / 6), ov = ring(dt, 12, 34), P = S1P[k % 4], punch = t > 1.2 ? 0.1 * (1 - 0.6 * ring(t - 1.2, 9, 22)) : 0;
  const c = { x: lerp(480, 600, t / 2.3) + 10 * Math.sin(t * 1.7), y: 1040 + 12 * Math.sin(t * 2.3 + 1), p: pz(1.02 + 0.045 * t + punch) + wp, r: 0.7 * Math.sin(t * 1.3) };
  const ground = once("s1g", () => `<rect x="-300" y="-300" width="1700" height="2600" fill="${PAL.mortar}"/>` + cobbleField(-240, 1320, -140, 2120, { seed: 11, h0: 62, h1: 190 })
    + crack(700, 1500, 240, 0.4, { seed: 12 }) + crack(180, 1680, 180, -0.5, { seed: 13 }) + ticks(-200, 400, 1500, 1600, 60, { seed: 14, len: 11, angVar: 1.5 })
    + shadowPoly(pp(-400, -400, 1500, -400, 1500, 260, -400, 760)));
  const boot = once("s1b", () => shoe({ col: mix(PAL.blueD, PAL.ink, 0.25), toes: false, seed: 40 }));
  let bg = "";
  [[60, 520, -1, 0], [190, 560, 1, 0], [930, 500, -1, 1], [1050, 545, 1, 0]].forEach(([x, y, sx, tap]) => { bg += tube(pp(x, y - 330, x, y - 10), [84, 70], shade(PAL.rust, 0.55), { seed: 41 + x, w: 3 }) + g(boot, { x, y, sx: 0.5 * sx, sy: 0.5, px: -5, py: -70, r: tap ? -sx * 14 * Math.max(0, Math.sin(t * 9)) : 0 }); });
  let s = plane(ground, c, 1.05) + plane(bg, c, 1.7, { blur: 2 }), fg = "";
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
  s += plane(fg, c, 1) + plane(g(hem, { x: 540 + (k % 2 ? 22 : -22) * (1 + 0.5 * ov), y: -260, r: (k % 2 ? 2.4 : -2.4) * (1 + 0.6 * ov), px: 540, py: -260 }), c, 0.9);
  s += plane(shaft(pp(300, -300, 900, -300, 1500, 2100, 500, 2100), 0.3) + motes(t, 3, 30), c, 0.7, { blur: 2 });
  // foreground, out of focus: a cart wheel turning at the frame edge
  const wheel = once("wheel", () => { const a = shade(PAL.wood, 0.45), b = shade(PAL.wood, 0.65); let w = ink(ell(0, 0, 330, 330, 16), { closed: true, w: 64, col: a, seed: 96, wob: 3 }); for (let i = 0; i < 6; i++) w += ink(pp(Math.cos(i * PI / 3) * 40, Math.sin(i * PI / 3) * 40, Math.cos(i * PI / 3) * 310, Math.sin(i * PI / 3) * 310), { w: 34, col: a, seed: 97 + i, taper: 0.02 }); return w + shape(ell(0, 0, 70, 70, 10), b, { seed: 98, w: 5 }); });
  return s + plane(g(wheel, { x: 1130, y: 1720, r: t * 40 }), c, 0.5, { blur: 8 });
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
const CROWD = [
  { x: 55, y: 1425, s: 1.02, sh: true, seed: 500, col: PAL.rust, bw: 125, hw: 76, jowl: 1.4, hat: "brim", hatCol: PAL.blueD, beard: 1, nose: 1.2, hip: 1.25, sho: 0.9 },
  { x: 205, y: 1385, s: 0.95, sh: true, seed: 530, col: PAL.blue, bw: 66, bh: 300, hw: 46, hh: 84, jowl: 0.85, hat: "tall", hatCol: PAL.rust, nose: 1.7, mouth: "o", neck: 26, hip: 0.8, ears: true },
  { x: 290, y: 1440, s: 0.5, sh: true, seed: 545, col: PAL.gold, bw: 84, bh: 170, hw: 84, hh: 80, jowl: 1.1, hat: "bald", nose: 0.6, mouth: "o", ears: true },
  { x: 352, y: 1350, s: 0.8, sh: true, seed: 560, col: PAL.cream, bw: 100, bh: 190, hw: 68, jowl: 1.45, hat: "hood", hatCol: PAL.rust, nose: 0.8, hip: 1.5, sho: 0.8, apron: true },
  { x: 820, y: 1362, s: 0.86, seed: 590, col: PAL.cream, bw: 70, bh: 310, hw: 48, hh: 86, jowl: 0.85, hat: "bald", beard: 2, nose: 1.7, neck: 20, hip: 0.75, stub: true, ears: true },
  { x: 945, y: 1398, s: 0.97, seed: 620, col: PAL.blue, bw: 135, bh: 215, hw: 80, jowl: 1.5, hat: "brim", hatCol: PAL.rust, nose: 1.1, armSide: -1, hip: 1.1, sho: 1.1, stub: true, apron: true },
  { x: 1066, y: 1436, s: 1.04, seed: 650, col: PAL.rust, bw: 88, bh: 250, hw: 62, jowl: 1.25, hat: "coif", nose: 1, mouth: "o", hip: 1.45, sho: 0.75 },
];
function crowd(t) {
  let s = "", sh = "";
  CROWD.forEach((o, i) => {
    const point = i === 5 ? (t > 1.0 ? 1 + 0.25 * ring(t - 1.0, 9, 28) : 0) : 0, gasp = i === 1 && t > 1.6, bl = Math.abs(((t + i * 0.37) % 1.3) - 1.2) < 0.05 ? 1 : 0;
    const key = `c${i}-${point > 0 ? "p" : ""}${gasp ? "g" : ""}${bl}-${i === 5 ? n(point * 20) : 0}`;
    const body = once(key, () => townie({ ...o, look: o.x < 540 ? 1 : -1, arm: point, blink: bl, mouth: i === 5 && point ? "o" : gasp ? "o" : o.mouth, armSide: o.armSide ?? (o.x < 540 ? 1 : -1) }));
    if (!o.sh) sh += castShadow(body, o.x, o.y, o.s);
    s += g(body, { x: o.x, y: o.y + (gasp ? -14 * ring(t - 1.6, 9, 26) : 0), sx: o.s, sy: o.s * (1 + 0.012 * Math.sin(t * 3 + i * 1.7)) });
  });
  return sh + s;
}
function shot2(t, wp = 0) {
  const c = { x: lerp(455, 635, t / 2.7), y: lerp(1000, 1050, t / 2.7), p: 0.03 + 0.06 * t + wp, r: 0.5 * Math.sin(t * 0.9) };
  const far = once("s2far", () => {
    const B = "#9db0e8", B2 = "#b4c3ee"; let s = poly(pp(-300, 1130, -300, 700, -160, 640, -40, 720, 60, 620, 180, 700, 330, 690, 420, 600, 500, 700, 980, 690, 1080, 610, 1200, 700, 1400, 660, 1400, 1130), B2, { line: false });
    s += poly(pp(520, 1130, 520, 640, 640, 640, 640, 380, 672, 380, 705, 110, 738, 380, 770, 380, 770, 560, 930, 560, 930, 1130), B, { seed: 200, w: 2.6, col: PAL.red });
    s += shape(ell(850, 700, 46, 46, 10), B2, { seed: 201, w: 2.4, col: PAL.red }) + ticks(540, 400, 380, 700, 40, { seed: 202, len: 20, ang: PI / 2, angVar: 0.05 }) + dashRow(pp(640, 470, 770, 470), { seed: 203, gap: 14, len: 26 }) + dashRow(pp(524, 760, 930, 760), { seed: 204, gap: 22, len: 40 });
    return s;
  });
  const mid = once("s2mid", () => house(-260, 280, 560, 1150, { seed: 210, sh: true }) + house(40, 300, 470, 1140, { seed: 230, sh: true, roof: PAL.blueD, wall: PAL.cream }) + house(1010, 320, 520, 1150, { seed: 250, wall: PAL.cream }) + house(740, 290, 600, 1140, { seed: 270, roof: PAL.blueD }));
  const ground = once("s2g", () => {
    let s = `<rect x="-400" y="1128" width="1900" height="1100" fill="${PAL.lit}"/>`;
    for (let y = 1150, i = 0; y < 1500; y += 16 + i * 5, i++) s += dashRow(pp(-300, y, 540, y + 2, 1380, y), { seed: 280 + i, gap: 34 + i * 5, len: 22 + i * 3, ang: 0, jit: 0.06 }) + ticks(-300, y, 1680, 14, 16, { seed: 290 + i, len: 7 + i, ang: PI / 2, angVar: 0.2 });
    s += cobbleField(-300, 1400, 1500, 2100, { seed: 21, h0: 50, h1: 96 });
    // the well
    s += poly(pp(700, 1160, 840, 1160, 850, 1250, 690, 1250), PAL.litH, { seed: 295, w: 3.4 }) + masonry(696, 1164, 148, 84, { seed: 296, course: 26, cracks: 0 }) + poly(rect(706, 1040, 12, 124), PAL.wood, { seed: 297, w: 2.6 }) + poly(rect(822, 1040, 12, 124), PAL.wood, { seed: 298, w: 2.6 }) + poly(pp(690, 1046, 770, 1000, 850, 1046), PAL.rust, { seed: 299, w: 3 });
    return s + shadowPoly(pp(-500, 1128, 420, 1128, 330, 1330, 120, 1470, -500, 1640)) + shadowPoly(pp(850, 1250, 690, 1250, 600, 1290, 780, 1300));
  });
  const { k, dt } = stepAt(t, 0.2), ov = ring(dt, 11, 30), hop = k % 2 ? 0 : -26;
  let s = `<rect width="${W}" height="${H}" fill="${PAL.sky}"/>`;
  for (let i = 0; i < 3; i++) s += g(once("cloud" + i, () => shape(pp(-130, 0, -90, -34, -30, -30, 0, -62, 60, -52, 90, -20, 140, -6, 100, 16, -90, 18), "#eef0f4", { seed: 205 + i, jit: 8, w: 2.6, col: PAL.red, op: 0.7 })), { x: ((180 + i * 420 + t * 14) % 1500) - 200 - (c.x - 540) * 0.15, y: 250 + i * 110, sx: 1 + i * 0.25 });
  s += plane(birds(t, 300) + far, c, 6, { blur: 2 }) + haze(0.6) + plane(mid, c, 2.3) + haze(0.22) + plane(ground, c, 1.2);
  const dn = dancer(k, ov, k >> 1);
  s += plane(castShadow(dn, 540, 1446, 0.84) + g(dn, { x: 540, y: 1440 + hop * (1 - 0.3 * ov), sx: 0.84 }), c, 1.2) + plane(crowd(t), c, 1.08);
  s += plane(shaft(pp(-200, -200, 500, -200, 1300, 2000, 300, 2000), 0.26) + motes(t, 5, 26), c, 0.8, { blur: 2 });
  const fgH = once("s2fg", () => {
    const a = shade(PAL.rust, 0.62), b = shade(PAL.blue, 0.55); let f = shape(pp(-170, 2000, -150, 1760, -60, 1640, 70, 1610, 210, 1650, 290, 1780, 300, 2000), shade(PAL.skin, 0.6), { seed: 700, jit: 5 });
    f += shape(pp(-260, 1700, -90, 1640, -40, 1500, 180, 1490, 240, 1640, 400, 1700, 70, 1750), a, { seed: 701, jit: 4 }) + ticks(-100, 1760, 380, 160, 22, { seed: 702, len: 16, ang: PI / 2, angVar: 0.3, col: PAL.ink });
    f += shape(pp(800, 2000, 790, 1790, 850, 1660, 960, 1590, 1090, 1640, 1170, 1780, 1190, 2000), b, { seed: 703, jit: 5 }) + shape(pp(960, 1590, 1000, 1500, 1080, 1520, 1050, 1610), b, { seed: 704 }) + dashRow(pp(830, 1800, 980, 1760, 1150, 1810), { seed: 705, gap: 18, len: 12 }) + dashRow(pp(820, 1880, 980, 1840, 1170, 1890), { seed: 706, gap: 18, len: 12 });
    return f;
  });
  return s + plane(g(fgH, { y: 8 * Math.sin(t * 2.4) - 40 }), c, 0.55, { blur: 8 });
}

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
function shot3(t, wp = 0) {
  const T0 = 0.7, go = t >= T0, m = go ? Math.floor((t - T0) / 0.2 + 1e-6) : -1, dt = go ? t - T0 - m * 0.2 : 0, ov = go ? ring(dt, 11, 30) : 0, A = m % 2 === 0;
  const punch = go ? 0.1 * (1 - 0.7 * ring(t - T0, 8, 22)) : 0, c = { x: lerp(620, 480, t / 2.3) + 8 * Math.sin(t * 1.2), y: 930 + 30 * (t / 2.3), p: pz(1.02 + 0.03 * t + punch) + wp, r: 0.6 * Math.sin(t * 1.1 + 1) };
  const bg = once("s3bg", () => {
    let s = `<rect x="-300" y="-300" width="1700" height="2500" fill="${PAL.lit}"/>` + ticks(-200, -200, 1500, 1300, 50, { seed: 900, len: 10, angVar: 1.5 });
    s += masonry(-260, 1180, 1100, 500, { seed: 901, course: 74, cracks: 2 }) + poly(rect(-300, 1150, 1700, 34), PAL.wood, { seed: 902, w: 3.4 }) + grain(-300, 1154, 1700, 26, { seed: 903 });
    for (const x of [-40, 420, 760]) s += poly(rect(x, -300, 34, 1450), PAL.wood, { seed: 904 + x, w: 3.2 }) + grain(x + 2, -300, 30, 1450, { seed: 905 + x, ang: PI / 2 });
    s += poly(pp(0, 1150, 400, 300, 440, 300, 40, 1150), PAL.wood, { seed: 906, w: 3 }) + poly(rect(-300, 250, 1700, 34), PAL.wood, { seed: 907, w: 3.2 }) + grain(-300, 254, 1700, 26, { seed: 908 });
    // window + shutters
    s += poly(rect(110, 420, 240, 330), PAL.blueD, { seed: 910, w: 3.6 }) + ink(pp(230, 420, 230, 750), { seed: 911, col: PAL.cream, w: 4 }) + ink(pp(110, 585, 350, 585), { seed: 912, col: PAL.cream, w: 4 }) + poly(rect(30, 420, 78, 330), PAL.rust, { seed: 913, w: 3.2 }) + grain(34, 424, 70, 322, { seed: 914, ang: PI / 2 }) + poly(rect(352, 420, 60, 330), PAL.rust, { seed: 915, w: 3.2 });
    // door
    s += poly(pp(820, 1690, 820, 800, 880, 700, 1010, 660, 1140, 700, 1200, 800, 1200, 1690), mix(PAL.blueD, PAL.shadeTo, 0.5), { seed: 916, w: 4 }) + dashRow(pp(806, 1680, 806, 800, 872, 688, 1010, 644, 1150, 688, 1214, 800), { seed: 917, gap: 40, len: 26, tw: 3 });
    s += `<rect x="-300" y="1680" width="1700" height="500" fill="${PAL.mortar}"/>` + cobbleField(-300, 1400, 1684, 2150, { seed: 31, h0: 70, h1: 110 });
    return s + shadowPoly(pp(-400, -400, 640, -400, 180, 400, -400, 980)) + shadowPoly(pp(-400, 1690, 300, 1690, 100, 2200, -400, 2200));
  });
  // pretzel sign on an iron bracket, swinging
  const sign = once("s3sign", () => ink(pp(0, 0, 0, 70), { seed: 920, w: 4 }) + tube(pp(-60, 150, -70, 90, -20, 76, 30, 110, 0, 170, -40, 190), [20, 22, 20, 22, 18], PAL.gold, { seed: 921, w: 3 }) + tube(pp(60, 150, 70, 90, 20, 76, -30, 110, 0, 170, 40, 190), [20, 22, 20, 22, 18], PAL.gold, { seed: 922, w: 3 }) + dots(-60, 80, 120, 100, 12, { seed: 923, col: PAL.cream, op: 1, r0: 2.6 }));
  let s = plane(bg, c, 1.9, { blur: 2 }) + haze(0.2);
  const fgS = plane(g(ink(pp(-120, 6, 0, -8, 500, 4), { seed: 924, w: 11, taper: 0.03 }) + g(sign, { r: 9 * Math.sin(t * 3.1) }), { x: 1000, y: 110, sx: 1.7 }), c, 0.6, { blur: 4 }) + plane(g(once("s3sh", () => shape(pp(-200, 2100, -160, 1640, -40, 1500, 140, 1470, 300, 1560, 380, 1760, 400, 2100), shade(PAL.blue, 0.55), { seed: 926, jit: 5, w: 5 }) + shape(pp(0, 1500, 30, 1330, 150, 1260, 270, 1320, 290, 1480, 160, 1540), shade(PAL.skin, 0.6), { seed: 927, jit: 4, w: 5 })), { y: 10 * Math.sin(t * 2.2) }), c, 0.5, { blur: 8 });
  const dk = stepAt(t + 0.07, 0.2);
  const dn3 = dancer(dk.k + 1, ring(dk.dt, 11, 30), dk.k >> 1);
  let mid = castShadow(dn3, 150, 1704, 0.66) + g(dn3, { x: 150, y: 1700 + (dk.k % 2 ? 0 : -20), sx: 0.66 });
  mid += g(once("s3t" + (t > 1.1 ? 1 : 0), () => townie({ seed: 930, col: PAL.rust, bw: 130, bh: 240, hw: 80, jowl: 1.45, hat: "hood", hatCol: PAL.blue, look: -1, mouth: t > 1.1 ? "o" : "line", sh: true, nose: 1.2 })), { x: 1010, y: 1700, sx: 1.15, sy: 1.15 * (1 + 0.012 * Math.sin(t * 3)) });
  s += plane(mid, c, 1.45);
  // ---- the baker
  const tilt = go ? (A ? -6 : 6) * (1 + 0.5 * ov) : 1.5 * Math.sin(t * 9) * clamp((t - 0.4) / 0.3), hopY = go ? (A ? -22 : 0) - 16 * ov : 0, cx = 560;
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
  s += plane(g(b, { x: cx, y: 1700 + hopY, r: tilt, px: cx, py: 1700 }) + (go ? bk + fly : fly + bk) + g(front, { x: cx, y: 1700, r: tilt, px: cx, py: 1700 }), c, 1);
  return s + plane(shaft(pp(200, -300, 760, -300, 1400, 2100, 500, 2100), 0.3) + motes(t, 7, 28), c, 0.78, { blur: 2 }) + fgS;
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
  // set thrown out of focus, the dance going on behind
  const bg = once("s4bg", () => `<rect x="-300" y="-300" width="1700" height="2500" fill="${PAL.sky}"/>` + house(-240, 560, 520, 1500, { seed: 1200, sh: true, door: false }) + house(700, 600, 640, 1500, { seed: 1220, wall: PAL.cream, door: false }) + `<rect x="-300" y="1500" width="1700" height="700" fill="${PAL.lit}"/>` + shadowPoly(pp(-400, 1500, 500, 1500, 100, 2200, -400, 2200)));
  const dk = stepAt(t, 0.2);
  let s = plane(bg + birds(t, 380, 50), c, 3.4, { blur: 8 }) + haze(0.3) + plane(g(dancer(dk.k, 0, 0, "da"), { x: 110, y: 1640 + (dk.k % 2 ? 0 : -30), sx: 0.8 }) + g(dancer(dk.k + 2, 0, 1, "db"), { x: 990, y: 1620 + (dk.k % 2 ? -30 : 0), sx: 0.75 }), c, 1.9, { blur: 4 });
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

// ================================================================ assemble: shots + zoom-whips
const SHOTS = [shot1, shot2, shot3, shot4];
const shotOf = (t) => { let i = 0; while (i < 3 && t >= CUTS[i + 1] - 1e-6) i++; return i; };
export function draw(t) {
  const f = Math.round(t * FPS), i = shotOf(f / FPS), f0 = Math.round(CUTS[i] * FPS), f1 = Math.round(CUTS[i + 1] * FPS), tl = (f - f0) / FPS;
  // whips are depth moves: the camera dollies hard through the foreground planes (wp) under a streak blur
  let wp = 0, b = 0;
  if (i < 3 && f1 - f <= 3) { const j = 3 - (f1 - f); wp = [0.12, 0.3, 0.5][j]; b = [10, 30, 58][j]; }
  if (i > 0 && f - f0 < 3) { wp = [0.46, 0.27, 0.09][f - f0]; b = [46, 22, 7][f - f0]; }
  const body = SHOTS[i](tl, wp);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}`
    + (b ? `<filter id="whip" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feGaussianBlur stdDeviation="${b} ${n(b * 0.3)}"/></filter>` : "") + `</defs><rect width="${W}" height="${H}" fill="${PAL.lit}"/>`
    + (b ? `<g filter="url(#whip)">${body}</g>` : body) + `</svg>`;
}
// framecheck: no captions; faces = the two close-up leads (screen px)
export function probe(t) {
  const i = shotOf(t), faces = i === 3 ? [{ id: "official", x: 540, y: 900, r: 330 }] : i === 2 ? [{ id: "baker", x: 560, y: 640, r: 210 }] : i === 1 ? [{ id: "dancer", x: 540, y: 990, r: 75 }] : [];
  return { shot: "s" + (i + 1), faces, props: [], caption: null, captionLine: null };
}
