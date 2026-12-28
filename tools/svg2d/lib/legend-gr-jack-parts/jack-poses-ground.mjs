import { ink, spline, mix, clamp, path, clip } from '../legend-gr-nell/ink.mjs';
import { add, sub, unit, len } from './jack-rig.mjs';
import { blade, band, joinCurves, mid } from './jack-pal.mjs';
import { armOutNormal, shirtRoll, manualLowerArm, pocketForearm } from './jack-arms.mjs';
import { groundTrousersAndShoes } from './jack-poses-legs.mjs';

const bPt = (a, b, nrm, t, w) => add(add(a, sub(b, a), t), nrm, w);
const lerp2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

function slit(tip, root, w) {
  return band([tip, mid(tip, root), root], [w, w * 0.68, 0], ink, 0.96);
}

// Compute live cloth sleeve outer & inner paths wrapping around bent elbows (Point 0b: elbow is cloth!)
function groundSleeve(c, s) {
  const b = c.info[s];
  const { S, E, W, d } = b;
  const uDir = unit(sub(E, S)), vDir = unit(sub(W, E));
  const outU = armOutNormal(uDir, d), outL = armOutNormal(vDir, d);
  const wScale = mix(1, 0.92, c.poseKey.wBent || 0);
  const dotUV = uDir[0] * vDir[0] + uDir[1] * vDir[1];
  const bend = clamp(1 - dotUV);
  const rOut = 172 * wScale, rIn = 158 * wScale;

  // Cloth elbow cap curves cleanly over E and tucks >= 110 units down forearm UNDER the rolled cuff
  const cap1 = add(add(E, uDir, 45 + 65 * bend), outU, rOut * 0.88);
  const cuffOut = add(add(E, vDir, 118), outL, rOut * 0.92);
  const cuffIn = add(add(E, vDir, 106), outL, -rIn * 0.96);

  const outer = [
    bPt(S, E, outU, -0.06, rOut * 0.72),
    bPt(S, E, outU, 0.12, rOut * 0.96),
    bPt(S, E, outU, 0.52, rOut * 1.04),
    bPt(S, E, outU, 0.86, rOut * 1.02),
    cap1, cuffOut,
  ];
  const inner = [
    bPt(S, E, outU, 0.16, -rIn * 0.76),
    bPt(S, E, outU, 0.52, -rIn * 0.96),
    bPt(S, E, outU, 0.84, -rIn * 1.0),
    cuffIn,
  ];
  return { outer, inner, uDir, vDir, outU, outL, sd: d, wScale };
}

function groundNeckAndCollar(c) {
  const { neck, collarR, collarL, knot } = c.at;
  const { collarTopR: ctR, collarTopL: ctL } = c;
  const colW = len(sub(ctL, ctR));
  const colM = mid(ctR, ctL);
  const rt = unit(sub(ctL, ctR));
  const isBent = (c.poseKey.wBent || 0) > 0.45;
  // In bent (chest 38° forward), collar sits behind/above jaw; keep upward normal clean so neck points towards us
  const up = isBent ? [rt[1], -rt[0]] : unit(sub(neck, colM));
  const nH = Math.max(130, len(sub(neck, colM)));

  // Collar back behind head/neck (in bent, forms the rounded upper back collar stand — never a dark hole!)
  const cbL = add(ctR, rt, -colW * 0.08), cbR = add(ctL, rt, colW * 0.08);
  const cbTop = add(colM, up, nH * (isBent ? 0.56 : 0.34));
  const backD = spline([cbL, add(cbL, up, nH * 0.32), cbTop, add(cbR, up, nH * 0.32), cbR, add(colM, up, -70)], true, 0.62);
  const back = path(backD, isBent ? c.shirt : c.shirtShade, 12);

  // Sculpted neck rising cleanly from collar to chin (in bent, comes forward out of collar towards us — NO dark hole!)
  const nL = add(neck, rt, -colW * 0.36), nR = add(neck, rt, colW * 0.36);
  const bL = add(ctR, rt, colW * 0.06), bR = add(ctL, rt, -colW * 0.06);
  const nkD = isBent
    ? joinCurves([
      [add(nL, up, 95), add(neck, up, 120), add(nR, up, 95)],
      [add(nR, up, 95), bR],
      [bR, knot, bL],
      [bL, add(nL, up, 95)],
    ], true, 0.65)
    : joinCurves([[nL, add(neck, up, 40), nR], [nR, bR], [bR, knot, bL], [bL, nL]], true, 0.65);
  let nkIn = path(spline([
    add(nL, rt, -25), add(nR, rt, 25),
    add(nR, up, -nH * 0.38), add(neck, up, -nH * 0.52), add(nL, up, -nH * 0.38),
  ], true, 0.6), c.skinShade, 0, ink, isBent ? 0.62 : 0.88)
    + blade([add(nL, up, -nH * 0.16), mid(neck, knot), add(knot, rt, -35)], 48, c.skinShade, isBent ? 0.55 : 0.72)
    + blade([add(neck, rt, -15), add(knot, rt, 20)], 22, c.skinDeep, isBent ? 0.38 : 0.52);
  if (c.rimOp > 0.02) nkIn += blade([add(nR, rt, -18), add(bR, rt, -18)], 36, c.rim, 0.85 * c.rimOp);

  // Clean solid folded collar wings hugging the tie knot snugly (EXACT element count & clip names kept for jack-tie.mjs!)
  const kL = add(knot, rt, -52), kR = add(knot, rt, 52);
  const cOutL = add(ctR, rt, -42), cOutR = add(ctL, rt, 42);
  const wL = [ctR, kL, collarR, cOutL];
  const wR = [ctL, cOutR, collarL, kR];
  const dWL = spline(wL, true, 0.35), dWR = spline(wR, true, 0.35);
  // Subtle collar-band crease right under neck base (NEVER a dark cavity over the neck in bent!)
  const bandPts = isBent
    ? [bL, kL, knot, kR, bR, add(knot, up, 28)]
    : [ctR, ctL, kR, knot, kL];
  const bandFill = isBent ? c.skinShade : c.shirtDeep;

  let front = path(nkD, c.skin, 12) + clip(c.id + 'gnk', nkD, nkIn)
    + path(spline(bandPts, true, 0.45), bandFill, isBent ? 0 : 6, ink, isBent ? 0.45 : 1)
    + path(dWL, c.shirt, 12) + clip(c.id + 'gcL', dWL, blade([cOutL, collarR, kL], 48, c.shirtShade, 1))
    + path(dWR, c.shirt, 12) + clip(c.id + 'gcR', dWR, blade([kR, collarL], 38, c.shirtShade, 1)
      + (c.rimOp > 0.02 ? blade([ctL, cOutR, collarL], 32, c.rim, 0.9 * c.rimOp) : ''));

  return { back, front };
}

// Unified shirt torso + BOTH upper sleeves growing smoothly out of the shoulders in ONE outline
function groundTorso(c, gR, gL) {
  const { collarTopR: ctR, collarTopL: ctL, waistR: wR, waistL: wL } = c;
  const { shoulderR: sR, shoulderL: sL, knot } = c.at;
  const fill = c.wear === 'suit' ? c.suit : c.shirt;
  const tone2 = c.wear === 'suit' ? c.suitDeep : c.shirtTone2;
  const shade = c.wear === 'suit' ? c.suitDeep : c.shirtShade;
  const rt = unit(sub(sL, sR)), dn = [-rt[1], rt[0]];

  const pitR = add(lerp2(sR, wR, 0.34), rt, 95);
  const pitL = add(lerp2(sL, wL, 0.34), rt, -95);
  const blR = add(wR, rt, -45), blL = add(wL, rt, 45);
  const hmR = add(wR, dn, 36), hmL = add(wL, dn, 36), hmM = add(mid(hmR, hmL), dn, 26);

  const openR = !c.info.R.manual && (pitR[0] - gR.inner[gR.inner.length - 1][0] > 75 || gR.inner[gR.inner.length - 1][1] < pitR[1] + 90);
  const openL = !c.info.L.manual && (gL.inner[gL.inner.length - 1][0] - pitL[0] > 75 || gL.inner[gL.inner.length - 1][1] < pitL[1] + 90);

  const wB = c.poseKey.wBent || 0;
  // Point 6: in bent (38° forward bow), rounded hunched back rises higher than collar behind his neck!
  const bkCrown = add(mid(ctR, ctL), dn, -220 * wB);
  const shArcL = add(mid(ctL, gL.outer[0]), dn, -55 - 175 * wB);
  const shArcR = add(mid(ctR, gR.outer[0]), dn, -55 - 175 * wB);
  const segs = [wB > 0.3 ? [ctR, add(ctR, dn, -145 * wB), bkCrown, add(ctL, dn, -145 * wB), ctL] : [ctR, mid(ctR, ctL), ctL]];
  // Screen-right side (HIS left sleeve L)
  segs.push([ctL, shArcL, ...gL.outer], [gL.outer[gL.outer.length - 1], gL.inner[gL.inner.length - 1]]);
  if (openL) segs.push([...gL.inner.slice().reverse(), pitL], [pitL, blL, hmL]);
  else segs.push([gL.inner[gL.inner.length - 1], blL, hmL]);
  // Bloused hem over belt
  segs.push([hmL, hmM, hmR]);
  // Screen-left side (HIS right sleeve R)
  if (openR) segs.push([hmR, blR, pitR], [pitR, ...gR.inner]);
  else segs.push([hmR, blR, gR.inner[gR.inner.length - 1]]);
  segs.push([gR.inner[gR.inner.length - 1], gR.outer[gR.outer.length - 1]], [...gR.outer.slice().reverse(), shArcR, ctR]);

  const dShirt = joinCurves(segs, true, 0.72);
  const chestM = mid(mid(sR, sL), mid(wR, wL));

  // Flat second tone over shaded screen-left third of chest & sleeve (matches chair B1b finish!)
  let inner = path(spline([
    add(ctR, [-420, -120]), add(knot, [-45, -80]), add(chestM, [-90, 0]),
    add(hmM, [-85, 160]), add(hmR, [-420, 160]),
  ], true, 0.65), tone2, 0, ink, 1);

  // Common dark fold patches at left armpit & bloused belt gather + spreading pointed finger folds
  inner += path(spline([
    add(pitR, [-65, -70]), add(pitR, [70, -35]), add(pitR, [85, 95]), add(pitR, [-55, 110]),
  ], true, 0.65), shade, 0, ink, 1)
    + blade([hmR, add(hmM, dn, -38), hmL], 95, shade, 0.92)
    // Chest folds sweeping from armpits & waist toward center/tie (solid #8a706b, pointed at both ends)
    + blade([pitR, lerp2(pitR, knot, 0.45), add(knot, [-60, 130])], 62, shade, 1)
    + blade([pitR, lerp2(pitR, chestM, 0.55), add(chestM, [-45, 75])], 58, shade, 1)
    + blade([pitR, lerp2(pitR, hmR, 0.52), add(hmR, [110, -45])], 54, shade, 1)
    + blade([add(hmR, [40, -65]), lerp2(hmR, chestM, 0.55), add(chestM, [-35, 185])], 66, shade, 1)
    + blade([add(hmR, [95, -25]), lerp2(hmR, hmM, 0.6), add(hmM, [-35, -135])], 56, shade, 1)
    + blade([pitL, lerp2(pitL, knot, 0.45), add(knot, [75, 135])], 56, shade, 1)
    + blade([pitL, lerp2(pitL, chestM, 0.55), add(chestM, [55, 85])], 54, shade, 1)
    + blade([add(hmL, [-45, -65]), lerp2(hmL, chestM, 0.55), add(chestM, [40, 175])], 58, shade, 1)
    + blade([add(hmL, [-95, -25]), lerp2(hmL, hmM, 0.6), add(hmM, [35, -135])], 52, shade, 1)
    // Sleeve drape folds + crisp single inner seam lines (no dark armpit gap!)
    + blade([gR.outer[1], mid(gR.outer[2], gR.inner[1]), gR.inner[3]], 58, shade, 1)
    + blade([gR.outer[2], mid(gR.outer[3], gR.inner[2]), gR.inner[3]], 48, shade, 0.95)
    + blade([gR.inner[0], gR.inner[1], gR.inner[3]], 66, shade, 1)
    + blade([gL.inner[0], gL.inner[1], gL.inner[3]], 58, shade, 1)
    + blade([gL.outer[1], mid(gL.outer[2], gL.inner[1]), gL.inner[2]], 50, shade, 0.95)
    + blade([gL.outer[2], mid(gL.outer[3], gL.inner[2]), gL.inner[3]], 52, shade, 0.95);

  if (!openR) inner += path(spline(gR.inner, false, 0.72), 'none', 12, ink);
  if (!openL) inner += path(spline(gL.inner, false, 0.72), 'none', 12, ink);

  // Separated TV blue-white light streaks on lit screen-right side (<= 14 px equiv, cloth between!)
  if (c.rimOp > 0.02) {
    inner += blade([add(ctL, [65, 28]), gL.outer[1], gL.outer[2]], 44, c.rim, 0.92 * c.rimOp)
      + blade([gL.outer[3], gL.outer[4], gL.outer[5]], 40, c.rim, 0.9 * c.rimOp)
      + blade([add(pitL, [-35, 55]), add(blL, [-42, -55])], 36, c.rim, 0.86 * c.rimOp);
  }
  return path(dShirt, fill, 13) + clip(c.id + 'gtor', dShirt, inner);
}

// Rolled elbow cuff overlapping cloth sleeve by >= 12 px + ONE-outline bare forearm & hand
function groundCuffAndArm(c, s, gm) {
  const b = c.info[s];
  if (b.manual) {
    const rl = shirtRoll(c, b);
    return { back: rl.back, hand: manualLowerArm(c, b) + rl.front };
  }
  if (b.inPocket) {
    const rl = shirtRoll(c, b);
    return { back: rl.back + pocketForearm(c, b), hand: rl.front, pocket: true };
  }

  const { E, W, grip, d } = b;
  const { vDir, outL, wScale } = gm;
  const pk = c.poseKey;
  const ring = d === 1; // Gold wedding ring ALWAYS ONLY on HIS left hand!

  // Double rolled cuff sitting directly on forearm right below E, compact on foreshortened forearms
  const fLen = len(sub(W, E)) || 1;
  const cSc = clamp(fLen / 650, 0.56, 1.0);
  const mp = (al, ac) => add(add(E, vDir, al * cSc), outL, ac * wScale);
  const r1 = [mp(-45, -185), mp(-68, 0), mp(-40, 188), mp(105, 195), mp(75, 0), mp(105, -190)];
  const r2 = [mp(88, -190), mp(65, 0), mp(92, 194), mp(215, 185), mp(182, 0), mp(215, -182)];
  const bore = [mp(195, -176), mp(168, 0), mp(195, 178), mp(255, 125), mp(232, 0), mp(255, -125)];
  const dR1 = spline(r1, true, 0.72), dR2 = spline(r2, true, 0.72);
  let cuffFront = path(dR1, c.shirt, 13) + clip(c.id + 'gr1' + s, dR1,
    blade([mp(45, -185), mp(22, 0), mp(48, 185)], 52, c.shirtShade, 1)
    + (c.rimOp > 0.02 && d > 0 ? blade([mp(-42, 65), mp(-15, 175), mp(85, 185)], 36, c.rim, 0.92 * c.rimOp) : ''))
    + path(dR2, c.shirt, 13) + clip(c.id + 'gr2' + s, dR2,
      blade([mp(155, -180), mp(130, 0), mp(158, 180)], 46, c.shirtShade, 1)
      + (c.rimOp > 0.02 && d > 0 ? blade([mp(98, 75), mp(145, 178), mp(205, 178)], 32, c.rim, 0.9 * c.rimOp) : ''));
  const cuffBack = path(spline(bore, true, 0.65), c.shirtDeep, 10);

  // Bare forearm & hand in ONE clean continuous outline starting STRICTLY inside cuff bore (no elbow skin bump!)
  const startAl = Math.min(fLen * 0.45, 175 * cSc);
  const fStart = add(E, vDir, startAl);
  const hDir = unit(sub(grip, W));
  const hOut = armOutNormal(hDir, d);
  const hLen = Math.max(210, len(sub(grip, W)));
  const hp = (t, ac) => add(add(W, hDir, hLen * t), hOut, ac * wScale);

  const fTopIn = add(fStart, outL, -122 * wScale), fTopOut = add(fStart, outL, 122 * wScale);
  const fMidIn = add(lerp2(fStart, W, 0.52), outL, -106 * wScale);
  const fMidOut = add(lerp2(fStart, W, 0.52), outL, 108 * wScale);
  const wIn = add(W, hOut, -92 * wScale), wOut = add(W, hOut, 94 * wScale);

  let handSeg = [], slits = '', ringArt = '', extraIn = '', underProp = '', overFist = '';
  const isKneelFist = (pk.wKneel || 0) > 0.48;
  const isFloorFist = (pk.wFloor || 0) > 0.48;
  const isKnot = s === 'R' && (pk.wBent || 0) > 0.48;

  if (isKneelFist || isFloorFist) {
    // Point 3: FISTS in kneel and floor — ONE rounded block, 3 short lines for 4 fingers, thumb across!
    // Exact film sizes: kneel R 130x110 (@285 -> 456x386u), kneel L 105x100 (@285 -> 368x351u), floor 75x85 (@225 -> 333x378u)
    const rx = isFloorFist ? 167 : (s === 'R' ? 228 : 184); // half-width (screen X)
    const ry = isFloorFist ? 189 : (s === 'R' ? 193 : 175); // half-height (screen Y)
    // Center fist cleanly at grip (exact Point 3 middles: kneel 360,1070 & 540,1145; floor 483,1000 & 553,1003)
    const fc = grip;
    // Screen-oriented fist basis: inward toward tie/midline = -d (R faces right +1, L faces left -1), up = -y
    const inX = -d; // +1 for R fist (screen-left hand, fingers curl toward right/tie), -1 for L fist (fingers curl toward left/tie)
    const fp = (u, v) => [fc[0] + inX * rx * u, fc[1] + ry * v];

    // Smooth rounded fist block attached cleanly to wrist wIn -> block -> wOut
    // Ensure perimeter runs counter-clockwise/clockwise matching wIn -> ... -> wOut without crossing
    const blockPts = [
      fp(-0.92, 0.62), fp(-1.02, 0.10), fp(-0.92, -0.58), fp(-0.42, -0.96),
      fp(0.32, -1.00), fp(0.88, -0.78), fp(1.02, -0.26), fp(1.00, 0.34),
      fp(0.82, 0.82), fp(0.24, 1.00), fp(-0.42, 0.94),
    ];
    // Pick order so start is closest to wIn and end is closest to wOut
    const d0 = len(sub(blockPts[0], wIn)) + len(sub(blockPts[blockPts.length - 1], wOut));
    const d1 = len(sub(blockPts[blockPts.length - 1], wIn)) + len(sub(blockPts[0], wOut));
    handSeg = d0 <= d1 ? [wIn, ...blockPts, wOut] : [wIn, ...blockPts.slice().reverse(), wOut];

    // Three short lines dividing the 4 curled fingers along the inward knuckle edge
    if (isFloorFist) {
      // Floor: vertical stack of 4 curled fingers gripping inward toward the hanging tie below knot
      slits = path(spline([fp(0.18, -0.50), fp(0.62, -0.52), fp(0.96, -0.46)], false, 0.5), 'none', 10, ink)
        + path(spline([fp(0.14, -0.04), fp(0.60, -0.05), fp(0.98, 0.00)], false, 0.5), 'none', 10, ink)
        + path(spline([fp(0.18, 0.42), fp(0.60, 0.42), fp(0.94, 0.44)], false, 0.5), 'none', 10, ink)
        // Knuckle ridge crease + curled thumb folded across top of fist
        + path(spline([fp(0.14, -0.82), fp(0.10, -0.10), fp(0.18, 0.72)], false, 0.6), 'none', 9, ink, 0.72)
        + path(spline([fp(-0.56, -0.88), fp(0.08, -0.80), fp(0.68, -0.66), fp(0.76, -0.34), fp(0.28, -0.42), fp(-0.34, -0.50)], false, 0.65), 'none', 11, ink);
      extraIn = blade([fp(-0.85, 0.45), fp(-0.45, 0.15), fp(0.10, 0.55)], 56, c.skinShade, 0.74)
        + blade([fp(0.22, -0.52), fp(0.24, 0.44)], 34, c.skinShade, 0.62);
      if (ring) {
        // Gold wedding ring on HIS left fist ring finger (visible on inward finger segment, matching jack-floor.jpg!)
        const rPts = [fp(0.46, 0.04), fp(0.70, 0.04), fp(0.70, 0.36), fp(0.46, 0.36)];
        ringArt = path(spline(rPts, true, 0.35), c.ring, 7, '#261323')
          + path(spline([fp(0.51, 0.08), fp(0.65, 0.08), fp(0.65, 0.32), fp(0.51, 0.32)], true, 0.35), c.ringHi);
      }
    } else if (s === 'R') {
      // Kneel right fist (130x110, middle 360,1070): curled fingers stacked on right side, thumb folded across top!
      slits = path(spline([fp(0.12, -0.46), fp(0.58, -0.42), fp(0.96, -0.32)], false, 0.5), 'none', 11, ink)
        + path(spline([fp(0.10, 0.02), fp(0.58, 0.04), fp(0.98, 0.12)], false, 0.5), 'none', 11, ink)
        + path(spline([fp(0.14, 0.48), fp(0.56, 0.48), fp(0.88, 0.54)], false, 0.5), 'none', 11, ink)
        // Palm crease + thumb wrapping across top of curled fingers
        + path(spline([fp(-0.62, -0.78), fp(-0.02, -0.72), fp(0.62, -0.58), fp(0.72, -0.24), fp(0.18, -0.32), fp(-0.42, -0.40)], false, 0.65), 'none', 11.5, ink)
        + path(spline([fp(0.08, -0.30), fp(0.06, 0.25), fp(0.14, 0.78)], false, 0.6), 'none', 9, ink, 0.7);
      extraIn = blade([fp(-0.78, 0.55), fp(-0.22, 0.32), fp(0.32, 0.72)], 66, c.skinShade, 0.76)
        + blade([fp(0.14, -0.42), fp(0.16, 0.52)], 38, c.skinShade, 0.62);

      // Point 3: grip: true closes the right fist round the scissors of shot 21 (handle 350,1020, point 535,1035)
      if (c.o.grip) {
        const scPt = (px, py) => c.pMap(px, py, 'arm');
        // Scissor bow loop above thumb/handle (around 350,1020) + lower ring peeking under fist
        const bowOut = spline([scPt(304, 1020), scPt(312, 984), scPt(350, 976), scPt(394, 994), scPt(406, 1030), scPt(364, 1044), scPt(318, 1038)], true, 0.7);
        const bowIn = spline([scPt(320, 1018), scPt(326, 996), scPt(352, 992), scPt(380, 1004), scPt(384, 1024), scPt(354, 1030)], true, 0.68);
        // Steel scissor blades from pivot (445,1054) to snipping point (535,1035)
        const bladeUp = spline([scPt(392, 1048), scPt(445, 1044), scPt(535, 1035), scPt(455, 1064), scPt(396, 1068)], true, 0.28);
        const bladeLo = spline([scPt(410, 1062), scPt(462, 1054), scPt(524, 1050), scPt(456, 1080), scPt(405, 1082)], true, 0.28);
        const piv = scPt(448, 1056);
        underProp = path(bowOut, '#484a56', 12) + path(bowIn, c.shirt, 10)
          + path(bladeLo, '#5a606e', 11)
          + path(bladeUp, '#8a92a2', 11)
          + blade([scPt(445, 1046), scPt(528, 1037)], 14, '#c8d2e2', 0.85)
          + path(`M${piv[0] - 16},${piv[1]} a16,16 0 1,0 32,0 a16,16 0 1,0 -32,0`, '#2b2d36', 7);
        // Curled fingers + thumb redrawing CLOSED OVER the scissor shank
        const wrapD = spline([fp(-0.46, -0.74), fp(0.28, -0.78), fp(0.92, -0.44), fp(0.96, 0.28), fp(0.76, 0.78), fp(0.14, 0.74), fp(0.06, -0.26), fp(-0.42, -0.40)], true, 0.62);
        overFist = path(wrapD, c.skin, 12)
          + blade([fp(0.14, -0.35), fp(0.18, 0.56)], 30, c.skinShade, 0.58)
          + slits;
      }
    } else {
      // Kneel left fist (105x100, middle 540,1145, gold ring on it!): curled knuckles across top-left, thumb folded across front
      slits = path(spline([fp(0.56, -0.92), fp(0.50, -0.48), fp(0.46, -0.14)], false, 0.5), 'none', 10.5, ink)
        + path(spline([fp(0.10, -0.96), fp(0.08, -0.50), fp(0.08, -0.14)], false, 0.5), 'none', 10.5, ink)
        + path(spline([fp(-0.38, -0.88), fp(-0.34, -0.46), fp(-0.30, -0.12)], false, 0.5), 'none', 10.5, ink)
        // Thumb tucked tightly across curled fingers on front of fist
        + path(spline([fp(0.84, 0.42), fp(0.68, -0.06), fp(0.24, -0.14), fp(-0.28, -0.08), fp(-0.46, 0.24), fp(0.16, 0.34)], false, 0.65), 'none', 11, ink);
      extraIn = blade([fp(-0.72, 0.48), fp(-0.08, 0.44), fp(0.62, 0.66)], 58, c.skinShade, 0.74)
        + blade([fp(0.58, -0.22), fp(-0.32, -0.18)], 32, c.skinShade, 0.6);
      if (ring) {
        // Gold wedding ring clearly visible on HIS left fist ring finger (matches jack-kneel.jpg!)
        const rPts = [fp(0.52, -0.66), fp(0.88, -0.54), fp(0.82, -0.28), fp(0.48, -0.38)];
        ringArt = path(spline(rPts, true, 0.35), c.ring, 7, '#261323')
          + path(spline([fp(0.56, -0.60), fp(0.82, -0.50), fp(0.78, -0.34), fp(0.52, -0.42)], true, 0.35), c.ringHi);
      }
    }
  } else if (isKnot) {
    // Right hand at tie knot (bent): expressive curled fist with extended index finger under knot, NO ring!
    handSeg = [
      wIn, hp(0.38, -136), hp(1.32, -128), hp(1.4, -72), hp(0.92, -52),
      hp(1.04, 8), hp(0.98, 74), hp(0.8, 128), hp(0.34, 132), wOut,
    ];
    slits = slit(hp(0.96, -50), hp(0.52, -50), 17)
      + slit(hp(1.02, 16), hp(0.56, 16), 18)
      + slit(hp(0.92, 78), hp(0.56, 72), 16);
    extraIn = blade([hp(0.45, -18), hp(0.72, 48), hp(0.78, 118)], 52, c.skinShade, 0.68);
  } else {
    // Hanging open hand over knee/thigh (bent left hand & transitions; gold ring on HIS left ring finger!)
    handSeg = [
      wIn, hp(0.32, -138), hp(0.88, -172), hp(0.94, -124), hp(0.56, -74),
      hp(1.22, -62), hp(1.36, -16), hp(1.38, 42), hp(1.28, 96), hp(1.02, 136), hp(0.45, 134), wOut,
    ];
    slits = slit(hp(1.32, -24), hp(0.68, -26), 19)
      + slit(hp(1.34, 38), hp(0.7, 34), 19)
      + slit(hp(1.22, 96), hp(0.74, 84), 17);
    if (ring) {
      const rPts = [hp(0.82, 34), hp(0.82, 92), hp(0.96, 92), hp(0.96, 34)];
      ringArt = path(spline(rPts, true, 0.4), c.ring, 7, '#261323') + path(spline([hp(0.86, 40), hp(0.86, 86), hp(0.92, 86), hp(0.92, 40)], true, 0.4), c.ringHi);
    }
  }

  const dArm = joinCurves([
    [fTopOut, fTopIn], [fTopIn, fMidIn, wIn], handSeg, [wOut, fMidOut, fTopOut],
  ], true, 0.72);
  let aIn = blade([fTopIn, fMidIn, wIn], 46, c.skinShade, 0.72)
    + blade([fTopIn, add(fStart, vDir, 55), fTopOut], 52, c.skinShade, 0.68) + extraIn;
  if (c.rimOp > 0.02) aIn += blade([fTopOut, fMidOut, wOut, hp(0.75, 118)], 34, c.rim, 0.85 * c.rimOp);

  const bare = path(dArm, c.skin, 13) + clip(c.id + 'ga' + s, dArm, aIn) + underProp + (overFist || slits) + ringArt;
  return { back: cuffBack, hand: bare + cuffFront };
}

export function drawGroundPose(c, armArtFn, tieArt) {
  const nc = groundNeckAndCollar(c);
  const legs = groundTrousersAndShoes(c);
  const gR = groundSleeve(c, 'R'), gL = groundSleeve(c, 'L');
  const torso = groundTorso(c, gR, gL);
  const aR = groundCuffAndArm(c, 'R', gR);
  const aL = groundCuffAndArm(c, 'L', gL);

  const pocketSkin = aR.pocket ? aR.back : '';
  const rearCuffs = (aR.pocket ? '' : aR.back) + aL.back;
  const frontCuffs = aR.pocket ? aR.hand : '';
  const hands = (aR.pocket ? '' : aR.hand) + aL.hand;

  // Floor's raised left leg overlaps lower-right shirt/elbow cleanly while hands stay visible on chest!
  const front = torso + pocketSkin + legs.backLegs + legs.belt + nc.front + tieArt + rearCuffs + frontCuffs + legs.frontLeg;
  return { back: nc.back, front, hands };
}
