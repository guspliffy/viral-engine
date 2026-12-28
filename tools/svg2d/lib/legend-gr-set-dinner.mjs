// The Green Ribbon — Set D: The Dinner Table (shots 7A, 7B, 8B) + flying dinner props.
// Truth: storyboards/series/legend/green-ribbon/design/room/table-ruler.jpg, design/ref/k2-table.jpg, design/ref/s3-room.jpg.
// GREEN EXISTS ONLY ON RIBBON AND TIE — zero green anywhere here (no peas, no green leaves, no green bow).
// ============================== USAGE ==============================
//   import * as DN from "./legend-gr-set-dinner.mjs";
//   per frame: GR.resetIds(); GR.mood("dinner") FIRST; const D = DN.dinner("over", { t, tip: 14 });
//   VIEWS:
//     "over"   (shot 8B)  1080x1920 painting view, pre-tipped 14 deg CW; tip 0..14 rotates round 540,960
//     "across" (shot 7A)  1080x1920 level side view at plate height (y 1150), chairs left/right, lamp centered
//     "near"   (shot 7B)  1080x1920 soft warm dark wall + large lamp upper-right; lamp 0..1 slides wall spot 260 px
//   OPTIONS: { t = 0, tip = 14, lamp = 0, props = true }
//     t      seconds (bulb flickers 3%, dust drifts; in "over" lamp swings late by 0.3s, twice, smaller)
//     tip    degrees in "over" (14 = painting, 0 = level, 8..14 = shot 8B tip)
//     lamp   0..1 in "near", slides warm wall light spot right by 260 px
//     props  true (default) populates plates/glasses; false leaves them empty so shots can fly props alone
//   LAYERS RETURNED: { back, table, plates, glasses, mid, front, light, at }
//     Standard 4-layer:   D.back -> people -> D.mid -> people -> D.front -> D.light
//     Hands under plates: D.back -> D.table -> hands/people -> D.plates -> D.glasses -> D.front -> D.light
//     ("mid" equals D.table + D.plates + D.glasses; in "near" wall & lamp sit in D.back, mid/front empty.)
//   POINTS (D.at):
//     plateL, plateR, glassL, glassR, fork, bread, chairL, chairR, lamp, bulb, tableTop  (plus lightSpot in "near")
//   SINGLE PROPS (each built round its own middle 0,0; k = 100 table scale, k = 200 enlarged 2x):
//     plateWhole(x, y, k, rot)   plateBroken(x, y, k, rot)   shard(x, y, k, rot, shape 0..5)
//     wineGlass(x, y, k, rot)    fork(x, y, k, rot)          bread(x, y, k, rot)
//     waterDrops(x, y, k, rot)   carrot(x, y, k, rot)
// ===================================================================

import * as GR from "./legend-gr-look.mjs";
import { woodGrainQuad, oxbloodWall, walnutBeam } from "./legend-gr-room-shell.mjs";

const { M, E, INK, clamp, lerp, mix, hash, r1, poly, curve, fill, line, blob, clip, swell } = GR;
const r3 = (n) => (Math.round(clamp(n, 0, 1) * 1000) / 1000).toFixed(3);
const fillA = (d, c, a) => `<path d="${d}" fill="${c}" opacity="${r3(a)}"/>`;
const lineA = (d, c, w, a) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${r3(a)}"/>`;
const P = (pts, closed = true) => poly(pts, closed);
const C = (pts, closed = true) => curve(pts, closed);
const ell = (cx, cy, rx, ry, rot = 0) => {
  const pts = [];
  const a = rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  for (let i = 0; i < 16; i++) {
    const t = i / 16 * Math.PI * 2, ex = Math.cos(t) * rx, ey = Math.sin(t) * ry;
    pts.push([cx + ex * ca - ey * sa, cy + ex * sa + ey * ca]);
  }
  return C(pts, true);
};
const rotPt = ([x, y], deg, cx = 540, cy = 960) => {
  if (!deg) return [r1(x), r1(y)];
  const a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), dx = x - cx, dy = y - cy;
  return [r1(cx + dx * ca - dy * sa), r1(cy + dx * sa + dy * ca)];
};
const radGrad = (cx, cy, r, stops, fx = cx, fy = cy) => {
  const id = GR.uid("dr");
  const st = stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${r3(a)}"/>`).join("");
  return { id, def: `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r1(cx)}" cy="${r1(cy)}" fx="${r1(fx)}" fy="${r1(fy)}" r="${r1(r)}">${st}</radialGradient>` };
};
const linGrad = (x1, y1, x2, y2, stops) => {
  const id = GR.uid("dl");
  const st = stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${r3(a)}"/>`).join("");
  return { id, def: `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}">${st}</linearGradient>` };
};
const softCone = (ox, oy, xL, xR, yBot, col, op) => {
  // Overlapping edge-free radial blooms stepping down from bulb — zero polygon or ellipse edges anywhere
  const cx = (xL + xR) * 0.5, w = xR - xL, h = yBot - oy;
  const bands = [
    [lerp(ox, cx, 0.14), oy + h * 0.14, w * 0.38, h * 0.34, op * 0.95],
    [lerp(ox, cx, 0.38), oy + h * 0.38, w * 0.54, h * 0.46, op * 0.72],
    [lerp(ox, cx, 0.68), oy + h * 0.66, w * 0.68, h * 0.54, op * 0.48],
  ];
  let defs = "", out = "";
  for (const [bx, by, rx, ry, a] of bands) {
    const id = GR.uid("sc");
    defs += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100">`
      + `<stop offset="0" stop-color="${col}" stop-opacity="${r3(a)}"/>`
      + `<stop offset="0.38" stop-color="${col}" stop-opacity="${r3(a * 0.46)}"/>`
      + `<stop offset="0.72" stop-color="${col}" stop-opacity="${r3(a * 0.11)}"/>`
      + `<stop offset="1" stop-color="${col}" stop-opacity="0.000"/></radialGradient>`;
    out += `<g transform="translate(${r1(bx)} ${r1(by)}) scale(${r1(rx / 100)} ${r1(ry / 100)})"><circle cx="0" cy="0" r="100" fill="url(#${id})"/></g>`;
  }
  return `<defs>${defs}</defs>${out}`;
};
const dustMotes = (cx, cy, rx, ry, t, count, flick, seed = 41) => {
  let s = "";
  for (let i = 0; i < count; i++) {
    const h1 = hash(seed + i * 3.1), h2 = hash(seed + i * 7.7), h3 = hash(seed + i * 13.3);
    const x = cx + (h1 * 2 - 1) * rx + Math.sin(t * (0.45 + h3 * 0.5) + i * 2.1) * 16;
    const y = cy + ((h2 + t * (0.018 + h3 * 0.015)) % 1) * ry;
    const rad = lerp(1.4, 3.6, h3), a = (0.16 + 0.34 * Math.sin(t * 1.4 + i * 1.7) ** 2) * flick;
    s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(rad)}" fill="${E.lampL}" opacity="${r3(a)}"/>`;
  }
  return s;
};
const sprigDef = (col) => {
  const id = GR.uid("sp");
  const lf = (lx, ly, lr, sc = 1) => `<ellipse cx="${r1(lx)}" cy="${r1(ly)}" rx="${r1(4.4 * sc)}" ry="${r1(10.5 * sc)}" transform="rotate(${r1(lr)} ${r1(lx)} ${r1(ly)})"/>`;
  return {
    id,
    def: `<g id="${id}" fill="${col}"><path d="M0 0Q-2 -28 0 -62M0 -18Q-16 -24 -22 -14M0 -18Q16 -24 22 -14" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`
      + lf(0, -68, 0, 1.08) + lf(-12, -50, -40, 0.96) + lf(12, -50, 40, 0.96)
      + lf(-16, -32, -52, 1.06) + lf(16, -32, 52, 1.06) + lf(-13, -15, -62, 0.85) + lf(13, -15, 62, 0.85) + `</g>`,
  };
};
const useSprig = (id, x, y, s = 1, rot = 0, op = 0.84) =>
  `<use href="#${id}" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(s)})" opacity="${r3(op)}"/>`;
const lampFlick = (t) => 1 + 0.03 * (0.6 * Math.sin(t * 17.3) + 0.4 * Math.sin(t * 31.7 + 1.1));
const lampSwing = (t, tip) => {
  const tau = Math.max(0, t - 0.3);
  if (tau <= 0) return 0;
  const amp = lerp(11.5, 16.5, clamp((tip - 8) / 6));
  return amp * Math.exp(-1.72 * tau) * Math.sin(2 * Math.PI * tau / 0.96);
};
const woodQ = (quad, col, lines = 5, seed = 7, along = "u", sw = 2.6) =>
  fill(P(quad), col) + clip(P(quad), woodGrainQuad(quad, { lines, seed, along, dark: 0.78, light: 0.34 })) + line(P(quad), INK, sw);

// ===================== SINGLE FLYING PROPS (centered 0,0; k=100 normal, k=200 enlarged) =====================
const rimFiligree = (rx, ry, col, step = 12) => {
  let d = "", dots = "";
  for (let i = 0; i < step; i++) {
    const a0 = i / step * Math.PI * 2, a1 = (i + 0.38) / step * Math.PI * 2, a2 = (i + 0.76) / step * Math.PI * 2, am = (i + 0.5) / step * Math.PI * 2;
    const p = (a, f) => [Math.cos(a) * rx * f, Math.sin(a) * ry * f];
    const [x0, y0] = p(a0, 0.96), [x1, y1] = p(a1, 1.07), [x2, y2] = p(a2, 0.96), [xm, ym] = p(am, 0.91);
    d += `M${r1(x0)} ${r1(y0)}Q${r1(x1)} ${r1(y1)} ${r1(x2)} ${r1(y2)}`;
    dots += `<circle cx="${r1(xm)}" cy="${r1(ym)}" r="2.2"/>`;
  }
  return line(d, col, 2.5, 0.85) + line(ell(0, 0, rx * 1.09, ry * 1.09), col, 1.4, 0.55) + `<g fill="${col}" opacity="0.8">${dots}</g>`;
};
const foodCluster = (broken = false) => {
  const meat = M.foodBrown, meatD = mix(M.foodBrown, INK, 0.55), meatL = mix(M.foodBrown, E.lamp, 0.38);
  const pot = mix(M.plate, E.lampL, 0.34), potS = mix(M.plateS, M.foodBrown, 0.35), car = M.foodOrange, carL = mix(M.foodOrange, E.lampL, 0.44), carD = mix(M.foodOrange, M.foodBrown, 0.52);
  let s = fill(ell(0, 7, 58, 25, -4), meatD, 0.48);
  // Fluffy lumpy mashed & roasted potatoes
  s += blob(C([[-48, 12], [-58, -2], [-44, -18], [-24, -18], [-12, -8], [-10, 8], [-26, 20]]), pot, 2.5)
    + fill(C([[-46, 12], [-26, 18], [-11, 6], [-22, 7], [-38, 5]]), potS, 0.68)
    + fill(ell(-39, -8, 11, 5.5, -18), E.lampL, 0.62) + fill(ell(-23, -10, 8, 4.5, 10), E.lampL, 0.48)
    + line("M-42 2Q-31 7 -22 0M-36 -8Q-27 -3 -19 -8M-46 -4Q-40 2 -34 1", potS, 1.8, 0.72);
  if (!broken) {
    const mp = C([[-22, 15], [-16, -12], [12, -24], [39, -13], [46, 6], [24, 19], [-4, 21]]);
    s += blob(mp, meat, 2.9) + clip(mp, fill(C([[-22, 15], [44, 10], [46, 26], [-22, 26]]), meatD, 0.72)
      + fill(C([[-10, -14], [14, -22], [35, -11], [22, -4], [0, -6]]), meatL, 0.58)
      + line("M-10 4Q10 -6 32 -2M-4 13Q16 5 36 7M2 -13Q18 -15 30 -8M16 -20Q26 -10 24 14", meatD, 2.2, 0.78)
      + line("M-4 -14Q12 -18 28 -10", E.lampL, 1.6, 0.42));
  } else {
    s += blob(C([[-20, -18], [6, -24], [24, -12], [12, 2], [-16, -2]]), meat, 2.6)
      + fill(C([[-12, -16], [6, -20], [16, -11], [2, -8]]), meatL, 0.56)
      + line("M-10 -8Q4 -12 16 -6", meatD, 1.8, 0.75);
  }
  // Glazed carrot slices (NO green peas!)
  const cs = broken ? [[20, 10, 14, 9.5], [38, -4, 12, 8.5], [-6, 15, 13, 8.5], [26, -16, 11, 7.5], [-30, -4, 10, 7]] : [[43, -2, 12, 8], [28, 13, 13, 8.5], [53, 9, 10.5, 7], [-50, 10, 9.5, 6.5]];
  for (const [cx, cy, rx, ry] of cs) {
    s += blob(ell(cx, cy, rx, ry, 14), car, 2.2) + fill(ell(cx - 1, cy - 1, rx * 0.56, ry * 0.52, 14), carL, 0.76)
      + line(ell(cx, cy, rx * 0.54, ry * 0.5, 14), carD, 1.3, 0.7) + fill(ell(cx - rx * 0.35, cy - ry * 0.35, rx * 0.24, ry * 0.2, -18), E.lampL, 0.65);
  }
  return s;
};

export function plateWhole(x, y, k = 100, rot = 0) {
  const s = k / 100, g = radGrad(-26, -18, 126, [[0, mix(M.plate, E.lampL, 0.45)], [0.55, M.plate], [1, M.plateS]]);
  const rust = mix(M.oxbloodL, M.foodBrown, 0.42), rim = ell(0, 0, 112, 60), well = ell(0, 2, 76, 37);
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(s)})"><defs>${g.def}</defs>`
    + fill(ell(2, 7, 110, 58), mix(M.plateS, INK, 0.55), 0.75)
    + blob(rim, `url(#${g.id})`, 3.2) + rimFiligree(94, 48, rust, 14)
    + fill(well, mix(M.plateS, M.plate, 0.55), 0.75) + line(well, mix(M.plateS, INK, 0.42), 1.8, 0.7)
    + foodCluster(false) + line(C([[-92, -22], [-56, -46], [4, -52]]), E.lampL, 2.6, 0.62) + `</g>`;
}

export function plateBroken(x, y, k = 100, rot = 0) {
  const s = k / 100, rust = mix(M.oxbloodL, M.foodBrown, 0.42), g = radGrad(-20, -16, 122, [[0, mix(M.plate, E.lampL, 0.42)], [0.6, M.plate], [1, M.plateS]]);
  const L = C([[-112, 4], [-104, -34], [-58, -56], [-6, -60], [-14, -22], [8, -4], [-16, 18], [5, 42], [-14, 59], [-72, 52], [-106, 30]]);
  const R = C([[10, -59], [70, -52], [108, -28], [112, 8], [94, 42], [44, 58], [4, 59], [24, 38], [5, 16], [26, -6], [4, -26]]);
  const bevL = P([[-6, -60], [-14, -22], [8, -4], [-16, 18], [5, 42], [-14, 59], [-5, 61], [12, 42], [-7, 18], [15, -4], [-5, -22], [2, -59]]);
  const bevR = P([[10, -59], [4, -26], [26, -6], [5, 16], [24, 38], [4, 59], [13, 61], [32, 38], [13, 16], [34, -6], [12, -26], [18, -58]]);
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(s)})"><defs>${g.def}</defs>`
    + `<g transform="translate(-8 -3) rotate(-6)">` + fill(bevL, mix(M.plateS, INK, 0.36)) + blob(L, `url(#${g.id})`, 3.1)
    + clip(L, rimFiligree(94, 48, rust, 14) + line(ell(0, 2, 74, 36), mix(M.plateS, INK, 0.4), 1.8, 0.65))
    + line(P([[-6, -60], [-14, -22], [8, -4], [-16, 18], [5, 42], [-14, 59]], false), E.lampL, 2, 0.72) + `</g>`
    + `<g transform="translate(9 4) rotate(5)">` + fill(bevR, mix(M.plateS, INK, 0.38)) + blob(R, `url(#${g.id})`, 3.1)
    + clip(R, rimFiligree(94, 48, rust, 14) + line(ell(0, 2, 74, 36), mix(M.plateS, INK, 0.4), 1.8, 0.65))
    + line(P([[10, -59], [4, -26], [26, -6], [5, 16], [24, 38], [4, 59]], false), E.lampL, 2, 0.68) + `</g>`
    + foodCluster(true) + blob(P([[-4, -14], [7, -18], [10, -7], [-1, -5]]), M.plate, 2) + blob(P([[-10, 26], [2, 22], [5, 32], [-6, 35]]), M.plateS, 1.8) + `</g>`;
}

const SHARDS = [
  "M-38 14Q-34 -14 -18 -26L10 -14L26 -24L38 4Q16 14 4 24L-14 10Z",
  "M-34 -6L-4 -28L12 -10L34 -6L14 26L-18 16L-8 4Z",
  "M-42 6Q-24 -22 14 -24L38 -8L18 10L24 22Q-8 24 -22 16Z",
  "M-28 -16L18 -24L8 -2L30 14L-10 26L-18 4Z",
  "M-36 12Q-20 -18 4 -26L34 -6L12 12L18 24Q-12 26 -36 12Z",
  "M-30 -12L8 -22L36 4L10 14L2 24L-28 12L-12 2Z",
];
export function shard(x, y, k = 100, rot = 0, shape = 0) {
  const s = k / 100, idx = ((Math.round(shape) % 6) + 6) % 6, d = SHARDS[idx];
  const rust = mix(M.oxbloodL, M.foodBrown, 0.42), g = linGrad(-34, -22, 34, 24, [[0, mix(M.plate, E.lampL, 0.35)], [0.6, M.plate], [1, M.plateS]]);
  const rimDec = idx % 2 === 0 ? clip(d, line("M-34 8Q-18 -16 16 -18", rust, 3.6, 0.84) + line("M-30 12Q-14 -10 18 -12", rust, 1.6, 0.55)) : clip(d, line("M-12 -14L4 8M6 -8L18 6", mix(M.plateS, INK, 0.45), 1.4, 0.55));
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(s)})"><defs>${g.def}</defs>`
    + `<g transform="translate(4 5)">` + blob(d, mix(M.plateS, INK, 0.38), 2.1) + `</g>`
    + blob(d, `url(#${g.id})`, 2.5) + rimDec + line("M-24 -6Q0 -14 22 -4", E.lampL, 1.8, 0.62) + `</g>`;
}

export function wineGlass(x, y, k = 100, rot = 0) {
  const s = k / 100, glass = mix(E.glint, M.linenL, 0.42), rimG = mix(E.glint, E.tear, 0.4);
  const bowl = C([[-35, -82], [-41, -36], [-23, -3], [0, 7], [23, -3], [41, -36], [35, -82]], false);
  const bowlFill = `${bowl}A35 9.5 0 0 1 -35 -82Z`;
  const stem = P([[-4.2, 5], [4.2, 5], [5.2, 68], [-5.2, 68]]);
  const foot = ell(0, 74, 34, 10.5);
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(s)})">`
    + fill(foot, glass, 0.24) + line(foot, INK, 2.4, 0.88) + line(ell(0, 73, 25, 6.5), E.glint, 2, 0.72)
    + fill(stem, glass, 0.34) + line(stem, INK, 2.2, 0.88) + line("M-1.5 10L-2 64", E.glint, 2.2, 0.88)
    + fill(ell(0, 8, 9, 4.2), glass, 0.44) + line(ell(0, 8, 9, 4.2), INK, 1.9, 0.85)
    + fill(bowlFill, glass, 0.16) + fill(C([[-28, -26], [0, -18], [28, -26], [19, -4], [0, 5], [-19, -4]]), rimG, 0.18)
    + line(bowl, INK, 2.4, 0.9) + fill(ell(0, -82, 35, 9.2), glass, 0.14) + line(ell(0, -82, 35, 9.2), INK, 2.1, 0.88)
    // Two crisp tapered bright specular lines along the glass bowl
    + swell([[-27, -73], [-32, -46], [-26, -24], [-15, -7]], 6.2, E.glint, 0.95)
    + swell([[23, -72], [26, -44], [20, -24], [12, -10]], 3.6, E.glint, 0.78)
    + line(C([[-27, -77], [0, -72], [25, -77]], false), E.glint, 2.2, 0.78) + `</g>`;
}

export function fork(x, y, k = 100, rot = 0) {
  const s = k / 100, g = linGrad(-18, 0, 18, 0, [[0, M.steelL], [0.42, M.steel], [0.85, M.steelD], [1, M.steel]]);
  const body = "M-17 -82L-14 -34L-10 -34L-9 -82L-4 -82L-4 -34L4 -34L4 -82L9 -82L10 -34L14 -34L17 -82L20 -82L18 -24Q17 -11 7 -5L6 20Q12 56 13 73Q10 86 0 86Q-10 86 -13 73Q-12 56 -6 20L-7 -5Q-17 -11 -18 -24L-20 -82Z";
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(s)})"><defs>${g.def}</defs>`
    + blob(body, `url(#${g.id})`, 2.5)
    + line("M-16 -76L-15 -24Q-13 -13 -5 -8M-6 -76L-6 -32M6 -76L6 -32M-3 -4L-3 22Q-8 56 -6 76", E.glint, 2, 0.82)
    + line("M-6 18L6 18M-8 66Q0 72 8 66", INK, 1.5, 0.45)
    + line("M2 22Q6 54 6 76", M.steelD, 2, 0.68) + `</g>`;
}

export function bread(x, y, k = 100, rot = 0) {
  const s = k / 100, crust = mix(M.foodBrown, M.wickerL, 0.56), crustL = mix(crust, E.lamp, 0.48), crustD = mix(M.foodBrown, INK, 0.48);
  const crumb = mix(M.plate, E.lampL, 0.36), crumbS = mix(M.plateS, crust, 0.38);
  const outer = C([[-46, 12], [-44, -18], [-18, -35], [20, -30], [47, -8], [44, 18], [16, 33], [-24, 30]]);
  const torn = C([[6, -24], [14, -16], [28, -18], [45, -6], [42, 18], [18, 30], [2, 22], [10, 10], [0, 0], [8, -10]]);
  const pores = [[18, -8, 3.8], [30, 1, 4.8], [20, 12, 3.6], [35, 11, 3.0], [14, 21, 2.8], [27, 21, 2.6], [12, 2, 2.4]];
  const crumbs = [[-56, 24, 3.4], [55, 16, 4.4], [64, 5, 2.8], [48, 31, 3.2], [35, 39, 2.6], [59, 27, 2.4], [52, -4, 2.2]];
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(s)})">`
    + blob(outer, crust, 3.1) + clip(outer, fill(C([[-48, 10], [18, 15], [48, 24], [48, 42], [-48, 42]]), crustD, 0.68)
      + fill(C([[-38, -14], [-16, -31], [16, -27], [8, -10], [-22, -8]]), crustL, 0.64)
      + line("M-26 -25Q-10 -14 -4 -2M-36 -8Q-18 2 -10 14M-14 -30Q-2 -22 4 -14", crustD, 2.4, 0.72)
      + line("M-24 -27Q-12 -18 -7 -8", E.lampL, 1.6, 0.45))
    + blob(torn, crumb, 2.3) + fill(C([[8, 6], [38, 8], [41, 20], [18, 29], [4, 20]]), crumbS, 0.52)
    + pores.map(([px, py, pr]) => fill(ell(px, py, pr, pr * 0.7, px * 3), crumbS, 0.88)).join("")
    + crumbs.map(([cx, cy, cr]) => blob(ell(cx, cy, cr, cr * 0.75, cx), crumb, 1.5)).join("") + `</g>`;
}

export function waterDrops(x, y, k = 100, rot = 0) {
  const s = k / 100, wat = mix(E.glint, E.tear, 0.55);
  const wisp1 = C([[-66, 31], [-48, -12], [-8, -41], [36, -32], [58, -9], [48, -18], [14, -34], [-20, -29], [-44, -2], [-61, 33]]);
  const wisp2 = C([[-42, 37], [-20, 9], [16, -5], [44, 5], [22, 0], [-14, 12], [-38, 39]]);
  const drops = [
    [-54, -22, 2.7, 1.8, -38], [-18, -52, 3.5, 2.1, -10], [22, -48, 3.1, 1.9, 22], [58, -28, 3.9, 2.3, 42],
    [72, -2, 3.3, 1.9, 68], [64, 24, 2.8, 1.7, 82], [18, 18, 3.0, 1.8, 16], [-26, 26, 2.5, 1.6, -22],
    [44, -16, 2.4, 1.5, 32], [-2, -22, 2.1, 1.4, 5],
    [-64, -6, 2.0, 1.3, -52], [-40, -38, 2.3, 1.4, -28], [-28, -46, 1.7, 1.2, -18], [4, -54, 2.2, 1.4, 4],
    [38, -46, 2.4, 1.5, 28], [50, -38, 1.8, 1.2, 36], [68, -16, 2.2, 1.4, 58], [78, 12, 1.9, 1.2, 74],
    [54, 14, 1.8, 1.2, 48], [34, 10, 2.0, 1.3, 24], [6, 8, 1.6, 1.1, 12], [-14, 22, 1.8, 1.2, -16],
    [-46, 16, 1.9, 1.2, -34], [-32, -8, 1.6, 1.1, -24], [12, -36, 1.7, 1.1, 14], [48, 26, 1.5, 1.0, 62],
  ];
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(s)})">`
    + fillA(wisp1, wat, 0.340) + lineA(wisp1, INK, 1.1, 0.800) + swell([[-60, 28], [-42, -11], [-4, -37], [36, -29], [54, -12]], 2.1, E.glint, 0.92)
    + fillA(wisp2, wat, 0.280) + lineA(wisp2, INK, 1.0, 0.740) + swell([[-38, 34], [-14, 10], [20, -2], [40, 4]], 1.5, E.glint, 0.86)
    + drops.map(([dx, dy, rx, ry, dr]) => fillA(ell(dx, dy, rx, ry, dr), wat, 0.420) + lineA(ell(dx, dy, rx, ry, dr), INK, 1.0, 0.820) + fillA(ell(dx - 0.6, dy - 0.6, rx * 0.48, ry * 0.42, dr), E.glint, 0.940)).join("") + `</g>`;
}

export function carrot(x, y, k = 100, rot = 0) {
  const s = (k / 100) * 1.42, car = M.foodOrange, carD = mix(M.foodOrange, M.foodBrown, 0.54), carL = mix(M.foodOrange, E.lampL, 0.44);
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(s)})">`
    + blob(ell(0, 7, 27, 19, -8), carD, 2.5) + blob(ell(0, -1, 27, 19, -8), car, 2.7)
    + fill(ell(-1, -2, 15, 10.5, -8), carL, 0.78) + line(ell(-1, -2, 15, 10.5, -8), carD, 1.8, 0.75)
    + line("M-12 -2L10 -2M-1 -9L-1 6M-8 -7L6 4M6 -7L-8 4", carD, 1.2, 0.46)
    + fill(ell(-10, -8, 7.5, 3.6, -24), E.lampL, 0.82) + `</g>`;
}

// ===================== SHARED VINTAGE HANGING LAMP =====================
function hangingLamp({ x = 620, y = 260, sx = 1, sy = 1, rot = 0, chainLen = 290, flick = 1, big = false, orange = false } = {}) {
  const amber = orange ? "#e8862f" : mix(E.lamp, M.foodOrange, 0.24);
  const amberL = orange ? "#ffc45e" : mix(E.lampL, E.lamp, 0.42);
  const amberD = orange ? "#b85514" : mix(M.foodOrange, M.foodBrown, 0.42);
  const gDome = orange
    ? radGrad(0, 42, 195, [[0, "#ffe49c"], [0.36, "#ffc45e"], [0.76, "#e8862f"], [1, "#b85514"]])
    : radGrad(0, 38, 195, [[0, E.lampL], [0.42, amberL], [0.78, amber], [1, amberD]]);
  const gUnder = orange
    ? radGrad(0, 56, 165, [[0, "#fff2c0"], [0.48, "#ffc45e"], [1, "#e8862f"]])
    : radGrad(0, 56, 165, [[0, E.lampL], [0.52, E.lamp], [1, mix(E.lamp, M.foodBrown, 0.36)]]);
  const gBulb = orange
    ? radGrad(0, 56, 52, [[0, "#fff9e0"], [0.44, "#ffe296"], [0.80, "#ffc45e"], [1, "#e8862f"]])
    : radGrad(0, 56, 52, [[0, E.glint], [0.48, E.lampL], [0.84, E.lamp], [1, amber]]);
  const gAura = orange
    ? radGrad(0, 26, 260, [[0, "#ffc45e", 0.52 * flick], [0.42, "#e8862f", 0.30 * flick], [0.78, "#b85514", 0.09 * flick], [1, "#b85514", 0]])
    : null;
  const lSp = sprigDef(orange ? "#7c3410" : mix(M.foodBrown, M.walnutD, 0.42));
  let chain = "";
  const links = Math.max(4, Math.round(chainLen / 30));
  for (let i = 0; i < links; i++) {
    const cy = -126 - i * 30;
    chain += i % 2 === 0
      ? blob(ell(0, cy, 8.5, 18), E.goldS, 2.5) + lineA(ell(-2, cy, 3.8, 11.5), E.goldL, 2.2, 0.820) + fillA(ell(0, cy, 3.2, 9.5), E.void, 0.920)
      : blob(P([[-4.2, cy - 16], [4.2, cy - 16], [4.2, cy + 16], [-4.2, cy + 16]]), E.gold, 2.3) + lineA(`M-1.5 ${r1(cy - 13)}L-1.5 ${r1(cy + 13)}`, E.goldL, 1.9, 0.860);
  }
  const cap = C([[-15, -126], [15, -126], [24, -104], [43, -90], [49, -78], [-49, -78], [-43, -90], [-24, -104]]);
  const capS = fill(cap, E.goldS) + clip(cap, fillA(P([[-18, -128], [6, -128], [22, -76], [-28, -76]]), E.gold, 0.900) + fillA(P([[-12, -128], [-2, -128], [4, -76], [-10, -76]]), E.goldL, 0.760))
    + line(cap, INK, 3.3) + line("M-28 -102L28 -102M-44 -84L44 -84", INK, 2.6);
  // Glowing scalloped underside + plump DOWNWARD-bulging flower-petal scallops on dome!
  const under = C([[-168, 48], [-134, 88], [-68, 108], [6, 112], [82, 104], [148, 82], [168, 48], [116, 36], [0, 30], [-118, 38]]);
  const dome = "M-168 48Q-156 -28 -86 -66Q-48 -82 0 -84Q48 -82 86 -66Q156 -28 168 48"
    + "Q142 74 114 48Q86 76 56 44Q28 74 0 42Q-28 74 -56 44Q-86 76 -114 48Q-142 74 -168 48Z";
  const ribs = [[-114, 48, -112, -24], [-56, 44, -56, -42], [0, 42, 0, -52], [56, 44, 56, -42], [114, 48, 112, -24]];
  let panelArt = "";
  const sprigs = [[-132, 46, 0.82, -32], [-82, 44, 0.94, -18], [-28, 42, 1.0, -6], [28, 42, 1.0, 6], [82, 44, 0.94, 18], [132, 46, 0.82, 32]];
  for (const [px, py, ps, pr] of sprigs) panelArt += useSprig(lSp.id, px, py, ps, pr, 0.820);
  for (const [bx, by, cx, cy] of ribs) {
    const rd = `M0 -82Q${cx} ${cy} ${bx} ${by}`;
    panelArt += lineA(rd, M.walnutD, 6.4, 0.940) + lineA(rd, E.goldL, 2.2, 0.580);
  }
  const sw = big ? 3.8 : 3.4;
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(sx)} ${r1(sy)})"><defs>${gDome.def}${gUnder.def}${gBulb.def}${gAura ? gAura.def : ""}${lSp.def}</defs>`
    + (gAura ? fill(ell(0, 26, 260, 220), `url(#${gAura.id})`) : "")
    + chain + capS
    + blob(under, `url(#${gUnder.id})`, sw) + lineA(C([[-136, 70], [-66, 92], [10, 96], [86, 88], [140, 66]], false), orange ? "#ffe49c" : E.lampL, 3.6, 0.65 * flick)
    + blob(ell(0, 56, 48, 46), `url(#${gBulb.id})`, 2.6, mix(M.foodOrange, INK, 0.42)) + fillA(ell(-8, 48, 24, 19), E.glint, 0.72 * flick)
    + blob(dome, `url(#${gDome.id})`, sw) + clip(dome, panelArt)
    + line(dome, INK, sw) + `</g>`;
}

// ===================== LIGHTWEIGHT BACKGROUND FURNITURE FOR "OVER" =====================
function simpleOverMirror(x, y, w, h) {
  const cx = x + w * 0.5, r = w * 0.5, ay = y + r * 0.92;
  const arch = (inX, inY) => `M${r1(x + inX)} ${r1(y + h - inY)}L${r1(x + inX)} ${r1(ay)}Q${r1(x + inX)} ${r1(y + inY)} ${r1(cx)} ${r1(y + inY)}Q${r1(x + w - inX)} ${r1(y + inY)} ${r1(x + w - inX)} ${r1(ay)}L${r1(x + w - inX)} ${r1(y + h - inY)}Z`;
  const outer = arch(0, 0), mid = arch(14, 14), glass = arch(24, 24);
  const gGlass = linGrad(x, y, x + w, y + h, [[0, "#1c2334"], [0.45, "#283248"], [0.8, "#161b2a"], [1, "#0d0f1a"]]);
  return `<defs>${gGlass.def}</defs>`
    + blob(outer, M.walnutD, 3.2)
    + lineA(mid, M.walnutL, 3.0, 0.420)
    + lineA(mid, INK, 2.0, 0.850)
    + blob(glass, `url(#${gGlass.id})`, 2.4)
    + clip(glass,
      lineA(`M${r1(x + 26)} ${r1(y + h * 0.42)}L${r1(x + w - 24)} ${r1(y + h * 0.16)}`, M.window, 18, 0.140)
      + lineA(`M${r1(x + 22)} ${r1(y + h * 0.62)}L${r1(x + w - 18)} ${r1(y + h * 0.34)}`, M.window, 10, 0.110)
      + lineA(`M${r1(x + 30)} ${r1(y + h * 0.78)}L${r1(x + w - 26)} ${r1(y + h * 0.56)}`, M.window, 6, 0.090))
    + fillA(ell(cx, y + 18, 22, 10), M.walnut, 0.850) + lineA(ell(cx, y + 18, 22, 10), INK, 1.8, 0.850);
}

function simpleOverArmchair(x, y) {
  // Film wingback armchair (s3-room / k2-table): brown-orange #6b3a17, shadow #3a1f10, wings, leaf sprigs #a8702c, lace top, cream+red blanket & pillow
  const base = "#6b3a17", sh = "#3a1f10", hi = "#8b5022", spCol = "#a8702c";
  const crm = "#c9a98a", crmS = "#9c7e62", red = "#8a3a35", lac = "#d8cab8";
  const aSp = sprigDef(spCol);
  const flId = GR.uid("bf");
  const flDef = `<g id="${flId}" fill="${red}">`
    + `<ellipse cx="0" cy="-7" rx="2.6" ry="5.5"/><ellipse cx="0" cy="7" rx="2.6" ry="5.5"/>`
    + `<ellipse cx="-6.5" cy="-3.5" rx="2.6" ry="5.5" transform="rotate(-60 -6.5 -3.5)"/>`
    + `<ellipse cx="6.5" cy="3.5" rx="2.6" ry="5.5" transform="rotate(-60 6.5 3.5)"/>`
    + `<ellipse cx="6.5" cy="-3.5" rx="2.6" ry="5.5" transform="rotate(60 6.5 -3.5)"/>`
    + `<ellipse cx="-6.5" cy="3.5" rx="2.6" ry="5.5" transform="rotate(60 -6.5 3.5)"/>`
    + `<circle cx="0" cy="0" r="2.2" fill="${crm}"/></g>`;

  const backD = C([[x + 22, y + 6], [x + 92, y + 2], [x + 154, y + 18], [x + 162, y + 128], [x + 152, y + 214], [x + 28, y + 212], [x + 18, y + 122]]);
  const wingL = C([[x + 22, y + 6], [x - 8, y + 14], [x - 12, y + 68], [x + 4, y + 136], [x + 34, y + 142], [x + 30, y + 72]]);
  const wingR = C([[x + 152, y + 18], [x + 184, y + 26], [x + 190, y + 78], [x + 174, y + 138], [x + 146, y + 142], [x + 150, y + 76]]);
  const armR = C([[x + 130, y + 136], [x + 186, y + 128], [x + 200, y + 160], [x + 186, y + 258], [x + 122, y + 258]]);
  const armL = C([[x - 4, y + 130], [x + 56, y + 136], [x + 68, y + 248], [x + 6, y + 254], [x - 10, y + 180]]);
  const seat = C([[x + 36, y + 192], [x + 148, y + 194], [x + 162, y + 252], [x + 42, y + 258]]);
  const pil = C([[x + 44, y + 152], [x + 138, y + 146], [x + 148, y + 196], [x + 40, y + 196]]);
  const doily = `M${r1(x + 34)} ${r1(y + 6)}Q${r1(x + 92)} ${r1(y + 0)} ${r1(x + 148)} ${r1(y + 18)}`
    + `L${r1(x + 142)} ${r1(y + 66)}Q${r1(x + 130)} ${r1(y + 88)} ${r1(x + 116)} ${r1(y + 70)}`
    + `Q${r1(x + 102)} ${r1(y + 92)} ${r1(x + 88)} ${r1(y + 72)}Q${r1(x + 74)} ${r1(y + 92)} ${r1(x + 60)} ${r1(y + 70)}`
    + `Q${r1(x + 46)} ${r1(y + 88)} ${r1(x + 32)} ${r1(y + 64)}Z`;
  let doilyDots = "";
  for (let i = 0; i < 4; i++) {
    const dx = x + 46 + i * 28, dy = y + 66 + i * 1.5;
    doilyDots += `<circle cx="${r1(dx)}" cy="${r1(dy)}" r="2.2" fill="${sh}" opacity="0.580"/>`;
  }
  const throwD = C([[x - 12, y + 136], [x + 60, y + 144], [x + 94, y + 206], [x + 86, y + 292], [x - 6, y + 286], [x - 18, y + 208]]);
  let fringe = "";
  for (let i = 0; i < 9; i++) {
    const fx = x - 3 + i * 10.6;
    fringe += `M${r1(fx)} ${r1(y + 286)}L${r1(fx - 2)} ${r1(y + 308)}`;
  }
  const backSprigs = useSprig(aSp.id, x + 56, y + 142, 0.72, -10, 0.720)
    + useSprig(aSp.id, x + 118, y + 136, 0.72, 12, 0.720)
    + useSprig(aSp.id, x + 86, y + 196, 0.64, 4, 0.650);
  const blFlowers = `<use href="#${flId}" transform="translate(${r1(x + 18)} ${r1(y + 184)}) rotate(-8) scale(1.0)"/>`
    + `<use href="#${flId}" transform="translate(${r1(x + 56)} ${r1(y + 196)}) rotate(10) scale(0.95)"/>`
    + `<use href="#${flId}" transform="translate(${r1(x + 14)} ${r1(y + 236)}) rotate(-6) scale(1.05)"/>`
    + `<use href="#${flId}" transform="translate(${r1(x + 58)} ${r1(y + 248)}) rotate(8) scale(1.0)"/>`;

  return `<defs>${aSp.def}${flDef}</defs>`
    + woodQ([[x + 18, y + 252], [x + 38, y + 252], [x + 34, y + 322], [x + 18, y + 322]], M.walnutD, 2, 11, "v", 2.4)
    + woodQ([[x + 148, y + 250], [x + 170, y + 250], [x + 166, y + 324], [x + 148, y + 324]], M.walnutD, 2, 13, "v", 2.4)
    + blob(backD, base, 2.8)
    + clip(backD, fillA(P([[x + 10, y + 115], [x + 175, y + 115], [x + 175, y + 225], [x + 10, y + 225]]), sh, 0.620)
      + fillA(ell(x + 88, y + 72, 58, 46), hi, 0.420) + backSprigs)
    + blob(wingL, base, 2.6)
    + clip(wingL, fillA(P([[x - 16, y + 54], [x + 18, y + 54], [x + 22, y + 146], [x - 16, y + 146]]), sh, 0.460)
      + useSprig(aSp.id, x + 8, y + 106, 0.56, -16, 0.700))
    + blob(wingR, base, 2.6)
    + clip(wingR, fillA(P([[x + 158, y + 54], [x + 196, y + 54], [x + 196, y + 146], [x + 158, y + 146]]), sh, 0.540)
      + useSprig(aSp.id, x + 168, y + 108, 0.56, 18, 0.680))
    + blob(doily, lac, 1.9)
    + lineA(`M${r1(x + 44)} ${r1(y + 28)}Q${r1(x + 90)} ${r1(y + 40)} ${r1(x + 136)} ${r1(y + 34)}M${r1(x + 42)} ${r1(y + 48)}Q${r1(x + 90)} ${r1(y + 60)} ${r1(x + 134)} ${r1(y + 52)}`, crmS, 1.4, 0.650)
    + doilyDots
    + blob(armR, base, 2.6)
    + clip(armR, fillA(P([[x + 140, y + 154], [x + 202, y + 154], [x + 190, y + 260], [x + 132, y + 260]]), sh, 0.560)
      + useSprig(aSp.id, x + 162, y + 216, 0.54, 10, 0.640))
    + blob(seat, base, 2.6)
    + clip(seat, fillA(P([[x + 36, y + 218], [x + 164, y + 218], [x + 164, y + 262], [x + 36, y + 262]]), sh, 0.580)
      + useSprig(aSp.id, x + 102, y + 244, 0.54, 0, 0.620))
    + blob(pil, crm, 2.2)
    + clip(pil, lineA(`M${r1(x + 52)} ${r1(y + 158)}L${r1(x + 132)} ${r1(y + 154)}L${r1(x + 138)} ${r1(y + 188)}L${r1(x + 48)} ${r1(y + 188)}Z`, red, 2.0, 0.800)
      + `<use href="#${flId}" transform="translate(${r1(x + 94)} ${r1(y + 172)}) scale(1.05)"/>`)
    + blob(armL, base, 2.6)
    + blob(throwD, crm, 2.4)
    + clip(throwD, fillA(P([[x + 44, y + 146], [x + 98, y + 146], [x + 98, y + 296], [x + 44, y + 296]]), sh, 0.340)
      + lineA(`M${r1(x + 34)} ${r1(y + 142)}Q${r1(x + 38)} ${r1(y + 215)} ${r1(x + 36)} ${r1(y + 290)}M${r1(x - 2)} ${r1(y + 148)}Q${r1(x + 2)} ${r1(y + 215)} ${r1(x - 2)} ${r1(y + 286)}`, red, 2.2, 0.720)
      + blFlowers)
    + lineA(fringe, crm, 2.0, 0.850);
}

function simpleOverBasket(x, y, w, h) {
  // Wide tapered brown wicker sewing basket with 6 horizontal woven bands (s3-room / k2-table), not a barrel
  const wCol = "#7a4722", wDark = "#3a1e0d", wLit = "#a86e3c", lac = "#d6c6b4", band = "#5e2a34";
  const rimY = y + 54;
  const lid = C([[x + 10, rimY - 2], [x + w * 0.22, y + 4], [x + w * 0.78, y + 6], [x + w - 8, rimY], [x + w * 0.5, rimY + 14]]);
  const body = C([[x + 4, rimY], [x + w - 4, rimY], [x + w - 18, y + h - 8], [x + w * 0.5, y + h + 4], [x + 20, y + h - 8]]);
  const rimBand = C([[x + 2, rimY - 4], [x + w * 0.5, rimY + 8], [x + w - 2, rimY - 4], [x + w - 4, rimY + 12], [x + w * 0.5, rimY + 24], [x + 4, rimY + 12]]);
  const gBody = linGrad(x, y, x + w, y, [[0, wDark], [0.28, wCol], [0.68, wLit], [1, wDark]]);
  const bodyH = y + h - rimY - 10;
  let bandsD = "", hiD = "", ticksD = "";
  for (let i = 1; i <= 6; i++) {
    const t = i / 6.5, ry = rimY + 10 + bodyH * t, inset = 4 + t * 14;
    bandsD += `M${r1(x + inset)} ${r1(ry)}Q${r1(x + w * 0.5)} ${r1(ry + 12)} ${r1(x + w - inset)} ${r1(ry)}`;
    hiD += `M${r1(x + inset + 4)} ${r1(ry - 5)}Q${r1(x + w * 0.5)} ${r1(ry + 7)} ${r1(x + w - inset - 4)} ${r1(ry - 5)}`;
    const segs = 7, span = w - inset * 2;
    for (let j = 1; j < segs; j++) {
      const tx = x + inset + span * ((j + (i % 2) * 0.35) / segs);
      const sag = 12 * (1 - ((tx - (x + w * 0.5)) / (w * 0.5)) ** 2);
      ticksD += `M${r1(tx)} ${r1(ry + sag - 10)}L${r1(tx - 1)} ${r1(ry + sag + 1)}`;
    }
  }
  const lidWeave = `M${r1(x + 14)} ${r1(y + 22)}Q${r1(x + w * 0.5)} ${r1(y + 32)} ${r1(x + w - 14)} ${r1(y + 22)}`
    + `M${r1(x + 10)} ${r1(y + 38)}Q${r1(x + w * 0.5)} ${r1(y + 48)} ${r1(x + w - 10)} ${r1(y + 38)}`
    + `M${r1(x + w * 0.34)} ${r1(y + 8)}L${r1(x + w * 0.30)} ${r1(rimY + 8)}`
    + `M${r1(x + w * 0.64)} ${r1(y + 8)}L${r1(x + w * 0.68)} ${r1(rimY + 8)}`;
  const cloth = `M${r1(x + 2)} ${r1(rimY + 8)}Q${r1(x + w * 0.24)} ${r1(rimY + 10)} ${r1(x + w * 0.44)} ${r1(rimY + 16)}`
    + `L${r1(x + w * 0.48)} ${r1(rimY + 64)}Q${r1(x + w * 0.38)} ${r1(rimY + 86)} ${r1(x + w * 0.30)} ${r1(rimY + 68)}`
    + `Q${r1(x + w * 0.20)} ${r1(rimY + 90)} ${r1(x + w * 0.12)} ${r1(rimY + 70)}Q${r1(x + w * 0.04)} ${r1(rimY + 86)} ${r1(x)} ${r1(rimY + 68)}Z`;
  const clothDots = `<circle cx="${r1(x + w * 0.12)}" cy="${r1(rimY + 64)}" r="2.1" fill="${wDark}" opacity="0.520"/>`
    + `<circle cx="${r1(x + w * 0.26)}" cy="${r1(rimY + 66)}" r="2.1" fill="${wDark}" opacity="0.520"/>`
    + `<circle cx="${r1(x + w * 0.38)}" cy="${r1(rimY + 62)}" r="2.1" fill="${wDark}" opacity="0.520"/>`;
  return `<defs>${gBody.def}</defs>`
    + blob(lid, wCol, 2.6)
    + clip(lid, fillA(ell(x + w * 0.54, y + 20, w * 0.36, 16), wLit, 0.400) + lineA(lidWeave, wDark, 2.0, 0.650))
    + blob(body, `url(#${gBody.id})`, 2.8)
    + clip(body, lineA(hiD, wLit, 3.2, 0.520) + lineA(bandsD, wDark, 3.0, 0.820) + lineA(ticksD, wDark, 1.8, 0.640)
      + fillA(P([[x, rimY], [x + w, rimY], [x + w, rimY + 18], [x, rimY + 18]]), INK, 0.320))
    + blob(rimBand, wLit, 2.4)
    + blob(cloth, lac, 1.9) + lineA(`M${r1(x + 8)} ${r1(rimY + 42)}Q${r1(x + w * 0.26)} ${r1(rimY + 48)} ${r1(x + w * 0.44)} ${r1(rimY + 44)}`, wDark, 1.2, 0.360) + clothDots
    + lineA(`M${r1(x + 12)} ${r1(rimY + 42)}Q${r1(x + w * 0.52)} ${r1(rimY + 52)} ${r1(x + w - 10)} ${r1(rimY + 40)}`, band, 6.5, 0.860)
    + lineA(`M${r1(x + 12)} ${r1(rimY + 42)}Q${r1(x + w * 0.52)} ${r1(rimY + 52)} ${r1(x + w - 10)} ${r1(rimY + 40)}`, INK, 1.6, 0.720);
}

function simpleOverDoily(x, y, w) {
  let d = `M${r1(x)} ${r1(y)}L${r1(x + w)} ${r1(y)}L${r1(x + w - 6)} ${r1(y + 24)}`;
  const n = 6, step = (w - 12) / n;
  for (let i = n - 1; i >= 0; i--) {
    const x0 = x + 6 + (i + 1) * step, x1 = x + 6 + i * step, mx = (x0 + x1) * 0.5;
    d += `Q${r1(mx)} ${r1(y + 42)} ${r1(x1)} ${r1(y + 24)}`;
  }
  d += "Z";
  return blob(d, "#c6b7ae", 1.8) + lineA(`M${r1(x + 8)} ${r1(y + 14)}L${r1(x + w - 8)} ${r1(y + 14)}`, M.linenS, 1.5, 0.520);
}

// ===================== VIEW 1: "OVER" (Shot 8B, painting pre-tipped 14 deg CW) =====================
function viewOver({ t = 0, tip = 14, props = true } = {}) {
  const rot = tip - 14, flick = lampFlick(t), swing = lampSwing(t, tip);
  const wrap = (s) => (rot ? `<g transform="rotate(${r1(rot)} 540 960)">${s}</g>` : s);

  // ---- BACK: Wall (clipped cleanly under cornice!), mirror, photo, dresser, armchair, basket, ceiling beams, hallway, kitchen, carpet
  let back = fill(P([[-320, -320], [1400, -320], [1400, 2240], [-320, 2240]]), E.void);
  // Left oxblood wall clipped strictly BELOW ceiling cornice & LEFT of black doorway!
  const wallClip = P([[-320, -240], [285, -18], [412, 118], [300, 630], [-320, 680]]);
  back += clip(wallClip, `<g transform="rotate(14 140 220)">`
    + oxbloodWall([[-260, -80], [410, -80], [410, 620], [-260, 620]], { cols: 8, rows: 6, foreshorten: 0.18, darkTop: 0.25, darkFar: 0.45, scale: 0.9, seed: 19 })
    + `</g>`);
  // Lightweight hall mirror (112..316, 34..390)
  back += clip(wallClip, `<g transform="rotate(14 214 212)">${simpleOverMirror(112, 34, 204, 356)}</g>`);

  // Dark ceiling & 5 angled walnut joists drawn AFTER wall so ceiling cleanly caps the wall
  back += fill(P([[245, -260], [1360, -260], [1360, 320], [280, -10]]), mix(M.walnutD, E.void, 0.58));
  const joists = [
    [[430, -160], [490, -145], [375, 22], [320, 6]],
    [[615, -160], [685, -140], [525, 68], [465, 50]],
    [[820, -160], [895, -135], [665, 118], [600, 96]],
    [[1050, -140], [1130, -110], [805, 174], [735, 148]],
    [[1280, -40], [1345, 20], [930, 226], [860, 198]],
  ];
  for (let i = 0; i < joists.length; i++) {
    const f = joists[i], ch = [f[3], f[2], [f[2][0] - 18, f[2][1] + 24], [f[3][0] - 18, f[3][1] + 24]];
    back += i < 2 ? woodQ(f, mix(M.walnutD, M.walnut, 0.35), 3, 20 + i * 7, "v", 2.6) + fillA(P(ch), E.void, 0.720)
      : walnutBeam(f, ch, { seed: 20 + i * 7, scale: 0.85, dark: 0.56, along: "v", rimA: 0 });
  }
  back += walnutBeam([[250, -25], [970, 232], [952, 276], [232, 18]], [[232, 18], [952, 276], [934, 304], [218, 44]], { seed: 61, scale: 0.9, dark: 0.44, along: "u", rimA: 0 });
  back += woodQ([[865, 210], [1360, 50], [1372, 92], [875, 250]], M.walnutD, 3, 73, "u", 2.8);

  // Sideboard dresser + simple lace doily + wedding photo frame (0..100, 230..395)
  back += woodQ([[-160, 345], [108, 412], [60, 620], [-200, 555]], M.walnut, 3, 31, "u", 3)
    + line("M-120 422L92 474M-140 498L74 552", INK, 2.8)
    + blob(ell(24, 452, 9, 8), E.gold, 2.2) + blob(ell(8, 524, 9, 8), E.gold, 2.2)
    + `<g transform="rotate(14 45 395)">${simpleOverDoily(-24, 376, 134)}</g>`;
  const fr = [[6, 218], [104, 242], [86, 396], [-12, 372]];
  const frIn = [[16, 234], [91, 253], [77, 381], [2, 362]];
  back += blob(P(fr), E.gold, 3.2) + lineA(P([[11, 226], [98, 247], [82, 388], [-5, 367]]), E.goldL, 2.2, 0.750)
    + blob(P(frIn), mix(M.walnutD, M.plateS, 0.35), 2.2)
    + clip(P(frIn), fillA(ell(32, 286, 12, 15, 14), M.jackSkin, 0.850) + fillA(C([[10, 365], [16, 304], [46, 312], [44, 374]]), M.suit, 0.900)
      + fillA(ell(61, 298, 11, 14, 14), M.nellSkin, 0.880) + fillA(C([[40, 372], [47, 314], [76, 322], [74, 382]]), M.satin, 0.880)
      + fillA(ell(46, 344, 14, 12, 14), M.satinL, 0.820));

  // Black doorway casing — pure black inside (no brown post behind the lamp!)
  back += fill(P([[335, 125], [870, 255], [760, 740], [260, 620]]), E.void)
    + woodQ([[392, 110], [430, 122], [312, 608], [274, 596]], M.walnutD, 4, 82, "v", 2.8)
    + woodQ([[392, 110], [872, 248], [860, 286], [380, 148]], M.walnutD, 4, 89, "u", 2.8);

  // Film wingback armchair (108..308, 362..686) + tapered brown wicker sewing basket at left edge
  back += `<g transform="rotate(8 210 530)">${simpleOverArmchair(114, 362)}</g>`;
  back += `<g transform="rotate(8 60 692)">${simpleOverBasket(-22, 582, 166, 206)}</g>`;

  // Midnight kitchen visible at right — no lighter square, darkened to ~1/3, only thin blue moonlit door edge stands out
  const kitC = mix(E.void, M.kitchenCab, 0.20), kitW = mix(E.void, M.windowT, 0.22), kitRim = mix(E.rimMoon, M.window, 0.28);
  back += `<g transform="rotate(14 995 450)">`
    + blob(P([[920, 290], [1005, 290], [1005, 420], [920, 420]]), kitC, 2.0) + lineA("M962 294L962 416M928 302h26v106h-26zM970 302h26v106h-26z", INK, 1.6, 0.800)
    + blob(P([[1012, 304], [1076, 304], [1076, 446], [1012, 446]]), kitW, 1.8)
    + fillA(C([[1012, 312], [1076, 312], [1076, 396], [1062, 412], [1048, 398], [1034, 412], [1020, 398], [1012, 408]]), mix(E.void, M.window, 0.24), 0.340)
    + lineA("M1012 312L1076 312M1024 312L1024 404M1038 312L1038 408M1052 312L1052 404M1066 312L1066 408", INK, 1.4, 0.680)
    + blob(P([[905, 495], [1055, 495], [1055, 650], [905, 650]]), kitC, 2.0) + lineA("M905 510L1055 510M955 514L955 645M1008 514L1008 645", INK, 1.8, 0.780)
    + blob(P([[922, 456], [944, 456], [944, 494], [922, 494]]), mix(E.void, kitRim, 0.18), 1.5)
    + blob(P([[952, 464], [972, 464], [972, 494], [952, 494]]), mix(E.void, kitRim, 0.18), 1.5)
    + blob(P([[1055, 290], [1165, 275], [1165, 680], [1055, 655]]), mix(E.void, M.kitchenCab, 0.16), 2.4)
    + lineA("M1057 292L1057 654", kitRim, 2.8, 0.880) + blob(ell(1076, 512, 6, 6), mix(E.void, M.windowT, 0.45), 1.6) + `</g>`;

  // Deep velvety burgundy-plum carpet floor + dark walnut table legs
  const carpG = radGrad(760, 1460, 620, [[0, mix(M.carpet, M.carpetD, 0.48)], [0.5, mix(M.carpetD, E.void, 0.28)], [1, mix(M.carpetD, E.void, 0.72)]]);
  let carpTex = "";
  for (let i = 0; i < 35; i++) {
    const cx = 260 + hash(i * 5.3) * 1020, cy = 1280 + hash(i * 9.7) * 840;
    carpTex += `M${r1(cx)} ${r1(cy)}l${r1(3 + hash(i * 2.1) * 7)} ${r1(hash(i * 4.3) * 2.6 - 1.3)}`;
  }
  back += `<defs>${carpG.def}</defs>` + fill(P([[-300, 1220], [1380, 1180], [1380, 2240], [-300, 2240]]), `url(#${carpG.id})`)
    + lineA(carpTex, M.carpetL, 1.5, 0.200)
    + fillA(C([[240, 1340], [1220, 1260], [1260, 1520], [340, 1600]]), E.void, 0.580);
  for (const leg of [[[382, 1360], [412, 1368], [404, 1545], [378, 1540]], [[594, 1390], [624, 1384], [616, 1545], [590, 1542]], [[804, 1326], [832, 1320], [854, 1515], [826, 1518]], [[1006, 1282], [1034, 1276], [1082, 1495], [1054, 1500]]]) {
    back += woodQ(leg, M.walnutD, 3, leg[0][0], "v", 2.8);
  }

  // ---- TABLE LAYER: Dusty mauve-taupe cloth (#8d7680 in shadow, warm only near lamp), wedge folds, radiating top creases, full hem lace
  const hemPts = [
    [126, 860], [146, 985], [182, 1105], [234, 1218], [298, 1316], [368, 1388], [438, 1418],
    [512, 1436], [586, 1434], [658, 1408], [728, 1378], [798, 1350], [872, 1336], [948, 1322],
    [1024, 1308], [1102, 1294], [1182, 1276], [1260, 1260], [1324, 1244],
  ];
  let scPath = `M${r1(hemPts[0][0])} ${r1(hemPts[0][1])}`;
  let laceInner = "";
  const scCenters = [];
  for (let i = 0; i < hemPts.length - 1; i++) {
    const a = hemPts[i], b = hemPts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l, mx = (a[0] + b[0]) * 0.5 + nx * 20, my = (a[1] + b[1]) * 0.5 + ny * 20;
    scPath += `Q${r1(mx)} ${r1(my)} ${r1(b[0])} ${r1(b[1])}`;
    const lx0 = a[0] - nx * 10, ly0 = a[1] - ny * 10, lxm = mx - nx * 14, lym = my - ny * 14, lx1 = b[0] - nx * 10, ly1 = b[1] - ny * 10;
    laceInner += `M${r1(lx0)} ${r1(ly0)}Q${r1(lxm)} ${r1(lym)} ${r1(lx1)} ${r1(ly1)}`;
    scCenters.push([mx - nx * 15, my - ny * 15, Math.atan2(dy, dx) * 180 / Math.PI, nx, ny]);
  }
  const clothD = `${scPath}L1340 970L1080 880Q740 730 420 660Q260 688 160 740Q134 795 126 860Z`;
  // Warmer tabletop near the lamp (#b79a86), cool dusty violet ONLY on the hanging skirt toward the hem
  const clothBase = "#b79a86";
  const clothLight = radGrad(600, 820, 620, [
    [0, "#e2c3a4", 0.900 * flick], [0.32, "#cca990", 0.700 * flick],
    [0.64, "#b79a86", 0.340 * flick], [1, "#b79a86", 0.000],
  ]);
  const skirtShade = linGrad(540, 1020, 540, 1460, [
    [0, "#8f7782", 0.140], [0.34, "#745d6d", 0.620], [0.72, "#594557", 0.840], [1, "#3f2e40", 0.940],
  ]);
  const rimBend = C([[134, 880], [225, 1020], [375, 1145], [565, 1185], [780, 1145], [1020, 1085], [1310, 1015]], false);
  const skirtShadow = P([[126, 880], [225, 1020], [375, 1145], [565, 1185], [780, 1145], [1020, 1085], [1320, 1015], [1330, 1300], [560, 1470], [110, 1320]]);
  const foldDark = "#4c3944", foldDeep = "#34242e", foldLit = "#baa3aa", foldWarm = "#dcc0a8", foldWarmD = "#7a5e52";

  // Helper: soft painterly curved wedge fold (narrow at top, wide at hem, layered soft dark side + soft light side + thin crease line)
  const wedgeFold = ([x0, y0], [xm, ym], [x1, y1], wDark, wLit, dOp, lOp, warm = false) => {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
    const px = -dy / l, py = dx / l;
    const mkW = (s0, smW, s1, r0 = 1.2, rm = 1.5, r1w = 2.0) => C([
      [x0 - px * s0, y0 - py * s0], [xm - px * smW, ym - py * smW], [x1 - px * s1, y1 - py * s1],
      [x1 + px * r1w, y1 + py * r1w], [xm + px * rm, ym + py * rm], [x0 + px * r0, y0 + py * r0],
    ]);
    const dOuter = mkW(2.4, wDark * 0.62, wDark * 1.15);
    const dCore = mkW(1.4, wDark * 0.34, wDark * 0.64);
    const lWedge = C([
      [x0 + px * 1.2, y0 + py * 1.2], [xm + px * 1.5, ym + py * 1.5], [x1 + px * 2.0, y1 + py * 2.0],
      [x1 + px * (2.0 + wLit), y1 + py * (2.0 + wLit)], [xm + px * (1.5 + wLit * 0.56), ym + py * (1.5 + wLit * 0.56)], [x0 + px * 3.0, y0 + py * 3.0],
    ]);
    const shCol = warm ? foldWarmD : foldDark;
    return fillA(dOuter, shCol, dOp * 0.42)
      + fillA(dCore, shCol, dOp * 0.48)
      + fillA(lWedge, warm ? foldWarm : foldLit, lOp * flick)
      + lineA(C([[x0, y0], [xm, ym], [x1, y1]], false), warm ? foldWarmD : foldDeep, warm ? 1.2 : 1.7, warm ? 0.180 : 0.460);
  };

  let foldSvg = fill(skirtShadow, `url(#${skirtShade.id})`)
    + lineA(rimBend, foldWarm, 11, 0.240 * flick) + lineA(rimBend, foldDark, 2.8, 0.220);

  // Only 5 tabletop creases: different lengths, organically bent, soft (no even spokes!)
  const softBentCrease = (pts, wS, wH, op) => {
    const d = C(pts, false);
    const hiPts = pts.map(([px, py]) => [px - 3, py - 4]);
    return lineA(d, foldWarmD, wS, op * 0.42)
      + lineA(d, foldWarmD, wS * 0.48, op * 0.48)
      + lineA(C(hiPts, false), foldWarm, wH, op * 0.58 * flick);
  };
  const topCreases = [
    [[[432, 854], [356, 868], [286, 846], [234, 858]], 16, 8, 0.24],
    [[[486, 948], [418, 996], [362, 1022], [308, 1072]], 20, 10, 0.26],
    [[[552, 998], [528, 1054], [546, 1118]], 18, 9, 0.22],
    [[[618, 916], [696, 956], [768, 942], [858, 984]], 18, 9, 0.24],
    [[[662, 1004], [744, 1052], [802, 1098]], 16, 8, 0.22],
  ];
  for (const [pts, ws, wh, op] of topCreases) {
    foldSvg += softBentCrease(pts, ws, wh, op);
  }

  // Uneven skirt wedge folds — bunched tighter under body weight (x 300..650), broader on sides
  const skirtFolds = [
    [[172, 936], [192, 1068], [220, 1200], 28, 18, 0.40, 0.24],
    [[238, 1020], [272, 1168], [308, 1320], 34, 22, 0.44, 0.26],
    [[316, 1094], [352, 1242], [376, 1388], 26, 16, 0.46, 0.26],
    [[368, 1134], [404, 1278], [428, 1412], 22, 14, 0.48, 0.28],
    [[416, 1158], [446, 1300], [468, 1424], 24, 15, 0.46, 0.28],
    [[478, 1176], [502, 1310], [520, 1435], 30, 18, 0.44, 0.28],
    [[534, 1184], [552, 1314], [564, 1436], 24, 16, 0.48, 0.30],
    [[586, 1180], [608, 1304], [622, 1422], 26, 16, 0.46, 0.26],
    [[648, 1168], [674, 1288], [690, 1396], 34, 20, 0.42, 0.24],
    [[742, 1148], [768, 1258], [788, 1356], 40, 24, 0.40, 0.22],
    [[848, 1122], [878, 1230], [902, 1330], 44, 26, 0.38, 0.20],
    [[968, 1094], [1002, 1204], [1032, 1308], 46, 26, 0.36, 0.18],
    [[1104, 1062], [1142, 1172], [1174, 1278], 48, 26, 0.36, 0.18],
  ];
  for (const [p0, pm, p1, wd, wl, dop, lop] of skirtFolds) {
    foldSvg += wedgeFold(p0, pm, p1, wd, wl, dop, lop, false);
  }

  const cSp = sprigDef(mix("#8d7680", INK, 0.64));
  let laceSvg = lineA(laceInner, "#c8b4bc", 1.8, 0.480) + lineA(laceInner, foldDeep, 1.1, 0.340);
  for (const [sx, sy, ang, nx, ny] of scCenters) {
    laceSvg += useSprig(cSp.id, sx, sy - 4, 0.84, ang, 0.820)
      + fillA(ell(sx + nx * 10, sy + ny * 10, 3.0, 3.0), E.void, 0.480)
      + fillA(ell(sx + nx * 4 - ny * 16, sy + ny * 4 + nx * 16, 2.0, 2.0), E.void, 0.380)
      + fillA(ell(sx + nx * 4 + ny * 16, sy + ny * 4 - nx * 16, 2.0, 2.0), E.void, 0.380);
  }
  const table = wrap(`<defs>${clothLight.def}${skirtShade.def}${cSp.def}</defs>`
    + fill(clothD, clothBase)
    + clip(clothD, fill(clothD, `url(#${clothLight.id})`) + foldSvg + laceSvg + lineA(scPath, "#cbb5bc", 3.6, 0.380))
    + line(clothD, INK, 3.6));

  // ---- PLATES & GLASSES (separate layers so hands can lie between cloth and plate!)
  const plates = props ? wrap(plateWhole(205, 765, 102, -26) + plateBroken(955, 965, 104, -30)) : "";
  const glasses = props ? wrap(
    wineGlass(322, 592, 98, 34) + waterDrops(372, 496, 86, 18)
    + wineGlass(885, 1168, 105, 138) + waterDrops(956, 1138, 92, 62)
    + fork(458, 572, 92, 36) + bread(758, 1230, 96, -18)
    + shard(842, 856, 86, -42, 0) + shard(892, 900, 92, 22, 1) + shard(860, 948, 98, -18, 2)
    + shard(930, 872, 72, 55, 3) + shard(1055, 1042, 78, -32, 4) + shard(1008, 1096, 86, 18, 5)
    + carrot(376, 622, 34, 20) + carrot(632, 526, 32, -35) + carrot(340, 722, 34, 15)
  ) : "";

  // ---- FRONT: Jack's dark walnut spindle chair (0,1540 · 210,1590 · 270,1700 · 340,1920) + swinging hanging lamp
  const railOuter = C([[-220, 1554], [0, 1540], [116, 1556], [210, 1590], [252, 1636], [270, 1700], [340, 1920], [410, 2150], [318, 2150], [250, 1935], [198, 1738], [172, 1668], [90, 1638], [-18, 1632], [-220, 1650]]);
  const railBevel = C([[-180, 1550], [0, 1542], [116, 1558], [210, 1592], [250, 1636], [268, 1700], [336, 1916], [318, 1922], [252, 1706], [234, 1646], [194, 1606], [108, 1574], [-4, 1560], [-180, 1570]]);
  const chCol = mix(M.walnut, M.walnutD, 0.45);
  let spindles = "";
  for (const [sx, sy, bx, by] of [[-56, 1626, -12, 2140], [-2, 1626, 44, 2140], [52, 1632, 102, 2140], [108, 1644, 162, 2140], [164, 1664, 224, 2140], [214, 1704, 282, 2140]]) {
    const sp = [[sx - 13, sy], [sx + 13, sy], [bx + 17, by], [bx - 17, by]];
    spindles += woodQ(sp, chCol, 3, sx + 120, "v", 3.2)
      + fillA(P([[sx + 3, sy], [sx + 12, sy], [bx + 16, by], [bx + 5, by]]), M.walnutL, 0.280)
      + fillA(P([[sx - 13, sy], [sx - 4, sy], [bx - 5, by], [bx - 17, by]]), E.void, 0.480);
  }
  const chairFront = spindles + blob(railOuter, chCol, 4)
    + clip(railOuter, woodGrainQuad([[-220, 1540], [260, 1580], [410, 2150], [-220, 2150]], { lines: 10, seed: 91, along: "u", dark: 0.78, light: 0.26 })
      + fillA(railBevel, M.walnutL, 0.360) + lineA(C([[0, 1544], [116, 1560], [210, 1594], [252, 1638], [270, 1702], [338, 1918]], false), E.rimWarm, 2.8, 0.340))
    + line(railOuter, INK, 4.2);

  // Hanging lamp 15% smaller, stronger orange (#e8862f..#ffc45e) with glow around it
  const lampPivot = [748, -32];
  const lampSvg = `<g transform="rotate(${r1(swing)} ${lampPivot[0]} ${lampPivot[1]})">`
    + hangingLamp({ x: 622, y: 262, sx: 0.90, sy: 0.87, rot: 17, chainLen: 360, flick, orange: true }) + `</g>`;
  const front = wrap(`<g data-part="chair">${chairFront}</g><g data-part="lamp">${lampSvg}</g>`);

  // ---- LIGHT: Stronger orange bulb glow halo + edge-free volumetric cone + drifting golden dust motes
  const bulbGlow = radGrad(620, 298, 340, [[0, "#ffe49c", 0.64 * flick], [0.28, "#ffc45e", 0.36 * flick], [0.62, "#e8862f", 0.14 * flick], [1, "#e8862f", 0]]);
  const light = wrap(`<g transform="rotate(${r1(swing)} ${lampPivot[0]} ${lampPivot[1]})"><defs>${bulbGlow.def}</defs>`
    + fill(ell(620, 298, 340, 320), `url(#${bulbGlow.id})`)
    + softCone(620, 330, 140, 1100, 1360, "#e8862f", 0.18 * flick)
    + dustMotes(620, 380, 340, 740, t, 28, flick, 53) + `</g>`);

  const at = {
    plateL: rotPt([205, 765], rot), plateR: rotPt([955, 965], rot),
    glassL: rotPt([322, 592], rot), glassR: rotPt([885, 1168], rot),
    fork: rotPt([458, 572], rot), bread: rotPt([758, 1230], rot),
    chairL: rotPt([170, 1700], rot), chairR: rotPt([620, 640], rot),
    lamp: rotPt(rotPt([622, 262], swing, ...lampPivot), rot),
    bulb: rotPt(rotPt([620, 315], swing, ...lampPivot), rot),
    tableTop: rotPt([560, 960], rot),
  };
  return { back: wrap(back), table, plates, glasses, mid: table + plates + glasses, front, light, at };
}

// ===================== VIEW 2: "ACROSS" (Shot 7A, side view, level, plate height y=1150) =====================
function sideChair(xSeat, dir, flick) {
  const bx = xSeat - dir * 124, fx = xSeat + dir * 72, rim = mix(E.rimWarm, M.walnutL, 0.42);
  const leg = (x0, y0, x1, y1, w, col) => woodQ([[x0 - w, y0], [x0 + w, y0], [x1 + w * 0.78, y1], [x1 - w * 0.78, y1]], col, 3, Math.abs(x0), "v", 2.8);
  let s = leg(bx + dir * 24, 1190, bx + dir * 14, 1650, 12, M.walnutD) + leg(fx - dir * 16, 1195, fx - dir * 24, 1645, 11, M.walnutD);
  // Far backrest stile + inner spindles (3/4 profile depth like s3-room!)
  s += woodQ([[bx + dir * 14, 756], [bx + dir * 32, 756], [bx + dir * 36, 1188], [bx + dir * 18, 1188]], M.walnutD, 3, bx + 5, "v", 2.6);
  for (let i = 0; i < 3; i++) {
    const sx = bx - dir * 2 + dir * i * 10;
    s += woodQ([[sx - 4, 795], [sx + 4, 795], [sx + 6, 1172], [sx - 2, 1172]], mix(M.walnut, M.walnutD, 0.5), 2, sx + 40, "v", 2);
  }
  s += leg(bx, 1185, bx - dir * 16, 1690, 15, M.walnut) + leg(fx, 1190, fx + dir * 8, 1685, 14, M.walnut);
  s += woodQ([[bx - dir * 8, 1465], [fx + dir * 2, 1465], [fx + dir * 2, 1488], [bx - dir * 8, 1488]], M.walnutD, 3, bx, "u", 2.4);
  s += woodQ([[bx - dir * 22, 746], [bx + dir * 8, 746], [bx + dir * 14, 1192], [bx - dir * 16, 1192]], M.walnut, 4, bx + 9, "v", 3.2);
  s += blob(C([[bx - dir * 30, 738], [bx + dir * 38, 748], [bx + dir * 40, 800], [bx - dir * 26, 792]]), M.walnut, 3.2);
  s += woodQ([[bx - dir * 14, 1166], [fx + dir * 18, 1166], [fx + dir * 14, 1202], [bx - dir * 18, 1202]], M.walnut, 4, bx + 33, "u", 3.2);
  s += lineA(`M${r1(bx + dir * 34)} 754L${r1(bx + dir * 38)} 1164M${r1(bx + dir * 8)} 1168L${r1(fx + dir * 14)} 1168`, rim, 2.8, 0.58 * flick);
  return s;
}

function viewAcross({ t = 0, props = true } = {}) {
  const flick = lampFlick(t), sway = Math.sin(t * 2.1) * 1.4;
  // ---- BACK: Very dark beams, oxblood wall with warm glow UNDER pattern, wainscot, window+curtain right, carpet, both chairs
  const wallG = radGrad(540, 740, 620, [[0, E.lamp, 0.28 * flick], [0.45, M.wallWarm, 0.14 * flick], [1, E.void, 0]]);
  let back = fill(P([[-240, -240], [1320, -240], [1320, 2160], [-240, 2160]]), E.void)
    + `<defs>${wallG.def}</defs>`
    + fill(P([[-240, 180], [1320, 180], [1320, 1580], [-240, 1580]]), mix(M.oxbloodD, E.void, 0.58))
    + fill(P([[-240, 180], [1320, 180], [1320, 1580], [-240, 1580]]), `url(#${wallG.id})`)
    + `<g opacity="0.620">${oxbloodWall([[-240, 180], [1320, 180], [1320, 1580], [-240, 1580]], { cols: 20, rows: 13, foreshorten: 0.08, darkTop: 0.72, darkFar: 0.84, scale: 0.92, seed: 37 })}</g>`;
  back += fill(P([[-240, -240], [1320, -240], [1320, 230], [-240, 230]]), mix(M.walnutD, E.void, 0.78));
  for (let i = 0; i < 4; i++) {
    const x0 = -120 + i * 380;
    back += walnutBeam([[x0, -220], [x0 + 90, -220], [x0 + 40, 210], [x0 - 40, 210]], null, { seed: 40 + i * 9, dark: 0.78, along: "v", rimA: 0 });
  }
  back += walnutBeam([[-240, 175], [1320, 175], [1320, 240], [-240, 240]], [[-240, 240], [1320, 240], [1320, 266], [-240, 266]], { seed: 55, dark: 0.72, along: "u", rimA: 0 });
  back += woodQ([[-240, 1255], [1320, 1255], [1320, 1286], [-240, 1286]], M.walnutD, 4, 17, "u", 2.6)
    + fill(P([[-240, 1286], [1320, 1286], [1320, 1580], [-240, 1580]]), mix(M.walnutD, E.void, 0.65));

  // Window with drawn dark curtain at right edge (x: 845..1280, y: 265..1295)
  back += woodQ([[850, 285], [1220, 285], [1220, 1225], [850, 1225]], M.walnutD, 4, 63, "v", 3)
    + fill(P([[874, 312], [1195, 312], [1195, 1196], [874, 1196]]), mix(M.nightSky, M.windowT, 0.5))
    + line("M874 610L1195 610M874 900L1195 900M1035 312L1035 1196", M.walnutD, 10)
    + line("M878 314L878 1194M878 606L912 606M878 896L912 896", E.rimMoon, 2.4, 0.42);
  const cCol = mix(M.oxbloodD, E.void, 0.52), cLit = mix(M.oxblood, M.walnut, 0.35), cSh = mix(E.void, M.oxbloodD, 0.3);
  const curt = C([[908, 278], [1260, 278], [1280, 1295], [1180, 1308], [1080, 1292], [985, 1306], [916, 1292], [924, 820]]);
  back += blob(P([[838, 268], [1270, 268], [1270, 282], [838, 282]]), E.goldS, 2.4)
    + blob(curt, cCol, 3.2);
  for (let i = 0; i < 6; i++) {
    const fx = 936 + i * 54;
    back += lineA(`M${fx} 284Q${fx - 8} 780 ${fx + 6} 1294`, cSh, 22, 0.680)
      + lineA(`M${fx - 12} 288Q${fx - 20} 780 ${fx - 6} 1290`, cLit, 9, 0.34 * (1 - i * 0.12) * flick);
  }

  // Deep dark carpet floor + shadows + both chairs
  const carp = radGrad(540, 1680, 560, [[0, mix(M.carpet, M.carpetD, 0.4)], [0.5, mix(M.carpetD, E.void, 0.3)], [1, mix(M.carpetD, E.void, 0.78)]]);
  back += `<defs>${carp.def}</defs>` + fill(P([[-240, 1560], [1320, 1560], [1320, 2160], [-240, 2160]]), `url(#${carp.id})`)
    + fill(ell(540, 1690, 440, 62), E.void, 0.68)
    + sideChair(230, 1, flick) + sideChair(850, -1, flick);

  // ---- TABLE LAYER: Legs + tabletop y=1150 (150..930) + pleated taupe cloth down to 1500
  let table = woodQ([[206, 1460], [238, 1460], [232, 1712], [202, 1712]], M.walnutD, 3, 21, "v", 2.8)
    + woodQ([[842, 1460], [874, 1460], [878, 1712], [848, 1712]], M.walnutD, 3, 29, "v", 2.8)
    + woodQ([[275, 1460], [302, 1460], [298, 1650], [272, 1650]], mix(M.walnutD, E.void, 0.45), 2, 33, "v", 2.4)
    + woodQ([[778, 1460], [805, 1460], [808, 1650], [782, 1650]], mix(M.walnutD, E.void, 0.45), 2, 39, "v", 2.4);

  const hemX = [142, 220, 300, 380, 460, 540, 620, 700, 780, 860, 938];
  const hemY = [1512, 1492, 1482, 1494, 1484, 1496, 1484, 1494, 1482, 1492, 1512];
  let sc = `M${hemX[0]} ${hemY[0]}`;
  const scPts = [];
  for (let i = 0; i < hemX.length - 1; i++) {
    const mx = (hemX[i] + hemX[i + 1]) * 0.5, my = (hemY[i] + hemY[i + 1]) * 0.5 + 18;
    sc += `Q${r1(mx)} ${r1(my)} ${hemX[i + 1]} ${hemY[i + 1]}`;
    scPts.push([mx, my - 14]);
  }
  const skirtD = `${sc}L934 1150L146 1150Z`, topD = C([[146, 1150], [185, 1126], [540, 1120], [895, 1126], [934, 1150], [540, 1160]]);
  const clG = radGrad(540, 1120, 480, [[0, mix(M.linenL, E.lamp, 0.34), 0.92], [0.38, mix(M.linen, M.linenL, 0.38), 0.72], [0.74, M.linenS, 0.32], [1, M.linenS, 0]]);
  const foldDark = mix(M.linenS, INK, 0.54), foldLit = mix(M.linenL, E.lampL, 0.32);
  let pleats = "";
  for (let i = 0; i < 9; i++) {
    const px = 192 + i * 87;
    pleats += lineA(`M${px} 1158Q${px + (i - 4) * 2} 1320 ${px} 1486`, foldDark, 20, 0.360)
      + lineA(`M${px - 11} 1160L${px - 11} 1484`, foldLit, 9, 0.2 * flick)
      + lineA(`M${px} 1158L${px} 1486`, foldDark, 2, 0.420);
  }
  const aSp = sprigDef(mix(M.linenS, INK, 0.66));
  let sprigs = "";
  for (const [sx, sy] of scPts) sprigs += useSprig(aSp.id, sx, sy - 4, 0.86, 0, 0.84) + fill(ell(sx, sy + 12, 3, 3), E.void, 0.44);
  table += `<defs>${clG.def}${aSp.def}</defs>`
    + fill(skirtD, mix(M.linenS, M.carpetD, 0.38))
    + clip(skirtD, fill(skirtD, `url(#${clG.id})`) + pleats + sprigs) + line(skirtD, INK, 3.4)
    + fill(topD, mix(M.linen, E.lampL, 0.34)) + clip(topD, fill(topD, `url(#${clG.id})`)) + line(topD, INK, 3);

  const plates = props
    ? `<g transform="translate(310 1132) scale(0.92 0.52)">${plateWhole(0, 0, 100, 0)}</g>`
      + `<g transform="translate(770 1132) scale(0.92 0.52)">${plateWhole(0, 0, 100, 180)}</g>`
    : "";
  const glasses = props
    ? wineGlass(415, 1084, 64, 0) + wineGlass(665, 1084, 64, 0)
      + `<g transform="translate(540 1125) scale(0.78 0.65)">${bread(0, 0, 100, -8)}</g>`
      + `<g transform="translate(226 1140) scale(0.56 0.32)">${fork(0, 0, 100, 86)}</g>`
      + `<g transform="translate(854 1140) scale(0.56 0.32)">${fork(0, 0, 100, -86)}</g>`
    : "";

  const front = `<g transform="rotate(${r1(sway)} 540 -220)">`
    + hangingLamp({ x: 540, y: 452, sx: 0.86, sy: 1.04, rot: 0, chainLen: 560, flick }) + `</g>`;

  const bGlow = radGrad(540, 508, 260, [[0, E.lampL, 0.62 * flick], [0.35, E.lamp, 0.28 * flick], [1, E.rimWarm, 0]]);
  const light = `<g transform="rotate(${r1(sway)} 540 -220)"><defs>${bGlow.def}</defs>`
    + fill(ell(540, 508, 260, 260), `url(#${bGlow.id})`)
    + softCone(540, 535, 130, 950, 1460, E.lamp, 0.22 * flick)
    + dustMotes(540, 560, 280, 620, t, 26, flick, 79) + `</g>`;

  const at = {
    plateL: [310, 1132], plateR: [770, 1132], glassL: [415, 1084], glassR: [665, 1084],
    fork: [226, 1140], bread: [540, 1125], chairL: [230, 1180], chairR: [850, 1180],
    lamp: [540, 452], bulb: [540, 508], tableTop: [540, 1150],
  };
  return { back, table, plates, glasses, mid: table + plates + glasses, front, light, at };
}

// ===================== VIEW 3: "NEAR" (Shot 7B, soft dark warm bg for throat close-up) =====================
function viewNear({ t = 0, lamp = 0 } = {}) {
  const flick = lampFlick(t), u = clamp(lamp, 0, 1);
  const spotX = 340 + u * 260, spotY = 960;
  const lx = 930 + (u - 0.5) * 32;
  // Warm slanting light shaft (#c8783a, no white, no visible oval edge): scaled circle matches gradient radius so opacity hits 0.000 smoothly in every direction
  const shaftCx = lerp(690, 820, u), shaftCy = 900;
  const shaftId = GR.uid("ns");
  const shaftDef = `<radialGradient id="${shaftId}" gradientUnits="userSpaceOnUse" cx="0" cy="0" fx="0" fy="-220" r="1100">`
    + `<stop offset="0" stop-color="#c8783a" stop-opacity="${r3(0.48 * flick)}"/>`
    + `<stop offset="0.28" stop-color="#c8783a" stop-opacity="${r3(0.30 * flick)}"/>`
    + `<stop offset="0.56" stop-color="#9e4e22" stop-opacity="${r3(0.11 * flick)}"/>`
    + `<stop offset="0.80" stop-color="#6e3018" stop-opacity="${r3(0.025 * flick)}"/>`
    + `<stop offset="1" stop-color="#5a2414" stop-opacity="0.000"/></radialGradient>`;
  const topBloom = radGrad(lx - 40, 400, 740, [
    [0, "#c8783a", 0.48 * flick], [0.38, "#b05c28", 0.22 * flick], [0.72, "#7c3518", 0.06 * flick], [1, "#5a2414", 0],
  ]);
  const shaftEl = `<g transform="translate(${r1(shaftCx)} ${r1(shaftCy)}) rotate(32) scale(0.58 1)"><circle cx="0" cy="0" r="1100" fill="url(#${shaftId})"/></g>`;
  let back = fill(P([[-240, -240], [1320, -240], [1320, 2160], [-240, 2160]]), mix(M.oxbloodD, E.void, 0.58))
    + `<defs>${shaftDef}${topBloom.def}</defs>`
    + shaftEl
    + fill(P([[-240, -240], [1320, -240], [1320, 2160], [-240, 2160]]), `url(#${topBloom.id})`)
    + `<g opacity="0.460">${oxbloodWall([[-240, -240], [1320, -240], [1320, 2160], [-240, 2160]], { cols: 13, rows: 11, foreshorten: 0.05, darkTop: 0.35, darkFar: 0.42, scale: 1.45, seed: 67 })}</g>`
    + `<g opacity="0.300">${shaftEl}</g>`
    + fillA(P([[-240, -240], [56, -240], [56, 2160], [-240, 2160]]), mix(M.walnutD, E.void, 0.72), 0.650)
    + lineA("M56 -240L56 2160", INK, 5, 0.450)
    + hangingLamp({ x: lx, y: 270, sx: 2.05, sy: 2.0, rot: -10 + (u - 0.5) * 4, chainLen: 340, flick, big: true });

  const bGlow = radGrad(lx, 382, 420, [[0, "#e89242", 0.46 * flick], [0.38, "#c8783a", 0.22 * flick], [1, "#9e4e22", 0]]);
  const light = `<defs>${bGlow.def}</defs>` + fill(ell(lx, 382, 420, 420), `url(#${bGlow.id})`)
    + softCone(lx, 410, 120, 1220, 1780, "#c8783a", 0.14 * flick)
    + dustMotes(620, 420, 380, 1080, t, 22, flick, 97);

  const at = {
    plateL: [340, 1680], plateR: [740, 1680], glassL: [420, 1600], glassR: [680, 1600],
    fork: [300, 1700], bread: [540, 1680], chairL: [240, 1650], chairR: [840, 1650],
    lamp: [r1(lx), 270], bulb: [r1(lx), 382],
    tableTop: [540, 1720], lightSpot: [r1(spotX), spotY],
  };
  return { back, table: "", plates: "", glasses: "", mid: "", front: "", light, at };
}

export function dinner(view = "over", opts = {}) {
  const v = String(view || "over").toLowerCase();
  if (v === "across" || v === "side" || v === "7a") return viewAcross(opts);
  if (v === "near" || v === "close" || v === "throat" || v === "7b") return viewNear(opts);
  return viewOver(opts);
}
