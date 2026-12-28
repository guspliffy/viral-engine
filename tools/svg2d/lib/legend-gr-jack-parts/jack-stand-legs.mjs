import { ink, n, spline, mix, path, oval, clip } from '../legend-gr-nell/ink.mjs';
import { s2u, sw } from './jack-rig.mjs';
import { blade, joinCurves } from './jack-pal.mjs';

const L_OUT = [
  [195, 718], [178, 755], [152, 810], [150, 1000],
  [165, 1230], [155, 1300], [172, 1450], [182, 1640],
];
const L_IN = [
  [282, 1650], [280, 1300], [272, 1200], [288, 1100], [290, 930],
];
const R_IN = [
  [294, 922], [300, 1000], [322, 1230], [315, 1290],
  [310, 1500], [305, 1600], [312, 1670],
];
const R_OUT = [
  [400, 1645], [405, 1500], [425, 1300], [440, 1000], [430, 800], [402, 718],
];

// Depth profile z(py) for relaxed right leg (R) vs weight-bearing left leg (L) in side profile
const zLegR = (py) => (py < 920 ? 15 : py < 1350 ? mix(15, 85, (py - 920) / 430) : mix(85, 55, (py - 1350) / 310));
const zLegL = (py) => (py < 920 ? -10 : py < 1350 ? mix(-10, -55, (py - 920) / 430) : mix(-55, -75, (py - 1350) / 310));

// Map a leg point with elliptical profile thickness so legs never flatten at ±45°/±135°
function projLegPt(c, px, py, cxRuler, zVal, rz) {
  const { cs, sn } = c;
  const uC = (cxRuler - 297) * 1000 / 210;
  const du = (px - cxRuler) * 1000 / 210;
  const sgn = du >= 0 ? 1 : -1;
  const rx = Math.abs(du);
  const xC = uC * cs + zVal * sn;
  const hw = Math.hypot(rx * cs, rz * sn);
  // Preserve side order smoothly when cs flips sign (back view swaps screen sides)
  const dir = cs >= 0 ? sgn : -sgn;
  return [xC + dir * hw, (py - 700) * 1000 / 210];
}

// Point 0a: 4 discrete drawn shoe views (front, 3/4, side, back/back-3/4), turned with a small squeeze.
// Never mixes opposite-direction outlines; laces at ±45° lie cleanly over the sloping instep.
function drawShoeOne(c, s) {
  const { sn, shoe, shoeSole, shoeHi, shoeDark, rim, rimOp, lightSide } = c;
  const isR = s === 'R';
  const ank = isR ? c.ankleR : c.ankleL;
  const yawN = (((c.o.yaw || 0) % 360) + 540) % 360 - 180;
  const absY = Math.abs(yawN);
  const fwd = sn >= 0 ? 1 : -1;

  // Exact B1b front shoe contours relative to each ankle (R=232,1650; L=356,1660)
  const faceR = [
    [-28, 2], [-47, 40], [-122, 115], [-127, 140], [-120, 150],
    [-42, 150], [-17, 125], [51, 95], [53, 50], [45, 2],
  ];
  const faceL = [
    [-42, -5], [-44, 25], [-48, 85], [-21, 105], [24, 140],
    [107, 135], [104, 105], [34, 10], [36, -10],
  ];
  // Drawn 3/4 view (collar rises sw(32) into trouser leg so hem always covers shoe cleanly, >= 14px overlap)
  const tqPts = [
    [-20, -32], [-34, 22], [-48, 68], [-50, 124], [-36, 144], [14, 142],
    [74, 150], [126, 144], [134, 122], [114, 96], [70, 62], [38, 34], [24, 16], [18, -32],
  ];
  // Drawn side profile (sleek low-cut Oxford, collar rises sw(32) inside trouser leg)
  const sidePts = [
    [-20, -32], [-36, 22], [-52, 68], [-56, 126], [-44, 146], [8, 138],
    [78, 148], [148, 142], [146, 114], [114, 88], [68, 56], [34, 24], [18, -32],
  ];
  // Drawn back-3/4 view (tapered ankle rising sw(32) inside trouser leg, flaring to rounded heel)
  const bk34Pts = [
    [-20, -32], [-34, 22], [-48, 70], [-52, 126], [-38, 146], [10, 148],
    [66, 146], [96, 134], [92, 110], [58, 72], [34, 22], [18, -32],
  ];
  // Drawn pure back view (rises sw(32) inside trouser leg, zero air under hem)
  const backPts = [
    [-20, -32], [-34, 22], [-46, 72], [-48, 126], [-36, 145], [0, 148],
    [36, 145], [48, 126], [46, 72], [34, 22], [20, -32],
  ];

  let view, rawPts, sx, dirToe;
  if (absY <= 22.5) {
    view = 'front';
    rawPts = isR ? faceR : faceL;
    sx = 1 - 0.08 * (absY / 22.5);
    dirToe = isR ? -1 : 1;
  } else if (absY <= 67.5) {
    view = 'tq';
    rawPts = tqPts;
    const turnout = (isR && fwd > 0) || (!isR && fwd < 0) ? 0.9 : 1.04;
    sx = fwd * turnout * (1 - 0.08 * Math.abs(absY - 45) / 22.5);
    dirToe = fwd;
  } else if (absY <= 112.5) {
    view = 'side';
    rawPts = sidePts;
    sx = fwd * (1 - 0.07 * Math.abs(absY - 90) / 22.5);
    dirToe = fwd;
  } else if (absY <= 157.5) {
    view = 'bk34';
    rawPts = bk34Pts;
    sx = fwd * (1 - 0.08 * Math.abs(absY - 135) / 22.5);
    dirToe = fwd;
  } else {
    view = 'back';
    rawPts = backPts;
    sx = 1 - 0.06 * ((180 - absY) / 22.5);
    dirToe = isR ? 1 : -1;
  }

  const pts = rawPts.map(([dx, dy]) => [ank[0] + sw(dx * sx), ank[1] + sw(dy)]);
  const dShoe = spline(pts, true, 0.52);

  // Sole, crisp welt line, heel block & arch shadow
  const soleY = ank[1] + sw(124);
  const soleD = `M${n(ank[0] - sw(165))},${n(soleY)} Q${n(ank[0])},${n(soleY + sw(10))} ${n(ank[0] + sw(165))},${n(soleY)} L${n(ank[0] + sw(165))},${n(ank[1] + sw(165))} L${n(ank[0] - sw(165))},${n(ank[1] + sw(165))}Z`;
  let inner = path(soleD, shoeSole, 0)
    + path(`M${n(ank[0] - sw(145))},${n(soleY)} Q${n(ank[0])},${n(soleY + sw(10))} ${n(ank[0] + sw(145))},${n(soleY)}`, 'none', 9, ink, 0.9)
    + blade([
      [ank[0] - dirToe * sw(24), ank[1] + sw(22)],
      [ank[0] - dirToe * sw(32), ank[1] + sw(86)],
      [ank[0] - dirToe * sw(18), ank[1] + sw(126)],
    ], sw(24), shoeDark, 0.78);

  if (view === 'front' || view === 'tq' || view === 'side') {
    const sc = Math.abs(sx);
    const lx0 = ank[0] + dirToe * sw((view === 'front' ? 25 : view === 'tq' ? 24 : 32) * sc);
    const lx1 = ank[0] + dirToe * sw((view === 'front' ? 63 : view === 'tq' ? 76 : 86) * sc);
    const ly0 = ank[1] + sw(view === 'front' ? 30 : 44);
    const ly1 = ank[1] + sw(view === 'front' ? 82 : 90);
    const esW = sw(view === 'side' ? 10 : 14);
    inner += path(`M${n(lx0 - dirToe * esW)},${n(ly0 - sw(4))} Q${n(mix(lx0, lx1, 0.5) - dirToe * esW)},${n(mix(ly0, ly1, 0.5))} ${n(lx1 - dirToe * esW * 0.7)},${n(ly1 + sw(6))}`, 'none', 7, ink, 0.75)
      + path(`M${n(lx0 + dirToe * esW)},${n(ly0 - sw(4))} Q${n(mix(lx0, lx1, 0.5) + dirToe * esW)},${n(mix(ly0, ly1, 0.5))} ${n(lx1 + dirToe * esW * 0.7)},${n(ly1 + sw(6))}`, 'none', 7, ink, 0.75);
    // Four distinct laces spaced cleanly along the sloping instep
    for (let i = 0; i < 4; i++) {
      const f = i / 3;
      const lx = mix(lx0, lx1, f);
      const ly = mix(ly0, ly1, f);
      const lw = sw(view === 'side' ? 11 : 15);
      inner += path(`M${n(lx - lw)},${n(ly - sw(3))} Q${n(lx)},${n(ly + sw(4))} ${n(lx + lw)},${n(ly - sw(2))}`, 'none', 8.5, ink, 0.92);
    }
    const capX = ank[0] + dirToe * sw((view === 'front' ? 78 : view === 'tq' ? 96 : 108) * sc);
    const capY = ank[1] + sw(104);
    inner += path(`M${n(capX - dirToe * sw(24))},${n(capY - sw(8))} Q${n(capX)},${n(capY - sw(18))} ${n(capX + dirToe * sw(26))},${n(capY + sw(16))}`, 'none', 9, ink, 0.85)
      + blade([
        [capX - dirToe * sw(12), capY + sw(8)],
        [capX + dirToe * sw(12), capY + sw(6)],
        [capX + dirToe * sw(32), capY + sw(14)],
      ], sw(16), shoeHi, 0.92);
  } else {
    // Back / back-3/4 heel counter seam & welt curve
    const seamX = view === 'bk34' ? ank[0] - dirToe * sw(26) : ank[0];
    inner += path(`M${n(seamX)},${n(ank[1] + sw(10))} L${n(seamX - (view === 'bk34' ? dirToe * sw(6) : 0))},${n(ank[1] + sw(122))}`, 'none', 8, ink, 0.78)
      + path(`M${n(ank[0] - sw(46))},${n(ank[1] + sw(112))} Q${n(ank[0])},${n(ank[1] + sw(122))} ${n(ank[0] + sw(46))},${n(ank[1] + sw(112))}`, 'none', 8, ink, 0.75);
  }
  if (rimOp > 0.02) {
    inner += blade([
      [ank[0] + lightSide * sw(32), ank[1] + sw(40)],
      [ank[0] + lightSide * sw(48), ank[1] + sw(95)],
      [ank[0] + lightSide * sw(42), ank[1] + sw(132)],
    ], sw(12), rim, 0.62 * rimOp);
  }
  return path(dShoe, shoe, 13) + clip(c.id + 'sh' + s, dShoe, inner);
}

export function drawStandShoes(c) {
  const order = c.sn > 0 ? ['L', 'R'] : ['R', 'L'];
  return order.map((s) => drawShoeOne(c, s)).join('');
}

// ONE continuous trouser shape from belt (y=718) to BOTH shoe cuffs (NO hip block!)
export function drawStandTrousers(c) {
  const { cs, sn, wear, lightSide, rim, rimOp, sPt } = c;
  const suit = wear === 'suit';
  const fill = suit ? c.suit : c.trouser;
  const farFill = suit ? c.suitFar : c.trouserFar;
  const deep = suit ? c.suitDeep : c.trDeep;
  const lit = suit ? c.suitHi : c.trHi;

  // Point 0d: Sculpted side profile (|cs| < 0.25): seat, knee slightly forward, calf back
  if (Math.abs(cs) < 0.25) {
    const fwd = sn >= 0 ? 1 : -1;
    const nearIsR = sn >= 0;
    const drawProfLeg = (isNear, legFill, tag) => {
      const zOff = (isNear ? (nearIsR ? 1 : -1) : (nearIsR ? -1 : 1)) * 62 * fwd;
      const farShift = isNear ? 0 : -36 * fwd;
      const hemY = isNear ? (nearIsR ? 956 : 966) : (nearIsR ? 966 : 956);
      const topFront = isNear ? [fwd * 272, sw(18)] : [fwd * 215 + zOff, sw(210)];
      const topBack = isNear ? [-fwd * 205, sw(18)] : [-fwd * 235 + zOff, sw(210)];
      const frontEdge = [
        topFront,
        [fwd * 296 + zOff * 0.35, sw(185)],
        [fwd * 276 + zOff * 0.6, sw(380)],
        [fwd * 312 + zOff * 0.8 + farShift * 0.3, sw(580)],
        [fwd * 212 + zOff * 0.75 + farShift * 0.7, sw(780)],
        [fwd * 176 + zOff * 0.6 + farShift, sw(hemY)],
      ];
      const backEdge = [
        [-fwd * 145 + zOff * 0.6 + farShift, sw(hemY)],
        [-fwd * 256 + zOff * 0.7 + farShift * 0.7, sw(740)],
        [-fwd * 155 + zOff * 0.8 + farShift * 0.3, sw(585)],
        [-fwd * 232 + zOff * 0.6, sw(430)],
        [-fwd * 282 + zOff * 0.3, sw(255)],
        [-fwd * 336 + zOff * 0.12, sw(135)],
        topBack,
      ];
      const dLeg = joinCurves([
        [topBack, topFront],
        frontEdge,
        [frontEdge[5], [zOff * 0.6 + farShift + fwd * 15, sw(hemY + 10)], backEdge[0]],
        backEdge,
      ], true, 0.74);

      let inner = blade([backEdge[5], backEdge[4], backEdge[3], backEdge[2], backEdge[1]], sw(28), deep, 0.8)
        + blade([[-fwd * 148 + zOff * 0.8, sw(565)], [zOff * 0.8 + fwd * 30, sw(590)], [-fwd * 150 + zOff * 0.8, sw(625)]], sw(14), deep, 0.85)
        + blade([[fwd * 160 + zOff * 0.6, sw(892)], [-fwd * 105 + zOff * 0.6, sw(935)]], sw(13), deep, 0.85)
        + blade([[-fwd * 125 + zOff * 0.6, sw(915)], [fwd * 125 + zOff * 0.6, sw(945)]], sw(11), deep, 0.78)
        + blade([[fwd * 210 + zOff * 0.5, sw(185)], [fwd * 215 + zOff * 0.75, sw(580)], [fwd * 125 + zOff * 0.6, sw(925)]], sw(18), lit, suit ? 0.65 : 0.42);
      if (isNear && c.info.R.inPocket && nearIsR) {
        inner += path(spline([[fwd * 95, sw(24)], [fwd * 140, sw(105)], [fwd * 112, sw(165)]], false), 'none', 11, ink);
      }
      if (rimOp > 0.02 && !suit) {
        inner += blade(lightSide === fwd ? frontEdge : backEdge.slice().reverse(), sw(14), rim, 0.62 * rimOp);
      }
      return path(dLeg, legFill, 13) + clip(c.id + 'plg' + tag, dLeg, inner);
    };
    return drawProfLeg(false, farFill, 'F') + drawProfLeg(true, fill, 'N');
  }

  // Front, 3/4, back-3/4, back: ONE single continuous closed shape from belt to BOTH shoes!
  const back = cs < 0;
  const cxR = (py) => (py < 920 ? 232 : py < 1300 ? 222 : 230);
  const cxL = (py) => (py < 920 ? 365 : py < 1300 ? 368 : 356);
  const rzAt = (py) => (py < 820 ? sw(44) : py < 1200 ? sw(46) : py < 1500 ? sw(36) : sw(32));

  const mapR = (pts) => pts.map(([px, py]) => projLegPt(c, px, py, cxR(py), zLegR(py), rzAt(py)));
  const mapL = (pts) => pts.map(([px, py]) => projLegPt(c, px, py, cxL(py), zLegL(py), rzAt(py)));

  let outLeft, inLeft, inRight, outRight, hemLeftMid, hemRightMid, crotchPt;
  if (!back) {
    outLeft = mapR(L_OUT);
    inLeft = mapR(L_IN);
    inRight = mapL(R_IN);
    outRight = mapL(R_OUT);
    hemLeftMid = sPt(232, 1654, zLegR(1654), 'leg');
    hemRightMid = sPt(356, 1660, zLegL(1660), 'leg');
    crotchPt = sPt(294, 922, 8, 'leg');
  } else {
    // Back view swaps R & L smoothly across screen center
    outLeft = mapL(R_OUT.slice().reverse());
    inLeft = mapL(R_IN.slice().reverse());
    inRight = mapR(L_IN.slice().reverse());
    outRight = mapR(L_OUT.slice().reverse());
    hemLeftMid = sPt(356, 1660, zLegL(1660), 'leg');
    hemRightMid = sPt(232, 1654, zLegR(1654), 'leg');
    crotchPt = sPt(294, 922, -8, 'leg');
  }

  const hemL = [outLeft[outLeft.length - 1], hemLeftMid, inLeft[0]];
  const hemR = [inRight[inRight.length - 1], hemRightMid, outRight[0]];
  const waistTop = [outRight[outRight.length - 1], sPt(297, 718, back ? -35 : 35, 'leg'), outLeft[0]];

  const trD = joinCurves([
    waistTop,
    outLeft,
    hemL,
    [...inLeft, crotchPt],
    [crotchPt, ...inRight.slice(1)],
    hemR,
    outRight,
  ], true, 0.76);

  // Volumetric shading & EXACT B1b folds/creases inside the single trouser silhouette
  const fp = (px, py) => sPt(px, py, (back ? -1 : 1) * 28, 'leg');
  let inner = '';
  // Inner-thigh & inner-leg shadow strips + vertical crease shading (rich sculpted cloth, never plain)
  inner += blade([inLeft[inLeft.length - 1], inLeft[Math.floor(inLeft.length / 2)], inLeft[0]], sw(32), deep, 0.82)
    + blade([inRight[1], inRight[Math.floor(inRight.length / 2)], inRight[inRight.length - 1]], sw(32), deep, 0.82)
    + blade([outLeft[1], outLeft[Math.floor(outLeft.length / 2)], outLeft[outLeft.length - 2]], sw(22), deep, 0.52)
    + blade([outRight[1], outRight[Math.floor(outRight.length / 2)], outRight[outRight.length - 2]], sw(22), deep, 0.45);
  // Subtle lit plane on outer leg fronts beside creases
  inner += blade([fp(204, 790), fp(206, 1180), fp(220, 1540)], sw(26), lit, suit ? 0.55 : 0.42)
    + blade([fp(382, 780), fp(384, 1180), fp(374, 1550)], sw(26), lit, suit ? 0.55 : 0.42);

  if (!back) {
    // Exact B1b front seam 288,720 to 295,920 + natural asymmetric crotch folds (not an X!)
    inner += path(spline([fp(288, 720), fp(291, 825), fp(295, 920)], false, 0.7), 'none', 10, ink, 0.9)
      + path(spline([fp(302, 722), fp(302, 855), fp(295, 895)], false, 0.7), 'none', 6, deep, 0.72)
      // Pressed crease shadows + crisp crease lines (exact B1b 215,850..235,1500 & 365,730..370,1600)
      + blade([fp(226, 730), fp(220, 860), fp(230, 1200), fp(240, 1510)], sw(16), deep, 0.52)
      + blade([fp(360, 735), fp(366, 1085), fp(364, 1595)], sw(16), deep, 0.52)
      + path(spline([fp(224, 722), fp(215, 850), fp(224, 1180), fp(235, 1500)], false, 0.7), 'none', 8, deep, 0.9)
      + path(spline([fp(365, 730), fp(372, 1080), fp(370, 1600)], false, 0.7), 'none', 8, deep, 0.9)
      + path(spline([fp(338, 724), fp(342, 845)], false, 0.7), 'none', 7, deep, 0.72)
      + path(spline([fp(252, 724), fp(256, 835)], false, 0.7), 'none', 7, deep, 0.68);
    // Point 0e: two short clean lines at crotch (bird shape removed)
    inner += path(spline([fp(292, 922), fp(268, 946)], false, 0.6), 'none', 7.5, deep, 0.88)
      + path(spline([fp(298, 916), fp(326, 906)], false, 0.6), 'none', 7.5, deep, 0.88);
    // Pocket slash edge: exact B1b 195,718 over 180,755 to 152,815 (NO flap, NO fingers!)
    const pkLine = [outLeft[0], outLeft[1], outLeft[2]];
    inner += path(spline(pkLine, false, 0.7), 'none', 12, ink)
      + blade([fp(192, 724), fp(178, 760), fp(156, 814)], sw(14), deep, 0.85);
    // Subtle right pocket slant
    inner += path(spline([fp(398, 722), fp(416, 775), fp(426, 830)], false, 0.7), 'none', 7, deep, 0.75);
  } else {
    // Tailored back trousers: center seat seam & two welt pockets with small buttons
    inner += path(spline([fp(297, 718), fp(296, 835), fp(294, 932)], false, 0.7), 'none', 10, ink, 0.88)
      + blade([fp(210, 910), fp(294, 940), fp(385, 910)], sw(22), deep, 0.75);
    for (const px of [235, 360]) {
      const pL = fp(px - 32, 792), pM = fp(px, 798), pR = fp(px + 32, 792);
      inner += path(spline([pL, pM, pR], false, 0.6), 'none', 9, ink, 0.85)
        + oval(pM[0], pM[1] + sw(10), sw(5), sw(5), deep);
    }
  }

  // Point 0e: one long soft fold from inner knee upwards, one short one below; two above each shoe
  inner += blade([fp(276, 1296), fp(242, 1244), fp(212, 1185)], sw(12), deep, 0.38)
    + blade([fp(274, 1324), fp(250, 1344), fp(230, 1358)], sw(8.5), deep, 0.66)
    + blade([fp(318, 1290), fp(352, 1238), fp(382, 1182)], sw(12), deep, 0.38)
    + blade([fp(318, 1320), fp(340, 1340), fp(360, 1354)], sw(8.5), deep, 0.66)
    + blade([fp(184, 1582), fp(226, 1606), fp(268, 1600)], sw(14), deep, 0.88)
    + blade([fp(188, 1624), fp(236, 1638), fp(278, 1634)], sw(13), deep, 0.84)
    + blade([fp(314, 1592), fp(356, 1612), fp(394, 1608)], sw(14), deep, 0.88)
    + blade([fp(316, 1636), fp(358, 1648), fp(396, 1640)], sw(13), deep, 0.84);

  if (rimOp > 0.02 && !suit) {
    const rimEdge = lightSide > 0 ? outRight.slice().reverse() : outLeft;
    inner += blade(rimEdge.map(([x, y]) => [x - lightSide * sw(5), y]), sw(14), rim, 0.65 * rimOp);
  }

  return path(trD, fill, 13) + clip(c.id + 'str', trD, inner);
}

// Exact B1b belt: 192,682 to 402,682, 36 high (682..718), buckle 278..312, three loops
export function drawStandBelt(c) {
  if (c.wear !== 'shirt') return '';
  const { cs, sn, sSlice, sPt } = c;
  const sideProf = Math.abs(cs) < 0.25;
  const fwd = sn >= 0 ? 1 : -1;
  const [tL, tR] = sideProf ? [[-fwd * 205, sw(-18)], [fwd * 272, sw(-18)]] : sSlice(192, 402, 682, sw(50), 0, 'leg');
  const [bL, bR] = sideProf ? [[-fwd * 205, sw(18)], [fwd * 272, sw(18)]] : sSlice(192, 402, 718, sw(50), 0, 'leg');
  const tM = [(tL[0] + tR[0]) * 0.5, tL[1] + sw(3)];
  const bM = [(bL[0] + bR[0]) * 0.5, bL[1] + sw(3)];

  const beltD = joinCurves([
    [tL, tM, tR],
    [tR, bR],
    [bR, bM, bL],
    [bL, tL],
  ], true, 0.55);

  let bIn = blade([bL, [bM[0], bM[1] - sw(6)], bR], sw(16), c.beltDark, 0.78)
    + blade([tL, [tM[0], tM[1] + sw(8)], tR], sw(10), c.beltHi, 0.45);

  // Buckle 278..312 (front views only)
  if (cs > -0.1) {
    const zF = 390;
    const bxL = sPt(278, 700, zF, 'leg')[0];
    const bxR = sPt(312, 700, zF, 'leg')[0];
    const x0 = Math.min(bxL, bxR), x1 = Math.max(bxL, bxR);
    const y0 = tM[1] + sw(2), y1 = bM[1] - sw(2);
    const bw = Math.max(sw(12), x1 - x0);
    const cx = (x0 + x1) * 0.5;
    bIn += path(`M${n(cx - bw * 0.5)},${n(y0)} L${n(cx + bw * 0.5)},${n(y0)} L${n(cx + bw * 0.5)},${n(y1)} L${n(cx - bw * 0.5)},${n(y1)}Z`, c.buckle, 9)
      + path(`M${n(cx - bw * 0.28)},${n(y0 + sw(6))} L${n(cx + bw * 0.28)},${n(y0 + sw(6))} L${n(cx + bw * 0.28)},${n(y1 - sw(6))} L${n(cx - bw * 0.28)},${n(y1 - sw(6))}Z`, c.beltDark, 6);
  }

  // Three belt loops matching stand-ruler.jpg (front: 228, 332, 374; back: 228, 297, 368)
  const loopXs = cs >= 0 ? [228, 332, 374] : [228, 297, 368];
  const zLoop = cs >= 0 ? 375 : -375;
  let loops = '';
  for (const lx of loopXs) {
    const p = sPt(lx, 700, zLoop, 'leg');
    if (p[0] > tL[0] + sw(8) && p[0] < tR[0] - sw(8)) {
      const hw = sw(6);
      loops += path(
        `M${n(p[0] - hw)},${n(tL[1] - sw(2))} L${n(p[0] + hw)},${n(tL[1] - sw(2))} `
        + `L${n(p[0] + hw)},${n(bL[1] + sw(3))} L${n(p[0] - hw)},${n(bL[1] + sw(3))}Z`,
        c.trouser, 9,
      );
    }
  }
  return path(beltD, c.belt, 12) + clip(c.id + 'sblt', beltD, bIn) + loops;
}
