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
  // window (Sol px 90-270 x 118-358): night panes, muntin cross, bare branch with snow, snow mounds on every pane floor
  s += sh(pp(86, 114, 276, 114, 276, 362, 86, 362), "#33211A", { w: 3, seed: 3 });
  s += `<rect x="93" y="125" width="172" height="228" fill="#3A3F5C"/><rect x="93" y="125" width="172" height="115" fill="#3D4163"/>`;
  s += ln(pp(100, 218, 112, 197, 127, 178, 144, 152, 157, 134, 166, 126), { w: 7, col: "#3a2a30", seed: 4, taper: 0.1 }) + ln(pp(120, 186, 140, 178, 152, 178, 170, 166), { w: 4, col: "#3a2a30", seed: 5 }) + ln(pp(182, 150, 196, 156, 214, 164), { w: 3, col: "#3a2a30", seed: 6 }) + ln(pp(146, 160, 178, 140), { w: 3, col: "#3a2a30", seed: 7 });
  for (const [ex, ey, rx, ry] of [[133, 160, 12, 7], [150, 148, 14, 6], [105, 208, 6, 9]]) s += `<ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}" fill="#C9C0CF"/>`;
  for (const [x0, x1, yb] of [[93, 168, 248], [182, 265, 248], [93, 168, 350], [182, 265, 350]]) { s += `<rect x="${x0}" y="${yb - 2}" width="${x1 - x0}" height="${yb < 300 ? 8 : 5}" fill="#C4BBC9"/>`; for (let x = x0 + 12; x < x1 - 6; x += 20) s += `<ellipse cx="${x}" cy="${yb - 4 - (x % 3) * 2}" rx="14" ry="${9 + (x % 4)}" fill="#C4BBC9"/>`; }
  s += `<rect x="93" y="125" width="172" height="228" fill="none" stroke="${INK}" stroke-width="${6 * WK}"/><path d="M175,125V353M93,258H265" stroke="${INK}" stroke-width="${10 * WK}"/><path d="M175,125V353M93,258H265" stroke="#4a2f22" stroke-width="${5 * WK}"/>`;
  s += rg(430, 330, 330, 330, "#F2B45A", [[0, 0.5], [0.45, 0.26], [0.8, 0.08], [1, 0]]) + rg(430, 560, 400, 160, "#C97A34", [[0, 0.3], [1, 0]]);
  s += `<rect x="0" y="0" width="941" height="1010" fill="url(#bwv)"/>`;
  return `<defs><linearGradient id="bwv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#120a06" stop-opacity="0.55"/><stop offset="0.25" stop-color="#120a06" stop-opacity="0"/><stop offset="0.75" stop-color="#120a06" stop-opacity="0"/><stop offset="1" stop-color="#120a06" stop-opacity="0.5"/></linearGradient></defs>` + s;
}
const h = (i, j) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
// ------------------------------------------------------------ fixtures: lamp, clock, slate, shelf
function fixtures() {
  let s = "";
  s += prop("propClock", { h: 8, m: 11 }, 635, 205 + 310 * 0.1774, 0.1774);
  // tally slate (Sol 707-893 x 113-275): wood frame with bevels, dark board, 2 groups of 5 on row 1 and 1 group of 4+slash on row 2
  s += sh(pp(706, 124, 890, 114, 898, 268, 707, 276), "#8F6040", { w: 4, seed: 190 }) + sh(pp(720, 138, 879, 128, 879, 257, 720, 258), "#3B2B27", { w: 3, seed: 191, col: "#2B1B16" });
  s += `<path d="M706,124L720,138L720,258L707,276Z" fill="#A56F48"/><path d="M890,114L898,268L879,257L879,128Z" fill="#6E4630"/><path d="M707,276L720,258L879,257L898,268Z" fill="#7a4e32"/>`;
  s += ln(pp(706, 124, 890, 114), { w: 3, seed: 192 }) + ln(pp(898, 268, 707, 276), { w: 3, seed: 193 }) + sh(pp(855, 272, 872, 272, 872, 300, 855, 300), "#4a2f22", { w: 2, seed: 194, line: false });
  const tally = (x0, y0, k, sl) => { let q = ""; for (let i = 0; i < k; i++) q += ln(pp(x0 + i * 9.5, y0, x0 + i * 9.5 + 0.5, y0 + 33), { w: 4.2, col: "#D9A07A", seed: 195 + x0 + i, taper: 0.15 }); return q + (sl ? ln(pp(x0 - 8, y0 + 27, x0 + 38, y0 - 3), { w: 3.6, col: "#D9A07A", seed: 199 + x0, taper: 0.15 }) : ""); };
  s += tally(745, 154, 4, true) + tally(814, 152, 4, true) + tally(746, 206, 4, true);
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
// ------------------------------------------------------------ the card table + three watchers (Sol px; lighter ink 3 so they sit behind Mike)
const SK = "#3a2418";
const mit = (cx, cy, r, sd) => sh(ell(cx, cy, r * 1.08, r, 10), "#E78772", { w: 2.5, seed: sd, col: SK }) + sh(ell(cx - r * 0.55, cy - r * 0.55, r * 0.5, r * 0.42, 8), "#E78772", { w: 2, seed: sd + 1, col: SK });
const fan = (cx, cy, rot, k, sd) => { let q = `<g transform="translate(${cx} ${cy}) rotate(${n(rot)})">`; for (let i = 0; i < k; i++) { const a = (i - (k - 1) / 2) * 13; q += `<g transform="rotate(${a} 0 30)">` + sh(pp(-12, -12, 12, -12, 12, 30, -12, 30), "#E8D3A8", { w: 2, seed: sd + i, col: SK }) + `<rect x="-8" y="-8" width="16" height="34" fill="#7a4326"/><path d="M-8,-8L8,26M8,-8L-8,26" stroke="#B9824F" stroke-width="1.4"/></g>`; } return q + "</g>"; };
const eye = (x, y, rx, sd, dir = 0) => sh(ell(x, y + 1, rx, rx * 0.55, 8), "#F4E3C9", { w: 1.5, seed: sd, col: SK }) + `<circle cx="${x + dir}" cy="${y + 2 + dir * 0.7}" r="${rx * 0.38}" fill="#2a1a14"/>` + ln(pp(x - rx - 2, y - 2, x, y - rx * 0.62, x + rx + 2, y - 1), { w: 3.4, seed: sd + 1, taper: 0.1 }) + sh(pp(x - rx - 1, y - 5, x, y - 1, x + rx + 1, y - 5, x, y - 7 - rx * 0.4), "#D87762", { w: 0.1, line: false });
function table(f) {
  const sw = f < 36 ? kf([[0, 0], [9, 9], [17, -3], [26, 7], [35, 2], [36, 0]], f) : 0, hold = f >= 36 ? 2 : 4;
  let s = "";
  // bodies (behind the table top)
  const bodyL = pp(205, 566, 208, 506, 238, 462, 292, 452, 326, 486, 338, 566);
  s += sh(bodyL, "#6b4a34", { w: 3, seed: 300, col: SK }) + clipG(bodyL, `<rect x="292" y="440" width="60" height="140" fill="#4a3224"/>`);
  s += sh(pp(232, 444, 262, 466, 298, 455, 312, 476, 292, 506, 250, 510, 232, 482), "#D99A3A", { w: 2.5, seed: 301, col: SK });
  const bodyM = pp(362, 566, 368, 498, 402, 454, 456, 454, 490, 496, 498, 566);
  s += sh(bodyM, "#5a6078", { w: 3, seed: 302, col: SK }) + clipG(bodyM, `<rect x="440" y="440" width="70" height="140" fill="#3f4458"/>`) + sh(pp(408, 450, 428, 480, 448, 450, 440, 446, 428, 456, 416, 446), "#E8E4DA", { w: 2, seed: 303, col: SK }) + ln(pp(408, 452, 424, 520), { w: 2.5, seed: 304, col: "#2e3246" }) + ln(pp(450, 452, 432, 520), { w: 2.5, seed: 305, col: "#2e3246" });
  const bodyR = pp(498, 566, 510, 510, 556, 474, 622, 430, 684, 440, 704, 496, 704, 566);
  s += sh(bodyR, "#7a5a40", { w: 3, seed: 306, col: SK }) + clipG(bodyR, `<rect x="600" y="420" width="120" height="160" fill="#523a28"/>`);
  // left watcher: red hair, flat cap, freckles
  s += sh(pp(226, 402, 246, 392, 252, 432, 240, 444, 228, 428), "#AC4B2D", { w: 2.5, seed: 310, col: SK }) + sh(pp(308, 402, 322, 404, 321, 432, 310, 428), "#AC4B2D", { w: 2.5, seed: 311, col: SK });
  s += sh(ell(280, 416, 35, 40, 16), "#E8967C", { w: 3, seed: 312, col: SK }) + eye(270, 414, 10, 320, hold - 2) + eye(298, 414, 10, 322, hold - 2) + sh(ell(292, 432, 8, 9, 8), "#E0735A", { w: 2, seed: 324, col: SK }) + ln(pp(268, 455, 281, 450, 296, 455), { w: 3, seed: 325 });
  for (const [px, py] of [[260, 428], [266, 436], [301, 432], [307, 424], [256, 421]]) s += `<circle cx="${px}" cy="${py}" r="1.5" fill="#AC4B2D"/>`;
  s += sh(pp(222, 392, 232, 366, 275, 349, 330, 354, 348, 382, 322, 396, 284, 388, 248, 396), "#8a6a48", { w: 3, seed: 313, col: SK }) + sh(pp(222, 392, 248, 396, 284, 388, 322, 396, 340, 388, 336, 376), "#6b5238", { w: 1, seed: 314, line: false }) + `<circle cx="273" cy="349" r="3.5" fill="#6b5238"/>`;
  // middle watcher: tall black hat, white moustache, long nose
  s += sh(ell(428, 400, 27, 40, 16), "#D9A58E", { w: 3, seed: 330, col: SK }) + sh(pp(416, 436, 440, 436, 442, 452, 416, 452), "#D9A58E", { w: 2, seed: 331, col: SK });
  s += eye(417, 382, 8, 332, hold - 2) + eye(441, 382, 8, 334, hold - 2) + ln(pp(406, 371, 417, 372, 426, 376), { w: 4, col: "#C9C2B8", seed: 336 }) + ln(pp(436, 376, 446, 372, 456, 370), { w: 4, col: "#C9C2B8", seed: 337 });
  s += ln(pp(430, 384, 428, 400, 424, 410, 434, 412), { w: 3, seed: 338, col: "#8a5a48" });
  s += sh(pp(408, 438, 412, 424, 428, 414, 446, 420, 464, 434, 462, 441, 446, 432, 428, 437, 412, 445), "#EFEADF", { w: 2.5, seed: 339, col: SK });
  s += sh(pp(374, 347, 402, 340, 456, 340, 484, 348, 456, 360, 400, 360), "#2e231d", { w: 3, seed: 340, col: SK }) + sh(pp(402, 342, 406, 294, 428, 288, 452, 295, 456, 342), "#3e2c24", { w: 3, seed: 341, col: SK }) + sh(pp(403, 340, 404, 326, 455, 326, 456, 340), "#6b5a48", { w: 1, seed: 342, line: false });
  // right watcher: flat cap, round face, big nose, apple
  s += sh(ell(626, 419, 10, 12, 8), "#E78772", { w: 2.5, seed: 350, col: SK }) + sh(ell(573, 435, 47, 38, 16), "#E78772", { w: 3, seed: 351, col: SK }) + sh(ell(547, 449, 14, 9, 8), "#F0937E", { w: 0.1, seed: 352, line: false }) + sh(ell(598, 446, 16, 10, 8), "#D8715E", { w: 0.1, line: false });
  s += eye(550, 430, 11, 353, hold - 2) + eye(584, 433, 11, 355, hold - 2) + sh(ell(562, 446, 12, 10, 10), "#CA503F", { w: 2.5, seed: 357, col: SK }) + ln(pp(566, 462, 578, 458, 590, 462), { w: 3, seed: 358 });
  s += sh(pp(512, 408, 522, 386, 560, 369, 612, 371, 638, 391, 628, 410, 586, 402, 546, 412), "#55503f", { w: 3, seed: 359, col: SK }) + sh(pp(512, 408, 546, 412, 586, 402, 628, 410, 622, 398), "#3f3b30", { w: 1, seed: 360, line: false }) + `<circle cx="600" cy="369" r="3.5" fill="#3f3b30"/>`;
  // table top + apron
  s += sh(pp(257, 548, 262, 568, 445, 582, 628, 568, 634, 548), "#5a3420", { w: 3, seed: 80 });
  s += sh(ell(445, 547, 190, 17, 28), "#7d4f30", { w: 3, seed: 83, col: SK }) + sh(ell(445, 546, 160, 11, 24), "#6e4429", { w: 1, seed: 84, line: false });
  s += rg(448, 548, 200, 26, "#F2B45A", [[0, 0.22], [1, 0]]);
  s += ln(pp(300, 576, 296, 760), { w: 3, seed: 81 }) + ln(pp(588, 576, 596, 760), { w: 3, seed: 82 });
  // cards in mitten hands (two flat backs on the felt-side edge of the top)
  s += fan(320, 464, -6, 4, 370) + mit(303, 514, 16, 371) + mit(337, 514, 16, 373);
  s += fan(448, 460, sw, 5, 380) + mit(426, 508, 16, 381) + mit(461, 507, 16, 383);
  s += fan(541, 472, -4, 4, 390) + mit(528, 516, 16, 391) + mit(557, 510, 13, 393);
  s += sh(pp(350, 541, 372, 536, 380, 548, 357, 553), "#7a4326", { w: 2, seed: 395, col: SK }) + sh(pp(500, 543, 522, 538, 530, 550, 507, 555), "#7a4326", { w: 2, seed: 396, col: SK });
  // apple (Sol: x 560-605, y 500-543)
  s += sh(ell(582, 523, 22, 21, 14), "#BA4835", { w: 2.5, seed: 397, col: SK }) + `<ellipse cx="575" cy="516" rx="6" ry="4" fill="#E9806A" opacity="0.8"/>` + sh(pp(586, 503, 594, 494, 606, 492, 598, 502), "#5a8a3a", { w: 2, seed: 398, col: SK }) + ln(pp(584, 505, 586, 497), { w: 2.5, seed: 399 });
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
  [[165, 1132, 40, -10], [372, 1128, 34, -8], [676, 1098, 40, 16], [700, 1122, 22, 12], [655, 1238, 26, 30], [140, 1250, 36, -12], [362, 1346, 26, -20], [560, 1180, 30, -6], [810, 1210, 34, 10], [250, 1500, 40, -14], [520, 1470, 36, -8], [760, 1560, 30, 14]].forEach(([x, y, dx, dy], i) => { s += ln(pp(x, y, x + dx * 0.5, y + dy * 0.45, x + dx, y + dy), { w: 2.8, seed: 200 + i, taper: 0.5, op: 0.85 }); });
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
  // coat (Sol): shoulder mass rising to the hat brim, forearm laid along the bar under the cheek, jagged white cuff, mitten
  const back = pp(-20, 1046, -20, 884, 40, 832, 110, 790, 190, 768, 262, 784, 318, 826, 290, 884, 250, 930, 262, 1046);
  s += sh(back, "#6E452C", { w: 7, seed: 140 }) + clipG(back, `<path d="${path(pp(-20, 1046, -20, 990, 90, 960, 180, 980, 250, 1046))}" fill="#4f301f"/><path d="${path(pp(60, 800, 190, 768, 262, 784, 160, 880, 80, 860))}" fill="#8a5a3c" opacity="0.5"/>`);
  const arm = pp(-20, 1046, -20, 990, 22, 940, 86, 906, 160, 896, 232, 916, 266, 948, 262, 1040);
  s += sh(arm, "#7C5034", { w: 6, seed: 141 }) + clipG(arm, `<path d="${path(pp(-20, 1046, -20, 1010, 120, 1000, 262, 1046))}" fill="#5c3a26"/><path d="${path(pp(70, 912, 160, 898, 232, 916, 130, 950))}" fill="#94643f" opacity="0.6"/>`) + ln(pp(20, 1000, 90, 962, 170, 940), { w: 3, seed: 142 });
  let cuffHand = "";
  cuffHand += sh(pp(268, 925, 286, 938, 264, 952, 284, 968, 252, 988, 270, 1002, 238, 1022, 252, 1036, 206, 1048, 214, 1000, 244, 950), "#F0DDC1", { w: 4, seed: 143 }) + ln(pp(206, 1048, 268, 925), { w: 3, seed: 144 });
  cuffHand += sh(pp(250, 968, 290, 950, 340, 950, 366, 976, 362, 1020, 330, 1042, 270, 1042, 244, 1030), "#E78772", { w: 7, seed: 145 }) + clipG(pp(250, 968, 290, 950, 340, 950, 366, 976, 362, 1020, 330, 1042, 270, 1042, 244, 1030), `<path d="${path(pp(250, 1010, 366, 1000, 366, 1050, 244, 1050))}" fill="#BD6057"/>`);
  const ch = mikeCh("A"), pose = { ...stand(0.4, { contra: 0 }, ch.prop), expr: { s: "sleep", bar: true, a: 0.5, bubble: 0 } };
  const hx = 372, hy = 872 + br * 0.4;
  const fig = drawFigure(ch, pose, { x: hx, y: hy + 2.95 * 285, k: 285, yaw: 8, owner: "b1m" }), id = uid("bm");
  s += `<clipPath id="${id}"><path d="${path(pp(hx - 300, hy - 340, hx + 300, hy - 340, hx + 300, 1036, 500, 1032, hx - 300, 1040))}"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(-22 ${hx} ${hy})">${fig}</g></g>`;
  s += cuffHand;
  s += `<g style="mix-blend-mode:multiply" opacity="0.55"><ellipse cx="420" cy="1034" rx="250" ry="14" fill="#1a0f0a"/></g>`;
  const bs = kf([[0, 0], [8, 0.2], [24, 1], [34, 0.85], [39, 0], [48, 0]], f % 48);
  if (bs > 0.02) s += sh(ell(511 + 4 * bs, 828, 26 * bs, 26 * bs, 14), "#F4E3C9", { w: 4, seed: 150 }) + `<ellipse cx="${n(503 + 4 * bs)}" cy="${n(820)}" rx="${n(7 * bs)}" ry="${n(5 * bs)}" fill="#fff8e8"/>`;
  return s;
}
// ------------------------------------------------------------ glass (rear rim / liquid / eddy / front rim), contact shadow, chin spill
function glass(f) {
  let s = ""; const gx = 597, top = 880, bot = 1040, wt = 63, wb = 52, ev = clamp(kf([[12, 0], [15, 0], [20, 1], [84, 1]], f)), ang = kf([[20, 0], [44, 155], [68, 330], [84, 450]], f) * Math.PI / 180;
  s += `<ellipse cx="${gx - 10}" cy="1042" rx="95" ry="9" fill="#150d08" opacity="0.55"/>` + `<g opacity="${n(kf([[0, 0], [15, 0], [20, 0.7], [84, 0.7]], f))}"><ellipse cx="498" cy="1040" rx="86" ry="8" fill="#B9EA7F" opacity="0.85"/><ellipse cx="520" cy="1043" rx="46" ry="5" fill="#E6F59A" opacity="0.6"/>${rg(470, 990, 40, 60, "#B6E85A", [[0, 0.9], [1, 0]])}${rg(520, 1030, 70, 22, "#8FE05A", [[0, 0.5], [1, 0]])}</g>`;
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
// ------------------------------------------------------------ Tony's arm: rolled cuff, hairy forearm, mitten on a snowflake tin mug, the green stream
function pour(f) {
  let s = ""; const L = kf([[0, 0], [11, 0], [12, 0.15], [15, 1], [84, 1]], f), HAIR = "#6e3a2c";
  // cuff lip under the forearm, forearm, rolled white cuff
  s += sh(pp(893, 622, 922, 604, 941, 598, 941, 630, 915, 634), "#C9A88A", { w: 4, seed: 170, col: INK });
  const arm = pp(762, 566, 800, 528, 838, 488, 890, 505, 941, 536, 941, 602, 900, 624, 838, 654, 804, 642);
  s += sh(arm, "#E78772", { w: 6, seed: 171 }) + clipG(arm, `<path d="${path(pp(790, 628, 941, 566, 941, 640, 820, 670))}" fill="#BD6057"/>`);
  for (const off of [-32, -6, 20]) for (let i = 0; i < 6; i++) { const x = 806 + i * 22 + (off === -6 ? 9 : 0), y = 596 - (x - 800) * 0.23 + off; s += ln(pp(x, y + 8, x + 9, y - 6), { w: 2.4, seed: 180 + i + off, taper: 0.5, col: HAIR }); }
  s += sh(pp(799, 500, 802, 468, 826, 449, 860, 444, 882, 424, 912, 399, 941, 388, 941, 538, 890, 505, 838, 488, 814, 502), "#E3CDB0", { w: 6, seed: 172 }) + clipG(pp(799, 500, 802, 468, 826, 449, 860, 444, 882, 424, 912, 399, 941, 388, 941, 538, 890, 505, 838, 488, 814, 502), `<path d="${path(pp(800, 506, 838, 486, 890, 504, 941, 538, 941, 560, 880, 520, 820, 520))}" fill="#C9A88A"/>`) + ln(pp(826, 470, 858, 462, 884, 442, 910, 420), { w: 2.5, seed: 173, col: "#B8956F" });
  // dark tin mug, rim opening to the left, snowflake, tilted -14 deg
  const mug = `<g transform="translate(642 736) rotate(-14)">` + sh(pp(0, -66, 70, -68, 148, -66, 154, 0, 150, 68, 70, 69, 0, 68), "#7d6a5c", { w: 5, seed: 174 }) + clipG(pp(0, -66, 148, -66, 154, 0, 150, 68, 0, 68), `<rect x="-5" y="34" width="170" height="40" fill="#66554a"/>`)
    + sh(ell(0, 0, 27, 68, 16), "#8f7d6d", { w: 5, seed: 175 }) + sh(ell(3, 0, 19, 57, 16), "#2e2420", { w: 3, seed: 176 }) + `<ellipse cx="2" cy="47" rx="12" ry="9" fill="#5a8a3a" opacity="0.9"/>`
    + `<g stroke="#F2D2B4" stroke-width="7" stroke-linecap="round" fill="none" transform="translate(89 -6)">` + [0, 60, 120].map((a) => `<path transform="rotate(${a})" d="M0,-36L0,36M0,-24L-9,-33M0,-24L9,-33M0,24L-9,33M0,24L9,33"/>`).join("") + `</g></g>`;
  s += mug;
  // stream (behind the mitten, in front of the mug rim)
  if (L > 0) { const P = []; for (let i = 0; i <= 26; i++) { const u = i / 26; if (u < 0.4) { const t = u / 0.4, m = 1 - t; P.push([m * m * m * 651 + 3 * m * m * t * 641 + 3 * m * t * t * 612 + t * t * t * 612, m * m * m * 766 + 3 * m * m * t * 800 + 3 * m * t * t * 800 + t * t * t * 850]); } else P.push([612, lerp(850, 945, (u - 0.4) / 0.6)]); }
    const sp = path(P).replace("Z", ""); s += `<path d="${sp}" pathLength="1" fill="none" stroke="${INK}" stroke-width="${14 * WK}" stroke-linecap="round" stroke-dasharray="${n(L)} 2"/><path d="${sp}" pathLength="1" fill="none" stroke="#8FE05A" stroke-width="${10 * WK}" stroke-linecap="round" stroke-dasharray="${n(L)} 2"/><path d="${sp}" pathLength="1" fill="none" stroke="#B9EA7F" stroke-width="${3 * WK}" stroke-linecap="round" stroke-dasharray="${n(L)} 2" transform="translate(-2 0)"/>`; }
  // mitten: thumb lobe on the mug, curled fingers, thumb curl line
  const hand = pp(655, 640, 657, 612, 678, 590, 703, 584, 714, 607, 730, 585, 755, 573, 790, 577, 812, 598, 836, 640, 843, 690, 832, 726, 803, 730, 790, 696, 782, 672, 760, 682, 732, 672, 712, 648, 684, 648);
  s += sh(hand, "#E78772", { w: 6, seed: 177 }) + clipG(hand, `<path d="${path(pp(796, 620, 846, 640, 846, 740, 800, 740, 792, 690))}" fill="#BD6057"/>`) + ln(pp(716, 604, 708, 628, 714, 652, 734, 674, 766, 681, 783, 671), { w: 4, seed: 178 });
  return s;
}
const FLK = [[231, 166, 4.5], [202, 188, 4.5], [253, 194, 3.5], [228, 218, 3.5], [121, 271, 3.5], [97, 288, 4.5], [142, 301, 4.5], [222, 285, 5.5], [195, 305, 3.5], [249, 304, 3], [216, 325, 2.5], [119, 321, 4]];
function flakes(f) { let s = ""; FLK.forEach(([x, y, r], i) => { const d = (f * 0.18) % 6, yy = y + d * (0.6 + (i % 3) * 0.2); s += `<circle cx="${n(x + Math.sin(f / 22 + i) * 1.5)}" cy="${n(yy)}" r="${r}" fill="#D8E0EE" opacity="0.9"/>`; }); return s; }
export function b1Layers(t) {
  const f = Math.round(t * 30);
  return [["wall", wall(f)], ["fixtures", fixtures()], ["stove", stove(f)], ["flakes", flakes(f)], ["table", table(f)], ["stools", stools()], ["bar", bar()], ["mike", mike(f)], ["glass", glass(f)], ["pour", pour(f)]].map(([id, svg]) => ({ id: "b1-" + id, svg }));
}
export function b1Flat(t, o = {}) {
  const push = o.push ?? kf([[0, 0], [36, 0.038], [84, 0.075]], Math.round(t * 30)), k = 1 / (1 - push);
  const body = b1Layers(t).map((l) => `<g id="${l.id}">${l.svg}</g>`).join("");
  return `<g transform="scale(${S})"><g transform="translate(${FOCUS[0]} ${FOCUS[1]}) scale(${n(k * 1000) / 1000}) translate(${-FOCUS[0]} ${-FOCUS[1]})">${body}</g></g>`;
}
