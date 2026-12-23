// The ladle (Funayurei): THE TOWER from the side (shot 15c) and THE WELL straight down (shot 2b): whole drowned men standing on each other's shoulders. Designer T, 23 Dec 2026. Truth: crop-tower, monster-sheet.
// ============================== USAGE ==============================
//   import { tower, well } from "./folklore/cast/fy-tower.mjs";      FY.resetIds() + FY.mood("under") first (both are under-water pictures and bring their own water: a whole frame, no set needed)
//   tower(t, { bend: 0..1 | (t) => 0..1 (all of them lean towards the boat like weed in a current, from the top down; as a function every man follows the one above him 0.2 s later: best; about 1.1 s long),
//              sway: 1 (their one slow rhythm), hull: true (a dark shape) | svg string (B's hull, drawn between the towers and the water) | false, lamp: 0..1 (the lantern's warm glow through the surface; 1), bg: true }) -> svg
//   well(t, { fall: 0..1 (the camera falls through the first two layers; feed it linear-ish, 2-2.6 s), turn: 1 (layers turn slowly against each other), lamp: 0..1 (the last warm shimmer, first ring only; 1), bg: true }) -> svg
// ===================================================================
// How it is made: one man is typed point by point off crop-tower (crop px, origin = where he stands) and every point goes through the tower's own curve, so a man BENDS with his tower: no joints, no gaps.
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
import { hand, path, poly, sample, tubePts, taperLine, f1, l2, ease } from "./fy-hands.mjs";
const { M, E, hash, clamp, lerp, mix } = FY, D = Math.PI / 180, TAU = Math.PI * 2;
export const SWAY = (t) => Math.sin(t / 4.2 * TAU);   // the ONE rhythm of the dead
const P0 = (d, f, x = "") => d ? `<path d="${d}" fill="${f}"${x}/>` : "";
const LN = (pts, w, c, x = "") => `<path d="${path(pts, false)}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round"${x}/>`;

// ---------- one man, crop px of crop-tower (head 126 px = 1 hh); he stands at [460, 745]
const HH = 126, STEP = 422 / HH, c0 = (p) => [(p[0] - 460) / HH, (p[1] - 745) / HH, p[2]];
const T = (a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push(c0([a[i], a[i + 1]])); return r; };
const TORSO = T([352, 250, 420, 240, 466, 262, 500, 302, 520, 380, 532, 455, 540, 520, 470, 535, 402, 520, 405, 430, 400, 330, 372, 280]);
const PANL = T([362, 252, 392, 290, 405, 334, 412, 392, 410, 477, 408, 540, 397, 570, 383, 555, 366, 560, 347, 544, 339, 560, 312, 551, 326, 502, 334, 452, 329, 396, 322, 330, 318, 285, 340, 262]);
const PANR = T([436, 254, 468, 266, 491, 302, 508, 352, 520, 415, 535, 477, 545, 540, 556, 528, 566, 541, 581, 536, 569, 505, 556, 471, 549, 415, 542, 360, 530, 305, 512, 270, 478, 252]);
const LEGL = T([406, 505, 470, 512, 474, 545, 476, 588, 462, 625, 443, 674, 432, 660, 424, 670, 412, 655, 398, 654, 404, 610, 402, 560]);
const LEGR = T([456, 510, 545, 505, 562, 546, 596, 590, 583, 635, 565, 680, 552, 668, 540, 673, 528, 660, 512, 660, 530, 625, 536, 605, 500, 590, 462, 566]);
const FOOTL = T([404, 640, 432, 648, 420, 690, 402, 716, 408, 742, 404, 764, 384, 770, 362, 766, 352, 744, 350, 722, 372, 700, 392, 676]);
const FOOTR = T([518, 650, 546, 656, 536, 690, 540, 712, 560, 744, 558, 758, 540, 763, 520, 748, 500, 728, 486, 712, 500, 692, 512, 674]);
const NECK = T([322, 205, 352, 232, 372, 256, 384, 290, 440, 300, 462, 280, 440, 258, 412, 218, 394, 176, 360, 170]);
const SHL = c0([330, 318]), SHR = c0([528, 306]), L1 = 0.86, L2 = 1.12;
// ribs: [y at the breastbone, y at the side, how far out], both sides
const RIBS = [[292, 300, 40], [308, 320, 47], [324, 340, 52], [340, 360, 55], [356, 380, 57], [372, 400, 58]];
// the thrown-back head, upright three-quarter to the right, hh round its own centre
const HEAD = [[0, -0.5], [0.17, -0.47], [0.29, -0.33], [0.325, -0.17], [0.285, -0.07], [0.325, 0.03], [0.265, 0.15], [0.25, 0.3], [0.215, 0.5], [0.08, 0.575], [-0.05, 0.45], [-0.13, 0.24], [-0.2, 0.04], [-0.34, -0.03], [-0.42, -0.22], [-0.31, -0.42], [-0.14, -0.495]];
const EYE1 = [[0.02, -0.245], [0.13, -0.19], [0.155, -0.06], [0.075, 0.05], [-0.06, 0.035], [-0.125, -0.07], [-0.09, -0.2]];
const EYE2 = [[0.255, -0.215], [0.305, -0.13], [0.29, -0.02], [0.235, 0.015], [0.2, -0.07], [0.21, -0.18]];
const MOUTH = [[0.15, 0.13], [0.22, 0.2], [0.225, 0.35], [0.165, 0.47], [0.08, 0.45], [0.045, 0.32], [0.075, 0.18]];
const NOSE = [[0.195, 0.035], [0.225, 0.085], [0.185, 0.1], [0.155, 0.08]], HOL = [[-0.13, 0.12], [0.0, 0.13], [0.06, 0.24], [0.04, 0.4], [-0.04, 0.36], [-0.1, 0.25]];
const HSH = [[-0.42, -0.2], [-0.27, -0.1], [-0.15, 0.06], [-0.05, 0.3], [0.05, 0.5], [0.13, 0.545], [0.08, 0.575], [-0.05, 0.45], [-0.13, 0.24], [-0.2, 0.04], [-0.34, -0.03]];

// W = local hh -> screen; o { k, mir, v (which man), dep 0..1 (into the black), t, aim (deg of the reach in the local frame, null = arms thrown wide), u 0..1 (reaching), far }
function man(W, o) {
  const { k, v, t, mir } = o, dep = clamp(o.dep), far = o.far, C = (key) => mix(M[key], M.fog2, dep * 0.86), INK = mix(E.ink, M.deep, dep * 0.7), w = Math.max(1.6, k * 0.026), P = (a) => path(a.map((p) => W(p))), S = (d, f) => P0(d, f, ` stroke="${INK}" stroke-width="${f1(w * 2)}" paint-order="stroke" stroke-linejoin="round"`);
  const h1 = (i) => hash(v * 7.31 + i * 3.7), robe = C("robe"), robeD = C("robeD"), robeL = C("robeL"), sk = C("dskin"), skS = C("dskinS"), skD = C("dskinD"), skL = C("dskinL"), hole = C("hole"), tr = mix(robe, C("far1D"), 0.55), trD = mix(robeD, hole, 0.25);
  const out = {}; const x0 = mir ? -1 : 1;
  // legs (over the next man's shoulders)
  let s = S(P(FOOTL), sk) + S(P(FOOTR), sk);
  if (!far) { s += P0(P(T([392, 676, 372, 700, 350, 722, 352, 744, 362, 766, 372, 768, 366, 742, 380, 715, 402, 690])), skS) + P0(P(T([512, 674, 500, 692, 486, 712, 500, 728, 512, 728, 504, 710, 518, 690])), skS);
    s += [[374, 757, 377, 768], [388, 757, 390, 769], [536, 744, 543, 755], [547, 742, 552, 752]].map((q) => LN(T(q).map((p) => W(p)), w * 0.8, INK)).join(""); }
  s += S(P(LEGR), tr) + S(P(LEGL), tr);
  if (!far) { s += P0(P(T([456, 512, 480, 545, 540, 585, 552, 610, 540, 640, 528, 662, 512, 660, 530, 625, 536, 605, 500, 590, 462, 566])), trD) + P0(P(T([406, 505, 425, 520, 420, 580, 428, 625, 418, 662, 398, 654, 404, 610, 402, 560])), trD);
    s += P0(P(T([438, 578, 458, 575, 470, 592, 460, 612, 440, 616, 430, 598])), C("robeP")) + (h1(2) > 0.4 ? P0(P(T([564, 582, 584, 586, 588, 606, 574, 624, 560, 612])), C("robeP")) : ""); }
  out.legs = s;
  // trunk
  s = S(P(T([340, 262, 420, 250, 500, 262, 535, 320, 548, 420, 566, 520, 540, 530, 400, 536, 330, 540, 336, 440, 326, 320])), robeD) + S(P(TORSO), sk);
  if (!far) {
    s += P0(P(T([400, 296, 430, 300, 452, 320, 452, 372, 428, 392, 416, 420, 422, 465, 440, 500, 406, 505, 408, 430, 402, 340])), skD) + P0(P(T([470, 300, 492, 304, 512, 355, 524, 420, 534, 480, 536, 505, 505, 500, 516, 462, 512, 416, 492, 390, 468, 372, 466, 320])), skD);
    const br = (y0, y1, dx, sd) => { const m = 461, e = m + sd * dx + (sd > 0 ? y1 - 300 : 0) * 0.16; return tubePts(sample(T([m + sd * 5, y0, m + sd * dx * 0.42, y0 - 6, m + sd * dx * 0.82, y0 + 4, e, y1]).map((p) => W(p)), 2), (u) => k * (0.044 - 0.016 * u), { tip: true }); };
    s += P0(RIBS.map(([a, b, d]) => path(br(a, b, d, -1)) + path(br(a, b, d, 1))).join(""), sk) + P0(P(T([452, 282, 468, 280, 470, 330, 467, 384, 455, 384, 452, 330])), skL);
    // the clean hole, a crust of shells, the water in it
    const hc = [470, 430], ring = (r, dx = 0, dy = 0) => T(Array.from({ length: 12 }, (_, i) => [hc[0] + dx + Math.cos(i / 12 * TAU) * r * 0.95, hc[1] + dy + Math.sin(i / 12 * TAU) * r]).flat());
    s += S(P(ring(42)), skS) + P0(Array.from({ length: 13 }, (_, i) => { const a = i / 13 * TAU + h1(9), r = 41, q = 5.5 + 3 * h1(i); return P(T(Array.from({ length: 5 }, (_, j) => [hc[0] + Math.cos(a) * r * 0.95 + Math.cos(j * 1.257) * q, hc[1] + Math.sin(a) * r + Math.sin(j * 1.257) * q]).flat())); }).join(""), C("shell"), ` stroke="${INK}" stroke-width="${f1(w * 0.7)}"`);
    s += S(P(ring(33)), skD) + P0(P(ring(29, -5, 1)), hole);
    s += S(P(T([404, 492, 470, 500, 538, 488, 542, 512, 470, 526, 404, 514])), robeD) + LN(T([406, 502, 470, 511, 538, 499]).map((p) => W(p)), w * 0.7, robeL, ` opacity=".5"`);
  } else s += P0(P(T([438, 430, 456, 396, 486, 396, 500, 430, 486, 464, 456, 464])), hole);
  // arms: two bones, never longer or shorter; the sleeve hangs from them
  const arm = (sd) => {
    const S0 = sd < 0 ? SHL : SHR, rest = sd < 0 ? [193 + 5 * h1(4), 247 + 8 * h1(5)] : [-27 - 6 * h1(6), -62 - 6 * h1(7)], to = o.aim === null || o.aim === undefined ? rest : [o.aim + sd * 20, o.aim - sd * 4], near = (a, b) => b + Math.round((a - b) / 360) * 360, u = ease(o.u), lag = SWAY(t - 0.35) * 2.2;
    const a1 = lerp(rest[0], near(rest[0], to[0]), u) + lag, a2 = lerp(rest[1], near(rest[1], to[1]), u) + lag * 1.6 + Math.sin(t * 1.1 + v * 2) * 0.8;
    const El = [S0[0] + Math.cos(a1 * D) * L1, S0[1] + Math.sin(a1 * D) * L1], Wr = [El[0] + Math.cos(a2 * D) * L2, El[1] + Math.sin(a2 * D) * L2], G = (a, b) => [S0[0] + Math.cos(a1 * D) * a - Math.sin(a1 * D) * b * -sd * -1, S0[1] + Math.sin(a1 * D) * a + Math.cos(a1 * D) * b * -sd * -1];
    const dn = sd < 0 ? -1 : 1, q = (a, b) => { const p = G(a, b * dn); return p; };   // b + = the hanging side
    const fa = tubePts([l2(S0, El, 0.75), El, l2(El, Wr, 0.35), l2(El, Wr, 0.7), Wr].map((p) => W(p)), (z) => k * lerp(0.155, 0.1, clamp(z * 1.15)), { tip: false, root: true });
    const back = S(path([q(0.72, -0.24), q(0.9, -0.2), q(1.04, 0.1), q(1.02, 0.5), q(0.86, 0.56), q(0.8, 0.2)].map((p) => W(p))), trD);
    const sl = [q(-0.18, -0.34), q(0.15, -0.24), q(0.5, -0.2), [...q(0.86, -0.27), 1], q(0.86, 0.05), q(0.9, 0.3), [...q(0.98, 0.54 + 0.05 * h1(sd + 3)), 1], [...q(0.85, 0.49), 1], [...q(0.8, 0.58), 1], q(0.45, 0.55), q(0.12, 0.62), q(-0.12, 0.45)];
    let f = S(path(sl.map((p) => W(p))), robe);
    if (!far) {
      f += P0(path([q(0.1, 0.6), q(0.28, 0.22), q(0.6, 0.18), q(0.87, 0.12), q(0.9, 0.3), q(0.97, 0.5), q(0.85, 0.47), q(0.8, 0.55), q(0.45, 0.53)].map((p) => W(p))), robeD) + LN([q(0.0, -0.27), q(0.3, -0.19), q(0.56, -0.16), q(0.82, -0.22)].map((p) => W(p)), w * 1.5, mix(robeL, C("glint"), 0.4));
      f += LN([q(0.76, -0.16), q(0.77, 0.1), q(0.82, 0.38)].map((p) => W(p)), w * 0.9, robeL, ` stroke-dasharray="${f1(k * 0.06)} ${f1(k * 0.045)}"`) + LN([q(0.02, -0.05), q(0.22, 0.12), q(0.3, 0.34)].map((p) => W(p)), w * 0.9, INK);
      if (h1(sd + 11) > 0.35) f += P0(path([q(0.36, 0.36), q(0.6, 0.33), q(0.68, 0.43), q(0.55, 0.52), q(0.38, 0.5)].map((p) => W(p))), C("robeP"));
      f += drips(q, W, k, t, v + sd * 3, C);
    }
    const wr = W(Wr), e2 = W(l2(El, Wr, 0.8)), fd = Math.atan2(wr[1] - e2[1], wr[0] - e2[0]) / D, sideT = (sd < 0 ? 1 : -1) * x0, opens = 10 * sd * x0;
    const hd = hand("open", { x: wr[0], y: wr[1], k: k * 0.98, ang: fd + opens * (1 - u) + 0, side: sideT, fdir: fd, t, plain: true, wet: 0, fore: 0.1, lw: w, far: far ? 2 : 0, tone: { f: sk, s: skS, d: mix(skS, skD, 0.45), l: skL, i: INK }, light: [0, -1] });
    return back + S(path(fa), sk) + (far ? "" : P0(path(tubePts([El, l2(El, Wr, 0.4), l2(El, Wr, 0.96)].map((p) => { const z = W(p); return [z[0] + (sd * x0) * k * 0.045, z[1] + k * 0.02]; }), (z) => k * lerp(0.075, 0.05, z), { tip: false })), skS)) + f + hd.svg;
  };
  const panel = (A, sh, st1) => S(P(A), robe) + (far ? "" : P0(P(sh), robeD) + st1);
  const lap = (o.t ? Math.sin(t * 1.5 + v) : 0) * 3, dash = ` stroke-dasharray="${f1(k * 0.06)} ${f1(k * 0.045)}"`, wv = (A) => A;
  s += arm(-1) + arm(1);
  s += panel(PANL, T([392, 290, 405, 334, 412, 392, 410, 477, 408, 540, 397, 566, 392, 500, 394, 420, 386, 340, 372, 285]), LN(T([350, 300, 356, 380, 350, 470, 334, 540]).map((p) => W(p)), w * 0.9, robeL, dash) + LN(T([372, 285, 386, 340, 394, 420, 392, 500, 384, 552]).map((p) => W(p)), w * 0.8, INK) + P0(P(T([340, 478, 362, 474, 366, 498, 352, 516, 336, 506])), C("robeP")) + LN(T([336, 400, 345, 440, 338, 480]).map((p) => W(p)), w * 0.8, INK));
  s += panel(PANR, T([478, 252, 512, 270, 530, 305, 542, 360, 549, 415, 556, 471, 569, 505, 578, 534, 566, 538, 552, 500, 536, 430, 526, 360, 508, 300]), LN(T([452, 262, 480, 290, 500, 345, 514, 412, 530, 480, 540, 528]).map((p) => W(p)), w * 0.8, INK) + LN(T([470, 258, 498, 285, 518, 345, 530, 420, 548, 490, 558, 525]).map((p) => W(p)), w * 0.9, robeL, dash));
  // neck: long, bent back, tendons, a rope
  s += S(P(NECK), sk);
  if (!far) s += P0(P(T([322, 205, 352, 232, 372, 256, 384, 290, 402, 294, 392, 250, 370, 215, 350, 192])), skS) + LN(T([372, 205, 400, 245, 432, 282]).map((p) => W(p)), w * 0.8, INK) + LN(T([350, 212, 385, 250, 410, 290]).map((p) => W(p)), w * 0.6, INK) + (h1(8) > 0.45 ? LN(T([370, 262, 398, 256, 440, 236]).map((p) => W(p)), w * 3.4, INK) + LN(T([370, 262, 398, 256, 440, 236]).map((p) => W(p)), w * 2, C("drope")) : "");
  // the water out of the hole: a pale thread that never stands still
  if (!far) { const z = (i) => Math.sin(t * 3.1 + i * 1.3 + v) * 3, ln = 60 + 40 * h1(12);
    s += P0(P(T([446, 462, 470, 468, 496, 460, 498 + z(0), 490, 494 + z(1), 520 + ln * 0.4, 489 + z(2), 540 + ln, 484 + z(2), 540 + ln * 0.9, 482 + z(1), 505, 470 + z(1), 490 + ln * 0.5, 463 + z(2), 492 + ln * 0.35, 456 + z(0), 485])), C("glint"), ` opacity=".85"`) + LN(T([460, 468, 464 + z(1), 490, 466 + z(2), 510]).map((p) => W(p)), w * 0.9, C("foam")) + LN(T([486, 466, 490 + z(1), 500, 488 + z(2), 540 + ln * 0.5]).map((p) => W(p)), w * 0.9, C("foam")); }
  out.body = s;
  // head: thrown back; black caves, the black mouth open to the light
  const hr = (-68 - 14 * h1(13) + o.nod) * D, hc = c0([326 - 6 * h1(14), 168]), Hq = (p) => { const y = p[1] - 0.12, x = p[0] - 0.02; return W([hc[0] + (x * Math.cos(hr) - y * Math.sin(hr)) * 1.04 + 0.1, hc[1] + (x * Math.sin(hr) + y * Math.cos(hr)) * 1.04 + 0.02]); }, HP = (a) => path(a.map(Hq));
  const hang = (a, len, i) => { const p = Hq(a), sw = Math.sin(t * 1.5 + i + v) * 0.06 * k; return [p, [p[0] - x0 * 0.05 * k + sw * 0.4, p[1] + len * k * 0.5], [p[0] - x0 * 0.02 * k + sw, p[1] + len * k]]; };
  s = v % 3 === 1 ? "" : [[-0.41, -0.2, 0.62], [-0.38, -0.32, 0.8], [-0.36, -0.08, 0.5], [-0.28, -0.02, 0.62], [-0.2, 0.03, 0.42]].map(([x, y, l], i) => P0(path(tubePts(hang([x, y], l * (0.8 + 0.5 * h1(20 + i)), i), (z) => k * lerp(0.07, 0.012, z), { root: true })), C("dhair"))).join("");
  s += S(HP(HEAD), sk);
  if (!far) s += P0(HP(HSH), skS) + P0(HP(HOL), skD) + P0(HP([[0.03, -0.44], [0.17, -0.42], [0.25, -0.3], [0.12, -0.33], [-0.05, -0.38]]), skL);
  s += P0(HP(EYE1) + HP(EYE2) + HP(MOUTH) + (far ? "" : HP(NOSE)), hole, far ? "" : ` stroke="${mix(skD, INK, 0.5)}" stroke-width="${f1(w * 1.2)}"`);
  const e1 = Hq([0.05 + 0.02, -0.1]), e2 = Hq([0.262, -0.11]);
  s += `<circle cx="${f1(e1[0])}" cy="${f1(e1[1])}" r="${f1(k * 0.026)}" fill="${mix(E.pin, M.fog2, dep * 0.6)}"/><circle cx="${f1(e2[0])}" cy="${f1(e2[1])}" r="${f1(k * 0.02)}" fill="${mix(E.pin, M.fog2, dep * 0.6)}"/>`;
  if (!far) { s += S(HP([[-0.17, -0.03], [-0.12, -0.08], [-0.09, -0.01], [-0.11, 0.08], [-0.17, 0.08]]), skS);
    s += Array.from({ length: 4 }, (_, i) => { const p = Hq([-0.18 + 0.13 * i + 0.04 * h1(i + 30), -0.34 - 0.08 * h1(i + 34)]); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(k * (0.028 + 0.018 * h1(i + 40)))}" fill="${C("shell")}" stroke="${INK}" stroke-width="${f1(w * 0.8)}"/>`; }).join(""); }
  out.head = s; return out;
}
function drips(q, W, k, t, seed, C) { let s = ""; for (let i = 0; i < 2; i++) { const p = W(q(0.5 + 0.28 * i, 0.55)), L = k * (0.18 + 0.2 * hash(seed + i)), z = Math.sin(t * 2.6 + seed + i) * k * 0.02; s += `<path d="M${f1(p[0] - k * 0.03)} ${f1(p[1])}q${f1(k * 0.02 + z)} ${f1(L * 0.5)} ${f1(k * 0.02 + z)} ${f1(L)}q${f1(k * 0.02)} ${f1(-L * 0.5)} ${f1(k * 0.025)} ${f1(-L)}Z" fill="${C("glint")}" opacity=".7"/>`; } return s; }

// ---------- the towers
const HULL = FP.VIEWS.TOWER.hull;
function column(t, c, st) {
  const bendAt = (y) => { const d = Math.max(0, (y - c.top) / (STEP * c.k)); return typeof st.bend === "function" ? ease(st.bend(t - 0.2 * d)) : ease(clamp((st.bend ?? 0) * (1 + 0.12 * 5) - 0.12 * d)); };
  const h = (y) => clamp((2250 - y) / (2250 - c.top)), sw = (st.sway ?? 1) * 9 * (c.k / 96), X = (y) => c.x + SWAY(t) * sw * h(y) + Math.sin(y / 310 + c.seed) * 14 * (c.k / 96) + c.lean * bendAt(y) * h(y) ** 1.35;
  const men = []; let y = c.top + 5.35 * c.k, k = c.k;
  for (let j = 0; j < 9 && y - 5.4 * k < 1960; j++) { men.push({ y, k, j }); k *= 0.925; y += STEP * k; }
  const body = men.map((m) => {
    const W = (p) => { const Y = m.y + p[1] * m.k, a = -Math.atan((X(Y + 30) - X(Y - 30)) / 60), xx = p[0] * m.k * (c.mir ? -1 : 1), q = [X(Y) + xx * Math.cos(a), Y + xx * Math.sin(a)]; return p[2] ? [q[0], q[1], 1] : q; };
    const b = bendAt(m.y - 4 * m.k), s0 = W([0, -3.6]), tx = lerp(HULL.x, c.x, 0.35), ty = HULL.y + 60 - m.j * 40, g = Math.atan2(ty - s0[1], (tx - s0[0]) * (c.mir ? -1 : 1)) / D + Math.atan((X(m.y - 300) - X(m.y)) / 300) / D * 0;
    return man(W, { k: m.k, v: c.seed + m.j * 5, dep: clamp(c.dep + (m.y - 4 * m.k - 700) / 1250), t, mir: c.mir, far: c.far, aim: g, u: b, nod: b * -6 + SWAY(t - 0.2) * 2 });
  });
  let s = ""; for (let j = men.length - 1; j >= 0; j--) s += (j === men.length - 1 ? body[j].body : "") + (j < men.length - 1 ? "" : "") + (j > 0 ? body[j - 1].legs + body[j - 1].body + body[j].head : body[0].head);
  return s;
}
export function tower(t, st = {}) {
  const V = FP.VIEWS.TOWER, main = V.towers.map((q, i) => ({ x: q.x, k: q.k, top: V.topY + [10, 60, 85, 25][i], lean: [205, 70, -75, -215][i], mir: q.x > 540, seed: [1, 9, 4, 15][i], dep: q.k < 90 ? 0.1 : 0 }));
  const back = [{ x: 70, k: 46, top: 700, lean: 130, seed: 3 }, { x: 310, k: 50, top: 660, lean: 80, seed: 6 }, { x: 545, k: 48, top: 690, lean: 6, seed: 11 }, { x: 775, k: 50, top: 670, lean: -80, seed: 8, mir: true }, { x: 1015, k: 45, top: 705, lean: -130, seed: 2, mir: true }].map((c) => ({ ...c, far: true, dep: 0.52 }));
  let s = st.bg === false ? "" : water(t, st);
  s += back.map((c) => column(t, c, st)).join("") + `<rect width="1080" height="1920" fill="${M.fog2}" opacity=".3"/>`;
  if (st.hull !== false) s += typeof st.hull === "string" ? st.hull : hullShape(t);
  s += silt(t, 26, 3);
  s += [0, 3, 1, 2].map((i) => column(t, main[i], st)).join("");
  const id = FY.uid("g"); s += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="${M.deep}" stop-opacity="0"/><stop offset=".78" stop-color="${M.deep}" stop-opacity=".72"/><stop offset="1" stop-color="${M.deep}"/></linearGradient><rect width="1080" height="1920" fill="url(#${id})"/>`;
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

// ---------- the well (grey box; the real one follows)
export function well(t, st = {}) { return `<rect width="1080" height="1920" fill="${M.deep}"/>`; }
