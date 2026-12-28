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
  const up = unit(sub(neck, mid(ctR, ctL)));
  const rt = unit(sub(ctL, ctR));
  const nH = Math.max(120, len(sub(neck, mid(ctR, ctL))));

  // Collar back behind head/neck
  const cbL = add(ctR, rt, -colW * 0.08), cbR = add(ctL, rt, colW * 0.08);
  const cbTop = add(mid(ctR, ctL), up, nH * 0.34);
  const backD = spline([cbL, add(cbL, up, nH * 0.28), cbTop, add(cbR, up, nH * 0.28), cbR, add(mid(ctR, ctL), up, -70)], true, 0.62);
  const back = path(backD, c.shirtShade, 12);

  // Sculpted neck rising cleanly from collar to chin (never hangs below collar!)
  const nL = add(neck, rt, -colW * 0.36), nR = add(neck, rt, colW * 0.36);
  const bL = add(ctR, rt, colW * 0.08), bR = add(ctL, rt, -colW * 0.08);
  const nkD = joinCurves([[nL, add(neck, up, 40), nR], [nR, bR], [bR, knot, bL], [bL, nL]], true, 0.65);
  let nkIn = path(spline([
    add(nL, rt, -25), add(nR, rt, 25),
    add(nR, up, -nH * 0.42), add(neck, up, -nH * 0.55), add(nL, up, -nH * 0.42),
  ], true, 0.6), c.skinShade, 0, ink, 0.88)
    + blade([add(nL, up, -nH * 0.2), mid(neck, knot), add(knot, rt, -35)], 48, c.skinShade, 0.72)
    + blade([add(neck, rt, -15), add(knot, rt, 20)], 22, c.skinDeep, 0.52);
  if (c.rimOp > 0.02) nkIn += blade([add(nR, rt, -18), add(bR, rt, -18)], 36, c.rim, 0.85 * c.rimOp);

  // Clean solid folded collar wings hugging the tie knot snugly (zero double-outline V gap!)
  const kL = add(knot, rt, -52), kR = add(knot, rt, 52);
  const cOutL = add(ctR, rt, -42), cOutR = add(ctL, rt, 42);
  const wL = [ctR, kL, collarR, cOutL];
  const wR = [ctL, cOutR, collarL, kR];
  const dWL = spline(wL, true, 0.35), dWR = spline(wR, true, 0.35);

  let front = path(nkD, c.skin, 12) + clip(c.id + 'gnk', nkD, nkIn)
    + path(spline([ctR, ctL, kR, knot, kL], true, 0.45), c.shirtDeep, 6)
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

  const segs = [[ctR, mid(ctR, ctL), ctL]];
  // Rounded hunched shoulder bridges for bent/kneel/floor
  const shArcL = add(mid(ctL, gL.outer[0]), dn, -55 * (1 + (c.poseKey.wBent || 0) * 1.4));
  const shArcR = add(mid(ctR, gR.outer[0]), dn, -55 * (1 + (c.poseKey.wBent || 0) * 1.4));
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

  // Double rolled cuff sitting directly on forearm right below E, overlapping cloth sleeve >= 55 units (~12+ px!)
  const mp = (al, ac) => add(add(E, vDir, al), outL, ac * wScale);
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
  const fLen = len(sub(W, E)) || 1;
  const startAl = Math.min(fLen * 0.45, 175);
  const fStart = add(E, vDir, startAl);
  const hDir = unit(sub(grip, W));
  const hOut = armOutNormal(hDir, d);
  const hLen = Math.max(210, len(sub(grip, W)));
  const hp = (t, ac) => add(add(W, hDir, hLen * t), hOut, ac * wScale);

  const fTopIn = add(fStart, outL, -122 * wScale), fTopOut = add(fStart, outL, 122 * wScale);
  const fMidIn = add(lerp2(fStart, W, 0.52), outL, -106 * wScale);
  const fMidOut = add(lerp2(fStart, W, 0.52), outL, 108 * wScale);
  const wIn = add(W, hOut, -92 * wScale), wOut = add(W, hOut, 94 * wScale);

  let handSeg = [], slits = '', ringArt = '', extraIn = '';
  const isFist = (pk.wKneel || 0) > 0.48;
  const isKnot = s === 'R' && (pk.wBent || 0) > 0.48;
  const isChest = (pk.wFloor || 0) > 0.48;

  if (isFist) {
    // Sculptural clenched distressed fist (rounded knuckles + wrapped thumb + palm crease; ring ONLY on L!)
    handSeg = [
      wIn, hp(0.24, -152), hp(0.58, -162), hp(0.92, -118),
      hp(1.06, -42), hp(1.08, 36), hp(0.98, 114), hp(0.72, 152), hp(0.28, 138), wOut,
    ];
    // Curled finger-knuckle creases + wrapped thumb line across curled fingers
    slits = path(spline([hp(0.52, -148), hp(0.68, -72), hp(0.56, 26)], false, 0.65), 'none', 11, ink)
      + slit(hp(0.98, -72), hp(0.66, -54), 19)
      + slit(hp(1.06, -4), hp(0.64, -4), 21)
      + slit(hp(1.04, 62), hp(0.66, 56), 20)
      + path(spline([hp(0.32, -88), hp(0.54, -22), hp(0.58, 78)], false, 0.65), 'none', 9, ink, 0.72);
    extraIn = blade([hp(0.36, -118), hp(0.64, -24), hp(0.74, 112)], 62, c.skinShade, 0.76);
    if (ring) {
      const rPts = [hp(0.76, -58), hp(0.76, -4), hp(0.91, -4), hp(0.91, -58)];
      ringArt = path(spline(rPts, true, 0.4), c.ring, 7, '#261323') + path(spline([hp(0.8, -52), hp(0.8, -10), hp(0.87, -10), hp(0.87, -52)], true, 0.4), c.ringHi);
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
  } else if (isChest) {
    // Expressive cupped hands resting gently on HIS CHEST clearly off the tie (ring ONLY on HIS left hand!)
    handSeg = [
      wIn, hp(0.28, -142), hp(0.78, -162), hp(0.9, -118), hp(0.54, -76),
      hp(1.18, -56), hp(1.26, -6), hp(1.22, 48), hp(1.04, 102), hp(0.46, 124), wOut,
    ];
    slits = path(spline([hp(0.54, -76), hp(0.68, -42), hp(0.62, 16)], false, 0.6), 'none', 8.5, ink, 0.85)
      + slit(hp(1.22, -26), hp(0.68, -28), 18)
      + slit(hp(1.24, 24), hp(0.68, 22), 18)
      + slit(hp(1.12, 76), hp(0.7, 68), 16);
    extraIn = blade([hp(0.42, -92), hp(0.68, -12), hp(0.78, 86)], 54, c.skinShade, 0.68);
    if (ring) {
      const rPts = [hp(0.84, 24), hp(0.84, 74), hp(0.98, 74), hp(0.98, 24)];
      ringArt = path(spline(rPts, true, 0.4), c.ring, 7, '#261323') + path(spline([hp(0.88, 30), hp(0.88, 68), hp(0.94, 68), hp(0.94, 30)], true, 0.4), c.ringHi);
    }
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

  const bare = path(dArm, c.skin, 13) + clip(c.id + 'ga' + s, dArm, aIn) + slits + ringArt;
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
