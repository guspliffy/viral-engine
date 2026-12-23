// THE WHITE LADY'S FACE (A1, 23 Dec 2026): the wooden mask in two halves, the gap, the headlight eye, the lidless eye, the torn mouth. Traced on a grid from design/ref/monster-A2.jpg: T(px, py) = a point of that picture. bd-lady.mjs puts it together; scenes never import this file.
// ============================== USAGE ==============================
//   projector(o) -> { P(hx, hy, z), A(px, py, dz) (picture px -> screen px, on the mask), Ad (free depth z), k, u(v) = v * k }      zf(hx) = how far the mask stands forward
//   lampEye(q, r, { light, lod, t }) -> svg     the headlight; q(a, b) maps units of its radius to screen px        lidEye(pj, { look, lod, dim, side }) -> svg      maskHalf(pj, "L" | "R", { light, dark, lod }) -> svg
//   gapRoots(pj, o), mouthRoots(pj, o) -> svg
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
import { strand, tie, cr, poly, spl, feel, creepAt } from "./bd-lady-roots.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = BD, D = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10, jit = (s, a) => (hash(s) * 2 - 1) * a;
const fill = (d, c, op = 1, x = "") => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${R1(op * 10) / 10}"` : ""}${x}/>`, line = (d, c, w, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${R1(op * 10) / 10}"` : ""}/>`;
export const T = (px, py) => [(px - 381) / 404, -.11 + (py - 516) / 404 * .87];
export const zf = (hx) => .4 * Math.sqrt(Math.max(0, 1 - (hx / .6) ** 2)) - .12;
export function projector(o = {}) {
  const { x = 540, y = 960, k = 400, yaw = 0, pitch = 0, roll = 0, flip, warp, gapOpen = .5 } = o, f = flip ? -1 : 1, cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), cr_ = Math.cos(roll * D), sr = Math.sin(roll * D);
  const P = (hx, hy, z = 0) => { const X = (hx * f * cy + z * sy) * k, Y = (hy * cp + z * sp) * k, q = [x + X * cr_ - Y * sr, y + X * sr + Y * cr_]; return warp ? warp(q) : q; };
  const open = (gapOpen - .5) * .16, mv = (px) => (px < 372 ? -1 : 1) * open;
  const A = (px, py, dz = 0) => { const [a, b] = T(px, py); return P(a + mv(px), b, zf(a) + dz); }, Ad = (px, py, z = 0) => { const [a, b] = T(px, py); return P(a, b, z); };
  return { P, A, Ad, k, u: (v) => v * k, f, yaw, roll, k4: k / 404, light: (() => { const a = Math.cos(roll * D), b = Math.sin(roll * D); return [-.6 * a + .8 * b * 0, -.8]; })() };
}
// ---- the two halves, clockwise, in px of the picture
const LO = [[315, 351], [319, 372], [317, 388], [327, 403], [337, 421], [331, 438], [321, 453], [325, 471], [333, 488], [336, 506], [344, 521], [341, 539], [348, 556], [340, 571], [343, 588], [346, 604], [344, 618], [350, 632], [354, 648], [356, 662], [354, 673], [341, 676], [329, 681], [318, 691], [311, 706], [308, 726], [311, 745], [320, 760], [331, 769], [343, 772], [358, 777], [374, 776], [371, 792], [378, 814], [385, 843], [371, 849], [351, 843], [341, 832], [335, 826], [317, 815], [299, 795], [277, 764], [254, 729], [231, 689], [214, 650], [202, 609], [197, 570], [193, 532], [193, 500], [194, 470], [199, 440], [207, 420], [226, 395], [250, 377], [281, 360]];
const RO = [[404, 301], [431, 304], [456, 311], [478, 317], [500, 329], [520, 346], [535, 368], [545, 396], [550, 430], [552, 470], [552, 512], [549, 558], [540, 595], [530, 627], [518, 664], [501, 699], [485, 724], [468, 748], [452, 766], [440, 774], [432, 786], [411, 797], [394, 794], [397, 772], [400, 750], [395, 731], [414, 728], [430, 726], [445, 721], [455, 706], [456, 690], [451, 671], [440, 655], [426, 645], [413, 641], [402, 640], [398, 622], [402, 607], [394, 598], [383, 581], [388, 561], [396, 541], [397, 515], [405, 500], [402, 480], [399, 460], [397, 440], [402, 420], [411, 403], [413, 392], [407, 371], [401, 350], [404, 325]];
export const HALF = { L: { o: LO, edge: [0, 33], out: [35, 54] }, R: { o: RO, edge: [21, 53], out: [1, 21] } };
// crack: a tapered hand-cut cleft through the points (picture px), w = width at the start in px
const crack = (pj, pts, w, seed = 1, w1 = .4) => { const q = pts.map(([x, y]) => pj.A(x, y)); return strand(q, { w0: w * pj.k4, w1: w1 * pj.k4, n: Math.max(5, pts.length * 2), seed, knots: 3, ik: 0, hi: false, tone: ["#000", "#000", null, null] }).body; };
const area = (pj, pts, ten = .5) => cr(pts.map(([x, y]) => pj.A(x, y)), true, ten);
const flow = (pj, x, y0, y1, seed, bend, n = 6) => Array.from({ length: n }, (_, i) => { const y = lerp(y0, y1, i / (n - 1)); return pj.A(x + bend(x, y) + jit(seed + i * 1.7, 1.6), y); });
// grain runs down the face and parts round eyes and knots like water round stones
const around = (list) => (x, y) => list.reduce((s, [cx, cy, rx, ry]) => { const d = (y - cy) / ry, m = Math.exp(-d * d); let u = (x - cx) / rx; if (Math.abs(u) < 1.5) { const sg = u < 0 ? -1 : 1; s += sg * m * rx * Math.max(0, 1 - Math.abs(u) / 1.5) * .95; } return s; }, 0);
export function maskHalf(pj, S = "L", o = {}) {
  const { light = 1, dark = 0, lod = 1 } = o, H = HALF[S], k4 = pj.k4, pts = H.o.map(([x, y]) => pj.A(x, y)), d = poly(pts), id = uid("m"), lw = Math.max(1.7, pj.k * .011), isL = S === "L", dk = dark ? 1 : 0;
  // the thickness of the wood along the torn edge: end grain turned toward the gap
  const [e0, e1] = H.edge, E0 = H.o.slice(e0, e1 + 1), into = isL ? 1 : -1, wallP = E0.map(([x, y], i) => pj.A(x + into * (7 + 5 * hash(i * 3 + 1)) * (i % 2 ? 1 : .7), y + 2, -.075));
  const wall = E0.map(([x, y]) => pj.A(x, y)).concat(wallP.slice().reverse()), wc = isL ? mix(M.maskS, E.yellow, .16 * light) : mix(M.maskS, M.maskD, .25);
  let s = fill(poly(wall), dk ? mix(wc, M.gap, .55) : wc) + line(poly(wallP, false), E.ink, lw * 1.3);
  s += line(E0.filter((_, i) => i % 2 === 0 || lod > 0).map(([x, y], i) => { const a = pj.A(x, y), b = wallP[Math.min(wallP.length - 1, (lod > 0 ? i : i * 2))]; return `M${R1(a[0])},${R1(a[1])}L${R1(b[0])},${R1(b[1])}`; }).join(""), E.ink, lw * .55, .7);
  const base = isL ? mix(M.mask, E.yellow, .1 * light) : M.mask, sh = isL ? mix(M.maskS, "#8a6a1e", .3 * light) : M.maskS, hi = isL ? mix(M.maskL, E.yellowL, .5 * light) : M.maskL;
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${base}"/><g clip-path="url(#${id})">`;
  const A = (p, t) => area(pj, p, t);
  if (isL) {
    s += fill(A([[330, 340], [326, 400], [322, 440], [318, 475], [312, 470], [302, 430], [306, 390], [300, 350]]), hi, .8) + fill(A([[250, 372], [268, 366], [272, 400], [262, 440], [246, 446], [240, 410]]), hi, .5);
    s += fill(A([[186, 440], [212, 408], [214, 470], [205, 520], [208, 590], [226, 650], [258, 712], [292, 768], [330, 818], [350, 850], [300, 830], [220, 700], [184, 580]]), sh);                                      // the outer side turns away
    s += fill(A([[226, 612], [250, 622], [272, 662], [288, 700], [300, 742], [322, 790], [312, 800], [286, 760], [262, 716], [240, 670]]), sh, .85) + fill(A([[232, 626], [252, 650], [270, 690], [262, 694], [244, 662]]), M.maskD, .5);         // hollow cheek
    s += fill(A([[332, 556], [340, 600], [346, 640], [344, 662], [326, 660], [311, 652], [306, 640], [316, 624], [326, 592]]), sh, .8) + fill(A([[338, 560], [341, 600], [350, 640], [343, 642], [335, 610]]), hi);                          // nose
    s += fill(A([[318, 690], [330, 681], [354, 674], [352, 664], [330, 668], [312, 680], [302, 704], [300, 730], [309, 746], [308, 720]]), sh);                                                                      // rim of the mouth
    s += fill(A([[344, 772], [374, 776], [371, 788], [346, 785]], .2), hi) + fill(A([[352, 800], [366, 806], [372, 838], [360, 844], [350, 820]]), sh, .7);
    s += fill(A([[206, 520], [212, 488], [232, 470], [262, 466], [298, 474], [322, 500], [332, 540], [324, 584], [304, 608], [270, 618], [236, 610], [214, 582], [205, 550]]), mix(sh, M.maskD, .35), .8);                // bruised wood round the lamp
    if (light > 0) s += fill(A([[214, 590], [246, 612], [282, 614], [312, 600], [322, 620], [300, 646], [292, 690], [300, 740], [278, 752], [246, 700], [220, 640]]), E.yellow, .32 * light) + fill(A([[240, 604], [290, 606], [286, 640], [268, 680], [250, 640]]), E.yellowL, .38 * light);
  } else {
    s += fill(A([[404, 300], [440, 306], [446, 340], [436, 380], [420, 420], [410, 470], [402, 540], [392, 580], [380, 580], [396, 440]]), hi, .75) + fill(A([[484, 322], [506, 336], [512, 372], [500, 402], [488, 380]]), hi, .5);
    s += fill(A([[522, 340], [560, 400], [562, 560], [530, 660], [480, 750], [440, 800], [430, 790], [462, 738], [498, 676], [518, 610], [534, 560], [538, 470], [530, 400]]), sh);
    s += fill(A([[500, 598], [520, 594], [512, 640], [490, 690], [470, 726], [456, 740], [458, 716], [474, 676], [484, 634]]), sh, .9) + fill(A([[498, 612], [508, 616], [496, 660], [482, 684], [484, 650]]), M.maskD, .5);
    s += fill(A([[404, 540], [414, 556], [424, 566], [436, 576], [438, 592], [424, 606], [402, 608], [392, 596], [410, 594], [414, 578], [404, 566]]), sh, .9);
    s += fill(A([[402, 640], [426, 645], [446, 662], [457, 692], [452, 716], [462, 712], [468, 690], [460, 660], [440, 640], [414, 630], [400, 630]]), sh) + fill(A([[396, 731], [414, 728], [418, 742], [400, 748]], .2), hi) + fill(A([[410, 758], [424, 764], [430, 784], [408, 794], [404, 776]]), sh, .7);
    s += fill(A([[418, 500], [424, 460], [442, 434], [474, 424], [506, 432], [526, 454], [533, 486], [530, 520], [514, 546], [490, 560], [462, 556], [438, 540], [424, 520]]), mix(sh, M.lid, .35), .95) + fill(A([[430, 470], [446, 444], [474, 434], [504, 442], [520, 462], [500, 452], [474, 446], [448, 456]]), mix(M.maskD, M.lid, .35), .75) + fill(A([[440, 526], [462, 546], [492, 550], [514, 536], [504, 554], [478, 562], [450, 550]]), M.maskD, .45);
  }
  // grain, water marks, knots, worm holes
  const bend = around(isL ? [[267, 541, 62, 66], [288, 412, 12, 14]] : [[478, 494, 58, 64], [440, 604, 16, 14], [527, 585, 9, 12]]), X0 = isL ? 196 : 386, X1 = isL ? 352 : 548, NN = lod > 1 ? 26 : lod > 0 ? 17 : 8; let g1 = "", g2 = "";
  for (let i = 0; i < NN; i++) { const x = lerp(X0, X1, (i + .5) / NN) + jit(i * 5 + (isL ? 1 : 77), 3), a = lerp(300, 560, hash(i * 3.1 + 2)), b = a + 90 + 260 * hash(i * 2.3 + 5), q = cr(flow(pj, x, a, Math.min(850, b), i * 13, bend), false); if (i % 3) g1 += q; else g2 += q; if (lod > 1 || i % 2) { const c = b + 20 + 40 * hash(i); if (c < 760) g1 += cr(flow(pj, x + 2, c, c + 60 + 90 * hash(i + 9), i * 17, bend, 4), false); } }
  s += line(g1, mix(sh, M.maskD, .45), Math.max(.8, lw * .42), .85) + line(g2, M.maskD, Math.max(1, lw * .62), .85);
  if (lod > 0) {
    const knot = (x, y, r, sd) => [1, .66, .32].map((v, i) => { const q = Array.from({ length: 9 }, (_, j) => { const a = j / 9 * 6.283; return [x + Math.cos(a) * r * v * .72 * (1 + jit(sd + j + i * 9, .14)), y + Math.sin(a) * r * v * 1.25 * (1 + jit(sd + 5 + j + i * 9, .14))]; }); return i === 2 ? fill(area(pj, q), M.maskD) : fill(area(pj, q), i ? base : sh, .8) + line(area(pj, q), M.maskD, lw * .45, .8); }).join("");
    s += isL ? knot(288, 412, 11, 3) + (lod > 1 ? knot(226, 640, 6, 8) : "") : knot(527, 588, 8, 4) + (lod > 1 ? knot(436, 352, 7, 6) : "");
    // water marks: tide lines and dark runs under the eyes
    s += isL ? fill(A([[250, 610], [262, 612], [260, 660], [266, 700], [258, 712], [252, 670]]), M.maskD, .28) : fill(A([[486, 552], [497, 552], [500, 620], [496, 672], [490, 690], [487, 630]]), M.maskD, .3) + fill(A([[452, 556], [459, 557], [461, 606], [457, 640], [453, 604]]), M.maskD, .24);
    let mo = ""; for (let i = 0; i < (lod > 1 ? 26 : 13); i++) { const u = hash(i * 4.7 + 1), y = lerp(430, 760, u), x = isL ? 199 + Math.max(0, y - 560) * .42 + 12 * hash(i * 2.9) : 549 - Math.max(0, y - 540) * .4 - 12 * hash(i * 2.9), r = 2 + 4 * hash(i * 6.1); mo += area(pj, [[x - r, y], [x, y - r * 1.4], [x + r, y + 1], [x + 1, y + r * 1.6]]); }
    s += fill(mo, mix(M.dry, M.maskD, .45), .6); let ho = ""; for (let i = 0; i < 7; i++) { const x = isL ? 214 + 90 * hash(i * 3.3) : 410 + 110 * hash(i * 3.3), y = isL ? 640 + 90 * hash(i * 7.1) : 330 + 70 * hash(i * 7.1); ho += area(pj, [[x - 1.6, y], [x, y - 2], [x + 1.7, y], [x, y + 2.2]]); } s += fill(ho, E.ink, .85);
  }
  // cracks: black clefts with a lit lip
  const C = isL ? [[[[262, 352], [259, 380], [252, 410], [258, 440], [250, 462], [254, 492]], 4.5], [[[318, 452], [308, 462], [303, 472], [296, 464], [286, 440], [272, 438]], 3.6], [[[303, 472], [306, 486], [300, 498]], 3], [[[262, 604], [258, 626], [262, 646], [257, 660], [268, 680], [276, 704]], 9], [[[202, 610], [224, 636], [248, 652], [262, 672], [270, 700], [262, 726]], 3.4], [[[343, 590], [334, 600], [330, 616]], 2.6], [[[300, 795], [312, 776], [309, 756]], 3]]
    : [[[[458, 312], [457, 340], [448, 362], [446, 380], [424, 398], [411, 408]], 4.5], [[[446, 380], [428, 402], [430, 424], [426, 440]], 3], [[[520, 346], [516, 372], [522, 392]], 3], [[[476, 550], [474, 572], [480, 590], [478, 612]], 3.6], [[[500, 556], [498, 586], [504, 612], [502, 650], [498, 690]], 3], [[[402, 607], [418, 622], [414, 636]], 2.4], [[[518, 664], [504, 668], [496, 660]], 3], [[[540, 470], [530, 478], [533, 492]], 3]];
  const cd = C.map(([q, w], i) => crack(pj, q, w * (lod ? 1 : 1.5), i * 5 + 3)).join(""); if (lod > 0) s += `<path transform="translate(${R1(1.6 * k4)} ${R1(1.4 * k4)})" d="${cd}" fill="${hi}"/>`; s += fill(cd, E.ink);
  // the nostril and the fold beside the nose
  s += isL ? fill(A([[318, 640], [328, 644], [336, 652], [346, 656], [340, 662], [326, 659], [315, 652]]), E.ink) + fill(crack(pj, [[320, 622], [310, 636], [308, 650], [316, 660], [330, 664]], 4, 9), E.ink) : fill(A([[404, 600], [414, 596], [424, 597], [432, 592], [434, 598], [424, 606], [408, 608]]), E.ink) + fill(crack(pj, [[430, 566], [441, 578], [441, 594], [432, 603]], 4.4, 9), E.ink) + (lod > 0 ? fill(crack(pj, [[446, 604], [458, 624], [464, 650], [464, 676]], 3, 4), E.ink, .7) : "");
  // THE BLACK HALF: everything sinks away, only the outer edge, the cheekbone and the splinters keep the cold light
  if (dk) {
    const bk = mix(M.gap, M.sky, .55), of = isL ? 1 : -1, cut = (dx, seed) => cr(H.o.map(([x, y], i) => pj.A(x + of * dx * (.6 + .8 * hash(seed + i)), y + 2)), true, .3);
    s += fill(cut(11, 3), bk, .84);
    s += isL ? fill(A([[212, 600], [226, 640], [248, 676], [240, 678], [218, 646]]), E.rimIce, .22) : fill(A([[522, 600], [510, 640], [488, 684], [496, 686], [516, 650]]), E.rimIce, .26) + fill(A([[430, 450], [452, 430], [478, 424], [508, 432], [526, 452], [504, 440], [476, 433], [450, 440]]), E.rimIce, .34) + fill(A([[386, 574], [394, 548], [398, 552], [394, 580], [400, 594], [392, 594]]), isL ? E.rimIce : mix(E.rimIce, E.yellow, .7 * light), .5);
  }
  // cold rim on the outer edge, inside the wood
  const [o0, o1] = H.out, OE = H.o.slice(o0, o1 + 1), rw = (dk ? 7.5 : 3.2) * k4, q = OE.map(([x, y]) => pj.A(x, y)), q2 = OE.map(([x, y], i) => pj.A(x + (isL ? 1 : -1) * (dk ? 8 : 4) * (.35 + .9 * hash(i * 7 + 2)), y + 1)); if (rw > .8) s += fill(poly(q.concat(q2.reverse())), E.rimIce, dk ? .85 : .5);
  s += `</g>` + line(d, E.ink, lw * 1.9) + `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${R1(lw * 3)}" stroke-dasharray="${[1, 2, 3, 4, 5, 6].map((i) => R1((8 + 34 * hash(i * 3 + (isL ? 0 : 50))) * k4)).join(" ")}" stroke-linecap="round" opacity=".7"/>`;
  // splinters stand off the torn edge
  if (lod > 0) { let sp = ""; for (const [x, y, a, b] of isL ? [[330, 420, 14, 10], [322, 470, 12, -9], [340, 540, 13, 9], [344, 610, 11, -8], [317, 380, 11, 9]] : [[401, 440, -13, 9], [404, 495, -12, -10], [390, 562, -12, -8], [402, 350, -12, 10], [400, 622, -11, 9]]) { const q = [pj.A(x - Math.sign(a) * 5, y - 5), pj.A(x + a, y + b), pj.A(x - Math.sign(a) * 5, y + 4)]; sp += poly(q); } s += `<path d="${sp}" fill="${dk ? mix(M.maskS, M.gap, .4) : M.mask}" stroke="${E.ink}" stroke-width="${R1(lw * .9)}" stroke-linejoin="round"/>`; }
  return s;
}
// ---- the headlight. q(a, b): units of the glass radius -> screen px
export function lampEye(q, r, o = {}) {
  const { light = 1, lod = 1, t = 0, dim = 0 } = o, L = clamp(light), lw = Math.max(1.6, r * .075), ring = (R, n, amp, seed, cx = 0, cy = 0, ry = 1) => cr(Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, v = R * (1 + jit(seed + i, amp)); return q(cx + Math.cos(a) * v, cy + Math.sin(a) * v * ry); }), true, .9), arc = (R0, R1_, a0, a1, n = 6) => cr(Array.from({ length: n }, (_, i) => { const a = lerp(a0, a1, i / (n - 1)) * D; return q(Math.cos(a) * R1_, Math.sin(a) * R1_); }).concat(Array.from({ length: n }, (_, i) => { const a = lerp(a1, a0, i / (n - 1)) * D, v = lerp(R0, R1_, Math.abs(i / (n - 1) - .5) * 1.7); return q(Math.cos(a) * v, Math.sin(a) * v); })), true, .8);
  const on = (a, b, u = L) => mix(a, b, u), dent = (R, seed) => cr(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.2832, g = (c, w, h) => { let e = Math.abs(a - c * D); e = Math.min(e, 6.2832 - e); return h * Math.exp(-((e / w) ** 2)); }, v = R * (1 + jit(seed + i, .008)) - g(312, .16, .13) - g(158, .13, .08); return q(Math.cos(a) * v, Math.sin(a) * v); }), true, .9);
  let s = fill(ring(1.42, 16, .05, 3, -.02, -.04), E.ink) + fill(dent(1.3, 5), M.chromeS) + line(dent(1.3, 5), E.ink, lw);
  s += fill(arc(1.13, 1.27, 150, 292, 9), M.chrome) + fill(arc(1.16, 1.26, 184, 246), M.chromeL) + fill(arc(1.17, 1.24, 262, 280, 4), M.chromeL) + fill(arc(1.13, 1.26, 20, 100, 7), on(M.chrome, E.yellow, L * .7)) + fill(arc(1.17, 1.24, 40, 72, 5), on(M.chrome, E.yellowL)) + fill(arc(1.12, 1.27, -52, -8, 5), mix(M.chromeS, E.ink, .5));
  if (lod > 0) { s += fill([[118, 1.2, 9], [340, 1.2, 8], [170, 1.22, 7]].map(([a, R, w]) => arc(R - .05, R + .05, a, a + w, 4)).join(""), "#7a4a2c", .9); for (const a of [98, 222, 338]) { const c = Math.cos(a * D) * 1.2, e = Math.sin(a * D) * 1.2, p = q(c - .035, e - .02), p2 = q(c + .035, e + .02); s += fill(ring(.075, 8, .05, a, c, e), M.chrome) + line(ring(.075, 8, .05, a, c, e), E.ink, lw * .55) + line(`M${R1(p[0])},${R1(p[1])}L${R1(p2[0])},${R1(p2[1])}`, E.ink, lw * .5); } }
  const id = uid("h"), g = ring(1.02, 20, .006, 8); s += fill(ring(1.1, 18, .01, 7), E.ink) + `<clipPath id="${id}"><path d="${g}"/></clipPath><g clip-path="url(#${id})">` + fill(g, on("#4d5a50", E.yellowD));
  s += fill(ring(.93, 15, .03, 11, .02, .03), on("#66746a", E.yellow)) + fill(ring(.7, 13, .06, 15, .02, .06), on("#748276", mix(E.yellow, E.yellowL, .55)), .9) + fill(ring(.47, 12, .08, 19, .03, .05), on("#849286", E.yellowL), .95);
  // ribs of the glass, bowed like the lens
  let rb = "", rb2 = ""; const nr = lod > 1 ? 15 : lod > 0 ? 9 : 5; for (let i = 0; i < nr; i++) { const x = lerp(-.88, .88, (i + .5) / nr), h = Math.sqrt(1 - x * x) * .98, p = [-1, -.5, 0, .5, 1].map((v) => q(x * (1 + .1 * (1 - v * v)), v * h)); rb += cr(p, false); if (lod > 0) rb2 += cr(p.map((v, j) => { const w = q(x * (1 + .1 * (1 - ([-1, -.5, 0, .5, 1][j]) ** 2)) + .03, [-1, -.5, 0, .5, 1][j] * h); return w; }), false); }
  s += line(rb, on("#36423a", E.yellowD), lw * .55, .75) + (rb2 ? line(rb2, on("#93a196", "#ffffff"), lw * .4, .7) : "") + line([-.42, .4].map((v) => cr([-.95, -.4, .1, .6, .95].map((x) => q(x, v + .07 * (1 - x * x))), false)).join(""), on("#36423a", E.yellowD), lw * .5, .5);
  s += fill(arc(.82, 1.02, 196, 330, 8), on("#23302b", "#8a6414"), .55);                                                                                                        // the ring's shadow on the glass
  // the bulb and its filament behind the hole
  const st = [[-.02, -.33], [.1, -.2], [.27, -.26], [.2, -.05], [.33, .1], [.14, .15], [.09, .38], [-.05, .2], [-.27, .27], [-.2, .06], [-.36, -.06], [-.17, -.13], [-.2, -.29], [-.07, -.18]].map(([a, b]) => q(a + .02, b + .02)), sd = poly(st);
  const hid = uid("b"); s += `<clipPath id="${hid}"><path d="${sd}"/></clipPath><g clip-path="url(#${hid})">` + fill(sd, on("#0c1110", "#6b4a10")) + fill(ring(.17, 10, .02, 31, .02, .04, 1.25), on("#5d6a62", E.yellowL)) + (lod > 0 ? line(cr([[-.05, .1], [-.03, -.02], [0, .05], [.03, -.03], [.06, .05], [.09, .1]].map(([a, b]) => q(a, b)), false), on("#2b322e", "#d07a12"), lw * .6) : "") + `</g>` + line(sd, E.ink, lw * .8);
  // the star: long cracks out to the ring, broken by two cross cracks
  const rays = [[-85, 1], [-48, .86], [-14, 1], [22, .78], [48, 1], [86, .9], [118, 1], [163, .82], [193, 1], [232, .92]].map(([a, R], i) => { const w = (v) => jit(i * 7 + v, 9); return [.3, .52, .76, R].map((v, j) => q(Math.cos((a + (j ? w(j) : 0)) * D) * v + .02, Math.sin((a + (j ? w(j) : 0)) * D) * v + .02)); });
  s += fill(rays.map((p, i) => strand(p, { w0: lw * .95, w1: lw * .25, n: 6, seed: i + 60, ik: 0, hi: false, tone: ["#0", "#0", null, null] }).body).join(""), on(E.ink, "#3a2508")) + (lod > 0 ? line(cr([[-.46, -.4], [-.2, -.52], [.05, -.55], [.36, -.5]].map(([a, b]) => q(a, b)), false) + cr([[.5, .42], [.3, .58], [.02, .62]].map(([a, b]) => q(a, b)), false) + cr([[-.62, .1], [-.52, .4], [-.3, .56]].map(([a, b]) => q(a, b)), false), on(E.ink, "#5a3c0c"), lw * .42, .85) : "");
  if (lod > 0) s += fill(poly([[.42, .3], [.6, .36], [.5, .52]].map(([a, b]) => q(a, b))) + poly([[-.5, -.36], [-.4, -.5], [-.32, -.36]].map(([a, b]) => q(a, b))), on("#9caca0", "#ffffff"), .7);
  s += fill(arc(.72, .9, 205, 262, 6), on("#c2d2c8", "#ffffff"), lerp(.4, .8, L)) + fill(arc(.8, .88, 272, 286, 4), on("#c2d2c8", "#ffffff"), .6);
  if (o.big) s += o.big(q, lw, on, { cr, poly, fill, line, strand, ring, arc });
  if (dim) s += fill(g, M.gap, dim); s += `</g>` + line(g, E.ink, lw * .9);
  return s;
}
// ---- the lidless eye
export function lidEye(pj, o = {}) {
  const { look = [0, 0], lod = 1, dim = 0, t = 0 } = o, k4 = pj.k4, lw = Math.max(1.6, pj.k * .011), A = (p, t2) => area(pj, p, t2), id = uid("e"), dk = (c, u = dim) => mix(c, "#14262a", u);
  const rim = [[430, 503], [441, 478], [458, 462], [480, 456], [503, 461], [519, 479], [524, 497], [511, 517], [489, 528], [462, 525], [443, 515]], ball = [[436, 502], [446, 482], [461, 468], [480, 462], [500, 467], [513, 483], [518, 497], [506, 512], [487, 521], [463, 518], [446, 511]];
  let s = fill(A(rim), dk(mix(M.lid, M.maskD, .25), dim * .7)) + line(A(rim), E.ink, lw * 1.25) + fill(A([[438, 508], [462, 522], [489, 524], [510, 514], [520, 500], [523, 506], [512, 520], [489, 530], [462, 527], [441, 517]]), dk(mix(M.lid, "#e2a0a0", .5), dim * .6));
  const b = A(ball); s += `<clipPath id="${id}"><path d="${b}"/></clipPath><path d="${b}" fill="${dk(M.ball, dim * .45)}"/><g clip-path="url(#${id})">` + fill(A([[430, 500], [444, 474], [480, 456], [516, 472], [524, 500], [508, 484], [480, 474], [452, 484]]), dk(mix(M.lid, M.maskS, .5), dim * .6), .6) + fill(A([[446, 512], [470, 516], [496, 512], [518, 498], [512, 520], [480, 528], [450, 520]]), dk("#c9a7a0", dim * .5), .55);
  const V = [[[437, 503], [447, 501], [456, 504], [463, 501]], [[441, 508], [450, 508], [457, 512], [464, 510]], [[443, 487], [452, 489], [458, 486], [464, 489]], [[517, 497], [508, 498], [502, 495], [496, 498]], [[512, 508], [503, 506], [497, 509], [492, 506]], [[511, 484], [503, 486], [498, 483]], [[470, 519], [472, 512], [469, 507]], [[490, 520], [488, 513], [491, 508]]].slice(0, lod > 1 ? 8 : lod > 0 ? 6 : 2);
  s += line(V.map((p) => cr(p.map(([x, y]) => pj.A(x, y)), false)).join(""), "#a34a48", Math.max(.8, lw * .42), .8);
  if (lod > 0) s += fill([[[434, 506], [446, 497], [458, 496], [468, 492]], [[446, 480], [455, 480], [461, 474]], [[520, 492], [509, 491], [501, 487], [497, 480]], [[510, 514], [502, 512], [494, 514]]].map((p, i) => strand(p.map(([x, y]) => pj.A(x, y)), { w0: 3.4 * k4, w1: .5 * k4, n: 6, seed: i + 30, ik: 0, hi: false, tone: ["#0", "#0", null, null] }).body).join(""), M.rootD);     // root hairs grown into it
  s += `</g>` + line(b, E.ink, lw);
  const px = 479 + look[0] * pj.f * 17, py = 492 + look[1] * 12, c = (r, sd, dx = 0, dy = 0) => A(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.2832; return [px + dx + Math.cos(a) * r * (1 + jit(sd + i, .05)), py + dy + Math.sin(a) * r * (1 + jit(sd + i + 20, .05))]; }), .9);
  s += line(c(lod ? 13.5 : 0.1, 3), dk("#b9b2a0", dim * .5), lw * .5, .7) + fill(c(lod ? 8.4 : 10, 7), E.ink) + (lod > 0 ? fill(c(2.1, 9, -3, -3.2), "#ffffff") : "") + fill(A([[452, 484], [462, 474], [470, 473], [462, 481], [455, 489]]), "#ffffff", dim ? .75 : .95) + (lod > 0 ? fill(A([[500, 510], [509, 503], [510, 507], [503, 513]]), "#ffffff", .8) : "");
  // it never closes, so it runs: one thin tear down the grain
  if (lod > 0) s += fill(A([[493, 524], [499, 523], [500, 560], [505, 600], [504, 650], [500, 684], [495, 690], [493, 682], [498, 648], [498, 600], [494, 562]]), E.tear, dim ? .3 : .42) + fill(A([[495, 528], [497, 528], [498, 566], [502, 602], [500, 604], [496, 566]]), "#ffffff", .7) + fill(A([[495, 676], [500, 675], [501, 686], [498, 692], [494, 687]]), E.tear, .85);
  return s;
}
// ---- the black gap: roots in three depths crawl through it; the nearest ones hold on to the torn wood
export function gapRoots(pj, o = {}) {
  const { t = 0, talk = 0, lod = 1, light = 1, only } = o, k4 = pj.k4, tr = talk * .9, far = [], mid = [], near = [];
  const gx = (u, y) => { const l = 322 + clamp((y - 350) / 300) * 24, r = 404 - 8 * Math.sin(clamp((y - 300) / 300) * 3.1); return lerp(l, r, u); };
  const Z = (pts, z, sd, amp = 3) => feel(pts.map(([u, y]) => pj.Ad(gx(u, y), y, z)), t, sd, amp * k4 * (1 + talk * 1.2), tr);
  const nf = lod > 0 ? 12 : 5, nm = lod > 0 ? 11 : 6; for (let i = 0; i < nf; i++) { const y = 290 + i * 480 / nf, s = i % 2 ? 1 : -1; far.push(strand(Z([[.5 - s * .75, y - 30], [.5 - s * .2, y + 12 * s], [.5 + s * .2, y + 40], [.5 + s * .7, y + 34 + 30 * hash(i)]], -.12, i + 3), { w0: 8 * k4, w1: 3 * k4, n: 6, seed: i + 5, ik: 0, tone: "far", L: pj.light })); }
  for (let i = 0; i < nm; i++) { const y = 300 + i * 430 / nm, s = i % 2 ? 1 : -1, a = [.5 - s * .68, y - 6 + 20 * hash(i * 3)], b = [.5 + s * .66, y + 44 + 26 * hash(i * 5)], g = creepAt(t, i * 2.3 + 1, .8, 1); mid.push(strand(Z([a, [.5 - s * .25, y + 24 * hash(i) - 4], [.5 + s * .1, y + 30], b], .02, i * 1.7 + 9, 3.5), { w0: 9.5 * k4, w1: 3 * k4, g, n: 7, seed: i + 25, ik: 1.5 * k4, tone: "mid", L: pj.light })); if (lod > 0) mid.push(strand(Z([[.5 + s * .04, y + 28], [.5 + s * .22, y + 8], [.5 + s * .34, y - 16]], .03, i + 40, 4), { w0: 4.6 * k4, w1: 1 * k4, g: creepAt(t, i * 3.1 + 4, .45, 1), n: 5, seed: i + 45, ik: 1.2 * k4, tone: "mid", hi: false, L: pj.light })); }
  // two long vertical ones, twisted round each other from the crown to the mouth
  const V = [[[.3, 250], [.66, 330], [.36, 410], [.7, 480], [.4, 560], [.62, 630], [.5, 700]], [[.72, 250], [.34, 340], [.64, 420], [.3, 500], [.66, 570], [.38, 640], [.44, 720]]];
  V.forEach((p, i) => near.push(strand(Z(p, .08, i + 60, 2), { w0: (i ? 13 : 15) * k4, w1: 8 * k4, n: lod > 0 ? 16 : 10, seed: i + 66, knots: 4, ik: 2 * k4, L: pj.light, grain: lod > 1 ? 3 : 0 })));
  const HOLD = [[[.62, 372], [.36, 384], [.05, 392], [-.26, 384], [-.4, 372]], [[.36, 452], [.7, 440], [1.02, 452], [1.32, 446]], [[.6, 520], [.3, 536], [-.04, 540], [-.24, 552]], [[.4, 604], [.72, 590], [.98, 598], [1.16, 588]], [[.44, 322], [.74, 336], [1.04, 330], [1.3, 338]]].slice(0, lod > 0 ? 5 : 3);
  HOLD.forEach((p, i) => { const g = creepAt(t, i * 4.1 + 2, .78, 1, .3), q = feel(p.map(([u, y]) => pj.Ad(gx(u, y), y, .3 - .0 * u)), t, i + 80, 3 * k4, tr); near.push(strand(q, { w0: 10 * k4, w1: 2 * k4, g, n: 7, seed: i + 85, ik: 1.9 * k4, L: pj.light })); if (lod > 0) { const c = q[2], e = q[q.length - 1], m = [lerp(c[0], e[0], .6), lerp(c[1], e[1], .6) + 14 * k4]; near.push(strand([c, m, [e[0] - (e[0] - c[0]) * .1, e[1] + 26 * k4]], { w0: 4.6 * k4, w1: .8 * k4, g: clamp((g - .7) * 3.2, .1, 1), n: 5, seed: i + 95, ik: 1.3 * k4, hi: false, L: pj.light })); } });
  const lay = [tie(far), tie(mid), tie(near, { shadow: [2 * k4, 5 * k4, .45] })]; return only === undefined ? lay.join("") : lay[only];
}
// ---- the roots that feel out of the torn mouth and over the jaw. talk: they shiver and spread, the wood stays still
export function mouthRoots(pj, o = {}) {
  const { t = 0, talk = 0, lod = 1 } = o, k4 = pj.k4, L = [], sp = 1 + talk * .3;
  const R = [[[372, 636], [350, 672], [332, 716], [300, 752], [286, 800], [252, 822]], [[378, 632], [404, 668], [424, 702], [462, 724], [494, 752], [538, 760]], [[366, 640], [352, 700], [340, 742], [352, 800], [330, 866], [336, 918]], [[384, 640], [398, 700], [424, 746], [430, 800], [456, 850], [452, 906]], [[374, 650], [376, 710], [384, 780], [372, 850], [388, 930]], [[380, 660], [436, 690], [474, 706], [500, 700]], [[368, 660], [326, 700], [296, 706], [268, 726]]].slice(0, lod > 0 ? 7 : 4);
  R.forEach((p, i) => {
    const g = creepAt(t, i * 2.7 + 1, .68, 1, .5) * lerp(1, 1.04, talk), q = feel(p.map(([x, y], j) => pj.Ad(372 + (x - 372) * (j > 1 ? sp : 1), y, .3 + .02 * j)), t, i + 7, (7 + 7 * talk) * k4, talk * 1.1), w = [17, 17, 13, 12, 11, 9, 9][i] * k4;
    L.push(strand(q, { w0: w, w1: 1.6 * k4, g, n: 11, seed: i + 110, knots: 3, ik: 2.1 * k4, L: pj.light, pow: .8, grain: lod > 1 ? 2 : 0 }));
    const C = spl(q), fk = (s0, side, len, sd) => { const a = C.at(C.L * s0), b = C.at(C.L * Math.min(1, s0 + .12)), an = Math.atan2(b[1] - a[1], b[0] - a[0]) + side * .62, gg = clamp((g - s0) / (1 - s0) * 1.15), l = len * k4; if (gg < .04) return; L.push(strand(feel([a, [a[0] + Math.cos(an) * l * .5, a[1] + Math.sin(an) * l * .5], [a[0] + Math.cos(an + side * .35) * l, a[1] + Math.sin(an + side * .35) * l]], t, sd, 5 * k4 * (1 + talk), talk), { w0: w * .42, w1: .8 * k4, g: gg, n: 5, seed: sd, ik: 1.5 * k4, hi: false, L: pj.light })); };
    fk(.52, i % 2 ? 1 : -1, 46, i + 130); if (lod > 0) { fk(.7, i % 2 ? -1 : 1, 40, i + 140); if (i < 4) fk(.84, i % 2 ? 1 : -1, 30, i + 150); }
  });
  return tie(L, { shadow: [3 * k4, 6 * k4, .4] });
}
