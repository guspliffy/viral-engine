import { ink, n, spline, mix, clamp, path, clip } from '../legend-gr-nell/ink.mjs';
import { add, sub, unit, len } from './jack-rig.mjs';
import { blade, joinCurves, mid } from './jack-pal.mjs';

const lerp2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

export function drawGroundBelt(c) {
  if (c.wear === 'suit') return '';
  const { waistR: wR, waistL: wL, poseKey: pk } = c;
  const rt = unit(sub(wL, wR)), dn = [-rt[1], rt[0]];
  const isBent = (pk.wBent || 0) > 0.5;
  const h = isBent ? 105 : 132;
  const w = len(sub(wL, wR));
  const arch = (pk.wFloor || 0) * -90;
  const tM = add(mid(wR, wL), dn, arch), bM = add(tM, dn, h);
  const bR = add(wR, dn, h), bL = add(wL, dn, h);
  const beltD = joinCurves([[wR, tM, wL], [wL, bL], [bL, bM, bR], [bR, wR]], true, 0.62);

  let bIn = blade([bR, add(bM, dn, -20), bL], 46, c.beltDark, 0.86)
    + blade([wR, add(tM, dn, 22), wL], 24, c.beltHi, 0.45);

  if (!isBent) {
    const bkT = clamp(0.5 + (pk.wFloor ? 0.14 : pk.wKneel ? 0.04 : 0), 0.25, 0.78);
    const bkC = add(lerp2(wR, wL, bkT), dn, h * 0.5 + arch * 0.8);
    const bw = Math.min(138, w * 0.17), bh = h * 0.88;
    const bkPts = [
      add(add(bkC, rt, -bw * 0.5), dn, -bh * 0.5), add(add(bkC, rt, bw * 0.5), dn, -bh * 0.5),
      add(add(bkC, rt, bw * 0.5), dn, bh * 0.5), add(add(bkC, rt, -bw * 0.5), dn, bh * 0.5),
    ];
    bIn += path(spline(bkPts, true, 0.15), c.buckle, 9)
      + path(spline(bkPts.map((q) => lerp2(q, bkC, 0.36)), true, 0.15), c.beltDark, 6);
  }

  let loops = '';
  for (const t of [0.18, 0.36, 0.76]) {
    const p = add(lerp2(wR, wL, t), dn, arch * Math.sin(t * Math.PI));
    const lw = 26;
    const lp = [
      add(add(p, rt, -lw), dn, -10), add(add(p, rt, lw), dn, -10),
      add(add(p, rt, lw), dn, h + 10), add(add(p, rt, -lw), dn, h + 10),
    ];
    loops += path(spline(lp, true, 0.1), c.trouser, 9);
  }
  return path(beltD, c.belt, 12) + clip(c.id + 'gblt', beltD, bIn) + loops;
}

export function drawGroundShoe(c, ank, dir, mode, tag) {
  const { shoe, shoeSole, shoeHi, rim, rimOp } = c;
  let pts;
  if (mode === 'floorFlat') {
    const f = 1000 / 225;
    const raw = [
      [-48, 28], [-56, 72], [-54, 120], [-4, 122], [10, 134], [108, 144],
      [182, 138], [188, 114], [156, 86], [92, 36], [48, 8], [8, 22],
    ];
    pts = raw.map(([dx, dy]) => [ank[0] + dx * f, ank[1] + dy * f]);
  } else if (mode === 'tucked') {
    pts = [
      [ank[0] - dir * 120, ank[1] - 48], [ank[0] + dir * 88, ank[1] - 32],
      [ank[0] + dir * 248, ank[1] + 58], [ank[0] + dir * 230, ank[1] + 142],
      [ank[0] + dir * 38, ank[1] + 146], [ank[0] - dir * 135, ank[1] + 92],
    ];
  } else {
    pts = [
      [ank[0] - dir * 140, ank[1] + 12], [ank[0] - dir * 155, ank[1] + 162],
      [ank[0] - dir * 75, ank[1] + 272], [ank[0] + dir * 245, ank[1] + 282],
      [ank[0] + dir * 272, ank[1] + 204], [ank[0] + dir * 165, ank[1] + 88],
      [ank[0] + dir * 136, ank[1] + 12],
    ];
  }
  const d = spline(pts, true, 0.52);
  const sy = mode === 'floorFlat' ? ank[1] + 528 : ank[1] + (mode === 'tucked' ? 108 : 222);
  let inner = path(`M${n(ank[0] - 500)},${n(sy)} L${n(ank[0] + 950)},${n(sy)} L${n(ank[0] + 950)},${n(sy + 260)} L${n(ank[0] - 500)},${n(sy + 260)}Z`, shoeSole, 0)
    + path(`M${n(ank[0] - 320)},${n(sy)} L${n(ank[0] + 850)},${n(sy)}`, 'none', 10, ink, 0.9);
  if (mode === 'floorFlat') {
    const f = 1000 / 225;
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      const lx = ank[0] + mix(62, 128, t) * f, ly = ank[1] + mix(28, 74, t) * f;
      inner += path(`M${n(lx - 32)},${n(ly + 16)} Q${n(lx)},${n(ly - 14)} ${n(lx + 38)},${n(ly - 8)}`, 'none', 10, ink, 0.92);
    }
    inner += blade([[ank[0] + 108 * f, ank[1] + 76 * f], [ank[0] + 158 * f, ank[1] + 98 * f], [ank[0] + 176 * f, ank[1] + 116 * f]], 56, shoeHi, 0.92);
    if (rimOp > 0.02) inner += blade([[ank[0] + 92 * f, ank[1] + 40 * f], [ank[0] + 156 * f, ank[1] + 88 * f], [ank[0] + 182 * f, ank[1] + 120 * f]], 34, rim, 0.85 * rimOp);
  } else if (mode !== 'tucked') {
    for (let i = 0; i < 3; i++) {
      const lx = ank[0] + dir * mix(35, 140, i / 2), ly = ank[1] + mix(82, 168, i / 2);
      inner += path(`M${n(lx - 42)},${n(ly)} Q${n(lx)},${n(ly + 16)} ${n(lx + 42)},${n(ly)}`, 'none', 9, ink, 0.88);
    }
    inner += blade([[ank[0] + dir * 112, ank[1] + 195], [ank[0] + dir * 228, ank[1] + 215]], 46, shoeHi, 0.88);
    if (rimOp > 0.02 && dir > 0) inner += blade([[ank[0] + 148, ank[1] + 82], [ank[0] + 246, ank[1] + 202]], 28, rim, 0.72 * rimOp);
  }
  return path(d, shoe, 13) + clip(c.id + 'gsh' + tag, d, inner);
}

// Raised left leg (used smoothly as kneeL lifts from kneel into floor: ZERO jump!)
function raisedLeftLeg(c, trTopM, seatBot, lift) {
  const { kneeL, ankleL, rimOp } = c;
  const fill = c.wear === 'suit' ? c.suit : c.trouser;
  const deep = c.wear === 'suit' ? c.suitDeep : c.trDeep;
  const hi = c.wear === 'suit' ? c.suitHi : c.trHi;

  const knTop = add(kneeL, [0, -135]), knIn = add(kneeL, [-185, -45]), knOut = add(kneeL, [198, 25]);
  const shinV = sub(ankleL, kneeL), shinL = len(shinV) || 1;
  const shinDir = unit(shinV), shinOut = [shinDir[1], -shinDir[0]];
  const sockLen = mix(110, 445, lift);
  const cuffC = add(ankleL, shinDir, -Math.min(shinL * 0.45, sockLen));
  const cuffW = mix(220, 285, lift);
  const cuffOut = add(cuffC, shinOut, cuffW), cuffIn = add(cuffC, shinOut, -cuffW);
  const thighBot = [trTopM[0] + 210, seatBot[1]];
  const innerBend = lerp2(kneeL, thighBot, 0.36);

  // Ribbed charcoal sock + Oxford shoe smoothly emerging as left leg lifts to floor
  const sockTopO = add(cuffC, shinOut, 152), sockTopI = add(cuffC, shinOut, -152);
  const sockBotO = add(ankleL, [192, 22]), sockBotI = add(ankleL, [-192, 108]);
  const dSock = joinCurves([[sockTopI, sockTopO], [sockTopO, sockBotO], [sockBotO, sockBotI], [sockBotI, sockTopI]], true, 0.5);
  let sockIn = blade([sockTopI, sockBotI], 50, '#221d20', 0.85);
  for (const f of [-0.45, -0.15, 0.18, 0.48]) {
    sockIn += path(spline([lerp2(sockTopI, sockTopO, 0.5 + f * 0.7), lerp2(sockBotI, sockBotO, 0.5 + f * 0.7)], false), 'none', 6, '#1a1518', 0.72);
  }
  const sockArt = lift > 0.25 ? path(dSock, '#3e373a', 12) + clip(c.id + 'fsck', dSock, sockIn) : '';
  const lShoe = drawGroundShoe(c, ankleL, 1, lift > 0.45 ? 'floorFlat' : 'tucked', 'FL');
  const boreD = spline([cuffIn, add(cuffC, shinDir, -105), cuffOut, add(cuffC, shinDir, 195)], true, 0.65);

  const legSegs = [
    [thighBot, lerp2(thighBot, knIn, 0.48), knIn, knTop, knOut],
    [knOut, lerp2(knOut, cuffOut, 0.52), cuffOut],
    [cuffOut, add(cuffC, shinDir, -110), cuffIn],
    [cuffIn, lerp2(cuffIn, innerBend, 0.55), innerBend, [thighBot[0] + 290, thighBot[1]], thighBot],
  ];
  const dFront = joinCurves(legSegs, true, 0.74);
  let fIn = blade([cuffIn, innerBend, thighBot], 82, deep, 0.88)
    + blade([knIn, lerp2(knIn, thighBot, 0.55), thighBot], 72, deep, 0.72)
    + blade([add(kneeL, [12, 145]), innerBend, cuffIn], 66, deep, 0.86)
    + path(spline([innerBend, lerp2(innerBend, cuffIn, 0.52), cuffIn], false, 0.65), 'none', 12, ink)
    + blade([knTop, lerp2(knOut, cuffOut, 0.48), add(cuffOut, [-42, -160])], 54, hi, 0.6)
    + blade([lerp2(knIn, knOut, 0.42), lerp2(innerBend, cuffOut, 0.42), add(cuffC, shinOut, 25)], 40, deep, 0.58);
  if (rimOp > 0.02) fIn += blade([knIn, knTop, knOut, lerp2(knOut, cuffOut, 0.5), cuffOut], 40, c.rim, 0.88 * rimOp);

  return (lift > 0.2 ? path(boreD, '#140c10', 10) : '') + sockArt + lShoe + path(dFront, fill, 13) + clip(c.id + 'ftrl', dFront, fIn);
}

// Point 2: exact measured floor legs (jack-floor.jpg, ox=505, oy=1234, rk=225)
function floorExactLegs(c) {
  const fill = c.wear === 'suit' ? c.suit : c.trouser;
  const deep = c.wear === 'suit' ? c.suitDeep : c.trDeep;
  const hi = c.wear === 'suit' ? c.suitHi : c.trHi;
  const fp = (px, py) => c.pMap(px, py, 'leg');
  const fpts = (arr) => arr.map(([x, y]) => fp(x, y));

  // Right shoe lying on its side, mostly dark, right under the folded-back shin hem at (400, 1490)
  const rShoeD = spline(fpts([
    [388, 1468], [435, 1474], [488, 1486], [500, 1506], [462, 1516], [406, 1508], [382, 1492],
  ]), true, 0.55);
  const rShoeIn = blade(fpts([[392, 1492], [456, 1508], [494, 1500]]), 34, c.shoeSole, 0.95)
    + path(spline(fpts([[414, 1482], [462, 1492]]), false, 0.5), 'none', 8, ink, 0.88);
  const rShoe = path(rShoeD, c.shoeDark || c.shoeSole, 12) + clip(c.id + 'fshr', rShoeD, rShoeIn);

  // Right leg (picture left) + seated pelvis: ONE closed shape!
  // Upper edge: 600,1290 · 440,1300 · 385,1272 · 300,1250 · 230,1226 · 150,1205 · knee 85,1275
  // Lower edge: 690,1495 · 560,1507 · 420,1470 · 300,1425 · 200,1380 · 110,1345
  const baseSegs = [
    fpts([[375, 1254], [505, 1222], [608, 1236]]),
    fpts([[608, 1236], [625, 1292], [690, 1495]]),
    fpts([[690, 1495], [560, 1507], [420, 1470], [300, 1425], [200, 1380], [110, 1345]]),
    fpts([[110, 1345], [85, 1275]]),
    fpts([[85, 1275], [150, 1205], [230, 1226], [300, 1250], [385, 1272], [375, 1254]]),
  ];
  const dBase = joinCurves(baseSegs, true, 0.68);
  const bIn = blade(fpts([[600, 1290], [440, 1300], [385, 1272]]), 48, deep, 0.84)
    // Fold between thigh and shin from 268,1262 to 345,1385; shin comes back below it to 400,1490
    + blade(fpts([[268, 1262], [308, 1326], [345, 1385], [398, 1478]]), 58, deep, 0.92)
    + path(spline(fpts([[268, 1262], [308, 1326], [345, 1385]]), false, 0.62), 'none', 12, ink, 0.96)
    + path(spline(fpts([[345, 1385], [375, 1438], [400, 1490]]), false, 0.6), 'none', 10, ink, 0.88)
    + blade(fpts([[110, 1345], [225, 1385], [355, 1445], [400, 1490]]), 62, deep, 0.86)
    + blade(fpts([[155, 1218], [268, 1252], [380, 1280]]), 42, hi, 0.56)
    + path(spline(fpts([[495, 1236], [512, 1342], [538, 1455]]), false, 0.65), 'none', 10, ink, 0.88)
    + blade(fpts([[442, 1312], [505, 1368], [562, 1485]]), 54, deep, 0.78);
  const backLegs = rShoe + path(dBase, fill, 13) + clip(c.id + 'ftrb', dBase, bIn);

  // Left leg (picture right): knee 770,978, outer edge 835,1060 · 860,1180 · 895,1350,
  // hem 895,1350 to 765,1398, inner shin 722,1150 · 745,1260 · 765,1398;
  // thigh underside 640,1230 · 700,1060 and 745,1290 · 690,1495. Shoe as now!
  const boreD = spline(fpts([[765, 1398], [832, 1335], [895, 1350], [880, 1412], [770, 1416]]), true, 0.6);
  const sockTopI = fp(778, 1358), sockTopO = fp(870, 1342);
  const sockBotI = add(c.ankleL, [-192, 108]), sockBotO = add(c.ankleL, [192, 22]);
  const dSock = joinCurves([[sockTopI, sockTopO], [sockTopO, sockBotO], [sockBotO, sockBotI], [sockBotI, sockTopI]], true, 0.5);
  let sockIn = blade([sockTopI, sockBotI], 50, '#221d20', 0.85);
  for (const f of [-0.45, -0.15, 0.18, 0.48]) {
    sockIn += path(spline([lerp2(sockTopI, sockTopO, 0.5 + f * 0.7), lerp2(sockBotI, sockBotO, 0.5 + f * 0.7)], false), 'none', 6, '#1a1518', 0.72);
  }
  const sockArt = path(dSock, '#3e373a', 12) + clip(c.id + 'fsck', dSock, sockIn);
  const lShoe = drawGroundShoe(c, c.ankleL, 1, 'floorFlat', 'FL');

  const legSegs = [
    fpts([[585, 1488], [608, 1255], [640, 1230], [700, 1060], [770, 978]]),
    fpts([[770, 978], [835, 1060], [860, 1180], [895, 1350]]),
    fpts([[895, 1350], [830, 1322], [765, 1398]]),
    fpts([[765, 1398], [745, 1290], [690, 1495], [585, 1488]]),
  ];
  const dFront = joinCurves(legSegs, true, 0.72);
  let fIn = blade(fpts([[722, 1150], [745, 1260], [765, 1398]]), 68, deep, 0.9)
    + blade(fpts([[745, 1290], [715, 1395], [690, 1495]]), 74, deep, 0.88)
    + blade(fpts([[640, 1230], [670, 1140], [700, 1060]]), 56, deep, 0.65)
    + path(spline(fpts([[722, 1150], [745, 1260], [765, 1398]]), false, 0.65), 'none', 12, ink, 0.96)
    + blade(fpts([[752, 1018], [695, 1225], [635, 1460]]), 46, deep, 0.68)
    + blade(fpts([[778, 1002], [818, 1145], [846, 1315]]), 50, hi, 0.62);
  if (c.rimOp > 0.02) fIn += blade(fpts([[700, 1060], [770, 978], [835, 1060], [860, 1180], [895, 1350]]), 38, c.rim, 0.88 * c.rimOp);

  const frontLeg = path(boreD, '#140c10', 10) + sockArt + lShoe + path(dFront, fill, 13) + clip(c.id + 'ftrl', dFront, fIn);
  return { backLegs, frontLeg, belt: drawGroundBelt(c) };
}

// Point 4: bone-perpendicular trouser legs for way-down stand -> floor so bent knees stay crisp & two legs readable
function wayDownTrousersAndShoes(c) {
  const { waistR: wR, waistL: wL, hipR, hipL, kneeR, kneeL, ankleR, ankleL } = c;
  const fill = c.wear === 'suit' ? c.suit : c.trouser;
  const deep = c.wear === 'suit' ? c.suitDeep : c.trDeep;
  const hi = c.wear === 'suit' ? c.suitHi : c.trHi;
  const rt = unit(sub(wL, wR)), dn = [-rt[1], rt[0]];
  const trTopR = add(wR, dn, 108), trTopL = add(wL, dn, 108), trTopM = mid(trTopR, trTopL);
  const crotch = add(trTopM, dn, 780);

  // Build smooth perpendicular-offset outer & inner edges for a bent 2-bone leg (H -> K -> A)
  const legBand = (H, K, A, sideSign) => {
    const uTh = unit(sub(K, H)), uSh = unit(sub(A, K));
    // Outward normal points away from midline (sideSign = -1 left, +1 right)
    const nTh = [sideSign * uTh[1], -sideSign * uTh[0]];
    const nSh = [sideSign * uSh[1], -sideSign * uSh[0]];
    const nKn = unit(add(nTh, nSh));
    const wH = 228, wK = 204, wA = 166;
    const midTh = mid(H, K), midSh = mid(K, A);
    const out = [
      add(H, nTh, wH),
      add(midTh, nTh, (wH + wK) * 0.5),
      add(K, nKn, wK * 1.12),
      add(midSh, nSh, (wK + wA) * 0.5),
      add(A, nSh, wA),
    ];
    const inn = [
      add(A, nSh, -wA),
      add(midSh, nSh, -(wK + wA) * 0.5),
      add(K, nKn, -wK * 0.72),
      add(midTh, nTh, -(wH + wK) * 0.5),
    ];
    return { out, inn, uSh };
  };

  const bR = legBand(hipR, kneeR, ankleR, -1);
  const bL = legBand(hipL, kneeL, ankleL, 1);

  const dTr = joinCurves([
    [trTopL, trTopM, trTopR],
    [trTopR, ...bR.out],
    [bR.out[4], add(ankleR, bR.uSh, 36), bR.inn[0]],
    [...bR.inn, crotch],
    [crotch, ...bL.inn.slice().reverse()],
    [bL.inn[0], add(ankleL, bL.uSh, 36), bL.out[4]],
    [...bL.out.slice().reverse(), trTopL],
  ], true, 0.7);

  let inner = blade(bR.inn, 66, deep, 0.84) + blade(bL.inn, 66, deep, 0.84)
    + blade(bR.out.slice(1, 4), 48, deep, 0.52)
    + blade(bL.out.slice(1, 4), 46, hi, 0.45)
    + path(spline([trTopM, lerp2(trTopM, crotch, 0.5), crotch], false, 0.65), 'none', 10, ink, 0.9)
    + path(spline([hipR, kneeR, ankleR], false, 0.7), 'none', 8, deep, 0.78)
    + path(spline([hipL, kneeL, ankleL], false, 0.7), 'none', 8, deep, 0.78)
    + blade([bR.inn[2], mid(kneeR, bR.out[2])], 38, deep, 0.76)
    + blade([bL.inn[2], mid(kneeL, bL.out[2])], 38, deep, 0.76);
  if (c.rimOp > 0.02) inner += blade(bL.out.slice(0, 4), 38, c.rim, 0.78 * c.rimOp);

  const shoes = drawGroundShoe(c, ankleR, -1, 'stand', 'R') + drawGroundShoe(c, ankleL, 1, 'stand', 'L');
  return { backLegs: shoes + path(dTr, fill, 13) + clip(c.id + 'gtr', dTr, inner), frontLeg: '', belt: drawGroundBelt(c) };
}

// ONE continuous trouser silhouette from belt to BOTH cuffs, smoothly lifting left knee into "floor"
export function groundTrousersAndShoes(c) {
  if (!c.blendActive && c.pose === 'floor') return floorExactLegs(c);
  if (c.poseKey?.isWayDown) return wayDownTrousersAndShoes(c);
  const { waistR: wR, waistL: wL, hipR, hipL, kneeR, kneeL, ankleR, ankleL, poseKey: pk } = c;
  const fill = c.wear === 'suit' ? c.suit : c.trouser;
  const deep = c.wear === 'suit' ? c.suitDeep : c.trDeep;
  const hi = c.wear === 'suit' ? c.suitHi : c.trHi;
  const wFloor = pk.wFloor || 0, wKneel = pk.wKneel || 0, wBent = pk.wBent || 0;
  const rt = unit(sub(wL, wR)), dn = [-rt[1], rt[0]];
  const trTopR = add(wR, dn, 108), trTopL = add(wL, dn, 108);
  const trTopM = mid(trTopR, trTopL);

  // Smooth continuous left-knee lift parameter (0 in stand/bent/kneel, ramps 0 -> 1 smoothly into floor!)
  const liftL = clamp((hipL[1] + 320 - kneeL[1]) / 1380);
  const crotch = add(trTopM, dn, mix(1060, 420, clamp(wBent * 0.72 + wKneel * 0.85 + wFloor)));

  if (liftL > 0.06) {
    // Smooth kneeling-to-floor seated base + thick broad right thigh + continuously rising left leg!
    const seatBot = [mix(trTopM[0], hipL[0], 0.34), Math.max(hipR[1], hipL[1]) + mix(420, 560, liftL)];
    const rDir = unit(sub(kneeR, hipR));
    const rPerp = [rDir[1], -rDir[0]];
    const rTop = add(kneeR, rPerp, 265);
    const rBot = add(kneeR, rPerp, -265);
    const rFarTop = add(rTop, rDir, 360 * liftL);
    const rFarBot = add(rBot, rDir, 360 * liftL);

    const basePts = [
      trTopR, trTopM, trTopL,
      add(hipL, [75, 110]), [seatBot[0] + 440, seatBot[1]], seatBot,
      lerp2(seatBot, rBot, 0.52), rBot, rFarBot, rFarTop, rTop, lerp2(trTopR, rTop, 0.5),
    ];
    const dBase = spline(basePts, true, 0.65);
    const bIn = blade([crotch, lerp2(crotch, rBot, 0.75)], 66, deep, 0.86)
      + blade([add(trTopM, [-140, 110]), lerp2(trTopM, kneeR, 0.55), rBot], 62, deep, 0.82)
      + blade([trTopR, lerp2(trTopR, rTop, 0.55), add(rTop, rPerp, -55)], 48, hi, 0.54)
      + path(spline([trTopM, crotch, add(crotch, [110, 265])], false, 0.65), 'none', 11, ink, 0.9);
    const rShoe = liftL < 0.72 ? drawGroundShoe(c, ankleR, -1, 'tucked', 'FR') : '';
    const backLegs = rShoe + path(dBase, fill, 13) + clip(c.id + 'ftrb', dBase, bIn);
    const frontLeg = raisedLeftLeg(c, trTopM, seatBot, liftL);
    return { backLegs, frontLeg, belt: drawGroundBelt(c) };
  }

  // Unified standing / bent / kneeling trousers (ONE continuous shape from belt to BOTH cuffs!)
  const legW = (isR, t) => mix(232, 172, t) * mix(1, 1.14, wKneel) * (isR ? 1 : 1.02);
  const endR = wKneel > 0.5 ? add(kneeR, [0, 120]) : ankleR;
  const endL = wKneel > 0.5 ? add(kneeL, [0, 120]) : ankleL;
  const rOut = [trTopR, add(hipR, [-legW(true, 0.08), 0]), add(kneeR, [-legW(true, 0.54), 0]), add(endR, [-legW(true, 0.92), 0])];
  const rIn = [add(endR, [legW(true, 0.86), 0]), add(kneeR, [legW(true, 0.48), 0]), lerp2(kneeR, crotch, 0.55), crotch];
  const lIn = [crotch, lerp2(crotch, kneeL, 0.45), add(kneeL, [-legW(false, 0.48), 0]), add(endL, [-legW(false, 0.86), 0])];
  const lOut = [add(endL, [legW(false, 0.92), 0]), add(kneeL, [legW(false, 0.54), 0]), add(hipL, [legW(false, 0.08), 0]), trTopL];

  const dTr = joinCurves([
    [trTopL, trTopM, trTopR], rOut, [rOut[3], add(endR, [0, 42]), rIn[0]],
    rIn, lIn, [lIn[3], add(endL, [0, 42]), lOut[0]], lOut,
  ], true, 0.72);

  let inner = blade(rIn.slice(0, 3), 72, deep, 0.82) + blade(lIn.slice(1), 72, deep, 0.82)
    + blade(rOut.slice(1), 54, deep, 0.55)
    + path(spline([trTopM, lerp2(trTopM, crotch, 0.5), crotch], false, 0.65), 'none', 10, ink, 0.9)
    + path(spline([crotch, add(crotch, [-82, 82])], false), 'none', 7.5, deep, 0.88)
    + path(spline([crotch, add(crotch, [92, -32])], false), 'none', 7.5, deep, 0.88)
    + path(spline([lerp2(trTopR, trTopM, 0.42), lerp2(hipR, kneeR, 0.5), kneeR, lerp2(kneeR, endR, 0.75)], false, 0.7), 'none', 8, deep, 0.85)
    + path(spline([lerp2(trTopM, trTopL, 0.58), lerp2(hipL, kneeL, 0.5), kneeL, lerp2(kneeL, endL, 0.75)], false, 0.7), 'none', 8, deep, 0.85)
    + blade([add(kneeR, [108, 0]), add(kneeR, [-15, -175]), add(kneeR, [-98, -320])], 40, deep, 0.42)
    + blade([add(kneeR, [98, 82]), add(kneeR, [-15, 158])], 26, deep, 0.7)
    + blade([add(kneeL, [-108, 0]), add(kneeL, [15, -175]), add(kneeL, [98, -320])], 40, deep, 0.42)
    + blade([add(kneeL, [-98, 82]), add(kneeL, [15, 158])], 26, deep, 0.7);

  if (wKneel > 0.35) {
    for (const f of [0.15, 0.34, 0.64, 0.82]) {
      const tp = lerp2(trTopR, trTopL, f);
      inner += blade([tp, add(tp, dn, 260), add(tp, dn, 540)], 40, deep, 0.88);
    }
  } else {
    // Diagonal thigh crease folds for bent & ankle breaks
    inner += blade([lerp2(trTopR, hipR, 0.6), add(kneeR, [-35, -240])], 46, deep, 0.68)
      + blade([lerp2(trTopL, hipL, 0.6), add(kneeL, [35, -240])], 46, deep, 0.68)
      + blade([add(endR, [-130, -160]), add(endR, [22, -120]), add(endR, [125, -142])], 34, deep, 0.84)
      + blade([add(endL, [-125, -152]), add(endL, [15, -118]), add(endL, [130, -138])], 34, deep, 0.84);
  }
  if (c.rimOp > 0.02) inner += blade(lOut.slice(0, 3), 38, c.rim, 0.76 * c.rimOp);

  const shoeMode = wKneel > 0.5 ? 'tucked' : 'stand';
  const shoes = drawGroundShoe(c, ankleR, -1, shoeMode, 'R') + drawGroundShoe(c, ankleL, 1, shoeMode, 'L');
  return { backLegs: shoes + path(dTr, fill, 13) + clip(c.id + 'gtr', dTr, inner), frontLeg: '', belt: drawGroundBelt(c) };
}
