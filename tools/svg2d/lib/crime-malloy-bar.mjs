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
import { n, lerp, clamp, rng, noise1, pp, ell, g, ink, shape, poly, smooth, setInk, mix, PAL } from "./oldcel.mjs";
import { mkCam, toCam, proj, P3, L3, face3, onScr, pth, h2, vsub, vdot, vnorm, scrK } from "./oldcel3d.mjs";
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
  s += rg(430, 470, 250, 300, "#F2B45A", [[0, 0.12], [0.6, 0.06], [1, 0]]) + `<path d="M335,248L520,248L610,560L255,560Z" fill="#F2B45A" opacity="0.1" style="mix-blend-mode:screen"/>`;
  s += sh(pp(424, 0, 436, 0, 437, 138, 423, 138), "#6b5a48", { w: 3, seed: 48 }) + sh(pp(408, 138, 452, 138, 456, 168, 404, 168), "#3a2c24", { w: 4, seed: 49 });
  s += sh(pp(400, 168, 460, 168, 520, 244, 334, 244), "#D9772A", { w: 6, seed: 50 }) + sh(pp(440, 168, 460, 168, 520, 244, 470, 244), "#A8531A", { w: 1, seed: 51, line: false }) + sh(pp(404, 176, 424, 176, 400, 240, 350, 240), "#EE9A44", { w: 1, seed: 54, line: false });
  s += sh(ell(427, 240, 92, 16, 14), "#F2B45A", { w: 5, seed: 52 }) + sh(ell(427, 241, 56, 9, 12), "#FFD68A", { w: 1, seed: 53, line: false }) + rg(427, 250, 150, 70, "#FFD68A", [[0, 0.7], [0.4, 0.3], [1, 0]]);
  return s;
}
// ------------------------------------------------------------ stove + kettle
function stove(f) {
  let s = rg(90, 640, 150, 170, "#E8742A", [[0, 0.32], [0.6, 0.12], [1, 0]]) + sh(pp(22, 520, 162, 520, 176, 560, 178, 640, 160, 690, 176, 722, 150, 752, 40, 752, 14, 722, 28, 690, 8, 640, 10, 560), "#2A1D18", { w: 6, seed: 60 });
  s += clipG(pp(22, 520, 162, 520, 176, 560, 178, 640, 160, 690, 176, 722, 150, 752, 40, 752, 14, 722, 28, 690, 8, 640, 10, 560), `<rect x="110" y="500" width="100" height="270" fill="#170F0C"/>`);
  s += sh(pp(10, 500, 172, 500, 172, 522, 10, 524), "#4a3a32", { w: 6, seed: 61 }) + sh(pp(14, 700, 176, 700, 180, 722, 10, 722), "#33261f", { w: 6, seed: 62 });
  s += sh(pp(88, 574, 168, 574, 168, 650, 88, 650), "#1a1210", { w: 6, seed: 63 });
  const br = 1 + 0.08 * Math.sin(f * 0.3) + 0.04 * (noise1(5, 8)(f / 40) - 0.5);
  for (let i = 0; i < 5; i++) s += sh(pp(93 + i * 15, 586, 103 + i * 15, 586, 103 + i * 15, 640, 93 + i * 15, 640), "#F08A2A", { w: 2.5, seed: 64 + i, col: "#7a3a14" });
  s += rg(128, 612, 110, 100, "#E06A2A", [[0, 0.5 * br], [0.5, 0.25 * br], [1, 0]]);
  s += sh(pp(150, 530, 170, 560, 172, 640, 160, 690, 148, 690, 160, 640, 158, 560), "#6a4630", { w: 1, seed: 66, line: false }) + ln(pp(18, 540, 12, 600, 16, 680), { w: 3, col: "#6a4630", seed: 67, op: 0.8 });
  s += prop("propKettle", { t: f / 30 }, 24, 505, 0.46) + rg(70, 500, 90, 60, "#F2A33A", [[0, 0.3], [1, 0]]);
  return s;
}
// ------------------------------------------------------------ the card table + three watchers (Sol px; lighter ink 3 so they sit behind Mike)
const SK = "#3a2418";
const mit = (cx, cy, r, sd) => sh(ell(cx, cy, r * 1.08, r, 10), "#E78772", { w: 2.5, seed: sd, col: SK }) + sh(ell(cx - r * 0.55, cy - r * 0.55, r * 0.5, r * 0.42, 8), "#E78772", { w: 2, seed: sd + 1, col: SK });
const fan = (cx, cy, rot, k, sd) => { let q = `<g transform="translate(${cx} ${cy}) rotate(${n(rot)})">`; for (let i = 0; i < k; i++) { const a = (i - (k - 1) / 2) * 13; q += `<g transform="rotate(${a} 0 30)">` + sh(pp(-12, -12, 12, -12, 12, 30, -12, 30), "#E8D3A8", { w: 2, seed: sd + i, col: SK }) + `<rect x="-8" y="-8" width="16" height="34" fill="#7a4326"/><path d="M-8,-8L8,26M8,-8L-8,26" stroke="#B9824F" stroke-width="1.4"/></g>`; } return q + "</g>"; };
const eye = (x, y, rx, sd, dir = 0, lid = "#D87762") => sh(ell(x, y + 1, rx, rx * 0.55, 8), "#F4E3C9", { w: 1.5, seed: sd, col: SK }) + `<circle cx="${x + dir}" cy="${y + 4.2}" r="${rx * 0.36}" fill="#2a1a14"/>` + sh(pp(x - rx - 1.5, y - rx * 0.6 - 3, x, y - rx * 0.75 - 3, x + rx + 1.5, y - rx * 0.6 - 3, x + rx + 1.5, y + 1.5, x + rx * 0.5, y + 2.6, x, y + 3, x - rx * 0.5, y + 2.6, x - rx - 1.5, y + 1.5), lid, { w: 0.1, line: false }) + ln(pp(x - rx - 1.5, y + 1.5, x - rx * 0.5, y + 2.6, x, y + 3, x + rx * 0.5, y + 2.6, x + rx + 1.5, y + 1.5), { w: 3.2, seed: sd + 1, taper: 0.1 });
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
  s += sh(ell(280, 416, 35, 40, 16), "#E8967C", { w: 3, seed: 312, col: SK }) + eye(270, 414, 10, 320, hold - 2, "#D8806A") + eye(298, 414, 10, 322, hold - 2, "#D8806A") + sh(ell(292, 432, 8, 9, 8), "#E0735A", { w: 2, seed: 324, col: SK }) + ln(pp(268, 455, 281, 450, 296, 455), { w: 3, seed: 325 });
  for (const [px, py] of [[260, 428], [266, 436], [301, 432], [307, 424], [256, 421]]) s += `<circle cx="${px}" cy="${py}" r="1.5" fill="#AC4B2D"/>`;
  s += sh(pp(222, 392, 232, 366, 275, 349, 330, 354, 348, 382, 322, 396, 284, 388, 248, 396), "#8a6a48", { w: 3, seed: 313, col: SK }) + sh(pp(222, 392, 248, 396, 284, 388, 322, 396, 340, 388, 336, 376), "#6b5238", { w: 1, seed: 314, line: false }) + `<circle cx="273" cy="349" r="3.5" fill="#6b5238"/>`;
  // middle watcher: tall black hat, white moustache, long nose
  s += sh(ell(428, 400, 27, 40, 16), "#D9A58E", { w: 3, seed: 330, col: SK }) + sh(pp(416, 436, 440, 436, 442, 452, 416, 452), "#D9A58E", { w: 2, seed: 331, col: SK });
  s += eye(417, 382, 8, 332, hold - 2, "#C88F78") + eye(441, 382, 8, 334, hold - 2, "#C88F78") + ln(pp(406, 371, 417, 372, 426, 376), { w: 4, col: "#C9C2B8", seed: 336 }) + ln(pp(436, 376, 446, 372, 456, 370), { w: 4, col: "#C9C2B8", seed: 337 });
  s += ln(pp(430, 384, 428, 400, 424, 410, 434, 412), { w: 3, seed: 338, col: "#8a5a48" });
  s += sh(pp(408, 438, 412, 424, 428, 414, 446, 420, 464, 434, 462, 441, 446, 432, 428, 437, 412, 445), "#EFEADF", { w: 2.5, seed: 339, col: SK });
  s += sh(pp(374, 347, 402, 340, 456, 340, 484, 348, 456, 360, 400, 360), "#2e231d", { w: 3, seed: 340, col: SK }) + sh(pp(402, 342, 406, 294, 428, 288, 452, 295, 456, 342), "#3e2c24", { w: 3, seed: 341, col: SK }) + sh(pp(403, 340, 404, 326, 455, 326, 456, 340), "#6b5a48", { w: 1, seed: 342, line: false });
  // right watcher: flat cap, round face, big nose, apple
  s += sh(ell(626, 419, 10, 12, 8), "#E78772", { w: 2.5, seed: 350, col: SK }) + sh(ell(573, 435, 47, 38, 16), "#E78772", { w: 3, seed: 351, col: SK }) + sh(ell(547, 449, 14, 9, 8), "#F0937E", { w: 0.1, seed: 352, line: false }) + sh(ell(598, 446, 16, 10, 8), "#D8715E", { w: 0.1, line: false });
  s += eye(550, 430, 11, 353, hold - 2, "#D2705D") + eye(584, 433, 11, 355, hold - 2, "#D2705D") + sh(ell(562, 446, 12, 10, 10), "#CA503F", { w: 2.5, seed: 357, col: SK }) + ln(pp(566, 462, 578, 458, 590, 462), { w: 3, seed: 358 });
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
  s += sh(back, "#5A3A24", { w: 6, seed: 140 }) + clipG(back, `<path d="${path(pp(-20, 1046, -20, 990, 90, 960, 180, 980, 250, 1046))}" fill="#3f2616"/><path d="${path(pp(60, 800, 190, 768, 262, 784, 160, 880, 80, 860))}" fill="#7a5034" opacity="0.5"/>`);
  const arm = pp(-20, 1046, -20, 990, 22, 940, 86, 906, 160, 896, 232, 916, 266, 948, 262, 1040);
  s += sh(arm, "#5A3A24", { w: 6, seed: 141 }) + clipG(arm, `<path d="${path(pp(-20, 1046, -20, 1010, 120, 1000, 262, 1046))}" fill="#442a1a"/><path d="${path(pp(70, 912, 160, 898, 232, 916, 130, 950))}" fill="#7a5034" opacity="0.6"/>`) + ln(pp(20, 1000, 90, 962, 170, 940), { w: 3, seed: 142 });
  let cuffHand = "";
  cuffHand += sh(pp(292, 934, 280, 950, 294, 964, 274, 976, 286, 990, 262, 1002, 274, 1016, 246, 1026, 256, 1040, 214, 1046, 206, 1040, 226, 1022, 214, 1006, 236, 990, 226, 974, 246, 958, 238, 942, 262, 930), "#F0DDC1", { w: 6, seed: 143 });
  const fx = (q) => q.map(([x, y]) => [366 - (366 - x) * 0.78, y]), fist = fx([[250, 968], [290, 950], [340, 950], [366, 976], [362, 1020], [330, 1042], [270, 1042], [244, 1030]]);
  cuffHand += sh(fist, "#E78772", { w: 6, seed: 145 }) + clipG(fist, `<path d="${path(pp(250, 1010, 366, 1000, 366, 1050, 244, 1050))}" fill="#BD6057"/>`);
  const ch = mikeCh("A"), pose = { ...stand(0.4, { contra: 0 }, ch.prop), expr: { s: "sleep", bar: true, a: 0.5, bubble: 0 } };
  const hx = 372, hy = 815 + br * 0.4;
  const fig = drawFigure(ch, pose, { x: hx, y: hy + 2.95 * 285, k: 285, yaw: 8, owner: "b1m" }), id = uid("bm");
  s += `<clipPath id="${id}"><path d="${path(pp(hx - 300, hy - 340, hx + 300, hy - 340, hx + 300, 1036, 500, 1032, hx - 300, 1040))}"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(-22 ${hx} ${hy})">${fig}</g></g>`;
  s += `<g transform="translate(427 952) rotate(-24)">` + sh(pp(-48, -6, -30, -30, 6, -36, 40, -22, 48, 6, 30, 30, -6, 36, -36, 24), "#7B2B2A", { w: 5, seed: 146, col: INK }) + `<ellipse cx="2" cy="17" rx="24" ry="9" fill="#E07A72"/></g>`;
  s += cuffHand;
  s += `<g style="mix-blend-mode:multiply" opacity="0.55"><ellipse cx="420" cy="1034" rx="250" ry="14" fill="#1a0f0a"/></g>`;
  const bs = kf([[0, 0], [8, 0.2], [24, 1], [34, 0.85], [39, 0], [48, 0]], f % 48);
  if (bs > 0.02) s += sh(ell(503 + 4 * bs, 853, 26 * bs, 26 * bs, 14), "#F4E3C9", { w: 5, seed: 150 }) + `<ellipse cx="${n(495 + 4 * bs)}" cy="${n(845)}" rx="${n(7 * bs)}" ry="${n(5 * bs)}" fill="#fff8e8"/>`;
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

// ================================================================ SET A IN 3D (builder B2, 4 Dec 2026): barSet + BARCAM + light states
// Spec: DESIGN-SETS.md A. World metres, x right, z from the back wall (0) toward the street wall (7.4), y up. Projected with mkCam/P3,
// furniture depth-sorted, heavy ink (#2B1B16). Pure function of (K, t, o) -> SVG string 1080 x 1920 (no clock, no Math.random).
// USAGE
//   import { barSet, BARCAM, mkCam } from "./crime-malloy-bar.mjs";   barSet(BARCAM.A1, t, { light: "N" })
//   BARCAM.A1 A2 A4 A7 A12   (part 1; A0 A3 A5 A6 A8-A11 A13 come in part 2)   A4 eye is at z 6.2 (not 5.6: the Undertaker's chair clears the lens)
//   o.light "N" | "D" | "O" | "L"   (default "N")           o.exposure 1 (scalar on every lit colour)         o.t seconds come in as t
//   o.door 0..1 door swing (default 0; "O" defaults to 0.85)  o.lantern [x,y,z] hand lantern (default: only in "L", on the table at y 0.8)
//   o.clock { h, m } (8, 11)        o.hide [names]   names: shell planks floor brick backbar shelf tab bar glasses stools stool0..stool4 wedge
//                                   table chairs stove kettle pipe lamp pendant clock score stock crates window door pegs broom stair
//   o.actors [{ at:[x,y,z], draw(ctx), sort?:[x,y,z], bias?:m }]  drawn depth-sorted among the furniture; ctx = { K, pos, S:[px,px], k: px per metre
//        at that depth, t, light, scale: k }. `at` = feet (or the point the figure is anchored to); `sort` overrides the depth point; bias adds metres
//        of depth (positive = drawn earlier = further). The set draws no contact shadow for actors (draw it yourself or use ctx.shadow()).
//   Origins: every prop sits on its base point; set sizes are the DESIGN-SETS plan metres (DIM below); stool seat 0.76 / bar 1.07 (see NOTES in the report).
const SINK = "#2A1B16", DIM = { seat: 0.76, bar: 1.07, back: 0.95, table: 0.76 };
export { mkCam };
const VIG = [0.52, 0.92];
export const BARCAM = {
  A1: mkCam([1.6, 1.40, 0.45], [1.6, 1.30, 3.5], 900), A2: mkCam([2.2, 1.30, 0.30], [0.5, 1.95, 7.3], 2000),
  A4: mkCam([-0.3, 1.30, 6.2], [1.9, 1.20, 2.1], 1000), A7: mkCam([0.2, 1.45, 4.4], [1.4, 1.20, 1.5], 950), A12: mkCam([1.2, 1.35, 3.6], [2.65, 1.10, 7.4], 1000),
};
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), toHex = (v) => "#" + v.map((x) => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, "0")).join("");
// per-camera exposure / ambient lift so every set camera's N frame lands at 28-34 % mean luminance (o.exposure overrides); cameras not listed: 1 / 0
const TONE = new Map([[BARCAM.A1, { ex: 1.06 }], [BARCAM.A2, { ex: 1.04 }], [BARCAM.A4, { ex: 1.35, lift: 0.14 }], [BARCAM.A7, { ex: 1.5, lift: 0.24 }], [BARCAM.A12, { ex: 1.8, lift: 0.4 }]]);
let LS = null, KK = null;   // light state + camera of the frame in progress
const lc = (base, p, nr) => {   // lit colour of a base colour at world point p with face normal nr
  const b = hx(base); let r = LS.amb[0], gg = LS.amb[1], bl = LS.amb[2];
  for (const L of LS.L) { if (L.I <= 0) continue; const dx = L.p[0] - p[0], dy = L.p[1] - p[1], dz = L.p[2] - p[2], d = Math.hypot(dx, dy, dz) || 1e-3, fc = nr ? Math.max(0.3, (nr[0] * dx + nr[1] * dy + nr[2] * dz) / d) : 0.7, f = L.I * fc / (1 + (d / L.r) ** 2); r += L.c[0] * f; gg += L.c[1] * f; bl += L.c[2] * f; }
  // one palette for every camera (B2): the light only moves the base colour by a bounded gain (relative to this camera's ambient) and 40 % of its tint
  const L = 0.2126 * r + 0.7152 * gg + 0.0722 * bl, gain = clamp(Math.pow(L / LS.g0, 0.55), 0.5, 1.4), T = (v) => 1 + (v / L - 1) * 0.4;
  return toHex([b[0] * gain * T(r), b[1] * gain * T(gg), b[2] * gain * T(bl)]);
};
function lightState(o, t) {
  const st = o.light || "N", W = [1, 0.74, 0.4], sw = 1.5 * Math.PI / 180 * Math.sin(t * Math.PI / 2), L = [];
  const pend = [-0.3 + 1.3 * Math.sin(sw), 2.0, 4.5], barL = [1.6, 2.05, 1.5];
  L.push({ p: [-1.75, 1.15, 0.25], c: [0.9, 0.6, 0.3], I: 0.5, r: 1.2 }, { p: [-2.6, 0.6, 5.5], c: [0.88, 0.42, 0.16], I: 0.8 * (1 + 0.08 * (noise1(5, 8)(t / 1.3) - 0.5) * 2), r: 1.1 });
  L.push({ p: [-2.35, 1.6, 7.0], c: st === "D" ? [0.62, 0.69, 0.79] : [0.23, 0.26, 0.4], I: st === "D" ? 1.2 : 0.9, r: 2.4 });
  if (st === "L") L.push({ p: barL, c: W, I: 0.4, r: 1.7 }, { p: o.lantern ? [o.lantern[0], o.lantern[1] + 0.25, o.lantern[2]] : [-0.3, 1.05, 4.5], c: [1, 0.7, 0.34], I: 0.9, r: 1.5 });
  else L.push({ p: pend, c: W, I: 1.15, r: 1.9 }, { p: barL, c: W, I: 1.0, r: 1.7 });
  if (st === "O") L.push({ p: [2.65, 1.0, 7.0], c: [0.56, 0.64, 0.78], I: 1.9, r: 3.0 });
  const amb = [0.42, 0.37, 0.42].map((a) => a + (TONE.get(KK)?.lift ?? 0));
  return { st, L, amb, ex: o.exposure ?? TONE.get(KK)?.ex ?? 1, g0: 0.2126 * amb[0] + 0.7152 * amb[1] + 0.0722 * amb[2], pend, barL };
}
// ---- small drawing kit
const fp = (P, fill, extra = "") => (P ? `<path d="${pth(P)}Z" fill="${fill}" stroke="${fill}" stroke-width="0.8" ${extra}/>` : "");
const cenW = (P) => P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length, a[2] + p[2] / P.length], [0, 0, 0]);
// ink width in px at world point c: o.w is the relative weight (3.4 = a normal edge); ~5-6 px near (<= 2 m), falling with depth, never under 2
const dz = (c) => Math.max(0.5, toCam(KK, c)[2]), dw = (c, w = 3.4, tex = false) => (tex || w < 2.6 ? clamp((w / 3.4) * 17 / dz(c), 2.6, 8) : clamp((w / 3.4) * 17 / dz(c), 5, 6.5));
function lface(P, base, nr, seed, o = {}) {   // inked world polygon, lit; o.nr cull; o.w ink weight
  const c = cenW(P); if (o.cull && vdot(nr, vsub(KK.C, c)) <= 0) return ""; const q = P3(KK, P); if (!q || !onScr(q, 150)) return "";
  const col = o.raw ? base : lc(base, c, nr); return poly(q, col, { seed, w: dw(c, o.w ?? 3.4), over: 2, line: o.line !== false });
}
function grid(A, U, V, nu, nv, colFn, nr, o = {}) {   // lit cells over a parallelogram A + u*U + v*V
  let s = ""; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = (u, v) => [A[0] + U[0] * u + V[0] * v, A[1] + U[1] * u + V[1] * v, A[2] + U[2] * u + V[2] * v], u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv, W4 = [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)], P = P3(KK, W4); if (!P || !onScr(P, 120)) continue; s += fp(P, lc(colFn(i, j), q((u0 + u1) / 2, (v0 + v1) / 2), nr)); }
  return s;
}
let LSEED = 0;
const lines = (arr, col, w, op) => { let d = ""; for (const [a, b] of arr) { const l = L3(KK, a, b); if (!l) continue; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; if (!onScr(l, 40)) continue;
    d += ink([l[0], [(l[0][0] * 2 + l[1][0]) / 3, (l[0][1] * 2 + l[1][1]) / 3], [(l[0][0] + l[1][0] * 2) / 3, (l[0][1] + l[1][1] * 2) / 3], l[1]], { w: dw(m, w * 2.6, true), col, op: Math.min(1, op + 0.4), seed: 9000 + (LSEED++ % 4000), taper: 0.12, wob: 1.0 }); } return d; };
function line3d(a, b, o = {}) { const l = L3(KK, a, b); if (!l) return ""; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return ink([l[0], [(l[0][0] * 2 + l[1][0]) / 3, (l[0][1] * 2 + l[1][1]) / 3], [(l[0][0] + l[1][0] * 2) / 3, (l[0][1] + l[1][1] * 2) / 3], l[1]], { taper: 0.1, col: SINK, ...o, w: dw(m, o.w ?? 3) }); }
function rod(a, b, wm, col, seed, o = {}) {   // thick inked rod of width wm metres
  const l = L3(KK, a, b); if (!l) return ""; const z = Math.max(0.3, toCam(KK, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2])[2]), wpx = Math.max(2.5, KK.f3 * wm / z), owp = Math.max(2.5, (o.ow ?? 4) * clamp(3.2 / z, 0.7, 1.8)), m = [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2];
  const c = o.lit === false ? col : lc(col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], null);
  return ink([l[0], m, l[1]], { w: wpx + owp, col: SINK, seed, taper: 0.03 }) + ink([l[0], m, l[1]], { w: wpx, col: c, seed: seed + 1, taper: 0.03, wob: 0.3 });
}
function hull(pts) { const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of P.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); }
const ringW = (c, y, r, N = 18) => Array.from({ length: N }, (_, i) => [c[0] + Math.cos(i / N * 6.2832) * r, y, c[2] + Math.sin(i / N * 6.2832) * r]);
function disc(c, y, r, col, seed, o = {}) { const P = P3(KK, ringW(c, y, r, 20)); if (!P || !onScr(P, 100)) return ""; return shape(P, o.raw ? col : lc(col, [c[0], y, c[2]], [0, 1, 0]), { seed, w: dw([c[0], y, c[2]], o.w ?? 3.2), col: SINK, line: o.line !== false }); }
function cyl(c, y0, r0, r1, h, col, seed, o = {}) {   // truncated cone / cylinder; shaded two-tone
  const A = ringW(c, y0, r0).map((p) => proj(KK, p)).filter(Boolean), B = ringW(c, y0 + h, r1).map((p) => proj(KK, p)).filter(Boolean); if (A.length + B.length < 6) return "";
  const hh = hull(A.concat(B)), id = uid("cy"), xs = hh.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ys = hh.map((p) => p[1]), mid = [c[0], y0 + h / 2, c[2]], cc = o.raw ? col : lc(col, mid, null);
  return `<path d="${pth(hh)}Z" fill="${cc}"/><clipPath id="${id}"><path d="${pth(hh)}Z"/></clipPath><rect x="${n(x0 + (x1 - x0) * (o.lit ?? 0.55))}" y="${n(Math.min(...ys))}" width="${n(x1 - x0)}" height="${n(Math.max(...ys) - Math.min(...ys))}" fill="#1a0f0a" opacity="0.38" clip-path="url(#${id})"/>` + ink(hh, { w: dw(mid, o.w ?? 3.6), closed: true, seed, col: SINK, raw: false });
}
function beam(a, b, wv, hv, col, seed, o = {}) {   // box from end-centres a, b with cross-section vectors wv, hv (full sizes)
  const ctr = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], E = (p, sx, sy) => [p[0] + wv[0] * sx / 2 + hv[0] * sy / 2, p[1] + wv[1] * sx / 2 + hv[1] * sy / 2, p[2] + wv[2] * sx / 2 + hv[2] * sy / 2];
  const F = [[[E(a, -1, -1), E(a, 1, -1), E(a, 1, 1), E(a, -1, 1)]], [[E(b, -1, -1), E(b, 1, -1), E(b, 1, 1), E(b, -1, 1)]], [[E(a, -1, -1), E(a, 1, -1), E(b, 1, -1), E(b, -1, -1)]], [[E(a, -1, 1), E(a, 1, 1), E(b, 1, 1), E(b, -1, 1)]], [[E(a, -1, -1), E(a, -1, 1), E(b, -1, 1), E(b, -1, -1)]], [[E(a, 1, -1), E(a, 1, 1), E(b, 1, 1), E(b, 1, -1)]]];
  const fs = F.map(([P], i) => { const c = cenW(P), nr = vnorm(vsub(c, ctr)); return [P, nr, toCam(KK, c)[2], i]; }).filter(([P, nr]) => vdot(nr, vsub(KK.C, cenW(P))) > 0).sort((x, y) => y[2] - x[2]);
  return fs.map(([P, nr, , i]) => lface(P, o.cols ? o.cols[i] : col, nr, seed + i, { w: o.w ?? 3.4, raw: false })).join("");
}
function obox(c, s, yaw, col, seed, o = {}) { const cs = Math.cos(yaw), sn = Math.sin(yaw); return beam([c[0], c[1], c[2]], [c[0], c[1] + s[1], c[2]], [s[0] * cs, 0, -s[0] * sn], [s[2] * sn, 0, s[2] * cs], col, seed, o); }
const abox = (A, B, col, seed, o = {}) => obox([(A[0] + B[0]) / 2, A[1], (A[2] + B[2]) / 2], [B[0] - A[0], B[1] - A[1], B[2] - A[2]], 0, col, seed, o);
function halo(x, y, r, col, op) { const id = uid("hl"); r = Math.min(r, 340); return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="0.3" stop-color="${col}" stop-opacity="${n(op * 0.65)}"/><stop offset="0.6" stop-color="${col}" stop-opacity="${n(op * 0.25)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; }
function pool(c, r, col, op, gy = 0.01) { op *= 0.7;   // soft light pool on a horizontal surface
  const P = P3(KK, ringW(c, gy, r, 28)), q = proj(KK, [c[0], gy, c[2]]); if (!P || !q) return ""; const rr = Math.max(...P.map((p) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.6))), id = uid("pl");
  return `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(q[0])}" cy="${n(q[1])}" r="${n(rr)}" gradientTransform="translate(${n(q[0])} ${n(q[1])}) scale(1 0.62) translate(${n(-q[0])} ${n(-q[1])})"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="0.3" stop-color="${col}" stop-opacity="${n(op * 0.72)}"/><stop offset="0.6" stop-color="${col}" stop-opacity="${n(op * 0.34)}"/><stop offset="0.85" stop-color="${col}" stop-opacity="${n(op * 0.1)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><path d="${pth(P)}Z" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
}
function wcard(fn, o, pos, mpp, nr) {   // a wall / shelf prop (design px, base anchor) as a card at world pos, squashed by the viewing angle
  const c = toCam(KK, pos); if (c[2] < 0.4) return ""; const S = scrK(KK, c), k = KK.f3 / c[2] * mpp, f = nr ? Math.max(0.35, Math.abs(vdot(vnorm(vsub(pos, KK.C)), nr))) : 1;
  setInk(clamp(1 / k, 0.3, 5)); const inner = R[fn](o); setInk(1); return `<g transform="translate(${n(S[0])} ${n(S[1])}) scale(${n(k * f * 1000) / 1000} ${n(k * 1000) / 1000})">${inner}</g>`;
}
// ---- shell
const PL = ["#6A3B20", "#5C3319", "#703F24", "#4E2A16"];
function plankWall(map, w, ylev, topf, nr, seed, o = {}) {   // vertical planks 0.2 wide; map(u,y) -> world; u 0..w
  const N = Math.round(w / 0.2); let s = "", seams = [];
  for (let i = 0; i < N; i++) {
    const u0 = i * 0.2, u1 = u0 + 0.2, t0 = topf(u0), t1 = topf(u1), base = mix(PL[0], PL[1], h2(i, seed) * 0.9), dk = h2(i, seed, 5) > 0.82 ? 0.45 : 0;
    for (let j = 0; j + 1 < ylev.length; j++) { const ya = ylev[j], yb = ylev[j + 1]; if (ya >= Math.min(t0, t1) - 1e-6 && ya >= Math.max(t0, t1)) continue; const q = [[u0, ya], [u1, ya], [u1, Math.min(yb, t1)], [u0, Math.min(yb, t0)]]; if (q[2][1] <= ya + 1e-6 && q[3][1] <= ya + 1e-6) continue;
      const W4 = q.map(([u, y]) => map(u, y)), P = P3(KK, W4); if (!P || !onScr(P, 120)) continue; s += fp(P, lc(dk ? mix(base, "#2A150C", dk) : base, cenW(W4), nr)); }
    seams.push([map(u0, ylev[0]), map(u0, Math.max(ylev[0] + 0.05, t0))]);
    if (h2(i, seed, 9) > 0.55) { const ug = u0 + 0.05 + 0.1 * h2(i, seed, 3), y0 = ylev[0] + 0.3 + h2(i, seed, 4) * 0.9; seams.push([map(ug, y0), map(ug + 0.01, y0 + 0.4 + h2(i, seed, 6) * 0.6)]); }
  }
  s += lines(seams.filter((_, i) => true), SINK, 1.7, 0.6); const hand = []; for (let i = 0; i < N; i += 3) hand.push(line3d(map(i * 0.2, ylev[0]), map(i * 0.2, Math.max(ylev[0] + 0.05, topf(i * 0.2))), { w: 3.4, seed: seed * 100 + i, col: SINK })); return s + hand.join("");
}
function shell(o, hide) {
  let s = "", H = (nm) => hide.includes(nm);
  const fl = [-3.4, 0, 0], FA = [-3.4, 0, 0];
  // floor cells + boards
  if (!H("floor")) { s += grid([-3.4, 0, 0], [6.8, 0, 0], [0, 0, 7.4], 10, 10, (i, j) => "#4b2f20", [0, 1, 0]);
    let ov = ""; for (let i = 0; i < 49; i += 1) if (h2(i, 40) > 0.6) { const P = P3(KK, [[-3.4 + i * 0.14, 0.003, 0], [-3.4 + (i + 1) * 0.14, 0.003, 0], [-3.4 + (i + 1) * 0.14, 0.003, 7.4], [-3.4 + i * 0.14, 0.003, 7.4]]); if (P) ov += fp(P, "#2e1c14", `opacity="0.4"`); }
    const sm = []; for (let i = 0; i <= 49; i++) sm.push([[-3.4 + i * 0.14, 0.004, 0], [-3.4 + i * 0.14, 0.004, 7.4]]); s += ov + lines(sm, SINK, 0.95, 0.5);
    const cr = []; for (let i = 0; i < 49; i++) if (h2(i, 41) > 0.7) { const z = 0.5 + h2(i, 42) * 6.5; cr.push([[-3.4 + i * 0.14, 0.004, z], [-3.4 + (i + 1) * 0.14, 0.004, z]]); } s += lines(cr, SINK, 1.0, 0.45);
    const E = [[[-3.4, 0, 0], [3.4, 0, 0]], [[-3.4, 0, 7.4], [3.4, 0, 7.4]], [[-3.4, 0, 0], [-3.4, 0, 7.4]], [[3.4, 0, 0], [3.4, 0, 7.4]]]; E.forEach(([a, b], i) => { s += line3d(a, b, { w: 5, seed: 7000 + i }); }); }
  // roof (dark deck), rafters, tie beams, ridge
  if (!H("shell")) {
    const E2 = [[[-3.4, 0, 0], [-3.4, 2.7, 0]], [[3.4, 0, 0], [3.4, 2.7, 0]], [[-3.4, 0, 7.4], [-3.4, 2.7, 7.4]], [[3.4, 0, 7.4], [3.4, 2.7, 7.4]], [[-3.4, 2.7, 0], [-3.4, 2.7, 7.4]], [[3.4, 2.7, 0], [3.4, 2.7, 7.4]],
      [[-3.4, 2.7, 0], [0, 3.7, 0]], [[0, 3.7, 0], [3.4, 2.7, 0]], [[-3.4, 2.7, 7.4], [0, 3.7, 7.4]], [[0, 3.7, 7.4], [3.4, 2.7, 7.4]], [[0, 3.7, 0], [0, 3.7, 7.4]]]; E2.forEach(([a, b], i) => { s += line3d(a, b, { w: 5.5, seed: 7100 + i }); });
    for (const sg of [-1, 1]) s += grid([sg * 3.4, 2.7, 0], [-sg * 3.4, 1.0, 0], [0, 0, 7.4], 3, 8, (i, j) => "#3b2418", [-sg * 0.28, -0.96, 0]);
    const ri = [0.6, 1.8, 3.0, 4.2, 5.4, 6.6]; s += `<g/>`;
    // gable planks + side walls + street wall + back wall upper
    s += plankWall((u, y) => [-3.4 + u, y, 0], 6.8, [1.0, 1.6, 2.2, 2.7, 3.2, 3.7], (u) => 3.7 - Math.abs(u - 3.4) / 3.4, [0, 0, 1], 1);
    s += plankWall((u, y) => [3.4 - u, y, 7.4], 6.8, [0, 0.9, 1.8, 2.7, 3.2, 3.7], (u) => 3.7 - Math.abs(u - 3.4) / 3.4, [0, 0, -1], 2);
    s += plankWall((u, y) => [-3.4, y, u], 7.4, [0, 0.9, 1.8, 2.7], () => 2.7, [1, 0, 0], 3);
    s += plankWall((u, y) => [3.4, y, 7.4 - u], 7.4, [0, 0.9, 1.8, 2.7], () => 2.7, [-1, 0, 0], 4);
    if (!H("brick")) { s += grid([-3.4, 0, 0], [6.8, 0, 0], [0, 1.0, 0], 8, 2, (i, j) => mix("#784332", "#5a3020", h2(i, j) * 0.5), [0, 0, 1]); const bl = []; for (let r = 0; r <= 10; r++) bl.push([[-3.4, r * 0.1, 0], [3.4, r * 0.1, 0]]); for (let r = 0; r < 10; r++) for (let x = -3.4 + (r % 2) * 0.18; x < 3.4; x += 0.36) bl.push([[x, r * 0.1, 0], [x, r * 0.1 + 0.1, 0]]); s += lines(bl, "#2B1B16", 1.5, 0.55);
      s += abox([-3.4, 0.98, 0], [3.4, 1.04, 0.05], "#3c2519", 70, { w: 3 }); }
    for (const z of [1.5, 3.7, 5.9]) s += abox([-3.4, 2.52, z - 0.08], [3.4, 2.7, z + 0.08], "#6b4630", 100 + z * 10, { w: 3.6 });
    s += beam([0, 3.65, 0], [0, 3.65, 7.4], [0.14, 0, 0], [0, 0.16, 0], "#6b4630", 120, { w: 3.6 });
    for (const z of ri) for (const sg of [-1, 1]) { const d = vnorm([-sg * 3.4, 1.0, 0]), hv = [-sg * d[1] * 0.17, -Math.abs(d[0]) * 0.17, 0], a = [sg * 3.4 + hv[0] / 2, 2.7 + hv[1] / 2, z], b = [hv[0] / 2, 3.7 + hv[1] / 2, z]; s += beam(a, b, [0, 0, 0.12], hv, "#6b4630", 140 + Math.round(z * 10) + sg, { w: 3.2 }); }
  }
  return s;
}
// ---- floor shadows, wall fixtures, furniture
const cshadow = (c, rx, rz, op = 0.45, y = 0.006) => { const P = P3(KK, Array.from({ length: 16 }, (_, i) => [c[0] + Math.cos(i / 16 * 6.2832) * rx, y, c[2] + Math.sin(i / 16 * 6.2832) * rz])); return P ? fp(P, "#120a06", `opacity="${op}"`) : ""; };
const rectXY = (x0, y0, x1, y1, z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
const ellXY = (cx, cy, rx, ry, z, N = 12) => Array.from({ length: N }, (_, i) => [cx + Math.cos(i / N * 6.2832) * rx, cy + Math.sin(i / N * 6.2832) * ry, z]);
function windowSvg(o, t) {
  const z = 7.385, NR = [0, 0, -1], D = LS.st === "D"; let s = lface(rectXY(-3.07, 0.93, -1.63, 2.27, z), "#4a2f22", NR, 300, { w: 3.6 });
  const panes = [[-3.0, -2.375, 1.6, 2.2], [-2.325, -1.7, 1.6, 2.2], [-3.0, -2.375, 1.0, 1.6], [-2.325, -1.7, 1.0, 1.6]].map(([x0, x1, y0, y1]) => [x0 + 0.02, x1 - 0.02, y0 + 0.02, y1 - 0.02]);
  panes.forEach(([x0, x1, y0, y1], k) => { const P = P3(KK, rectXY(x0, y0, x1, y1, z - 0.004)); if (!P) return; s += fp(P, D ? "#9fb0c8" : "#3a3f5c") + fp(P3(KK, rectXY(x0, (y0 + y1) / 2, x1, y1 - 0.02, z - 0.005)), D ? "#aebfd5" : "#3d4163");
    s += fp(P3(KK, [[x0, y0, z - 0.005], [x0 + (x1 - x0) * 0.5, y0, z - 0.005], [x0, y0 + (y1 - y0) * 0.45, z - 0.005]]), "#b9c9db", `opacity="${D ? 0.5 : 0.3}"`);
    if (k >= 2) for (let q = 0; q < 3; q++) { const bx = x0 + (q + 0.5) / 3 * (x1 - x0), pp3 = P3(KK, ellXY(bx, y0 + 0.03, (x1 - x0) / 5.5, 0.075 + 0.02 * h2(k, q), z - 0.006)); if (pp3) s += shape(pp3, "#C4BBC9", { seed: 310 + k * 4 + q, w: 2.4, col: SINK }); }
    for (let q = 0; q < 3; q++) { const u = (t * 0.1 + h2(k, q, 7)) % 1, fx = x0 + h2(k, q, 8) * (x1 - x0), fy = y1 - u * (y1 - y0), p = proj(KK, [fx, fy, z - 0.01]); if (p) s += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(Math.max(1.5, KK.f3 * 0.014 / toCam(KK, [fx, fy, z])[2]))}" fill="#D8E0EE" opacity="0.85"/>`; } });
  s += abox([-2.37, 1.0, z - 0.06], [-2.33, 2.2, z - 0.02], "#4a2f22", 330, { w: 2.6 }) + abox([-3.0, 1.58, z - 0.06], [-1.7, 1.62, z - 0.02], "#4a2f22", 335, { w: 2.6 });
  s += abox([-3.12, 0.9, 7.3], [-1.58, 0.95, 7.4], "#6b4630", 340, { w: 3 });
  for (let q = 0; q < 5; q++) { const P = P3(KK, ellXY(-3.0 + q * 0.3, 0.93, 0.18, 0.07, 7.42)); if (P) s += shape(P, "#C4BBC9", { seed: 350 + q, w: 2.4, col: SINK }); }
  return s;
}
function doorSvg(o) {
  const th = (o.door ?? (LS.st === "O" ? 0.85 : 0)) * 78 * Math.PI / 180, z = 7.38; let s = abox([2.14, 0, z - 0.04], [2.2, 2.2, 7.4], "#4a2c1b", 400, { w: 3 }) + abox([3.1, 0, z - 0.04], [3.16, 2.2, 7.4], "#4a2c1b", 402, { w: 3 }) + abox([2.14, 2.15, z - 0.04], [3.16, 2.22, 7.4], "#4a2c1b", 404, { w: 3 });
  if (th > 0.01) {
    s += lface(rectXY(2.2, 0, 3.1, 2.15, 7.395), "#a9bdd6", [0, 0, -1], 410, { w: 2.6, raw: true }); const fl = []; for (let q = 0; q < 8; q++) { const u = (q * 0.37 + (o.t || 0) * 0.5) % 1, p = proj(KK, [2.2 + h2(q, 1) * 0.9, 2.0 - u * 1.9, 7.3]); if (p) fl.push(`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(2 + h2(q, 2) * 2)}" fill="#fff" opacity="0.8"/>`); } s += fl.join("");
    const e = [3.1 - 0.9 * Math.cos(th), 7.4 - 0.9 * Math.sin(th)], nr = [-Math.sin(th), 0, -Math.cos(th)]; s += lface([[3.1, 0, 7.4], [e[0], 0, e[1]], [e[0], 2.15, e[1]], [3.1, 2.15, 7.4]], "#3a2418", nr, 420, { w: 3.6 });
    s += lines([[[3.1, 0.7, 7.4], [e[0], 0.7, e[1]]], [[3.1, 1.4, 7.4], [e[0], 1.4, e[1]]]], SINK, 1.6, 0.5);
  } else {
    s += lface(rectXY(2.2, 0, 3.1, 2.15, z), "#3a2418", [0, 0, -1], 410, { w: 3.6 }); const sm = []; for (let q = 1; q < 5; q++) sm.push([[2.2 + q * 0.18, 0, z - 0.005], [2.2 + q * 0.18, 1.62, z - 0.005]]); s += lines(sm, SINK, 1.6, 0.6);
    s += lface(rectXY(2.45, 1.68, 2.85, 2.08, z - 0.006), "#b9c9db", [0, 0, -1], 430, { w: 3, raw: true }) + lface(rectXY(2.2, 0, 3.1, 0.04, z - 0.01), "#8ea4c8", [0, 0, -1], 435, { w: 1, raw: true, line: false });
  }
  return s;
}
function pegSvg() { let s = ""; for (const z of [3.0, 3.33, 3.66, 4.0]) s += rod([3.38, 1.7, z], [3.26, 1.7, z], 0.035, "#6b4630", 500 + Math.round(z * 10), { ow: 3 });
  for (const [z, col] of [[3.0, "#3d2b26"], [3.66, "#5c4a3c"]]) s += lface([[3.37, 0.85, z - 0.2], [3.37, 0.85, z + 0.2], [3.37, 1.55, z + 0.17], [3.37, 1.68, z + 0.06], [3.37, 1.68, z - 0.06], [3.37, 1.55, z - 0.17]], col, [-1, 0, 0], 510 + Math.round(z * 10), { w: 3.4 }); return s; }
function stairSvg() { const x = -3.385; let s = lface([[x, 0, 2.6], [x, 0, 3.4], [x, 2.1, 3.4], [x, 2.1, 2.6]], "#140c09", [1, 0, 0], 600, { w: 4, raw: true });
  s += lface([[x, 0.9, 2.7], [x, 0.9, 3.0], [x, 1.9, 3.0], [x, 1.9, 2.7]], "#c97a34", [1, 0, 0], 601, { w: 1, raw: true, line: false }).replace(/<path d="([^"]*)" fill="#c97a34"/, `<path d="$1" fill="#c97a34" opacity="0.16"`);
  s += abox([-3.4, 0, 2.52], [-3.3, 2.18, 2.6], "#4a2c1b", 602, { w: 3 }) + abox([-3.4, 0, 3.4], [-3.3, 2.18, 3.48], "#4a2c1b", 604, { w: 3 }) + abox([-3.4, 2.1, 2.52], [-3.3, 2.18, 3.48], "#4a2c1b", 606, { w: 3 });
  s += lface([[-3.36, 2.1, 3.4], [-3.36, 2.1, 3.12], [-3.36, 1.2, 3.2], [-3.36, 0.15, 3.12], [-3.36, 0.15, 3.4]], "#6b4a3a", [1, 0, 0], 608, { w: 3.4 }) + rod([-3.36, 1.1, 3.4], [-3.36, 1.1, 3.13], 0.025, "#c9a23a", 610, { ow: 2 }); return s; }
const bottle = (fn, o, x, y, z) => wcard(fn, o, [x, y, z], 0.001, [0, 0, 1]);
function shelfSvg() {   // poison shelf on the back wall (boards x 0.4..2.4 at y 1.40 / 1.78, 0.22 deep)
  let s = ""; for (const y of [1.40, 1.78]) { s += abox([0.4, y, 0], [2.4, y + 0.04, 0.22], "#6b4630", 700 + Math.round(y * 10), { w: 3.4 }); for (const x of [0.55, 1.4, 2.25]) s += abox([x - 0.02, y - 0.16, 0], [x + 0.02, y, 0.14], "#4a2c1b", 710 + Math.round(x * 10), { w: 2.4 }); }
  const lo = [["propAntifreezeCan", 0.7], ["propTurpentine", 1.05], ["propLiniment", 1.4], ["propRatTin", 1.78], ["propWhiskey", 2.15]], up = [["propWhiskey", 0.6], ["propTumbler", 0.95], ["propTumbler", 1.15], ["propLiniment", 1.5], ["propTurpentine", 1.95]];
  for (const [f, x] of lo) s += bottle(f, {}, x, 1.44, 0.11); for (const [f, x] of up) s += bottle(f, {}, x, 1.82, 0.11); return s;
}
function wallFix(o, hide, t) {
  const H = (nm) => hide.includes(nm); let s = "";
  if (!H("window")) s += windowSvg(o, t);
  if (!H("door")) s += doorSvg({ ...o, t });
  if (!H("pegs")) s += pegSvg();
  if (!H("stair")) s += stairSvg();
  if (!H("shelf")) s += shelfSvg();
  if (!H("tab")) s += wcard("propTabSlate", {}, [2.95, 1.85 - 0.21, 0.02], 0.001, [0, 0, 1]);
  if (!H("clock")) s += wcard("propClock", { h: o.clock?.h ?? 8, m: o.clock?.m ?? 11 }, [0.35, 2.2 - 0.31, 7.38], 0.001, [0, 0, -1]);
  if (!H("score")) s += wcard("propScoreBoard", {}, [1.25, 2.1 - 0.3, 7.38], 0.001, [0, 0, -1]);
  if (!H("stock")) { s += abox([0.9, 1.51, 7.15], [2.0, 1.55, 7.4], "#6b4630", 800, { w: 3.4 }); for (const x of [1.05, 1.9]) s += abox([x - 0.02, 1.38, 7.3], [x + 0.02, 1.51, 7.4], "#4a2c1b", 802, { w: 2.4 });
    s += wcard("propAntifreezeCan", {}, [1.15, 1.55, 7.28], 0.001, [0, 0, -1]) + wcard("propLiniment", {}, [1.45, 1.55, 7.28], 0.001, [0, 0, -1]) + wcard("propRatTin", {}, [1.78, 1.55, 7.28], 0.001, [0, 0, -1]); }
  return s;
}
// ---- furniture (each returns svg; anchors chosen in barSet)
function backbar() {
  const c = "#5a3420"; let s = abox([-2.0, 0, 0], [2.6, 0.95, 0.45], c, 900, { w: 4, cols: [c, "#7a4a2a", c, c, "#46291a", "#46291a"] }); const sm = []; for (let x = -2.0 + 0.77; x < 2.6; x += 0.77) sm.push([[x, 0.08, 0.452], [x, 0.88, 0.452]]); sm.push([[-2.0, 0.88, 0.452], [2.6, 0.88, 0.452]]); s += lines(sm, SINK, 2, 0.7);
  s += cshadow([0.3, 0, 0.5], 2.4, 0.2, 0.4) ; return s; }
function lanternBB() { const p = [-1.75, 0.95, 0.25], q = proj(KK, [p[0], p[1] + 0.2, p[2]]); return wcard("propHandLantern", {}, p, 0.0009, null) + (q ? halo(q[0], q[1], KK.f3 * 0.5 / Math.max(0.5, toCam(KK, p)[2]), "#f2b45a", LS.st === "L" ? 0.14 : 0.3) : ""); }
function barSvg() {
  const c = "#5a3420", fc = "#6a432c"; let s = cshadow([0.3, 0, 1.7], 2.5, 0.4, 0.4);
  s += abox([-2.0, 0, 1.15], [2.6, 1.03, 1.72], c, 920, { w: 4, cols: [c, c, "#6a4a34", "#6a4a34", "#46291a", "#46291a"] });
  s += abox([-2.04, 1.03, 1.15], [2.64, 1.07, 1.80], "#8A4E26", 930, { w: 4 });
  const FZ = KK.C[2] < 1.45 ? 1.146 : 1.725;   // the bar face the camera sees: bartender side (z 1.15) from behind the bar, customer side otherwise
  const sm = []; for (let i = 1; i <= 4; i++) sm.push([[-2.0 + i * 0.92, 0.04, FZ], [-2.0 + i * 0.92, 1.0, FZ]]); for (let i = 0; i < 12; i++) { const x = -1.9 + h2(i, 77) * 4.4, y = 0.15 + h2(i, 78) * 0.7; sm.push([[x, y, FZ], [x + 0.2 + h2(i, 79) * 0.3, y + (h2(i, 80) - 0.5) * 0.05, FZ]]); }
  s += lines(sm, SINK, 1.8, 0.55);
  // fascia grain: long wobbling strokes + a rail line; bar top: grain along the length, dark inked near lip
  for (let i = 0; i < 34; i++) { const x = -1.95 + h2(i, 181) * 4.5, y = 0.08 + h2(i, 182) * 0.88, l = 0.25 + h2(i, 183) * 0.6; s += line3d([x, y, FZ], [x + l, y + (h2(i, 184) - 0.5) * 0.04, FZ], { w: 1.1, seed: 8100 + i, op: 0.75, taper: 0.3 }); }
  s += line3d([-2.0, 0.93, FZ], [2.6, 0.93, FZ], { w: 2.2, seed: 8160 }) + line3d([-2.0, 0.07, FZ], [2.6, 0.07, FZ], { w: 2.2, seed: 8161 });
  for (let i = 0; i < 30; i++) { const x = -2.0 + h2(i, 191) * 4.5, z = 1.17 + h2(i, 192) * 0.6, l = 0.4 + h2(i, 193) * 0.9; s += line3d([x, 1.0715, z], [Math.min(2.6, x + l), 1.0715, z + (h2(i, 194) - 0.5) * 0.02], { w: 1.1, seed: 8200 + i, op: 0.7, taper: 0.3 }); }
  s += line3d([-2.04, 1.07, 1.15], [2.64, 1.07, 1.15], { w: 6.5, seed: 8260 }) + line3d([-2.04, 1.03, 1.15], [2.64, 1.03, 1.15], { w: 3.6, seed: 8261 }) + line3d([-2.04, 1.07, 1.8], [2.64, 1.07, 1.8], { w: 4.2, seed: 8262 });
  const tl = []; for (let i = 1; i < 15; i++) tl.push([[-2.04 + i * 0.3, 1.071, 1.15], [-2.04 + i * 0.3, 1.071, 1.8]]); s += lines(tl, SINK, 1.6, 0.5);
  if (KK.C[2] > 1.72) { s += rod([-2.0, 0.2, 1.92], [2.6, 0.2, 1.92], 0.04, "#b98a3a", 940, { ow: 3 }); for (const x of [-1.8, -0.4, 1.0, 2.4]) s += rod([x, 0.2, 1.92], [x, 0.2, 1.72], 0.025, "#8a6a2a", 945 + Math.round(x * 10), { ow: 2 }); }
  if (!ghide("glasses")) for (const [x, z, r] of [[2.15, 1.5, 0.035], [1.95, 1.62, 0.03], [2.3, 1.36, 0.03], [1.78, 1.3, 0.035], [2.05, 1.7, 0.03], [1.5, 1.42, 0.03]]) { const P = P3(KK, ringW([x, 0, z], 1.073, r, 14)); if (P) s += ink(P, { w: 1.8, closed: true, seed: Math.round(x * 100 + z * 10), col: SINK, op: 0.55 }); }
  if (!ghide("barprops")) { const BT = 1.0725;   // props on the bar near the end stool (x 2.2, z 2.15): glass, bottle, second glass, rag
    s += cshadow([2.15, 0, 1.5], 0.07, 0.04, 0.4, BT) + cshadow([1.95, 0, 1.66], 0.07, 0.04, 0.4, BT) + cshadow([1.72, 0, 1.3], 0.07, 0.04, 0.4, BT);
    const rg = [[1.9, 1.24], [2.02, 1.2], [2.12, 1.25], [2.13, 1.35], [2.05, 1.4], [1.93, 1.37]].map(([x, z]) => [x, BT, z]); s += lface(rg, "#b9ad8c", [0, 1, 0], 8300, { w: 2.6 }) + line3d([1.94, BT, 1.3], [2.08, BT, 1.28], { w: 1.2, seed: 8301, op: 0.8 }) + line3d([1.97, BT, 1.36], [2.1, BT, 1.33], { w: 1.2, seed: 8302, op: 0.8 });
    s += wcard("propWhiskey", {}, [1.95, BT, 1.66], 0.0008, null) + wcard("propTumbler", { level: 0.35 }, [1.72, BT, 1.3], 0.0006, null) + wcard("propTumbler", { level: 0.5 }, [2.15, BT, 1.5], 0.0006, null); }
  if (LS.st !== "L") s += pool([1.9, 0, 1.5], 0.9, "#f2b45a", 0.34, 1.075); else s += pool([1.9, 0, 1.5], 0.9, "#f2b45a", 0.14, 1.075); return s;
}
let ghide = () => false;
function stoolSvg(x, z, i, wob) {
  const seat = DIM.seat, c = [x, 0, z]; let s = cshadow(c, 0.24, 0.2, 0.45);
  const lg = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [[x + a * 0.12, seat - 0.04, z + b * 0.12], [x + a * 0.17, 0, z + b * 0.17]]);
  const ord = lg.map((l, k) => [k, toCam(KK, l[1])[2]]).sort((a, b) => b[1] - a[1]); for (const [k] of ord) s += rod(lg[k][0], lg[k][1], 0.032, "#7a4a2a", 1000 + i * 10 + k);
  s += rod([x - 0.15, 0.28, z - 0.145], [x + 0.15, 0.28, z - 0.145], 0.022, "#7a4a2a", 1050 + i * 10) + rod([x - 0.15, 0.28, z + 0.145], [x + 0.15, 0.28, z + 0.145], 0.022, "#7a4a2a", 1052 + i * 10) + rod([x - 0.15, 0.28, z - 0.145], [x - 0.15, 0.28, z + 0.145], 0.022, "#7a4a2a", 1054 + i * 10) + rod([x + 0.15, 0.28, z - 0.145], [x + 0.15, 0.28, z + 0.145], 0.022, "#7a4a2a", 1056 + i * 10);
  s += cyl(c, seat - 0.05, 0.18, 0.18, 0.05, "#7a4a2a", 1060 + i, { w: 3.4 }) + disc(c, seat, 0.18, "#9a6840", 1070 + i, { w: 3.4 });
  if (wob && !ghide("wedge")) s += wcard("propWedge", {}, [x + 0.17, 0, z - 0.14], 0.0013, null); return s;
}
function chairSvg(cx, cz, i) {
  const tc = [-0.3, 4.5], fx = tc[0] - cx, fz = tc[1] - cz, m = Math.hypot(fx, fz), bx = -fx / m, bz = -fz / m, yaw = Math.atan2(bx, bz), col = "#5c3a26"; let s = cshadow([cx, 0, cz], 0.28, 0.26, 0.42);
  const lw = (a, b) => [cx + a * Math.cos(yaw) + b * Math.sin(yaw), cz - a * Math.sin(yaw) + b * Math.cos(yaw)];
  const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => { const p = lw(a * 0.18, b * 0.18); return [[p[0], 0.45, p[1]], [p[0], 0, p[1]]]; }), ord = legs.map((l, k) => [k, toCam(KK, l[1])[2]]).sort((a, b) => b[1] - a[1]);
  for (const [k] of ord) s += rod(legs[k][0], legs[k][1], 0.035, "#4a2c1b", 1100 + i * 10 + k);
  s += obox([cx, 0.45, cz], [0.42, 0.04, 0.42], yaw, col, 1130 + i * 8, { w: 3.4, cols: [col, "#7a4a2e", col, col, col, col] });
  const bc = lw(0, 0.19); s += obox([bc[0], 0.49, bc[1]], [0.42, 0.46, 0.04], yaw, col, 1140 + i * 8, { w: 3.4 }); return s;
}
function tableSvg() {
  const c = [-0.3, 0, 4.5]; let s = cshadow(c, 0.55, 0.5, 0.45) + cyl(c, 0, 0.26, 0.05, 0.04, "#4a2c1b", 1200, { w: 3 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s += rod([c[0] + a * 0.4, 0.71, c[2] + b * 0.4], [c[0] + a * 0.42, 0, c[2] + b * 0.42], 0.045, "#4a2c1b", 1210 + a + b * 2);
  s += cyl(c, 0.71, 0.6, 0.6, 0.05, "#7d4f30", 1220, { w: 3.8 }) + disc(c, 0.762, 0.6, "#8a5a38", 1221, { w: 3.6 }) + disc(c, 0.764, 0.5, "#425347", 1222, { w: 2.2 });
  s += LS.st === "L" ? pool([-0.3, 0, 4.5], 0.6, "#f2b45a", 0.1, 0.77) : pool([-0.3, 0, 4.5], 0.7, "#f2b45a", 0.34, 0.77); return s;
}
function lampSvg(c, rb, rt, h, name, on, o = {}) {   // pendant: cord to the roof + cone shade + bright mouth
  const roofY = 3.7 - Math.abs(c[0]) / 3.4, top = c[1] + h; let s = rod([c[0], top, c[2]], [c[0], roofY, c[2]], 0.012, "#6b5a48", o.seed, { ow: 2, lit: false });
  s += cyl([c[0], 0, c[2]], c[1], rb, rt, h, "#4a3c36", o.seed + 3, { raw: true, w: 4.4, lit: 0.6 }) + `<g/>`;
  const col = on ? "#f2b45a" : "#5a4a3c", P = P3(KK, ringW(c, c[1], rb * 0.96, 18)); if (P) s += shape(P, col, { seed: o.seed + 5, w: 3 }) + (on ? shape(P3(KK, ringW(c, c[1], rb * 0.6, 14)), "#ffd68a", { seed: o.seed + 6, line: false }) : "");
  const q = proj(KK, [c[0], c[1] - 0.05, c[2]]); if (q && on) s += halo(q[0], q[1], KK.f3 * rb * 6 / Math.max(0.6, toCam(KK, c)[2]), "#f2b45a", 0.5 * on); return s;
}
function stoveSvg(o, t) {
  const c = [-2.6, 0, 5.8]; let s = cshadow(c, 0.45, 0.45, 0.5);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s += rod([c[0] + a * 0.2, 0.14, c[2] + b * 0.2], [c[0] + a * 0.24, 0, c[2] + b * 0.24], 0.05, "#2e2622", 1300 + a + b * 3);
  s += cyl(c, 0.12, 0.26, 0.3, 0.16, "#4a3d38", 1310) + cyl(c, 0.28, 0.3, 0.31, 0.34, "#4a3d38", 1311) + cyl(c, 0.62, 0.31, 0.2, 0.3, "#4a3d38", 1312) + cyl(c, 0.92, 0.22, 0.24, 0.08, "#5a4a42", 1313, { w: 3.6 });
  s += cyl(c, 0.2, 0.31, 0.31, 0.05, "#3a2f2a", 1314, { w: 3 });
  const br = 1 + 0.08 * Math.sin(t * 4.8) + 0.04 * (noise1(5, 8)(t / 1.3) - 0.5); for (const f of [-0.42, -0.14, 0.14, 0.42]) { const a = (Math.PI * 1.5) + f * 0.9, rr = 0.311, px = (b) => [c[0] + Math.cos(a + b) * rr, 0, c[2] + Math.sin(a + b) * rr], w = 0.055; const P = P3(KK, [[px(-w)[0], 0.42, px(-w)[2]], [px(w)[0], 0.42, px(w)[2]], [px(w)[0], 0.7, px(w)[2]], [px(-w)[0], 0.7, px(-w)[2]]]); if (P && vdot([Math.cos(a), 0, Math.sin(a)], vsub(KK.C, c)) > 0) s += fp(P, f > 0 ? "#F2A33A" : "#F5B04A") + ink(P.concat([P[0]]), { w: 2.2, col: "#7a3a14", seed: 1320 + Math.round(f * 10) }); }
  const q = proj(KK, [c[0], 0.56, c[2] - 0.3]); if (q) s += halo(q[0], q[1], KK.f3 * 0.9 / Math.max(0.5, toCam(KK, c)[2]), "#e06a2a", 0.34 * br);
  return s;
}
function pipeSvg() { const b = [-2.6, 1.0, 5.8]; return rod([b[0], 2.5, b[2]], [b[0], 1.0, b[2]], 0.15, "#4a3d38", 1400, { ow: 5 }) + rod([b[0], 2.5, b[2]], [-3.4, 2.5, b[2]], 0.15, "#4a3d38", 1402, { ow: 5 }) + rod([-2.6, 2.28, 5.8 - 0.1], [-2.6, 2.4, 5.8 - 0.1], 0.17, "#2e2622", 1404, { ow: 3 }); }
function cratesSvg() { let s = cshadow([-1.0, 0, 7.1], 0.8, 0.4, 0.4), k = 0; const cr = (x0, y0, x1, y1) => { const c = "#8a6a48"; let q = abox([x0, y0, 6.8], [x1, y1, 7.4], c, 1500 + 6 * k++, { w: 3.6, cols: [c, "#9a7852", "#6a4f35", "#7a5c3f", "#5a4430", "#5a4430"] }); const sl = []; for (let i = 1; i < 3; i++) sl.push([[x0, y0 + (y1 - y0) * i / 3, 6.795], [x1, y0 + (y1 - y0) * i / 3, 6.795]]); return q + lines(sl, SINK, 2, 0.65); };
  return s + cr(-1.6, 0, -1.0, 0.65) + cr(-1.0, 0, -0.4, 0.65) + cr(-1.3, 0.65, -0.7, 1.3); }
function broomSvg() { return rod([3.2, 0.3, 7.2], [3.25, 1.5, 7.25], 0.03, "#8a6a48", 1600, { ow: 3 }) + cyl([3.2, 0, 7.2], 0, 0.1, 0.03, 0.32, "#a07a4a", 1602, { w: 3 }) + cshadow([3.2, 0, 7.2], 0.18, 0.15, 0.4); }
function scuttleSvg() { const c = [-2.6, 0, 6.5]; return cshadow(c, 0.22, 0.2, 0.4) + cyl(c, 0, 0.14, 0.18, 0.3, "#2e2622", 1610, { w: 3.4 }) + disc(c, 0.3, 0.18, "#1a1210", 1611, { w: 2.6, raw: true }); }
// ---- the set
export function barSet(K, t = 0, o = {}) {
  UID = 0; R.resetIds(); KK = K; LS = lightState(o, t); const hide = o.hide || []; ghide = (nm) => hide.includes(nm); const H = ghide, ink0 = PAL.ink; PAL.ink = SINK;
  try {
    let s = `<rect width="1080" height="1920" fill="#120d0b"/>` + shell(o, hide) + wallFix(o, hide, t);
    const st = LS.st, on = st === "L" ? 0 : 1, bl = st === "L" ? 0.4 : 1;
    // light pools on the floor (under the furniture)
    s += pool([-2.35, 0, 6.2], 1.5, "#3a3f5c", st === "D" ? 0.5 : 0.28);
    if (st !== "L") s += pool([-0.3, 0, 4.5], 1.4, "#f2b45a", 0.4); s += pool([2.0, 0, 1.9], 1.1, "#f2b45a", 0.36 * bl) + pool([-2.6, 0, 5.8], 0.9, "#e06a2a", 0.3);
    if (st === "L") { const lp = o.lantern || [-0.3, 0.8, 4.5]; s += pool([lp[0], 0, lp[2]], 1.4, "#f2b45a", 0.3); }
    if (st === "O") { const d = (o.door ?? 0.85); s += `<defs><linearGradient id="dp" gradientUnits="userSpaceOnUse" ${(() => { const a = proj(K, [2.65, 0, 7.4]), b = proj(K, [2.2, 0, 5.2]); return a && b ? `x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"` : ""; })()}><stop offset="0" stop-color="#8ea4c8" stop-opacity="0.62"/><stop offset="1" stop-color="#8ea4c8" stop-opacity="0"/></linearGradient></defs>` + (() => { const P = P3(K, [[2.2, 0.01, 7.4], [3.1, 0.01, 7.4], [3.3 - 0.8 * d, 0.01, 5.1], [1.7 + 0.4 * d, 0.01, 5.1]]); return P ? `<path d="${pth(P)}Z" fill="url(#dp)" style="mix-blend-mode:screen"/>` : ""; })(); }
    else if (!H("door")) { const P = P3(K, [[2.2, 0.01, 7.4], [3.1, 0.01, 7.4], [3.05, 0.01, 7.0], [2.25, 0.01, 7.0]]); if (P) s += `<path d="${pth(P)}Z" fill="#8ea4c8" opacity="0.28" style="mix-blend-mode:screen"/>`; }
    // depth-sorted furniture + actors
    const items = [], add = (nm, p, svg, bias = 0) => { if (svg && !H(nm)) items.push([toCam(K, p)[2] + bias, svg]); };
    add("crates", [-1.0, 0.5, 7.1], cratesSvg()); add("stove", [-2.6, 0.5, 5.8], stoveSvg(o, t)); add("pipe", [-2.6, 1.5, 5.8], pipeSvg()); add("broom", [3.2, 0.7, 7.2], broomSvg()); add("stove", [-2.6, 0.2, 6.5], scuttleSvg());
    if (!H("kettle")) add("kettle", [-2.6, 1.0, 5.8], wcard("propKettle", { t }, [-2.6, 0.99, 5.8], 0.001, null), -0.05);
    add("backbar", [0.3, 0.5, 0.22], backbar() + lanternBB()); add("bar", [0.3, 0.5, 1.45], barSvg());
    [-1.3, -0.4, 0.5, 1.35, 2.2].forEach((x, i) => add("stool" + i + "", [x, 0.4, 2.15], H("stools") ? "" : stoolSvg(x, 2.15, i, i === 4)));
    add("table", [-0.3, 0.4, 4.5], tableSvg()); if (!H("chairs")) [[-0.85, 5.0], [-0.3, 5.2], [0.25, 5.0], [-0.3, 3.8]].forEach(([x, z], i) => add("chairs", [x, 0.4, z], chairSvg(x, z, i)));
    const pg = LS.pend, bg = LS.barL; add("lamp", [1.6, 2.2, 1.5], lampSvg([1.6, 2.16, 1.5], 0.2, 0.07, 0.18, "lamp", st === "L" ? 0.4 : 1, { seed: 1700 })); add("pendant", [-0.3, 2.1, 4.5], lampSvg([pg[0], 2.05, 4.5], 0.25, 0.07, 0.2, "pendant", on, { seed: 1710 }));
    if (st === "L" || o.lantern) { const lp = o.lantern || [-0.3, 0.8, 4.5]; add("lantern", lp, wcard("propHandLantern", {}, lp, 0.001, null) + (proj(K, [lp[0], lp[1] + 0.2, lp[2]]) ? halo(...proj(K, [lp[0], lp[1] + 0.2, lp[2]]), K.f3 * 0.9 / Math.max(0.6, toCam(K, lp)[2]), "#f2b45a", 0.45) : "")); }
    for (const a of o.actors || []) { const S = proj(K, a.at); if (!S) continue; const k = K.f3 / toCam(K, a.at)[2]; items.push([toCam(K, a.sort || a.at)[2] + (a.bias || 0), a.draw({ K, pos: a.at, S, k, scale: k, t, light: st, shadow: (rx = 0.3, rz = 0.2, op = 0.45) => cshadow(a.at, rx, rz, op, a.at[1] + 0.006) })]); }
    items.sort((a, b) => b[0] - a[0]); s += items.map((i) => i[1]).join("");
    // light cones (screen blend), dust-free
    const cone = (c, rb, rf, op) => { const A = P3(K, ringW(c, c[1], rb, 14)), B = P3(K, ringW([c[0], 0, c[2]], 0.02, rf, 18)), a = proj(K, c), b = proj(K, [c[0], 0.02, c[2]]); if (!A || !B || !a || !b) return ""; const id = uid("lc"); return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"><stop offset="0" stop-color="#f2b45a" stop-opacity="${op}"/><stop offset="1" stop-color="#f2b45a" stop-opacity="${n(op * 0.3)}"/></linearGradient></defs><path d="${pth(hull(A.concat(B)))}Z" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
    if (!H("lamp")) s += cone([1.6, 2.1, 1.5], 0.2, 1.0, 0.1 * bl); if (!H("pendant") && st !== "L") s += cone([-0.3, 1.95, 4.5], 0.25, 1.3, 0.1);
    { const id = uid("vg"); s += `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="540" cy="900" r="1250" gradientTransform="translate(540 900) scale(0.62 1) translate(-540 -900)"><stop offset="0.35" stop-color="#0c0604" stop-opacity="0"/><stop offset="0.75" stop-color="#0c0604" stop-opacity="${VIG[0]}"/><stop offset="1" stop-color="#0c0604" stop-opacity="${VIG[1]}"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`; }   // dark corners as in the flat
    return s;
  } finally { PAL.ink = ink0; }
}
