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

function drawShoeOne(c, s) {
  const { cs, sn, turn, shoe, shoeSole, shoeHi, shoeDark, rim, rimOp, lightSide } = c;
  const isR = s === 'R';
  const ank = isR ? c.ankleR : c.ankleL;
  const back = cs < -0.15;
  const fwd = sn >= 0 ? 1 : -1;
  const t = turn * turn;
  const flipX = cs >= 0 ? 1 : -1;

  // Exact B1b shoe contours in ruler offsets relative to each ankle (R=232,1650; L=356,1660)
  // R: 105,1790 · 110,1765 · 185,1690 · 285,1700 · 283,1745 · 215,1775 · 190,1800
  // L: 312,1685 · 390,1670 · 460,1765 · 463,1795 · 380,1800 · 335,1765 · 308,1745
  const faceR = [
    [-28, 2], [-47, 40], [-122, 115], [-127, 140], [-120, 150],
    [-42, 150], [-17, 125], [51, 95], [53, 50], [45, 2],
  ];
  const faceL = [
    [-42, -5], [-44, 25], [-48, 85], [-21, 105], [24, 140],
    [107, 135], [104, 105], [34, 10], [36, -10],
  ];
  const backPts = [
    [-46, 0], [-52, 65], [-54, 125], [-38, 145], [0, 148],
    [38, 145], [54, 125], [52, 65], [46, 0],
  ];
  const sidePts = [
    [-42, 0], [-54, 58], [-58, 124], [-48, 144], [6, 136],
    [76, 148], [148, 142], [146, 112], [68, 46], [42, 0],
  ];

  const baseFace = back ? backPts : (isR ? faceR : faceL);
  const fPts = baseFace.map(([dx, dy]) => [dx * flipX, dy]);
  const sPts = sidePts.map(([dx, dy]) => [dx * fwd, dy]);
  const blended = fPts.map(([fx, fy], i) => {
    const j = Math.round((i / (fPts.length - 1)) * (sPts.length - 1));
    return [ank[0] + sw(mix(fx, sPts[j][0], t)), ank[1] + sw(mix(fy, sPts[j][1], t))];
  });

  const dShoe = spline(blended, true, 0.52);
  const dirToe = back ? fwd : mix((isR ? -1 : 1) * flipX, fwd, t);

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

  if (!back) {
    // Classic Oxford eyestay seam, 4 crisp laces, curved toe-cap seam & bright specular light on cap
    const lx0 = ank[0] + dirToe * sw(mix(isR ? 26 : 24, 34, t));
    const lx1 = ank[0] + dirToe * sw(mix(isR ? 64 : 62, 78, t));
    inner += path(`M${n(lx0 - dirToe * sw(14))},${n(ank[1] + sw(26))} Q${n(mix(lx0, lx1, 0.5) - dirToe * sw(16))},${n(ank[1] + sw(62))} ${n(lx1 - dirToe * sw(8))},${n(ank[1] + sw(94))}`, 'none', 7, ink, 0.75)
      + path(`M${n(lx0 + dirToe * sw(14))},${n(ank[1] + sw(26))} Q${n(mix(lx0, lx1, 0.5) + dirToe * sw(16))},${n(ank[1] + sw(62))} ${n(lx1 + dirToe * sw(10))},${n(ank[1] + sw(94))}`, 'none', 7, ink, 0.75);
    for (let i = 0; i < 4; i++) {
      const f = i / 3;
      const lx = mix(lx0, lx1, f);
      const ly = ank[1] + sw(mix(32, 82, f));
      inner += path(`M${n(lx - sw(15))},${n(ly - sw(3))} Q${n(lx)},${n(ly + sw(5))} ${n(lx + sw(15))},${n(ly - sw(2))}`, 'none', 9, ink, 0.92);
    }
    const capX = ank[0] + dirToe * sw(mix(isR ? 80 : 76, 106, t));
    const capY = ank[1] + sw(104);
    inner += path(`M${n(capX - dirToe * sw(26))},${n(capY - sw(8))} Q${n(capX)},${n(capY - sw(18))} ${n(capX + dirToe * sw(28))},${n(capY + sw(16))}`, 'none', 9, ink, 0.85)
      + blade([
        [capX - dirToe * sw(14), capY + sw(8)],
        [capX + dirToe * sw(14), capY + sw(6)],
        [capX + dirToe * sw(36), capY + sw(14)],
      ], sw(16), shoeHi, 0.92);
  } else {
    // Back heel counter seam
    inner += path(`M${n(ank[0])},${n(ank[1] + sw(10))} L${n(ank[0])},${n(ank[1] + sw(122))}`, 'none', 8, ink, 0.72)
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

  // Pure side profile (|cs| < 0.25): far leg behind + ONE seamless near-leg-with-waist in front (still zero hip block!)
  if (Math.abs(cs) < 0.25) {
    const fwd = sn >= 0 ? 1 : -1;
    const nearIsR = sn >= 0;
    const drawProfLeg = (isNear, legFill, tag) => {
      const zOff = (isNear ? (nearIsR ? 1 : -1) : (nearIsR ? -1 : 1)) * 55 * fwd;
      const topFront = isNear ? [fwd * sw(60), sw(18)] : [fwd * sw(40) + zOff, sw(210)];
      const topBack = isNear ? [-fwd * sw(60), sw(18)] : [-fwd * sw(46) + zOff, sw(210)];
      const frontEdge = [
        topFront,
        [fwd * sw(66) + zOff * 0.4, sw(240)],
        [fwd * sw(58) + zOff * 0.8, sw(585)],
        [fwd * sw(46) + zOff * 0.7, sw(790)],
        [fwd * sw(40) + zOff * 0.5, sw(955)],
      ];
      const backEdge = [
        [-fwd * sw(40) + zOff * 0.5, sw(955)],
        [-fwd * sw(52) + zOff * 0.65, sw(790)],
        [-fwd * sw(50) + zOff * 0.8, sw(585)],
        [-fwd * sw(68) + zOff * 0.35, sw(240)],
        topBack,
      ];
      const dLeg = joinCurves([
        [topBack, topFront],
        frontEdge,
        [frontEdge[4], [zOff * 0.5, sw(965)], backEdge[0]],
        backEdge,
      ], true, 0.74);

      let inner = blade([backEdge[4], backEdge[3], backEdge[2], backEdge[1]], sw(28), deep, 0.82)
        // Knee-back hollow creases & ankle break folds
        + blade([[-fwd * sw(44) + zOff * 0.8, sw(560)], [zOff * 0.8, sw(595)], [-fwd * sw(40) + zOff * 0.8, sw(630)]], sw(16), deep, 0.85)
        + blade([[fwd * sw(34) + zOff * 0.5, sw(890)], [-fwd * sw(24) + zOff * 0.5, sw(935)]], sw(14), deep, 0.85)
        + blade([[-fwd * sw(30) + zOff * 0.5, sw(915)], [fwd * sw(26) + zOff * 0.5, sw(945)]], sw(12), deep, 0.78)
        + blade([[fwd * sw(40) + zOff * 0.6, sw(180)], [fwd * sw(36) + zOff * 0.75, sw(585)], [fwd * sw(28) + zOff * 0.55, sw(930)]], sw(18), lit, suit ? 0.65 : 0.42);
      if (isNear && c.info.R.inPocket && nearIsR) {
        inner += path(spline([[fwd * sw(20), sw(24)], [fwd * sw(34), sw(105)], [fwd * sw(26), sw(165)]], false), 'none', 11, ink);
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
    // Two natural short folds at the crotch (asymmetric weight-bearing tension)
    inner += blade([fp(293, 920), fp(266, 945), fp(244, 982)], sw(13), deep, 0.85)
      + blade([fp(296, 916), fp(328, 902), fp(354, 916)], sw(13), deep, 0.85);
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

  // Two folds at each knee + two folds above each shoe (front & back!)
  inner += blade([fp(162, 1252), fp(206, 1272), fp(248, 1264)], sw(15), deep, 0.86)
    + blade([fp(166, 1306), fp(218, 1300), fp(266, 1312)], sw(14), deep, 0.82)
    + blade([fp(322, 1250), fp(366, 1270), fp(410, 1262)], sw(15), deep, 0.86)
    + blade([fp(322, 1304), fp(374, 1296), fp(418, 1308)], sw(14), deep, 0.82)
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
  const [tL, tR] = sSlice(192, 402, 682, sw(50), 0, 'leg');
  const [bL, bR] = sSlice(192, 402, 718, sw(50), 0, 'leg');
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
