import { ink, path, spline, clip, mix, clamp } from '../legend-gr-nell/ink.mjs';
import { add, sub, unit, len, pw, sw } from './jack-rig.mjs';
import { blade, joinCurves } from './jack-pal.mjs';

function pulledBand(c, from, to, wKnot, wFist, tag) {
  const v = sub(to, from);
  const l = len(v);
  if (l < 20) return '';
  const u = unit(v), nrm = [-u[1], u[0]];
  // Extend slightly into fist center so the band never ends as a cut-off stub beside the fist
  const tip = add(to, u, wFist * 0.65);
  const v2 = sub(tip, from);
  const m1 = add(from, v2, 0.35);
  const m2 = add(from, v2, 0.72);
  const sag = l * 0.035;
  const w1 = mix(wKnot, wFist, 0.35);
  const w2 = mix(wKnot, wFist, 0.75);

  const topEdge = [
    add(from, nrm, -wKnot * 0.5),
    add(add(m1, nrm, -w1 * 0.5), [0, sag * 0.6]),
    add(add(m2, nrm, -w2 * 0.5), [0, sag]),
    add(tip, nrm, -wFist * 0.45),
  ];
  const botEdge = [
    add(tip, nrm, wFist * 0.45),
    add(add(m2, nrm, w2 * 0.5), [0, sag]),
    add(add(m1, nrm, w1 * 0.5), [0, sag * 0.6]),
    add(from, nrm, wKnot * 0.5),
  ];
  const d = joinCurves([topEdge, [topEdge[3], botEdge[0]], botEdge, [botEdge[3], topEdge[0]]], true, 0.75);
  const crease1 = blade([add(from, nrm, -wKnot * 0.14), add(m1, nrm, -w1 * 0.12), add(tip, nrm, -wFist * 0.1)], wKnot * 0.24, c.tieDeep, 0.88);
  const crease2 = blade([add(from, nrm, wKnot * 0.2), add(m2, nrm, w2 * 0.18), add(tip, nrm, wFist * 0.15)], wKnot * 0.22, c.tieDeep, 0.82);
  const ridge = blade([add(from, nrm, -wKnot * 0.32), add(m1, nrm, -w1 * 0.28), add(m2, nrm, -w2 * 0.26)], wKnot * 0.18, c.tieHi, 0.58);
  return path(d, c.tie, 10) + clip(c.id + 'tb' + tag, d, crease1 + crease2 + ridge);
}

function chairTie(c) {
  const { tieOpt, tieSway } = c;
  const Wk = (x, y) => c.warp(x, y, 'knot');
  const Wb = (x, y) => {
    const t = clamp((y - 1330) / 460);
    const pk = c.warp(x, y, 'knot');
    const pc = c.warp(x, y, 'chest');
    return [mix(pk[0], pc[0], t) + tieSway * 0.35 * t * t, mix(pk[1], pc[1], t) - 28 * c.pullLate * t];
  };

  // Neckband tucked strictly INSIDE collar wings (never sticking out when there are no fists)
  const nbL = spline([Wk(368, 1278), Wk(392, 1288), Wk(410, 1300), Wk(400, 1316), Wk(364, 1294)], true, 0.6);
  const nbR = spline([Wk(444, 1294), Wk(454, 1282), Wk(462, 1290), Wk(452, 1312)], true, 0.6);
  let s = path(nbL, c.tieDeep, 8) + path(nbR, c.tieDeep, 8);

  // Pulled silk bands ONLY when fists (o.tie.left / o.tie.right) are present; taper thinner toward fists
  const kCenter = c.at.knot;
  if (tieOpt.left) {
    const tgt = c.local(tieOpt.left);
    const anchor = add(kCenter, [-36, -6]);
    s += pulledBand(c, anchor, tgt, pw(30), pw(12), 'L');
  }
  if (tieOpt.right) {
    const tgt = c.local(tieOpt.right);
    const anchor = add(kCenter, [36, -6]);
    s += pulledBand(c, anchor, tgt, pw(26), pw(11), 'R');
  }

  // Exact TASK-JACK-4 blade contour with a SHARP POINT at 632,1793
  const rightSide = [[425, 1335], [452, 1327], [500, 1400], [560, 1560], [643, 1740]].map(([x, y]) => Wb(x, y));
  const tip = Wb(632, 1793);
  const leftSide = [[550, 1740], [510, 1640], [450, 1450], [425, 1350]].map(([x, y]) => Wb(x, y));

  const bladeD = joinCurves([
    rightSide,
    [rightSide[rightSide.length - 1], tip],
    [tip, leftSide[0]],
    leftSide,
  ], true, 0.78);

  // Soft cast shadow on shirt under the left/lower edge of the tie blade
  const shOff = (pt, k) => [pt[0] - k * 24, pt[1] + k * 14];
  const shD = joinCurves([
    rightSide.map((p, i) => shOff(p, i / 4)),
    [shOff(rightSide[4], 1), shOff(tip, 1)],
    [shOff(tip, 1), shOff(leftSide[0], 1)],
    leftSide.map((p, i) => shOff(p, 1 - i / 3)),
  ], true, 0.78);
  s += path(shD, c.shirtDeep, 0, ink, 0.4);

  let bIn = blade([Wb(438, 1332), Wb(458, 1396), Wb(488, 1468)], pw(15), c.tieDeep, 0.9)
    + blade([Wb(432, 1358), Wb(464, 1480), Wb(526, 1656), Wb(572, 1748)], pw(24), c.tieDeep, 0.78)
    + blade([Wb(450, 1338), Wb(496, 1412), Wb(556, 1564), Wb(632, 1742)], pw(14), c.tieHi, 0.56);
  if (c.rimOp > 0.02) {
    bIn += blade([Wb(454, 1344), Wb(502, 1416), Wb(562, 1566), Wb(638, 1738)], pw(9), c.rim, 0.48 * c.rimOp);
  }
  s += path(bladeD, c.tie, 14) + clip(c.id + 'ctb', bladeD, bIn);

  // Exact TASK-JACK-4 knot contour: 400,1293 · 450,1290 · 456,1320 · 430,1335 · 403,1322
  const kPts = [[400, 1293], [450, 1290], [456, 1320], [430, 1335], [403, 1322]].map(([x, y]) => Wk(x, y));
  const knotD = spline(kPts, true, 0.65);
  const kIn = blade([Wk(406, 1310), Wk(430, 1304), Wk(452, 1306)], pw(11), c.tieDeep, 0.85)
    + blade([Wk(408, 1322), Wk(430, 1318), Wk(450, 1318)], pw(10), c.tieDeep, 0.82)
    + blade([Wk(406, 1298), Wk(432, 1294), Wk(450, 1297)], pw(9), c.tieHi, 0.52);
  s += path(knotD, c.tie, 14) + clip(c.id + 'ctk', knotD, kIn);
  return s;
}

function standTie(c) {
  const { cs, sn, tieOpt, tieSway, sPt } = c;
  // Back view: blade is on front of chest, hidden behind torso
  if (cs < -0.22) return '';

  // Point 0d: Side view (90, -90) — narrow tie band 14 px wide hanging in front of chest
  if (Math.abs(cs) < 0.25) {
    const fwd = sn >= 0 ? 1 : -1;
    const py = (y, z = 'torso') => sPt(298, y, 0, z)[1];
    const kPt = [fwd * 282, py(340, 'collar')];
    const swx = tieSway * 0.3;
    const sp = [
      [fwd * 294, py(356, 'collar')],
      [fwd * 362 + swx * 0.25, py(448)],
      [fwd * 364 + swx * 0.65, py(565)],
      [fwd * 356 + swx, py(654)],
    ];
    const tip = [fwd * 348 + swx, py(682)];
    const hw = sw(7); // exact 14 px total width
    const fEdge = sp.map(([x, y]) => [x + fwd * hw, y]);
    const bEdge = sp.slice().reverse().map(([x, y]) => [x - fwd * hw, y]);
    const bladeD = joinCurves([[bEdge[3], fEdge[0]], fEdge, [fEdge[3], tip], [tip, bEdge[0]], bEdge], true, 0.72);
    const kD = spline([
      [kPt[0] - fwd * sw(10), kPt[1] - sw(14)], [kPt[0] + fwd * sw(12), kPt[1] - sw(12)],
      [kPt[0] + fwd * sw(10), kPt[1] + sw(16)], [kPt[0] - fwd * sw(10), kPt[1] + sw(16)],
    ], true, 0.55);
    let s = path(bladeD, c.tie, 11) + clip(c.id + 'stbs', bladeD,
      blade(bEdge, sw(8), c.tieDeep, 0.8) + blade(fEdge, sw(5), c.tieHi, 0.55));
    if (tieOpt.left) s += pulledBand(c, kPt, c.local(tieOpt.left), sw(12), sw(6), 'PSL');
    if (tieOpt.right) s += pulledBand(c, kPt, c.local(tieOpt.right), sw(12), sw(6), 'PSR');
    return s + path(kD, c.tie, 11);
  }

  const sp = Math.max(0.24, cs);
  const kPt = c.at.knot;
  const kBase = sPt(298, 342, 340, 'collar');
  const dK = sub(kPt, kBase);

  // Project standing tie ruler points onto front chest with smooth foreshortening & sway
  const tp = (px, py, z = 365, swayK = 0) => {
    const cx = 296;
    const fx = cx + (px - cx) * (sp / (Math.max(0.01, Math.abs(cs)) || 1));
    const p = sPt(cs > 0.25 ? px : cx + (px - cx) * 0.25, py, z, py < 370 ? 'collar' : 'torso');
    const kShift = clamp(1 - (py - 342) / 340);
    return [p[0] + dK[0] * kShift + tieSway * 0.45 * swayK, p[1] + dK[1] * kShift - 36 * c.pullLate * swayK];
  };

  let s = '';
  if (tieOpt.left) s += pulledBand(c, add(kPt, [-48 * sp, -4]), c.local(tieOpt.left), sw(16), sw(7), 'SL');
  if (tieOpt.right) s += pulledBand(c, add(kPt, [48 * sp, -4]), c.local(tieOpt.right), sw(16), sw(7), 'SR');

  // Exact B1b standing tie blade: 288,360 · 305,360 · 318,650 · 293,680 · 268,650 (sharp point at 293,680!)
  const rEdge = [tp(305, 360, 355, 0), tp(312, 505, 382, 0.45), tp(318, 650, 392, 0.92)];
  const tip = tp(293, 680, 392, 1.0);
  const lEdge = [tp(268, 650, 392, 0.92), tp(278, 505, 382, 0.45), tp(288, 360, 355, 0)];

  const bladeD = joinCurves([
    [lEdge[2], rEdge[0]],
    rEdge,
    [rEdge[2], tip],
    [tip, lEdge[0]],
    lEdge,
  ], true, 0.72);

  // Subtle cast shadow on shirt under tie
  const shOff = (p) => [p[0] - 14 * c.lightSide, p[1] + 10];
  const shD = joinCurves([
    [shOff(lEdge[2]), shOff(rEdge[0])],
    rEdge.map(shOff),
    [shOff(rEdge[2]), shOff(tip)],
    [shOff(tip), shOff(lEdge[0])],
    lEdge.map(shOff),
  ], true, 0.72);
  s += path(shD, c.shirtDeep, 0, ink, 0.34);

  let bIn = blade([tp(296, 362, 358, 0), tp(296, 408, 370, 0.12), tp(296, 448, 378, 0.25)], sw(10) * sp, c.tieDeep, 0.88)
    + blade([tp(284, 378, 362, 0.05), tp(278, 520, 384, 0.5), tp(276, 652, 392, 0.95)], sw(16) * sp, c.tieDeep, 0.78)
    + blade([tp(303, 378, 362, 0.05), tp(309, 520, 384, 0.5), tp(312, 648, 392, 0.95)], sw(10) * sp, c.tieHi, 0.58);
  if (c.rimOp > 0.02) {
    bIn += blade([tp(306, 385, 362, 0.05), tp(312, 525, 384, 0.5), tp(315, 646, 392, 0.95)], sw(6) * sp, c.rim, 0.52 * c.rimOp);
  }
  s += path(bladeD, c.tie, 13) + clip(c.id + 'stb', bladeD, bIn);

  // Exact B1b standing tie knot: 280,325 · 320,325 · 308,358 · 288,358
  const kPts = [
    tp(280, 325, 352, 0), tp(300, 328, 356, 0), tp(320, 325, 352, 0),
    tp(308, 358, 358, 0), tp(297, 362, 360, 0), tp(288, 358, 358, 0),
  ];
  const knotD = spline(kPts, true, 0.58);
  const kIn = blade([tp(284, 344, 356, 0), tp(298, 348, 358, 0), tp(312, 344, 356, 0)], sw(9) * sp, c.tieDeep, 0.84)
    + blade([tp(286, 332, 354, 0), tp(300, 333, 356, 0), tp(314, 332, 354, 0)], sw(7) * sp, c.tieHi, 0.55);
  s += path(knotD, c.tie, 13) + clip(c.id + 'stk', knotD, kIn);
  return s;
}

function poseTie(c) {
  const { tieOpt, at, poseKey: pk } = c;
  const kPt = at.knot, tip = at.tieTip;
  const v = sub(tip, kPt), l = len(v) || 1;
  const u = unit(v), nrm = [-u[1], u[0]];
  // Exact painting tie proportions (full widths in thousandths of k; blended smoothly across ground poses!)
  const wS = pk?.wStand || 0, wB = pk?.wBent || 0, wK = pk?.wKneel || 0, wF = pk?.wFloor || 0;
  const wSum = wS + wB + wK + wF;
  let wU, wMax, kW, kH;
  if (c.pose === 'lap') { wU = 124; wMax = 196; kW = 178; kH = 154; }
  else if (c.pose === 'table') { wU = 90; wMax = 110; kW = 138; kH = 110; }
  else if (wSum > 0.01) {
    wU = (wS * 88 + wB * 132 + wK * 118 + wF * 144) / wSum;
    wMax = (wS * 238 + wB * 192 + wK * 232 + wF * 258) / wSum;
    kW = (wS * 190 + wB * 192 + wK * 178 + wF * 196) / wSum;
    kH = (wS * 155 + wB * 136 + wK * 148 + wF * 166) / wSum;
  } else { wU = 120; wMax = 215; kW = 182; kH = 148; }
  const p = (t, w) => add(add(kPt, u, l * t), nrm, w);

  let s = '';
  if (tieOpt.left) s += pulledBand(c, add(kPt, nrm, -kW * 0.4), c.local(tieOpt.left), kH * 0.45, kH * 0.2, 'PL');
  if (tieOpt.right) s += pulledBand(c, add(kPt, nrm, kW * 0.4), c.local(tieOpt.right), kH * 0.45, kH * 0.2, 'PR');

  if (c.pose === 'table') {
    const kD = spline([p(-0.18, -kW * 0.5), p(-0.22, kW * 0.5), p(0.22, kW * 0.42), p(0.24, -kW * 0.42)], true, 0.55);
    const stub = spline([p(0.18, -wU * 0.5), p(0.18, wU * 0.5), p(1.0, wU * 0.65), p(1.0, -wU * 0.55)], true, 0.6);
    return s + path(stub, c.tie, 12) + path(kD, c.tie, 13) + blade([p(0, -kW * 0.35), p(0.05, kW * 0.35)], kH * 0.22, c.tieDeep, 0.85);
  }

  const rEdge = [p(0.06, wU * 0.5), p(0.45, mix(wU, wMax, 0.48) * 0.5), p(0.87, wMax * 0.5)];
  const lEdge = [p(0.87, -wMax * 0.5), p(0.45, -mix(wU, wMax, 0.48) * 0.5), p(0.06, -wU * 0.5)];
  const bladeD = joinCurves([[lEdge[2], rEdge[0]], rEdge, [rEdge[2], tip], [tip, lEdge[0]], lEdge], true, 0.72);
  const shOff = (q) => [q[0] - 16 * c.lightSide, q[1] + 12];
  const shD = joinCurves([[shOff(lEdge[2]), shOff(rEdge[0])], rEdge.map(shOff), [shOff(rEdge[2]), shOff(tip)], [shOff(tip), shOff(lEdge[0])], lEdge.map(shOff)], true, 0.72);
  s += path(shD, c.shirtDeep, 0, ink, 0.36);

  let bIn = blade([p(0.08, 0), p(0.28, 0), p(0.45, 0)], wU * 0.36, c.tieDeep, 0.88)
    + blade([p(0.14, -wU * 0.32), p(0.55, -wMax * 0.3), p(0.88, -wMax * 0.25)], wMax * 0.3, c.tieDeep, 0.78)
    + blade([p(0.14, wU * 0.28), p(0.55, wMax * 0.28), p(0.86, wMax * 0.24)], wMax * 0.22, c.tieHi, 0.62);
  if (c.rimOp > 0.02) bIn += blade([p(0.18, wU * 0.34), p(0.58, wMax * 0.34), p(0.86, wMax * 0.3)], wMax * 0.14, c.rim, 0.52 * c.rimOp);
  s += path(bladeD, c.tie, 13) + clip(c.id + 'ptb', bladeD, bIn);

  const kPts = [
    add(add(kPt, u, -kH * 0.48), nrm, -kW * 0.54), add(add(kPt, u, -kH * 0.42), nrm, 0), add(add(kPt, u, -kH * 0.48), nrm, kW * 0.54),
    add(add(kPt, u, kH * 0.48), nrm, kW * 0.36), add(add(kPt, u, kH * 0.56), nrm, 0), add(add(kPt, u, kH * 0.48), nrm, -kW * 0.36),
  ];
  const knotD = spline(kPts, true, 0.58);
  const kIn = blade([add(kPt, nrm, -kW * 0.38), add(add(kPt, u, kH * 0.14), nrm, 0), add(kPt, nrm, kW * 0.38)], kH * 0.26, c.tieDeep, 0.85)
    + blade([add(add(kPt, u, -kH * 0.22), nrm, -kW * 0.34), add(add(kPt, u, -kH * 0.2), nrm, kW * 0.34)], kH * 0.2, c.tieHi, 0.56);
  return s + path(knotD, c.tie, 13) + clip(c.id + 'ptk', knotD, kIn);
}

export function drawTie(c) {
  if (!c.tieOn) return '';
  if (c.pose === 'chair') return chairTie(c);
  if (c.pose === 'stand' && !c.blendActive) return standTie(c);
  return poseTie(c);
}
