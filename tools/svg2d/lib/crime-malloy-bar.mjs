// Malloy speakeasy (set A) + frame 0 (S01, the free drink) as FLAT layers at Sol's pixels (builder B1, 4 Dec 2026).
// Target: design/sol/malloy-2-frame0.png (941 x 1672; the render is 1080 x 1920 = x1.1477). Everything below is coded in Sol image px and
// wrapped in one scale(1.1477) group; ink widths are divided by that so they land at BUILD-PROMPTS 2 (figure 7, near props 5, inner 3, far 2).
// USAGE
//   import { b1Flat, b1Layers, resetIds } from "./crime-malloy-bar.mjs";
//   resetIds();                       // once per frame (also resets the room props' ids)
//   b1Flat(t, { push })               // svg string, t seconds, frame 0 = 0 s. push: 0..0.075 fraction (default = BUILD-PROMPTS key [[0,0],[36,.038],[84,.075]] on t)
//   b1Layers(t) -> [{ id, svg }]      // back to front: b1-wall, b1-fixtures, b1-stove, b1-table, b1-stools, b1-bar, b1-mike, b1-glass, b1-pour, b1-flakes
// Push-in = uniform scale about the focus (glass-cheek pair, Sol px (560, 985)). Motion keys are BUILD-PROMPTS 2 (stream from frame 12, eddy, chin spill,
// 48-frame breathing, bubble, riffle to frame 36). Mike's head = kit skin (mikeCh) through drawFigure, clipped to head + hat; coat/arm/cuff coded here.
// Props imported from crime-malloy-room.mjs (clock, score board, kettle, apple, cards, wedge, liniment, rat tin). No lettering anywhere.
import { n, lerp, clamp, rng, noise1, pp, ell, g, ink, shape, poly, smooth, setInk } from "./oldcel.mjs";
import * as R from "./crime-malloy-room.mjs";
import { drawFigure, stand } from "./kit.mjs";
import { mikeCh } from "./crime-malloy-mike.mjs";

export const S = 1080 / 941, FOCUS = [560, 985];
const INK = "#2B1B16", WK = 1 / S;
let UID = 0;
export const resetIds = () => { UID = 0; R.resetIds(); };
const uid = (p) => `${p}${UID++}`;
const path = (d) => "M" + d.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z";
const sh = (pts, fill, o = {}) => shape(pts, fill, { w: 7 * WK, col: INK, ...o, ...(o.w ? { w: o.w * WK } : {}) });
const ln = (pts, o = {}) => ink(pts, { col: INK, taper: 0.2, ...o, w: (o.w ?? 3) * WK });
const kf = (k, f) => { if (f <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (f <= k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], (f - k[i][0]) / (k[i + 1][0] - k[i][0])); return k[k.length - 1][1]; };
const rg = (cx, cy, rx, ry, col, st, blend = "screen") => { const id = uid("bg"); return `<radialGradient id="${id}">${st.map(([o, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${a}"/>`).join("")}</radialGradient><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})" style="mix-blend-mode:${blend}"/>`; };
const clipG = (pts, inner) => { const id = uid("bc"); return `<clipPath id="${id}"><path d="${path(smooth(pts, true))}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const prop = (fn, o, x, y, sx, sy = sx, rot = 0) => { setInk(1 / (sx * S)); const s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy})">${R[fn](o)}</g>`; setInk(1); return s; };

// ------------------------------------------------------------ back wall, rafters, window, pipe
function wall(f) {
  let s = `<rect x="-20" y="-20" width="980" height="1100" fill="#53341f"/>`;
  s += `<rect x="-20" y="-20" width="980" height="130" fill="#3b2418"/>`;
  for (const q of [[[100, 70], [195, 0], [255, 0], [330, 95], [345, 105], [250, 90]], [[455, 0], [545, 0], [455, 85], [445, 85]], [[690, 60], [800, 0], [870, 0], [745, 70]]]) s += poly(q, "#6b4630", { w: 3 * WK, col: INK, seed: q[0][0], over: 2 });
  s += poly([[95, 70], [345, 100], [345, 140], [95, 112]], "#4a2e1e", { w: 3 * WK, col: INK, seed: 5, over: 2 }) + ln(pp(98, 74, 340, 104), { col: "#8a5a38", w: 2, seed: 6 });
  const r = rng(11); for (let x = 60; x < 960; x += 44 + r() * 30) s += ln(pp(x, 110, x + r() * 4 - 2, 300, x + r() * 6 - 3, 1000), { w: 2, op: 0.55, seed: 20 + x, taper: 0.05 });
  s += `<rect x="0" y="470" width="941" height="14" fill="#3c2519"/>` + ln(pp(0, 472, 941, 478), { w: 3, seed: 7 });
  s += `<rect x="-20" y="484" width="980" height="520" fill="#46291a"/>`;
  for (let x = 20; x < 960; x += 60 + r() * 40) s += ln(pp(x, 490, x + 3, 760, x - 2, 1000), { w: 2, op: 0.5, seed: 70 + x, taper: 0.05 });
  s += `<rect x="40" y="0" width="60" height="420" fill="#4a3a32"/><rect x="82" y="0" width="18" height="420" fill="#2f2420"/>` + ln(pp(40, 0, 40, 420), { w: 4, seed: 8 }) + ln(pp(100, 0, 100, 420), { w: 4, seed: 9 });
  for (const y of [150, 300]) s += sh(pp(34, y, 106, y, 106, y + 16, 34, y + 16), "#5a463c", { w: 3, seed: y });
  // window: frame, night panes, muntins, snow on the sill, bare branch
  s += `<rect x="92" y="125" width="178" height="230" fill="#3A3F5C"/><rect x="92" y="125" width="178" height="115" fill="#30344D"/>`;
  s += ln(pp(100, 210, 135, 190, 150, 160, 162, 140), { w: 3, col: "#2b2535", seed: 3 }) + ln(pp(135, 190, 118, 168), { w: 2, col: "#2b2535", seed: 4 });
  for (const [x, y, w] of [[92, 238, 180], [92, 350, 180]]) for (let i = 0; i < 5; i++) s += sh(ell(x + 20 + i * 38, y - 6, 26, 14, 10), "#B9C9DB", { w: 2, seed: i + y, col: "#4a5370" });
  s += `<rect x="92" y="125" width="178" height="230" fill="none" stroke="${INK}" stroke-width="${6 * WK}"/><path d="M181,125V355M92,244H270" stroke="${INK}" stroke-width="${5 * WK}"/>`;
  for (let i = 0; i < 12; i++) { const fx = 100 + h(i, 1) * 160, fy = 135 + h(i, 2) * 210 + (f * 0.35 + i * 17) % 40; s += ""; void fx; void fy; }
  s += rg(430, 330, 330, 330, "#F2B45A", [[0, 0.5], [0.45, 0.26], [0.8, 0.08], [1, 0]]) + rg(430, 560, 400, 160, "#C97A34", [[0, 0.3], [1, 0]]);
  s += `<rect x="0" y="0" width="941" height="1010" fill="url(#bwv)"/>`;
  return `<defs><linearGradient id="bwv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#120a06" stop-opacity="0.55"/><stop offset="0.25" stop-color="#120a06" stop-opacity="0"/><stop offset="0.75" stop-color="#120a06" stop-opacity="0"/><stop offset="1" stop-color="#120a06" stop-opacity="0.5"/></linearGradient></defs>` + s;
}
const h = (i, j) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
// ------------------------------------------------------------ fixtures: lamp, clock, slate, shelf
function fixtures() {
  let s = "";
  s += prop("propClock", { h: 8, m: 11 }, 635, 205 + 310 * 0.1774, 0.1774);
  s += prop("propScoreBoard", {}, 799, 272, 0.2275, 0.2617);
  s += sh(pp(704, 376, 941, 372, 941, 395, 704, 392), "#6b4630", { w: 3, seed: 40 }) + sh(pp(728, 392, 744, 392, 740, 428, 728, 420), "#5a3420", { w: 3, seed: 41 });
  s += prop("propLiniment", {}, 752, 376, 0.29);
  s += sh(pp(783, 372, 780, 335, 795, 318, 800, 308, 818, 308, 822, 318, 838, 336, 840, 372), "#a07a4a", { w: 3, seed: 42 }) + sh(ell(836, 338, 12, 16, 8), "none", { w: 3, seed: 43 });
  s += ln(pp(800, 335, 820, 355), { w: 3, seed: 44, col: "#4a2f1f" }) + ln(pp(820, 335, 800, 355), { w: 3, seed: 45, col: "#4a2f1f" }) + ln(pp(810, 330, 810, 360), { w: 3, seed: 46, col: "#4a2f1f" });
  s += sh(pp(850, 372, 850, 312, 941, 308, 941, 370), "#8a6a46", { w: 3, seed: 47 }) + prop("propRatTin", {}, 896, 368, 0.4);
  // pendant lamp (cord, socket, cone, bright mouth) + light cone
  s += rg(430, 470, 250, 300, "#F2B45A", [[0, 0.16], [0.6, 0.08], [1, 0]]) + `<path d="M335,248L520,248L610,560L255,560Z" fill="#F2B45A" opacity="0.1" style="mix-blend-mode:screen"/>`;
  s += sh(pp(424, 0, 436, 0, 437, 138, 423, 138), "#6b5a48", { w: 3, seed: 48 }) + sh(pp(408, 138, 452, 138, 456, 168, 404, 168), "#3a2c24", { w: 4, seed: 49 });
  s += sh(pp(400, 168, 460, 168, 520, 244, 334, 244), "#4a3c36", { w: 5, seed: 50 }) + sh(pp(440, 168, 460, 168, 520, 244, 470, 244), "#2e2420", { w: 1, seed: 51, line: false });
  s += sh(ell(427, 240, 92, 16, 14), "#F2B45A", { w: 4, seed: 52 }) + sh(ell(427, 241, 56, 9, 12), "#FFD68A", { w: 1, seed: 53, line: false });
  return s;
}
// ------------------------------------------------------------ stove + kettle
function stove(f) {
  let s = sh(pp(22, 520, 162, 520, 176, 560, 178, 640, 160, 690, 176, 722, 150, 752, 40, 752, 14, 722, 28, 690, 8, 640, 10, 560), "#4a3d38", { w: 5, seed: 60 });
  s += clipG(pp(22, 520, 162, 520, 176, 560, 178, 640, 160, 690, 176, 722, 150, 752, 40, 752, 14, 722, 28, 690, 8, 640, 10, 560), `<rect x="110" y="500" width="100" height="270" fill="#2e2622"/>`);
  s += sh(pp(10, 500, 172, 500, 172, 522, 10, 524), "#5a4a42", { w: 4, seed: 61 }) + sh(pp(14, 700, 176, 700, 180, 722, 10, 722), "#3a2f2a", { w: 4, seed: 62 });
  s += sh(pp(88, 574, 168, 574, 168, 650, 88, 650), "#2a201c", { w: 4, seed: 63 });
  const br = 1 + 0.08 * Math.sin(f * 0.3) + 0.04 * (noise1(5, 8)(f / 40) - 0.5);
  for (let i = 0; i < 4; i++) s += sh(pp(98 + i * 19, 586, 108 + i * 19, 586, 108 + i * 19, 640, 98 + i * 19, 640), i % 2 ? "#F2A33A" : "#F5B04A", { w: 2.5, seed: 64 + i, col: "#7a3a14" });
  s += rg(128, 612, 110, 100, "#E06A2A", [[0, 0.5 * br], [0.5, 0.25 * br], [1, 0]]);
  s += prop("propKettle", { t: f / 30 }, 24, 505, 0.46);
  return s;
}
// ------------------------------------------------------------ the card table + three watchers (coded, lighter ink)
function table(f) {
  let s = sh(pp(262, 556, 636, 556, 640, 574, 440, 590, 262, 574), "#4a2f20", { w: 3, seed: 80 });
  s += ln(pp(300, 580, 296, 760), { w: 3, seed: 81 }) + ln(pp(580, 580, 590, 760), { w: 3, seed: 82 });
  s += sh(ell(448, 553, 192, 20, 24), "#8a5a38", { w: 4, seed: 83 }) + sh(ell(448, 552, 150, 13, 20), "#425347", { w: 2, seed: 84, col: "#2c3a30" });
  s += rg(448, 552, 200, 30, "#F2B45A", [[0, 0.4], [1, 0]]);
  const wc = (x, y, skin, cap, capS, coat, coatS, extra) => {
    let q = sh(pp(x - 78, 590, x - 70, 480, x - 30, 438, x + 30, 438, x + 74, 480, x + 80, 590), coat, { w: 3, seed: x, col: "#3a2418" });
    q += clipG(pp(x - 78, 590, x - 70, 480, x - 30, 438, x + 30, 438, x + 74, 480, x + 80, 590), `<rect x="${x + 25}" y="430" width="90" height="170" fill="${coatS}"/>`);
    q += sh(ell(x, y, 46, 50, 16), skin, { w: 3, seed: x + 1, col: "#3a2418" });
    q += sh(pp(x - 52, y - 20, x - 40, y - 52, x, y - 60, x + 44, y - 50, x + 56, y - 24, x + 30, y - 30, x - 30, y - 28), cap, { w: 3, seed: x + 2, col: "#3a2418" });
    for (const ex of [-17, 17]) q += ln(pp(x + ex - 12, y - 2, x + ex, y + 6, x + ex + 12, y - 2), { w: 2.5, seed: x + ex + 9 }) + sh(ell(x + ex, y + 10, 6, 4, 6), "#38261F", { w: 1, line: false });
    return q + extra;
  };
  s += wc(283, 405, "#E8967C", "#8a6a48", "", "#6b4a34", "#4a3224", sh(pp(246, 392, 268, 380, 268, 440, 244, 436), "#AC4B2D", { w: 2.5, seed: 90 }) + sh(pp(226, 448, 300, 448, 296, 486, 232, 484), "#D99A3A", { w: 3, seed: 91 }));
  s += wc(440, 395, "#DCC6AD", "#2a2220", "", "#5a6078", "#3f4458", sh(pp(366, 336, 495, 336, 485, 356, 372, 356), "#2a2220", { w: 3, seed: 92 }) + sh(pp(405, 300, 458, 300, 460, 340, 402, 340), "#2a2220", { w: 3, seed: 93 }) + sh(pp(408, 408, 440, 398, 472, 408, 470, 432, 440, 426, 410, 432), "#E8E4DA", { w: 2.5, seed: 94 }));
  s += wc(585, 420, "#E78772", "#66593C", "", "#7a5a40", "#523a28", sh(ell(574, 424, 17, 14, 8), "#CA503F", { w: 2.5, seed: 95 }));
  const sw = f < 36 ? kf([[0, 0], [9, 9], [17, -3], [26, 7], [35, 2], [36, 0]], f) : 0;
  s += prop("propCards", { n: 4, spread: 7 }, 322, 530, 0.5, 0.5, 0) + prop("propCards", { n: 4, spread: 7 }, 446, 526, 0.5, 0.5, sw) + prop("propCards", { n: 4, spread: 7 }, 538, 526, 0.5, 0.5, 0);
  for (const x of [305, 340, 430, 466, 520, 556]) s += sh(ell(x, 534, 14, 11, 8), "#E78772", { w: 2.5, seed: x, col: "#3a2418" });
  s += prop("propApple", {}, 586, 548, 0.5);
  return s;
}
function stools() {
  let s = ""; const leg = (a, b, c, d, sd) => ln(pp(a, b, c, d), { w: 5, seed: sd, col: "#2b1b16" });
  const stool = (cx, y0, w, d, hgt, sd) => { let q = ""; for (const dx of [-0.38, 0.38]) q += sh(pp(cx + dx * w - 6, y0 + 12, cx + dx * w * 1.15 - 5, y0 + hgt, cx + dx * w * 1.15 + 5, y0 + hgt, cx + dx * w + 6, y0 + 12), "#7a4a2a", { w: 4, seed: sd + dx * 3 });
    q += sh(pp(cx - w * 0.5, y0 + hgt * 0.66, cx + w * 0.5, y0 + hgt * 0.66, cx + w * 0.5, y0 + hgt * 0.66 + 9, cx - w * 0.5, y0 + hgt * 0.66 + 9), "#7a4a2a", { w: 3, seed: sd + 9 });
    return q + sh(ell(cx, y0, w * 0.5, d, 20), "#8a5a38", { w: 4, seed: sd }) + sh(ell(cx, y0 + 4, w * 0.42, d * 0.7, 16), "#6b4228", { w: 1, line: false }); };
  s += stool(552, 612, 108, 14, 150, 100) + stool(848, 782, 150, 16, 186, 110);
  s += `<path d="M740,1000 Q500,940 150,1010" fill="none" stroke="none"/>`;
  s += prop("propWedge", {}, 872, 968, 0.97) + sh(pp(552, 756, 595, 756, 575, 738), "#C9A878", { w: 2, seed: 120 });
  s += rg(848, 785, 100, 40, "#F2B45A", [[0, 0.1], [1, 0]]);
  return s;
}
// ------------------------------------------------------------ the bar top (near lip), grain + seams, glass rings, shadows
function bar() {
  const VP = [450, 950]; let s = "";
  const top = pp(-20, 1042, 300, 1034, 620, 1030, 960, 998, 960, 1700, -20, 1700);
  s += `<path d="${path(top)}" fill="#66402a"/>`;
  const bx = [-560, -170, 110, 305, 560, 860, 1250, 1700], X = (b, y) => VP[0] + (b - VP[0]) * (y - VP[1]) / (1672 - VP[1]);
  for (let i = 0; i < bx.length - 1; i++) s += `<path d="${path([[X(bx[i], 1000), 1000], [X(bx[i + 1], 1000), 1000], [bx[i + 1], 1672], [bx[i], 1672]])}" fill="${["#6a432c", "#623d28", "#6e462e", "#5e3b26"][i % 4]}" opacity="0.85"/>`;
  for (const b of bx.slice(1, -1)) s += ln(pp(X(b, 1030), 1030, (X(b, 1030) + b) / 2, 1350, b, 1672), { w: 3, seed: b, taper: 0.1 });
  const r = rng(7); for (let i = 0; i < 12; i++) { const y = 1100 + r() * 520, x = 60 + r() * 820; s += ln(pp(x, y, x + 30 + r() * 40, y - 10 - r() * 14), { w: 2.5, seed: 200 + i, taper: 0.5, op: 0.8 }); }
  s += ln(pp(-20, 1042, 300, 1034, 620, 1030, 960, 998), { w: 5, seed: 130 }) + ln(pp(-20, 1050, 300, 1043, 620, 1040, 960, 1008), { w: 2, col: "#a8744a", seed: 131, op: 0.6 });
  s += rg(470, 1160, 520, 190, "#F2B45A", [[0, 0.26], [0.5, 0.13], [1, 0]]);
  s += `<linearGradient id="bbv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#150d08" stop-opacity="0"/><stop offset="1" stop-color="#150d08" stop-opacity="0.62"/></linearGradient><rect x="-20" y="1040" width="980" height="640" fill="url(#bbv)"/>`;
  s += `<linearGradient id="bbr" x1="0" y1="0" x2="1" y2="0"><stop offset="0.6" stop-color="#150d08" stop-opacity="0"/><stop offset="1" stop-color="#150d08" stop-opacity="0.55"/></linearGradient><rect x="-20" y="1040" width="980" height="640" fill="url(#bbr)"/>`;
  for (const [x, y, rx, o] of [[360, 1075, 62, 0.4], [700, 1062, 46, 0.3], [460, 1090, 70, 0.3]]) s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="none" stroke="#2b1b16" stroke-width="2" opacity="${o}"/>`;
  return s;
}
// ------------------------------------------------------------ Mike: coat, arm + cuff, mitten under the chin, kit head + hat
function mike(f) {
  let s = ""; const br = kf([[0, 0], [12, 1], [24, -1], [36, -2], [48, 0]], f % 48);
  const coat = pp(-20, 1050, -20, 930, 30, 900, 110, 862, 175, 850, 215, 884, 250, 930, 272, 980, 270, 1040);
  s += sh(coat, "#754C31", { w: 7, seed: 140 }) + clipG(coat, `<path d="${path(pp(-20, 1050, -20, 990, 70, 1000, 140, 1048))}" fill="#543423"/><path d="${path(pp(110, 862, 175, 850, 215, 884, 120, 960, 60, 940))}" fill="#8a5a3c" opacity="0.5"/>`);
  s += ln(pp(30, 1000, 90, 960, 170, 935), { w: 3, seed: 141 }) + sh(pp(70, 930, 118, 918, 124, 966, 80, 980), "#90806C", { w: 3, seed: 142 });
  s += sh(pp(268, 925, 286, 938, 264, 952, 284, 968, 252, 988, 270, 1002, 238, 1022, 252, 1036, 206, 1048, 214, 1000, 244, 950), "#F0DDC1", { w: 4, seed: 143 }) + ln(pp(206, 1048, 268, 925), { w: 3, seed: 144 });
  s += sh(pp(250, 968, 290, 950, 340, 950, 366, 976, 362, 1020, 330, 1042, 270, 1042, 244, 1030), "#E78772", { w: 7, seed: 145 }) + clipG(pp(250, 968, 290, 950, 340, 950, 366, 976, 362, 1020, 330, 1042, 270, 1042, 244, 1030), `<path d="${path(pp(250, 1010, 366, 1000, 366, 1050, 244, 1050))}" fill="#BD6057"/>`);
  const ch = mikeCh("A"), pose = { ...stand(0.4, { contra: 0 }, ch.prop), expr: { s: "sleep", bar: true, a: 0.5, bubble: 0 } };
  const hx = 372, hy = 872 + br * 0.4;
  const fig = drawFigure(ch, pose, { x: hx, y: hy + 2.95 * 285, k: 285, yaw: 8, owner: "b1m" }), id = uid("bm");
  s += `<clipPath id="${id}"><path d="${path(pp(hx - 300, hy - 340, hx + 300, hy - 340, hx + 300, 1036, 500, 1032, hx - 300, 1040))}"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(-22 ${hx} ${hy})">${fig}</g></g>`;
  s += `<g style="mix-blend-mode:multiply" opacity="0.55"><ellipse cx="420" cy="1034" rx="250" ry="14" fill="#1a0f0a"/></g>`;
  const bs = kf([[0, 0], [8, 0.2], [24, 1], [34, 0.85], [39, 0], [48, 0]], f % 48);
  if (bs > 0.02) s += sh(ell(511 + 4 * bs, 828, 26 * bs, 26 * bs, 14), "#F4E3C9", { w: 4, seed: 150 }) + `<ellipse cx="${n(503 + 4 * bs)}" cy="${n(820)}" rx="${n(7 * bs)}" ry="${n(5 * bs)}" fill="#fff8e8"/>`;
  return s;
}
// ------------------------------------------------------------ glass (rear rim / liquid / eddy / front rim), contact shadow, chin spill
function glass(f) {
  let s = ""; const gx = 597, top = 880, bot = 1040, wt = 63, wb = 52, ev = clamp(kf([[12, 0], [15, 0], [20, 1], [84, 1]], f)), ang = kf([[20, 0], [44, 155], [68, 330], [84, 450]], f) * Math.PI / 180;
  s += `<ellipse cx="${gx - 10}" cy="1042" rx="95" ry="9" fill="#150d08" opacity="0.55"/>` + `<g opacity="${n(kf([[0, 0], [15, 0], [20, 0.7], [84, 0.7]], f))}"><ellipse cx="478" cy="1038" rx="52" ry="9" fill="#B9EA7F" opacity="0.8"/>${rg(488, 985, 38, 54, "#8FE05A", [[0, 0.55], [1, 0]])}</g>`;
  s += rg(gx, 960, 130, 120, "#FFC66E", [[0, 0.3], [1, 0]]);
  const body = pp(gx - wt, top, gx + wt, top, gx + wb, bot, gx - wb, bot), id = uid("bgl");
  s += sh(ell(gx, top, wt, 11, 20), "#8c4a14", { w: 3, seed: 160, col: "#FFE0A6" });
  s += `<path d="${path(body)}" fill="#E6CFA0" opacity="0.2"/><clipPath id="${id}"><path d="${path(body)}"/></clipPath><g clip-path="url(#${id})"><rect x="${gx - 80}" y="940" width="160" height="120" fill="#BA651F"/><rect x="${gx - 80}" y="940" width="160" height="8" fill="#F4B053"/><rect x="${gx - 80}" y="1020" width="160" height="30" fill="#F4B053" opacity="0.8"/>`;
  if (ev > 0) { const pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18, y = 948 + u * 70; pts.push([gx + (-6 + 26 * Math.sin(ang + u * 5.5)) * (1 - 0.35 * u), y]); } s += `<path d="${path(pts).replace("Z", "")}" fill="none" stroke="${INK}" stroke-width="${15 * WK}" stroke-linecap="round" opacity="${ev}"/><path d="${path(pts).replace("Z", "")}" fill="none" stroke="#8FE05A" stroke-width="${10 * WK}" stroke-linecap="round" opacity="${ev}"/>`; }
  s += `</g>` + ink(pp(gx - wt, top, gx - wb, bot, gx + wb, bot, gx + wt, top), { w: 5 * WK, col: INK, seed: 161, taper: 0.1 }) + ink(ell(gx, bot - 2, wb, 8, 14), { w: 5 * WK, col: INK, closed: true, raw: true, seed: 162 });
  s += ink(ell(gx, top, wt, 11, 20), { w: 5 * WK, col: INK, closed: true, raw: true, seed: 163 }) + `<path d="${path(smooth(ell(gx, top, wt - 6, 8, 18), true)).replace("Z", "")}" fill="none" stroke="#FFE0A6" stroke-width="${5 * WK}"/>`;
  s += `<path d="M${gx + 34},${top + 24}L${gx + 26},${bot - 26}" stroke="#FFF3D0" stroke-width="${6 * WK}" stroke-linecap="round" opacity="0.85"/>`;
  return s;
}
// ------------------------------------------------------------ Tony's arm + can + the green stream
function pour(f) {
  let s = ""; const L = kf([[0, 0], [11, 0], [12, 0.15], [15, 1], [84, 1]], f);
  const arm = pp(941, 400, 941, 640, 880, 660, 790, 590, 760, 570, 782, 548, 860, 505, 905, 470);
  s += sh(pp(800, 520, 880, 440, 941, 395, 941, 520, 880, 600, 830, 585), "#F0E6CF", { w: 7, seed: 170 }) + sh(pp(805, 478, 830, 452, 880, 430, 856, 470, 830, 500), "#F0E6CF", { w: 4, seed: 171 });
  s += sh(pp(740, 600, 800, 515, 880, 510, 941, 545, 941, 640, 880, 650, 790, 650), "#E78772", { w: 7, seed: 172 }) + clipG(pp(740, 600, 800, 515, 880, 510, 941, 545, 941, 640, 880, 650, 790, 650), `<path d="${path(pp(760, 640, 941, 600, 941, 700, 760, 700))}" fill="#BD6057"/>`);
  for (let i = 0; i < 14; i++) s += ln(pp(800 + (i * 37) % 120, 560 + (i * 23) % 70, 806 + (i * 37) % 120, 572 + (i * 23) % 70), { w: 2, seed: 180 + i, taper: 0.4 });
  s += prop("propAntifreezeCan", {}, 836, 803, 0.62, 0.62, -105);
  s += sh(pp(704, 596, 724, 568, 780, 568, 836, 612, 848, 660, 820, 722, 778, 726, 750, 700, 716, 660), "#E78772", { w: 7, seed: 173 }) + sh(pp(716, 660, 750, 700, 778, 726, 740, 708, 712, 676), "#BD6057", { w: 1, line: false });
  if (L > 0) { const P = []; for (let i = 0; i <= 20; i++) { const u = i / 20; P.push([lerp(643, 611, Math.min(1, u * 1.6)), lerp(790, 965, u)]); }
    const sp = path(P).replace("Z", ""); s += `<path d="${sp}" pathLength="1" fill="none" stroke="${INK}" stroke-width="${13 * WK}" stroke-linecap="round" stroke-dasharray="${n(L)} 2"/><path d="${sp}" pathLength="1" fill="none" stroke="#8FE05A" stroke-width="${9 * WK}" stroke-linecap="round" stroke-dasharray="${n(L)} 2"/><path d="${sp}" pathLength="1" fill="none" stroke="#B9EA7F" stroke-width="${3 * WK}" stroke-linecap="round" stroke-dasharray="${n(L)} 2" transform="translate(-2 0)"/>`; }
  return s;
}
function flakes(f) { let s = ""; for (let i = 0; i < 12; i++) { const x = 104 + (i % 4) * 44 + h(i, 3) * 20, y = 136 + ((f * 0.45 + i * 41) % 215); s += `<circle cx="${n(x + Math.sin(f / 20 + i) * 3)}" cy="${n(y)}" r="${n(2.5 + h(i, 5) * 2)}" fill="#D8E0EE" opacity="0.9"/>`; } return s; }
export function b1Layers(t) {
  const f = Math.round(t * 30);
  return [["wall", wall(f)], ["fixtures", fixtures()], ["stove", stove(f)], ["flakes", flakes(f)], ["table", table(f)], ["stools", stools()], ["bar", bar()], ["mike", mike(f)], ["glass", glass(f)], ["pour", pour(f)]].map(([id, svg]) => ({ id: "b1-" + id, svg }));
}
export function b1Flat(t, o = {}) {
  const push = o.push ?? kf([[0, 0], [36, 0.038], [84, 0.075]], Math.round(t * 30)), k = 1 / (1 - push);
  const body = b1Layers(t).map((l) => `<g id="${l.id}">${l.svg}</g>`).join("");
  return `<g transform="scale(${S})"><g transform="translate(${FOCUS[0]} ${FOCUS[1]}) scale(${n(k * 1000) / 1000}) translate(${-FOCUS[0]} ${-FOCUS[1]})">${body}</g></g>`;
}
