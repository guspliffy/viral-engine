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
  const { cs, tieOpt, tieSway, sPt } = c;
  // Back view: blade is on front of chest, hidden behind torso
  if (cs < -0.22) return '';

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

export function drawTie(c) {
  if (!c.tieOn) return '';
  return c.pose === 'chair' ? chairTie(c) : standTie(c);
}
