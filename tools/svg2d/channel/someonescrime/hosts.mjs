// SomeOnesCrime: recurring host options, drawn in the old-cel video kit (29 Nov 2026, Opus design).
// Bust portraits, head centre at local (0,0), shoulders down to y ~560. Used for the profile picture options
// and as the reference Codex paints the channel art from.
//   node tools/svg2d/channel/someonescrime/hosts.mjs <outDir> [A,B,C]
import { PAL, n, mix, shade, rng, pp, ell, g, ink, fine, shape, poly, tube, ticks, dots, dashRow, masonry, grain, eye, glint, shadowPoly } from "../../lib/oldcel.mjs";

const NIGHT = "#252b63", NIGHT2 = "#3a4597", CAT = "#231b37", CATL = "#4b4180", CATD = "#160f26", COLLAR = "#a8341f";
const at = (x, y, s, inner) => `<g transform="translate(${x},${y}) scale(${s})">${inner}</g>`;
const mult = (s) => `<g style="mix-blend-mode:multiply">${s}</g>`;

// ---------------------------------------------------------------- shared: lantern (bail ring at 0,0, hangs down)
export function lantern(o = {}) {
  const { seed = 900, lit = true } = o; let s = "";
  s += ink(pp(-34, 40, -30, 0, 0, -18, 30, 0, 34, 40), { w: 5, seed });                                  // bail
  s += poly(pp(-46, 40, 46, 40, 34, 72, -34, 72), PAL.gold, { seed: seed + 1 });                         // cap
  s += shape(ell(0, 30, 13, 11, 8), PAL.gold, { seed: seed + 2, w: 3 });
  const glass = pp(-52, 72, 52, 72, 60, 190, -60, 190);
  s += poly(glass, lit ? "#ffe7a6" : "#9aa0c8", { seed: seed + 3 });
  if (lit) s += shape(pp(0, 104, 16, 140, 12, 168, 0, 176, -12, 168, -16, 140), "#ffb43c", { seed: seed + 4, w: 3 }) + shape(pp(0, 128, 7, 150, 0, 164, -7, 150), "#fff6d8", { line: false });
  for (const x of [-20, 20]) s += ink(pp(x * 1.15, 74, x * 1.32, 188), { w: 4.4, seed: seed + 5 + x, taper: 0.05 });
  s += poly(pp(-70, 190, 70, 190, 56, 222, -56, 222), PAL.gold, { seed: seed + 6 });
  s += shadowPoly(pp(20, 192, 70, 190, 56, 222, 14, 222)) + shadowPoly(pp(14, 40, 46, 40, 34, 72, 12, 72));
  s += dots(-40, 196, 90, 20, 6, { seed: seed + 7 }) + fine(pp(-30, 52, 26, 54), { seed: seed + 8 });
  if (lit) s += glint(-30, 96, 13);
  return s;
}
const glow = (id, x, y, r, op = 0.75) => `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd27a" stop-opacity="${op}"/><stop offset="0.35" stop-color="#ffb04a" stop-opacity="${op * 0.45}"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>`;

// ---------------------------------------------------------------- A: THE WITNESS, a scruffy black cat that sits in every case
// torn left ear, one gold eye + one milky eye, rust collar with a dented bell, cream muzzle + chest blaze, tired bags
export function cat(o = {}) {
  const { look = [0.25, 0.15] } = o; let s = "";
  // body: hunched, fur tufts at the shoulders
  s += shape(pp(-270, 600, -262, 420, -236, 330, -262, 300, -214, 280, -190, 190, 190, 190, 214, 280, 258, 296, 234, 330, 262, 420, 270, 600), CAT, { seed: 10, jit: 4 });
  s += mult(shape(pp(-270, 600, -262, 420, -236, 330, -262, 300, -214, 280, -190, 190, -120, 230, -150, 600), "#8f8ce8", { line: false }));
  s += shape(pp(-80, 600, -100, 520, -84, 470, -104, 410, -80, 360, -96, 300, -60, 250, -30, 266, 0, 230, 30, 262, 60, 250, 98, 300, 82, 350, 104, 408, 86, 466, 102, 520, 80, 600), PAL.cream, { seed: 11, jit: 2 });   // chest blaze
  s += ticks(-250, 300, 500, 300, 46, { seed: 12, len: 22, ang: 1.25, angVar: 0.4, col: CATL, op: 0.9, tw: 3.2, inside: (x, y) => Math.abs(x) > 110 });
  s += ticks(-70, 300, 140, 280, 16, { seed: 13, len: 14, ang: 1.4, col: PAL.mouth, op: 0.5 });
  // ears: left one torn (notch + nick), right one whole
  const earL = pp(-238, -120, -240, -250, -226, -300, -244, -318, -222, -372, -190, -300, -150, -360, -136, -300, -112, -262, -100, -250, -110, -240, -86, -226);
  const earR = pp(86, -226, 150, -300, 206, -376, 224, -300, 240, -130);
  s += shape(earL, CAT, { seed: 20 }) + shape(earR, CAT, { seed: 21 });
  s += shape(pp(-205, -170, -210, -270, -196, -300, -180, -270, -150, -312, -136, -270, -118, -224), PAL.skinS, { seed: 22, line: false });
  s += shape(pp(118, -220, 196, -326, 208, -250, 210, -168), PAL.skinS, { seed: 23, line: false });
  s += ticks(-200, -300, 80, 100, 7, { seed: 24, len: 20, ang: -1.2, col: PAL.cream, op: 0.85, tw: 3 }) + ticks(140, -300, 70, 110, 7, { seed: 25, len: 20, ang: -2, col: PAL.cream, op: 0.85, tw: 3 });
  // head: wide, cheek tufts
  const head = pp(-232, -110, -200, -190, -120, -238, -60, -250, -40, -272, -10, -250, 20, -276, 40, -250, 120, -238, 200, -192, 240, -110, 262, -30, 300, 8, 262, 36, 290, 82, 232, 100, 140, 178, 0, 205, -140, 178, -232, 100, -292, 84, -262, 40, -300, 6, -262, -30);
  s += shape(head, CAT, { seed: 30, jit: 2, w: 7, press: 0.6 });
  s += `<clipPath id="catHead">${shape(head, "#000", { seed: 30, jit: 2, line: false })}</clipPath><g clip-path="url(#catHead)">${shape(pp(190, -260, 320, -200, 330, 120, 250, 120, 270, 64, 248, 24, 258, -24, 230, -110, 176, -206), PAL.blue, { line: false })}</g>` + shape(head, "none", { seed: 30, jit: 2, w: 7, press: 0.6 });
  s += mult(shape(pp(-262, -30, -300, 6, -262, 40, -292, 84, -232, 100, -140, 178, -60, 196, -150, 120, -205, 20, -215, -90), "#8f8ce8", { line: false }));
  s += ticks(-200, -230, 400, 120, 34, { seed: 31, len: 18, ang: 1.5, angVar: 0.35, col: CATL, op: 0.9, tw: 3 });
  // brow: one heavy furrow line over each eye (worried witness)
  s += ink(pp(-190, -118, -120, -142, -52, -118), { w: 6, seed: 32 }) + ink(pp(52, -124, 128, -150, 196, -118), { w: 6, seed: 33 });
  s += fine(pp(-30, -170, 0, -150, 26, -172), { seed: 34, col: CATL, op: 1, w: 3 }) + fine(pp(-14, -200, 4, -184, 18, -204), { seed: 35, col: CATL, op: 1, w: 3 });
  // muzzle
  s += shape(pp(-120, 70, -88, 26, -30, 14, 0, 34, 30, 14, 88, 26, 122, 70, 96, 130, 40, 160, 0, 164, -40, 160, -96, 130), PAL.cream, { seed: 40, jit: 2 });
  s += shape(pp(-24, 24, 24, 24, 12, 50, 0, 56, -12, 50), PAL.rust, { seed: 41, w: 3.4 });
  s += glint(-8, 32, 6);
  s += ink(pp(0, 56, 0, 86), { w: 3.4, seed: 42 }) + ink(pp(-52, 86, -26, 104, 0, 86, 26, 104, 54, 86), { w: 4, seed: 43 });
  s += dots(-90, 60, 50, 50, 5, { seed: 44, r0: 3, col: PAL.mouth }) + dots(44, 60, 50, 50, 5, { seed: 45, r0: 3, col: PAL.mouth });
  // whiskers (long, bent, a broken one on the left)
  for (const [sd, y0, dy, len] of [[1, 62, -26, 250], [2, 80, 4, 270], [3, 98, 34, 200]]) {
    s += ink(pp(110, y0, 110 + len * 0.5, y0 + dy * 0.6, 110 + len, y0 + dy), { w: 3.4, seed: 50 + sd, col: PAL.cream, taper: 0.5 });
    s += ink(pp(-110, y0, -110 - len * 0.5 * (sd === 2 ? 0.55 : 1), y0 + dy * 0.6, -110 - len * (sd === 2 ? 0.55 : 1), y0 + dy + (sd === 2 ? 30 : 0)), { w: 3.4, seed: 60 + sd, col: PAL.cream, taper: 0.5 });
  }
  // eyes: left gold with a slit, right milky (has seen too much). both with stacked bags
  const E = (x, y, r, iris, slit, sd) => {
    let e = shape(ell(x, y, r, r * 0.94, 12), iris, { seed: sd, w: 5 });
    if (slit) e += shape(pp(x + look[0] * r * 0.25, y - r * 0.78, x + look[0] * r * 0.25 + r * 0.16, y, x + look[0] * r * 0.25, y + r * 0.78, x + look[0] * r * 0.25 - r * 0.16, y), PAL.ink, { line: false });
    else e += `<circle cx="${n(x + look[0] * r * 0.3)}" cy="${n(y + look[1] * r * 0.3)}" r="${n(r * 0.09)}" fill="${PAL.ink}" opacity="0.55"/>` + ticks(x - r * 0.6, y - r * 0.5, r * 1.2, r, 5, { seed: sd + 1, len: r * 0.3, col: "#9a95c0", op: 0.7 });
    e += shape(pp(x - r * 1.1, y - r * 0.2, x - r * 0.8, y - r * 1.12, x, y - r * 1.3, x + r * 0.8, y - r * 1.12, x + r * 1.1, y - r * 0.2, x + r * 0.5, y - r * 0.5, x - r * 0.5, y - r * 0.5), CAT, { line: false });
    e += ink(pp(x - r * 1.12, y - r * 0.22, x - r * 0.5, y - r * 0.52, x + r * 0.5, y - r * 0.52, x + r * 1.14, y - r * 0.26), { w: 9, seed: sd + 2, taper: 0.3 });
    if (slit) e += glint(x - r * 0.38, y - r * 0.12, r * 0.2);
    for (let i = 1; i <= 3; i++) e += ink(pp(x - r * (0.95 - i * 0.1), y + r * 0.92 + i * r * 0.2, x, y + r * 0.92 + i * r * 0.32, x + r * (0.9 - i * 0.1), y + r * 0.92 + i * r * 0.18), { seed: sd + 10 + i, w: 3, col: CATL, op: 1 });
    return e;
  };
  s += E(-114, -48, 83, "#f4c53e", true, 70) + E(116, -46, 78, "#d9d4ea", false, 80);
  s += shape(pp(30, -90, 70, -112, 140, -118, 200, -96, 206, -66, 150, -78, 90, -78, 40, -64), CAT, { seed: 85, w: 7 });   // milky eye: heavy drooping lid
  s += ink(pp(150, -178, 160, -130, 176, -60, 184, 20, 194, 70), { w: 6, seed: 86, col: PAL.cream, taper: 0.35 }) + ink(pp(150, -178, 160, -130, 176, -60, 184, 20, 194, 70), { w: 2.2, seed: 87, col: PAL.red, taper: 0.4 });   // old scar brow to cheek
  for (const yy of [-150, -100, -40, 20]) s += fine(pp(162 + (yy + 150) * 0.12 - 12, yy, 162 + (yy + 150) * 0.12 + 12, yy + 6), { seed: 88 + yy, col: PAL.cream, op: 0.9, w: 2.6 });
  // collar + dented bell
  s += shape(pp(-236, 168, -120, 206, 0, 216, 120, 206, 236, 168, 244, 204, 120, 246, 0, 256, -120, 246, -244, 206), COLLAR, { seed: 90 });
  s += poly(pp(-168, 196, -126, 206, -130, 248, -172, 238), PAL.gold, { seed: 96, w: 3.4 }) + poly(pp(-158, 210, -138, 214, -140, 236, -160, 232), COLLAR, { seed: 97, w: 2.6 });
  s += dashRow(pp(-224, 196, 0, 238, 224, 196), { seed: 91, gap: 22, len: 10, col: PAL.mouth, op: 0.6 });
  s += shape(pp(-44, 262, -40, 236, -20, 222, 0, 218, 24, 224, 42, 240, 46, 268, 36, 296, 0, 306, -36, 296), PAL.gold, { seed: 92, w: 4.4 });
  s += ink(pp(-34, 276, 0, 284, 34, 274), { w: 4.4, seed: 93 }) + shape(ell(0, 290, 8, 6, 6), PAL.ink, { line: false });
  s += shadowPoly(pp(6, 220, 24, 224, 42, 240, 46, 268, 36, 296, 6, 306)) + ink(pp(10, 236, 26, 246, 20, 262, 30, 270), { w: 3.4, seed: 94 }) + glint(-18, 244, 9);
  s += shape(ell(0, 214, 10, 9, 6), PAL.gold, { seed: 95, w: 3 });
  return s;
}

// ---------------------------------------------------------------- B: THE NIGHT WATCHMAN, an old man who walks the lantern into every case
export function watchman(o = {}) {
  const { look = [0.2, 0.1] } = o; let s = "";
  const COAT = PAL.blueD, COATD = shade(PAL.blueD, 0.5);
  s += shape(pp(-400, 600, -380, 360, -300, 250, -150, 210, 150, 210, 300, 250, 380, 360, 400, 600), COAT, { seed: 100, jit: 3 });
  s += mult(shape(pp(-400, 600, -380, 360, -300, 250, -170, 214, -140, 600), "#8f8ce8", { line: false }));
  s += shape(pp(-170, 160, -150, 290, -40, 330, 0, 300, 40, 330, 150, 290, 170, 160, 60, 210, -60, 210), COATD, { seed: 101 });   // standing collar
  s += ink(pp(0, 300, 6, 420, 0, 600), { w: 4, seed: 102 });
  for (const y of [380, 470, 560]) s += shape(ell(-30, y, 15, 14, 8), PAL.gold, { seed: 103 + y, w: 3 }) + glint(-35, y - 4, 5);
  s += ticks(-360, 320, 720, 270, 40, { seed: 104, len: 20, ang: 1.3, col: PAL.ink, op: 0.35 });
  // neck + head: long face, heavy jowls
  s += shape(pp(-80, 120, -70, 230, 70, 230, 80, 120), PAL.skinS, { seed: 110, line: false });
  const head = pp(-150, -110, -140, -200, -70, -240, 40, -242, 130, -205, 150, -110, 165, 0, 172, 90, 130, 170, 50, 205, -40, 205, -125, 170, -170, 90, -165, 0);
  s += shape(head, PAL.skin, { seed: 111, jit: 2 });
  s += mult(shape(pp(-165, 0, -170, 90, -125, 170, -40, 205, -60, 150, -120, 90, -130, -20), "#d6a2c8", { line: false }));
  // ears
  for (const sx of [-1, 1]) s += shape(pp(sx * 150, -50, sx * 192, -70, sx * 206, -10, sx * 190, 50, sx * 160, 60), PAL.skin, { seed: 112 + sx }) + fine(pp(sx * 168, -40, sx * 186, -10, sx * 172, 30), { seed: 114 + sx });
  // eyes: hooded, tired, three bags
  s += eye(-66, -40, 34, { look, lid: 0.55, seed: 120, bags: 3 }) + eye(66, -40, 32, { look, lid: 0.6, seed: 125, bags: 3 });
  s += shape(pp(-118, -100, -60, -126, -14, -104, -60, -110), "#e9e2d8", { seed: 130, w: 3 }) + shape(pp(14, -104, 62, -128, 120, -100, 62, -112), "#e9e2d8", { seed: 131, w: 3 });
  // nose: big, bulbous, red tip
  s += shape(pp(-20, -50, 18, -50, 30, 10, 52, 46, 40, 76, 0, 84, -42, 76, -50, 46, -28, 10), PAL.skinH, { seed: 132, jit: 2 });
  s += shape(ell(14, 50, 22, 18, 8), "#f56f7a", { line: false }) + dots(-30, 30, 70, 40, 5, { seed: 133, r0: 2.4 });
  // walrus moustache, grey, strand lines; mouth hidden under it
  const mus = pp(-10, 82, -60, 74, -112, 96, -150, 150, -138, 186, -110, 150, -70, 140, -30, 132, 0, 122, 30, 132, 70, 140, 110, 150, 138, 186, 150, 150, 112, 96, 60, 74, 10, 82);
  s += shape(mus, "#e6dfd2", { seed: 140, jit: 2 });
  for (let i = 0; i < 7; i++) { const u = i / 6; s += fine(pp(-14 - u * 30, 96, -50 - u * 50, 112 + u * 10, -88 - u * 40, 140 + u * 24), { seed: 141 + i, op: 0.6 }) + fine(pp(14 + u * 30, 96, 50 + u * 50, 112 + u * 10, 88 + u * 40, 140 + u * 24), { seed: 151 + i, op: 0.6 }); }
  s += dots(-120, 160, 240, 50, 22, { seed: 160, r0: 2.2, col: "#8a6a78" });   // stubble on the chin
  s += fine(pp(-110, 20, -100, 60, -110, 96), { seed: 161 }) + fine(pp(110, 20, 100, 60, 110, 96), { seed: 162 }) + fine(pp(-40, -180, 0, -190, 40, -180), { seed: 163 });
  // tall peaked cap: dark crown, black visor, brass badge
  s += shape(pp(-168, -150, -170, -270, -140, -330, 0, -350, 140, -330, 172, -270, 170, -150, 0, -170), COAT, { seed: 170 });
  s += mult(shape(pp(-168, -150, -170, -270, -140, -330, -80, -340, -110, -160), "#8f8ce8", { line: false }));
  s += shape(pp(-176, -176, 0, -196, 176, -176, 176, -146, 0, -166, -176, -146), COATD, { seed: 171 });
  s += shape(pp(-180, -150, 0, -170, 180, -150, 200, -112, 0, -126, -200, -112), PAL.ink, { seed: 172 });
  s += shape(pp(-34, -290, 0, -320, 34, -290, 26, -236, 0, -222, -26, -236), PAL.gold, { seed: 173, w: 3.4 }) + glint(-10, -282, 9);
  s += ticks(-150, -330, 300, 140, 16, { seed: 174, len: 16, ang: 1.5, col: PAL.ink, op: 0.3 });
  // lantern held up by the cheek in a gloved fist
  s += tube(pp(400, 600, 360, 320, 272, 70), [150, 120, 90], COAT, { seed: 187 });
  s += at(262, 70, 1.15, lantern({ seed: 180 }));
  s += shape(pp(232, 48, 226, 10, 240, -14, 286, -18, 304, 4, 300, 44, 270, 58), "#3c2a24", { seed: 185 });
  for (const y of [0, 18, 34]) s += fine(pp(246, y, 292, y - 2), { seed: 186 + y, col: "#7a5a4a", op: 1 });
  return s;
}

// ---------------------------------------------------------------- C: THE ARCHIVIST, a thin woman who keeps every case file
export function archivist(o = {}) {
  const { look = [0.1, 0.1] } = o; let s = "";
  s += shape(pp(-330, 600, -310, 380, -240, 250, -110, 200, 110, 200, 240, 250, 310, 380, 330, 600), "#e6dcc4", { seed: 200 });
  // plaid shawl
  const shawl = pp(-360, 600, -330, 330, -230, 230, -100, 196, -40, 300, 0, 360, 40, 300, 100, 196, 230, 230, 330, 330, 360, 600, 180, 560, 60, 470, 0, 430, -60, 470, -180, 560);
  s += shape(shawl, PAL.rust, { seed: 201, plaid: { id: "shawl", a: "#7a2414", b: PAL.gold, gap: 64, x0: -500, x1: 500, y0: 100, y1: 700, cx: 0, cy: 400, ang: 8 } });
  s += mult(shape(pp(-360, 600, -330, 330, -230, 230, -180, 560), "#c3a0d0", { line: false }));
  s += dashRow(pp(-180, 560, -60, 470, 0, 430, 60, 470, 180, 560), { seed: 202, gap: 18, len: 26, col: PAL.rust, op: 1, tw: 4, ang: Math.PI / 2 });
  // neck + head: narrow, long
  s += shape(pp(-56, 110, -52, 220, 52, 220, 56, 110), PAL.skinS, { seed: 210, line: false });
  const head = pp(-118, -120, -100, -200, 0, -236, 100, -200, 118, -120, 126, -20, 112, 80, 60, 160, 0, 182, -60, 160, -112, 80, -126, -20);
  s += shape(head, PAL.skin, { seed: 211 });
  s += mult(shape(pp(-126, -20, -112, 80, -60, 160, 0, 182, -40, 120, -90, 30), "#d6a2c8", { line: false }));
  // hair: centre part, scraped back, tall bun with a pencil through it
  s += shape(pp(-128, -40, -132, -150, -90, -230, 0, -252, 90, -230, 132, -150, 128, -40, 108, -120, 60, -186, 6, -196, -6, -196, -60, -186, -108, -120), "#2b1a22", { seed: 220 });
  s += shape(ell(0, -300, 82, 70, 12), "#2b1a22", { seed: 221 });
  for (let i = 0; i < 5; i++) s += fine(pp(-60 + i * 30, -350, -40 + i * 26, -300, -56 + i * 30, -250), { seed: 222 + i, col: "#6d4d5a", op: 1 });
  for (let i = 0; i < 4; i++) s += fine(pp(-8 - i * 24, -190, -50 - i * 22, -170, -110 - i * 6, -110), { seed: 230 + i, col: "#6d4d5a", op: 1 }) + fine(pp(8 + i * 24, -190, 50 + i * 22, -170, 110 + i * 6, -110), { seed: 236 + i, col: "#6d4d5a", op: 1 });
  s += poly(pp(-120, -330, 130, -282, 126, -268, -124, -316), PAL.gold, { seed: 240, w: 3 }) + poly(pp(130, -282, 160, -270, 126, -268), PAL.cream, { seed: 241, w: 3 });
  // eyes behind round spectacles; the lenses catch the lamp and hide most of the eye
  s += eye(-50, -40, 24, { look, lid: 0.4, seed: 250, bags: 2 }) + eye(50, -40, 24, { look, lid: 0.4, seed: 255, bags: 2 });
  for (const sx of [-1, 1]) {
    s += `<path d="M${sx * 50 - 50},-40a50,48 0 1,0 100,0a50,48 0 1,0 -100,0Z" fill="#fff3cf" opacity="0.55"/>`;
    s += `<path d="M${sx * 50 - 30},-66 L${sx * 50 + 30},-14 L${sx * 50 + 42},-30 L${sx * 50 - 14},-80Z" fill="#fffaf0" opacity="0.8"/>`;
    s += ink(ell(sx * 50, -40, 50, 48, 14), { closed: true, w: 6, seed: 260 + sx });
  }
  s += ink(pp(-8, -46, 0, -56, 8, -46), { w: 5, seed: 263 }) + ink(pp(-100, -44, -122, -50), { w: 5, seed: 264 }) + ink(pp(100, -44, 122, -50), { w: 5, seed: 265 });
  s += ink(pp(-92, -104, -50, -116, -14, -100), { w: 5, seed: 266 }) + ink(pp(14, -104, 50, -122, 92, -112), { w: 5, seed: 267 });   // one brow up
  // nose + thin pressed mouth with a small knowing curl
  s += ink(pp(6, -20, 18, 30, 0, 44, -12, 40), { w: 4.2, seed: 270 });
  s += ink(pp(-38, 96, 0, 92, 30, 90, 46, 80), { w: 5, seed: 271 }) + fine(pp(-44, 106, -36, 112), { seed: 272 });
  s += fine(pp(-80, 40, -70, 70), { seed: 273 }) + fine(pp(80, 40, 70, 70), { seed: 274 });
  // earrings: small gold drops
  for (const sx of [-1, 1]) s += shape(ell(sx * 120, 30, 9, 12, 7), PAL.gold, { seed: 275 + sx, w: 2.6 });
  // case file held up in front: manila folder, pinned photo, red string, stamp blot
  const F = pp(-250, 330, 70, 300, 92, 600, -236, 620);
  s += poly(F, "#e8bd6a", { seed: 280, w: 4.4 });
  s += poly(pp(-250, 330, -150, 320, -140, 300, -60, 296, -54, 312, 70, 300, 72, 318, -248, 348), "#d6a458", { seed: 281 });
  s += poly(pp(-200, 370, -60, 360, -52, 500, -192, 512), "#f2ead6", { seed: 282 });
  s += poly(pp(-186, 384, -72, 376, -66, 470, -180, 480), "#7a7fa8", { seed: 283, w: 2.6 });
  s += shape(pp(-130, 470, -150, 420, -128, 396, -106, 420, -112, 470), "#2c2f52", { line: false });   // a figure in the photo
  s += shape(ell(-130, 372, 9, 9, 6), PAL.rust, { seed: 284, w: 2.4 });
  s += ink(pp(-130, 372, -60, 420, 10, 400, 60, 470), { w: 3.4, seed: 285, col: "#c8261e", taper: 0.05 });
  s += shape(ell(60, 470, 9, 9, 6), PAL.rust, { seed: 286, w: 2.4 });
  s += `<g transform="rotate(-10 -10 560)" opacity="0.75">${shape(ell(-10, 560, 54, 26, 12), "none", { seed: 287, w: 6, col: "#c8261e" })}</g>`;
  for (let i = 0; i < 4; i++) s += fine(pp(-30, 470 + i * 22, 50, 466 + i * 22), { seed: 288 + i, op: 0.5 });
  // her fingers over the folder edge
  for (let i = 0; i < 4; i++) s += tube(pp(-262 + i * 24, 420 + i * 4, -246 + i * 24, 470 + i * 4), [30, 28, 24], PAL.skin, { seed: 290 + i, w: 3.2 });
  for (let i = 0; i < 4; i++) s += tube(pp(82 + i * 4, 380 + i * 30, 104 + i * 4, 404 + i * 30), [28, 26, 22], PAL.skin, { seed: 295 + i, w: 3.2 });
  return s;
}

// ---------------------------------------------------------------- profile picture: night backdrop + lamp glow + host
const BACK = (W, H, seed) => {
  let s = `<rect width="${W}" height="${H}" fill="${NIGHT}"/>`;
  s += poly(pp(W * 0.08, -20, W * 0.92, -20, W * 0.92, H * 0.62, W * 0.08, H * 0.62), "#30397d", { seed, w: 5 });   // window
  s += `<circle cx="${W * 0.72}" cy="${H * 0.2}" r="${W * 0.12}" fill="${PAL.lilac}"/>` + dots(W * 0.62, H * 0.12, W * 0.2, H * 0.16, 6, { seed: seed + 1, r0: 8, col: "#b3a8dc", op: 1 });
  s += poly(pp(W * 0.48, -20, W * 0.52, -20, W * 0.52, H * 0.62, W * 0.48, H * 0.62), "#5a4030", { seed: seed + 2, w: 4 }) + poly(pp(W * 0.08, H * 0.3, W * 0.92, H * 0.3, W * 0.92, H * 0.34, W * 0.08, H * 0.34), "#5a4030", { seed: seed + 3, w: 4 });
  s += poly(pp(-20, H * 0.62, W + 20, H * 0.62, W + 20, H + 20, -20, H + 20), "#3d2f5a", { seed: seed + 4 }) + masonry(0, H * 0.62, W, H * 0.4, { seed: seed + 5, col: "#25193a" });
  return s;
};
export const PICS = {
  A: () => ({ art: cat(), x: 540, y: 500, s: 1.0, glow: [540, 760, 520, 0] }),
  B: () => ({ art: watchman(), x: 520, y: 520, s: 1.0, glow: [830, 700, 560] }),
  C: () => ({ art: archivist(), x: 540, y: 500, s: 1.0, glow: [540, 120, 700] }),
};
export function picSvg(k, W = 1080, H = 1080) {
  const p = PICS[k]();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${glow("gl", ...p.glow)}</defs>${BACK(W, H, 7)}${at(p.x, p.y, p.s, p.art)}<rect width="${W}" height="${H}" fill="url(#gl)" style="mix-blend-mode:screen"/></svg>`;
}

// ---------------------------------------------------------------- CLI: render PNGs + film finish
if (process.argv[1] && process.argv[1].endsWith("hosts.mjs")) {
  const { createRequire } = await import("node:module");
  const { spawnSync } = await import("node:child_process");
  const { writeFileSync, mkdirSync } = await import("node:fs");
  const require = createRequire(new URL("../../render.mjs", import.meta.url).pathname);
  const { chromium } = require("playwright");
  const out = process.argv[2] || "out/someonescrime"; mkdirSync(out, { recursive: true });
  const keys = (process.argv[3] || "A,B,C").split(",");
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  for (const k of keys) {
    await page.setContent(`<html><body style="margin:0;background:#000">${picSvg(k)}</body></html>`);
    const raw = `${out}/host-${k}-raw.png`; writeFileSync(raw, await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: 1080, height: 1080 } }));
    const FIN = "format=yuv444p,gblur=sigma=1.0:planes=1,unsharp=lx=11:ly=11:la=0.6:cx=3:cy=3:ca=0,gblur=sigma=2.4:planes=6,format=gbrp,rgbashift=rh=2:bh=-2:rv=1,split[a][b];[b]gblur=sigma=26,colorlevels=rimin=0.45:gimin=0.45:bimin=0.45[bl];[a][bl]blend=all_mode=screen:all_opacity=0.22,colorlevels=romin=0.105:gomin=0.058:bomin=0.045:romax=1.0:gomax=0.975:bomax=0.93,vignette=angle=PI/5.5,noise=c0s=7:c0f=u,format=rgb24";
    spawnSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-filter_complex", FIN, "-frames:v", "1", `${out}/host-${k}.png`], { stdio: "inherit" });
    console.log("wrote", `${out}/host-${k}.png`);
  }
  await b.close();
}
