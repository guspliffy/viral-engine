import { ink, n, spline, mix, path, oval, clip } from '../legend-gr-nell/ink.mjs';
import { add, sub, len, sides, sw } from './jack-rig.mjs';
import { blade, joinCurves, mid } from './jack-pal.mjs';
import {
  sleeveGeometry, shirtRoll, suitWhiteCuff, pocketForearm, hangingLeftArm, manualLowerArm,
} from './jack-arms.mjs';
import { drawStandShoes, drawStandTrousers, drawStandBelt } from './jack-stand-legs.mjs';

function isCrossing(c, b) {
  const facing = c.cs >= 0 ? 1 : -1;
  const sd = b.d * facing;
  return sd * (b.E[0] - b.S[0]) < -sw(26) || (b.manual && sd * (b.W[0] - b.S[0]) < -sw(50));
}

function standNeckAndCollar(c) {
  const { cs, sn, turn, wear, lightSide, rim, rimOp, sPt, sSlice } = c;
  const suit = wear === 'suit';
  const openSuit = suit && !c.tieOn;
  const neck = c.at.neck; // chin bottom at y=248

  // Collar back behind head/neck (short neck: collar top y=268, chin-to-collar <= 0.21k)
  const [cbL, cbR] = sSlice(244, 366, 294, sw(44), 0, 'collar');
  const cbMid = sPt(298, 268, -220, 'collar');
  const backD = spline([cbL, [cbL[0] + sw(8), cbMid[1] + sw(4)], cbMid, [cbR[0] - sw(8), cbMid[1] + sw(4)], cbR, [cbMid[0], cbL[1] + sw(16)]], true, 0.65);
  const back = path(backD, suit ? c.suitDeep : c.shirtShade, 11);

  // Short slim neck: Point 0c — never drops a triangle of skin below collar from side or behind!
  const sideProf = Math.abs(cs) <= 0.28;
  const backView = cs < -0.28;
  const [nkTL, nkTR] = sSlice(258, 336, 224, sw(34), 20, 'collar');
  const [nkBL, nkBR] = sSlice(254, 342, sideProf || backView ? 290 : 314, sw(38), 10, 'collar');
  const nkBot = sPt(298, sideProf || backView ? 296 : (cs < 0.72 ? 326 : 346), sideProf || backView ? 0 : 220, 'collar');
  const nkD = joinCurves([[nkTL, nkTR], [nkTR, nkBR], [nkBR, nkBot, nkBL], [nkBL, nkTL]], true, 0.7);
  let nkIn = path(spline([[nkTL[0] - sw(6), nkTL[1]], [nkTR[0] + sw(6), nkTR[1]], [nkTR[0] + sw(4), neck[1] + sw(16)], [neck[0], neck[1] + sw(28)], [nkTL[0] - sw(4), neck[1] + sw(16)]], true, 0.6), c.skinShade, 0, ink, 0.88)
    + blade([sPt(274, 260, 140, 'collar'), sPt(295, 294, 180, 'collar')], sw(12), c.skinShade, 0.65);
  if (rimOp > 0.02) { const rx = lightSide > 0 ? nkTR : nkTL, rb = lightSide > 0 ? nkBR : nkBL; nkIn += blade([[rx[0] - lightSide * sw(4), rx[1] + sw(8)], [rb[0] - lightSide * sw(4), rb[1]]], sw(10), rim, 0.8 * rimOp); }
  let s = path(nkD, c.skin, 12) + clip(c.id + 'snk', nkD, nkIn);

  if (sideProf) {
    const fwd = sn >= 0 ? 1 : -1, fy = (py) => sPt(298, py, 0, 'collar')[1];
    const bandPts = [[-fwd * 142, fy(272)], [fwd * 185, fy(292)], [fwd * 238, fy(318)], [-fwd * 150, fy(304)]];
    const leafPts = [[-fwd * 144, fy(276)], [fwd * 85, fy(296)], [fwd * 255, fy(344)], [fwd * 142, fy(326)], [-fwd * 154, fy(312)]];
    const leafCol = suit && !openSuit ? c.suit : c.shirt, leafSh = suit && !openSuit ? c.suitDeep : c.shirtShade;
    s += path(spline(bandPts, true, 0.5), suit ? c.shirt : c.shirtShade, 10) + path(spline(leafPts, true, 0.48), leafCol, 12) + blade([leafPts[4], leafPts[3], leafPts[2]], sw(10), leafSh, 0.82);
  } else if (!backView) {
    const cp = (px, py, z = 290) => sPt(px, py, z, 'collar');
    if (openSuit) s += path(spline([cp(264, 274, 250), cp(298, 356, 280), cp(332, 274, 250)], true, 0.45), c.skin, 0) + blade([cp(268, 284, 255), cp(286, 330, 270), cp(298, 354, 280)], sw(10), c.skinShade, 0.65);
    const wL = openSuit ? [cp(250, 265, 220), cp(274, 304, 290), cp(254, 344, 310), cp(238, 302, 240)] : [cp(252, 272, 240), cp(290, 326, 320), cp(250, 352, 310), cp(236, 302, 240)];
    const wR = openSuit ? [cp(350, 265, 220), cp(324, 304, 290), cp(344, 342, 310), cp(360, 302, 240)] : [cp(348, 272, 240), cp(310, 326, 320), cp(348, 350, 310), cp(364, 300, 240)];
    s += path(spline(wL, true, 0.4), c.shirt, 12) + blade([wL[1], wL[2]], sw(9), c.shirtShade, 0.72) + path(spline(wR, true, 0.4), c.shirt, 12) + blade([wR[1], wR[2]], sw(9), c.shirtShade, 0.72);
  } else {
    const [tL, tR] = sSlice(244, 356, 266, sw(44), -8, 'collar'), [bL, bR] = sSlice(232, 368, 318, sw(50), -10, 'collar');
    const tM = sPt(298, 264, -260, 'collar'), bM = sPt(298, 320, -280, 'collar');
    const colD = joinCurves([[tL, tM, tR], [tR, bR], [bR, bM, bL], [bL, tL]], true, 0.6);
    if (suit) {
      const [sTL, sTR] = sSlice(250, 350, 256, sw(40), -6, 'collar'), sTM = sPt(298, 254, -250, 'collar');
      s += path(joinCurves([[sTL, sTM, sTR], [sTR, tR], [tR, tM, tL], [tL, sTL]], true, 0.6), c.shirt, 8);
    }
    s += path(colD, suit ? c.suit : c.shirt, 11) + blade([bL, bM, bR], sw(10), suit ? c.suitDeep : c.shirtShade, 0.85);
  }
  return { back, front: s };
}

// Unified SHIRT torso + attached sleeves in ONE continuous outline (NO puff cap!)
function standShirtUnified(c, mergeL, mergeR, geomL, geomR) {
  const { cs, sn, turn, lightSide, rim, rimOp, sPt, sSlice, tieOn } = c;
  // Point 0d: Side view (90, -90): chest .62 k deep with curve, belly flatter, small of back hollow
  if (Math.abs(cs) < 0.25) {
    const fwd = sn >= 0 ? 1 : -1;
    const py = (y, z = 'torso') => sPt(298, y, 0, z)[1];
    const frontPts = [[fwd * 225, py(310, 'collar')], [fwd * 345, py(385)], [fwd * 368, py(450)], [fwd * 336, py(515)], [fwd * 284, py(585)], [fwd * 282, py(650)], [fwd * 272, py(682)]];
    const backPts = [[-fwd * 205, py(682)], [-fwd * 176, py(590)], [-fwd * 242, py(485)], [-fwd * 252, py(385)], [-fwd * 148, py(292, 'collar')]];
    const dSide = joinCurves([[backPts[4], frontPts[0]], frontPts, [frontPts[6], [fwd * 30, py(688)], backPts[0]], backPts], true, 0.72);
    let sIn = blade([backPts[3], backPts[2], backPts[1], backPts[0]], sw(28), c.shirtShade, 0.72)
      + blade([frontPts[6], [fwd * 40, py(668)], backPts[0]], sw(22), c.shirtShade, 0.78)
      + blade([[fwd * 45, py(430)], [-fwd * 45, py(525)], [-fwd * 135, py(588)]], sw(14), c.shirtShade, 0.72)
      + blade([[fwd * 240, py(560)], [fwd * 110, py(615)], [fwd * 20, py(668)]], sw(14), c.shirtShade, 0.68);
    if (rimOp > 0.02) sIn += blade(lightSide === fwd ? frontPts.slice(1, 6) : backPts.slice(1, 4), sw(16), rim, 0.78 * rimOp);
    return path(dSide, c.shirt, 13) + clip(c.id + 'ushs', dSide, sIn);
  }
  const back = cs < -0.18;

  // Collar base corners & torso flank points (exact B1b at yaw=0; fuller profile chest/waist depth)
  const [colL, colR] = sSlice(245, 370, 296, sw(50), 0, 'collar');
  const colMid = sPt(305, 312, back ? -240 : 240, 'collar');
  const [shL, shR] = sSlice(160, 470, 340, sw(66), 10, 'torso');
  const [pitL, pitR] = sSlice(170, 435, 395, sw(76), 24, 'torso');
  const [ribL, ribR] = sSlice(176, 425, 500, sw(72), 20, 'torso');
  const [lowL, lowR] = sSlice(185, 425, 600, sw(64), 12, 'torso');
  const [blL, blR] = sSlice(180, 420, 650, sw(62), 10, 'torso');
  const [hmL, hmR] = sSlice(192, 400, 680, sw(58), 8, 'torso');
  const hmMid = sPt(297, 684, back ? -280 : 280, 'torso');

  // Check if each merged sleeve hangs flush against torso or opens an armpit V-space when reaching
  const openR = mergeR && (geomR.inner[geomR.inner.length - 1][0] - lowR[0] > sw(16) || geomR.inner[geomR.inner.length - 1][1] < pitR[1] + sw(40));
  const openL = mergeL && (lowL[0] - geomL.inner[geomL.inner.length - 1][0] > sw(16) || geomL.inner[geomL.inner.length - 1][1] < pitL[1] + sw(40));

  const segs = [[colL, colMid, colR]];
  if (mergeR) {
    segs.push([colR, ...geomR.outer], [geomR.outer[geomR.outer.length - 1], geomR.inner[geomR.inner.length - 1]]);
    if (openR) segs.push([...geomR.inner.slice().reverse(), pitR], [pitR, ribR, lowR, blR, hmR]);
    else segs.push([geomR.inner[geomR.inner.length - 1], blR, hmR]);
  } else segs.push([colR, shR, pitR, ribR, lowR, blR, hmR]);
  segs.push([hmR, hmMid, hmL]);
  if (mergeL) {
    if (openL) segs.push([hmL, blL, lowL, ribL, pitL], [pitL, ...geomL.inner]);
    else segs.push([hmL, blL, geomL.inner[geomL.inner.length - 1]]);
    segs.push([geomL.inner[geomL.inner.length - 1], geomL.outer[geomL.outer.length - 1]], [...geomL.outer.slice().reverse(), colL]);
  } else segs.push([hmL, blL, lowL, ribL, pitL, shL, colL]);

  const dShirt = joinCurves(segs, true, 0.74);
  const fp = (px, py) => sPt(px, py, (back ? -1 : 1) * 260, 'torso');
  let inner = '';

  // Soft shaded flank plane on picture-left chest + bloused waist tuck shadow
  inner += blade([pitL, ribL, blL, hmL], sw(32), c.shirtShade, 0.65)
    + blade([pitR, ribR, blR, hmR], sw(24), c.shirtShade, 0.45)
    + blade([blL, [hmMid[0], hmMid[1] - sw(12)], blR], sw(24), c.shirtShade, 0.76);

  // Armpit, chest & waist drape folds (closed tapering shapes matching stand-ruler.jpg richness)
  if (!back) {
    inner += blade([pitL, fp(212, 438), fp(254, 464)], sw(15), c.shirtShade, 0.88)
      + blade([pitL, fp(202, 498), fp(232, 560)], sw(14), c.shirtShade, 0.82)
      + blade([fp(216, 520), fp(228, 600), fp(210, 668)], sw(15), c.shirtShade, 0.72)
      + blade([fp(190, 624), fp(238, 652), fp(282, 676)], sw(17), c.shirtShade, 0.88)
      + blade([pitR, fp(388, 444), fp(348, 468)], sw(15), c.shirtShade, 0.88)
      + blade([pitR, fp(398, 500), fp(368, 562)], sw(14), c.shirtShade, 0.82)
      + blade([fp(386, 525), fp(374, 605), fp(390, 670)], sw(15), c.shirtShade, 0.72)
      + blade([fp(412, 624), fp(366, 652), fp(320, 676)], sw(17), c.shirtShade, 0.88);
    // Center placket seam (+ subtle buttons when tie is off)
    if (cs > -0.15) {
      inner += path(spline([fp(297, 352), fp(296, 515), fp(295, 678)], false, 0.7), 'none', 6, c.shirtShade, 0.8);
      if (!tieOn) {
        for (const by of [410, 485, 560, 632]) inner += oval(...fp(297, by), sw(5), sw(5), c.shirtShade);
      }
    }
  } else {
    // Tailored back: curved shoulder yoke seam, two soft vertical back pleats, spine hollow
    inner += path(spline([sPt(175, 382, -220), sPt(298, 396, -280), sPt(422, 382, -220)], false, 0.7), 'none', 8, c.shirtShade, 0.9)
      + blade([sPt(236, 396, -260), sPt(228, 535, -260), sPt(244, 672, -250)], sw(14), c.shirtShade, 0.78)
      + blade([sPt(360, 396, -260), sPt(368, 535, -260), sPt(352, 672, -250)], sw(14), c.shirtShade, 0.78)
      + blade([sPt(298, 405, -280), sPt(298, 545, -280), sPt(298, 674, -270)], sw(18), c.shirtShade, 0.55);
  }

  // Sleeve internal folds (flowing sleeve drapes + gather above roll) & crisp inner sleeve crease lines
  for (const [merged, open, gm] of [[mergeL, openL, geomL], [mergeR, openR, geomR]]) {
    if (!merged) continue;
    const midIn = gm.inner[Math.floor(gm.inner.length / 2)];
    const midOut = gm.outer[Math.floor(gm.outer.length / 2)];
    const shMid = mid(gm.outer[1], gm.inner[0]);
    const lowMid = mid(gm.outer[gm.outer.length - 1], gm.inner[gm.inner.length - 1]);
    inner += blade([gm.inner[0], midIn, gm.inner[gm.inner.length - 1]], sw(22), c.shirtShade, 0.86)
      + blade([shMid, mid(midOut, midIn), lowMid], sw(14), c.shirtShade, 0.72)
      + blade([gm.inner[gm.inner.length - 1], add(lowMid, [0, -sw(18)]), gm.outer[gm.outer.length - 1]], sw(18), c.shirtShade, 0.85)
      + blade([gm.outer[1], midOut, gm.outer[gm.outer.length - 1]], sw(14), c.shirtHi, 0.55);
    if (!open) {
      inner += path(spline(gm.inner, false, 0.72), 'none', 12, ink);
    }
    if (rimOp > 0.02) {
      inner += blade(gm.outer.slice(1), sw(16), rim, 0.82 * rimOp);
    }
  }
  if (rimOp > 0.02) {
    const rx = lightSide > 0 ? [shR, pitR, ribR, blR] : [shL, pitL, ribL, blL];
    inner += blade(rx.map(([x, y]) => [x - lightSide * sw(5), y]), sw(16), rim, 0.75 * rimOp);
  }

  return path(dShirt, c.shirt, 13) + clip(c.id + 'ush', dShirt, inner);
}

// Unified SUIT JACKET + attached sleeves in ONE continuous outline (EXACT B1b points & cloth #2a2226!)
function standSuitUnified(c, mergeL, mergeR, geomL, geomR) {
  const { cs, sn, turn, sPt, sSlice } = c;
  // Point 0d: Sculpted side profile suit jacket (.62 k+ chest, hollow back, hem over seat)
  if (Math.abs(cs) < 0.25) {
    const fwd = sn >= 0 ? 1 : -1;
    const py = (y, z = 'torso') => sPt(298, y, 0, z)[1];
    const frontPts = [[fwd * 238, py(300, 'collar')], [fwd * 356, py(388)], [fwd * 374, py(455)], [fwd * 345, py(530)], [fwd * 308, py(615)], [fwd * 304, py(750)], [fwd * 292, py(886)]];
    const backPts = [[-fwd * 316, py(888)], [-fwd * 305, py(760)], [-fwd * 202, py(592)], [-fwd * 268, py(485)], [-fwd * 282, py(385)], [-fwd * 172, py(285, 'collar')]];
    const dSide = joinCurves([[backPts[5], frontPts[0]], frontPts, [frontPts[6], [0, py(896)], backPts[0]], backPts], true, 0.72);
    const sIn = blade([backPts[4], backPts[3], backPts[2], backPts[1]], sw(28), c.suitDeep, 0.9)
      + blade([frontPts[1], frontPts[2], frontPts[3]], sw(22), c.suitHi, 0.62)
      + path(spline([[fwd * 238, py(300, 'collar')], [fwd * 276, py(368)], [fwd * 252, py(385)], [fwd * 295, py(430)], [fwd * 305, py(575)]], false, 0.45), 'none', 10, ink)
      + path(spline([[fwd * 40, py(706)], [fwd * 195, py(712)], [fwd * 192, py(736)], [fwd * 36, py(730)]], true, 0.25), c.suit, 9);
    return path(dSide, c.suit, 13) + clip(c.id + 'usjs', dSide, sIn);
  }
  const back = cs < -0.18;

  // Exact B1b suit silhouette anchors (fuller profile depth at ±90°)
  const [colL, colR] = sSlice(250, 350, 265, sw(48), 0, 'collar');
  const [shTopL, shTopR] = sSlice(215, 385, 300, sw(60), 0, 'torso');
  const [shOutL, shOutR] = sSlice(125, 490, 342, sw(72), 8, 'torso');
  const [pitL, pitR] = sSlice(165, 445, 418, sw(80), 20, 'torso');
  const [waistL, waistR] = sSlice(178, 434, 620, sw(72), 10, 'torso');
  const [hemL, hemR] = sSlice(165, 435, 745, sw(74), 6, 'torso');

  // Exact B1b front jacket edge: 285,620 · 290,780 · 215,832 · 165,745 and 290,780 · 330,890 · 400,910 · 435,890
  const fp = (px, py) => sPt(px, py, 320, 'torso');
  const edgeMid = fp(290, 780);
  const hemEdgeL = [fp(215, 832), hemL];
  const hemEdgeR = [sPt(435, 890, 40, 'torso'), fp(400, 910), fp(330, 890), edgeMid];

  // Back jacket hem (smooth straight tailored hem covering hips to y=895)
  const [bkHemL, bkHemR] = sSlice(168, 435, 888, sw(68), -10, 'torso');
  const bkHemMid = sPt(298, 902, -300, 'torso');

  const openR = mergeR && (geomR.inner[2][0] - waistR[0] > sw(16) || geomR.inner[geomR.inner.length - 1][1] < pitR[1] + sw(45));
  const openL = mergeL && (waistL[0] - geomL.inner[2][0] > sw(16) || geomL.inner[geomL.inner.length - 1][1] < pitL[1] + sw(45));

  const segs = [[colL, sPt(298, 285, back ? -240 : 200, 'collar'), colR]];

  if (mergeR) {
    segs.push([colR, shTopR, ...geomR.outer], [geomR.outer[geomR.outer.length - 1], geomR.inner[geomR.inner.length - 1]]);
    if (openR) segs.push([...geomR.inner.slice().reverse(), pitR], [pitR, waistR, back ? bkHemR : hemEdgeR[0]]);
    else segs.push([geomR.inner[geomR.inner.length - 1], back ? bkHemR : hemEdgeR[0]]);
  } else segs.push([colR, shTopR, shOutR, pitR, waistR, back ? bkHemR : hemEdgeR[0]]);
  if (!back && cs > 0.15) segs.push(hemEdgeR, [edgeMid, ...hemEdgeL]);
  else segs.push([bkHemR, bkHemMid, bkHemL]);
  if (mergeL) {
    if (openL) segs.push([back ? bkHemL : hemL, waistL, pitL], [pitL, ...geomL.inner]);
    else segs.push([back ? bkHemL : hemL, geomL.inner[geomL.inner.length - 1]]);
    segs.push([geomL.inner[geomL.inner.length - 1], geomL.outer[geomL.outer.length - 1]], [...geomL.outer.slice().reverse(), shTopL, colL]);
  } else segs.push([back ? bkHemL : hemL, waistL, pitL, shOutL, shTopL, colL]);

  const dSuit = joinCurves(segs, true, 0.72);
  let inner = '';

  // Subtle sculpted side-body folds (#17121a) and lit chest planes (#3d3238) — NO shine along sleeves!
  inner += blade([pitL, waistL, back ? bkHemL : hemL], sw(24), c.suitDeep, 0.92)
    + blade([pitR, waistR, back ? bkHemR : hemEdgeR[0]], sw(24), c.suitDeep, 0.92);

  if (!back) {
    const sp = Math.max(0.28, cs);
    const pt = (px, py) => sPt(cs > 0.28 ? px : 297 + (px - 297) * 0.28, py, 330, 'torso');
    const vApex = pt(283, 560);

    const shirtV = joinCurves([[pt(250, 265), pt(350, 265)], [pt(350, 265), pt(322, 420), vApex], [vApex, pt(268, 420), pt(250, 265)]], true, 0.55);
    inner += path(shirtV, c.shirt, 9)
      + path(spline([pt(296, 352), pt(295, 455), pt(288, 552)], false, 0.6), 'none', 6, c.shirtShade, 0.85)
      + oval(...pt(298, 392), sw(4.5) * sp, sw(4.5), c.shirtShade)
      + oval(...pt(294, 462), sw(4.5) * sp, sw(4.5), c.shirtShade)
      + blade([pt(254, 290), pt(266, 425), vApex], sw(10), c.shirtShade, 0.65);

    const lapL = joinCurves([[pt(250, 265), pt(204, 332)], [pt(204, 332), pt(218, 352), pt(185, 370)], [pt(185, 370), pt(232, 470), vApex], [vApex, pt(265, 420), pt(250, 265)]], true, 0.45);
    const lapR = joinCurves([[pt(350, 265), pt(394, 332)], [pt(394, 332), pt(380, 352), pt(412, 370)], [pt(412, 370), pt(354, 470), vApex], [vApex, pt(324, 420), pt(350, 265)]], true, 0.45);
    inner += blade([pt(185, 374), pt(232, 475), vApex], sw(16), c.suitDeep, 0.9)
      + blade([pt(412, 374), pt(354, 475), vApex], sw(16), c.suitDeep, 0.9)
      + path(lapL, c.suit, 11) + blade([pt(242, 300), pt(214, 385), pt(268, 520)], sw(14), c.suitHi, 0.85)
      + path(lapR, c.suit, 11) + blade([pt(356, 300), pt(386, 385), pt(314, 520)], sw(14), c.suitHi, 0.85);

    // Subtle chest lit planes (#3d3238) + natural horizontal-diagonal button pull creases (#17121a)
    const btn = pt(297, 615);
    inner += blade([pt(164, 405), pt(204, 515), pt(238, 595)], sw(22), c.suitHi, 0.72)
      + blade([pt(424, 405), pt(396, 520), pt(364, 600)], sw(22), c.suitHi, 0.72)
      + blade([btn, pt(244, 616), pt(194, 626)], sw(11), c.suitDeep, 0.9)
      + blade([btn, pt(354, 612), pt(414, 604)], sw(11), c.suitDeep, 0.9)
      + blade([pt(286, 650), pt(236, 682), pt(186, 692)], sw(10), c.suitDeep, 0.82);

    // Front overlap seam from lapel V past button (297,615) down to split (290,780)
    inner += path(spline([vApex, pt(288, 618), pt(290, 780)], false, 0.5), 'none', 11, ink)
      + oval(btn[0], btn[1], sw(10) * sp, sw(10), ink)
      + oval(btn[0] - sw(2), btn[1] - sw(2), sw(4) * sp, sw(4), c.suitHi);

    // Exact B1b pocket flaps: left 168,680..225,720 & right 352,705..435,750 + breast welt
    const flL = [pt(168, 680), pt(226, 694), pt(222, 720), pt(164, 706)];
    const flR = [pt(352, 705), pt(435, 704), pt(434, 748), pt(354, 750)];
    inner += blade([flL[3], flL[2]], sw(14), c.suitDeep, 0.95)
      + path(spline(flL, true, 0.25), c.suit, 10)
      + blade([flR[3], flR[2]], sw(14), c.suitDeep, 0.95)
      + path(spline(flR, true, 0.25), c.suit, 10)
      + path(spline([pt(356, 468), pt(416, 462)], false, 0.5), 'none', 10, ink);
  } else {
    // Tailored suit back: center seam, rear vent, waist-shaping princess seams
    const bp = (px, py) => sPt(px, py, -310, 'torso');
    inner += path(spline([bp(297, 305), bp(297, 720)], false, 0.5), 'none', 9, ink, 0.88)
      + path(spline([bp(297, 720), bp(304, 898)], false, 0.5), 'none', 11, ink)
      + path(spline([bp(210, 390), bp(224, 620), bp(214, 886)], false, 0.6), 'none', 7, c.suitDeep, 0.9)
      + path(spline([bp(384, 390), bp(372, 620), bp(382, 886)], false, 0.6), 'none', 7, c.suitDeep, 0.9)
      + blade([bp(202, 415), bp(242, 515), bp(252, 600)], sw(22), c.suitHi, 0.6)
      + blade([bp(392, 415), bp(352, 515), bp(342, 600)], sw(22), c.suitHi, 0.6);
  }

  // Sleeve internal shading & crisp bent-elbow compression creases (#17121a, NO shine along sleeves!)
  for (const [merged, open, gm] of [[mergeL, openL, geomL], [mergeR, openR, geomR]]) {
    if (!merged) continue;
    const m2 = mid(gm.inner[2], gm.outer[2]);
    const m3 = mid(gm.inner[3], gm.outer[3]);
    inner += blade([gm.inner[0], gm.inner[2], gm.inner[gm.inner.length - 1]], sw(18), c.suitDeep, 0.9)
      + blade([gm.inner[2], m2, add(gm.outer[2], [0, -sw(16)])], sw(14), c.suitDeep, 0.92)
      + blade([gm.inner[3], m3, gm.outer[3]], sw(13), c.suitDeep, 0.88)
      + blade([gm.outer[1], mid(gm.outer[1], gm.outer[2]), gm.outer[3]], sw(16), c.suitHi, 0.55);
    if (!open) {
      inner += path(spline(gm.inner, false, 0.72), 'none', 12, ink);
    }
  }

  return path(dSuit, c.suit, 13) + clip(c.id + 'usj', dSuit, inner);
}

// Pure side-profile near arm (yaw 90 / -90): stays strictly inside back outline,
// zero sleeve behind the back; between cuff and belt only clean shirt.
function sideProfileNearArm(c, a) {
  const fwd = c.sn >= 0 ? 1 : -1;
  const py = (y) => c.sPt(298, y, 0, 'torso')[1];
  const suit = c.wear === 'suit';
  const fill = suit ? c.suit : c.shirt;
  const shade = suit ? c.suitDeep : c.shirtShade;
  const hi = suit ? c.suitHi : c.shirtHi;

  if (suit) {
    const wristY = a.inPocket ? py(810) : py(862);
    const wristX = a.inPocket ? fwd * 95 : fwd * 18;
    const backPts = [[-fwd * 112, py(362)], [-fwd * 142, py(480)], [-fwd * 135, py(600)], [-fwd * 72 + wristX * 0.6, wristY]];
    const frontPts = [[fwd * 124, py(362)], [fwd * 146, py(480)], [fwd * 142, py(600)], [fwd * 86 + wristX * 0.6, wristY]];
    const slD = joinCurves([[backPts[0], [fwd * 6, py(332)], frontPts[0]], frontPts, [frontPts[3], backPts[3]], backPts.slice().reverse()], true, 0.72);
    const slIn = blade(backPts, sw(20), shade, 0.9)
      + blade([backPts[1], [fwd * 10, py(585)], frontPts[2]], sw(14), shade, 0.85)
      + blade(frontPts.slice(0, 3), sw(14), hi, 0.55);
    const upper = path(slD, fill, 0) + clip(c.id + 'sps' + a.s, slD, slIn)
      + path(spline(backPts, false, 0.72), 'none', 13, ink)
      + path(spline(frontPts, false, 0.72), 'none', 13, ink)
      + path(spline([frontPts[3], backPts[3]], false, 0.5), 'none', 12, ink);
    const cH = sw(20);
    const cuffD = joinCurves([
      [backPts[3], frontPts[3]],
      [frontPts[3], [frontPts[3][0], wristY + cH]],
      [[frontPts[3][0], wristY + cH], [backPts[3][0], wristY + cH]],
      [[backPts[3][0], wristY + cH], backPts[3]],
    ], true, 0.55);
    const cuff = path(cuffD, c.shirt, 11) + blade([backPts[3], [backPts[3][0], wristY + cH]], sw(8), c.shirtShade, 0.7);
    const hx = wristX;
    let hand = '';
    if (a.inPocket) {
      const hD = spline([
        [hx - fwd * 54, wristY + cH - sw(2)], [hx + fwd * 62, wristY + cH - sw(2)],
        [hx + fwd * 86, wristY + cH + sw(36)], [hx + fwd * 50, wristY + cH + sw(68)],
        [hx - fwd * 36, wristY + cH + sw(52)],
      ], true, 0.65);
      hand = path(hD, c.skin, 12);
    } else {
      const hy = wristY + cH - sw(4);
      const hD = spline([
        [hx - fwd * 58, hy], [hx + fwd * 58, hy], [hx + fwd * 86, hy + sw(55)],
        [hx + fwd * 74, hy + sw(116)], [hx + fwd * 36, hy + sw(106)], [hx + fwd * 44, hy + sw(142)],
        [hx + fwd * 10, hy + sw(152)], [hx - fwd * 32, hy + sw(140)], [hx - fwd * 56, hy + sw(95)],
      ], true, 0.68);
      const hIn = blade([[hx - fwd * 52, hy + sw(12)], [hx - fwd * 48, hy + sw(95)], [hx - fwd * 26, hy + sw(135)]], sw(14), c.skinShade, 0.7);
      const rPts = [[hx + fwd * 4, hy + sw(98)], [hx + fwd * 28, hy + sw(98)], [hx + fwd * 28, hy + sw(108)], [hx + fwd * 4, hy + sw(108)]];
      hand = path(hD, c.skin, 13) + clip(c.id + 'sph' + a.s, hD, hIn)
        + (a.s === 'L' ? path(spline(rPts, true, 0.4), c.ring, 5, '#261323') : '');
    }
    return { upper: upper + cuff, hand };
  }

  // Shirt side profile: upper sleeve stays strictly inside back (-176..-252), rolled cuff ends at py(612),
  // leaving clean shirt between cuff and belt (py(682)) on both sides of the near forearm.
  const backPts = [[-fwd * 108, py(368)], [-fwd * 136, py(468)], [-fwd * 124, py(560)]];
  const frontPts = [[fwd * 118, py(368)], [fwd * 136, py(468)], [fwd * 122, py(560)]];
  const slD = joinCurves([[backPts[0], [fwd * 6, py(340)], frontPts[0]], frontPts, [frontPts[2], backPts[2]], backPts.slice().reverse()], true, 0.72);
  let slIn = blade(backPts, sw(18), shade, 0.85)
    + blade([[fwd * 4, py(395)], [-fwd * 18, py(480)], [-fwd * 10, py(556)]], sw(14), shade, 0.7)
    + blade([backPts[2], [0, py(540)], frontPts[2]], sw(16), shade, 0.82);
  if (c.rimOp > 0.02) slIn += blade(c.lightSide === fwd ? frontPts : backPts, sw(14), c.rim, 0.78 * c.rimOp);
  const upper = path(slD, fill, 0) + clip(c.id + 'sps' + a.s, slD, slIn)
    + path(spline(backPts, false, 0.72), 'none', 13, ink)
    + path(spline(frontPts, false, 0.72), 'none', 13, ink);

  // Rolled cuff compact at elbow (y = py(548)..py(614), x = ±138 — strictly inside back -176!)
  const rollPts = [
    [-fwd * 138, py(568)], [-fwd * 126, py(548)], [0, py(544)], [fwd * 128, py(550)],
    [fwd * 136, py(578)], [fwd * 126, py(614)], [0, py(604)], [-fwd * 130, py(614)],
  ];
  const dRoll = spline(rollPts, true, 0.76);
  const midCr = [[-fwd * 132, py(584)], [0, py(574)], [fwd * 132, py(586)]];
  const rollIn = blade(midCr, sw(16), shade, 0.9)
    + blade([[-fwd * 116, py(558)], [0, py(552)], [fwd * 118, py(560)]], sw(12), hi, 0.65)
    + path(spline(midCr, false, 0.72), 'none', 7, ink, 0.78);
  const boreD = spline([[-fwd * 120, py(608)], [0, py(598)], [fwd * 120, py(608)], [fwd * 95, py(626)], [0, py(620)], [-fwd * 95, py(626)]], true, 0.65);
  const cuff = path(boreD, c.shirtDeep, 10) + path(dRoll, fill, 13) + clip(c.id + 'spr' + a.s, dRoll, rollIn);

  // Clean bare forearm emerging from inside cuff bore down past belt
  let armSvg = '';
  if (a.inPocket) {
    // Near right forearm angling smoothly from cuff bore over belt into trouser pocket slit
    const fPts = [
      [-fwd * 74, py(608)], [-fwd * 62, py(675)], [fwd * 10, py(745)], [fwd * 78, py(806)],
      [fwd * 148, py(792)], [fwd * 126, py(736)], [fwd * 86, py(672)], [fwd * 76, py(608)],
    ];
    const dF = spline(fPts, true, 0.72);
    const fIn = blade([[-fwd * 68, py(616)], [-fwd * 54, py(678)], [fwd * 18, py(742)]], sw(14), c.skinShade, 0.7)
      + blade([[-fwd * 72, py(612)], [0, py(620)], [fwd * 74, py(612)]], sw(14), c.skinShade, 0.65);
    // Trouser pocket lip cleanly overlapping hand entry below belt
    const pkLip = path(spline([[fwd * 74, py(748)], [fwd * 158, py(764)], [fwd * 164, py(835)], [fwd * 58, py(822)]], true, 0.55), c.trouser, 0)
      + path(spline([[fwd * 76, py(746)], [fwd * 156, py(766)], [fwd * 122, py(830)]], false, 0.6), 'none', 12, ink);
    armSvg = path(dF, c.skin, 13) + clip(c.id + 'spf' + a.s, dF, fIn) + pkLip;
  } else {
    // Near left forearm & relaxed hand hanging cleanly down along thigh (gold ring on ring finger!)
    const fPts = [
      [-fwd * 74, py(608)], [-fwd * 78, py(725)], [-fwd * 66, py(835)], [-fwd * 58, py(910)],
      [-fwd * 42, py(982)], [fwd * 4, py(1002)], [fwd * 42, py(988)], [fwd * 52, py(952)],
      [fwd * 78, py(956)], [fwd * 86, py(914)], [fwd * 64, py(848)], [fwd * 72, py(728)], [fwd * 74, py(608)],
    ];
    const dF = spline(fPts, true, 0.72);
    const fIn = blade([[-fwd * 70, py(618)], [-fwd * 72, py(740)], [-fwd * 58, py(895)]], sw(14), c.skinShade, 0.7)
      + blade([[-fwd * 72, py(612)], [0, py(620)], [fwd * 74, py(612)]], sw(14), c.skinShade, 0.65);
    const rPts = [[fwd * 6, py(954)], [fwd * 28, py(954)], [fwd * 28, py(964)], [fwd * 6, py(964)]];
    armSvg = path(dF, c.skin, 13) + clip(c.id + 'spl' + a.s, dF, fIn)
      + path(spline(rPts, true, 0.4), c.ring, 5, '#261323');
  }
  return { upper, hand: armSvg + cuff };
}

export function drawStand(c, armArtFn, tieArt) {
  const nc = standNeckAndCollar(c);
  const shoes = drawStandShoes(c);
  const trousers = drawStandTrousers(c);
  const belt = drawStandBelt(c);

  const leftSide = c.cs >= 0 ? 'R' : 'L';
  const rightSide = c.cs >= 0 ? 'L' : 'R';
  const armL = c.info[leftSide];
  const armR = c.info[rightSide];

  // Decide which arms merge directly into the ONE-shape torso outline vs detached (far / crossing / profile)
  const sideProf = Math.abs(c.cs) < 0.25;
  const canMerge = (a) => !a.far && c.turn < 0.62 && !isCrossing(c, a);
  const mergeL = canMerge(armL);
  const mergeR = canMerge(armR);
  const geomL = sleeveGeometry(c, armL);
  const geomR = sleeveGeometry(c, armR);

  const torso = c.wear === 'suit'
    ? standSuitUnified(c, mergeL, mergeR, geomL, geomR)
    : standShirtUnified(c, mergeL, mergeR, geomL, geomR);

  let rear = '', pocketSkin = '', nearFront = '', hands = '';
  const armOrder = c.sn > 0 ? ['L', 'R'] : sides;
  // Point 0g: Crossed arms at chest height -> R hand tucks UNDER L's upper arm; L rests OVER R
  const bothCross = armL.manual && armR.manual && isCrossing(c, armL) && isCrossing(c, armR) && Math.abs(c.cs) > 0.25;

  if (bothCross) {
    const aR = armArtFn(c, c.info.R, { openShoulder: true });
    const aL = armArtFn(c, c.info.L, { openShoulder: true });
    nearFront += aR.upper + aR.lower + aL.upper;
    hands += aL.lower;
  } else for (const s of armOrder) {
    const a = c.info[s];
    const isLeft = s === leftSide;
    const merged = isLeft ? mergeL : mergeR;
    const geom = isLeft ? geomL : geomR;

    if (sideProf && !a.manual) {
      // Point 8: in pure side view (90 / -90), far arm at rest is hidden behind torso (no sleeve behind back!);
      // near arm sits cleanly over the flank with only shirt between cuff and belt.
      if (!a.far) {
        const sp = sideProfileNearArm(c, a);
        nearFront += sp.upper + sp.hand;
      }
      continue;
    }

    if (a.far) {
      // Far arm behind torso in 3/4 or profile turn
      const art = armArtFn(c, a, { openShoulder: false });
      rear += art.upper + (a.manual ? '' : art.lower);
      if (a.manual) hands += art.lower;
    } else if (!merged) {
      // Crossing chest or near arm in side profile: open-shoulder seamless blend over torso!
      const art = armArtFn(c, a, { openShoulder: true });
      if (a.inPocket) {
        nearFront += art.upper;
        if (c.wear === 'shirt') {
          const rl = shirtRoll(c, a);
          pocketSkin += rl.back + pocketForearm(c, a);
          nearFront += rl.front;
        } else {
          pocketSkin += pocketForearm(c, a);
        }
      } else if (a.manual) {
        nearFront += art.upper;
        hands += art.lower;
      } else {
        nearFront += art.upper + art.lower;
      }
    } else if (c.wear === 'shirt') {
      // Merged shirt sleeve: add exact B1b rolled cuff + bare forearm/hand
      const rl = shirtRoll(c, a);
      if (a.inPocket) {
        pocketSkin += rl.back + pocketForearm(c, a);
        nearFront += rl.front;
      } else if (a.manual) {
        nearFront += rl.back;
        hands += manualLowerArm(c, a) + rl.front;
      } else {
        nearFront += rl.back + hangingLeftArm(c, a) + rl.front;
      }
    } else {
      // Merged suit sleeve: add 20px white shirt cuff + hand
      const cuff = suitWhiteCuff(c, a, geom);
      if (a.inPocket) {
        pocketSkin += pocketForearm(c, a);
        nearFront += cuff;
      } else if (a.manual) {
        nearFront += cuff;
        hands += manualLowerArm(c, a);
      } else {
        nearFront += hangingLeftArm(c, a) + cuff;
      }
    }
  }

  // Exact layering: pocket forearm goes BEHIND trouser pocket edge; suit jacket covers hips; shirt tucks into belt
  const mid = c.wear === 'suit'
    ? shoes + pocketSkin + trousers + torso + nc.front + tieArt + nearFront
    : shoes + torso + pocketSkin + trousers + belt + nc.front + tieArt + nearFront;

  return {
    back: nc.back,
    front: rear + mid,
    hands,
  };
}
