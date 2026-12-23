// The ladle (Funayurei): THE TOWER from the side (shot 15c) and THE WELL straight down (shot 2b): whole drowned men standing on each other's shoulders. Designer T, 23 Dec 2026. Truth: crop-tower, monster-sheet.
// ============================== USAGE ==============================
//   import { tower, well } from "./folklore/cast/fy-tower.mjs";      FY.resetIds() + FY.mood("under") first (both are under-water pictures and bring their own water: a whole frame, no set needed)
//   tower(t, { bend: 0..1 | (t) => 0..1 (all of them lean towards the boat like weed in a current, from the top down; as a function every man follows the one above him 0.2 s later: best; about 1.1 s long),
//              sway: 1 (their one slow rhythm), hull: true (a dark shape) | svg string (B's hull, drawn between the towers and the water) | false, lamp: 0..1 (the lantern's warm glow through the surface; 1), bg: true }) -> svg
//   well(t, { fall: 0..1 (the camera falls through the first two layers; feed it linear-ish, 2-2.6 s), turn: 1 (layers turn slowly against each other), lamp: 0..1 (the last warm shimmer, first ring only; 1), bg: true }) -> svg
// ===================================================================
// How it is made: one man is typed point by point off crop-tower (crop px, origin = where he stands) and cut into overlapping symbols; the tower places them from the lowest man up, each one on the shoulders below him.
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
import { hand, path, poly, sample, tubePts, taperLine, f1, l2, ease } from "./fy-hands.mjs";
import { deadHead, shells, shell } from "./fy-dead-head.mjs";
const { M, E, hash, clamp, lerp, mix } = FY, D = Math.PI / 180, TAU = Math.PI * 2;
export const SWAY = (t) => Math.sin(t / 4.2 * TAU);   // the ONE rhythm of the dead
const P0 = (d, f, x = "") => d ? `<path d="${d}" fill="${f}"${x}/>` : "";
const LN = (pts, w, c, x = "") => `<path d="${path(pts, false)}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round"${x}/>`;

// ---------- one man, crop px of crop-tower (head 126 px = 1 hh); he stands at [460, 745]
const HH = 126, STEP = 422 / HH, c0 = (p) => [(p[0] - 460) / HH, (p[1] - 745) / HH, p[2]];
const T = (a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push(c0([a[i], a[i + 1]])); return r; };
const TORSO = T([352, 250, 420, 240, 466, 262, 500, 302, 520, 380, 532, 455, 540, 505, 470, 512, 404, 505, 405, 430, 400, 330, 372, 280]);
const PANL = T([362, 252, 392, 290, 405, 334, 412, 392, 410, 477, 408, 540, 397, 570, 383, 555, 366, 560, 347, 544, 339, 560, 312, 551, 326, 502, 334, 452, 329, 396, 322, 330, 318, 285, 340, 262]);
const PANR = T([436, 254, 468, 266, 491, 302, 508, 352, 520, 415, 535, 477, 545, 540, 556, 528, 566, 541, 581, 536, 569, 505, 556, 471, 549, 415, 542, 360, 530, 305, 512, 270, 478, 252]);
const LEGL = T([406, 505, 470, 512, 474, 545, 476, 588, 462, 625, 443, 674, 432, 660, 424, 670, 412, 655, 398, 654, 404, 610, 402, 560]);
const LEGR = T([456, 510, 545, 505, 562, 546, 596, 590, 583, 635, 565, 680, 552, 668, 540, 673, 528, 660, 512, 660, 530, 625, 536, 605, 500, 590, 462, 566]);
const FOOTL = T([404, 640, 432, 648, 420, 690, 402, 716, 408, 742, 404, 764, 384, 770, 362, 766, 352, 744, 350, 722, 372, 700, 392, 676]);
const FOOTR = T([518, 650, 546, 656, 536, 690, 540, 712, 560, 744, 558, 758, 540, 763, 520, 748, 500, 728, 486, 712, 500, 692, 512, 674]);
const NECK = T([332, 204, 354, 232, 372, 256, 384, 290, 440, 300, 462, 280, 440, 258, 414, 222, 398, 184, 366, 172]);
const SHL = c0([330, 318]), SHR = c0([528, 306]), L1 = 0.86, L2 = 1.12;
// ribs: [y at the breastbone, y at the side, how far out], both sides
const RIBS = [[292, 300, 40], [308, 320, 47], [324, 340, 52], [340, 360, 55], [356, 380, 57], [372, 400, 58]];
// the thrown-back head, upright three-quarter to the right, hh round its own centre
const HEAD = [[0, -0.5], [0.17, -0.47], [0.29, -0.33], [0.325, -0.17], [0.285, -0.07], [0.325, 0.03], [0.265, 0.15], [0.25, 0.3], [0.215, 0.5], [0.08, 0.575], [-0.05, 0.45], [-0.13, 0.24], [-0.2, 0.04], [-0.34, -0.03], [-0.42, -0.22], [-0.31, -0.42], [-0.14, -0.495]];
const EYE1 = [[0.03, -0.225], [0.125, -0.175], [0.145, -0.06], [0.075, 0.025], [-0.035, 0.01], [-0.09, -0.08], [-0.06, -0.185]];
const EYE2 = [[0.255, -0.215], [0.305, -0.13], [0.29, -0.02], [0.235, 0.015], [0.2, -0.07], [0.21, -0.18]];
const MOUTH = [[0.15, 0.13], [0.22, 0.2], [0.225, 0.35], [0.165, 0.47], [0.08, 0.45], [0.045, 0.32], [0.075, 0.18]];
const NOSE = [[0.195, 0.035], [0.225, 0.085], [0.185, 0.1], [0.155, 0.08]], HOL = [[-0.13, 0.12], [0.0, 0.13], [0.06, 0.24], [0.04, 0.4], [-0.04, 0.36], [-0.1, 0.25]];
const HSH = [[-0.42, -0.2], [-0.27, -0.1], [-0.15, 0.06], [-0.05, 0.3], [0.05, 0.5], [0.13, 0.545], [0.08, 0.575], [-0.05, 0.45], [-0.13, 0.24], [-0.2, 0.04], [-0.34, -0.03]];

// ---------- a man as SYMBOLS (100 units = 1 hh), built once per frame; a tower places them with matrices, so 40 men cost little and every one leans, reaches and nods by himself
const U = 100, W = (p) => p[2] ? [p[0] * U, p[1] * U, 1] : [p[0] * U, p[1] * U];
function parts(t, v, far) {
  const dep = far ? 0.45 : 0, C = (key) => far ? mix(M[key], M.fog2, 0.55) : M[key], INK = far ? mix(E.ink, M.fog2, 0.6) : E.ink, w = far ? 3 : 2.7, k = U, P = (a) => path(a.map(W)), S = (d, f) => P0(d, f, ` stroke="${INK}" stroke-width="${f1(w * 2)}" paint-order="stroke" stroke-linejoin="round"`);
  const h1 = (i) => hash(v * 7.31 + i * 3.7), robe = far ? C("robe") : mix(M.robe, M.robeL, 0.16), robeD = C("robeD"), robeL = C("robeL"), sk = far ? C("dskin") : mix(M.dskin, M.dskinL, 0.5), skS = far ? C("dskinS") : mix(M.dskinS, M.dskin, 0.3), skD = C("dskinD"), skL = C("dskinL"), hole = C("hole"), tr = mix(robe, C("far1D"), 0.55), trD = mix(robeD, hole, 0.25), dash = ` stroke-dasharray="7 5"`;
  const L = (a, ww, c, x) => LN(T(a).map(W), ww, c, x), F = (a, c, x) => P0(P(T(a)), c, x), out = {};
  let s = S(P(FOOTL), sk) + S(P(FOOTR), sk);
  if (!far) { s += F([392, 676, 372, 700, 350, 722, 352, 744, 362, 766, 372, 768, 366, 742, 380, 715, 402, 690], skS) + F([512, 674, 500, 692, 486, 712, 500, 728, 512, 728, 504, 710, 518, 690], skS);
    s += [[374, 757, 377, 768], [388, 757, 390, 769], [536, 744, 543, 755], [547, 742, 552, 752]].map((q) => L(q, 2.2, INK)).join(""); }
  s += S(P(LEGR), tr) + S(P(LEGL), tr);
  if (!far) s += F([456, 512, 480, 545, 540, 585, 552, 610, 540, 640, 528, 662, 512, 660, 530, 625, 536, 605, 500, 590, 462, 566], trD) + F([406, 505, 425, 520, 420, 580, 428, 625, 418, 662, 398, 654, 404, 610, 402, 560], trD) + F([438, 578, 458, 575, 470, 592, 460, 612, 440, 616, 430, 598], C("robeP")) + (h1(2) > 0.4 ? F([564, 582, 584, 586, 588, 606, 574, 624, 560, 612], C("robeP")) : "") + L([446, 640, 462, 600, 468, 560], 2, robeL, ' opacity=".6"') + L([560, 660, 580, 612, 572, 570], 2, robeL, ' opacity=".6"');
  out.legs = s;
  s = S(P(T([340, 262, 420, 250, 500, 262, 535, 320, 548, 420, 566, 520, 540, 530, 400, 536, 330, 540, 336, 440, 326, 320])), robeD) + S(P(TORSO), sk);
  if (!far) {
    s += F([396, 296, 430, 300, 452, 320, 452, 372, 428, 392, 416, 420, 422, 465, 440, 500, 406, 505, 408, 430, 402, 340], skD) + F([470, 300, 492, 304, 512, 355, 524, 420, 534, 480, 536, 505, 505, 500, 516, 462, 512, 416, 492, 390, 468, 372, 466, 320], skD);
    const br = (y0, y1, dx, sd) => { const m = 461, e = m + sd * dx + (sd > 0 ? y1 - 300 : 0) * 0.16; return tubePts(sample(T([m + sd * 5, y0, m + sd * dx * 0.42, y0 - 6, m + sd * dx * 0.82, y0 + 4, e, y1]).map(W), 2), (u) => 4.4 - 1.6 * u, { tip: true }); };
    s += P0(RIBS.map(([a, b, d]) => path(br(a, b, d, -1)) + path(br(a, b, d, 1))).join(""), sk) + F([452, 282, 468, 280, 470, 330, 467, 384, 455, 384, 452, 330], skL);
    const hc = [470, 430], ring = (r, dx = 0, dy = 0) => Array.from({ length: 12 }, (_, i) => [hc[0] + dx + Math.cos(i / 12 * TAU) * r * 0.95, hc[1] + dy + Math.sin(i / 12 * TAU) * r]).flat();
    s += S(P(T(ring(41))), skS) + P0(Array.from({ length: 19 }, (_, i) => { const a = i / 19 * TAU + h1(i + 60) * 0.25, low = Math.sin(a) * 0.5 + 0.5, q = (2.2 + 3.6 * low) * (0.65 + 0.8 * h1(i)), rr = 36 + 6 * h1(i + 80); if (h1(i + 50) > 0.55 + 0.6 * low) return ""; return P(T(Array.from({ length: 5 }, (_, j) => [hc[0] + Math.cos(a) * rr * 0.95 + Math.cos(j * 1.257 + i) * q * (j % 2 ? 1.2 : 0.85), hc[1] + Math.sin(a) * rr + Math.sin(j * 1.257 + i) * q]).flat())); }).join(""), mix(C("shell"), sk, 0.3), ` stroke="${INK}" stroke-width="1.7"`);
    s += S(P(T(ring(33))), skD) + F(ring(29, -5, 1), hole) + S(P(T([404, 492, 470, 500, 538, 488, 542, 512, 470, 526, 404, 514])), robeD) + L([406, 502, 470, 511, 538, 499], 1.6, robeL, ' opacity=".25"');
  } else s += F([438, 430, 456, 396, 486, 396, 500, 430, 486, 464, 456, 464], hole);
  out.trunk = s;
  // front panels, neck, rope, the water out of the hole
  s = S(P(PANL), robe); if (!far) s += F([392, 290, 405, 334, 412, 392, 410, 477, 408, 540, 397, 566, 392, 500, 394, 420, 386, 340, 372, 285], robeD) + F([326, 330, 338, 400, 342, 452, 334, 500, 322, 548, 312, 551, 326, 502, 334, 452, 329, 396, 322, 350], robeD) + L([350, 300, 356, 380, 350, 470, 334, 540], 2.3, robeL, dash) + L([372, 285, 386, 340, 394, 420, 392, 500, 384, 552], 2.2, INK) + F([340, 478, 362, 474, 366, 498, 352, 516, 336, 506], C("robeP")) + L([336, 400, 345, 440, 338, 480], 2, INK) + L([322, 292, 338, 270, 360, 262], 3.4, mix(robeL, M.glint, 0.4));
  s += S(P(PANR), robe); if (!far) s += F([478, 252, 512, 270, 530, 305, 542, 360, 549, 415, 556, 471, 569, 505, 578, 534, 566, 538, 552, 500, 536, 430, 526, 360, 508, 300], robeD) + L([452, 262, 480, 290, 500, 345, 514, 412, 530, 480, 540, 528], 2.2, INK) + L([470, 258, 498, 285, 518, 345, 530, 420, 548, 490, 558, 525], 2.3, robeL, dash) + L([442, 254, 470, 257, 494, 272], 3, mix(robeL, M.glint, 0.4));
  s += S(P(NECK), sk);
  if (!far) { s += F([322, 205, 352, 232, 372, 256, 384, 290, 402, 294, 392, 250, 370, 215, 350, 192], skS) + L([372, 205, 400, 245, 432, 282], 2.2, INK) + L([350, 212, 385, 250, 410, 290], 1.8, INK) + (v % 2 ? L([366, 262, 398, 258, 442, 238], 9.5, INK) + L([366, 262, 398, 258, 442, 238], 5.5, C("drope")) + L([392, 262, 398, 300, 392, 330 + 3 * Math.sin(t * 1.5 + v)], 7.5, INK) + L([392, 262, 398, 300, 392, 330 + 3 * Math.sin(t * 1.5 + v)], 4, C("drope")) : "");
    const z = (i) => Math.sin(t * 3.1 + i * 1.3 + v) * 3, ln = 60 + 40 * h1(12);
    s += F([452, 463, 466, 467, 480, 466, 479 + z(1), 488, 476 + z(0), 520 + ln * 0.5, 473 + z(2), 560 + ln, 470 + z(2), 520 + ln * 0.5, 467 + z(1), 492, 463 + z(0), 505, 459 + z(1), 540 + ln * 0.2, 456 + z(1), 505, 455 + z(0), 480], C("glint"), ' opacity=".9"') + F([483, 466, 492, 461, 491 + z(1), 484, 489 + z(2), 512 + ln * 0.4, 486 + z(2), 500], C("glint"), ' opacity=".8"') + L([461, 470, 462 + z(1), 495, 459 + z(1), 520], 1.8, C("foam")) + L([474, 470, 474 + z(1), 500, 473 + z(2), 530 + ln * 0.6], 1.8, C("foam")); }
  out.front = s;
  // the head, round its own neck joint [0, 0]; crown to the left, face to the light
  const hr = (-52 - 14 * h1(13)) * D, hz = 1.06, Hq = (p) => [((p[0] + 0.13) * Math.cos(hr) - (p[1] - 0.25) * Math.sin(hr)) * U * hz, ((p[0] + 0.13) * Math.sin(hr) + (p[1] - 0.25) * Math.cos(hr)) * U * hz], HP = (a) => path(a.map(Hq));
  const hang = ([x, y], len, i) => { const p = Hq([x, y]), sw = Math.sin(t * 1.5 + i + v) * 5; return [p, [p[0] - 5 + sw * 0.4, p[1] + len * 50], [p[0] - 2 + sw, p[1] + len * U]]; };
  s = v % 4 === 3 ? "" : P0([[-0.41, -0.2, 0.62], [-0.38, -0.32, 0.8], [-0.36, -0.08, 0.5], [-0.28, -0.02, 0.62], [-0.2, 0.03, 0.42]].map(([x, y, l], i) => path(tubePts(hang([x, y], l * (0.8 + 0.5 * h1(20 + i)), i), (z) => lerp(7, 1.2, z), { root: true }))).join(""), C("dhair"));
  s += S(HP(HEAD), sk);
  if (!far) s += P0(HP(HSH), skS) + P0(HP(HOL), skD) + P0(HP([[0.03, -0.44], [0.17, -0.42], [0.25, -0.3], [0.12, -0.33], [-0.05, -0.38]]), skL);
  s += P0(HP(EYE1) + HP(EYE2) + HP(MOUTH) + (far ? "" : HP(NOSE)), hole, far ? "" : ` stroke="${mix(skD, INK, 0.5)}" stroke-width="3"`);
  const dot = (p, r) => { const q = Hq(p); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${r}" fill="${far ? C("dskinL") : E.pin}"/>`; }; s += dot([0.07, -0.1], 2.7) + dot([0.262, -0.11], 2.1);
  if (!far) { s += S(HP([[-0.17, -0.03], [-0.12, -0.08], [-0.09, -0.01], [-0.11, 0.08], [-0.17, 0.08]]), skS);
    s += Array.from({ length: 5 }, (_, i) => { const p = Hq([-0.24 + 0.1 * i + 0.04 * h1(i + 30), -0.3 - 0.1 * h1(i + 34)]), r = 2.8 + 2 * h1(i + 40); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="${C("shell")}" stroke="${INK}" stroke-width="2"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * 0.35)}" fill="${INK}"/>`; }).join(""); }
  out.head = s;
  return out;
}
// the arm, once for all: sleeve lies along +x from the shoulder, the hanging side is +y; the forearm lies along +x from the elbow and ends in H's hand
function armParts(t, far) {
  const C = (key) => far ? mix(M[key], M.fog2, 0.55) : M[key], INK = far ? mix(E.ink, M.fog2, 0.6) : E.ink, w = far ? 3 : 2.7, S = (P, f) => P0(path(P.map(W)), f, ` stroke="${INK}" stroke-width="${f1(w * 2)}" paint-order="stroke" stroke-linejoin="round"`), robe = far ? C("robe") : mix(M.robe, M.robeL, 0.16), robeD = C("robeD"), robeL = C("robeL"), sk = far ? C("dskin") : mix(M.dskin, M.dskinL, 0.5), skS = far ? C("dskinS") : mix(M.dskinS, M.dskin, 0.3), L = (P, ww, c, x) => LN(P.map(W), ww, c, x), z = Math.sin(t * 1.5) * 0.02;
  const back = S([[0.6, -0.16], [0.84, -0.2], [1.03, 0.1], [1.0, 0.5 + z], [0.84, 0.56 + z], [0.74, 0.2]], mix(robeD, C("hole"), 0.35));
  let sl = S([[-0.2, -0.3], [0.15, -0.24], [0.5, -0.2], [0.86, -0.25, 1], [0.84, 0.05], [0.88, 0.3], [0.97, 0.54 + z, 1], [0.86, 0.49 + z, 1], [0.8, 0.6 + z, 1], [0.7, 0.52 + z, 1], [0.42, 0.55], [0.12, 0.58], [-0.15, 0.42]], robe);
  if (!far) { sl += P0(path([[0.1, 0.55], [0.28, 0.22], [0.6, 0.18], [0.84, 0.12], [0.88, 0.3], [0.95, 0.5 + z], [0.86, 0.46 + z], [0.8, 0.56 + z], [0.7, 0.49 + z], [0.42, 0.52]].map(W)), robeD) + L([[0.0, -0.25], [0.3, -0.19], [0.56, -0.16], [0.81, -0.2]], 4, mix(robeL, M.glint, 0.4)) + L([[0.75, -0.14], [0.76, 0.1], [0.81, 0.4]], 2.3, robeL, ' stroke-dasharray="7 5"') + L([[0.02, -0.05], [0.22, 0.12], [0.3, 0.34]], 2.2, INK) + L([[0.34, -0.1], [0.46, 0.06], [0.5, 0.2]], 2, INK) + P0(path([[0.36, 0.34], [0.58, 0.31], [0.66, 0.41], [0.55, 0.49], [0.38, 0.47]].map(W)), C("robeP"));
    for (let i = 0; i < 3; i++) { const x = [0.42, 0.72, 0.93][i] * U, y = [55, 53, 54][i], q = Math.sin(t * 2.6 + i * 2) * 2, l = [22, 34, 17][i]; sl += `<path d="M${x - 3} ${y}q${f1(2 + q)} ${l / 2} ${f1(2 + q)} ${l}q2 ${-l / 2} 3 ${-l}Z" fill="${M.glint}" opacity=".75"/>`; } }
  const hd = hand("open", { x: U * L2, y: 0, k: U * 0.98, ang: 8, side: -1, fdir: 0, t, plain: true, wet: 0, fore: 0.04, lw: w, far: 0, tone: { f: sk, s: skS, d: mix(skS, sk, 0.15), l: C("dskinL"), i: INK }, light: [0.2, 1] }), fa = tubePts([[-10, 0], [35, 1], [75, 0], [U * L2, 0]], (u) => lerp(14.5, hd.at.hw - 0.8, u), { tip: false, root: true });
  const fore = P0(path(fa), sk, ` stroke="${INK}" stroke-width="${f1(w * 2)}" paint-order="stroke"`) + (far ? "" : P0(path([[-8, 13], [30, 14], [70, 10], [109, 8], [90, 5], [70, 4], [30, 5], [-8, 4]]), skS) + LN([[20, -3], [55, -2], [88, -3]], 1.6, skS)) + hd.svg + P0(path(tubePts([[96, 0], [104, 0], [U * L2, 0]], () => hd.at.hw - 1.8, { tip: false })), sk);
  return { back, sl, fore };
}
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
const RT = (x, y, deg, sx = 1, sy = sx) => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return [c * sx, s * sx, -s * sy, c * sy, x, y]; };
const ap = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
const f4 = (v) => { const q = Math.round(v * 1e4) / 1e4; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
const use = (id, m) => `<use href="#${id}" transform="matrix(${m.slice(0, 4).map(f4).join(" ")} ${f1(m[4])} ${f1(m[5])})"/>`;
const NJ = [c0([362, 206])[0] * U, c0([362, 206])[1] * U];
// ---------- the towers
const HULL = FP.VIEWS.TOWER.hull;
function column(t, c, st, K) {
  const bendAt = (d) => typeof st.bend === "function" ? ease(st.bend(t - 0.2 * d)) : ease(clamp((st.bend ?? 0) * 1.6 - 0.12 * d)), sx = c.mir ? -1 : 1, N = c.n;
  // from the lowest man up: each stands on the shoulders of the one below, leaning a little more
  const ks = Array.from({ length: N }, (_, j) => c.k * 0.925 ** j), men = []; let y = c.top + 5.35 * c.k; for (let j = 1; j < N; j++) y += STEP * ks[j];
  let p = [c.x + (hash(c.seed + 3) - 0.5) * 20, y];
  for (let j = N - 1; j >= 0; j--) {
    const b = bendAt(j), up = (N - j) / N, fix = (hash(c.seed * 3.1 + j * 1.7) - 0.5) * 7, a = SWAY(t) * 0.9 * up * (st.sway ?? 1) + fix * (1 - b * 0.6) + c.lean * b * up ** 0.8, m = RT(p[0], p[1], a, sx * ks[j] / U, ks[j] / U);
    men[j] = { m, b, a, k: ks[j], j, v: (c.seed + j * 3) % K.n }; p = ap(m, [(c0([460, 323])[0]) * U, -STEP * U]);
  }
  const sh = (m, S0) => ap(m, [S0[0] * U, S0[1] * U]);
  const body = men.map((q) => {
    const id = K.id[q.v], o = q.m, h1 = (i) => hash(c.seed * 5.3 + q.j * 7.7 + i * 3.7), lag = SWAY(t - 0.35) * 2.2, u = q.b, arm = (sd) => {
      const S0 = sd < 0 ? SHL : SHR, g = sh(o, S0), tgt = [HULL.x + (c.x - HULL.x) * 0.3 + sd * sx * 26, HULL.y + 70 - q.j * 30], aim = Math.atan2(tgt[1] - g[1], (tgt[0] - g[0]) * sx) / D - q.a * sx, near = (z, b) => b + ((z - b + 540) % 360 + 360) % 360 - 180;
      const rest = sd < 0 ? [194 + 8 * h1(4), 247 + 8 * h1(5)] : [-14 - 9 * h1(6), -62 - 8 * h1(7)], a1 = lerp(rest[0], near(aim + sd * 22, rest[0]), u) + lag, a2 = lerp(rest[1], near(aim - sd * 5, rest[1]), u) + lag * 1.6 + Math.sin(t * 1.1 + q.v * 2) * 0.8;
      const m1 = mul(o, RT(S0[0] * U, S0[1] * U, a1, 1, sd < 0 ? -1 : 1)), El = [(S0[0] + Math.cos(a1 * D) * L1) * U, (S0[1] + Math.sin(a1 * D) * L1) * U], m2 = mul(o, RT(El[0], El[1], a2, 1, sd < 0 ? -1 : 1));
      return use(K.arm + "b", m1) + use(K.arm + "f", m2) + use(K.arm + "s", m1); };
    return { legs: use(id + "l", o), body: use(id + "t", o) + arm(-1) + arm(1) + use(id + "p", o), head: use(id + "h", mul(o, RT(NJ[0], NJ[1], u * -7 + SWAY(t - 0.2) * 2 + (h1(9) - 0.5) * 10))) };
  });
  let s = body[N - 1].legs + body[N - 1].body; for (let j = N - 1; j > 0; j--) s += body[j - 1].legs + body[j - 1].body + body[j].head; return s + body[0].head;
}
function kit(t, n, far) {
  const g = FY.uid(far ? "tf" : "t"), id = [], a = armParts(t, far); let d = `<g id="${g}b">${a.back}</g><g id="${g}s">${a.sl}</g><g id="${g}f">${a.fore}</g>`;
  for (let v = 0; v < n; v++) { const p = parts(t, v, far), i = g + v; id.push(i); d += `<g id="${i}l">${p.legs}</g><g id="${i}t">${p.trunk}</g><g id="${i}p">${p.front}</g><g id="${i}h">${p.head}</g>`; }
  return { id, arm: g, n, defs: `<defs>${d}</defs>` };
}
export function tower(t, st = {}) {
  const V = FP.VIEWS.TOWER, main = V.towers.map((q, i) => ({ x: q.x, k: q.k, n: 6, top: V.topY + [10, 60, 85, 25][i], lean: [17, 6, -6, -17][i], mir: q.x > 540, seed: [1, 9, 4, 15][i] }));
  const back = [{ x: 70, k: 46, top: 700, lean: 11, seed: 3 }, { x: 310, k: 50, top: 660, lean: 7, seed: 6 }, { x: 545, k: 48, top: 690, lean: 1, seed: 11 }, { x: 775, k: 50, top: 670, lean: -7, seed: 8, mir: true }, { x: 1015, k: 45, top: 705, lean: -11, seed: 2, mir: true }].map((c) => ({ ...c, n: 8 }));
  const K = kit(t, 4, false), F = kit(t, 2, true), rect = (f, x = "") => `<rect width="1080" height="1920" fill="${f}"${x}/>`;
  let s = K.defs + F.defs + (st.bg === false ? "" : water(t, st));
  s += back.map((c) => column(t, c, st, F)).join("") + rect(M.fog2, ' opacity=".35"');
  if (st.hull !== false) s += typeof st.hull === "string" ? st.hull : hullShape(t);
  const id = FY.uid("g"), veil = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".38" stop-color="${M.deep}" stop-opacity="0"/><stop offset=".62" stop-color="${M.deep}" stop-opacity=".42"/><stop offset=".84" stop-color="${M.deep}" stop-opacity=".86"/><stop offset="1" stop-color="${M.deep}"/></linearGradient>`;
  s += silt(t, 26, 3) + column(t, main[0], st, K) + column(t, main[3], st, K) + rect(M.fog2, ' opacity=".28"') + column(t, main[1], st, K) + column(t, main[2], st, K) + veil + rect(`url(#${id})`);
  return s + silt(t, 16, 8, 1.8);
}
function water(t, st) {
  const a = FY.uid("g"), b = FY.uid("g"), lamp = st.lamp ?? 1, fl = 1 + 0.05 * Math.sin(t * 2.3) + 0.03 * Math.sin(t * 5.1);
  let s = `<linearGradient id="${a}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(M.sea, M.deep, 0.35)}"/><stop offset=".24" stop-color="${mix(M.seaL, M.sea, 0.35)}"/><stop offset=".5" stop-color="${M.fog2}"/><stop offset="1" stop-color="${M.deep}"/></linearGradient><radialGradient id="${b}"><stop offset="0" stop-color="${E.lampL}" stop-opacity=".75"/><stop offset=".25" stop-color="${E.lamp}" stop-opacity=".42"/><stop offset="1" stop-color="${E.lamp}" stop-opacity="0"/></radialGradient><rect width="1080" height="1920" fill="url(#${a})"/>`;
  // light falls in slow shafts
  s += `<g fill="${M.glint}" opacity=".1">${[[-190, 60, 0], [-60, 90, 1], [80, 70, 2], [210, 50, 3]].map(([x, w, i]) => { const z = Math.sin(t * 0.5 + i * 1.7) * 26, e = x * 2.6 + z; return `<path d="M${f1(540 + x)} 440L${f1(540 + x + w * 0.7)} 440L${f1(540 + e + w * 2.4)} 1500L${f1(540 + e - w)} 1500Z"/>`; }).join("")}</g>`;
  // the surface from below: long bright wrinkles that run
  for (let i = 0; i < 26; i++) { const d = hash(i * 2.7), y = 455 - d * d * 330, sp = 0.35 + 0.6 * (1 - d), x = ((hash(i * 5.3) * 1300 + t * 22 * sp * (i % 2 ? 1 : -1)) % 1300 + 1300) % 1300 - 110, w = 60 + 150 * d + 30 * Math.sin(t * 1.1 + i), z = (3 + 7 * d) * (0.75 + 0.35 * Math.sin(t * 1.7 + i * 2)), near = 1 - Math.min(1, Math.abs(x - 610) / 420), c = mix(M.glint, E.lampL, near * lamp * 0.8);
    s += `<path d="${path([[x - w, y], [x - w * 0.3, y - z], [x + w * 0.4, y - z * 0.4], [x + w, y + z * 0.3], [x + w * 0.3, y + z * 0.5], [x - w * 0.4, y + z * 0.1]])}" fill="${c}" opacity="${f1((0.28 + 0.4 * (1 - d)) * 10) / 10}"/>`; }
  return s + `<ellipse cx="640" cy="450" rx="${f1(430 * fl)}" ry="${f1(190 * fl)}" fill="url(#${b})" opacity="${f1(lamp * 10) / 10}"/>`;
}
function hullShape(t) { const r = Math.sin(t * 0.9) * 1.4, x = HULL.x, y = HULL.y, w = HULL.w / 2;
  return `<g transform="rotate(${f1(r)} ${x} ${y})"><path d="${path([[x - w * 1.08, y - 48, 1], [x - w * 0.8, y + 6], [x - w * 0.3, y + 34], [x + w * 0.35, y + 34], [x + w * 0.85, y + 4], [x + w * 1.05, y - 40, 1], [x, y - 26]])}" fill="${mix(M.woodDD, M.deep, 0.5)}" stroke="${E.ink}" stroke-width="7" stroke-linejoin="round"/><path d="${path([[x - w * 0.95, y - 26], [x - w * 0.4, y + 2], [x + w * 0.4, y + 2], [x + w * 0.95, y - 22]], false)}" fill="none" stroke="${M.woodD}" stroke-width="5"/><path d="${path([[x + w * 0.2, y + 28], [x + w * 0.8, y - 2], [x + w * 1.02, y - 36]], false)}" fill="none" stroke="${E.lamp}" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>`; }
function silt(t, N, seed, r = 1) { let a = "", b = "";
  for (let i = 0; i < N; i++) { const h = (j) => hash(i * 3.17 + j * 1.9 + seed), x = h(1) * 1080 + Math.sin(t * 0.5 + i) * 14, up = i % 3 === 0, y = up ? 1900 - ((h(2) * 1500 + t * (34 + 30 * h(3))) % 1500) : 480 + ((h(2) * 1400 + t * 9) % 1400), q = (1.4 + 2.6 * h(4)) * r;
    if (up) b += `<circle cx="${f1(x + Math.sin(t * 2.4 + i) * 5)}" cy="${f1(y)}" r="${f1(q * 1.5)}"/>`; else a += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(q)}"/>`; }
  return `<g fill="${M.glint}" opacity=".32">${a}</g><g fill="none" stroke="${M.glint}" stroke-width="1.6" opacity=".5">${b}</g>`; }

// ---------- the well: one man from straight above (hh, his head at [0, 0], crown outwards, his feet towards the middle), three of them as symbols; every layer is the same ring, WR times smaller
const WR = 0.6, WN = 8, WK = 0.47;
function wellMan(t, v, sy) {
  const U2 = 240, W = (p) => p[2] ? [p[0] * U2, p[1] * U2, 1] : [p[0] * U2, p[1] * U2], T2 = (a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push(W([a[i], a[i + 1]])); return r; }, P = (a) => path(T2(a)), w = 5.2, S = (a, f) => P0(P(a), f, ` stroke="${E.ink}" stroke-width="${f1(w * 2)}" paint-order="stroke" stroke-linejoin="round"`), F = (a, f, x) => P0(P(a), f, x), L = (a, ww, c, x) => LN(T2(a), ww, c, x), h1 = (i) => hash(v * 9.7 + i * 2.3);
  const robe = mix(M.robe, M.robeL, 0.12), sk = mix(M.dskin, M.dskinL, 0.2), tr = mix(robe, M.far1D, 0.55), dash = ' stroke-dasharray="14 10"', z = (i) => Math.sin(t * 3 + i * 1.4 + v) * 0.012;
  // legs and feet, far below him
  let b = [-1, 1].map((q) => S([q * 0.16, 1.3, q * 0.23, 1.3, q * 0.25, 1.4, q * 0.245, 1.475, q * 0.205, 1.5, q * 0.16, 1.48, q * 0.14, 1.4], mix(sk, M.dskinS, 0.7)) + L([q * 0.19, 1.44, q * 0.19, 1.49], 2, M.dskinD) + L([q * 0.22, 1.43, q * 0.222, 1.485], 2, M.dskinD) + S([q * 0.02, 1.02, q * 0.27, 1.0, q * 0.3, 1.16, q * 0.27, 1.36, q * 0.23, 1.32, q * 0.19, 1.37, q * 0.14, 1.33, q * 0.12, 1.2], mix(tr, M.deep, 0.25)) + F([q * 0.02, 1.04, q * 0.14, 1.06, q * 0.19, 1.2, q * 0.19, 1.36, q * 0.14, 1.32, q * 0.12, 1.2], mix(tr, M.deep, 0.55))).join("");
  // the open jacket from above, the chest in it
  b += S([-0.5, 0.52, -0.2, 0.44, 0.2, 0.44, 0.5, 0.52, 0.46, 0.8, 0.42, 1.12, 0.3, 1.1, 0.1, 1.14, -0.12, 1.1, -0.3, 1.15, -0.42, 1.1, -0.46, 0.8], M.robeD) + S([-0.2, 0.42, 0.2, 0.42, 0.29, 0.6, 0.28, 0.85, 0.22, 1.06, 0, 1.1, -0.22, 1.06, -0.28, 0.85, -0.29, 0.6], sk) + F([-0.29, 0.56, -0.12, 0.6, -0.1, 0.78, -0.17, 0.9, -0.14, 1.06, -0.22, 1.05, -0.28, 0.85], M.dskinS) + F([0.29, 0.56, 0.1, 0.62, 0.09, 0.78, 0.17, 0.9, 0.14, 1.06, 0.22, 1.05, 0.28, 0.85], M.dskinD);
  for (let i = 0; i < 5; i++) { const y = 0.585 + i * 0.05, d = 0.21 + 0.012 * i; for (const q of [-1, 1]) b += P0(path(tubePts(T2([q * 0.02, y - 0.012, q * d * 0.55, y - 0.022, q * d, y + 0.02 + 0.006 * i]), (u) => U2 * (0.015 - 0.005 * u))), q < 0 ? sk : mix(sk, M.dskinS, 0.35)); }
  b += L([-0.17, 0.52, -0.03, 0.55, 0.03, 0.55, 0.17, 0.52], 4, E.ink);
  const ring = (r, dy = 0, q = 0.82) => Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * TAU) * r, 0.93 + dy + Math.sin(i / 12 * TAU) * r * q]).flat();
  b += S(ring(0.135), M.dskinS) + S(ring(0.105), M.dskinD) + F(ring(0.095, -0.008), M.hole);
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + h1(i) * 0.3; if (h1(i + 20) < 0.16) continue; b += shell(sy, Math.cos(a) * 0.128 * U2, (0.93 + Math.sin(a) * 0.105) * U2, (0.016 + 0.018 * h1(i + 40)) * U2, i, h1(i) * 360); }
  b += F([-0.05, 0.985, 0.0, 1.0, 0.055, 0.985, 0.05 + z(0), 1.1, 0.03 + z(1), 1.3, 0.015 + z(2), 1.46, 0.005 + z(1), 1.25, -0.02 + z(0), 1.12, -0.035 + z(2), 1.22, -0.045 + z(1), 1.08], M.glint, ' opacity=".8"') + L([0.02, 1.0, 0.025 + z(1), 1.15, 0.018 + z(2), 1.32], 3, M.foam);
  for (const q of [-1, 1]) { b += S([q * 0.16, 0.42, q * 0.34, 0.44, q * 0.52, 0.53, q * 0.5, 0.75, q * 0.46, 1.0, q * 0.45, 1.14, q * 0.38, 1.1, q * 0.33, 1.17, q * 0.27, 1.12, q * 0.29, 0.85, q * 0.27, 0.6], robe) + F([q * 0.16, 0.44, q * 0.23, 0.46, q * 0.34, 0.65, q * 0.345, 0.9, q * 0.31, 1.13, q * 0.27, 1.11, q * 0.29, 0.85, q * 0.27, 0.6], M.robeD) + L([q * 0.2, 0.46, q * 0.32, 0.66, q * 0.33, 0.9, q * 0.3, 1.1], 3.6, E.ink) + L([q * 0.38, 0.5, q * 0.42, 0.7, q * 0.4, 1.06], 4, M.robeL, dash); if (h1(q + 5) > 0.3) b += F([q * 0.37, 0.82, q * 0.44, 0.8, q * 0.45, 0.9, q * 0.39, 0.94], M.robeP); }
  // the neck: long, bent back; the rope
  b += S([-0.115, 0.2, 0.115, 0.2, 0.1, 0.4, 0.17, 0.5, 0.02, 0.56, -0.17, 0.5, -0.1, 0.4], mix(sk, M.dskinS, 0.45)) + L([-0.05, 0.4, -0.02, 0.54], 3.5, E.ink) + L([0.05, 0.4, 0.02, 0.54], 3.5, E.ink) + (v !== 1 ? L([-0.15, 0.475, 0, 0.525, 0.15, 0.475], 17, E.ink) + L([-0.15, 0.475, 0, 0.525, 0.15, 0.475], 10, M.drope) + L([-0.13, 0.475, 0, 0.52, 0.13, 0.475], 3, M.dropeD, ' stroke-dasharray="4 8"') : "");
  const h = deadHead({ x: 0, y: 0, k: U2, v: [0, 4, 2][v], yaw: [6, -10, 4][v], pitch: -14, roll: [-5, 6, 3][v], jaw: [0.9, 1, 0.8][v], look: [0, 0.35], t, seed: v + 2, shells: sy, drip: false, close: false, light: [-0.3, -0.9] });
  return { body: b, head: h.back + h.front, neckTop: [0, 0.3 * U2] };
}
// an arm that comes up to us: narrow and dark at the shoulder, the hand big; +x = away from the body
function wellArm(t) {
  const U2 = 240, W = (p) => p[2] ? [p[0] * U2, p[1] * U2, 1] : [p[0] * U2, p[1] * U2], w = 5.2, S = (P, f) => P0(path(P.map(W)), f, ` stroke="${E.ink}" stroke-width="${f1(w * 2)}" paint-order="stroke" stroke-linejoin="round"`), robe = mix(M.robe, M.robeL, 0.12), sk = mix(M.dskin, M.dskinL, 0.2), L = (P, ww, c, x) => LN(P.map(W), ww, c, x);
  let s = S([[0.2, -0.27], [0.36, -0.36], [0.5, -0.34], [0.54, -0.16], [0.44, -0.08], [0.24, -0.1]], mix(M.robeD, M.hole, 0.4));
  const wr = [0.52, -0.92], C = [[0.3, -0.15], [0.42, -0.38], [0.49, -0.65], wr].map(W);
  const h = hand("ask", { x: wr[0] * U2, y: wr[1] * U2, k: U2 * 1.12, ang: -84, side: -1, fdir: -82, t, wet: 0.6, fore: 0.05, lw: w, light: [-0.3, -0.9], tone: { f: sk, s: mix(M.dskinS, M.dskin, 0.25), d: mix(M.dskinS, sk, 0.15), l: M.dskinL } });
  s += P0(path(tubePts(C, (u) => lerp(15, h.at.hw - 3.6, u), { tip: false, root: true })), sk, ` stroke="${E.ink}" stroke-width="${f1(w * 2)}" paint-order="stroke"`) + P0(path(tubePts(C.map(([x, y], i) => [x + [8, 10, 12, 19][i], y + 2]), (u) => u > 0.9 ? 1 : lerp(6, 8, u), { tip: false })), M.dskinS) + L([[0.42, -0.45], [0.475, -0.65], [0.5, -0.8]], 2.6, M.dskinS);
  s += S([[-0.12, -0.06], [0.02, -0.17], [0.18, -0.3], [0.27, -0.24, 1], [0.32, -0.17], [0.42, -0.14], [0.53, -0.18, 1], [0.5, -0.06, 1], [0.55, 0.0, 1], [0.42, 0.08], [0.24, 0.2], [0.05, 0.26], [-0.08, 0.2]], robe) + P0(path([[0.04, 0.22], [0.16, 0.08], [0.33, 0.0], [0.5, -0.1], [0.53, -0.01], [0.42, 0.06], [0.24, 0.18]].map(W)), M.robeD) + L([[-0.04, -0.07], [0.08, -0.16], [0.2, -0.26]], 7, mix(M.robeL, M.glint, 0.4)) + L([[0.24, -0.18], [0.32, -0.1], [0.45, -0.09]], 4, M.robeL, ' stroke-dasharray="14 10"') + L([[0.06, -0.04], [0.16, 0.02], [0.2, 0.12]], 3.6, E.ink);
  return s + h.svg + `<path d="${path(tubePts([[0.503, -0.79], [0.512, -0.87], [0.52, -0.925]].map(W), (u) => h.at.hw - 3.4 - u, { tip: false }))}" fill="${sk}"/>`;
}
export function well(t, st = {}) {
  const V = FP.VIEWS.WELL.eye, fall = clamp(st.fall ?? 0, 0, 1.2) * 2, turn = st.turn ?? 1, lamp = st.lamp ?? 1, sy = shells(), g = FY.uid("w"), U2 = 240, rect = (f, x = "") => `<rect width="1080" height="1920" fill="${f}"${x}/>`;
  let s = sy.defs + `<defs><g id="${g}a">${wellArm(t)}</g>${[0, 1, 2].map((v) => { const m = wellMan(t, v, sy); return `<g id="${g}b${v}">${m.body}</g><g id="${g}h${v}">${m.head}</g>`; }).join("")}</defs>`;
  const a = FY.uid("g"), b = FY.uid("g"), c = FY.uid("g"); s += `<radialGradient id="${a}" gradientUnits="userSpaceOnUse" cx="${V.x}" cy="${V.y}" r="1150"><stop offset="0" stop-color="${M.hole}"/><stop offset=".12" stop-color="${M.deep}"/><stop offset=".5" stop-color="${M.fog2}"/><stop offset="1" stop-color="${mix(M.sea, M.seaL, 0.3)}"/></radialGradient>` + (st.bg === false ? "" : rect(`url(#${a})`));
  const eye = [V.x + Math.sin(t * 0.7) * 10, V.y + Math.cos(t * 0.55) * 8], i0 = Math.floor(fall) - 1, sw = SWAY(t);
  // from the bottom up: bodies and arms of a layer, then the faces of the layer under it: they lean out between the legs that stand on their shoulders
  let faces = "";
  for (let i = i0 + 9; i >= i0; i--) {
    const e = i - fall, R = 600 * WR ** e, k = R * WK; if (i < 0) { s += faces; faces = ""; continue; }
    const dir = i % 2 ? 1 : -1, off = (i % 2) * 180 / WN + dir * turn * 3.4 * Math.sin(t * 0.45 + 0.4); let m = "", hd = "";
    if (R - k * 1.6 < 1150) for (let j = 0; j < WN; j++) { const h1 = (q) => hash(i * 13.7 + j * 5.9 + q), an = off + j * 360 / WN + (h1(1) - 0.5) * 6 + sw * 1.2, ra = R * (1 + (h1(2) - 0.5) * 0.09), z = k * (0.96 + 0.12 * h1(3)) / U2, x = eye[0] + Math.sin(an * D) * ra, y = eye[1] - Math.cos(an * D) * ra; if (x < -k * 1.6 || x > 1080 + k * 1.6 || y < -k * 1.7 || y > 1920 + k * 1.7) continue;
      const o = RT(x, y, an, (h1(6) > 0.5 ? 1 : -1) * z, z), v = (Math.floor(h1(4) * 1.99) + j) % 3, arm = (sd) => use(g + "a", mul(o, RT(sd * 0.4 * U2, 0.6 * U2, sd * (6 + 14 * h1(5 + sd)) + SWAY(t - 0.3) * 3.5 * sd + Math.sin(t * 1.3 + j + i), sd, 1)));
      m += use(g + "b" + v, o) + arm(-1) + arm(1); hd += use(g + "h" + v, mul(o, RT(0, 0, SWAY(t - 0.2) * 2.4, 1.06))); }
    s += m + faces; faces = hd;
    // the water between two layers: every layer below is a step bluer and darker
    if (i > 0 && R < 1100) s += rect(M.fog2, ` opacity="${f1(clamp(0.38 * clamp((1000 - R) / 500)) * 100) / 100}"`);
    if (i === i0 + 4) s += motes(t, eye, fall, 14, 5, 0.7);
    if (i === i0) s += faces;
  }
  s += `<radialGradient id="${b}" gradientUnits="userSpaceOnUse" cx="${f1(eye[0])}" cy="${f1(eye[1])}" r="330"><stop offset="0" stop-color="${M.hole}"/><stop offset=".1" stop-color="${M.hole}" stop-opacity=".95"/><stop offset=".45" stop-color="${M.deep}" stop-opacity=".5"/><stop offset="1" stop-color="${M.deep}" stop-opacity="0"/></radialGradient>${rect(`url(#${b})`)}`;
  if (lamp > 0) s += `<radialGradient id="${c}" gradientUnits="userSpaceOnUse" cx="${V.x + 60}" cy="${V.y - 60}" r="1050"><stop offset=".42" stop-color="${E.lamp}" stop-opacity="0"/><stop offset=".72" stop-color="${E.shoreLamp}" stop-opacity="${f1(lamp * 34 * clamp(1 - fall * 0.7)) / 100}"/><stop offset="1" stop-color="${E.shoreLamp}" stop-opacity="${f1(lamp * 60 * clamp(1 - fall * 0.7)) / 100}"/></radialGradient>${rect(`url(#${c})`, ' style="mix-blend-mode:overlay"')}`;
  return s + motes(t, eye, fall, 26, 9, 1.5);
}
// bubbles and silt that come up past us out of the middle
function motes(t, eye, fall, N, seed, r) { let a = "", b = ""; for (let i = 0; i < N; i++) { const h = (j) => hash(i * 3.71 + j * 2.3 + seed), u = (h(1) + t * (0.1 + 0.1 * h(2)) + fall * 0.45) % 1, R = 40 * Math.pow(30, u), an = h(3) * TAU + t * 0.06 + Math.sin(t * 0.8 + i) * 0.03, x = eye[0] + Math.cos(an) * R, y = eye[1] + Math.sin(an) * R, q = (0.8 + 3.4 * u * u) * r * (0.6 + 0.7 * h(4)), op = clamp(u * 6) ; if (x < 0 || x > 1080 || y < 0 || y > 1920 || op < 0.2) continue;
  if (i % 3) a += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(q * 0.6)}"/>`; else b += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(q * 1.7)}"/><path d="M${f1(x - q)} ${f1(y - q * 0.5)}q${f1(q * 0.2)} ${f1(-q * 0.7)} ${f1(q * 0.9)} ${f1(-q * 0.7)}"/>`; }
  return `<g fill="${M.glint}" opacity=".4">${a}</g><g fill="none" stroke="${M.glint}" stroke-width="2.2" opacity=".65">${b}</g>`; }
