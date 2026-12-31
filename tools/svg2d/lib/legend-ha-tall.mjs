// THE TALL ONE (Hachishakusama, 30 Dec 2026). Opus 5.6. One design, drawn after the approved paintings (design/google k01-v3 face, k01-v4 body, k09, k19, k25-b).
// ============================== USAGE ==============================
//   face({ x, y (middle between the eyes), k (size, 1 = picture 1), roll deg, turn -1..1, nod, po 0..1 (round hole), long 0..1 (the long hole), smile 1..-1, lid 0..1, brow 0..1, look [x, y], strands 0..14, t, wind, warm 0..1, wet, bun })
//      -> { back (hair behind), front, jaw (where the neck comes in, below the jaw), map(p) }
//   neck(P, w0, w1, o)   the looped neck with its rings; P from the chest to the jaw
//   spine(P, o)          knobs of the back along P (drawn above it) + ribs under it
//   arm / leg / hand / foot / cloth: see below. Exactly two legs, two arms, one neck. Hands without nails.
// ===================================================================
import { INK, R1, mix, lerp, clamp, hash, uid, ss, T, sp, pts, pl, fill, line, clip, br, strand, shp, limb, fuse, hem, prof, soft } from "./legend-ha-ink.mjs";
import { logArm, logHand, logHead, logLeg } from "./limbs.mjs";
const q = (h) => T(h, 1), D = Math.PI / 180;
export const SK = () => [q("#5d4a4a"), q("#9a817a"), q("#c3aea2"), q("#dccbbb"), q("#f4e9d8")];          // skin, dark .. light
export const CL = () => ({ d: q("#5f6a76"), s: q("#8e98a0"), b: q("#b9c0c2"), l: q("#dcdcd4"), h: q("#f3efe2"), st: q("#a98870"), dirt: q("#8d8574"), warm: q("#f3dcb4") });
// ---------- THE FACE. Drawn in the coordinates of the painting (eyes at 415, 755), then set in place
export function face(o = {}) {
  const k = o.k ?? 1, tu = clamp(o.turn ?? 0, -1, 1), po = clamp(o.po ?? 0), lo = clamp(o.long ?? 0), sm = o.smile ?? 1, lid = o.lid ?? .22, brw = o.brow ?? .35, t = o.t ?? 0, wind = o.wind ?? 0, warm = o.warm ?? 1, nst = o.strands ?? 5, S = SK(), C = CL(), look = o.look ?? [0, 0];
  const open = Math.max(po, lo), r = (o.roll ?? 0) * D, cr = Math.cos(r), sr = Math.sin(r), X0 = 415, Y0 = 755, nod = o.nod ?? 0;
  // the head as a soft round body: turning pushes the middle further than the edge
  const w = ([x, y, c]) => {
    let u = (x - X0) / 150, z = Math.max(0, 1 - u * u * .8), yy = y - Y0; if (yy > 130 && lo) yy = 130 + (yy - 130) * (1 + .46 * lo) ; else if (yy > 130 && po) yy = 130 + (yy - 130) * (1 + .1 * po);
    const bw = o.bow ?? 0; if (bw) yy = yy < -150 ? -150 * (1 - .55 * bw) + 175 * bw + (yy + 150) * (1 + .5 * bw) : yy * (1 - .55 * bw) + 175 * bw; yy += nod * 26 * z; const xx = u * 150 * (1 - .13 * Math.abs(tu)) + tu * 62 * z, lw = lo && yy > 100 ? 1 + .16 * lo * Math.min(1, (yy - 100) / 90) : 1, X = xx * lw * k, Y = yy * k, p = [o.x + X * cr - Y * sr, o.y + X * sr + Y * cr]; if (c) p.push(1); return p; };
  const M = (P) => P.map(w), F = (P, c, op) => fill(sp(M(P)), c, op), B = (P, wd, c = INK, op = 1) => br(M(P), wd * k, c, op), lw = 6.2 * Math.max(.62, Math.sqrt(k)), dl = q("#4a3a3a"), ml = q("#8a7068");
  // ---- hair behind and long wet strands
  let back = ""; const HR = [q("#0d1016"), q("#171b22"), q("#2b323b")], sway = (i, y) => Math.sin(t * 1.35 + i * 1.9) * (y / 420) * 13 + wind * y * .16;
  const st = (sd, i, L, x0, y0) => { const e = L, P = [[x0, y0]]; for (let j = 1; j <= 5; j++) { const v = j / 5, yy = e * v; P.push([x0 + sd * (10 + 22 * Math.sin(v * 2.4 + i)) * v, y0 + yy]); } const W = M([P[0]])[0]; return [W, ...P.slice(1).map((p, j) => { const v = (j + 1) / 5, yy = e * v * k; return [W[0] + sd * (8 + 20 * Math.sin(v * 2.4 + i)) * v * k + sway(i, yy), W[1] + yy]; })]; };   // the strands always hang straight down, however the head lies
  const strandsOf = (n, front) => { let s = ""; for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, h = hash(i * 3.7 + (front ? 9 : 2)); s += strand(st(sd, i, (front ? 250 : 330) + 260 * h + nst * 16, X0 + sd * (front ? 118 + 16 * h : 104 + 38 * h), front ? 700 + 60 * h : 770 + 60 * h), (front ? 6 : 13) * k * (.6 + .7 * hash(i * 1.3)), HR[i % 3]); } return s; };
  back += strandsOf(Math.round(6 + nst * 1.6), false);
  // bun
  const bun = o.bun === false ? "" : (() => { const P = [[352, 520], [340, 476], [368, 440], [415, 428], [462, 440], [490, 476], [478, 522], [415, 540]], g = [q("#6f7780"), q("#a3a9ad"), q("#454c55")]; return shp(M(P), g[0], lw, Array.from({ length: 13 }, (_, i) => { const u = (i - 6) / 6; return B([[415 + u * 66, 540], [415 + u * 84, 490], [415 + u * 36, 436]], 4.5, g[1 + i % 2], .9); }).join("")); })();
  // hair cap
  const g0 = q("#7d858c"), g1 = q("#b4babd"), g2 = q("#474e57"), cap = [[282, 800], [262, 720], [270, 620], [310, 545], [360, 505], [415, 494], [470, 505], [520, 545], [560, 620], [568, 720], [548, 800], [500, 640], [415, 590], [330, 640]];
  let hair = shp(M(cap), g0, lw, Array.from({ length: 34 }, (_, i) => { const u = (i - 16.5) / 16.5, x = 415 + u * 150; return B([[415 + u * 70, 500 + Math.abs(u) * 22], [415 + u * 118, 560 + Math.abs(u) * 40], [x, 640 + Math.abs(u) * 130]], 4.4, [g1, g2, g2][i % 3], .85); }).join(""));
  // ears
  const ear = (sd) => { const P = [[sd * 128, 752], [sd * 142, 734], [sd * 157, 742], [sd * 160, 784], [sd * 150, 830], [sd * 134, 862], [sd * 124, 840]].map(([x, y]) => [X0 + x, y]); return shp(M(P), S[2], lw * .85, B([[X0 + sd * 148, 750], [X0 + sd * 152, 790], [X0 + sd * 138, 830]], 5, S[0], .8) + B([[X0 + sd * 140, 762], [X0 + sd * 143, 790], [X0 + sd * 132, 812]], 4, S[1])); };
  hair += (tu < .55 ? ear(1) : "") + (tu > -.55 ? ear(-1) : "");
  // ---- skin
  const O = [[306, 640], [340, 604], [415, 592], [490, 604], [524, 640], [545, 700], [546, 762], [536, 830], [514, 880], [512, 960], [494, 1020], [470, 1070], [444, 1092], [415, 1098], [386, 1092], [358, 1068], [334, 1018], [318, 960], [316, 880], [294, 830], [284, 762], [285, 700]], d = sp(M(O)), id = uid("f");
  let s = "";
  let pn = ""; const flat = (P, c, op) => { pn += F(P, c, op); };
  // big soft planes: middle lit, edges falling away
  flat([[318, 640], [415, 604], [512, 640], [528, 740], [505, 830], [488, 900], [486, 990], [452, 1050], [415, 1062], [378, 1050], [344, 990], [342, 900], [325, 830], [302, 740]], S[3]);
  flat([[352, 640], [415, 618], [480, 640], [486, 690], [450, 700], [415, 700], [380, 700], [344, 690]], S[4], .55);
  // temples, hollow cheeks with torn wet skin
  for (const sd of [-1, 1]) { const m = (L) => L.map(([x, y]) => [X0 + sd * x, y]);
    flat(m([[96, 640], [130, 650], [134, 760], [112, 730], [104, 690]]), S[1], .75);
    flat(m([[134, 790], [92, 838], [70, 900], [72, 990], [56, 1064], [110, 1010], [116, 880]]), S[1], 1); flat(m([[138, 806], [100, 866], [90, 950], [80, 1030], [124, 1000], [126, 870]]), S[0], .95); flat(m([[130, 792], [104, 800], [66, 836], [92, 826], [126, 812]]), S[4], .8);
    flat(m([[30, 712], [64, 690], [104, 706], [118, 752], [104, 796], [70, 806], [36, 790], [22, 752]]), S[1], .95); flat(m([[40, 726], [68, 708], [98, 722], [108, 752], [70, 742], [30, 762]]), S[2], .9); flat(m([[24, 730], [32, 716], [26, 800], [14, 830]]), S[1], .8); }
  // wrinkles of the forehead
  const fr = brw * 8; for (const [y, a, x0, x1, wd] of [[640, 3, 372, 462, 3], [655, 5, 350, 484, 4], [668, 7, 356, 478, 4.4], [626, 2, 388, 446, 2.6]]) s += B([[x0, y + a - fr], [(x0 + 415) / 2, y - fr - a * .4], [415, y + a - fr], [(x1 + 415) / 2, y - fr - a * .6], [x1, y + a * .6 - fr]], wd, dl, .8);
  // eyes: wet, black through and through, one still pin of light
  for (const sd of [-1, 1]) { const m = (L) => L.map(([x, y, c]) => [X0 + sd * x, y, c]), up = 20 + lid * 13, dn = 11 + lid * 4;
    s += B(m([[22, 764], [34, 730], [68, 706 - lid * 6], [102, 722], [116, 756]]), 4.5, dl, .85) + B(m([[36, 736], [68, 717 - lid * 6], [100, 732]]), 3, ml, .9);
    s += B(m([[18, 792], [44, 814], [82, 812], [112, 784]]), 5, dl, .9) + B(m([[30, 780], [58, 796], [92, 792], [112, 772]]), 3.6, ml) + F(m([[40, 786], [68, 797], [98, 786], [88, 804], [64, 808], [46, 800]]), S[3], .8) + B(m([[36, 826], [66, 836], [94, 822]]), 3, ml, .8);
    const E = m([[26, 768, 1], [44, 757 - up * .55], [70, 757 - up * .8], [94, 757 - up * .4], [108, 762, 1], [88, 757 + dn * .8], [62, 758 + dn], [40, 764 + dn * .6]]), eD = sp(M(E));
    s += line(eD, 13 * k, mix(S[1], q("#7a3f3c"), .45), .9) + fill(eD, "#040507") + clip(eD, F(m([[30, 757 + dn * .3], [66, 757 + dn * .6], [104, 757 + dn * .2], [104, 800], [30, 800]]), q("#28333c"), .9));
    const gl = w([X0 + sd * 66 + look[0] * 12 + (sd > 0 ? -4 : 0), 750 - lid * 4 + look[1] * 6]); s += `<circle cx="${R1(gl[0])}" cy="${R1(gl[1])}" r="${R1(4.6 * k)}" fill="#fffef2"/><circle cx="${R1(gl[0] + 11 * k)}" cy="${R1(gl[1] + 6 * k)}" r="${R1(1.9 * k)}" fill="#cfd8de" opacity=".8"/>`;
    s += B(m([[20, 772], [44, 754 - up * .55], [70, 753 - up * .8], [96, 754 - up * .4], [118, 768]]), 8.5, INK);
    for (const [a, b] of [[776, 768], [784, 784], [792, 800], [768, 752]]) s += B(m([[110, a - 6], [122, (a + b) / 2 - 4], [134, b]]), 3, dl, .75);
    // brow: a few grey hairs, kindly lifted, or drawn together when the smile is gone
    const bw = sm < 0 ? -12 * sm : 0; s += B(m([[34 - bw * .4, 706 + bw - fr], [62, 688 - fr + bw * .2], [96, 692 - fr], [116, 706 - fr]]), 10, q("#6f6a6a"), .9) + B(m([[36 - bw * .4, 703 + bw - fr], [64, 685 - fr + bw * .2], [96, 690 - fr]]), 4, q("#aaa7a3"), .9) + B(m([[14, 700 - fr + bw], [20, 682 - fr], [12, 668 - fr]]), 3.4, dl, .7); }
  // nose
  const N = lo * 6; flat([[398, 740], [390, 830], [380, 858], [392, 876], [414, 884], [440, 876], [452, 856], [440, 830], [430, 740], [434, 850], [396, 850]], S[1], .8); flat([[404, 742], [400, 830], [404, 862], [428, 862], [430, 830], [424, 742]], S[4], .55);
  s += B([[392, 742], [394, 800], [382, 838], [377, 858], [388, 874]], 5, dl) + B([[438, 742], [434, 800], [446, 838], [452, 858], [442, 874]], 4, dl, .9) + F([[386, 866], [398, 860], [414, 872], [430, 860], [444, 866], [430, 880], [414, 886], [398, 880]], mix(S[3], q("#f0905a"), .55 * warm)) + B([[379, 858], [386, 873], [398, 868]], 6) + B([[396, 868], [406, 879], [416, 882], [426, 878], [434, 868]], 6.5) + B([[432, 868], [444, 873], [451, 857]], 6) + F([[404, 838], [414, 830], [424, 838], [420, 850], [408, 850]], S[4], .9);
  // folds from the nose to the jaw
  const fold = (sd) => { const m = (L) => L.map(([x, y]) => [X0 + sd * x, y]), wd = open * 26; return B(m([[40, 850], [56 + wd * .4, 900], [62 + wd, 950], [54 + wd, 1000]]), 6, INK, .92) + B(m([[82, 846], [80 + wd * .4, 900], [76 + wd, 960], [70 + wd, 1010]]), 4, dl, .8) + B(m([[92, 900], [88, 970], [66, 1030]]), 3, ml, .8); }; s += fold(1) + fold(-1);
  s += F([[366, 1030], [415, 1052], [464, 1030], [440, 1066], [415, 1074], [390, 1066]], S[2]) + B([[352, 1004], [382, 1044], [415, 1056], [448, 1044], [478, 1004]], 4.6, dl, .9) + B([[362, 1040], [390, 1072], [415, 1078], [442, 1070], [470, 1036]], 3.4, ml, .9);
  // mole
  s += (() => { const p = w([366, 852]); return `<ellipse cx="${R1(p[0])}" cy="${R1(p[1])}" rx="${R1(5.6 * k)}" ry="${R1(5.2 * k)}" fill="${q("#1c1416")}"/>`; })();
  // ---- the mouth
  if (open < .14) { const up = sm * 14, cy = 950, L = [[362, cy - up], [380, cy - up * .1], [398, cy + 3], [415, cy + 5], [432, cy + 3], [452, cy - up * .1], [470, cy - up]];
    s += F([[376, 950], [415, 958], [456, 950], [440, 968], [415, 974], [392, 968]], mix(S[1], q("#b06a5c"), .5)) + B(L, 8.5) + B([[358, cy - up - 8], [361, cy - up + 2], [366, cy - up + 8]], 5) + B([[474, cy - up - 8], [471, cy - up + 2], [466, cy - up + 8]], 5) + B([[392, 988], [415, 994], [438, 988]], 4, ml);
    for (let i = -5; i <= 5; i++) s += B([[415 + i * 8.4, 914 + Math.abs(i) * 2], [415 + i * 8.8, 942 - Math.abs(i) * sm]], 2.8, ml, .85) + (Math.abs(i) < 4 ? B([[415 + i * 9, 962], [415 + i * 8.4, 976]], 2.4, ml, .8) : ""); }
  else { const rx = lerp(22, 58, lo) * ss(open) , y0 = lerp(948, 902, lo), y1 = lerp(948 + 24 * po, 1062, lo), cy = (y0 + y1) / 2, ry = Math.max(rx * (lo ? 0 : 1), (y1 - y0) / 2), P = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [415 + Math.cos(a) * rx * (1 - lo * .34 * (Math.sin(a) + .35)), cy + Math.sin(a) * ry]; }), R = (f0, g) => { const f = 1 + (f0 - 1) * (1 - .55 * lo); return P.map(([x, y]) => [415 + (x - 415) * f, cy + (y - cy) * g]); };
    s += F(R(2.1, 1.0 + 26 / ry), S[1], .8) + F(R(1.72, 1 + 19 / ry), S[2]) + F(R(1.5, 1 + 14 / ry), S[3]) + line(sp(M(R(1.36, 1 + 9 / ry))), 4 * k, S[0], .7);
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + .1, c = Math.cos(a), e = Math.sin(a), h = hash(i * 2.3); s += B([[415 + c * rx * 1.15, cy + e * (ry + 5)], [415 + c * (rx * 1.5 + 14 * h), cy + e * (ry + 16 + 16 * h)]], 3, dl, .75); }
    s += fill(sp(M(R(1.12, 1 + 4 / ry))), S[0]) + fill(sp(M(P)), "#020203") + clip(sp(M(P)), F([[415 - rx, cy + ry * .72], [415, cy + ry * .5], [415 + rx, cy + ry * .72], [415 + rx, cy + ry * 1.3], [415 - rx, cy + ry * 1.3]], q("#1b1518"), .9)); }
  // light of the lamp from below
  if (warm > .05) { const or = q("#f4a765"); s += F([[318, 900], [322, 970], [345, 1030], [380, 1086], [415, 1096], [450, 1086], [486, 1030], [508, 970], [510, 900], [530, 1000], [470, 1120], [360, 1120], [300, 1000]], or, .75 * warm) + F([[538, 740], [528, 820], [506, 870], [512, 800]], or, .6 * warm) + F([[384, 1070], [415, 1080], [446, 1070], [430, 1090], [400, 1090]], q("#ffd9a0"), .6 * warm); }
  // wet light
  s += B([[335, 790], [342, 830], [338, 868]], 5, q("#f4f8f8"), .8) + B([[498, 806], [502, 840], [496, 874]], 4, q("#f4f8f8"), .7) + F([[362, 632], [370, 628], [374, 638], [366, 644]], q("#ffffff"), .75) + F([[466, 622], [474, 620], [476, 630], [468, 632]], q("#ffffff"), .75);
  // torn cheeks
  for (const sd of [-1, 1]) { const m = (L) => L.map(([x, y]) => [X0 + sd * x, y]); const L1 = m([[110, 838, 1], [94, 868], [86, 906], [88, 944, 1], [96, 914], [100, 880]]); s += F(L1, "#07070a") + B(m([[110, 836], [91, 868], [82, 908], [86, 950]]), 4.5, S[4]) + B(m([[112, 834], [102, 880], [98, 922], [86, 960]]), 3.4, dl) + B(m([[84, 960], [80, 1000], [66, 1036]]), 4.6, dl, .9); }
  const skin = fill(d, S[2]) + clip(d, soft(pn + line(d, 44 * k, S[0], .8), 7 * k) + s) + line(d, lw);
  // headcloth with its knot
  const band = [[262, 748], [252, 690], [258, 628], [300, 572], [362, 540], [398, 546], [430, 546], [468, 540], [530, 572], [572, 628], [578, 690], [568, 748], [548, 690], [508, 622], [450, 586], [415, 580], [380, 586], [322, 622], [282, 690]];
  const fd = (a, b, c, wd, cc) => B([a, b, c], wd, cc, .85); let bandIn = F([[262, 760], [250, 690], [300, 590], [390, 560], [330, 600], [284, 690]], C.s, .8) + F([[540, 600], [578, 690], [566, 760], [552, 680], [500, 600]], C.warm, .5 * warm + .2); for (const [a, b, c] of [[[268, 720], [282, 640], [350, 576]], [[276, 700], [304, 634], [376, 580]], [[562, 720], [546, 640], [480, 576]], [[552, 690], [524, 624], [452, 572]], [[262, 660], [290, 600], [350, 560]]]) bandIn += fd(a, b, c, 4.5, C.d);
  const ear2 = (sd) => { const m = (L) => L.map(([x, y, c]) => [X0 + sd * x, y, c]), fl = Math.sin(t * 1.9 + sd) * 4 + wind * 10; return shp(M(m([[18, 552, 1], [62, 524], [118, 516 + fl, 1], [92, 556 + fl * .5], [52, 568], [18, 560, 1]])), C.l, lw * .9, F(m([[24, 556], [60, 542], [104, 526], [74, 566], [40, 570]]), C.s, .8) + B(m([[24, 554], [54, 542], [84, 536]]), 4, C.d)); };
  const knot = shp(M([[392, 536], [408, 530], [430, 530], [440, 540], [436, 562], [428, 572], [402, 572], [394, 556]]), C.l, lw * .9, B([[396, 566], [414, 548], [432, 536]], 4.5, C.d) + B([[412, 570], [424, 556], [436, 550]], 3.6, C.d) + F([[396, 540], [410, 536], [400, 566]], C.s, .7));
  const cloth = shp(M(band), C.b, lw, F([[300, 580], [380, 552], [450, 552], [540, 590], [450, 574], [380, 574]], C.h, .7) + bandIn) + ear2(-1) + ear2(1) + knot;
  const hl = Array.from({ length: 12 }, (_, i) => { const u = (i - 5.5) / 5.5; return B([[415 + u * 62, 582 + Math.abs(u) * 8], [415 + u * 78, 606 + Math.abs(u) * 14]], 3.4, i % 2 ? g2 : g1, .8); }).join("");
  const dropP = w([415, 1096]), front = bun + hair + skin + hl + cloth + (Math.abs(o.roll ?? 0) > 62 ? "" : `<g opacity="${(1 - ss(clamp((Math.abs(o.roll ?? 0) - 28) / 34))).toFixed(3)}">${strandsOf(Math.round(2 + nst * .6), true)}</g>`);
  logHead({ owner: "tall", head: [o.x, o.y], rot: o.roll ?? 0, headH: 560 * k, headW: 300 * k, jaw: w([430, 1050]), neckTop: w([440, 1040]), neckBase: w([440, 1140]), k: 1, view: "front", hidden: true });
  return { back, front, jaw: w([470, 1040]), chin: dropP, map: w };
}
// ---------- the neck: rings like a windpipe of bone, coming down in a loop and up into the jaw
export function neck(P, w0, w1, o = {}) {
  const S = SK(), t = o.t ?? 0, W = [[0, w0 * 1.25], [.12, w0], [.55, lerp(w0, w1, .5)], [1, w1]], sd = o.side ?? 1, L = limb(P, W, { S: [S[0], mix(S[1], q("#8a5a50"), .35), S[2], S[3], S[4]], side: sd, w: 6, rim: o.warm ? q("#f0a878") : null, cap: 0, step: 12 }), len = L.Q.length * 12, n = Math.round(len / (o.ring ?? 46)); let s = "", k = "";
  for (let i = 0; i < n; i++) { const u = (i + .5 + .16 * Math.sin(t * 1.7 - i * .55)) / n, h = .42 / n, a = (x, f) => L.at(clamp(u + f * h), x);   // a ring: a plate across the neck, a knob on its outer side
    s += fill(sp([a(-.95, -.7), a(-.3, -1.05), a(.5, -.95), a(.95, -.4), a(.95, .35), a(.45, .55), a(-.3, .5), a(-.95, .75)]), S[3], .82) + fill(sp([a(.05, -.8), a(.6, -.72), a(.8, -.2), a(.5, .1), a(.05, .05)]), S[4], .8) + br([a(-.98, .8), a(-.3, .66), a(.4, .72), a(.98, .5)], 7, S[0], .95) + br([a(-.9, 1.02), a(-.2, .9), a(.5, .95)], 4, S[1], .9);
    const p = a(o.knob ?? -1.02, 0), w = prof(W, u) * .17; k += shp([[p[0] - w, p[1] - w * .8], [p[0], p[1] - w * 1.15], [p[0] + w, p[1] - w * .7], [p[0] + w * 1.05, p[1] + w * .6], [p[0], p[1] + w * 1.1], [p[0] - w * 1.05, p[1] + w * .5]], S[3], 4.6, fill(sp([[p[0] - w * .6, p[1] - w * .7], [p[0] + w * .3, p[1] - w * .8], [p[0] + w * .3, p[1] + w * .1], [p[0] - w * .5, p[1] + w * .1]]), S[4])); }
  return { ink: L.ink, body: k + L.body + clip(L.D, s) + line(L.D, 5), L };
}
// ---------- the back: knobs standing up out of the skin along P; slide = they move one after the other
export function knobs(P, o = {}) {
  const S = SK(), t = o.t ?? 0, Q = pts(P, 8), n = o.n ?? Math.round(Q.length * 8 / 62), h0 = o.h ?? 40; let s = "";
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, j = Math.min(Q.length - 2, Math.max(1, Math.round(u * (Q.length - 1)))), a = Q[j - 1], b = Q[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, nx = ty * (o.up ?? 1), ny = -tx * (o.up ?? 1), lift = 1 + .3 * Math.sin((t * 2.1 - i * .7) * 1) * (o.move ?? 1), z = (o.z ? o.z(u) : 1), h = h0 * lift * z * (.85 + .3 * hash(i * 3.1)), w = h0 * .36 * z, p = (x, y) => [Q[j][0] + tx * x * w + nx * y * h, Q[j][1] + ty * x * w + ny * y * h];
    s += shp([p(-1.7, -.35), p(-.75, .1), p(-.55, .5), p(-1.05, .8), p(-.7, 1.05), p(0, .94), p(.75, 1.02), p(1.0, .76), p(.55, .5), p(.8, .1), p(1.7, -.35)], S[2], 5, fill(sp([p(-.5, .2), p(-.6, .85), p(.1, .85), p(0, .2)]), S[4], .85) + fill(sp([p(.35, .5), p(.9, .85), p(1.2, -.3), p(.4, -.3)]), S[1], .9)); }
  return s;
}
// ribs under the skin: from the back line P down along d; each rib bends forward
export function ribs(P, drop, o = {}) { const S = SK(), Q = pts(P, 8), n = o.n ?? 9, bend = o.bend ?? 26; let s = ""; for (let i = 0; i < n; i++) { const j = Math.round((i + .5) / n * (Q.length - 1)), [x, y] = Q[j], dr = typeof drop === "function" ? drop((i + .5) / n) : drop, b = (dx) => [[x + dx, y + 16], [x + bend * .9 + dx, y + dr * .32], [x + bend + dx, y + dr * .66], [x + dx - bend * .3, y + dr]]; s += br(b(0), 15, S[1], .95) + br(b(-9), 9, S[3], .95) + br(b(-12), 3.6, S[4], .8) + br(b(11), 4, S[0], .75); } return s; }
// ---------- wet cloth: a shape, folds, what shines through, its rim of dirt. folds [[P, w, tone]]
export function cloth(P, o = {}) {
  const C = CL(), id = uid("w"), y0 = o.y0 ?? Math.min(...P.map((p) => p[1])), y1 = o.y1 ?? Math.max(...P.map((p) => p[1])); let s = "";
  for (const [x, y, rx, ry, op, c] of o.stains ?? []) s += fill(sp(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, r = 1 + (hash(x + i * 3.3) - .5) * .5; return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; })), c ? q(c) : C.st, op ?? .4);
  for (const [F, c, op] of o.planes ?? []) s += fill(sp(F), C[c] ?? c, op ?? .8);
  for (const [F, w, c, op] of o.folds ?? []) s += br(F, w, C[c ?? "d"] ?? c, op ?? .85);
  const d = sp(P); return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${R1(y0)}" x2="0" y2="${R1(y1)}"><stop offset="0" stop-color="${C.s}"/><stop offset=".35" stop-color="${C.b}"/><stop offset=".78" stop-color="${C.l}"/><stop offset="1" stop-color="${o.low ?? C.warm}"/></linearGradient>` + line(d, 13) + fill(d, `url(#${id})`) + clip(d, s);
}
// ---------- limbs of the tall one
const bone = (S) => [[.04, .42, -.35, -.2, 5, S[1], .9], [.1, .4, .45, .3, 4, S[4], .7], [.6, .95, -.3, -.25, 5, S[1], .9], [.62, .92, .4, .35, 4, S[4], .7], [.2, .45, -.7, -.5, 4, S[0], .6]];
export function longLimb(P, w, o = {}) {   // P = [start, ..., end]; J = [[t, swelling]]: knuckles of the limb
  const S = o.S ?? SK(), J = o.J ?? [], W = [[0, w[0]]]; for (const [t, k] of J) { const b = lerp(w[0], w[1], t); W.push([t - .085, b * .86], [t - .03, b * k], [t + .03, b * k * .96], [t + .09, b * .8]); } W.push([1, w[1]]);
  const L = limb(P, W, { S, side: o.side ?? 1, w: o.w ?? 6, marks: bone(S), rim: o.rim, cap: o.cap ?? 0 }); let k = "";
  for (const [t] of J) { const b = prof(W, t), p = L.at(t, .1), a = L.at(t - .025, -.7), c = L.at(t - .03, .75), e = L.at(t + .03, .6), f = L.at(t + .03, -.55); k += fill(sp([a, c, e, f]), S[3], .9) + br([a, L.at(t - .045, 0), c], 5, S[0], .9) + br([f, L.at(t + .05, .05), e], 6, S[0], .95) + br([L.at(t - .01, .62), L.at(t + .015, .72), L.at(t + .035, .5)], 4, S[0], .8) + fill(sp([[p[0] - b * .35, p[1] - b * .3], [p[0] + b * .3, p[1] - b * .35], [p[0] + b * .28, p[1] + b * .12], [p[0] - b * .3, p[1] + b * .14]]), S[4], .85); }
  return { ...L, body: L.body + clip(L.D, k) };
}
// the hand. (0,0) = wrist, fingers along +y, s = length wrist .. knuckles. pose: list of fingers [root x, bend points...]
const HAND = {
  floor: { palm: [[-26, -14], [26, -14], [34, 30], [58, 92], [30, 108], [0, 112], [-34, 106], [-58, 84], [-36, 30]], F: [[[-46, 84], [-92, 150], [-122, 216], [-134, 262]], [[-20, 100], [-46, 190], [-62, 270], [-62, 316]], [[12, 104], [10, 200], [12, 284], [18, 332]], [[38, 96], [70, 176], [92, 240], [106, 286]]], th: [[34, 30], [82, 62], [122, 104], [150, 130]] },
  hang: { palm: [[-22, -14], [22, -14], [32, 40], [46, 96], [16, 108], [-18, 108], [-44, 94], [-32, 36]], F: [[[-36, 88], [-52, 160], [-52, 228], [-44, 280]], [[-12, 100], [-20, 188], [-20, 262], [-14, 318]], [[12, 100], [14, 192], [14, 270], [16, 326]], [[34, 92], [46, 166], [46, 232], [42, 282]]], th: [[28, 30], [62, 76], [70, 128], [64, 168]] },
  pencil: { palm: [[-24, -14], [24, -14], [40, 40], [52, 92], [22, 112], [-14, 112], [-46, 92], [-38, 34]], F: [[[-40, 84], [-76, 132], [-80, 176], [-76, 220]], [[-14, 104], [-26, 160], [-30, 204]], [[12, 106], [10, 164], [6, 208]], [[36, 94], [48, 150], [42, 194]]], th: [[-30, 30], [-66, 84], [-70, 132], [-40, 170]] },
  grip: { palm: [[-24, -14], [24, -14], [44, 34], [56, 90], [24, 116], [-16, 116], [-50, 92], [-40, 30]], F: [[[-42, 86], [-64, 128], [-54, 164], [-20, 172]], [[-14, 106], [-28, 152], [-14, 184], [16, 182]], [[14, 108], [6, 156], [18, 186], [44, 178]], [[38, 94], [40, 138], [52, 160], [70, 150]]], th: [[34, 26], [74, 60], [80, 106], [48, 134]] },
  one: { palm: [[-24, -14], [24, -14], [44, 34], [54, 84], [24, 108], [-16, 110], [-48, 88], [-38, 30]], F: [[[-38, 84], [-52, 176], [-54, 262], [-42, 346]], [[-14, 104], [-22, 146], [-4, 164], [14, 146]], [[14, 106], [12, 150], [30, 164], [42, 140]], [[38, 92], [46, 132], [58, 142], [64, 118]]], th: [[34, 26], [70, 64], [66, 108], [30, 128]] },
  tap: { palm: [[-24, -14], [24, -14], [36, 40], [50, 94], [20, 110], [-16, 110], [-46, 92], [-36, 34]], F: [[[-38, 86], [-84, 128], [-112, 196], [-108, 262]], [[-14, 100], [-38, 166], [-58, 246], [-52, 318]], [[12, 102], [6, 180], [6, 266], [16, 336]], [[36, 92], [62, 150], [74, 222], [80, 282]]], th: [[32, 26], [78, 52], [104, 96], [116, 140]] },
};
export const POSES = Object.keys(HAND);
const mixPose = (a, b, u) => ({ palm: a.palm.map((p, i) => [lerp(p[0], (b.palm[i] ?? p)[0], u), lerp(p[1], (b.palm[i] ?? p)[1], u)]), F: a.F.map((f, i) => f.map((p, j) => { const g = b.F[i], r = g[Math.min(j, g.length - 1)]; return [lerp(p[0], r[0], u), lerp(p[1], r[1], u)]; })), th: a.th.map((p, j) => [lerp(p[0], b.th[j][0], u), lerp(p[1], b.th[j][1], u)]) });
export function hand(x, y, ang, s = 1, pose = "floor", o = {}) {
  const S = o.S ?? SK(), H = typeof pose === "string" ? HAND[pose] : mixPose(HAND[pose[0]], HAND[pose[1]], pose[2]), a = ang * D, c = Math.cos(a), e = Math.sin(a), fl = o.flip ? -1 : 1, t = o.t ?? 0, m = ([px, py]) => [x + (px * fl * c - py * e) * s, y + (px * fl * e + py * c) * s], sd = o.side ?? 1, wv = o.wave ?? 0;
  const fing = (P, i, wd) => { const Q = P.map(([px, py], j) => [px + wv * Math.sin(t * 2.2 - i * .8) * j * 7, py - wv * Math.max(0, Math.sin(t * 2.2 - i * .8)) * j * 9]).map(m); const n = P.length - 1, W = [[0, wd * 1.04], ...Array.from({ length: n - 1 }, (_, j) => [[(j + 1) / n - .14, wd * .8 * (1 - j * .1)], [(j + 1) / n, wd * .92 * (1 - j * .11)], [(j + 1) / n + .14, wd * .74 * (1 - j * .1)]]).flat(), [1, wd * .46]].map(([u, v]) => [clamp(u), v * s]); return limb(Q, W, { S, side: sd * fl, w: o.w ?? 5, step: 9, marks: Array.from({ length: n - 1 }, (_, j) => [(j + 1) / n - .02, (j + 1) / n + .03, -.6, .5, 3.4 * Math.max(.7, s), S[0], .7]) }); };
  const Fs = H.F.map((f, i) => fing(f, i, 15)), th = fing(H.th, 5, 17), pD = sp(H.palm.map(m));
  const pin = [[-46, 84], [-18, 98], [12, 100], [38, 92]].map(([px, py], i) => br([m([px * .4, 14]), m([px * .8, 56]), m([H.F[i][0][0] * .96, H.F[i][0][1] - 4])], 4.6 * s, S[1], .95) + br([m([px * .4 + 5, 16]), m([px * .8 + 6, 56]), m([H.F[i][0][0] + 5, H.F[i][0][1] - 8])], 5 * s, S[4], .75)).join("");
  const palm = line(pD, (o.w ?? 5) * 2) , pIn = fill(pD, S[2]) + clip(pD, fill(sp([[-30, -20], [-8, -10], [-14, 50], [-26, 110], [-70, 90]].map(m)), S[1], .7) + fill(sp([[6, -20], [40, 10], [58, 84], [20, 100], [8, 50]].map(m)), S[3], .9) + pin);
  const kn = Fs.map((f) => { const p = f.at(.02), r = 12 * s; return fill(sp([[p[0] - r, p[1] - r * .6], [p[0] + r * .4, p[1] - r], [p[0] + r, p[1] + r * .2], [p[0] - r * .3, p[1] + r * .7]]), S[4], .5); }).join("");
  const over = o.over ?? "", tip = m(H.F[1][H.F[1].length - 1]); logHand({ owner: o.owner ?? "tall.R", wrist: [x, y], tip, pose: "open", big: true, arm: true });
  // the thing it holds lies between thumb and fingers
  return { ink: palm + th.ink + Fs.map((f) => f.ink).join(""), body: th.body + over + Fs.map((f) => (over ? f.ink : "") + f.body).join("") + pIn + kn, m, tip };
}
export const HANDS = HAND;
// foot, three quarters from the front: ankle at (x, y), toes towards dir
export function foot(x, y, s = 1, dir = -1, o = {}) {
  const S = o.S ?? SK(), m = ([a, b, c]) => c ? [x + a * s * dir, y + b * s, 1] : [x + a * s * dir, y + b * s], P = [[-24, -34], [-30, 20], [-46, 60], [-44, 96], [-10, 108], [40, 106], [96, 112], [122, 98], [112, 66], [66, 30], [32, -4], [24, -34]], d = sp(P.map(m)), tl = o.lift ?? 0;
  const toes = [[116, 92, 15, 30], [100, 102, 11, 32], [82, 108, 10, 28], [64, 110, 9, 24], [48, 110, 8.5, 18]].map(([a, b, r, l], i) => { const P2 = [[a - 16, b - 14], [a + l * .4, b - 5 - tl * 10], [a + l * .9, b + 2 - tl * 16]].map(m); return limb(P2, [[0, r * s], [.55, r * .82 * s], [.8, r * .95 * s], [1, r * .7 * s]], { S, side: -dir, w: 4.6, step: 8 }); });
  return { ink: line(d, 11) + toes.map((q2) => q2.ink).join(""), body: toes.reverse().map((q2) => q2.ink + q2.body).join("") + fill(d, S[2]) + clip(d, soft(fill(sp([[-50, 60], [0, 78], [70, 92], [130, 106], [130, 130], [-60, 130]].map(m)), S[1], 1) + fill(sp([[4, -34], [26, 10], [66, 46], [106, 80], [80, 80], [16, 40]].map(m)), S[4], .9), 5 * s) + [0, 1, 2, 3].map((i) => br([m([8 + i * 7, -6]), m([36 + i * 10, 40 - i * 5]), m([54 + i * 15, 92 - i * 4])], 4 * s, S[1], .85)).join("") + br([m([-20, 40]), m([-6, 56]), m([10, 50])], 5 * s, S[0], .7)), m };
}

// ================================ HER BODIES ================================
// arch(): pictures 1, 2, 3, 17, 24. Spine along the ceiling, a leg and a white skirt on each side, two arms, ONE neck that loops down on the right and comes up into the jaw.
//   { t, head: { x, y, roll, turn, .. face options }, aR: { x, y (wrist), ang, pose, over } | aL: { x, y, ang, pose, wave }, breath, drop (she sinks lower), warm, only: "behind" | "front" (Haru stands between them: the pencil hand is in front) }
const ik = (a, b, l1, l2, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(l1 + l2 - 1, Math.max(Math.abs(l1 - l2) + 1, Math.hypot(dx, dy))), c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), A2 = Math.atan2(dy, dx) + bend * Math.acos(clamp(c, -1, 1)); return [a[0] + Math.cos(A2) * l1, a[1] + Math.sin(A2) * l1]; };
export function pencil(x, y, ang, len = 250, o = {}) { const w = o.w ?? 24, r1 = q("#e02a20"), r2 = q("#8e1512"), r3 = q("#ff7a5c"), wd = q("#e9c48e"), d = (P) => P.map(([a, b, c]) => { const A2 = ang * D, X = a * len, Y = b * w; return [x + X * Math.cos(A2) - Y * Math.sin(A2), y + X * Math.sin(A2) + Y * Math.cos(A2), c]; }); const all = d([[-.5, -.5, 1], [.36, -.5, 1], [.5, 0, 1], [.36, .5, 1], [-.5, .5, 1], [-.52, 0]]);
  return line(sp(all), 10) + fill(sp(all), wd) + fill(sp(d([[-.52, -.5, 1], [.36, -.5, 1], [.385, -.2], [.36, 0], [.385, .25], [.36, .5, 1], [-.52, .5, 1]])), r1) + fill(sp(d([[-.52, .12, 1], [.37, .12, 1], [.36, .5, 1], [-.52, .5, 1]])), r2) + fill(sp(d([[-.48, -.34, 1], [.34, -.34, 1], [.34, -.16, 1], [-.48, -.16, 1]])), r3, .8) + fill(sp(d([[.45, -.18, 1], [.5, 0, 1], [.45, .18, 1]])), r1); }
const wob = (t, i, a = 4) => a * Math.sin(t * 1.25 + i * 1.7);
export function arch(o = {}) {
  const t = o.t ?? 0, C = CL(), S = SK(), br0 = Math.sin(t * 1.15) * 5, dy = o.drop ?? 0, warm = o.warm ?? 1, rim = warm > .3 ? q("#f6c795") : null, H = { x: 415, y: 860, k: .92, turn: 0, ...o.head }, f = face({ t, warm, strands: o.strands ?? 5, ...H }), Y = (y) => y + dy + br0 * (y < 500 ? 1 : .3);
  let bk = "", fr = "";
  // ---- behind everything: legs
  const leg = (P, J, s1) => longLimb(P, [31, 23], { J, side: s1, rim });
  const lA = leg([[52, Y(560)], [84, 800], [118, 1010], [128, 1060], [112, 1210], [78, 1440], [52, 1668]], [[.44, 1.62]], 1), fA = foot(54, 1690, 1.02, 1), lB = leg([[1010, Y(560)], [984, 800], [944, 1000], [922, 1120], [950, 1280], [990, 1480], [1006, 1690]], [[.49, 1.62]], -1), fB = foot(1004, 1700, 1.06, -1);
  bk += lA.ink + fA.ink + lA.body + fA.body + lB.ink + fB.ink + lB.body + fB.body;
  for (const [n, L, F] of [["L", [52, Y(560), 128, 1060, 52, 1668], [54, 1690, 1]], ["R", [1010, Y(560), 922, 1120, 1006, 1690], [1004, 1700, -1]]]) logLeg({ owner: "tall." + n, fig: "tall", hip: [L[0], L[1]], knee: [L[2], L[3]], ankle: [L[4], L[5]], heel: [F[0] - 40 * F[2], F[1] + 90], toe: [F[0] + 130 * F[2], F[1] + 100], creature: true, planted: true, edge: true, fwd: [0, 0], toeFwd: [F[2], 0] });
  // ---- the trunk under the ceiling: two bare pieces left and right of the cloth
  const trunk = (P, drop, sd) => { const lo = P.map(([x, y], i) => [x + wob(t, i, 2), y + drop[i]]), d = sp([...P.map((p) => [...p]), ...[...lo].reverse()]), rb = pts(P, 40); return line(d, 13) + fill(d, S[1]) + clip(d, soft(fill(sp([...P.map(([x, y]) => [x, y + 20]), ...[...lo].reverse().map(([x, y], i) => [x, y - 70])]), S[2]), 12) + ribs(rb, (u) => prof(drop.map((v, i) => [i / (drop.length - 1), v]), u) * .96, { n: Math.round((P[P.length - 1][0] - P[0][0]) / 27), bend: sd * 26 }) + soft(fill(sp([...lo.map(([x, y]) => [x, y - 46]), ...[...lo].reverse().map(([x, y]) => [x, y + 20])]), S[0], .8), 14)); };
  const back1 = [[120, Y(236)], [200, Y(226)], [290, Y(206)], [350, Y(190)]], back2 = [[700, Y(176)], [780, Y(200)], [870, Y(214)], [960, Y(226)]];
  bk += knobs([[128, Y(228)], [240, Y(214)], [345, Y(190)]], { t, n: 5, h: 46 }) + knobs([[715, Y(178)], [820, Y(206)], [925, Y(220)]], { t: t + 2, n: 5, h: 46 }) + trunk(back1, [120, 170, 190, 200], 1) + trunk(back2, [220, 200, 180, 150], -1);
  // ---- skirts of the apron, left and right, torn and wet
  const sw = Math.sin(t * .9) * 7, sk1 = cloth([[-60, Y(260)], [40, Y(222)], [138, Y(214)], [152, Y(300)], [176, Y(400)], [180, Y(520)], [150 + sw * .5, 640], ...hem([128 + sw, 800], [-50 + sw, 780], 5, 3, 44, sw)], { stains: [[60, 640, 40, 66], [110, 480, 26, 44], [30, 420, 34, 40, .25]], planes: [[[[150, Y(300)], [180, Y(400)], [180, 540], [120, 790], [110, 560]], "s", .7]], folds: [[[[138, Y(224)], [120, 330], [70, 420], [10, 470]], 7], [[[150, 300], [130, 420], [90, 520], [30, 560]], 6], [[[172, 400], [150, 520], [110, 640], [96, 780]], 7], [[[90, 250], [60, 420], [40, 600], [30, 790]], 5, "s"], [[[40, 230], [30, 420], [0, 640]], 6], [[[120, 260], [96, 400], [60, 480]], 5, "h"], [[[140, 460], [124, 600], [116, 720]], 5, "h"]], y0: 210, y1: 820 });
  const sk2 = cloth([[928, Y(214)], [1010, Y(224)], [1130, Y(290)], [1130, 780], ...hem([1070 + sw, 820], [806 + sw, 840], 6, 11, 44, sw), [832, 700], [850, 520], [880, Y(400)], [912, Y(330)]], { stains: [[880, 740, 54, 60, .5], [950, 620, 30, 60, .3], [1010, 420, 34, 50, .22]], planes: [[[[850, 520], [900, 420], [890, 640], [850, 840], [800, 840]], "h", .5], [[[1040, 300], [1130, 300], [1130, 860], [1040, 840]], "s", .7]], folds: [[[[936, 222], [960, 330], [1010, 430], [1080, 500]], 7], [[[930, 250], [930, 360], [980, 480], [1060, 560]], 6], [[[916, 340], [900, 460], [940, 560], [1010, 620]], 6], [[[900, 430], [890, 560], [860, 700], [850, 830]], 7], [[[980, 520], [980, 660], [960, 830]], 6, "s"], [[[1040, 420], [1050, 600], [1040, 800]], 6], [[[920, 420], [910, 560], [890, 660]], 5, "h"]], y0: 210, y1: 850 });
  const bw = [[930, Y(218)], [958, Y(186)], [1000, Y(182)], [1016, Y(208)], [980, Y(222)], [944, Y(224)]];
  bk += sk1 + sk2 + shp(bw, C.l, 6, br([[940, Y(216)], [970, Y(200)], [1004, Y(202)]], 5, C.d));
  // ---- the neck (behind the face)
  const N = neck([[668, Y(420)], [700, 560], [712, 700], [690, 850], [622, 968], [540, 1034 + (H.y - 860) * .5], [lerp(500, f.jaw[0] + 30, .8), lerp(1040, f.jaw[1] + 30, .8)], f.map([405, 985])], 62, 44, { t, side: -1, warm: warm > .3, knob: 1.02 });
  bk += N.ink + N.body;
  // ---- arms: sleeves of the apron, bare from the second elbow on
  const L = { x: 196, y: 1590, ang: 4, pose: "floor", ...o.aL }, R = { x: 716, y: 1010, ang: 24, pose: "pencil", ...o.aR };
  const foreL = longLimb([[196, 748], [222, 940], [252, 1130], [226, 1330], [L.x, L.y]], [33, 25], { J: [[.46, 1.34]], side: 1, rim }), hL = hand(L.x, L.y, L.ang, 1.02, L.pose, { t, wave: L.wave ?? .5, owner: "tall.L" });
  const e2 = [lerp(950, R.x + 230, .55), lerp(905, R.y - 110, .55)], foreR = longLimb([[968, 650], [962, 780], [e2[0], e2[1]], [lerp(e2[0], R.x, .55), lerp(e2[1], R.y, .5) + 8], [R.x, R.y]], [34, 24], { J: [[.5, 1.36]], side: -1, rim }), hR = hand(R.x, R.y, R.ang, R.s ?? .92, R.pose, { t, wave: R.wave ?? .15, owner: "tall.R", over: R.over });
  logArm({ owner: "tall.L", shoulder: [360, 300], elbow: [252, 1130], wrist: [L.x, L.y], big: true, creature: true }); logArm({ owner: "tall.R", shoulder: [660, 320], elbow: e2, wrist: [R.x, R.y], big: true, creature: true });
  const slv = (P, w, sd, cuff, st) => { const l = limb(P, w, { S: [C.d, C.s, C.b, C.l, C.h], side: sd, w: 6.5, cap: 0, rim: warm > .3 ? C.warm : null }); let s = ""; for (const [a, b, u, v, ww, c2] of st) s += br([l.at(a, u), l.at((a + b) / 2, (u + v) / 2 + .16), l.at(b, v)], ww, C[c2 ?? "d"], .9); const [cx, cy, ca, cw] = cuff, ca2 = ca * D, m = ([x, y]) => [cx + x * Math.cos(ca2) - y * Math.sin(ca2), cy + x * Math.sin(ca2) + y * Math.cos(ca2)], P2 = [[-cw, -30], [cw, -26], [cw * 1.12, 6], [cw * .96, 34], [cw * .3, 28], [-cw * .3, 38], [-cw * .94, 30], [-cw * 1.12, 4]].map(m); return l.ink + l.body + clip(l.D, s) + shp(P2, C.l, 6.5, [-.6, -.2, .25, .62].map((v) => br([m([v * cw, -26]), m([v * cw * 1.05 + 5, 0]), m([v * cw, 30])], 5, C.d)).join("") + fill(sp([[cw * .5, -30], [cw * 1.2, -20], [cw * 1.2, 30], [cw * .5, 30]].map(m)), C.warm, warm > .3 ? .7 : .1)); };
  const sL = slv([[372, Y(300)], [262, Y(410)], [188, 560], [160, 640], [176, 740]], [[0, 96], [.3, 84], [.55, 62], [.72, 66], [1, 60]], 1, [184, 756, -6, 58], [[.55, .8, -.8, .3, 9], [.6, .74, .9, -.2, 8], [.1, .5, -.4, -.7, 7], [.2, .6, .5, .3, 6, "s"], [.66, .98, -.2, .1, 6], [.3, .56, .1, -.1, 7, "h"]]);
  const sR = slv([[640, Y(330)], [760, Y(400)], [890, 452], [978, 500], [990, 560], [968, 640]], [[0, 92], [.3, 74], [.58, 58], [.74, 68], [1, 58]], -1, [968, 664, 6, 58], [[.56, .78, .8, -.3, 9], [.62, .76, -.9, .3, 8], [.1, .5, .5, .6, 7], [.15, .5, -.5, -.3, 6, "s"], [.7, .96, .2, 0, 6], [.2, .5, 0, .2, 7, "h"]]);
  bk += foreL.ink + hL.ink + foreL.body + hL.body + sL;
  // ---- the cloth over her shoulders, torn below
  const ct = cloth([[300, Y(300)], [330, Y(214)], [440, Y(166)], [560, Y(146)], [690, Y(160)], [728, Y(186)], [720, Y(300)], [700, Y(420)], [600, Y(476)], ...hem([566 + sw, Y(500)], [318 + sw, Y(496)], 7, 21, 36, sw), [312, Y(440)]], { stains: [[360, Y(310), 50, 34], [540, Y(300), 40, 56, .45], [650, Y(330), 46, 30], [450, Y(280), 40, 26, .3]], planes: [[[[600, Y(150)], [728, Y(180)], [720, Y(420)], [660, Y(420)], [690, Y(280)]], "s", .8], [[[300, Y(300)], [330, Y(220)], [440, Y(170)], [380, Y(260)], [330, Y(420)]], "s", .7]], folds: [[[[724, Y(190)], [600, Y(210)], [470, Y(250)], [340, Y(350)]], 7], [[[690, Y(170)], [560, Y(186)], [430, Y(240)], [320, Y(330)]], 6], [[[720, Y(240)], [640, Y(270)], [590, Y(340)], [566, Y(480)]], 7], [[[560, Y(330)], [548, Y(410)], [552, Y(490)]], 6], [[[470, Y(340)], [452, Y(420)], [456, Y(490)]], 6], [[[390, Y(340)], [372, Y(420)], [370, Y(490)]], 6], [[[430, Y(300)], [414, Y(390)], [412, Y(470)]], 5, "h"], [[[512, Y(300)], [500, Y(390)], [502, Y(470)]], 5, "h"], [[[640, Y(180)], [520, Y(200)], [430, Y(230)]], 5, "h"]], y0: 150, y1: 520 });
  const kn = knobs([[430, Y(182)], [560, Y(158)], [690, Y(172)]], { t: t + 1, n: 6, h: 32, z: () => 1 });
  const top = kn + ct;
  // drips
  for (const [x, y, ph] of [[340, 540, 0], [560, 540, .8], [110, 850, 1.4], [1040, 870, .4], [860, 880, 1.9]]) bk += drip2(x, y, t, ph);
  // ---- head, and the arm with the pencil in front of all
  bk += f.back; fr += f.front + drip2(f.chin[0], f.chin[1] - 4, t, .3) ;
  const armR = foreR.ink + hR.ink + foreR.body + hR.body + sR + top;
  return { back: bk, head: fr, arm: armR, all: bk + fr + armR, f, hand: hR };
}
import { drip } from "./legend-ha-ink.mjs";
const drip2 = (x, y, t, ph) => drip(x, y, t, { ph, per: 2.1 + (Math.round(x) % 7) * .1 });

// ---------- shared by the other bodies
export function sleeve(P, w, sd, cuff, st = [], warm = 1) { const C = CL(), l = limb(P, w, { S: [C.d, C.s, C.b, C.l, C.h], side: sd, w: 6.5, cap: 0, rim: warm > .3 ? C.warm : null }); let s = ""; for (const [a, b, u, v, ww, c2] of st) s += br([l.at(a, u), l.at((a + b) / 2, (u + v) / 2 + .16), l.at(b, v)], ww, C[c2 ?? "d"], .9); const [cx, cy, ca, cw] = cuff, ca2 = ca * D, m = ([x, y]) => [cx + x * Math.cos(ca2) - y * Math.sin(ca2), cy + x * Math.sin(ca2) + y * Math.cos(ca2)], P2 = [[-cw, -30], [cw, -26], [cw * 1.12, 6], [cw * .96, 34], [cw * .3, 28], [-cw * .3, 38], [-cw * .94, 30], [-cw * 1.12, 4]].map(m); return l.ink + l.body + clip(l.D, s) + shp(P2, C.l, 6.5, [-.6, -.2, .25, .62].map((v) => br([m([v * cw, -26]), m([v * cw * 1.05 + 5, 0]), m([v * cw, 30])], 5, C.d)).join("") + fill(sp([[cw * .5, -30], [cw * 1.2, -20], [cw * 1.2, 30], [cw * .5, 30]].map(m)), C.warm, warm > .3 ? .7 : .1)); }
const FOLDS = [[.55, .8, -.8, .3, 9], [.6, .74, .9, -.2, 8], [.1, .5, -.4, -.7, 7], [.2, .6, .5, .3, 6, "s"], [.66, .98, -.2, .1, 6], [.3, .56, .1, -.1, 7, "h"]];
// side(): pictures 19, 20, 25. The hips on the right under the ceiling (skirt, two legs), the back runs left, one neck swings down out of the torn collar.
//   { t, head: { x, y, roll, turn, long .. }, neck: [points between collar and jaw] | null, aL: { x, y, ang, pose }, aR: { x, y, ang, pose }, warm }     mirror it with g("translate(1080 0) scale(-1 1)", ..) when the hips must be left (25): the face then has to be drawn mirrored back, see flipHead
export function side(o = {}) {
  const t = o.t ?? 0, C = CL(), S = SK(), warm = o.warm ?? .4, rim = warm > .3 ? q("#f6c795") : null, br0 = Math.sin(t * 1.15) * 5, Y = (y) => y + (o.drop ?? 0) + br0, f = face({ x: 690, y: 930, k: .84, roll: 82, t, warm, strands: o.strands ?? 9, ...o.head }), sw = Math.sin(t * .9) * 7; let bk = "";
  // legs
  const leg = (P, J, sd) => longLimb(P, [31, 23], { J, side: sd, rim }), lA = leg([[930, 640], [900, 860], [790, 1060], [776, 1130], [810, 1290], [846, 1480], [856, 1640]], [[.5, 1.6]], -1), fA = foot(850, 1660, .92, -1), lB = leg([[1010, 640], [980, 860], [930, 1060], [924, 1130], [968, 1290], [1012, 1480], [1040, 1680]], [[.46, 1.6]], -1), fB = foot(1036, 1690, 1, -1);
  bk += lA.ink + fA.ink + lA.body + fA.body + lB.ink + fB.ink + lB.body + fB.body;
  for (const [n, h, k, a] of [["L", [930, 640], [776, 1120], [856, 1640]], ["R", [1010, 640], [924, 1120], [1040, 1680]]]) logLeg({ owner: "tall." + n, fig: "tall", hip: h, knee: k, ankle: a, heel: [a[0] + 40, a[1] + 100], toe: [a[0] - 130, a[1] + 110], creature: true, planted: true, edge: true, fwd: [0, 0], toeFwd: [-1, 0] });
  // back with ribs, its line runs from the skirt over the ceiling and down into the collar
  const top = [[950, Y(214)], [840, Y(208)], [720, Y(196)], [610, Y(212)], [530, Y(258)], [480, Y(330)]], low = [[960, Y(400)], [850, Y(420)], [720, Y(430)], [600, Y(420)], [520, Y(400)]], d = sp([...top, ...[...low].reverse()]);
  bk += knobs([...top].slice(0, 5).reverse(), { t, n: 9, h: 52 }) + line(d, 13) + fill(d, S[1]) + clip(d, soft(fill(sp([...top.map(([x, y]) => [x, y + 24]), ...[...low].reverse().map(([x, y]) => [x, y - 90])]), S[2]), 14) + ribs([[570, Y(236)], [680, Y(206)], [800, Y(206)], [930, Y(216)]], (u) => 200 - 30 * u, { n: 13, bend: 34 }) + soft(fill(sp([...low.map(([x, y]) => [x, y - 50]), ...[...low].reverse().map(([x, y]) => [x, y + 30])]), S[0], .8), 14));
  const sk = cloth([[930, Y(212)], [1010, Y(222)], [1140, Y(300)], [1150, 800], ...hem([1080 + sw, 840], [806 + sw, 800], 6, 11, 46, sw), [828, 690], [852, 540], [880, Y(420)], [916, Y(320)]], { stains: [[870, 720, 50, 60, .5], [960, 600, 34, 60, .3], [1000, 420, 34, 50, .22]], planes: [[[[850, 520], [900, 420], [890, 640], [850, 840], [800, 800]], "h", .5], [[[1040, 300], [1150, 300], [1150, 860], [1040, 840]], "s", .7]], folds: [[[[936, 222], [960, 330], [1010, 430], [1080, 500]], 7], [[[930, 250], [930, 360], [980, 480], [1060, 560]], 6], [[[916, 340], [900, 460], [940, 560], [1010, 620]], 6], [[[900, 430], [890, 560], [860, 700], [850, 800]], 7], [[[980, 520], [980, 660], [960, 830]], 6, "s"], [[[1040, 420], [1050, 600], [1040, 800]], 6], [[[920, 420], [910, 560], [890, 660]], 5, "h"]], y0: 210, y1: 850 });
  bk += sk + shp([[930, Y(218)], [958, Y(186)], [1000, Y(182)], [1016, Y(208)], [980, Y(222)], [944, Y(224)]], C.l, 6, br([[940, Y(216)], [970, Y(200)], [1004, Y(202)]], 5, C.d));
  // arms
  const L = { x: 520, y: 1530, ang: 2, pose: "floor", ...o.aL }, R = { x: 890, y: 1590, ang: 6, pose: "floor", ...o.aR };
  const fL = longLimb(o.foreL ?? [[452, 830], [470, 960], [484, 1080], [500, 1300], [L.x, L.y]], [30, 23], { J: [[.34, 1.4]], side: 1, rim }), hL = hand(L.x, L.y, L.ang, L.s ?? .9, L.pose, { t, wave: L.wave ?? .4, owner: "tall.L", over: L.over, flip: true }), fR = longLimb(o.foreR ?? [[946, 820], [990, 940], [1016, 1060], [960, 1300], [R.x, R.y]], [32, 24], { J: [[.32, 1.4]], side: -1, rim }), hR = hand(R.x, R.y, R.ang, R.s ?? .98, R.pose, { t, wave: R.wave ?? .4, owner: "tall.R", over: R.over });
  logArm({ owner: "tall.L", shoulder: [430, 380], elbow: [484, 1080], wrist: [L.x, L.y], big: true, creature: true }); logArm({ owner: "tall.R", shoulder: [660, 380], elbow: [1016, 1060], wrist: [R.x, R.y], big: true, creature: true });
  const slL = sleeve(o.slL ?? [[470, Y(330)], [396, 440], [390, 580], [420, 700], [444, 800]], [[0, 90], [.4, 66], [.75, 58], [1, 50]], -1, [448, 822, -8, 50], FOLDS, warm), slR = sleeve(o.slR ?? [[610, Y(350)], [720, 440], [840, 600], [910, 700], [936, 780]], [[0, 110], [.35, 78], [.7, 62], [1, 58]], -1, [942, 800, -14, 58], FOLDS, warm);
  bk += fL.ink + hL.ink + fL.body + hL.body + slL;
  // the collar: torn cloth, the root of the neck in it
  const jw = (o.head?.roll ?? 82) > 45 ? f.map([330, 900]) : f.map(o.jawAt ?? [470, 1040]), NP = o.neck ?? [[500, Y(290)], [462, Y(420)], [448, 560], [500, 680], [590, 740]], N = neck([...NP, [lerp(NP[NP.length - 1][0], jw[0], .55), lerp(NP[NP.length - 1][1], jw[1], .55)], jw], 60, 42, { t, side: 1, warm: warm > .3, knob: -1.02 });
  const shc = cloth([[400, Y(400)], [410, Y(320)], [470, Y(262)], [560, Y(226)], [660, Y(240)], [740, Y(330)], [780, Y(420)], [700, Y(480)], [610, Y(506)], [566, Y(480)], [560, Y(400)], [520, Y(330)], [470, Y(330)], [430, Y(370)], [416, Y(470)]], { stains: [[640, Y(330), 50, 40], [700, Y(430), 40, 30, .35], [450, Y(310), 30, 20]], folds: [[[[600, Y(240)], [650, Y(320)], [680, Y(440)]], 7], [[[560, Y(250)], [590, Y(340)], [600, Y(480)]], 6], [[[700, Y(300)], [730, Y(380)], [740, Y(440)]], 6], [[[640, Y(260)], [700, Y(350)]], 5, "h"], [[[420, Y(350)], [470, Y(290)], [540, Y(252)]], 5]], y0: 220, y1: 520 });
  const hole = sp([[416, Y(440)], [430, Y(370)], [470, Y(330)], [520, Y(330)], [560, Y(400)], [566, Y(480)], [510, Y(500)]]);
  bk += slR + fill(hole, S[0]) + clip(hole, br([[440, Y(400)], [470, Y(350)], [510, Y(360)]], 14, S[1]) + br([[520, Y(360)], [545, Y(420)], [540, Y(480)]], 12, S[1])) + N.ink + N.body + shc;
    const armR = fR.ink + hR.ink + fR.body + hR.body + sleeveCuff(942, 800, -14, 58, warm);
  for (const [x, y, ph] of [[510, 730, 0], [545, 740, .9], [778, 590, 1.3], [1050, 880, .4]]) bk += drip2(x, y, t, ph);
  return { back: bk + f.back, head: f.front, arm: armR, all: bk + f.back + f.front + armR, f };
}
const sleeveCuff = (cx, cy, ca, cw, warm) => { const s = sleeve([[cx - 8, cy - 40], [cx - 4, cy - 20], [cx, cy]], [[0, cw * .95], [1, cw]], 1, [cx, cy, ca, cw], [], warm); return s.slice(s.lastIndexOf("<path", s.indexOf("<clipPath", s.length * .3)) > 0 ? 0 : 0); };

// down(): picture 9. She comes down the stairs on her hands, head first; we look up at her from the lowest step.
//   { t, head: { x, y, turn, bow, .. }, aL: { x, y, ang, pose }, aR: {..}, z } ; draw it in g(scale around the top of the stairs) to have her further up
export function down(o = {}) {
  const t = o.t ?? 0, C = CL(), S = SK(), warm = 0, f = face({ x: 540, y: 1040, k: .84, warm: 0, t, strands: o.strands ?? 6, ...o.head }), sw = Math.sin(t * .9) * 6, b = Math.sin(t * 1.6) * 6, hx = (o.sway ?? 0) * 40, H = (x) => x + hx; let bk = "";
  // her legs far up: knees above the hips, one foot on a step
  const leg = (P, J, sd) => longLimb(P, [34, 24], { J, side: sd }), lA = leg([[400, 520], [320, 610], [282, 690], [320, 770], [380, 860]], [[.46, 1.3]], 1), lB = leg([[700, 520], [800, 600], [836, 680], [790, 800], [760, 950]], [[.44, 1.3]], -1), fB = foot(762, 968, .74, 1), fA = foot(384, 880, .7, -1);
  bk += lA.ink + fA.ink + lA.body + fA.body + lB.ink + fB.ink + lB.body + fB.body;
  for (const [n, h, k, a] of [["L", [400, 520], [282, 690], [380, 860]], ["R", [700, 520], [836, 680], [760, 950]]]) logLeg({ owner: "tall." + n, fig: "tall", hip: h, knee: k, ankle: a, heel: [a[0], a[1] + 70], toe: [a[0] + (n === "R" ? 90 : -90), a[1] + 80], creature: true, planted: true, edge: true, fwd: [0, 0] });
  bk += cloth([[470, 400], [530, 366], [640, 368], [720, 430], [790, 550], [772, 640], ...hem([740 + sw, 690], [600, 640], 4, 5, 40, sw), [470, 560], [440, 640], ...hem([400, 640], [318, 590], 3, 8, 24, sw), [380, 500]], { stains: [[720, 580, 30, 44, .4], [660, 440, 40, 26, .3]], folds: [[[[640, 380], [700, 480], [740, 620]], 7], [[[600, 380], [660, 500], [680, 640]], 6], [[[500, 390], [430, 470], [380, 580]], 7], [[[560, 380], [470, 440], [420, 540]], 6, "s"], [[[690, 440], [740, 540]], 5, "h"]], y0: 366, y1: 700 });
  // the back: we look along it, ribs left and right of the spine
  const bd = sp([[500, 410], [620, 404], [H(668), 500], [H(690), 640], [H(672), 760], [H(540), 800], [H(396), 760], [H(372), 640], [H(418), 520]]); let r = soft(fill(sp([[520, 420], [610, 420], [H(640), 560], [H(650), 760], [H(430), 760], [H(430), 560]]), S[2]), 16); const spn = [[566, 404], [H(546), 490], [H(530), 590], [H(528), 700], [H(536), 790]];
  for (let i = 0; i < 11; i++) { const v = (i + .4) / 11, y = lerp(420, 790, v), cx = pts(spn, 8), m = cx[Math.round(v * (cx.length - 1))], w = lerp(56, 168, Math.min(1, v * 1.25)), up = 16 + 16 * v; for (const sd of [-1, 1]) { const R0 = (dy) => [[m[0] + sd * 14, y + dy], [m[0] + sd * w * .5, y - up + dy], [m[0] + sd * w * .92, y + 6 + dy], [m[0] + sd * w * 1.0, y + 34 + dy]]; r += br(R0(9), 15, S[0], .75) + br(R0(0), 14, S[3], .95) + br(R0(-4), 5, S[4], .85); } }
  bk += line(bd, 13) + fill(bd, S[1]) + clip(bd, r) ;
  { const Q = pts(spn, 8), n = 11; for (let i = 0; i < n; i++) { const [x, y] = Q[Math.round((i + .5 + .25 * Math.sin(t * 2.3 - i * .8)) / n * (Q.length - 1)) ] ?? Q[Q.length - 1], w = lerp(8, 15, i / n), h = w * 1.9; bk += shp([[x - w * .8, y + h * .5], [x - w * .5, y - h * .4], [x, y - h], [x + w * .6, y - h * .4], [x + w * .8, y + h * .5], [x + w * 1.7, y + h * .5], [x, y + h * .9], [x - w * 1.7, y + h * .5]], S[2], 4.6, fill(sp([[x - w * .4, y + h * .4], [x - w * .3, y - h * .5], [x + w * .1, y - h * .7], [x + w * .1, y + h * .4]]), S[4], .9)); } }
  // arms
  const L = { x: 330, y: 1520, ang: -4, pose: "floor", ...o.aL }, R = { x: 730, y: 1290, ang: 14, pose: "hang", ...o.aR }, eL = [lerp(190, L.x - 130, .5), lerp(1200, L.y - 330, .6)], eR = [lerp(1000, R.x + 250, .5), lerp(1060, R.y - 220, .6)];
  const fL = longLimb([eL, [lerp(eL[0], L.x, .4) - 14, lerp(eL[1], L.y, .4)], [L.x, L.y]], [42, 27], { side: 1 }), hL = hand(L.x, L.y, L.ang, L.s ?? 1.02, L.pose, { t, wave: L.wave ?? .3, owner: "tall.L" }), fR = longLimb([eR, [lerp(eR[0], R.x, .45), lerp(eR[1], R.y, .45) + 14], [R.x, R.y]], [40, 25], { side: -1 }), hR = hand(R.x, R.y, R.ang, R.s ?? .82, R.pose, { t, wave: R.wave ?? .5, owner: "tall.R" });
  logArm({ owner: "tall.L", shoulder: [H(420), 740], elbow: eL, wrist: [L.x, L.y], big: true, creature: true }); logArm({ owner: "tall.R", shoulder: [H(650), 740], elbow: eR, wrist: [R.x, R.y], big: true, creature: true });
  const sl = (P, w, sd, cf) => sleeve(P, w, sd, cf, FOLDS, 0), aAng = (a, b2) => Math.atan2(b2[1] - a[1], b2[0] - a[0]) / D - 90;
  const sL0 = [H(430), 720], sR0 = [H(640), 720], mL = [lerp(sL0[0], eL[0], .5) - 26, lerp(sL0[1], eL[1], .5) - 10], mR = [lerp(sR0[0], eR[0], .5) + 20, lerp(sR0[1], eR[1], .5) - 40];
  const slL = sl([sL0, mL, [lerp(mL[0], eL[0], .8), lerp(mL[1], eL[1], .8)], [eL[0] + 2, eL[1] - 4]], [[0, 92], [.5, 76], [.85, 60], [1, 54]], 1, [eL[0], eL[1] - 6, aAng(mL, eL) + 10, 58]), slR = sl([sR0, mR, [lerp(mR[0], eR[0], .8), lerp(mR[1], eR[1], .8)], [eR[0] - 26, eR[1] - 14]], [[0, 92], [.5, 74], [.85, 60], [1, 54]], 1, [eR[0] - 34, eR[1] - 16, aAng(mR, eR), 58]);
  bk += fR.ink + hR.ink + fR.body + hR.body + slR + (o.noL ? "" : fL.ink + hL.ink + fL.body + hL.body + slL);
  // the yoke of the apron over the shoulders, tied at the spine; the root of the neck under it
  bk += fill(sp([[H(420), 760], [H(660), 760], [H(640), 900], [H(440), 900]]), S[1]) + soft(fill(sp([[H(470), 770], [H(610), 770], [H(590), 880], [H(490), 880]]), S[3]), 12);
  bk += cloth([[H(530), 700], [H(440), 676], [H(360), 700], [H(300), 780], [H(284), 850], [H(350), 880], [H(410), 852], [H(462), 806], [H(530), 790], [H(604), 800], [H(660), 838], [H(736), 846], [H(800), 800], [H(770), 720], [H(700), 660], [H(620), 672]], { stains: [[H(390), 760, 34, 40], [H(690), 750, 36, 36], [H(590), 730, 24, 18, .3]], folds: [[[[H(524), 730], [H(440), 730], [H(330), 800]], 7], [[[H(520), 750], [H(440), 770], [H(360), 862]], 6], [[[H(545), 730], [H(640), 716], [H(770), 780]], 7], [[[H(556), 752], [H(640), 776], [H(710), 838]], 6], [[[H(480), 700], [H(420), 706], [H(350), 750]], 5, "h"], [[[H(600), 694], [H(690), 690], [H(750), 730]], 5, "h"]], y0: 660, y1: 880 }) + shp([[H(514), 716], [H(530), 706], [H(550), 716], [H(548), 742], [H(530), 750], [H(512), 740]], C.l, 6, br([[H(518), 742], [H(546), 718]], 4, C.d)) + shp([[H(516), 744, 1], [H(500), 786], [H(512), 800, 1], [H(530), 748, 1]], C.l, 5) + shp([[H(530), 748, 1], [H(552), 790], [H(564), 780, 1], [H(546), 740, 1]], C.b, 5);
  void b; return { back: bk + f.back, head: f.front, arm: "", all: bk + f.back + f.front, f };
}
